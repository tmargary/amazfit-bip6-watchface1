import { supportsSweep } from './seconds'

// Infograph-inspired open corner gauges. All readings use documented sensors.
export function gaugePercent(current, target) {
  if (!Number.isFinite(current) || current < 0 || !Number.isFinite(target) || target <= 0) return 0
  return Math.max(0, Math.min(100, current * 100 / target))
}

export function monthPercent(date) {
  const year = date.getFullYear(), month = date.getMonth()
  const days = new Date(year, month + 1, 0).getDate()
  return gaugePercent(date.getDate(), days)
}

export function hasWeatherRange(snapshot) {
  const forecast = snapshot && snapshot.forecastData
  const today = forecast && forecast.count > 0 && forecast.data && forecast.data[0]
  return !!today && Number.isFinite(today.low) && Number.isFinite(today.high) && today.low <= today.high
}

export function cornerArc(layout, index) {
  const start = index === -1 ? 81 : [125, 25, 261][index]
  const sweep = index === -1 || index === 2 ? 18 : 30
  return { center_x: layout.center.x, center_y: layout.center.y,
    radius: 187, start_angle: start, end_angle: start + sweep }
}

export function arcPoint(options, angle) {
  return { x: options.center_x + options.radius * Math.cos(angle * Math.PI / 180),
    y: options.center_y + options.radius * Math.sin(angle * Math.PI / 180) }
}

export function gradientPosition(layout, index) {
  const arc = cornerArc(layout, index)
  const angles = [arc.start_angle, arc.end_angle]
  ;[0,90,180,270,360].forEach(angle => {
    if (angle > arc.start_angle && angle < arc.end_angle) angles.push(angle)
  })
  const points = angles.map(angle => arcPoint(arc, angle))
  const x = Math.floor(Math.min(...points.map(point => point.x)) - 4)
  const y = Math.floor(Math.min(...points.map(point => point.y)) - 4)
  return { x, y, w: Math.ceil(Math.max(...points.map(point => point.x)) + 4) - x,
    h: Math.ceil(Math.max(...points.map(point => point.y)) + 4) - y }
}

export function createNativeWeatherMarker(layout, names) {
  const index = names.indexOf('WEATHER_CURRENT')
  if (index < 0 || typeof hmUI.data_type.WEATHER_CURRENT !== 'number') return
  const arc = cornerArc(layout, index)
  // Native data binding; its normalization to daily low/high is firmware-defined.
  hmUI.createWidget(hmUI.widget.IMG_POINTER, {
    src: 'images/analog/weather-marker.png', x: 4, y: 191,
    center_x: layout.center.x, center_y: layout.center.y,
    start_angle: arc.start_angle - 270, end_angle: arc.end_angle - 270,
    type: hmUI.data_type.WEATHER_CURRENT, invalid_visible: 0,
    show_level: hmUI.show_level.ONLY_NORMAL
  })
}

export function createGauges(layout, names, showDate, onRefresh = () => {}) {
  const sensors = {}
  const read = name => {
    sensors[name] = sensors[name] || hmSensor.createSensor(hmSensor.id[name])
    return sensors[name]
  }
  const entries = []
  const add = (index, color, value, range = false, cap = 'DATE') => {
    const options = {
      ...cornerArc(layout, index),
      line_width: 6, show_level: hmUI.show_level.ONLY_NORMAL
    }
    hmUI.createWidget(hmUI.widget.ARC_PROGRESS, { ...options, color: 0x171c20, level: 100 })
    const createCap = angle => {
      const point = arcPoint(options, angle)
      return hmUI.createWidget(hmUI.widget.IMG, {
        x: point.x - 3, y: point.y - 3, src: 'images/analog/cap-track.png',
        show_level: hmUI.show_level.ONLY_NORMAL
      })
    }
    createCap(options.start_angle); createCap(options.end_angle)
    if (range) {
      const widget = hmUI.createWidget(hmUI.widget.IMG, {
        ...gradientPosition(layout, index), src: 'images/analog/tap.png',
        show_level: hmUI.show_level.ONLY_NORMAL
      })
      entries.push({ widget, value, imageOptions: {
        ...gradientPosition(layout, index), show_level: hmUI.show_level.ONLY_NORMAL
      }, gradient: `images/analog/gradient-${index}.png` })
    } else {
      const widget = hmUI.createWidget(hmUI.widget.ARC_PROGRESS, { ...options, color, level: 0 })
      const reverse = index === -1
      const anchor = reverse ? options.end_angle : options.start_angle
      entries.push({ widget, value, options, color, reverse, anchor, start: createCap(anchor),
        end: createCap(anchor), cap: `images/analog/cap-${cap}.png` })
    }
  }
  if (showDate) add(-1, 0xff9544, () => monthPercent(new Date()))
  names.forEach((name, index) => {
    if (name === 'STEP') add(index, 0xff8471, () => {
      const step = read('STEP')
      return gaugePercent(step.current, step.target)
    }, false, 'STEP')
    if (name === 'BATTERY') add(index, 0x7ed3a5, () => gaugePercent(read('BATTERY').current, 100), false, 'BATTERY')
    // A low-to-high range, not a percentage or daylight progress. The documented
    // legacy WEATHER sensor has no numeric current-temperature getter.
    if (name === 'WEATHER_CURRENT') add(index, 0, () => hasWeatherRange(read('WEATHER').getForecastWeather()) ? 100 : 0, true)
    // Other metrics have no verified meaningful target: no invented scale.
  })
  let handle = null, destroyed = false
  const refresh = () => {
    entries.forEach(entry => {
    let level = 0
    try { level = entry.value() } catch (_) {}
      if (entry.gradient) {
        entry.widget.setProperty(hmUI.prop.MORE, { ...entry.imageOptions,
          src: level > 0 ? entry.gradient : 'images/analog/tap.png' })
      } else {
        const sweep = entry.options.end_angle - entry.options.start_angle
        const angle = entry.reverse ? entry.options.end_angle - sweep * level / 100 :
          entry.options.start_angle + sweep * level / 100
        if (entry.reverse) {
          // Bottom arc: keep its left end fixed and extend the start toward right.
          // Retain an increasing angle range; hide empty progress with level=0.
          entry.widget.setProperty(hmUI.prop.MORE, { ...entry.options, color: entry.color,
            start_angle: level > 0 ? angle : entry.options.start_angle,
            level: level > 0 ? 100 : 0 })
        } else entry.widget.setProperty(hmUI.prop.MORE, {
          ...entry.options, color: entry.color, level
        })
        const point = arcPoint(entry.options, angle)
        const src = level > 0 ? entry.cap : 'images/analog/cap-track.png'
        const anchor = arcPoint(entry.options, entry.anchor)
        entry.start.setProperty(hmUI.prop.MORE, { x: anchor.x - 3, y: anchor.y - 3,
          src, show_level: hmUI.show_level.ONLY_NORMAL })
        entry.end.setProperty(hmUI.prop.MORE, { x: point.x - 3, y: point.y - 3,
          src, show_level: hmUI.show_level.ONLY_NORMAL })
      }
    })
    try { onRefresh() } catch (error) { console.log('[Still details] refresh error', String(error)) }
  }
  const pause = () => {
    if (handle !== null) { const old = handle; handle = null; timer.stopTimer(old) }
  }
  const awake = () => typeof hmSetting !== 'undefined' && hmSetting.getScreenType() === hmSetting.screen_type.WATCHFACE
  return {
    resume() {
      if (destroyed) return
      if (supportsSweep() && !awake()) return
      refresh()
      if (supportsSweep() && awake() && handle === null) handle = timer.createTimer(5000, 5000, () => {
        if (destroyed || handle === null) return
        if (!awake()) { pause(); return }
        refresh()
      }, {})
    },
    pause,
    destroy() { destroyed = true; pause() }
  }
}

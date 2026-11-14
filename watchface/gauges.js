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
  const start = index === -1 ? 210 : [120, 30, 300][index]
  return { center_x: layout.center.x, center_y: layout.center.y,
    radius: 166, start_angle: start, end_angle: start + 30 }
}

export function createGauges(layout, names, showDate) {
  const sensors = {}
  const read = name => {
    sensors[name] = sensors[name] || hmSensor.createSensor(hmSensor.id[name])
    return sensors[name]
  }
  const entries = []
  const add = (index, color, value, range = false) => {
    const options = {
      ...cornerArc(layout, index),
      line_width: 3, show_level: hmUI.show_level.ONLY_NORMAL
    }
    hmUI.createWidget(hmUI.widget.ARC_PROGRESS, { ...options, color: 0x171c20, level: 100 })
    if (range) {
      const middle = (options.start_angle + options.end_angle) / 2
      const cool = hmUI.createWidget(hmUI.widget.ARC_PROGRESS, {
        ...options, end_angle: middle, color: 0x7dbdeb, level: 0 })
      const warm = hmUI.createWidget(hmUI.widget.ARC_PROGRESS, {
        ...options, start_angle: middle, color: 0xff9544, level: 0 })
      entries.push({ widget: cool, value }, { widget: warm, value })
    } else {
      const widget = hmUI.createWidget(hmUI.widget.ARC_PROGRESS, { ...options, color, level: 0 })
      entries.push({ widget, value })
    }
  }
  if (showDate) add(-1, 0xff9544, () => monthPercent(new Date()))
  names.forEach((name, index) => {
    if (name === 'STEP') add(index, 0xff8471, () => {
      const step = read('STEP')
      return gaugePercent(step.current, step.target)
    })
    if (name === 'BATTERY') add(index, 0x7ed3a5, () => gaugePercent(read('BATTERY').current, 100))
    // A low-to-high range, not a percentage or daylight progress. The documented
    // legacy WEATHER sensor has no numeric current-temperature getter.
    if (name === 'WEATHER_CURRENT') add(index, 0, () => hasWeatherRange(read('WEATHER').getForecastWeather()) ? 100 : 0, true)
    // Other metrics have no verified meaningful target: no invented scale.
  })
  let handle = null, destroyed = false
  const refresh = () => entries.forEach(entry => {
    let level = 0
    try { level = entry.value() } catch (_) {}
    entry.widget.setProperty(hmUI.prop.MORE, { level })
  })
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

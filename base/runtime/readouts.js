import { digitPaths, image } from './graphics'

const aligns = { left: 'LEFT', center: 'CENTER_H', right: 'RIGHT' }

// One firmware-updated number. item: { type, x, y, w, h, font, align, unit, imperial }
// The font folder also holds minus.png, dot.png, dash.png (no data) and unit images.
// In AOD, item.aod overrides the position and the "<font>-sleep" images are used.
export function createReadout(item, aod = false) {
  const place = aod ? { ...item, ...item.aod } : item
  const type = hmUI.data_type[item.type]
  if (type === undefined) throw new Error('Unsupported data type: ' + item.type)
  const folder = `analog/${place.font}${aod ? '-sleep' : ''}`
  const options = {
    x: place.x, y: place.y, w: place.w, h: place.h, type, font_array: digitPaths(folder), h_space: 0,
    align_h: hmUI.align[aligns[place.align || 'left']],
    negative_image: `images/${folder}/minus.png`, dot_image: `images/${folder}/dot.png`,
    invalid_image: `images/${folder}/dash.png`,
    show_level: aod ? hmUI.show_level.ONAL_AOD : hmUI.show_level.ONLY_NORMAL
  }
  if (place.unit) {
    options.unit_en = options.unit_sc = options.unit_tc = `images/${folder}/${place.unit}.png`
    options.imperial_unit_en = options.imperial_unit_sc = options.imperial_unit_tc =
      `images/${folder}/${place.imperial || place.unit}.png`
  }
  hmUI.createWidget(hmUI.widget.TEXT_IMG, options)
}

// Images shown by the firmware while a state is on. type: CLOCK (alarm set),
// DISTURB, DISCONNECT (phone) or LOCK. The off state belongs in the dial image.
export function createStatusIcon({ type, x, y, src }) {
  const status = hmUI.system_status[type]
  if (status === undefined) throw new Error('Unsupported status: ' + type)
  hmUI.createWidget(hmUI.widget.IMG_STATUS, {
    x, y, type: status, src: `images/analog/status/${src}.png`, show_level: hmUI.show_level.ONLY_NORMAL
  })
}

// Lit segments out of ten; any charge above zero lights at least one.
export function batterySegments(percent) {
  return Number.isFinite(percent) ? Math.max(0, Math.min(10, Math.ceil(percent / 10))) : 0
}

export function createBatteryBar({ x, y }) {
  const level = hmUI.show_level.ONLY_NORMAL
  const widget = image('images/analog/battery-bar/0.png', x, y, level)
  let battery
  return () => {
    battery = battery || hmSensor.createSensor(hmSensor.id.BATTERY)
    widget.setProperty(hmUI.prop.MORE, {
      x, y, src: `images/analog/battery-bar/${batterySegments(battery.current)}.png`, show_level: level
    })
  }
}

// Full circle filling clockwise from 12 o'clock toward the daily step goal.
export function createStepRing({ x, y, radius, width }, color, track) {
  const options = {
    center_x: x, center_y: y, radius, start_angle: -90, end_angle: 270,
    line_width: width, show_level: hmUI.show_level.ONLY_NORMAL
  }
  hmUI.createWidget(hmUI.widget.ARC_PROGRESS, { ...options, color: track, level: 100 })
  const widget = hmUI.createWidget(hmUI.widget.ARC_PROGRESS, { ...options, color, level: 0 })
  let step
  return () => {
    step = step || hmSensor.createSensor(hmSensor.id.STEP)
    const { current, target } = step
    const level = current >= 0 && target > 0 ? Math.min(100, current * 100 / target) : 0
    widget.setProperty(hmUI.prop.MORE, { ...options, color, level })
  }
}

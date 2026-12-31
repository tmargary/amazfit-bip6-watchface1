// Native watch face jump actions. No Mini Program router or guessed app IDs.
export const shortcutTypes = ['STEP', 'BATTERY', 'WEATHER_CURRENT', 'HEART', 'CAL']

// Published accepted answer in Zepp's developer forum, discussion #161:
// https://github.com/orgs/zepp-health/discussions/161
// startApp is documented; this native screen route is firmware-dependent and
// is not a stable public routing contract. Keep it isolated from rendering.
export function launchCalendar() {
  try {
    if (typeof hmApp === 'undefined' || typeof hmApp.startApp !== 'function') {
      console.log('[calendar] native launcher unavailable')
      return false
    }
    hmApp.startApp({ appid: 1, url: 'ScheduleCalScreen', native: true })
    console.log('[calendar] launch requested')
    return true
  } catch (error) {
    console.log('[calendar] launch error', error && error.stack || String(error))
    return false
  }
}

// Invisible button that opens the calendar. Give it at least 44 x 44 pixels.
export function createCalendarButton(bounds) {
  hmUI.createWidget(hmUI.widget.BUTTON, {
    ...bounds,
    text: '', normal_src: 'images/analog/tap.png', press_src: 'images/analog/tap.png',
    click_func: launchCalendar,
    show_level: hmUI.show_level.ONLY_NORMAL
  })
}

export function createCalendarShortcut(layout, curved = false) {
  const date = layout.date
  const extra = curved ? date.curveBounds : null
  const left = Math.min(date.iconX, date.monthX, date.dayX, extra ? extra.x : date.iconX)
  const top = Math.min(date.iconY, date.monthY, date.dayY, extra ? extra.y : date.iconY)
  const right = Math.max(date.iconX + 18, date.monthX + 48, date.dayX + 37, extra ? extra.x + extra.w : 0)
  const bottom = Math.max(date.iconY + 16, date.monthY + 17, date.dayY + 30, extra ? extra.y + extra.h : 0)
  createCalendarButton({ x: left, y: top, w: Math.max(44, right - left), h: Math.max(44, bottom - top) })
}

export function shortcutBounds(slot, name) {
  const iconWidth = name === 'WEATHER_CURRENT' ? 30 : 21
  const iconHeight = name === 'WEATHER_CURRENT' ? 26 : 19
  const ranges = name === 'WEATHER_CURRENT' ? [slot.rangeLow, slot.rangeHigh, slot.weatherCurveIcon].filter(Boolean) : []
  if ((name === 'STEP' || name === 'BATTERY') && slot.curveIcon) ranges.push(slot.curveIcon)
  const curve = (name === 'STEP' || name === 'BATTERY') && slot.curveBounds
  const x = Math.min(slot.x, slot.iconX, ...ranges.map(p => p.x), curve ? curve.x : slot.x)
  const y = Math.min(slot.y, slot.iconY, ...ranges.map(p => p.y), curve ? curve.y : slot.y)
  return {
    x, y,
    w: Math.max(44,Math.max(slot.x + slot.w, slot.iconX + iconWidth, ...ranges.map(p => p.x + 38), curve ? curve.x + curve.w : slot.x) - x),
    h: Math.max(44,Math.max(slot.y + slot.h, slot.iconY + iconHeight, ...ranges.map(p => p.y + 22), curve ? curve.y + curve.h : slot.y) - y)
  }
}

export function createShortcuts(layout, names) {
  names.forEach((name, index) => {
    if (shortcutTypes.indexOf(name) < 0) return
    const type = hmUI.data_type[name]
    // A missing firmware action must not abort watch face construction.
    if (typeof type !== 'number') return
    hmUI.createWidget(hmUI.widget.IMG_CLICK, {
      ...shortcutBounds(layout.slots[index], name),
      src: 'images/analog/tap.png',
      type,
      show_level: hmUI.show_level.ONLY_NORMAL
    })
  })
}

// Invisible region that opens the watch's own screen for a data type.
export function createTap(name, bounds) {
  const type = hmUI.data_type[name]
  if (type === undefined) return
  hmUI.createWidget(hmUI.widget.IMG_CLICK, {
    ...bounds, src: 'images/analog/tap.png', type, show_level: hmUI.show_level.ONLY_NORMAL
  })
}

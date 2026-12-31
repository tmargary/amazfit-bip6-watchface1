import { image } from './graphics'
import { curvedGlyphs } from './curved'

export function curvedDateLabel(date) {
  if (!Number.isFinite(date.getTime())) return ''
  const month = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'][date.getMonth()]
  const day = date.getDate()
  return month + (day < 10 ? '0' : '') + day
}

export function createCurvedDate(layout) {
  const icon = layout.date.curveIcon
  image('images/analog/icons/DATE.png',icon.x,icon.y,hmUI.show_level.ONLY_NORMAL)
  const glyphs = Array.from({ length: 5 }, () => hmUI.createWidget(hmUI.widget.IMG, {
    x: 0, y: 0, w: 36, h: 36, src: 'images/analog/tap.png',
    show_level: hmUI.show_level.ONLY_NORMAL
  }))
  const refresh = () => {
    const positions = curvedGlyphs(layout,-1,curvedDateLabel(new Date()))
    glyphs.forEach((glyph,i) => glyph.setProperty(hmUI.prop.MORE, {
      x: 0, y: 0, w: 36, h: 36,
      src: 'images/analog/tap.png', show_level: hmUI.show_level.ONLY_NORMAL,
      ...positions[i]
    }))
  }
  refresh()
  return refresh
}

// Always-on day number and weekday. Native widgets, because no JavaScript runs in
// AOD: the firmware changes them at midnight. IMG_WEEK starts on Monday, as in the
// images of Zepp's color-world sample. Same position as createDayWeekday, with
// separate dim images in date-sleep/ and week-sleep/.
export function createAodDayWeekday(position) {
  const level = hmUI.show_level.ONAL_AOD
  const digits = Array.from({ length: 10 }, (_, i) => `images/analog/date-sleep/${i}.png`)
  const week = [1, 2, 3, 4, 5, 6, 0].map(i => `images/analog/week-sleep/${i}.png`)
  hmUI.createWidget(hmUI.widget.IMG_DATE, {
    day_startX: position.dayX, day_startY: position.dayY,
    day_en_array: digits, day_sc_array: digits, day_tc_array: digits,
    day_is_character: false, day_follow: 0, day_zero: 1,
    day_space: 0, day_align: hmUI.align.LEFT, show_level: level
  })
  hmUI.createWidget(hmUI.widget.IMG_WEEK, {
    x: position.weekX, y: position.weekY,
    week_en: week, week_sc: week, week_tc: week, show_level: level
  })
}

// Upright day number and weekday name for the awake screen, from the local Date.
// position: { dayX, dayY, digitWidth, weekX, weekY }
export function createDayWeekday(position) {
  const level = hmUI.show_level.ONLY_NORMAL
  const items = [[position.dayX, position.dayY], [position.dayX + position.digitWidth, position.dayY],
    [position.weekX, position.weekY]].map(([x, y]) => ({ x, y, widget: image('images/analog/tap.png', x, y, level) }))
  return () => {
    const date = new Date()
    const valid = Number.isFinite(date.getTime())
    const day = date.getDate()
    const sources = [`date/${Math.floor(day / 10)}`, `date/${day % 10}`, `week/${date.getDay()}`]
    items.forEach(({ x, y, widget }, i) => widget.setProperty(hmUI.prop.MORE, {
      x, y, src: valid ? `images/analog/${sources[i]}.png` : 'images/analog/tap.png', show_level: level
    }))
  }
}

export function createDate(layout, curved = false) {
  if (curved) return createCurvedDate(layout)
  image('images/analog/icons/DATE.png',layout.date.iconX,layout.date.iconY,hmUI.show_level.ONLY_NORMAL)
  const months = Array.from({ length: 12 }, (_, i) => `images/analog/month/${i + 1}.png`)
  const digits = Array.from({ length: 10 }, (_, i) => `images/analog/date/${i}.png`)
  hmUI.createWidget(hmUI.widget.IMG_DATE, {
    month_startX: layout.date.monthX, month_startY: layout.date.monthY,
    month_en_array: months, month_sc_array: months, month_tc_array: months,
    month_is_character: true, month_follow: 0, month_align: hmUI.align.LEFT,
    day_startX: layout.date.dayX, day_startY: layout.date.dayY,
    day_en_array: digits, day_sc_array: digits, day_tc_array: digits,
    day_is_character: false, day_follow: 0, day_zero: 1,
    day_space: 1, day_align: hmUI.align.LEFT,
    show_level: hmUI.show_level.ONLY_NORMAL
  })
}

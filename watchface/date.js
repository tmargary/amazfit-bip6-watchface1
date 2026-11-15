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
    x: 0, y: 0, w: 390, h: 450, src: 'images/analog/tap.png',
    show_level: hmUI.show_level.ONLY_NORMAL
  }))
  const refresh = () => {
    const positions = curvedGlyphs(layout,-1,curvedDateLabel(new Date()))
    glyphs.forEach((glyph,i) => glyph.setProperty(hmUI.prop.MORE, {
      x: 0, y: 0, w: 390, h: 450,
      pos_x: 0, pos_y: 0, center_x: 0, center_y: 0, angle: 0,
      src: 'images/analog/tap.png', show_level: hmUI.show_level.ONLY_NORMAL,
      ...positions[i]
    }))
  }
  refresh()
  return refresh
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

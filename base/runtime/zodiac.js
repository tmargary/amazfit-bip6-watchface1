import { image } from './graphics'

// First [month, day] of each zodiac period, from Aries to Pisces.
const starts = [[3, 21], [4, 20], [5, 21], [6, 21], [7, 23], [8, 23], [9, 23], [10, 23], [11, 22], [12, 22], [1, 20], [2, 19]]

// 0 Aries to 11 Pisces by the usual calendar dates.
export function zodiacIndex(month, day) {
  const index = starts.findIndex(([m]) => m === month)
  return day >= starts[index][1] ? index : (index + 11) % 12
}

// Constellation of the current zodiac period: images zodiac/0.png to 11.png.
export function createZodiac(x, y) {
  const level = hmUI.show_level.ONLY_NORMAL
  const widget = image('images/analog/tap.png', x, y, level)
  let shown = null
  return () => {
    const date = new Date()
    const index = zodiacIndex(date.getMonth() + 1, date.getDate())
    if (index === shown) return
    widget.setProperty(hmUI.prop.MORE, { x, y, src: `images/analog/zodiac/${index}.png`, show_level: level })
    shown = index
  }
}

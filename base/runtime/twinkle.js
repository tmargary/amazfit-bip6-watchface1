import { image } from './graphics'
import { createTicker } from './timers'

// Brightness steps for one star, 0 (faint) to 3 (bright): steady, dip, sparkle.
export const twinklePattern = [2, 2, 2, 1, 0, 1, 2, 2, 2, 3, 3, 2, 2, 1, 2, 2]

// Awake-only twinkling. stars: [x, y] centers; star/0-3.png are 15 x 15.
// Each star runs the pattern from its own offset, so only a few small areas
// change per step and the seconds hand stays smooth.
export function createTwinkle(stars, milliseconds = 450) {
  const level = hmUI.show_level.ONLY_NORMAL
  const src = value => `images/analog/star/${value}.png`
  const items = stars.map(([cx, cy], i) => {
    const x = cx - 7, y = cy - 7
    return { x, y, offset: i * 7, shown: 2, widget: image(src(2), x, y, level) }
  })
  let step = 0
  return createTicker('twinkle', milliseconds, () => {
    step = (step + 1) % twinklePattern.length
    items.forEach(item => {
      const value = twinklePattern[(step + item.offset) % twinklePattern.length]
      if (value === item.shown) return
      item.widget.setProperty(hmUI.prop.MORE, { x: item.x, y: item.y, src: src(value), show_level: level })
      item.shown = value
    })
  })
}

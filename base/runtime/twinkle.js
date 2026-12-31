import { image } from './graphics'
import { createTicker } from './timers'

// star/0.png (faint) to star/23.png (sparkling), from save_twinkles() in night.py.
export const starFrames = 24
const restFrame = 11

// Frame for one star at a time in ms. Each star has its own cycle of 4.5-7.5 s:
// a smooth pulse, a rest, and alternately a sparkle or a dip.
export function starFrame(index, milliseconds) {
  const period = 4500 + index * 1370 % 3000
  const position = milliseconds / period + index * 0.381966
  const cycle = Math.floor(position)
  const phase = position - cycle
  if (phase >= 0.45) return restFrame
  const pulse = Math.pow(Math.sin(Math.PI * phase / 0.45), 2)
  const target = (cycle + index) % 3 === 2 ? 0 : starFrames - 1
  return Math.round(restFrame + (target - restFrame) * pulse)
}

// Awake-only twinkling. stars: [x, y] centers of the 15 x 15 star images.
// Follows the clock, so a late timer never slows or jerks a fade. Resting stars
// are not redrawn, which leaves time for the seconds hand.
export function createTwinkle(stars, milliseconds = 60) {
  const level = hmUI.show_level.ONLY_NORMAL
  const src = frame => `images/analog/star/${frame}.png`
  const items = stars.map(([cx, cy]) => {
    const x = cx - 7, y = cy - 7
    return { x, y, shown: restFrame, widget: image(src(restFrame), x, y, level) }
  })
  return createTicker('twinkle', milliseconds, () => {
    const now = Date.now()
    items.forEach((item, i) => {
      const frame = starFrame(i, now)
      if (frame === item.shown) return
      item.widget.setProperty(hmUI.prop.MORE, { x: item.x, y: item.y, src: src(frame), show_level: level })
      item.shown = frame
    })
  })
}

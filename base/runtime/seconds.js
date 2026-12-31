import { createTicker } from './timers'

// Smooth awake-only sweep using documented IMG rotation, timer and screen APIs.
// 16 ms asks for about 60 updates a second; the firmware decides the real rate.
export const sweepMs = 16

export function secondsAngle(milliseconds) {
  return ((milliseconds % 60000) + 60000) % 60000 * 360 / 60000
}

export function createSweepSeconds(center, pivot) {
  const handOptions = {
    x: 0, y: 0, w: 390, h: 450,
    pos_x: center.x - pivot.x, pos_y: center.y - pivot.y,
    center_x: center.x, center_y: center.y,
    src: 'images/analog/second-awake.png', angle: secondsAngle(Date.now()),
    show_level: hmUI.show_level.ONLY_NORMAL
  }
  const hand = hmUI.createWidget(hmUI.widget.IMG, { ...handOptions })
  // Sending only the angle avoids resubmitting the image on every frame.
  // prop.ANGLE is widely used but missing from the watch face docs, so any
  // firmware without it falls back to the documented full update.
  let angleOnly = hmUI.prop.ANGLE !== undefined
  return createTicker('seconds', sweepMs, () => {
    const angle = secondsAngle(Date.now())
    if (angleOnly) {
      try {
        hand.setProperty(hmUI.prop.ANGLE, angle)
        return
      } catch (error) {
        angleOnly = false
        console.log('[seconds] angle-only update unavailable', String(error))
      }
    }
    hand.setProperty(hmUI.prop.MORE, { ...handOptions, angle })
  })
}

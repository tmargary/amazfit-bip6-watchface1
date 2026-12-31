import { createTicker } from './timers'

// Smooth awake-only sweep using documented IMG rotation, timer and screen APIs.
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
  return createTicker('seconds', 20, () => hand.setProperty(hmUI.prop.MORE, {
    ...handOptions, angle: secondsAngle(Date.now())
  }))
}

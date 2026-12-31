import { image } from './graphics'
import { createSweepSeconds } from './seconds'
import { supportsTimers } from './timers'

// Pixel in each hand image that sits on the dial center. Must match the pivots
// used by save_clock() in base/art/analog.py. Override with layout.hands.
export const defaultHands = {
  hour: { x: 6, y: 96 }, minute: { x: 6, y: 132 }, second: { x: 3, y: 138 }, hub: { x: 7, y: 7 }
}

const levelFor = aod => aod ? hmUI.show_level.ONAL_AOD : hmUI.show_level.ONLY_NORMAL

export function createDial(layout, aod) {
  image(`images/analog/dial-${aod ? 'sleep' : 'awake'}.png`, layout.dial.x, layout.dial.y, levelFor(aod))
}

// Dial, hands and hub together. Returns the seconds driver, or null.
export function createClock(layout, aod, seconds = true, smooth = true) {
  createDial(layout, aod)
  return createHands(layout, aod, seconds, smooth)
}

// Hands and hub only, for faces that place details between dial and hands.
export function createHands(layout, aod, seconds = true, smooth = true) {
  const hands = { ...defaultHands, ...layout.hands }
  const { center } = layout
  const level = levelFor(aod)
  const style = aod ? 'sleep' : 'awake'
  const pointers = { show_level: level }
  const point = kind => {
    pointers[kind + '_centerX'] = center.x
    pointers[kind + '_centerY'] = center.y
    pointers[kind + '_posX'] = hands[kind].x
    pointers[kind + '_posY'] = hands[kind].y
    pointers[kind + '_path'] = `images/analog/${kind}-${style}.png`
  }
  point('hour')
  point('minute')
  const sweep = !aod && seconds && smooth && supportsTimers()
  if (!aod && seconds && !sweep) point('second')
  hmUI.createWidget(hmUI.widget.TIME_POINTER, pointers)
  const driver = sweep ? createSweepSeconds(center, hands.second) : null
  image(`images/analog/hub-${style}.png`, center.x - hands.hub.x, center.y - hands.hub.y, level)
  return driver
}

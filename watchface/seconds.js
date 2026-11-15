// Smooth awake-only sweep using documented IMG rotation, timer and screen APIs.
export function secondsAngle(milliseconds) {
  return ((milliseconds % 60000) + 60000) % 60000 * 360 / 60000
}

export function supportsSweep() {
  return typeof timer !== 'undefined' && typeof timer.createTimer === 'function' &&
    typeof timer.stopTimer === 'function' && typeof hmSetting !== 'undefined' &&
    typeof hmSetting.getScreenType === 'function'
}

export function createSweepSeconds(layout) {
  const handOptions = {
    x: 0, y: 0, w: 390, h: 450,
    pos_x: layout.center.x - 3, pos_y: layout.center.y - 138,
    center_x: layout.center.x, center_y: layout.center.y,
    src: 'images/analog/second-awake.png', angle: secondsAngle(Date.now()),
    show_level: hmUI.show_level.ONLY_NORMAL
  }
  const hand = hmUI.createWidget(hmUI.widget.IMG, { ...handOptions })
  let handle = null
  let destroyed = false
  const awake = () => hmSetting.getScreenType() === hmSetting.screen_type.WATCHFACE
  const pause = () => {
    if (handle !== null) {
      const oldHandle = handle
      handle = null
      timer.stopTimer(oldHandle)
    }
  }
  const draw = () => hand.setProperty(hmUI.prop.MORE, {
    ...handOptions, angle: secondsAngle(Date.now())
  })
  const tick = () => {
    if (destroyed || handle === null) return
    try {
      if (!awake()) { pause(); return }
      draw()
    } catch (error) {
      pause()
      console.log('[Still seconds] sweep error', String(error))
    }
  }
  return {
    resume() {
      if (destroyed || !awake()) return
      draw()
      if (handle === null) handle = timer.createTimer(20, 20, tick, {})
    },
    pause,
    destroy() { destroyed = true; pause() }
  }
}

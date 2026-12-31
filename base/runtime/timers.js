// Awake-only timers. AOD refresh belongs to the device: nothing here runs there.
export function supportsTimers() {
  return typeof timer !== 'undefined' && typeof timer.createTimer === 'function' &&
    typeof timer.stopTimer === 'function' && typeof hmSetting !== 'undefined' &&
    typeof hmSetting.getScreenType === 'function'
}

export function isAwake() {
  return hmSetting.getScreenType() === hmSetting.screen_type.WATCHFACE
}

// Runs callback on resume and then every `milliseconds` until paused, asleep or
// destroyed. Without timer support it still runs once per resume.
export function createTicker(name, milliseconds, callback) {
  let handle = null
  let destroyed = false
  const pause = () => {
    if (handle !== null) {
      const oldHandle = handle
      handle = null
      timer.stopTimer(oldHandle)
    }
  }
  const tick = () => {
    if (destroyed || handle === null) return
    try {
      if (!isAwake()) { pause(); return }
      callback()
    } catch (error) {
      pause()
      console.log('[' + name + '] timer error', String(error))
    }
  }
  return {
    resume() {
      if (destroyed) return
      if (!supportsTimers()) { callback(); return }
      if (!isAwake()) return
      callback()
      if (handle === null) handle = timer.createTimer(milliseconds, milliseconds, tick, {})
    },
    pause,
    destroy() { destroyed = true; pause() }
  }
}

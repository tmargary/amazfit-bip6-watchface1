import { createTicker, isAwake, supportsTimers } from './timers'

// Wake animation: full-screen images reveal/0.png (opaque, looks like AOD) to
// reveal/<frames-1>.png (almost clear) cover what was drawn before this call.
// Create the hands and date afterwards, so they stay readable throughout.
export function createReveal(frames, duration = 1000) {
  const level = hmUI.show_level.ONLY_NORMAL
  // Explicit size: swapping from the 1 px image must not clip the frames.
  const options = { x: 0, y: 0, w: 390, h: 450, show_level: level }
  const clear = 'images/analog/tap.png'
  let shown = clear
  const veil = hmUI.createWidget(hmUI.widget.IMG, { ...options, src: clear })
  const show = src => {
    if (src === shown) return
    veil.setProperty(hmUI.prop.MORE, { ...options, src })
    shown = src
  }
  let start = null
  let done = false
  const ticker = createTicker('reveal', 40, () => {
    // Follows the clock: a slow watch skips frames instead of taking longer.
    const elapsed = Date.now() - start
    const frame = Math.floor(elapsed * frames / duration)
    if (elapsed >= 0 && frame < frames) {
      show(`images/analog/reveal/${frame}.png`)
      return
    }
    show(clear)
    done = true
    ticker.pause()
  })
  return {
    resume() {
      if (done || start !== null || !supportsTimers() || !isAwake()) return
      start = Date.now()
      try { ticker.resume() } catch (error) {
        // Never leave the face covered.
        done = true
        ticker.pause()
        show(clear)
        throw error
      }
    },
    // Cover the face while it is off, so waking starts dark without a flash.
    // Only a pause does this: the matching resume always uncovers it.
    pause() {
      ticker.pause()
      start = null
      done = false
      if (supportsTimers()) show('images/analog/reveal/0.png')
    },
    destroy() { ticker.destroy() }
  }
}

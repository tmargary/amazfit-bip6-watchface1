import { createTicker } from './timers'

// Shared lifecycle for every watch face. Pass the result to WatchFace().
//
// setup(face) creates the widgets, in drawing order (later is on top):
//   face.driver(d)          register { resume, pause, destroy }, null is ignored
//   face.onRefresh(fn)      run fn on resume and every refreshMs while awake
//   face.optional(name, fn) run fn; log a failure instead of losing the clock
// Create the clock directly and everything else inside face.optional().
export function createFace({ name, version = '', refreshMs = 5000, setup }) {
  let drivers = []
  let refreshers = []
  const log = (message, error) => {
    const text = '[' + name + ' ' + version + '] ' + message
    if (error === undefined) console.log(text)
    else console.log(text, error && error.stack || String(error))
  }
  const attempt = (label, action) => {
    try { action() } catch (error) { log(label + ' error', error) }
  }
  const each = (label, method) => drivers.forEach(driver => attempt(label, () => driver[method]()))
  const refresh = () => refreshers.forEach(item => attempt('refresh', item))
  const destroy = () => {
    each('destroy', 'destroy')
    drivers = []
    refreshers = []
  }
  return {
    refresh,
    onInit() { log('init') },
    build() {
      destroy()
      log('build start')
      setup({
        driver(driver) { if (driver) drivers.push(driver) },
        onRefresh(item) { if (item) refreshers.push(item) },
        optional: attempt
      })
      if (refreshers.length) drivers.push(createTicker(name, refreshMs, refresh))
      hmUI.createWidget(hmUI.widget.WIDGET_DELEGATE, {
        resume_call: () => each('resume', 'resume'),
        pause_call: () => each('pause', 'pause'),
        show_level: hmUI.show_level.ONLY_NORMAL
      })
      each('resume', 'resume')
      log('build complete')
    },
    onDestroy: destroy
  }
}

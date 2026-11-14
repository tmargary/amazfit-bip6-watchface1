import { config, layouts } from './config'
import { image } from './graphics'
import { createClock } from './clock'
import { createMetrics } from './metrics'
import { createAnimation } from './animation'
import { createDate } from './date'
import { createShortcuts, createCalendarShortcut } from './shortcuts'

WatchFace({
  onInit() {
    console.log('[Still 0.6.2] init')
  },
  build() {
    if (this.secondsDriver) this.secondsDriver.destroy()
    this.secondsDriver = null
    this.refreshMetrics = null
    console.log('[Still 0.6.2] build start')
    const layout = layouts[config.layout]
    if (!layout) throw new Error('Unknown layout: ' + config.layout)
    image('images/analog/background.png', 0, 0, hmUI.show_level.ONLY_NORMAL)
    console.log('[Still 0.6.2] creating primary clock')
    this.secondsDriver = createClock(layout, false, config.secondHand, config.smoothSeconds)
    console.log('[Still 0.6.2] primary clock ready')
    try { if (config.aod) createClock(layout, true) } catch (error) {
      console.log('[Still 0.6.2] AOD error', error && error.stack || String(error))
    }
    // Optional data must never prevent the primary clock from rendering.
    try { this.refreshMetrics = createMetrics(layout, config.metrics) } catch (error) {
      console.log('[Still 0.6.2] metrics error', error && error.stack || String(error))
    }
    try { if (config.date) createDate(layout) } catch (error) {
      console.log('[Still 0.6.2] date error', error && error.stack || String(error))
    }
    try { if (config.animation) createAnimation() } catch (error) {
      console.log('[Still 0.6.2] animation error', error && error.stack || String(error))
    }
    // Create native hit regions last, above both icons and readings.
    try { if (config.shortcuts) createShortcuts(layout, config.metrics) } catch (error) {
      console.log('[Still 0.6.2] shortcuts error', error && error.stack || String(error))
    }
    try {
      if (config.shortcuts && config.date && config.calendarShortcut) createCalendarShortcut(layout)
    } catch (error) {
      console.log('[Still 0.6.2] calendar shortcut error', error && error.stack || String(error))
    }
    const resume = () => {
      try { if (this.secondsDriver) this.secondsDriver.resume() } catch (error) {
        console.log('[Still seconds] resume error', String(error))
      }
      if (this.refreshMetrics) this.refreshMetrics()
    }
    hmUI.createWidget(hmUI.widget.WIDGET_DELEGATE, {
      resume_call: resume,
      pause_call: () => { if (this.secondsDriver) this.secondsDriver.pause() },
      show_level: hmUI.show_level.ONLY_NORMAL
    })
    resume()
    console.log('[Still 0.6.2] build complete')
  },
  onDestroy() {
    if (this.secondsDriver) this.secondsDriver.destroy()
    this.secondsDriver = null
    this.refreshMetrics = null
  }
})

import { config, layouts } from './config'
import { image } from './graphics'
import { createClock } from './clock'
import { createMetrics } from './metrics'
import { createAnimation } from './animation'
import { createDate } from './date'
import { createShortcuts, createCalendarShortcut } from './shortcuts'
import { createGauges } from './gauges'

WatchFace({
  onInit() {
    console.log('[Still 0.8.1] init')
  },
  build() {
    if (this.secondsDriver) this.secondsDriver.destroy()
    if (this.gaugesDriver) this.gaugesDriver.destroy()
    this.gaugesDriver = null
    this.secondsDriver = null
    this.refreshMetrics = null
    console.log('[Still 0.8.1] build start')
    const layout = layouts[config.layout]
    if (!layout) throw new Error('Unknown layout: ' + config.layout)
    image('images/analog/background.png', 0, 0, hmUI.show_level.ONLY_NORMAL)
    console.log('[Still 0.8.1] creating primary clock')
    this.secondsDriver = createClock(layout, false, config.secondHand, config.smoothSeconds)
    console.log('[Still 0.8.1] primary clock ready')
    try { if (config.aod) createClock(layout, true) } catch (error) {
      console.log('[Still 0.8.1] AOD error', error && error.stack || String(error))
    }
    try {
      if (config.gauges) this.gaugesDriver = createGauges(layout, config.metrics, config.date)
    } catch (error) { console.log('[Still gauges] creation error', String(error)) }
    // Optional data must never prevent the primary clock from rendering.
    try { this.refreshMetrics = createMetrics(layout, config.metrics, config.gauges) } catch (error) {
      console.log('[Still 0.8.1] metrics error', error && error.stack || String(error))
    }
    try { if (config.date) createDate(layout) } catch (error) {
      console.log('[Still 0.8.1] date error', error && error.stack || String(error))
    }
    try { if (config.animation) createAnimation() } catch (error) {
      console.log('[Still 0.8.1] animation error', error && error.stack || String(error))
    }
    // Create native hit regions last, above both icons and readings.
    try { if (config.shortcuts) createShortcuts(layout, config.metrics) } catch (error) {
      console.log('[Still 0.8.1] shortcuts error', error && error.stack || String(error))
    }
    try {
      if (config.shortcuts && config.date && config.calendarShortcut) createCalendarShortcut(layout)
    } catch (error) {
      console.log('[Still 0.8.1] calendar shortcut error', error && error.stack || String(error))
    }
    const resume = () => {
      try { if (this.secondsDriver) this.secondsDriver.resume() } catch (error) {
        console.log('[Still seconds] resume error', String(error))
      }
      try { if (this.gaugesDriver) this.gaugesDriver.resume() } catch (error) {
        console.log('[Still gauges] refresh error', String(error))
      }
      try { if (this.refreshMetrics) this.refreshMetrics() } catch (error) {
        console.log('[Still weather] refresh error', String(error))
      }
    }
    hmUI.createWidget(hmUI.widget.WIDGET_DELEGATE, {
      resume_call: resume,
      pause_call: () => {
        if (this.secondsDriver) this.secondsDriver.pause()
        if (this.gaugesDriver) this.gaugesDriver.pause()
      },
      show_level: hmUI.show_level.ONLY_NORMAL
    })
    resume()
    console.log('[Still 0.8.1] build complete')
  },
  onDestroy() {
    if (this.secondsDriver) this.secondsDriver.destroy()
    if (this.gaugesDriver) this.gaugesDriver.destroy()
    this.gaugesDriver = null
    this.secondsDriver = null
    this.refreshMetrics = null
  }
})

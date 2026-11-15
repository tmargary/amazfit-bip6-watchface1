import { config, layouts } from './config'
import { image } from './graphics'
import { createClock } from './clock'
import { createMetrics } from './metrics'
import { createAnimation } from './animation'
import { createDate } from './date'
import { createShortcuts, createCalendarShortcut } from './shortcuts'
import { createGauges, createNativeWeatherMarker } from './gauges'
import { supportsSweep } from './seconds'

WatchFace({
  onInit() {
    console.log('[Still 0.12.0] init')
  },
  build() {
    if (this.secondsDriver) this.secondsDriver.destroy()
    if (this.gaugesDriver) this.gaugesDriver.destroy()
    this.gaugesDriver = null
    this.secondsDriver = null
    this.refreshMetrics = null
    this.refreshDate = null
    console.log('[Still 0.12.0] build start')
    const layout = layouts[config.layout]
    if (!layout) throw new Error('Unknown layout: ' + config.layout)
    image('images/analog/background.png', 0, 0, hmUI.show_level.ONLY_NORMAL)
    console.log('[Still 0.12.0] creating primary clock')
    this.secondsDriver = createClock(layout, false, config.secondHand, config.smoothSeconds)
    console.log('[Still 0.12.0] primary clock ready')
    try { if (config.aod) createClock(layout, true) } catch (error) {
      console.log('[Still 0.12.0] AOD error', error && error.stack || String(error))
    }
    try {
      if (config.gauges) this.gaugesDriver = createGauges(layout, config.metrics, config.date,
        () => {
          if (this.refreshMetrics) this.refreshMetrics()
          if (this.refreshDate) this.refreshDate()
        })
    } catch (error) { console.log('[Still gauges] creation error', String(error)) }
    try {
      if (config.gauges && config.nativeWeatherMarker) createNativeWeatherMarker(layout, config.metrics)
    } catch (error) { console.log('[Still weather] native marker unavailable', String(error)) }
    // Optional data must never prevent the primary clock from rendering.
    try { this.refreshMetrics = createMetrics(layout, config.metrics, config.gauges, config.curvedDetails && config.gauges) } catch (error) {
      console.log('[Still 0.12.0] metrics error', error && error.stack || String(error))
    }
    try { if (config.date) this.refreshDate = createDate(layout, config.curvedDetails && config.gauges) } catch (error) {
      console.log('[Still 0.12.0] date error', error && error.stack || String(error))
    }
    try { if (config.animation) createAnimation() } catch (error) {
      console.log('[Still 0.12.0] animation error', error && error.stack || String(error))
    }
    // Create native hit regions last, above both icons and readings.
    try { if (config.shortcuts) createShortcuts(layout, config.metrics) } catch (error) {
      console.log('[Still 0.12.0] shortcuts error', error && error.stack || String(error))
    }
    try {
      if (config.shortcuts && config.date && config.calendarShortcut) createCalendarShortcut(layout, config.curvedDetails && config.gauges)
    } catch (error) {
      console.log('[Still 0.12.0] calendar shortcut error', error && error.stack || String(error))
    }
    const resume = () => {
      if (supportsSweep() && hmSetting.getScreenType() !== hmSetting.screen_type.WATCHFACE) return
      try { if (this.secondsDriver) this.secondsDriver.resume() } catch (error) {
        console.log('[Still seconds] resume error', String(error))
      }
      try { if (this.gaugesDriver) this.gaugesDriver.resume() } catch (error) {
        console.log('[Still gauges] refresh error', String(error))
      }
      try { if (this.refreshMetrics) this.refreshMetrics() } catch (error) {
        console.log('[Still weather] refresh error', String(error))
      }
      if (this.refreshDate) this.refreshDate()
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
    console.log('[Still 0.12.0] build complete')
  },
  onDestroy() {
    if (this.secondsDriver) this.secondsDriver.destroy()
    if (this.gaugesDriver) this.gaugesDriver.destroy()
    this.gaugesDriver = null
    this.secondsDriver = null
    this.refreshMetrics = null
    this.refreshDate = null
  }
})

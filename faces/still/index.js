import { config, layouts } from './config'
import { createFace } from '../../base/runtime/face'
import { image } from '../../base/runtime/graphics'
import { createClock } from '../../base/runtime/clock'
import { createMetrics } from '../../base/runtime/metrics'
import { createAnimation } from '../../base/runtime/animation'
import { createDate } from '../../base/runtime/date'
import { createShortcuts, createCalendarShortcut } from '../../base/runtime/shortcuts'
import { createGauges, createNativeWeatherMarker } from '../../base/runtime/gauges'

WatchFace(createFace({
  name: 'Still',
  version: '__FACE_VERSION__',
  setup(face) {
    const layout = layouts[config.layout]
    if (!layout) throw new Error('Unknown layout: ' + config.layout)
    const curved = config.curvedDetails && config.gauges
    image('images/analog/background.png', 0, 0, hmUI.show_level.ONLY_NORMAL)
    face.driver(createClock(layout, false, config.secondHand, config.smoothSeconds))
    if (config.aod) face.optional('AOD', () => createClock(layout, true))
    if (config.gauges) {
      face.optional('gauges', () => face.onRefresh(createGauges(layout, config.metrics, config.date)))
      if (config.nativeWeatherMarker) {
        face.optional('weather marker', () => createNativeWeatherMarker(layout, config.metrics))
      }
    }
    face.optional('metrics', () => face.onRefresh(createMetrics(layout, config.metrics, config.gauges, curved)))
    if (config.date) face.optional('date', () => face.onRefresh(createDate(layout, curved)))
    if (config.animation) face.optional('animation', createAnimation)
    // Hit regions go last, above both icons and readings.
    if (config.shortcuts) {
      face.optional('shortcuts', () => createShortcuts(layout, config.metrics))
      if (config.date && config.calendarShortcut) {
        face.optional('calendar shortcut', () => createCalendarShortcut(layout, curved))
      }
    }
  }
}))

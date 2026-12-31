import { layout } from './config'
import { createFace } from '../../base/runtime/face'
import { createDial } from '../../base/runtime/clock'
import { createDigitalTime, createSunTimes, createWeekDate } from '../../base/runtime/digital'
import { createMoon } from '../../base/runtime/moon'
import { createBatteryBar, createReadout, createStatusIcon, createStepRing } from '../../base/runtime/readouts'
import { createCalendarButton, createTap } from '../../base/runtime/shortcuts'
import { createWeatherIcon } from '../../base/runtime/weather'

WatchFace(createFace({
  name: 'Slate',
  version: '__FACE_VERSION__',
  setup(face) {
    // The dial images hold every label, line and unlit icon.
    createDial(layout, false)
    createDigitalTime(layout.time, false)
    face.optional('date', () => createWeekDate(layout.date, false))
    layout.readouts.forEach(item => face.optional(item.type, () => createReadout(item)))
    layout.status.forEach(item => face.optional(item.type, () => createStatusIcon(item)))
    face.optional('step ring', () => face.onRefresh(createStepRing(layout.ring, 0xf0f2f6, 0x24272c)))
    face.optional('battery bar', () => face.onRefresh(createBatteryBar(layout.battery)))
    face.optional('weather icon', () => face.onRefresh(createWeatherIcon(layout.weather)))
    face.optional('sun times', () => face.onRefresh(createSunTimes(layout.sun)))
    face.optional('moon', () => face.onRefresh(createMoon(layout.moon.x, layout.moon.y)))
    // Always-on: native widgets only, so everything stays current without JavaScript.
    face.optional('AOD', () => { createDial(layout, true); createDigitalTime(layout.time, true) })
    face.optional('AOD date', () => createWeekDate(layout.date, true))
    layout.readouts.filter(item => item.aod).forEach(item =>
      face.optional('AOD ' + item.type, () => createReadout(item, true)))
    Object.keys(layout.taps).forEach(name => face.optional('tap ' + name, () => createTap(name, layout.taps[name])))
    face.optional('calendar shortcut', () => createCalendarButton(layout.calendarTap))
  }
}))

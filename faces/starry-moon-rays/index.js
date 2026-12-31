import { config, moonPosition, twinklers } from './config'
import { createFace } from '../../base/runtime/face'
import { createClock, createDial, createHands } from '../../base/runtime/clock'
import { createDayWeekday } from '../../base/runtime/date'
import { createMoon } from '../../base/runtime/moon'
import { createTwinkle } from '../../base/runtime/twinkle'
import { createCalendarButton } from '../../base/runtime/shortcuts'
import { rayLayout as layout } from '../../base/runtime/ray-layout'

WatchFace(createFace({
  name: 'Starry Moon Rays',
  version: '__FACE_VERSION__',
  setup(face) {
    // One opaque full-screen dial holds sky, stars and rays. Details sit on it,
    // below the hands.
    createDial(layout, false)
    if (config.twinkle) face.optional('twinkle', () => face.driver(createTwinkle(twinklers)))
    face.optional('moon', () => face.onRefresh(createMoon(moonPosition.x, moonPosition.y, config.southernHemisphere)))
    face.optional('date', () => face.onRefresh(createDayWeekday(layout.date)))
    face.driver(createHands(layout, false))
    face.optional('AOD', () => createClock(layout, true))
    face.optional('calendar shortcut', () => createCalendarButton(layout.dateTap))
  }
}))

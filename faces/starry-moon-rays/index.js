import { config, layout, moonPosition, revealFrames, twinklers } from './config'
import { createFace } from '../../base/runtime/face'
import { createClock, createDial, createHands } from '../../base/runtime/clock'
import { createAodDayWeekday, createDayWeekday } from '../../base/runtime/date'
import { createMoon } from '../../base/runtime/moon'
import { createReveal } from '../../base/runtime/reveal'
import { createTwinkle } from '../../base/runtime/twinkle'
import { createCalendarButton } from '../../base/runtime/shortcuts'

WatchFace(createFace({
  name: 'Starry Moon Rays',
  version: '__FACE_VERSION__',
  setup(face) {
    // One opaque full-screen dial holds sky, stars and moonlight. Details sit on it,
    // below the hands.
    createDial(layout, false)
    if (config.twinkle) face.optional('twinkle', () => face.driver(createTwinkle(twinklers)))
    face.optional('moon', () => face.onRefresh(createMoon(moonPosition.x, moonPosition.y, config.southernHemisphere)))
    if (config.wakeAnimation) face.optional('reveal', () => face.driver(createReveal(revealFrames)))
    face.optional('date', () => face.onRefresh(createDayWeekday(layout.date)))
    face.driver(createHands(layout, false))
    face.optional('AOD', () => createClock(layout, true))
    face.optional('AOD date', () => createAodDayWeekday(layout.date))
    face.optional('calendar shortcut', () => createCalendarButton(layout.dateTap))
  }
}))

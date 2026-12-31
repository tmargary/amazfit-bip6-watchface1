import { createFace } from '../../base/runtime/face'
import { createClock, createDial, createHands } from '../../base/runtime/clock'
import { createDayWeekday } from '../../base/runtime/date'
import { createCalendarButton } from '../../base/runtime/shortcuts'
import { rayLayout as layout } from '../../base/runtime/ray-layout'

WatchFace(createFace({
  name: 'Rays',
  version: '__FACE_VERSION__',
  setup(face) {
    // The dial is opaque and full-screen, so no background image is needed: the
    // watch blends one layer less each time the seconds hand moves. The date
    // sits between dial and hands, so the hands sweep over it.
    createDial(layout, false)
    face.optional('date', () => face.onRefresh(createDayWeekday(layout.date)))
    face.driver(createHands(layout, false))
    face.optional('AOD', () => createClock(layout, true))
    face.optional('calendar shortcut', () => createCalendarButton(layout.dateTap))
  }
}))

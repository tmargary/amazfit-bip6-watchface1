import { createFace } from '../../base/runtime/face'
import { createClock, createDial, createHands } from '../../base/runtime/clock'
import { createDayWeekday } from '../../base/runtime/date'
import { createCalendarButton } from '../../base/runtime/shortcuts'

// Sizes and pivots must match faces/rays/art.py.
const layout = {
  center: { x: 195, y: 225 }, dial: { x: 0, y: 0 },
  hands: { hour: { x: 9, y: 136 }, minute: { x: 9, y: 157 }, second: { x: 4, y: 176 } },
  date: { dayX: 182, dayY: 306, digitWidth: 13, weekX: 167, weekY: 340 }
}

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
    face.optional('calendar shortcut', () => createCalendarButton({ x: 160, y: 300, w: 70, h: 66 }))
  }
}))

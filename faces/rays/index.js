import { createFace } from '../../base/runtime/face'
import { image } from '../../base/runtime/graphics'
import { createClock } from '../../base/runtime/clock'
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
    const awake = hmUI.show_level.ONLY_NORMAL
    image('images/analog/background.png', 0, 0, awake)
    // Date first, so the hands sweep over it.
    face.optional('date', () => face.onRefresh(createDayWeekday(layout.date)))
    face.driver(createClock(layout, false))
    face.optional('AOD', () => createClock(layout, true))
    face.optional('calendar shortcut', () => createCalendarButton({ x: 160, y: 300, w: 70, h: 66 }))
  }
}))

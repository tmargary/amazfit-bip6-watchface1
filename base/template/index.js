import { createFace } from '../../base/runtime/face'
import { image } from '../../base/runtime/graphics'
import { createClock } from '../../base/runtime/clock'

const layout = { center: { x: 195, y: 225 }, dial: { x: 35, y: 65 } }

WatchFace(createFace({
  name: 'Template',
  version: '__FACE_VERSION__',
  setup(face) {
    image('images/analog/background.png', 0, 0, hmUI.show_level.ONLY_NORMAL)
    face.driver(createClock(layout, false))
    face.optional('AOD', () => createClock(layout, true))
  }
}))

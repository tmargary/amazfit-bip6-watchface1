// Generic host checks for any face: node tools/check.cjs <face>
// Real SDK behavior still requires the simulator or a watch.
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const { faceDir, listFaces, manifestFor, loadFace } = require('./project.cjs')
const id = process.argv[2]
const { app, runtime } = manifestFor(id)
assert(Number.isInteger(app.appId) && Number.isInteger(app.version.code) && app.version.name && app.appName, 'face.json is incomplete')
for (const other of listFaces()) {
  if (other !== id) assert.notEqual(manifestFor(other).app.appId, app.appId, `${other} uses the same appId; it would replace this face on the watch`)
}
// Zeus picks a different bootstrap at minVersion >= 2.0, which showed a black screen.
assert.equal(runtime.apiVersion.minVersion, '1.0.0')

const images = path.join(faceDir(id), 'assets')
function size(src) {
  const file = path.join(images, src)
  assert(fs.existsSync(file), `Missing image: ${src}`)
  const png = fs.readFileSync(file)
  return { w: png.readUInt32BE(16), h: png.readUInt32BE(20) }
}
assert.deepEqual(size('images/preview.png'), { w: 266, h: 307 })
size('images/analog/tap.png')

// Any widget, data type or sensor name resolves to itself.
const names = () => new Proxy({}, { get: (_, key) => key })
const levels = { ONLY_NORMAL: 1, ONAL_AOD: 2 }
let widgets = [], screen, timers = new Map(), failing, logs = [], updates = [], noProp
const ctx = vm.createContext({
  console: { log(...args) { logs.push(args.join(' ')) } },
  hmUI: {
    widget: names(), align: names(), data_type: names(), anim_status: names(), system_status: names(), prop: { MORE: 'MORE', ANGLE: 'ANGLE' }, show_level: levels,
    createWidget(type, options) {
      if (type === failing) throw new Error('Simulated widget failure')
      const widget = { type, options: { ...options } }
      widgets.push(widget)
      return {
        setProperty(prop, values) {
          if (prop === noProp) throw new Error('Simulated unsupported property')
          updates.push(prop)
          Object.assign(widget.options, prop === 'ANGLE' ? { angle: values } : values)
          inspect(widget)
        },
        getProperty: () => ({ ...widget.options })
      }
    }
  },
  hmSensor: { id: names(), createSensor: () => ({ current: 50, target: 100, getForecastWeather: () => ({}) }) },
  hmSetting: { screen_type: { WATCHFACE: 'WATCHFACE' }, getScreenType: () => screen, getTimeFormat: () => 1 },
  timer: {
    createTimer(delay, repeat, callback) { timers.set(timers.next = (timers.next || 0) + 1, callback); return timers.next },
    stopTimer(handle) { timers.delete(handle) }
  },
  App() {}, WatchFace(face) { ctx.face = face }
})
function inspect({ type, options }) {
  for (const [key, value] of Object.entries(options)) {
    for (const src of Array.isArray(value) ? value : [value]) {
      if (typeof src !== 'string' || !src.startsWith('images/') || !src.endsWith('.png')) continue
      const image = size(src)
      if (type === 'IMG' && options.angle === undefined) {
        assert(options.x >= 0 && options.y >= 0 && options.x + image.w <= 390 && options.y + image.h <= 450, `${src} is outside the screen`)
      }
      if (/^(hour|minute|second)_path$/.test(key)) {
        const hand = key.slice(0, -5)
        assert(options[hand + '_posX'] < image.w && options[hand + '_posY'] < image.h, `${src}: pivot outside image`)
      }
    }
    if (typeof value === 'number') assert(Number.isFinite(value), `${type}.${key} is not a number`)
  }
}
function build(failure = null) {
  widgets = []; timers = new Map(); logs = []; screen = 'WATCHFACE'; failing = failure
  ctx.face.build()
  widgets.forEach(inspect)
}
loadFace(id, ctx)
ctx.face.onInit()
build()
assert(!logs.some(line => / error/.test(line)), logs.join('\n'))
assert(widgets.every(w => Object.values(levels).includes(w.options.show_level)), 'Every widget needs a show_level')
const clocks = level => widgets.filter(w => /^(TIME_POINTER|IMG_TIME)$/.test(w.type) && w.options.show_level === level)
assert.equal(clocks(1).length, 1, 'Needs one awake clock')
assert.equal(clocks(2).length, 1, 'Needs one AOD clock')
assert.equal(clocks(2)[0].options.second_path, undefined, 'No seconds in AOD')
assert(widgets.filter(w => w.options.show_level === 2).every(w => /^(IMG|TIME_POINTER|IMG_TIME|IMG_DATE|IMG_WEEK|TEXT_IMG)$/.test(w.type)), 'AOD must stay sparse')
// A sweeping seconds hand sends only its angle, or full updates if unsupported.
const sweep = widgets.find(w => w.type === 'IMG' && w.options.angle !== undefined)
if (sweep) {
  assert(updates.includes('ANGLE'), 'Sweep should send only the angle')
  noProp = 'ANGLE'; updates = []; build(); assert(updates.includes('MORE')); assert(logs.some(line => /angle-only/.test(line)))
  noProp = undefined; ctx.face.onDestroy(); build()
}
const delegate = widgets.find(w => w.type === 'WIDGET_DELEGATE').options
const running = timers.size
delegate.resume_call(); assert.equal(timers.size, running, 'Resume must not duplicate timers')
delegate.pause_call(); assert.equal(timers.size, 0, 'Pause must stop timers')
delegate.resume_call(); screen = 'AOD';[...timers.values()].forEach(tick => tick()); assert.equal(timers.size, 0, 'Timers must stop in AOD')
screen = 'WATCHFACE'; delegate.resume_call(); ctx.face.onDestroy(); assert.equal(timers.size, 0, 'Destroy must stop timers')
// A failing complication must never take the clock down with it.
for (const type of new Set(widgets.map(w => w.type))) {
  if (/^(IMG|TIME_POINTER|IMG_TIME|WIDGET_DELEGATE)$/.test(type)) continue
  build(type)
  assert.equal(clocks(1).length, 1, `${type} failure removed the clock`)
  ctx.face.onDestroy()
}
console.log(`PASS ${id}: manifest, images, pivots, AOD, timers and failure isolation.`)

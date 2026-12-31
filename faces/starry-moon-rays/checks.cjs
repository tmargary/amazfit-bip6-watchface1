// Moon phase against published new/quarter/full moon times (UTC).
const dates = []
const vm = require('node:vm')
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const { loadFace } = require('../../tools/project.cjs')
const ctx = vm.createContext({ WatchFace() {}, console })
loadFace('starry-moon-rays', ctx)
for (const [time, angle] of [['2000-01-06T18:14Z', 0], ['2024-04-08T18:21Z', 0], ['2025-03-14T06:55Z', 180],
  ['2025-09-07T18:09Z', 180], ['2026-08-12T17:37Z', 0], ['2026-08-28T04:18Z', 180]]) {
  const off = (ctx.moonAngle(Date.parse(time)) - angle + 540) % 360 - 180
  assert(Math.abs(off) < 1.5, `${time}: ${off.toFixed(2)} degrees off`)
  assert.equal(ctx.moonImage(Date.parse(time)), angle / 12)
}
const quarter = Date.parse('2026-08-12T17:37Z') + 7.4 * 86400000
assert(ctx.moonImage(quarter) > 4 && ctx.moonImage(quarter) < 11, 'Waxing after new moon')
assert.equal(ctx.moonImage(quarter, true), 30 - ctx.moonImage(quarter))
for (let hour = 0; hour < 24 * 60; hour++) {
  const index = ctx.moonImage(Date.parse('2027-01-01T00:00Z') + hour * 3600000)
  assert(fs.existsSync(path.join(__dirname, `assets/images/analog/moon/${index}.png`)))
}
// The always-on date must be native, and start the week on Monday.
ctx.hmUI = { widget: { IMG_DATE: 'IMG_DATE', IMG_WEEK: 'IMG_WEEK' }, align: {}, show_level: { ONAL_AOD: 2 },
  createWidget: (type, options) => dates.push([type, options]) }
ctx.createAodDayWeekday(ctx.layout.date)
assert.deepEqual(dates.map(([type, options]) => [type, options.show_level]), [['IMG_DATE', 2], ['IMG_WEEK', 2]])
assert.equal(dates[1][1].week_en.map(src => src.match(/(\d)\.png/)[1]).join(''), '1234560')
// Wake animation: covered while off, plays once per wake, always ends clear.
const timers = new Map()
let screen = 'WATCHFACE', now = 1e12, veil, nextTimer = 0
ctx.Date = class extends Date { static now() { return now } }
ctx.hmSetting = { screen_type: { WATCHFACE: 'WATCHFACE' }, getScreenType: () => screen }
ctx.timer = { createTimer: (d, r, callback) => { timers.set(++nextTimer, callback); return nextTimer }, stopTimer: id => timers.delete(id) }
ctx.hmUI = { widget: { IMG: 'IMG' }, prop: { MORE: 'MORE' }, show_level: { ONLY_NORMAL: 1 },
  createWidget: (type, options) => { veil = { ...options }; return { setProperty: (_, values) => Object.assign(veil, values) } } }
const reveal = ctx.createReveal(ctx.revealFrames)
const frameShown = () => /reveal\/(\d+)/.test(veil.src) ? Number(veil.src.match(/reveal\/(\d+)/)[1]) : null
const play = step => {
  const frames = [frameShown()]
  for (let i = 0; i < 100 && timers.size; i++) { now += step; [...timers.values()].forEach(tick => tick()); frames.push(frameShown()) }
  assert.equal(frames[0], 0); assert.equal(frames.at(-1), null, 'Must end uncovered'); assert.equal(timers.size, 0)
  return frames.slice(0, -1)
}
reveal.resume()
const played = play(40)
assert(played.every((frame, i) => i === 0 || frame - played[i - 1] <= 1), 'No skipped frames at full speed')
reveal.resume(); assert.equal(timers.size, 0, 'Must not replay while awake')
reveal.pause(); assert.equal(frameShown(), 0); screen = 'AOD'; reveal.resume(); assert.equal(timers.size, 0)
screen = 'WATCHFACE'; reveal.resume(); play(300)
reveal.pause(); reveal.resume(); now += 200; [...timers.values()].forEach(tick => tick()); reveal.pause(); reveal.resume(); play(40)
for (let i = 0; i < ctx.revealFrames; i++) assert(fs.existsSync(path.join(__dirname, `assets/images/analog/reveal/${i}.png`)))
// Zodiac periods, including both sides of each month and New Year.
const zodiac = [[3, 20, 11], [3, 21, 0], [4, 19, 0], [4, 20, 1], [8, 22, 4], [12, 21, 8], [12, 22, 9], [12, 31, 9], [1, 1, 9], [1, 19, 9], [1, 20, 10], [2, 18, 10], [2, 29, 11]]
for (const [month, day, index] of zodiac) assert.equal(ctx.zodiacIndex(month, day), index, `${month}/${day}`)
for (let i = 0; i < 12; i++) assert(fs.existsSync(path.join(__dirname, `assets/images/analog/zodiac/${i}.png`)))
// Star fades: no visible jumps, full range used, and little work per tick.
const seen = new Set()
let changes = 0, ticks = 0
const last = []
for (let now = 1798740000000; now < 1798740000000 + 120000; now += 60, ticks++) {
  for (let i = 0; i < ctx.twinklers.length; i++) {
    const frame = ctx.starFrame(i, now)
    seen.add(frame)
    if (last[i] !== undefined) {
      assert(Math.abs(frame - last[i]) <= 2, `Star ${i} jumps from ${last[i]} to ${frame}`)
      if (frame !== last[i]) changes++
    }
    last[i] = frame
  }
}
assert.equal(seen.size, ctx.starFrames)
for (const frame of seen) assert(fs.existsSync(path.join(__dirname, `assets/images/analog/star/${frame}.png`)))
assert(changes / ticks < 5, `${changes / ticks} star updates per tick`)
console.log(`PASS starry-moon-rays: moon phases and images; star fades, ${(changes / ticks).toFixed(1)} updates per tick.`)

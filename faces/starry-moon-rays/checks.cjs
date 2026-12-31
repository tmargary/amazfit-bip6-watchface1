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

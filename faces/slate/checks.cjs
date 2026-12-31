// Slate: layout stays on the rounded screen, tap areas are usable, data is honest.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { loadFace } = require('../../tools/project.cjs')
const ctx = vm.createContext({ console, WatchFace() {} })
loadFace('slate', ctx)
const { layout } = ctx

const inside = (x, y) => {
  const dx = Math.max(86 - x, x - 304, 0), dy = Math.max(86 - y, y - 364, 0)
  return x >= 0 && y >= 0 && x <= 390 && y <= 450 && Math.hypot(dx, dy) <= 86
}
const boxes = [...layout.readouts, ...layout.status.map(item => ({ ...item, w: 18, h: 18 })),
  ...[layout.sun.sunrise, layout.sun.sunset].map(place => ({ ...place, w: 41, h: 17 }))]
for (const { type, x, y, w, h } of boxes) {
  for (const [px, py] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) assert(inside(px, py), `${type} leaves the rounded screen`)
}
const width = (font, name) => fs.readFileSync(path.join(__dirname, `assets/images/analog/${font}/${name}.png`)).readUInt32BE(16)
// The longest real values must fit their boxes.
const longest = { HUMIDITY: 3, WEATHER_CURRENT: 3, WEATHER_LOW: 2, WEATHER_HIGH: 2, UVI: 2, BATTERY: 3, STEP: 5, DISTANCE: 4, HEART: 3, CAL: 4 }
for (const item of layout.readouts) {
  let used = longest[item.type] * width(item.font, 0) + (item.unit ? width(item.font, item.unit) : 0)
  if (item.type.startsWith('WEATHER')) used += width(item.font, 'minus')
  if (item.type === 'DISTANCE') used += width(item.font, 'dot')
  assert(used <= item.w, `${item.type} needs ${used} px, has ${item.w}`)
}
const taps = [...Object.entries(layout.taps), ['calendar', layout.calendarTap]]
taps.forEach(([name, a], i) => {
  assert(a.w >= 44 && a.h >= 44, `${name} tap area is too small`)
  taps.slice(i + 1).forEach(([other, b]) => assert(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, `${name} overlaps ${other}`))
})
assert.deepEqual([-5, NaN, undefined, 0, 1, 60, 61, 100, 140].map(ctx.batterySegments), [0, 0, 0, 0, 1, 6, 7, 10, 10])
const digits = (hour, minute, twelve) => { const d = ctx.sunDigits({ hour, minute }, twelve); return d && [...d].join('') }
assert.equal(digits(6, 39, false), '0639'); assert.equal(digits(18, 20, true), '0620'); assert.equal(digits(0, 5, true), '1205')
assert.equal(digits(24, 0, false), null); assert.equal(ctx.sunDigits(null, false), null)

// Both dates are native, start the week on Monday and never show seconds in AOD.
const made = []
ctx.hmUI = { widget: { IMG_DATE: 'IMG_DATE', IMG_WEEK: 'IMG_WEEK', IMG_TIME: 'IMG_TIME' }, align: {}, show_level: { ONLY_NORMAL: 1, ONAL_AOD: 2 },
  createWidget: (type, options) => made.push(options) }
ctx.createWeekDate(layout.date, true)
assert.equal(made[1].week_en.map(src => src.match(/(\d)\.png/)[1]).join(''), '1234567')
ctx.createDigitalTime(layout.time, true)
assert(!Object.keys(made[2]).some(key => key.startsWith('second')))
console.log('PASS slate: rounded screen, longest values, tap areas, battery, sun times and native dates.')

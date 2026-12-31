import { defaultArcs, layoutArc } from './gauges'

// Python bakes rotation into small PNGs using the preview's geometry.
// Runtime IMG widgets only position pixels; no firmware rotation/pivot required.
export function curvedGlyphs(layout, index, text) {
  const middle = layoutArc(layout, index).text
  const radius = (layout.arcs || defaultArcs).textRadius
  const upper = middle > 180
  const widths = Array.from(text, character => character === '%' ? 19 : /[A-Z]/.test(character) ? 11 : 12)
  const total = widths.reduce((sum, width) => sum + width, 0) + Math.max(0, widths.length - 1) * 1.25
  let cursor = -total / 2
  return widths.map((width, i) => {
    const offset = (cursor + width / 2) / radius * 180 / Math.PI
    const angle = middle + (upper ? offset : -offset)
    const radians = angle * Math.PI / 180
    const x = layout.center.x + radius * Math.cos(radians)
    const y = layout.center.y + radius * Math.sin(radians)
    cursor += width + 1.25
    const kind = index === -1 ? 'date' : index === 0 ? 'step' : 'battery'
    const character = text[i] === '%' ? 'percent' : text[i]
    return { src: `images/analog/curved/${kind}-${text.length}-${i}-${character}.png`,
      x: Math.round(x - 18), y: Math.round(y - 18), w: 36, h: 36 }
  })
}

export function createCurvedMetric(layout, index, name) {
  let sensor
  const images = Array.from({ length: name === 'STEP' ? 5 : 4 }, () => hmUI.createWidget(hmUI.widget.IMG, {
    x: 0, y: 0, w: 36, h: 36, src: 'images/analog/tap.png',
    show_level: hmUI.show_level.ONLY_NORMAL
  }))
  const refresh = () => {
    let text = ''
    try {
      sensor = sensor || hmSensor.createSensor(hmSensor.id[name])
      const value = sensor.current
      if (Number.isInteger(value) && value >= 0 && value <= (name === 'STEP' ? 99999 : 100)) {
        text = String(value) + (name === 'BATTERY' ? '%' : '')
      }
    } catch (_) {}
    const glyphs = curvedGlyphs(layout, index, text)
    images.forEach((image, i) => image.setProperty(hmUI.prop.MORE, {
      x: 0, y: 0, w: 36, h: 36,
      src: 'images/analog/tap.png', show_level: hmUI.show_level.ONLY_NORMAL,
      ...glyphs[i]
    }))
  }
  refresh()
  return refresh
}

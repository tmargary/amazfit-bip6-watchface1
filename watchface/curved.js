// Individual IMG glyphs follow the dial; no undocumented TEXT_IMG transforms.
export function curvedGlyphs(layout, index, text) {
  const middle = index === -1 ? 90 : [135, 45, 270][index]
  const upper = index === 2
  const widths = Array.from(text, character => character === '%' ? 19 : /[A-Z]/.test(character) ? 11 : 12)
  const total = widths.reduce((sum, width) => sum + width, 0) + Math.max(0, widths.length - 1) * 1.25
  let cursor = -total / 2
  return widths.map((width, i) => {
    const offset = (cursor + width / 2) / 207 * 180 / Math.PI
    const angle = middle + (upper ? offset : -offset)
    const radians = angle * Math.PI / 180
    const x = layout.center.x + 207 * Math.cos(radians)
    const y = layout.center.y + 207 * Math.sin(radians)
    cursor += width + 1.25
    return { src: text[i] === '%' ? 'images/analog/percent.png' : /[A-Z]/.test(text[i]) ?
      `images/analog/letters/${text[i]}.png` : `images/analog/metric/${text[i]}.png`,
      pos_x: x - width / 2, pos_y: y - 11, center_x: x, center_y: y,
      angle: angle + (upper ? 90 : -90) }
  })
}

export function createCurvedMetric(layout, index, name) {
  let sensor
  const images = Array.from({ length: name === 'STEP' ? 5 : 4 }, () => hmUI.createWidget(hmUI.widget.IMG, {
    x: 0, y: 0, w: 390, h: 450, src: 'images/analog/tap.png',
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
      x: 0, y: 0, w: 390, h: 450,
      pos_x: 0, pos_y: 0, center_x: 0, center_y: 0, angle: 0,
      src: 'images/analog/tap.png', show_level: hmUI.show_level.ONLY_NORMAL,
      ...glyphs[i]
    }))
  }
  refresh()
  return refresh
}

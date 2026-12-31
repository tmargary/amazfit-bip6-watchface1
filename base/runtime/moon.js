import { image } from './graphics'

export const moonImages = 30

// Moon's angle ahead of the sun: 0 new, 90 first quarter, 180 full, 270 last
// quarter. Main terms from Meeus, Astronomical Algorithms, ch. 48; well within
// one 12 degree image step, and it needs no sensor or network data.
export function moonAngle(milliseconds) {
  const t = (milliseconds / 86400000 + 2440587.5 - 2451545) / 36525
  const sin = degrees => Math.sin(degrees * Math.PI / 180)
  const d = 297.8501921 + 445267.1114034 * t
  const sun = 357.5291092 + 35999.0502909 * t
  const moon = 134.9633964 + 477198.8675055 * t
  const angle = d + 6.289 * sin(moon) - 2.1 * sin(sun) + 1.274 * sin(2 * d - moon) +
    0.658 * sin(2 * d) + 0.214 * sin(2 * moon) + 0.11 * sin(d)
  return (angle % 360 + 360) % 360
}

// Images moon/0.png (new) to moon/29.png, as seen from the northern hemisphere.
// southern mirrors the order, so a waxing moon is lit on the left.
export function moonImage(milliseconds, southern = false) {
  const index = Math.round(moonAngle(milliseconds) * moonImages / 360) % moonImages
  return southern ? (moonImages - index) % moonImages : index
}

export function createMoon(x, y, southern = false) {
  const level = hmUI.show_level.ONLY_NORMAL
  const widget = image('images/analog/tap.png', x, y, level)
  let shown = null
  return () => {
    const index = moonImage(Date.now(), southern)
    if (index === shown || !Number.isFinite(index)) return
    widget.setProperty(hmUI.prop.MORE, { x, y, src: `images/analog/moon/${index}.png`, show_level: level })
    shown = index
  }
}

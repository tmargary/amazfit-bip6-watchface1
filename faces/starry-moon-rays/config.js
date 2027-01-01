export const config = {
  twinkle: true,
  zodiac: true, // constellation of the current zodiac period, above the moon
  wakeAnimation: true, // moonlight spreads from behind the moon on wake
  southernHemisphere: false // true mirrors the moon, as seen south of the equator
}

// Sizes and pivots must match art.py.
export const layout = {
  center: { x: 195, y: 225 }, dial: { x: 0, y: 0 },
  hands: { hour: { x: 16, y: 121 }, minute: { x: 16, y: 163 }, second: { x: 9, y: 92 } },
  date: { weekX: 122, weekY: 340, dayX: 205, dayY: 340, digitWidth: 15 },
  dateTap: { x: 138, y: 326, w: 114, h: 50 }
}

// Top-left corner of the 130 x 100 constellation image.
export const zodiacPosition = { x: 130, y: 44 }

// Images in reveal/; must match REVEAL_FRAMES in art.py.
export const revealFrames = 16

// Top-left corner of the 132 x 132 moon image, centered on the dial.
export const moonPosition = { x: 129, y: 159 }

// Centers of the twinkling stars. art.py reads this list for the preview.
export const twinklers = [
  [104, 88], [296, 118], [66, 262], [330, 250], [262, 62], [116, 372], [288, 356]
]

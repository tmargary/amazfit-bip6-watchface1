export const config = {
  twinkle: true,
  wakeAnimation: true, // moonlight spreads from behind the moon on wake
  southernHemisphere: false // true mirrors the moon, as seen south of the equator
}

// Sizes and pivots must match art.py.
export const layout = {
  center: { x: 195, y: 225 }, dial: { x: 0, y: 0 },
  hands: { hour: { x: 7, y: 116 }, minute: { x: 7, y: 158 }, second: { x: 9, y: 92 } },
  date: { weekX: 152, weekY: 344, dayX: 201, dayY: 344, digitWidth: 10 },
  dateTap: { x: 150, y: 328, w: 90, h: 46 }
}

// Images in reveal/; must match REVEAL_FRAMES in art.py.
export const revealFrames = 16

// Top-left corner of the 132 x 132 moon image, centered on the dial.
export const moonPosition = { x: 129, y: 159 }

// Centers of the twinkling stars. art.py reads this list for the preview.
export const twinklers = [
  [104, 88], [296, 118], [66, 262], [330, 250], [262, 62], [116, 372], [288, 356]
]

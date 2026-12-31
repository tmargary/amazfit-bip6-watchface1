export const config = {
  twinkle: true,
  southernHemisphere: false // true mirrors the moon, as seen south of the equator
}

// Top-left corner of the 84 x 84 moon image.
export const moonPosition = { x: 153, y: 91 }

// Centers of the twinkling stars. art.py reads this list for the preview.
export const twinklers = [
  [92, 74], [147, 52], [262, 98], [318, 82], [58, 168], [112, 142], [336, 196],
  [283, 160], [70, 296], [128, 352], [264, 330], [322, 284], [248, 386], [104, 246]
]

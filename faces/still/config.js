// Build-time configuration. On-watch editing is intentionally not advertised.
export const config = {
  layout: 'minimal',
  animation: false,
  secondHand: true,
  smoothSeconds: true,
  gauges: true,
  nativeWeatherMarker: false, // Firmware temperature normalization is unverified.
  curvedDetails: true,
  aod: true,
  date: true,
  shortcuts: true,
  calendarShortcut: true,
  metrics: ['STEP', 'BATTERY', 'WEATHER_CURRENT']
}

export const layouts = {
  minimal: {
    center: { x: 195, y: 225 }, dial: { x: 35, y: 65 },
    date: { monthX: 153, dayX: 204, monthY: 426, dayY: 416, iconX: 186, iconY: 387,
      curveIcon: { x: 186, y: 387 }, curveBounds: { x: 145, y: 410, w: 104, h: 36 } },
    slots: [
      { x: 40, y: 388, w: 88, h: 30, iconX: 113, iconY: 365, align: 'left',
        curveIcon: { x: 64, y: 319 },
        curveBounds: { x: 8, y: 316, w: 114, h: 102 },
        rangeLow: { x: 110, y: 365 }, rangeHigh: { x: 4, y: 270 } },
      { x: 260, y: 388, w: 88, h: 30, iconX: 259, iconY: 365, align: 'right',
        curveIcon: { x: 308, y: 319 },
        curveBounds: { x: 268, y: 316, w: 114, h: 102 },
        rangeLow: { x: 348, y: 270 }, rangeHigh: { x: 242, y: 365 } },
      { x: 181.5, y: 51, w: 55, h: 18, iconX: 151.5, iconY: 50, align: 'left',
        weatherGroup: { centerX: 195, y: 50, gap: 6, textOffsetX: -2 },
        curveIcon: { x: 186, y: 51 }, weatherCurveIcon: { x: 151.5, y: 50 },
        curveBounds: { x: 135, y: 4, w: 120, h: 68 },
        rangeLow: { x: 122, y: 38 }, rangeHigh: { x: 230, y: 38 } }
    ]
  },
  airy: {
    center: { x: 195, y: 229 }, dial: { x: 35, y: 69 },
    date: { monthX: 153, dayX: 204, monthY: 430, dayY: 420, iconX: 186, iconY: 391,
      curveIcon: { x: 186, y: 391 }, curveBounds: { x: 145, y: 414, w: 104, h: 36 } },
    slots: [
      { x: 40, y: 388, w: 88, h: 30, iconX: 113, iconY: 369, align: 'left',
        curveIcon: { x: 64, y: 323 },
        curveBounds: { x: 8, y: 320, w: 114, h: 102 },
        rangeLow: { x: 110, y: 369 }, rangeHigh: { x: 4, y: 274 } },
      { x: 260, y: 388, w: 88, h: 30, iconX: 259, iconY: 369, align: 'right',
        curveIcon: { x: 308, y: 323 },
        curveBounds: { x: 268, y: 320, w: 114, h: 102 },
        rangeLow: { x: 348, y: 274 }, rangeHigh: { x: 242, y: 369 } },
      { x: 181.5, y: 55, w: 55, h: 18, iconX: 151.5, iconY: 54, align: 'left',
        weatherGroup: { centerX: 195, y: 54, gap: 6, textOffsetX: -2 },
        curveIcon: { x: 186, y: 55 }, weatherCurveIcon: { x: 151.5, y: 54 },
        curveBounds: { x: 135, y: 8, w: 120, h: 68 },
        rangeLow: { x: 122, y: 42 }, rangeHigh: { x: 230, y: 42 } }
    ]
  }
}

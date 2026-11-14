// Build-time configuration. On-watch editing is intentionally not advertised.
export const config = {
  layout: 'minimal',
  animation: false,
  secondHand: true,
  smoothSeconds: true,
  gauges: true,
  aod: true,
  date: true,
  shortcuts: true,
  calendarShortcut: true,
  metrics: ['STEP', 'BATTERY', 'WEATHER_CURRENT']
}

export const layouts = {
  minimal: {
    center: { x: 195, y: 225 }, dial: { x: 35, y: 65 },
    date: { monthX: 50, dayX: 50, monthY: 30, dayY: 54, iconX: 103, iconY: 30 },
    slots: [
      { x: 48, y: 388, w: 112, h: 30, iconX: 62, iconY: 358, align: 'left',
        rangeLow: { x: 122, y: 365 }, rangeHigh: { x: 10, y: 298 } },
      { x: 238, y: 388, w: 102, h: 30, iconX: 307, iconY: 358, align: 'right',
        rangeLow: { x: 346, y: 298 }, rangeHigh: { x: 236, y: 365 } },
      { x: 246, y: 38, w: 102, h: 30, iconX: 310, iconY: 10, align: 'right',
        rangeLow: { x: 236, y: 68 }, rangeHigh: { x: 346, y: 132 } }
    ]
  },
  airy: {
    center: { x: 195, y: 229 }, dial: { x: 35, y: 69 },
    date: { monthX: 50, dayX: 50, monthY: 30, dayY: 54, iconX: 103, iconY: 30 },
    slots: [
      { x: 48, y: 388, w: 112, h: 30, iconX: 62, iconY: 358, align: 'left',
        rangeLow: { x: 122, y: 369 }, rangeHigh: { x: 10, y: 302 } },
      { x: 238, y: 388, w: 102, h: 30, iconX: 307, iconY: 358, align: 'right',
        rangeLow: { x: 346, y: 302 }, rangeHigh: { x: 236, y: 369 } },
      { x: 246, y: 38, w: 102, h: 30, iconX: 310, iconY: 10, align: 'right',
        rangeLow: { x: 236, y: 72 }, rangeHigh: { x: 346, y: 136 } }
    ]
  }
}

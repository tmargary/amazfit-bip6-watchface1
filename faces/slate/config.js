// Positions for the watch and for art.py, which reads the object below as JSON:
// keep the keys quoted and put no comments inside it.
export const layout = {
  "dial": { "x": 0, "y": 0 },
  "moon": { "x": 176, "y": 16 },
  "sun": {
    "font": "small", "digitWidth": 9, "colonWidth": 5,
    "sunrise": { "x": 108, "y": 27 }, "sunset": { "x": 241, "y": 27 }
  },
  "weather": { "iconX": 134, "iconY": 65 },
  "time": {
    "hour": { "x": 22, "y": 129, "font": "time-hour" },
    "minute": { "x": 168, "y": 129, "font": "time-minute" },
    "second": { "x": 307, "y": 177, "font": "seconds" },
    "period": { "x": 309, "y": 131 }
  },
  "date": {
    "week": { "x": 24, "y": 223 },
    "day": { "x": 294, "y": 224, "font": "medium" },
    "month": { "x": 324, "y": 226 }
  },
  "battery": { "x": 52, "y": 262 },
  "ring": { "x": 195, "y": 366, "radius": 63, "width": 6 },
  "readouts": [
    { "type": "HUMIDITY", "x": 32, "y": 83, "w": 84, "h": 21, "font": "medium", "align": "center", "unit": "percent", "sample": "53%" },
    { "type": "WEATHER_CURRENT", "x": 184, "y": 68, "w": 76, "h": 26, "font": "large", "align": "left", "unit": "degree", "sample": "23°",
      "aod": { "x": 157, "align": "center" } },
    { "type": "WEATHER_LOW", "x": 147, "y": 100, "w": 40, "h": 17, "font": "small", "align": "left", "unit": "degree", "sample": "13°" },
    { "type": "WEATHER_HIGH", "x": 212, "y": 100, "w": 40, "h": 17, "font": "small", "align": "left", "unit": "degree", "sample": "31°" },
    { "type": "UVI", "x": 274, "y": 83, "w": 84, "h": 21, "font": "medium", "align": "center", "sample": "7" },
    { "type": "BATTERY", "x": 318, "y": 258, "w": 46, "h": 17, "font": "small", "align": "right", "unit": "percent", "sample": "60%", "aod": {} },
    { "type": "STEP", "x": 150, "y": 345, "w": 90, "h": 21, "font": "medium", "align": "center", "sample": "9871", "aod": {} },
    { "type": "DISTANCE", "x": 150, "y": 378, "w": 90, "h": 17, "font": "small", "align": "center", "unit": "km", "imperial": "mi", "sample": "6.14k" },
    { "type": "HEART", "x": 26, "y": 320, "w": 96, "h": 26, "font": "large", "align": "center", "sample": "97" },
    { "type": "CAL", "x": 268, "y": 320, "w": 96, "h": 26, "font": "large", "align": "center", "sample": "390" }
  ],
  "status": [
    { "type": "CLOCK", "x": 46, "y": 379, "src": "alarm" },
    { "type": "DISTURB", "x": 84, "y": 379, "src": "quiet" },
    { "type": "DISCONNECT", "x": 288, "y": 379, "src": "phone-off" },
    { "type": "LOCK", "x": 326, "y": 379, "src": "lock" }
  ],
  "taps": {
    "WEATHER_CURRENT": { "x": 122, "y": 62, "w": 146, "h": 58 },
    "BATTERY": { "x": 24, "y": 254, "w": 342, "h": 44 },
    "HEART": { "x": 26, "y": 300, "w": 98, "h": 68 },
    "STEP": { "x": 128, "y": 299, "w": 134, "h": 134 },
    "CAL": { "x": 266, "y": 300, "w": 98, "h": 68 }
  },
  "calendarTap": { "x": 24, "y": 210, "w": 342, "h": 44 }
}

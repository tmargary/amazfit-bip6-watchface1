// Positions for the watch and for art.py, which reads the object below as JSON:
// keep the keys quoted and put no comments inside it. Leave x 168-212 free above
// y 58: the watch draws its notification bubble there.
export const layout = {
  "dial": { "x": 0, "y": 0 },
  "moon": { "x": 295, "y": 18 },
  "sun": {
    "font": "small", "digitWidth": 9, "colonWidth": 5,
    "sunrise": { "x": 108, "y": 29 }, "sunset": { "x": 241, "y": 29 }
  },
  "weather": { "iconX": 174, "iconY": 99 },
  "time": {
    "hour": { "x": 92, "y": 228, "font": "time-hour" },
    "minute": { "x": 210, "y": 228, "font": "time-minute" },
    "second": { "x": 321, "y": 266, "font": "seconds" },
    "period": { "x": 321, "y": 229 }
  },
  "date": {
    "week": { "x": 91, "y": 199 },
    "day": { "x": 33, "y": 226, "font": "large" },
    "month": { "x": 27, "y": 258 }
  },
  "battery": { "x": 104, "y": 76 },
  "ring": { "x": 80, "y": 371, "radius": 58, "width": 6 },
  "readouts": [
    { "type": "BATTERY", "x": 54, "y": 71, "w": 46, "h": 17, "font": "small", "align": "left", "unit": "percent", "sample": "60%", "aod": {} },
    { "type": "HUMIDITY", "x": 20, "y": 131, "w": 76, "h": 21, "font": "medium", "align": "center", "unit": "percent", "sample": "53%" },
    { "type": "WEATHER_LOW", "x": 102, "y": 134, "w": 50, "h": 17, "font": "small", "align": "center", "unit": "degree", "sample": "13°" },
    { "type": "WEATHER_CURRENT", "x": 152, "y": 137, "w": 86, "h": 26, "font": "large", "align": "center", "unit": "degree", "sample": "23°", "aod": {} },
    { "type": "WEATHER_HIGH", "x": 238, "y": 134, "w": 50, "h": 17, "font": "small", "align": "center", "unit": "degree", "sample": "31°" },
    { "type": "UVI", "x": 294, "y": 131, "w": 76, "h": 21, "font": "medium", "align": "center", "sample": "7" },
    { "type": "STEP", "x": 40, "y": 346, "w": 80, "h": 21, "font": "medium", "align": "center", "sample": "9871", "aod": {} },
    { "type": "DISTANCE", "x": 40, "y": 377, "w": 80, "h": 17, "font": "small", "align": "center", "unit": "km", "imperial": "mi", "sample": "6.14k" },
    { "type": "HEART", "x": 158, "y": 365, "w": 96, "h": 26, "font": "large", "align": "center", "sample": "97" },
    { "type": "CAL", "x": 262, "y": 365, "w": 96, "h": 26, "font": "large", "align": "center", "sample": "390" }
  ],
  "status": [
    { "type": "CLOCK", "x": 173, "y": 313, "src": "alarm" },
    { "type": "DISTURB", "x": 223, "y": 313, "src": "quiet" },
    { "type": "DISCONNECT", "x": 273, "y": 313, "src": "phone-off" },
    { "type": "LOCK", "x": 323, "y": 313, "src": "lock" }
  ],
  "taps": {
    "BATTERY": { "x": 14, "y": 56, "w": 362, "h": 44 },
    "WEATHER_CURRENT": { "x": 14, "y": 100, "w": 362, "h": 86 },
    "STEP": { "x": 14, "y": 306, "w": 136, "h": 130 },
    "HEART": { "x": 154, "y": 336, "w": 104, "h": 88 },
    "CAL": { "x": 258, "y": 336, "w": 104, "h": 88 }
  },
  "calendarTap": { "x": 14, "y": 190, "w": 362, "h": 112 }
}

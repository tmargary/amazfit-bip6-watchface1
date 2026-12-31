// Official condition indices 0..28: Zepp watchface WEATHER reference/specification.
export const conditionIcons = [
  'partly-cloudy', 'rain', 'snow', 'sun', 'cloud', 'rain', 'snow', 'rain',
  'snow', 'snow', 'rain', 'dust', 'sleet', 'fog', 'fog', 'storm', 'snow',
  'dust', 'rain', 'hail', 'storm', 'rain', 'dust', 'dust', 'rain',
  'unknown', 'moon-cloud', 'moon-rain', 'moon'
]

export function minuteOfDay(value) {
  if (!value || !Number.isInteger(value.hour) || !Number.isInteger(value.minute) ||
      value.hour < 0 || value.hour > 23 || value.minute < 0 || value.minute > 59) return null
  return value.hour * 60 + value.minute
}

export function selectWeatherIcon(snapshot, time) {
  const forecast = snapshot && snapshot.forecastData
  const item = forecast && forecast.count > 0 && forecast.data && forecast.data[0]
  const index = item && item.index
  if (!Number.isInteger(index) || index < 0 || index >= conditionIcons.length) return 'unknown'
  const icon = conditionIcons[index]
  const tides = snapshot.tideData
  const today = tides && tides.count > 0 && tides.data && tides.data[0]
  const rise = minuteOfDay(today && today.sunrise)
  const set = minuteOfDay(today && today.sunset)
  const now = minuteOfDay(time)
  // Never guess night using a fixed hour or missing/polar sunrise/sunset values.
  if (rise !== null && set !== null && now !== null && rise !== set) {
    const night = rise < set ? now < rise || now >= set : now >= set && now < rise
    if (night && icon === 'sun') return 'moon'
    if (night && icon === 'partly-cloudy') return 'moon-cloud'
  }
  return icon
}

export function createWeatherIcon(slot) {
  const iconOptions = {
    x: slot.iconX, y: slot.iconY,
    src: 'images/analog/weather/unknown.png', show_level: hmUI.show_level.ONLY_NORMAL
  }
  const icon = hmUI.createWidget(hmUI.widget.IMG, { ...iconOptions })
  let weather, time
  const refresh = () => {
    let name = 'unknown'
    try {
      weather = weather || hmSensor.createSensor(hmSensor.id.WEATHER)
      const snapshot = weather.getForecastWeather()
      try { time = time || hmSensor.createSensor(hmSensor.id.TIME) } catch (_) { time = null }
      name = selectWeatherIcon(snapshot, time)
    } catch (_) {
      // Unavailable sensors or absent weather never turn into fabricated sunshine.
    }
    iconOptions.src = `images/analog/weather/${name}.png`
    icon.setProperty(hmUI.prop.MORE, { ...iconOptions })
  }
  refresh()
  refresh.setPosition = (x, y) => {
    iconOptions.x = x
    iconOptions.y = y
    icon.setProperty(hmUI.prop.MORE, { ...iconOptions })
  }
  return refresh
}

// Measure layout only; the numeric value and unit remain firmware-bound.
export function createWeatherGroup(slot, options) {
  const group = slot.weatherGroup
  const params = { ...options, h: 18, align_h: hmUI.align.LEFT }
  delete params.w // Documented automatic TEXT_IMG sizing.
  const reading = hmUI.createWidget(hmUI.widget.TEXT_IMG, params)
  const refreshIcon = createWeatherIcon(slot)
  const refresh = () => {
    refreshIcon()
    let width = 55 // Fits the full signed three-digit native reading and unit.
    try {
      const bounds = reading.getProperty(hmUI.prop.MORE, {})
      if (bounds && Number.isFinite(bounds.w) && bounds.w >= 27 && bounds.w <= 55) width = bounds.w
    } catch (_) {} // Some firmware widgets cannot report their size.
    const left = group.centerX - (26 + group.gap + width) / 2
    refreshIcon.setPosition(left, group.y)
    reading.setProperty(hmUI.prop.MORE, { ...params,
      x: left + 26 + group.gap + (group.textOffsetX || 0), y: group.y + 1 })
  }
  refresh()
  return refresh
}

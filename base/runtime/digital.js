import { digitPaths, image } from './graphics'

const levelFor = aod => aod ? hmUI.show_level.ONAL_AOD : hmUI.show_level.ONLY_NORMAL

// Native digital time; the firmware updates it in AOD too and follows the watch's
// 12/24-hour setting. Each part of `time` is { x, y, font }, `period` places AM/PM.
// AOD uses the "<font>-sleep" images and never shows seconds.
export function createDigitalTime(time, aod) {
  const suffix = aod ? '-sleep' : ''
  const options = { show_level: levelFor(aod) }
  const parts = aod ? ['hour', 'minute'] : ['hour', 'minute', 'second']
  parts.filter(part => time[part]).forEach(part => {
    options[part + '_zero'] = 1
    options[part + '_startX'] = time[part].x
    options[part + '_startY'] = time[part].y
    options[part + '_array'] = digitPaths(`analog/${time[part].font}${suffix}`)
    options[part + '_space'] = 0
    options[part + '_align'] = hmUI.align.LEFT
  })
  if (time.period) ['am', 'pm'].forEach(name => {
    options[name + '_x'] = time.period.x
    options[name + '_y'] = time.period.y
    options[name + '_en_path'] = options[name + '_sc_path'] = `images/analog/${name}${suffix}.png`
  })
  hmUI.createWidget(hmUI.widget.IMG_TIME, options)
}

// Native day, month name and week strip. week-strip/1.png (Monday) to 7.png show the
// whole week with that day highlighted.
export function createWeekDate(date, aod) {
  const suffix = aod ? '-sleep' : ''
  const level = levelFor(aod)
  const days = digitPaths(`analog/${date.day.font}${suffix}`)
  const months = Array.from({ length: 12 }, (_, i) => `images/analog/month${suffix}/${i + 1}.png`)
  hmUI.createWidget(hmUI.widget.IMG_DATE, {
    day_startX: date.day.x, day_startY: date.day.y,
    day_en_array: days, day_sc_array: days, day_tc_array: days,
    day_is_character: false, day_follow: 0, day_zero: 1, day_space: 0, day_align: hmUI.align.LEFT,
    month_startX: date.month.x, month_startY: date.month.y,
    month_en_array: months, month_sc_array: months, month_tc_array: months,
    month_is_character: true, month_follow: 0, month_align: hmUI.align.LEFT, show_level: level
  })
  const week = Array.from({ length: 7 }, (_, i) => `images/analog/week-strip${suffix}/${i + 1}.png`)
  hmUI.createWidget(hmUI.widget.IMG_WEEK, {
    x: date.week.x, y: date.week.y, week_en: week, week_sc: week, week_tc: week, show_level: level
  })
}

// Sunrise and sunset as [hour tens, hour units, minute tens, minute units], or null.
export function sunDigits(value, twelveHour) {
  if (!value || !Number.isInteger(value.hour) || !Number.isInteger(value.minute) ||
      value.hour < 0 || value.hour > 23 || value.minute < 0 || value.minute > 59) return null
  const hour = twelveHour ? value.hour % 12 || 12 : value.hour
  return [Math.floor(hour / 10), hour % 10, Math.floor(value.minute / 10), value.minute % 10]
}

// Each time is { x, y }: two digits, a gap for the colon in the dial image, two digits.
export function createSunTimes({ sunrise, sunset, font, digitWidth, colonWidth }) {
  const level = hmUI.show_level.ONLY_NORMAL
  const dash = `images/analog/${font}/dash.png`
  const entries = [['sunrise', sunrise], ['sunset', sunset]].map(([name, place]) => ({
    name, glyphs: [0, 1, 2, 3].map(i => {
      const x = place.x + i * digitWidth + (i > 1 ? colonWidth : 0)
      return { x, y: place.y, widget: image(dash, x, place.y, level) }
    })
  }))
  let weather
  return () => {
    let today = null
    let twelveHour = false
    try {
      weather = weather || hmSensor.createSensor(hmSensor.id.WEATHER)
      const { tideData } = weather.getForecastWeather()
      today = tideData && tideData.count > 0 && tideData.data[0]
      twelveHour = hmSetting.getTimeFormat() === 0
    } catch (_) {} // No synced weather: show dashes.
    entries.forEach(({ name, glyphs }) => {
      const digits = sunDigits(today && today[name], twelveHour)
      glyphs.forEach(({ x, y, widget }, i) => widget.setProperty(hmUI.prop.MORE, {
        x, y, src: digits ? `images/analog/${font}/${digits[i]}.png` : dash, show_level: level
      }))
    })
  }
}

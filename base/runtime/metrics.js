import { digitPaths, image } from './graphics'
import { createWeatherIcon, createWeatherGroup } from './weather'
import { createCurvedMetric } from './curved'

export const metricNames = ['STEP', 'BATTERY', 'WEATHER_CURRENT', 'HEART', 'CAL']

export function createMetrics(layout, names, ranges = true, curved = false) {
  const refreshers = []
  if (names.length > layout.slots.length) throw new Error('Too many complications')
  names.forEach((name, index) => {
    if (metricNames.indexOf(name) < 0) throw new Error('Unsupported metric: ' + name)
    const slot = layout.slots[index]
    if (name === 'WEATHER_CURRENT' && !slot.weatherGroup) refreshers.push(createWeatherIcon(curved && slot.weatherCurveIcon ?
      { ...slot, iconX: slot.weatherCurveIcon.x, iconY: slot.weatherCurveIcon.y } : slot))
    else if (name !== 'WEATHER_CURRENT') image(`images/analog/icons/${name}.png`, curved && slot.curveIcon ? slot.curveIcon.x : slot.iconX,
      curved && slot.curveIcon ? slot.curveIcon.y : slot.iconY, hmUI.show_level.ONLY_NORMAL)
    if (curved && (name === 'STEP' || name === 'BATTERY')) {
      refreshers.push(createCurvedMetric(layout, index, name))
      return
    }
    const options = {
      x: slot.x, y: slot.y, w: slot.w, h: slot.h,
      type: hmUI.data_type[name],
      font_array: digitPaths('analog/metric'),
      h_space: 1,
      align_h: slot.align === 'center' ? hmUI.align.CENTER_H : slot.align === 'right' ? hmUI.align.RIGHT : hmUI.align.LEFT,
      show_level: hmUI.show_level.ONLY_NORMAL
    }
    if (name === 'WEATHER_CURRENT') {
      options.font_array = digitPaths('analog/weather-metric')
      options.negative_image = 'images/analog/weather-minus.png'
      options.unit_en = options.unit_sc = options.unit_tc = 'images/analog/weather-celsius.png'
      options.imperial_unit_en = options.imperial_unit_sc = options.imperial_unit_tc = 'images/analog/weather-fahrenheit.png'
    } else if (name === 'BATTERY') {
      options.unit_en = options.unit_sc = options.unit_tc = 'images/analog/percent.png'
    }
    if (name === 'WEATHER_CURRENT' && slot.weatherGroup) refreshers.push(createWeatherGroup(slot, options))
    else hmUI.createWidget(hmUI.widget.TEXT_IMG, options)
    if (ranges && name === 'WEATHER_CURRENT' && slot.rangeLow && slot.rangeHigh) {
      if (slot.rangeSeparator) image('images/analog/range-separator.png',
        slot.rangeSeparator.x, slot.rangeSeparator.y, hmUI.show_level.ONLY_NORMAL)
      ;[['WEATHER_LOW', slot.rangeLow], ['WEATHER_HIGH', slot.rangeHigh]].forEach(([type, position]) => {
        hmUI.createWidget(hmUI.widget.TEXT_IMG, {
          x: position.x, y: position.y, w: 38, h: 22,
          type: hmUI.data_type[type], font_array: digitPaths(type === 'WEATHER_LOW' ? 'analog/range-low' : 'analog/range-high'),
          negative_image: type === 'WEATHER_LOW' ? 'images/analog/range-low-minus.png' : 'images/analog/range-high-minus.png', h_space: 1,
          align_h: hmUI.align.CENTER_H, show_level: hmUI.show_level.ONLY_NORMAL
        })
      })
    }
  })
  return () => refreshers.forEach(refresh => refresh())
}

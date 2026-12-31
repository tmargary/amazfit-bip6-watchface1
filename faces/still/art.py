"""Still's images: the shared clock, icons, readings and concentric arcs."""
import math

from analog import (ACCENT, ARCS, COOL, ICON_COLORS, INK, SCALE, arc_preview, clock_preview,
                    curved_preview, gradient_art, make_icon, make_weather_icon, save_arcs,
                    save_clock, save_common, save_curved_glyphs, save_icons, save_readings,
                    save_weather_icons, weather_sheet)
from canvas import Canvas
from system_font import rasterize


def save_pulse(images):
    """Optional wake animation, off by default (config.animation)."""
    for i in range(8):
        frame = Canvas(32, 20)
        for x in range(32):
            y = round(10 + 6*math.sin((x/32+i/8)*2*math.pi))
            frame.rect(x, y, 1, 2, (70, 215, 210, 255))
        frame.save(images/'animation'/f'pulse_{i}.png')


def awake_preview():
    # Design sample values only; runtime gauges read actual watch sensors.
    preview = clock_preview(False)
    (step, battery, _), date = ARCS['slots'], ARCS['date']
    arc_preview(preview, *date[:2], 14/31, ACCENT, reverse=True)
    arc_preview(preview, *step[:2], .867, ICON_COLORS['STEP'])
    arc_preview(preview, *battery[:2], .75, ICON_COLORS['BATTERY'])
    # Forecast range, not fabricated current-temperature progress.
    gradient, left, top = gradient_art(2)
    preview.canvas.paste(gradient.canvas, left*SCALE, top*SCALE)
    # No live marker: legacy native temperature normalization is unknown.
    for name, x, y in [('DATE', 186, 387), ('STEP', 64, 319), ('BATTERY', 308, 319)]:
        preview.canvas.paste(make_icon(name).canvas, x*SCALE, y*SCALE)
    for text, arc in [('AUG14', date), ('8670', step), ('75%', battery)]:
        curved_preview(preview, text, arc[2])
    text = rasterize('22°C', 12, INK, SCALE, weight=600)
    left = (390-26-6-text.w/SCALE)/2
    preview.canvas.paste(make_weather_icon('partly-cloudy').canvas, round(left*SCALE), 50*SCALE)
    preview.canvas.paste(text, round((left+30)*SCALE), 53*SCALE)
    preview.text('16', 141, 40, 9, color=COOL, align='center')
    preview.text('26', 249, 40, 9, color=ACCENT, align='center')
    return preview


def generate(images, artifacts):
    """Write images/ and return the (awake, AOD) design previews."""
    out = images/'analog'
    save_common(out)
    save_clock(out)
    save_arcs(out)
    save_icons(out)
    save_weather_icons(out)
    save_readings(out)
    save_curved_glyphs(out)
    save_pulse(images)
    weather_sheet().save(artifacts/'weather-icons.png')
    return awake_preview().finish(), clock_preview(True).finish()

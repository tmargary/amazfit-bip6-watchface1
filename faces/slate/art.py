"""Slate: monochrome digital face. Positions come from config.js."""
import json
import math
from pathlib import Path

from analog import SCALE, Art, make_weather_icon, save_common, save_weather_icons
from night import moon_art, save_moons
from panel import MONTHS, Font, frame, line_icon, month_image, place_text, segment_bar, week_strip

SOURCE = (Path(__file__).parent/'config.js').read_text(encoding='utf-8')
LAYOUT = json.loads(SOURCE[SOURCE.index('layout = ')+9:])

WHITE = (240, 242, 246, 255)
MID = (150, 155, 164, 255)
FAINT = (78, 83, 91, 255)
LINE = (48, 52, 58, 255)
BLACK = (0, 0, 0, 255)
SLEEP = (134, 137, 143, 255)
SLEEP_FAINT = (54, 57, 62, 255)

MARKS = ('minus', 'dot', 'dash', 'degree', 'percent', 'km', 'mi')
FONTS = {
    'time-hour': Font(60, 49, 700), 'time-minute': Font(60, 49, 300), 'seconds': Font(22, 19, 400),
    'large': Font(20, 16), 'medium': Font(15, 12), 'small': Font(11, 9),
}
MOON = {'radius': 18, 'size': 38, 'dark': (30, 32, 36), 'bright': (232, 234, 238), 'halo': 0}
WEATHER = {'size': (42, 36), 'mono': True}
WEEK = {'cell': 39, 'h': 22, 'size': 9}
BAR = {'segments': 10, 'w': 23, 'h': 7, 'gap': 3}


def paste(art, other, x, y):
    art.canvas.paste(other.canvas, x*SCALE, y*SCALE)


def label(art, text, x, y, color=MID):
    art.text(text, x, y, 8, color, align='center', weight=600)


def colon(art, color):
    hour, minute = LAYOUT['time']['hour'], LAYOUT['time']['minute']
    x = (hour['x']+2*FONTS['time-hour'].cell+minute['x'])/2
    for y in (.32, .70): art.circle(x, hour['y']+2+60*y, 3.8, color)


def draw_dial(asleep):
    art = Art(390, 450, black=True)
    if asleep:
        colon(art, SLEEP)
        paste(art, line_icon('STEP', SLEEP_FAINT), 71, 323)
        paste(art, line_icon('BATTERY', SLEEP_FAINT), 33, 70)
        return art
    colon(art, FAINT)
    sun = LAYOUT['sun']
    for name in ('sunrise', 'sunset'):
        place = sun[name]
        paste(art, line_icon(name, MID), place['x']-23, place['y']-1)
        x = place['x']+2*sun['digitWidth']+sun['colonWidth']/2
        for y in (6, 11): art.circle(x, place['y']+y, .95, WHITE)
    # Battery and weather
    frame(art, 14, 62, 362, 122, 14, LINE)
    paste(art, line_icon('BATTERY', MID), 33, 70)
    art.line([(28, 95), (362, 95)], 1, LINE)
    for x in (99, 291): art.line([(x, 106), (x, 174)], 1, LINE)
    paste(art, line_icon('drop', MID), 49, 104)
    paste(art, line_icon('uv', MID), 323, 104)
    art.line([(122, 111), (127, 117), (132, 111)], 1.6, MID)
    art.line([(258, 117), (263, 111), (268, 117)], 1.6, MID)
    for text, x in (('HUMIDITY', 58), ('LOW', 127), ('HIGH', 263), ('UV', 332)): label(art, text, x, 164)
    # Date and time
    frame(art, 14, 192, 362, 110, 14, LINE)
    art.line([(84, 204), (84, 290)], 1, LINE)
    paste(art, line_icon('DATE', MID), 40, 202)
    # Steps, status and health
    paste(art, line_icon('STEP', MID), 71, 323)
    art.line([(48, 371), (112, 371)], 1, LINE)
    for item in LAYOUT['status']:
        # The phone is normally connected; its warning image covers this one.
        connected = item['src'] == 'phone-off'
        paste(art, line_icon('phone' if connected else item['src'], MID if connected else SLEEP_FAINT), item['x'], item['y'])
    frame(art, 154, 338, 208, 82, 14, LINE)
    art.line([(258, 350), (258, 408)], 1, LINE)
    paste(art, line_icon('HEART', MID), 197, 344)
    label(art, 'BPM', 206, 396)
    paste(art, line_icon('CAL', MID), 301, 344)
    label(art, 'KCAL', 310, 396)
    return art


def status_image(name):
    art = Art(18, 18, black=True)  # Opaque: hides the icon in the dial image.
    paste(art, line_icon(name, WHITE), 0, 0)
    return art


def preview(asleep):
    """10:09:36 on Friday 9 July with sample data."""
    art = draw_dial(asleep)
    ink = SLEEP if asleep else WHITE
    time, date = LAYOUT['time'], LAYOUT['date']
    for part, text in [('hour', '10'), ('minute', '09')]+([] if asleep else [('second', '36')]):
        font = FONTS[time[part]['font']]
        place_text(art, font, text, time[part]['x'], time[part]['y'], 2*font.cell, 'left', MID if part == 'second' else ink)
    paste(art, period_image('AM', asleep), time['period']['x'], time['period']['y'])
    paste(art, strip(4, asleep), date['week']['x'], date['week']['y'])
    place_text(art, FONTS[date['day']['font']], '09', date['day']['x'], date['day']['y'], 32, 'left', ink)
    paste(art, month(6, asleep), date['month']['x'], date['month']['y'])
    for item in LAYOUT['readouts']:
        if asleep and 'aod' not in item: continue
        item = {**item, **item['aod']} if asleep else item
        place_text(art, FONTS[item['font']], item['sample'], item['x'], item['y'], item['w'], item['align'], ink)
    if asleep: return art.finish()
    paste(art, segment_bar(6, on=WHITE, off=LINE, **BAR), LAYOUT['battery']['x'], LAYOUT['battery']['y'])
    sun = LAYOUT['sun']
    for name, text in [('sunrise', '0639'), ('sunset', '1820')]:
        for i, digit in enumerate(text):
            paste(art, FONTS['small'].digit(digit, WHITE),
                  sun[name]['x']+i*sun['digitWidth']+(sun['colonWidth'] if i > 1 else 0), sun[name]['y'])
    paste(art, make_weather_icon('partly-cloudy', **WEATHER), LAYOUT['weather']['iconX'], LAYOUT['weather']['iconY'])
    ring(art, .82)
    paste(art, status_image('alarm'), LAYOUT['status'][0]['x'], LAYOUT['status'][0]['y'])
    image = art.finish()
    image.paste(moon_art(11, **MOON).finish(), LAYOUT['moon']['x'], LAYOUT['moon']['y'])
    return image


def ring(art, level):
    r = LAYOUT['ring']
    for share, color in ((1, (36, 39, 44, 255)), (level, WHITE)):
        steps = round(240*share)
        art.line([(r['x']+r['radius']*math.sin(2*math.pi*i/240), r['y']-r['radius']*math.cos(2*math.pi*i/240))
                  for i in range(steps+1)], r['width'], color)


def period_image(text, asleep):
    art = Art(36, 18)
    art.text(text, 1, 2, 13, SLEEP if asleep else MID, weight=600)
    return art


def strip(today, asleep):
    return week_strip(today, ink=SLEEP if asleep else BLACK, muted=SLEEP_FAINT if asleep else FAINT,
                      pill=None if asleep else WHITE, **WEEK)


def month(index, asleep):
    return month_image(MONTHS[index], 12, 46, 18, SLEEP if asleep else MID)


def generate(images, artifacts):
    out = images/'analog'
    save_common(out)
    for asleep, suffix, name in ((False, '', 'awake'), (True, '-sleep', 'sleep')):
        ink = SLEEP if asleep else WHITE
        draw_dial(asleep).save(out/f'dial-{name}.png')
        for font, style in FONTS.items():
            if asleep and font == 'seconds': continue
            style.save(out, font+suffix, MID if font == 'seconds' else ink, MARKS if font in ('large', 'medium', 'small') else ())
        for i in range(12): month(i, asleep).save(out/f'month{suffix}/{i+1}.png')
        for i in range(7): strip(i, asleep).save(out/f'week-strip{suffix}/{i+1}.png')
        for text in ('AM', 'PM'): period_image(text, asleep).save(out/f'{text.lower()}{suffix}.png')
    for lit in range(11): segment_bar(lit, on=WHITE, off=LINE, **BAR).save(out/f'battery-bar/{lit}.png')
    for item in LAYOUT['status']: status_image(item['src']).save(out/f'status/{item["src"]}.png')
    save_weather_icons(out, **WEATHER)
    save_moons(out, **MOON)
    return preview(False), preview(True)

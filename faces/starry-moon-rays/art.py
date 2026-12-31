"""Starry Moon Rays: the shared ray dial over a night sky, with moon phase."""
from pathlib import Path
import re

from canvas import Canvas
from night import (limit_colors, moon_art, paint_sky, paint_stars, save_moons, save_twinkles,
                   twinkle_star)
from rays import draw_date, draw_dial, ray_preview, save_ray_clock
from smooth import SmoothArt

CONFIG = (Path(__file__).parent/'config.js').read_text(encoding='utf-8')
MOON = tuple(map(int, re.search(r'moonPosition = \{ x: (\d+), y: (\d+)', CONFIG).groups()))
TWINKLERS = [tuple(map(int, pair)) for pair in
             re.findall(r'\[(\d+), (\d+)\]', CONFIG[CONFIG.index('twinklers ='):])]
DATE_INK = (205, 214, 235, 255)


def ray_start(i):
    if abs(i-30) <= 2: return 146             # Below the date.
    if min(i, 60-i) <= 3: return 138          # Above the moon.
    return 82


def draw_night_dial(art, x, y, asleep):
    if asleep:
        draw_dial(art, x, y, True)
        return
    paint_sky(art)
    paint_stars(art, clear=[(MOON[0]+42, MOON[1]+42, 44), (195, 334, 34),
                            *((sx, sy, 9) for sx, sy in TWINKLERS)])
    draw_dial(art, x, y, False, ray_start, .30, (190, 208, 245))
    limit_colors(art)


def dial_with_details(art, x, y, asleep):
    draw_night_dial(art, x, y, asleep)
    for i, (sx, sy) in enumerate(TWINKLERS):
        art.paste(twinkle_star(1 if i % 5 == 0 else .48).finish(), sx-7, sy-7)
    art.paste(moon_art(11).finish(), *MOON)
    draw_date(art, DATE_INK)


def generate(images, artifacts):
    """Write images/ and return the (awake, AOD) design previews."""
    out = images/'analog'
    Canvas(1, 1).save(out/'tap.png')
    save_ray_clock(out, draw_night_dial, DATE_INK)
    save_moons(out)
    save_twinkles(out)
    sheet = SmoothArt(10*88+4, 3*88+4, black=True)
    for index in range(30):
        sheet.paste(moon_art(index).finish(), 4+index % 10*88, 4+index//10*88)
    sheet.save(artifacts/'moon-phases.png')
    return ray_preview(False, dial_with_details), ray_preview(True, draw_night_dial)

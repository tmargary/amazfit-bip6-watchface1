"""Starry Moon Rays: a dim moon at the center, faint moonlight, and a comet for
the seconds. Deliberately sparse: brightness is reserved for the hands."""
import math
from pathlib import Path
import random
import re

from analog import Art, clock_preview, save_clock, save_digits, save_weekdays
from canvas import Canvas
from night import limit_colors, moon_art, paint_stars, save_moons, save_twinkles, twinkle_star
from smooth import SmoothArt

CONFIG = (Path(__file__).parent/'config.js').read_text(encoding='utf-8')
MOON = tuple(map(int, re.search(r'moonPosition = \{ x: (\d+), y: (\d+)', CONFIG).groups()))
TWINKLERS = [tuple(map(int, pair)) for pair in
             re.findall(r'\[(\d+), (\d+)\]', CONFIG[CONFIG.index('twinklers ='):])]
MOON_RADIUS = 62
MOON_STYLE = {'radius': MOON_RADIUS, 'size': 132, 'dark': (13, 16, 28), 'bright': (150, 158, 180), 'halo': 0}
ORBIT = 82  # Comet's distance from the center.
AOD_DOT = (122, 126, 134)
REVEAL_FRAMES = 16  # Must match revealFrames in config.js.
GOLD = (255, 206, 138)
SILVER = (232, 236, 244)
DIM = (143, 147, 146)
DATE_INK = (128, 138, 165, 255)
AOD_DATE_INK = (130, 133, 140, 255)
# (width, height, pivot x, pivot y); pivots must match layout.hands in config.js.
HANDS = {'hour': (15, 126, 7, 116), 'minute': (15, 168, 7, 158), 'second': (52, 92, 9, 92)}
TAPERS = {'hour': [(0, 4.2), (30, 5), (111, 4.4)], 'minute': [(0, 3.4), (30, 3.8), (153, 3)]}


def hour_dots(x, y):
    """Twelve dot centers on a rounded-square track, from 12 o'clock."""
    for i in range(12):
        dx, dy = math.sin(i*math.pi/6), -math.cos(i*math.pi/6)
        reach = (abs(dx/170)**4+abs(dy/200)**4)**-.25
        yield x+dx*reach, y+dy*reach


def draw_night(art, x, y, asleep):
    if not asleep:
        # Moonlight: a soft glow plus thin beams of uneven length and strength.
        rng = random.Random(4)
        for py in range(art.h):
            for px in range(art.w):
                distance = math.hypot(px+.5-x, py+.5-y)
                near = math.exp(-max(0, distance-MOON_RADIUS)/16)
                far = math.exp(-(distance/135)**2)
                noise = rng.random()-.5
                art.data[py*art.w+px] = (*(max(0, c+noise) for c in (
                    16*near+5*far, 20*near+7*far, 38*near+19*far)), 1.0)
        for i in range(72):
            angle = (i+rng.uniform(-.3, .3))*math.pi/36
            length, strength = rng.uniform(45, 125), rng.uniform(.05, .17)
            points = [(x+d*math.sin(angle), y-d*math.cos(angle), w)
                      for d, w in ((MOON_RADIUS+1, 1.4), (MOON_RADIUS+length, 2.2))]
            art.stroke(points, (150, 172, 225), lambda t: strength*(1-t)**1.5)
        paint_stars(art, 85, clear=[(x, y, 100), (x, 352, 46), *((sx, sy, 12) for sx, sy in TWINKLERS),
                                     *((px, py, 16) for px, py in hour_dots(x, y))])
    for i, (px, py) in enumerate(hour_dots(x, y)):
        quarter = i % 3 == 0
        shade = AOD_DOT if asleep else (232, 238, 250) if quarter else (186, 196, 220)
        art.circle(px, py, 3.6 if quarter else 2.6, shade)
    if not asleep: limit_colors(art)


def draw_hand(art, kind, transform, asleep):
    if kind == 'second':
        # The comet's tail curves back along its orbit.
        for step in range(30, 0, -1):
            angle = step/30*math.radians(26)
            fade = (1-step/31)**2
            px, py = transform(ORBIT*-math.sin(angle), -ORBIT*math.cos(angle))
            art.stroke([(px, py, .8+2.2*fade)]*2, GOLD, lambda t: .30*fade)
        px, py = transform(0, -ORBIT)
        art.stroke([(px, py, 9)]*2, GOLD, lambda t: .16)
        art.circle(px, py, 2.4, (255, 236, 205))
        return
    points = [(*transform(0, -distance), width) for distance, width in TAPERS[kind]]
    if not asleep:
        # Dark edge keeps the silver hands clear of a bright moon.
        art.stroke([(px, py, width+4) for px, py, width in points], (4, 6, 12), lambda t: .55)
    art.stroke(points, DIM if asleep else SILVER)


def draw_hub(art, x, y, asleep):
    art.circle(x, y, 3.6, DIM if asleep else SILVER)
    art.circle(x, y, 1.4, (0, 0, 0) if asleep else (8, 10, 18))


def smooth_step(t):
    t = max(0, min(1, t))
    return t*t*(3-2*t)


def reveal_frame(k):
    """Cover for wake progress k, 0 to 1. At 0 it equals the always-on dial.
    Light first spreads outward from the moon's rim, then the moon brightens."""
    art = SmoothArt(390, 450)
    dots = SmoothArt(390, 450)
    for i, (px, py) in enumerate(hour_dots(195, 225)):
        dots.circle(px, py, 2.6 if i % 3 else 3.6, AOD_DOT)
    front = MOON_RADIUS-65+k*(.55+.45*k)*(330-MOON_RADIUS+65)
    disk = 1-smooth_step((k-.4)/.6)
    for y in range(450):
        for x in range(390):
            distance = math.hypot(x+.5-195, y+.5-225)
            outside = smooth_step((distance-front)/75) if k else 1
            inside = max(0, min(1, MOON_RADIUS+.5-distance))
            cover = round((disk*inside+outside*(1-inside))*40)/40
            if cover:
                r, g, b, a = dots.data[y*390+x]
                art.data[y*390+x] = (round(r*a), round(g*a), round(b*a), cover)
    return art.finish()


def draw_date(art, ink):
    for text, right in [('THU', 198), ('08', 229)]:
        label = Art(60, 18)
        label.text(text, 60, 0, 13, ink, align='right', weight=500)
        art.paste(label.finish(), right-60, 344)


def aod_preview():
    def dial(art, x, y, asleep):
        draw_night(art, x, y, asleep)
        draw_date(art, AOD_DATE_INK)
    return clock_preview(True, dial, draw_hand, draw_hub, SmoothArt).finish()


def night_preview(index, cover=None):
    def dial(art, x, y, asleep):
        draw_night(art, x, y, asleep)
        for i, (sx, sy) in enumerate(TWINKLERS):
            art.paste(twinkle_star(1 if i == 1 else .48).finish(), sx-7, sy-7)
        art.paste(moon_art(index, **MOON_STYLE).finish(), *MOON)
        if cover: art.paste(cover, 0, 0)
        draw_date(art, DATE_INK)
    return clock_preview(False, dial, draw_hand, draw_hub, SmoothArt).finish()


def generate(images, artifacts):
    """Write images/ and return the (awake, AOD) design previews."""
    out = images/'analog'
    Canvas(1, 1).save(out/'tap.png')
    save_clock(out, draw_night, draw_hand, draw_hub, hands=HANDS, dial_size=(390, 450),
               surface=SmoothArt, opaque=True)
    save_digits(out, 'date', 13, 12, 18, DATE_INK, weight=500)
    save_weekdays(out, 13, 58, 18, DATE_INK, align='right')
    save_digits(out, 'date-sleep', 13, 12, 18, AOD_DATE_INK, weight=500)
    save_weekdays(out, 13, 58, 18, AOD_DATE_INK, align='right', folder='week-sleep')
    save_moons(out, **MOON_STYLE)
    save_twinkles(out)
    covers = [reveal_frame(i/REVEAL_FRAMES) for i in range(REVEAL_FRAMES)]
    for i, cover in enumerate(covers): cover.save(out/f'reveal/{i}.png')
    strip = Canvas(5*400+10, 470, (10, 12, 12, 255))
    for i, frame in enumerate((0, 5, 8, 11, 14)): strip.paste(night_preview(11, covers[frame]), 10+i*400, 10)
    strip.save(artifacts/'wake-animation.png')
    # The face near new moon, at a crescent and at full moon.
    sheet = Canvas(3*400+10, 470, (10, 12, 12, 255))
    awake = night_preview(11)
    for i, index in enumerate((0, 4, 15)): sheet.paste(night_preview(index), 10+i*400, 10)
    sheet.save(artifacts/'moon-phases.png')
    return awake, aod_preview()

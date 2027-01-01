"""Starry Moon Rays: a dim moon at the center, faint moonlight, and a comet for
the seconds. Deliberately sparse: brightness is reserved for the hands."""
import math
from pathlib import Path
import re

from analog import Art, clock_preview, hand_preview, save_clock, save_digits, save_weekdays
from canvas import Canvas
from hands import HAND_SIZES, HAND_STYLES, no_hub, styled_hand
from night import limit_colors, moon_art, paint_corona, paint_stars, save_moons, save_twinkles, twinkle_star
from smooth import SmoothArt
from zodiac import ZODIAC, constellation_art, save_zodiac

CONFIG = (Path(__file__).parent/'config.js').read_text(encoding='utf-8')
MOON = tuple(map(int, re.search(r'moonPosition = \{ x: (\d+), y: (\d+)', CONFIG).groups()))
TWINKLERS = [tuple(map(int, pair)) for pair in
             re.findall(r'\[(\d+), (\d+)\]', CONFIG[CONFIG.index('twinklers ='):])]
ZODIAC_AT = tuple(map(int, re.search(r'zodiacPosition = \{ x: (\d+), y: (\d+)', CONFIG).groups()))
ZODIAC_SIZE = (130, 100)
MOON_RADIUS = 62
MOON_STYLE = {'radius': MOON_RADIUS, 'size': 132, 'dark': (20, 24, 40), 'bright': (194, 202, 222), 'halo': 0}
ORBIT = 82  # Comet's distance from the center.
DOTS = (5.6, 4.2)  # Radius at 12, 3, 6 and 9, and elsewhere.
AOD_DOT = (184, 188, 196)
REVEAL_FRAMES = 16  # Must match revealFrames in config.js.
GOLD = (255, 206, 138)
DATE_INK = (200, 210, 235, 255)
AOD_DATE_INK = (198, 201, 208, 255)
ZODIAC_STYLE = {'line': (140, 158, 214), 'width': 1.7, 'opacity': .8, 'size': 1.35}
HAND_BOLD = {'bold': 1.6, 'sleep_color': (206, 209, 212)}
HAND_STYLE = 'breguet'  # Any name in base/art/hands.py; compare with: npm run hands starry-moon-rays
# (width, height, pivot x, pivot y); pivots must match layout.hands in config.js.
HANDS = {**HAND_SIZES, 'second': (52, 92, 9, 92)}


def hour_dots(x, y):
    """Twelve dot centers on a rounded-square track, from 12 o'clock."""
    for i in range(12):
        dx, dy = math.sin(i*math.pi/6), -math.cos(i*math.pi/6)
        reach = (abs(dx/170)**4+abs(dy/200)**4)**-.25
        yield x+dx*reach, y+dy*reach


def draw_night(art, x, y, asleep):
    if not asleep:
        paint_corona(art, x, y, MOON_RADIUS, strength=2)
        paint_stars(art, 85, clear=[(x, y, 100), (x, 94, 66), (x, 352, 46), *((sx, sy, 12) for sx, sy in TWINKLERS),
                                     *((px, py, 16) for px, py in hour_dots(x, y))])
    for i, (px, py) in enumerate(hour_dots(x, y)):
        quarter = i % 3 == 0
        shade = AOD_DOT if asleep else (232, 238, 250) if quarter else (206, 216, 240)
        art.circle(px, py, DOTS[0 if quarter else 1], shade)
    if not asleep: limit_colors(art)


def draw_comet(art, transform):
    # The comet's tail curves back along its orbit.
    for step in range(30, 0, -1):
        angle = step/30*math.radians(26)
        fade = (1-step/31)**2
        px, py = transform(ORBIT*-math.sin(angle), -ORBIT*math.cos(angle))
        art.stroke([(px, py, .8+2.2*fade)]*2, GOLD, lambda t: .30*fade)
    px, py = transform(0, -ORBIT)
    art.stroke([(px, py, 9)]*2, GOLD, lambda t: .16)
    art.circle(px, py, 3.2, (255, 236, 205))


draw_hand = styled_hand(HAND_STYLE, draw_comet, **HAND_BOLD)


def smooth_step(t):
    t = max(0, min(1, t))
    return t*t*(3-2*t)


def reveal_frame(k):
    """Cover for wake progress k, 0 to 1. At 0 it equals the always-on dial.
    Light first spreads outward from the moon's rim, then the moon brightens."""
    art = SmoothArt(390, 450)
    dots = SmoothArt(390, 450)
    for i, (px, py) in enumerate(hour_dots(195, 225)):
        dots.circle(px, py, DOTS[1 if i % 3 else 0], AOD_DOT)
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
    for text, right in [('THU', 196), ('08', 235)]:
        label = Art(74, 22)
        label.text(text, 74, 0, 17, ink, align='right', weight=600)
        art.paste(label.finish(), right-74, 342)


def aod_preview():
    def dial(art, x, y, asleep):
        draw_night(art, x, y, asleep)
        draw_date(art, AOD_DATE_INK)
    return clock_preview(True, dial, draw_hand, no_hub, SmoothArt).finish()


def night_preview(index, cover=None, style=None, zodiac='Capricornus'):
    def dial(art, x, y, asleep):
        draw_night(art, x, y, asleep)
        for i, (sx, sy) in enumerate(TWINKLERS):
            art.paste(twinkle_star(1 if i == 1 else .48).finish(), sx-7, sy-7)
        art.paste(constellation_art(zodiac, *ZODIAC_SIZE, **ZODIAC_STYLE).finish(), *ZODIAC_AT)
        art.paste(moon_art(index, **MOON_STYLE).finish(), *MOON)
        if cover: art.paste(cover, 0, 0)
        draw_date(art, DATE_INK)
    hand = styled_hand(style, draw_comet, **HAND_BOLD) if style else draw_hand
    return clock_preview(False, dial, hand, no_hub, SmoothArt).finish()


def hand_sheet():
    """Every hand style on this dial, awake above always-on."""
    columns = 4
    cell_w, cell_h = 330, 450
    rows = -(-len(HAND_STYLES)//columns)
    sheet = Canvas(columns*cell_w+10, rows*cell_h+10, (10, 12, 12, 255))
    backs = {}
    for asleep in (False, True):
        back = SmoothArt(390, 450, black=True)
        draw_night(back, 195, 225, asleep)
        if not asleep: back.paste(moon_art(11, **MOON_STYLE).finish(), *MOON)
        backs[asleep] = back
    for number, name in enumerate(HAND_STYLES):
        left, top = 10+number % columns*cell_w, 10+number//columns*cell_h
        for asleep in (False, True):
            face = SmoothArt(390, 450)
            face.data = list(backs[asleep].data)
            for kind, angle in (('hour', 304.5), ('minute', 54)):
                hand_preview(face, kind, angle, asleep, styled_hand(name, **HAND_BOLD))
            image = face.finish()
            # Crop to the part with hands: awake in full, always-on below it.
            x0, y0, w, h, dy = (35, 45, 320, 270, 0) if not asleep else (35, 55, 320, 160, 274)
            crop = Canvas(w, h)
            for y in range(h):
                start = ((y+y0)*390+x0)*4
                crop.data[y*w*4:(y+1)*w*4] = image.data[start:start+w*4]
            if not asleep:
                label = Art(w, 24)
                label.text(f'{number}  {name}'+(' (now)' if name == HAND_STYLE else ''), 8, 4, 13, (255, 206, 138, 255), weight=600)
                crop.paste(label.finish(), 0, 244)
            sheet.paste(crop, left, top+dy)
    return sheet


def generate(images, artifacts):
    """Write images/ and return the (awake, AOD) design previews."""
    out = images/'analog'
    Canvas(1, 1).save(out/'tap.png')
    save_clock(out, draw_night, draw_hand, no_hub, hands=HANDS, dial_size=(390, 450),
               surface=SmoothArt, opaque=True)
    save_digits(out, 'date', 17, 15, 23, DATE_INK, weight=600)
    save_weekdays(out, 17, 74, 23, DATE_INK, weight=600, align='right')
    save_digits(out, 'date-sleep', 17, 15, 23, AOD_DATE_INK, weight=600)
    save_weekdays(out, 17, 74, 23, AOD_DATE_INK, weight=600, align='right', folder='week-sleep')
    save_moons(out, **MOON_STYLE)
    save_twinkles(out)
    save_zodiac(out, *ZODIAC_SIZE, **ZODIAC_STYLE)
    chart = SmoothArt(6*150, 2*150, black=True)
    for i, name in enumerate(ZODIAC):
        left, top = i % 6*150+10, i//6*150+8
        chart.paste(constellation_art(name, *ZODIAC_SIZE, **ZODIAC_STYLE).finish(), left, top)
        label = Art(130, 20)
        label.text(name, 65, 2, 10, (128, 138, 165, 255), align='center')
        chart.paste(label.finish(), left, top+112)
    chart.finish().save(artifacts/'zodiac.png')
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

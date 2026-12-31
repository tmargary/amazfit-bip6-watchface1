"""Rays: fading radial lines, a rectangular marker track and tapered hands."""
import math

from analog import (IVORY, SCALE, clock_preview, save_clock, save_common, save_digits,
                    save_weekdays)
from system_font import rasterize

AMBER = (255, 181, 46, 255)
DATE_INK = (176, 178, 182, 255)
DIM = (143, 147, 146, 255)
# Half extents of the marker track, from the dial center.
OUTER, INNER = (172, 203), (137, 168)
# (width, height, pivot x, pivot y); pivots must match layout.hands in index.js.
HANDS = {'hour': (19, 146, 9, 136), 'minute': (19, 167, 9, 157), 'second': (9, 212, 4, 176)}
# (distance from pivot, width): a flare at the hub that narrows along the hand.
TAPERS = {
    'hour': [(0, 16), (12, 10.5), (28, 7), (55, 5.6), (131, 5)],
    'minute': [(0, 14), (12, 8.6), (26, 5), (50, 3.8), (153, 3.4)]
}


def edge(box, angle):
    """Distance from the center to a rectangle edge at `angle` from 12 o'clock."""
    dx, dy = abs(math.sin(angle)), abs(math.cos(angle))
    return min(box[0]/dx if dx > 1e-9 else math.inf, box[1]/dy if dy > 1e-9 else math.inf)


def draw_dial(art, x, y, asleep):
    def at(angle, distance):
        return x+distance*math.sin(angle), y-distance*math.cos(angle)
    for i in range(60):
        angle = i*math.pi/30
        if not asleep:
            # Rays fade in from the center and out toward the rounded corners.
            # Those behind the date start below it.
            start = 146 if abs(i-30) <= 2 else 82
            end = min(edge(OUTER if i % 5 else INNER, angle)-(0 if i % 5 else 4), 238)
            steps = round((end-start)/3)
            for s in range(steps):
                a, b = start+(end-start)*s/steps, start+(end-start)*(s+1)/steps
                light = min(1, (a-start)/55, max(0, (240-a)/45))
                shade = round(62*light)
                art.line([at(angle, a), at(angle, b)], 1.4, (shade, shade, round(shade*1.04), 255))
        if i % 5 == 0:
            art.line([at(angle, edge(INNER, angle)), at(angle, edge(OUTER, angle))], 2.2,
                     (87, 90, 88, 255) if asleep else (205, 207, 211, 255))


def draw_hand(art, kind, transform, asleep):
    if kind == 'second':
        art.line([transform(0, 32), transform(0, -60)], 2.8, AMBER)
        art.line([transform(0, -60), transform(0, -173)], 2.2, AMBER)
        return
    color = DIM if asleep else IVORY
    taper = TAPERS[kind]
    for (d1, w1), (d2, w2) in zip(taper, taper[1:]):
        steps = math.ceil((d2-d1)*SCALE)
        for s in range(steps+1):
            px, py = transform(0, -(d1+(d2-d1)*s/steps))
            art.circle(px, py, (w1+(w2-w1)*s/steps)/2, color)


def draw_hub(art, x, y, asleep):
    art.circle(x, y, 5.4, DIM if asleep else AMBER)
    art.circle(x, y, 1.9, (40, 26, 0, 255) if not asleep else (0, 0, 0, 255))


STYLE = (draw_dial, draw_hand, draw_hub)


def awake_preview():
    # Date goes on its own layer below the hands, as on the watch.
    def dial_with_date(art, x, y, asleep):
        draw_dial(art, x, y, asleep)
        for text, top in [('08', 308), ('THU', 342)]:
            glyph = rasterize(text, 15, DATE_INK, SCALE, weight=500)
            art.canvas.paste(glyph, round(195*SCALE-glyph.w/2), top*SCALE)
    return clock_preview(False, dial_with_date, draw_hand, draw_hub)


def generate(images, artifacts):
    """Write images/ and return the (awake, AOD) design previews."""
    out = images/'analog'
    save_common(out)
    save_clock(out, *STYLE, hands=HANDS, dial_size=(390, 450))
    save_digits(out, 'date', 15, 13, 20, DATE_INK, weight=500)
    save_weekdays(out, 15, 56, 20, DATE_INK)
    return awake_preview().finish(), clock_preview(True, *STYLE).finish()

"""Rays: fading radial lines, a rectangular marker track and tapered hands."""
import math

from analog import IVORY, Art, clock_preview, save_clock, save_digits, save_weekdays
from canvas import Canvas
from smooth import SmoothArt

AMBER = (255, 181, 46)
MARK = (205, 207, 211)
RAY = .36  # Peak ray opacity
DATE_INK = (176, 178, 182, 255)
DIM = (143, 147, 146)
# Half extents of the marker track, from the dial center.
OUTER, INNER = (172, 203), (137, 168)
# (width, height, pivot x, pivot y); pivots must match layout.hands in index.js.
HANDS = {'hour': (19, 146, 9, 136), 'minute': (19, 167, 9, 157), 'second': (9, 212, 4, 176)}
# (distance from pivot, width): a flare at the hub that narrows along the hand.
TAPERS = {
    'hour': [(0, 16), (12, 11), (28, 7.8), (55, 6.6), (131, 6)],
    'minute': [(0, 14), (12, 9.2), (26, 5.8), (50, 4.8), (153, 4.4)],
    'second': [(-32, 3.2), (60, 3.2), (173, 2.6)]
}


def edge(box, angle):
    """Distance from the center to a rectangle edge at `angle` from 12 o'clock."""
    dx, dy = abs(math.sin(angle)), abs(math.cos(angle))
    return min(box[0]/dx if dx > 1e-9 else math.inf, box[1]/dy if dy > 1e-9 else math.inf)


def draw_dial(art, x, y, asleep):
    def at(angle, distance, width):
        return x+distance*math.sin(angle), y-distance*math.cos(angle), width
    for i in range(60):
        angle = i*math.pi/30
        if not asleep:
            # Rays fade in from the center and out toward the rounded corners.
            # Those behind the date start below it.
            start = 146 if abs(i-30) <= 2 else 82
            end = min(edge(OUTER if i % 5 else INNER, angle)-(0 if i % 5 else 5), 238)

            def light(t):
                distance = start+(end-start)*t
                return RAY*min(1, (distance-start)/55, max(0, (240-distance)/45))
            # One color with varying strength: packaged images hold 256 colors.
            art.stroke([at(angle, start, 1.3), at(angle, end, 2)], MARK, light)
        if i % 5 == 0:
            art.stroke([at(angle, edge(INNER, angle), 2.8), at(angle, edge(OUTER, angle), 2.8)],
                       (87, 90, 88) if asleep else MARK)


def draw_hand(art, kind, transform, asleep):
    color = AMBER if kind == 'second' else DIM if asleep else IVORY[:3]
    art.stroke([(*transform(0, -distance), width) for distance, width in TAPERS[kind]], color)


def draw_hub(art, x, y, asleep):
    art.circle(x, y, 5.4, DIM if asleep else AMBER)
    art.circle(x, y, 1.9, (40, 26, 0) if not asleep else (0, 0, 0))


STYLE = (draw_dial, draw_hand, draw_hub)


def awake_preview():
    # Date goes on its own layer below the hands, as on the watch.
    def dial_with_date(art, x, y, asleep):
        draw_dial(art, x, y, asleep)
        for text, top in [('08', 308), ('THU', 342)]:
            label = Art(60, 20)
            label.text(text, 30, 0, 15, DATE_INK, align='center', weight=500)
            art.paste(label.finish(), 165, top)
    return clock_preview(False, dial_with_date, draw_hand, draw_hub, SmoothArt)


def generate(images, artifacts):
    """Write images/ and return the (awake, AOD) design previews."""
    out = images/'analog'
    Canvas(1, 1).save(out/'tap.png')
    save_clock(out, *STYLE, hands=HANDS, dial_size=(390, 450), surface=SmoothArt, opaque=True)
    save_digits(out, 'date', 15, 13, 20, DATE_INK, weight=500)
    save_weekdays(out, 15, 56, 20, DATE_INK)
    return awake_preview().finish(), clock_preview(True, *STYLE, SmoothArt).finish()

"""Hand styles for any face. Pick one by name:

    save_clock(out, dots, styled_hand('leaf'), no_hub, hands=HAND_SIZES, surface=SmoothArt)

All styles share HAND_SIZES, so switching never changes the watch code. A face
uses hands: { hour: { x: 16, y: 121 }, minute: { x: 16, y: 163 } } in its layout.
Compare them on a face with: npm run hands <face>

A style is a function (pen, minute) that adds shapes. Shapes use d, the distance
from the pivot toward the tip, and s, the distance to the right of the hand.
"""
import math

from smooth import GAMMA, SOFT, SmoothArt

# (width, height, pivot x, pivot y)
HAND_SIZES = {'hour': (33, 142, 16, 121), 'minute': (33, 184, 16, 163)}
HOUR, MINUTE = 113, 155  # Tip distances.

SILVER = (240, 242, 246)
STEEL = (150, 163, 194)
GLOW = (190, 208, 255)
NIGHT = (22, 27, 44)
DIM = (143, 147, 146)
EDGE = (4, 6, 12)


def fade(start, end):
    """Opacity rising from 0 to 1 between two distances."""
    def opacity(d):
        t = max(0, min(1, (d-start)/(end-start)))
        return t*t*(3-2*t)
    return opacity


class Pen:
    """Collects shapes, then draws a dark edge below them all. depth(d, s) is
    the distance inside the shape, negative outside."""
    def __init__(self, bold=0):
        self.shapes, self.bold = [], bold

    def add(self, depth, box, left=SILVER, right=None, opacity=None, edge=True, dim=1):
        self.shapes.append((depth, box, left, right or left, opacity, edge, dim))

    def profile(self, points, **style):
        """Points are (distance, half width); straight between points."""
        def depth(d, s):
            if d < points[0][0]: return points[0][1]-math.hypot(d-points[0][0], s)
            for (d1, w1), (d2, w2) in zip(points, points[1:]):
                if d <= d2: return w1+(w2-w1)*(d-d1)/(d2-d1)-abs(s)
            return points[-1][1]-math.hypot(d-points[-1][0], s)
        width = max(w for _, w in points)
        self.add(depth, (points[0][0]-width, points[-1][0]+width, width), **style)

    def bar(self, start, end, radius, **style):
        self.profile([(start, radius), (end, radius)], **style)

    def disc(self, at, radius, side=0, **style):
        self.add(lambda d, s: radius-math.hypot(d-at, s-side), (at-radius, at+radius, radius+abs(side)), **style)

    def ring(self, at, outer, inner, **style):
        outer, inner = outer+self.bold, inner+self.bold  # Keeps the hole open.
        def depth(d, s):
            r = math.hypot(d-at, s)
            return min(outer-r, r-inner)
        self.add(depth, (at-outer, at+outer, outer), **style)

    def outline(self, start, end, radius, line, **style):
        def depth(d, s):
            inside = radius-math.hypot(d-max(start, min(end, d)), s)
            return line/2-abs(inside-line/2)
        self.add(depth, (start-radius, end+radius, radius), **style)

    def crescent(self, at, radius, bite, shift, **style):
        def depth(d, s):
            return min(radius-math.hypot(d-at, s), math.hypot(d-at-shift, s)-bite)
        self.add(depth, (at-radius, at+radius, radius), **style)

    def draw(self, art, transform, asleep, sleep_color=DIM):
        if not asleep:
            for depth, box, _, _, opacity, edge, _ in self.shapes:
                if edge: self.paint(art, transform, depth, box, EDGE, EDGE, opacity, .7, 2+self.bold)
        for depth, box, left, right, opacity, _, dim in self.shapes:
            if asleep: left = right = tuple(round(c*dim) for c in sleep_color)
            self.paint(art, transform, depth, box, left, right, opacity, 1, self.bold)

    @staticmethod
    def paint(art, transform, depth, box, left, right, opacity, strength, grow):
        ox, oy = transform(0, 0)
        ux, uy = (a-b for a, b in zip(transform(0, -1), (ox, oy)))
        vx, vy = (a-b for a, b in zip(transform(1, 0), (ox, oy)))
        pad = grow+SOFT
        corners = [(ox+d*ux+s*vx, oy+d*uy+s*vy) for d in (box[0]-pad, box[1]+pad) for s in (-box[2]-pad, box[2]+pad)]
        xs, ys = zip(*corners)
        for y in range(max(0, math.floor(min(ys))), min(art.h, math.ceil(max(ys))+1)):
            for x in range(max(0, math.floor(min(xs))), min(art.w, math.ceil(max(xs))+1)):
                px, py = x+.5-ox, y+.5-oy
                d, s = px*ux+py*uy, px*vx+py*vy
                cover = max(0, min(1, (depth(d, s)+grow)/SOFT+.5))
                if not cover: continue
                cover = (cover*cover*(3-2*cover))**(1/GAMMA)
                mix = max(0, min(1, s/1.2+.5))
                art.blend(x, y, [a+(b-a)*mix for a, b in zip(left, right)],
                          cover*strength*(opacity(d) if opacity else 1))


def blade(pen, minute):
    """Floating faceted blades that emerge from the shadow."""
    points = [(14, .8), (40, 1.7), (120, 3), (MINUTE, .2)] if minute else [(14, 1), (40, 2.6), (86, 4.6), (HOUR, .2)]
    pen.profile(points, right=STEEL, opacity=fade(16, 54))


def needle(pen, minute):
    """Very thin needles with a tiny center point."""
    pen.profile([(-10, 1.5), (0, 1.8), (MINUTE, .7)] if minute else [(-10, 2), (0, 2.6), (HOUR, 1.3)])
    pen.disc(0, 4)


def baton(pen, minute):
    """Floating rounded bars, clear of the center."""
    pen.bar(34, MINUTE-2.4, 2.2) if minute else pen.bar(34, HOUR-3.8, 3.8)


def skeleton(pen, minute):
    """Open outlines that let the moon show through."""
    pen.outline(26, MINUTE-3.8, 3.8, 1.7) if minute else pen.outline(26, HOUR-6, 6, 2)


def crescent(pen, minute):
    """Slim stems; the hour hand carries a small crescent moon."""
    if minute:
        pen.profile([(12, 1.3), (MINUTE, .8)], opacity=fade(12, 40))
        return
    pen.profile([(12, 1.6), (78, 1.5)], opacity=fade(12, 40))
    pen.crescent(88, 10.5, 8.6, 5.2)
    pen.profile([(97, 1.2), (HOUR, .5)])


def breguet(pen, minute):
    """Classic slim hands with an open circle before the tip."""
    at, outer, inner = (118, 5.6, 3.5) if minute else (78, 7.6, 4.9)
    tip = MINUTE if minute else HOUR
    rim = outer+pen.bold+.4  # Stem and tip end in the ring, not in its hole.
    pen.profile([(0, 1.7), (at-rim, 1.3)] if minute else [(0, 2.2), (at-rim, 1.7)])
    pen.ring(at, outer, inner)
    pen.profile([(at+rim, 1.8), (tip, .4)] if minute else [(at+rim, 2.6), (tip, .5)])
    pen.disc(0, 4.4)


def leaf(pen, minute):
    """Soft leaf curves, widest in the middle."""
    tip, width = (MINUTE, 3.5) if minute else (HOUR, 5.6)
    points = [(tip*i/24, .7+(width-.7)*math.sin(math.pi*(i/24)**.9)**1.3) for i in range(24)]+[(tip, .3)]
    pen.profile(points, right=STEEL)
    pen.disc(0, 3.6)


def dauphine(pen, minute):
    """Long faceted kites from the center, broad and sharp."""
    points = [(-12, .3), (16, 4.6), (MINUTE, .2)] if minute else [(-12, .3), (18, 7), (HOUR, .2)]
    pen.profile(points, right=(118, 131, 165))


def arrow(pen, minute):
    """Hairline stems with small arrowheads."""
    tip, head, half = (MINUTE, 15, 4.2) if minute else (HOUR, 17, 6.6)
    pen.bar(10, tip-head+2, 1.1 if minute else 1.5, opacity=fade(8, 40))
    pen.profile([(tip-head, half), (tip, .2)], right=STEEL)


def trail(pen, minute):
    """A bright point with a tail of light, matching the comet."""
    tip, size = (MINUTE-3.4, 3.4) if minute else (HOUR-5.4, 5.4)
    pen.profile([(14, .5), (tip, size*.62)], left=GLOW, opacity=lambda d: .85*max(0, min(1, (d-14)/(tip-14)))**1.6)
    pen.disc(tip, size)


def lume(pen, minute):
    """Dark blades with a glowing line inside."""
    tip, half = (MINUTE, 3.9) if minute else (HOUR, 6)
    pen.profile([(16, half*.55), (tip-22, half), (tip, .6)], left=(92, 104, 140), dim=.55)
    pen.profile([(18, half*.55-1.2), (tip-22, half-1.3), (tip-4, .2)], left=NIGHT, edge=False, dim=.12)
    pen.bar(40, tip-22, .9 if minute else 1.5, left=(222, 232, 255), edge=False)


HAND_STYLES = {style.__name__: style for style in (
    blade, needle, baton, skeleton, crescent, breguet, leaf, dauphine, arrow, trail, lume)}


def styled_hand(name, second=None, bold=0, sleep_color=DIM):
    """Drawing function for save_clock() and clock_preview(). second draws the
    seconds hand: (art, transform). bold thickens every stroke by that many pixels
    per side, up to 1.6; sleep_color is the always-on color."""
    style = HAND_STYLES[name]

    def draw(art, kind, transform, asleep):
        if kind == 'second':
            if second: second(art, transform)
            return
        pen = Pen(bold)
        style(pen, kind == 'minute')
        pen.draw(art, transform, asleep, sleep_color)
    return draw


def check_clipping(bold=0):
    """Fail if a style reaches the border of its image, where it would be cut."""
    for name in HAND_STYLES:
        for kind, (w, h, px, py) in HAND_SIZES.items():
            for asleep in (False, True):
                art = SmoothArt(w, h)
                styled_hand(name, bold=bold)(art, kind, lambda x, y: (px+x, py+y), asleep)
                edge = max(art.data[y*w+x][3] for y in range(h) for x in range(w)
                           if x in (0, w-1) or y in (0, h-1))
                if edge > .02: raise ValueError(f'{name} {kind} hand is clipped by its image')


def no_hub(art, x, y, asleep):
    """Styles that need a center draw it as part of the hands."""

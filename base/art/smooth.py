"""Exact-distance antialiasing for thin lines and hands.

Art (4x supersampling) has 16 edge levels and hard edges; thin strokes then look
stepped on the watch, most of all hands, which the firmware rotates itself.
SmoothArt computes each pixel's distance to the shape and fades the edge over
SOFT pixels. It can replace Art in save_clock() and clock_preview().
"""
import math

from canvas import Canvas

SOFT = 1.7    # Edge width in pixels: wide enough to survive rotation.
GAMMA = 1.35  # Brightens partial pixels, which look too dark on a black screen.


class SmoothArt:
    def __init__(self, w, h, black=False):
        self.w, self.h = w, h
        self.data = [(0.0, 0.0, 0.0, 1.0 if black else 0.0)] * (w*h)

    def blend(self, x, y, color, alpha):
        if alpha <= 0 or not (0 <= x < self.w and 0 <= y < self.h): return
        r, g, b, a = self.data[y*self.w+x]
        out = alpha+a*(1-alpha)
        mix = [(new*alpha+old*a*(1-alpha))/out for new, old in zip(color, (r, g, b))]
        self.data[y*self.w+x] = (*mix, out)

    def stroke(self, points, color, opacity=None):
        """Draw one shape through (x, y, width) points; width varies smoothly.
        opacity(t) optionally fades a two-point stroke along its length."""
        reach = max(p[2] for p in points)/2+SOFT
        left, right = min(p[0] for p in points)-reach, max(p[0] for p in points)+reach
        top, bottom = min(p[1] for p in points)-reach, max(p[1] for p in points)+reach
        segments = []
        for (x1, y1, w1), (x2, y2, w2) in zip(points, points[1:]):
            segments.append((x1, y1, x2-x1, y2-y1, w1/2, (w2-w1)/2, (x2-x1)**2+(y2-y1)**2))
        for y in range(max(0, math.floor(top)), min(self.h, math.ceil(bottom)+1)):
            for x in range(max(0, math.floor(left)), min(self.w, math.ceil(right)+1)):
                px, py, inside, at = x+.5, y+.5, -math.inf, 0
                for x1, y1, dx, dy, r, dr, length in segments:
                    t = max(0, min(1, ((px-x1)*dx+(py-y1)*dy)/length)) if length else 0
                    depth = r+dr*t-math.hypot(px-x1-dx*t, py-y1-dy*t)
                    if depth > inside: inside, at = depth, t
                cover = max(0, min(1, inside/SOFT+.5))
                if cover:
                    cover = (cover*cover*(3-2*cover))**(1/GAMMA)
                    self.blend(x, y, color, cover*(opacity(at) if opacity else 1))

    def blade(self, transform, profile, left, right, opacity=lambda d: 1, grow=0):
        """Faceted hand along 12 o'clock. profile: (distance from pivot, half
        width), smooth between points; left and right color the two facets."""
        ox, oy = transform(0, 0)
        ux, uy = transform(0, -1)
        vx, vy = transform(1, 0)
        ux, uy, vx, vy = ux-ox, uy-oy, vx-ox, vy-oy
        for y in range(self.h):
            for x in range(self.w):
                px, py = x+.5-ox, y+.5-oy
                along, side = px*ux+py*uy, px*vx+py*vy
                if not profile[0][0] <= along <= profile[-1][0]+grow: continue
                half = 0
                for (d1, w1), (d2, w2) in zip(profile, profile[1:]):
                    if d1 <= along <= d2: half = w1+(w2-w1)*(along-d1)/(d2-d1)
                cover = max(0, min(1, (half+grow-abs(side))/SOFT+.5)) if half+grow > .15 else 0
                if not cover: continue
                cover = (cover*cover*(3-2*cover))**(1/GAMMA)
                mix = max(0, min(1, side/1.2+.5))
                self.blend(x, y, [a+(b-a)*mix for a, b in zip(left, right)], cover*opacity(along))

    def circle(self, x, y, r, color):
        self.stroke([(x, y, r*2), (x, y, r*2)], color)

    def paste(self, canvas, x, y):
        for yy in range(canvas.h):
            for xx in range(canvas.w):
                r, g, b, a = canvas.data[(yy*canvas.w+xx)*4:(yy*canvas.w+xx)*4+4]
                self.blend(x+xx, y+yy, (r, g, b), a/255)

    def finish(self):
        out = Canvas(self.w, self.h)
        for i, (r, g, b, a) in enumerate(self.data):
            if a > .002: out.data[i*4:i*4+4] = bytes((round(r), round(g), round(b), round(a*255)))
        return out

    def save(self, path):
        self.finish().save(path)

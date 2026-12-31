"""Night sky, stars and moon phases."""
import math
import random

from smooth import SmoothArt


def limit_colors(art, count=250):
    """Median cut for an opaque SmoothArt. Packaged images hold 256 colors;
    choosing them here keeps the dark sky gradient smooth."""
    seen = {}
    for r, g, b, _ in art.data:
        key = (round(r), round(g), round(b))
        seen[key] = seen.get(key, 0)+1
    boxes = [list(seen)]
    while len(boxes) < count:
        def spread(box):
            return max(max(c[i] for c in box)-min(c[i] for c in box) for i in range(3))
        box = max(boxes, key=lambda b: spread(b)*math.sqrt(math.log(1+sum(seen[c] for c in b))))
        if spread(box) == 0: break
        axis = max(range(3), key=lambda i: max(c[i] for c in box)-min(c[i] for c in box))
        box.sort(key=lambda c: c[axis])
        half, run, cut = sum(math.sqrt(seen[c]) for c in box)/2, 0, 1
        for i, c in enumerate(box):
            run += math.sqrt(seen[c])
            if run >= half:
                cut = max(1, min(len(box)-1, i))
                break
        boxes.remove(box)
        boxes += [box[:cut], box[cut:]]
    table = {}
    for box in boxes:
        total = sum(seen[c] for c in box)
        mean = tuple(round(sum(c[i]*seen[c] for c in box)/total) for i in range(3))
        table.update((c, mean) for c in box)
    art.data = [(*table[(round(r), round(g), round(b))], 1.0) for r, g, b, _ in art.data]


def paint_sky(art, seed=6):
    """Deep blue glow with a faint diagonal star band, black toward the corners."""
    rng = random.Random(seed)
    for y in range(art.h):
        for x in range(art.w):
            u, v = (x-art.w/2)/(art.w/2), (y-art.h/2)/(art.h/2)
            fade = max(0, 1-(abs(u)**3+abs(v)**3)**(2/3)*.92)
            band = math.exp(-((u*.8+v*.62+.12*math.sin(3*u))/.34)**2)
            # Dither hides steps between the few available dark blues.
            noise = rng.random()-.5
            art.data[y*art.w+x] = (*(max(0, min(255, c+noise)) for c in (
                (5+13*band)*fade, (8+13*band)*fade, (24+30*band)*fade)), 1.0)


def paint_corona(art, x, y, radius, seed=9, strength=1):
    """Light around a dark moon, like a solar corona: no lines, only a continuous
    glow whose reach varies with direction and drifts sideways as it fades."""
    rng = random.Random(seed)
    size = 4096

    def ripple(low, high, count):
        """Smooth random function of direction, scaled to 0..1."""
        waves = [(rng.randint(low, high), rng.uniform(0, 2*math.pi), rng.uniform(.5, 1)) for _ in range(count)]
        table = [sum(a*math.cos(k*2*math.pi*i/size+p) for k, p, a in waves) for i in range(size)]
        bottom, top = min(table), max(table)
        return [(value-bottom)/(top-bottom) for value in table]
    broad, streams, wisps, drift = ripple(2, 5, 4), ripple(6, 17, 9), ripple(22, 48, 14), ripple(2, 7, 5)
    for py in range(art.h):
        for px in range(art.w):
            dx, dy = px+.5-x, py+.5-y
            distance = math.hypot(dx, dy)
            out = max(0, distance-radius)
            turn = math.atan2(dy, dx)/(2*math.pi)*size
            # Curl: outer light is offset from the direction it left the rim.
            turn += (drift[int(turn) % size]-.5)*size*.075*math.log(1+out/40)
            a, b, c = (table[int(turn) % size] for table in (broad, streams, wisps))
            reach = 13+30*a*a+52*(.35+.65*a)*b**2.2
            streamer = math.exp(-out/reach)
            # Fine texture appears just off the rim and dissolves with distance.
            texture = 1-.30*(1-c)*min(1, out/10)*math.exp(-out/70)
            inner = math.exp(-out/7)
            halo = math.exp(-(out/115)**1.4)
            light = [strength*(20*inner+30*streamer*texture*w+h*halo)
                     for w, h in ((.62, 3), (.78, 4.5), (1.45, 13))]
            noise = rng.random()-.5  # Dither: hides steps between dark blues.
            art.data[py*art.w+px] = (*(max(0, value+noise) for value in light), 1.0)


def paint_stars(art, count=230, clear=(), seed=11):
    """Scattered stars, denser along the band. clear: (x, y, radius) kept empty."""
    rng = random.Random(seed)
    tints = [(255, 255, 255), (205, 222, 255), (175, 203, 255), (255, 236, 208)]
    placed = 0
    while placed < count:
        x, y = rng.uniform(6, art.w-6), rng.uniform(6, art.h-6)
        u, v = (x-art.w/2)/(art.w/2), (y-art.h/2)/(art.h/2)
        band = math.exp(-((u*.8+v*.62+.12*math.sin(3*u))/.34)**2)
        if rng.random() > .35+.65*band: continue
        if any(math.hypot(x-cx, y-cy) < r for cx, cy, r in clear): continue
        size = rng.random()**5  # Many faint stars, few bright ones.
        star(art, x, y, .55+.75*size, .25+.65*size, rng.choice(tints))
        placed += 1


def star(art, x, y, radius, light, color=(235, 241, 255), glow=0):
    reach = math.ceil(radius*3+glow)
    for py in range(math.floor(y)-reach, math.floor(y)+reach+1):
        for px in range(math.floor(x)-reach, math.floor(x)+reach+1):
            dx, dy = px+.5-x, py+.5-y
            value = math.exp(-(dx*dx+dy*dy)/(2*radius*radius))
            if glow > .1:  # Fine four-point sparkle, growing in smoothly.
                strength = .55*min(1, glow/5)
                value += strength*math.exp(-abs(dx)/(glow*.3))*math.exp(-dy*dy/.5)
                value += strength*math.exp(-abs(dy)/(glow*.3))*math.exp(-dx*dx/.5)
            art.blend(px, py, color, min(1, value*light))


STAR_FRAMES = 24  # Must match starFrames in base/runtime/twinkle.js.


def twinkle_star(level):
    """Star at brightness `level`, 0 (faint) to 1 (sparkling)."""
    art = SmoothArt(15, 15)
    star(art, 7.5, 7.5, .6+.55*level, .25+.75*level, glow=7*max(0, level-.25)/.75)
    return art


# Soft dark plains as (x, y, radius, depth) on a unit disk, loosely like the real ones.
MARIA = [(-.32, -.42, .30, .34), (.20, -.38, .20, .30), (.40, -.16, .22, .34), (-.55, -.02, .30, .30),
         (-.28, .30, .22, .24), (.66, -.30, .11, .30), (.62, .06, .15, .24), (-.02, -.08, .16, .14)]
RAYS = [(-.10, .66, .09), (-.36, .02, .06), (.34, .52, .06)]  # Bright craters.


def moon_art(index, count=30, radius=33, size=84, dark=(26, 31, 50), bright=(246, 240, 224), halo=.20):
    """Phase image: 0 is new, count/2 full, lit on the right while waxing."""
    art = SmoothArt(size, size)
    angle = 2*math.pi*index/count
    lit_share = (1-math.cos(angle))/2
    for y in range(size):
        for x in range(size):
            u, v = (x+.5-size/2)/radius, (y+.5-size/2)/radius
            distance = math.hypot(u, v)
            if distance > 1:
                # Faint halo, stronger when more of the moon is lit.
                glow = halo*lit_share*max(0, 1-(distance-1)*radius/8)**2
                if glow > .01: art.blend(x, y, (150, 175, 225), glow)
            cover = max(0, min(1, (1-distance)*radius/1.5+.5))
            if not cover: continue
            z = math.sqrt(max(0, 1-min(1, distance)**2))
            tone = 1-.16*(1-z)
            for mx, my, r, depth in MARIA:
                tone -= depth*math.exp(-(((u-mx)**2+(v-my)**2)/(r*r))**1.6)*.75
            for mx, my, r in RAYS:
                tone += .13*math.exp(-((u-mx)**2+(v-my)**2)/(r*r))
            sun = u*math.sin(angle)-z*math.cos(angle)
            t = max(0, min(1, (sun+.03)/.22))
            light = t*t*(3-2*t)
            tone = max(0, min(1.05, tone))
            # Dark side keeps a little earthshine, so the disk stays readable.
            color = [min(255, low*tone*(1-light)+high*tone*light) for low, high in zip(dark, bright)]
            art.blend(x, y, color, cover)
    return art


def save_moons(out, count=30, **style):
    for index in range(count):
        moon_art(index, count, **style).save(out/f'moon/{index}.png')


def save_twinkles(out):
    for frame in range(STAR_FRAMES):
        twinkle_star(frame/(STAR_FRAMES-1)).save(out/f'star/{frame}.png')

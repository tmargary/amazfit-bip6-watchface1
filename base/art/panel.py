"""Numerals, labels and small line icons for digital, data-rich faces.

The images match base/runtime/digital.js and readouts.js.
"""
import math

from analog import GLYPH_PAD, SCALE, Art, make_icon
from system_font import rasterize

MONTHS = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC']
WEEK = ['MO','TU','WE','TH','FR','SA','SU']
UNITS = {'percent': '%', 'km': 'km', 'mi': 'mi'}


class Font:
    """size: digit height, cell: width of every digit. height includes guard rows."""
    def __init__(self, size, cell, weight=600):
        self.size, self.cell, self.weight = size, cell, weight
        self.height = size+2*GLYPH_PAD+2

    def digit(self, text, color):
        art = Art(self.cell, self.height)
        glyph = rasterize(text, self.size, color, SCALE, weight=self.weight)
        if glyph.w > art.canvas.w or glyph.h > (self.height-2)*SCALE:
            raise ValueError(f'{text} exceeds its {self.cell} x {self.height} cell')
        # Centered on the common digit height: round digits overshoot equally.
        art.canvas.paste(glyph, (art.canvas.w-glyph.w)//2, round((GLYPH_PAD+self.size/2)*SCALE-glyph.h/2))
        return art

    def mark(self, name, color):
        base = GLYPH_PAD+self.size
        thick = max(1.2, self.size*.1)
        if name in ('minus', 'dash'):
            w = round(self.cell*(.7 if name == 'minus' else 1))
            art = Art(w, self.height)
            art.line([(w*.22, base-self.size/2), (w*.78, base-self.size/2)], thick, color)
        elif name == 'dot':
            art = Art(max(3, round(self.size*.32)), self.height)
            art.circle(art.w/2, base-thick*.7, thick*.75, color)
        elif name == 'degree':
            r = self.size*.15
            art = Art(math.ceil(2*r+thick)+2, self.height)
            art.circle(art.w/2, GLYPH_PAD+r+thick/2, r+thick/2, color)
            art.circle(art.w/2, GLYPH_PAD+r+thick/2, r-thick/2, (0,0,0,0))
        else:
            percent = name == 'percent'
            size = self.size*(.8 if percent else .72)
            glyph = rasterize('%' if percent else UNITS[name][0], size, color, SCALE, weight=500)
            text = rasterize(UNITS[name], size, color, SCALE, weight=500)
            art = Art(math.ceil(text.w/SCALE)+3, self.height)
            # Align bottoms on the digits' baseline.
            art.canvas.paste(text, 2*SCALE, round(base*SCALE)-(text.h if not percent else glyph.h))
        return art

    def save(self, out, folder, color, marks=()):
        for i in range(10): self.digit(str(i), color).save(out/f'{folder}/{i}.png')
        for name in marks: self.mark(name, color).save(out/f'{folder}/{name}.png')

    def pieces(self, sample, color):
        """Images for a preview string such as '6.14k' or '-3°'."""
        marks = {'-': 'minus', '.': 'dot', '°': 'degree', '%': 'percent', 'k': 'km'}
        return [self.mark(marks[c], color) if c in marks else self.digit(c, color) for c in sample]


def place_text(art, font, sample, x, y, w, align, color):
    pieces = font.pieces(sample, color)
    width = sum(piece.w for piece in pieces)
    if width > w: raise ValueError(f'{sample} is wider than {w} px')
    x += {'left': 0, 'center': (w-width)//2, 'right': w-width}[align]
    for piece in pieces:
        art.canvas.paste(piece.canvas, x*SCALE, y*SCALE)
        x += piece.w


def month_image(name, size, w, h, color):
    art = Art(w, h)
    art.text(name, w/2, GLYPH_PAD, size, color, align='center', weight=600)
    return art


def week_strip(today, cell, h, size, ink, muted, pill):
    """Whole week with day `today` (0 Monday) highlighted. pill None: ink only."""
    art = Art(cell*7, h)
    for i, name in enumerate(WEEK):
        middle, on = cell*(i+.5), i == today
        if on and pill:
            r = h/2-1
            art.line([(middle-cell/2+r+2, h/2), (middle+cell/2-r-2, h/2)], 2*r, pill)
        glyph = rasterize(name, size, ink if on else muted, SCALE, weight=700 if on else 600)
        art.canvas.paste(glyph, round(middle*SCALE-glyph.w/2), round(h/2*SCALE-glyph.h/2))
    return art


def frame(art, x, y, w, h, r, color, width=1.2):
    """Rounded panel outline."""
    points = []
    for cx, cy, start in ((x+w-r, y+r, -90), (x+w-r, y+h-r, 0), (x+r, y+h-r, 90), (x+r, y+r, 180)):
        points += [(cx+r*math.cos(math.radians(start+a)), cy+r*math.sin(math.radians(start+a))) for a in range(0, 91, 6)]
    art.line(points+points[:1], width, color)


def segment_bar(lit, segments, w, h, gap, on, off):
    # Opaque black: Zepp's converter spoils soft edges of dark colors.
    art = Art(segments*(w+gap)-gap, h, black=True)
    for i in range(segments):
        art.line([(i*(w+gap)+h/2, h/2), (i*(w+gap)+w-h/2, h/2)], h, on if i < lit else off)
    return art


def line_icon(name, color):
    """18 x 18 icons in one color. The first group comes from analog.make_icon."""
    if name in ('DATE', 'STEP', 'HEART', 'CAL', 'BATTERY'):
        art = Art(18, 18)
        art.canvas.paste(make_icon(name, color).canvas, 0, SCALE)
        return art
    art = Art(18, 18)
    clear = (0, 0, 0, 0)
    def arc(x, y, r, start, end, width=1.4):
        art.line([(x+r*math.cos(math.radians(a)), y+r*math.sin(math.radians(a)))
                  for a in range(start, end+1, 6)], width, color)
    if name == 'drop':
        arc(9, 11, 4.6, -20, 200)
        art.line([(4.7, 9.4), (9, 2.6), (13.3, 9.4)], 1.4, color)
    elif name == 'uv':
        arc(9, 9, 3.2, 0, 360)
        for i in range(8):
            c, s = math.cos(i*math.pi/4), math.sin(i*math.pi/4)
            art.line([(9+5.6*c, 9+5.6*s), (9+7.6*c, 9+7.6*s)], 1.3, color)
    elif name in ('sunrise', 'sunset'):
        arc(9, 13, 4, 180, 360)
        art.line([(1.5, 15.6), (16.5, 15.6)], 1.3, color)
        tip, tail = (2, 6.4) if name == 'sunrise' else (6.4, 2)
        wing = tip+(2.2 if name == 'sunrise' else -2.2)
        art.line([(9, tip), (9, tail)], 1.3, color)
        art.line([(6.8, wing), (9, tip), (11.2, wing)], 1.3, color)
    elif name == 'alarm':
        arc(9, 10, 5.6, 0, 360)
        art.line([(9, 7), (9, 10.2), (11.2, 11.4)], 1.3, color)
        art.line([(2.2, 5), (5, 2.4)], 1.5, color)
        art.line([(15.8, 5), (13, 2.4)], 1.5, color)
    elif name == 'quiet':
        art.circle(8.4, 9.6, 6.4, color)
        art.circle(11.6, 7, 5.6, clear)
    elif name == 'lock':
        art.line([(4.6, 9), (13.4, 9), (13.4, 15), (4.6, 15), (4.6, 9)], 1.5, color)
        arc(9, 6.4, 3, 180, 360)
        art.line([(6, 6.4), (6, 9)], 1.4, color)
        art.line([(12, 6.4), (12, 9)], 1.4, color)
        art.circle(9, 12, 1.1, color)
    elif name in ('phone', 'phone-off'):
        art.line([(5.4, 2.4), (12.6, 2.4), (12.6, 15.6), (5.4, 15.6), (5.4, 2.4)], 1.5, color)
        art.line([(8, 13.2), (10, 13.2)], 1.2, color)
        if name == 'phone-off':
            art.line([(2, 15), (16, 3)], 3.6, clear)
            art.line([(2, 15), (16, 3)], 1.4, color)
    else:
        raise ValueError(f'Unknown icon: {name}')
    return art

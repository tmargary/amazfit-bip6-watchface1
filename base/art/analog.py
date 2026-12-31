"""Reusable supersampled graphics; no image libraries or downloaded fonts.

Every save_* function writes PNGs below `out`, the face's assets/images/analog
folder. A face's art.py picks the ones it needs and adds its own drawing.
"""
import math

from canvas import Canvas
from system_font import rasterize

SCALE = 4
INK = (210, 214, 220, 255)
# Not (244, 246, 250): Zepp's PNG converter turns that color's soft edges solid.
IVORY = (240, 242, 246, 255)
ACCENT = (255, 149, 68, 255)
SECOND_RED = (255, 59, 48, 255)
TRACK = (23, 28, 32, 255)
COOL = (96, 180, 255, 255)
GLYPH_PAD = 2
WEATHER_NAMES = ['sun','moon','partly-cloudy','cloud','rain','snow','storm','sleet',
                 'hail','fog','dust','unknown','moon-cloud','moon-rain']
ICON_COLORS = {
    'DATE': ACCENT,
    'STEP': (255, 132, 113, 255), 'BATTERY': (126, 211, 165, 255),
    'WEATHER_CURRENT': (125, 189, 235, 255), 'HEART': (255, 132, 153, 255),
    'CAL': (255, 175, 99, 255)
}

# Must match defaultArcs in base/runtime/gauges.js: (start, sweep, text middle).
ARCS = {
    'radius': 187, 'text_radius': 207, 'date': (81, 18, 90),
    'slots': [(125, 30, 135), (25, 30, 45), (261, 18, 270)]
}


class Art:
    def __init__(self, w, h, black=False):
        self.w, self.h = w, h
        self.canvas = Canvas(w*SCALE, h*SCALE, (0,0,0,255) if black else (0,0,0,0))

    def circle(self, x, y, r, color):
        x, y, r = x*SCALE, y*SCALE, r*SCALE
        for yy in range(max(0,math.floor(y-r)), min(self.h*SCALE,math.ceil(y+r)+1)):
            for xx in range(max(0,math.floor(x-r)), min(self.w*SCALE,math.ceil(x+r)+1)):
                if (xx+.5-x)**2+(yy+.5-y)**2 <= r*r:
                    self.canvas.rect(xx, yy, 1, 1, color)

    def line(self, points, width, color):
        for (x1,y1),(x2,y2) in zip(points,points[1:]):
            steps = max(1, math.ceil(math.hypot(x2-x1,y2-y1)*SCALE*2))
            for t in range(steps+1):
                self.circle(x1+(x2-x1)*t/steps,y1+(y2-y1)*t/steps,width/2,color)

    def text(self, text, x, y, size=18, color=INK, spacing=3, align='left', weight=None):
        glyph = rasterize(text, size, color, SCALE, weight=weight or (600 if size>=14 or text.isdigit() else 500))
        if align == 'right': x -= glyph.w/SCALE
        if align == 'center': x -= glyph.w/SCALE/2
        self.canvas.paste(glyph,round(x*SCALE),round(y*SCALE))

    def resized(self,w,h):
        scaled=Art(w,h)
        for y in range(h*SCALE):
            for x in range(w*SCALE):
                src_y=min(self.h*SCALE-1,int(y*self.h/h))
                src_x=min(self.w*SCALE-1,int(x*self.w/w))
                p=(src_y*self.w*SCALE+src_x)*4
                scaled.canvas.rect(x,y,1,1,self.canvas.data[p:p+4])
        return scaled

    def finish(self):
        out = Canvas(self.w,self.h)
        src = self.canvas.data
        for y in range(self.h):
            for x in range(self.w):
                samples = [((y*SCALE+dy)*self.w*SCALE+x*SCALE+dx)*4 for dy in range(SCALE) for dx in range(SCALE)]
                alpha = sum(src[p+3] for p in samples)
                if alpha:
                    rgba = tuple(round(sum(src[p+c]*src[p+3] for p in samples)/alpha) for c in range(3)) + (round(alpha/(SCALE*SCALE)),)
                    out.rect(x,y,1,1,rgba)
        return out

    def save(self, path):
        self.finish().save(path)


def draw_hand(art, kind, transform, asleep):
    color=(143,147,146,255) if asleep else IVORY
    def stroke(points,width,ink=color):
        art.line([transform(x,y) for x,y in points],width,ink)
    if kind == 'second':
        stroke([(0,14),(0,-132)],2.2,SECOND_RED)
        # Small counterweight opposite the red needle.
        x,y=transform(0,13)
        art.circle(x,y,2.4,SECOND_RED)
        art.circle(x,y,1.0,(0,0,0,0))
    elif kind == 'hour':
        stroke([(0,0),(0,-20)],3.8)
        stroke([(0,-13),(0,-86)],8.4)
    else:
        stroke([(0,0),(0,-22)],3.0)
        stroke([(0,-18),(0,-126)],10.0)
        # Transparent slot, so the hour hand/dial remains visible underneath.
        stroke([(0,-23),(0,-121)],5.0,(0,0,0,0))


def draw_hub(art,x,y,asleep):
    art.circle(x,y,4.2 if asleep else 5.8,(143,147,146,255) if asleep else IVORY)
    art.circle(x,y,2.4 if asleep else 3.8,(0,0,0,255))
    if not asleep:
        art.circle(x,y,2.0,SECOND_RED)


def hand_preview(art, kind, angle, asleep, hand=draw_hand):
    a=math.radians(angle)
    transform=lambda x,y:(195+x*math.cos(a)-y*math.sin(a),225+x*math.sin(a)+y*math.cos(a))
    if not isinstance(art,Art):
        hand(art,kind,transform,asleep)
        return
    layer=Art(390,450)
    hand(layer,kind,transform,asleep)
    art.canvas.paste(layer.canvas,0,0)


def make_weather_icon(name, size=(26,22), mono=False):
    icon=Art(28,24)
    cloud=(200,214,227,255)
    blue=(118,189,241,255)
    gold=(255,194,80,255)
    def sun(x=14,y=11,r=4):
        icon.circle(x,y,r,gold)
        for i in range(8):
            a=i*math.pi/4
            icon.line([(x+(r+2)*math.cos(a),y+(r+2)*math.sin(a)),(x+(r+4)*math.cos(a),y+(r+4)*math.sin(a))],1.3,gold)
    def moon():
        icon.circle(15,9,7,(217,225,248,255))
        icon.circle(18,6,6.6,(0,0,0,0))
    def clouds():
        icon.circle(9,12,4,cloud)
        icon.circle(15,9,5.5,cloud)
        icon.circle(21,12,3.5,cloud)
        icon.line([(8,14),(22,14)],4,cloud)
    if name == 'sun': sun()
    elif name == 'moon': moon()
    else:
        if name == 'partly-cloudy': sun(9,7,3)
        if name in ('moon-cloud','moon-rain'): moon()
        if name == 'dust':
            for x,y,w in [(4,7,16),(8,12,16),(3,17,17)]:
                icon.line([(x,y),(x+w,y)],1.5,(201,178,139,255))
        elif name == 'unknown':
            # Neutral unavailable mark; never a fabricated sunny condition.
            icon.line([(5,12),(9,12)],1.8,cloud)
            icon.line([(18,12),(22,12)],1.8,cloud)
        else:
            clouds()
            if name in ('rain','moon-rain','sleet'):
                for x in (9,16,23): icon.line([(x,18),(x-2,22)],1.5,blue)
            if name in ('snow','sleet'):
                for x in (8,19):
                    icon.line([(x-2,20),(x+2,20)],1.2,cloud)
                    icon.line([(x,18),(x,22)],1.2,cloud)
            if name == 'hail':
                for x in (8,15,22): icon.circle(x,20,1.4,blue)
            if name == 'storm':
                icon.line([(16,15),(12,19),(17,19),(13,23)],1.8,gold)
            if name == 'fog':
                for y in (19,23): icon.line([(5,y),(23,y)],1.2,cloud)
    if mono:
        data=icon.canvas.data
        for p in range(0,len(data),4):
            if data[p+3]: data[p:p+3]=bytes([round(.3*data[p]+.59*data[p+1]+.11*data[p+2])])*3
    return icon.resized(*size)


def make_icon(name, color=None):
    icon = Art(18,16)
    color = color or ICON_COLORS[name]
    if name == 'DATE':
        icon.line([(3,3),(15,3),(15,14),(3,14),(3,3)],1.3,color)
        icon.line([(3,6),(15,6)],1.2,color)
        icon.line([(6,1),(6,4)],1.5,color)
        icon.line([(12,1),(12,4)],1.5,color)
        for x,y in [(6,9),(11,9),(6,12),(11,12)]: icon.circle(x,y,.75,color)
    elif name == 'STEP':
        icon.circle(11,2,1.6,color)
        icon.line([(9.5,5),(7.8,9),(10,11),(11,15)],1.8,color)
        icon.line([(9.5,5),(12,8),(15,8)],1.5,color)
        icon.line([(9,5),(6,6),(4,9)],1.5,color)
        icon.line([(8,9),(6,12),(3,14)],1.8,color)
    elif name == 'BATTERY':
        icon.line([(2,4),(14,4),(14,12),(2,12),(2,4)],1.4,color)
        icon.line([(16,6),(16,10)],1.4,color)
        # Static outline identifies battery; the native percentage supplies status.
    elif name == 'WEATHER_CURRENT':
        icon.line([(8,10),(8,3),(9,2),(10,3),(10,10)],1.4,color)
        icon.circle(9,11,2.8,color)
    elif name == 'HEART':
        icon.line([(9,13),(2,6),(2,3),(5,2),(9,5),(13,2),(16,3),(16,6),(9,13)],1.5,color)
    else:
        icon.line([(9,1),(5,7),(5,11),(9,14),(13,11),(13,7),(9,10),(9,1)],1.5,color)
    return icon


def gradient_art(index, arcs=ARCS):
    start,sweep,_=arcs['slots'][index]
    radius=arcs['radius']
    points=[(195+radius*math.cos(math.radians(start+sweep*i/120)),
             225+radius*math.sin(math.radians(start+sweep*i/120))) for i in range(121)]
    left=math.floor(min(x for x,y in points)-4)
    top=math.floor(min(y for x,y in points)-4)
    art=Art(math.ceil(max(x for x,y in points)+4)-left,
            math.ceil(max(y for x,y in points)+4)-top)
    stops=[(96,180,255),(185,211,184),(255,151,68)]
    for i in range(120):
        t=i/119*2
        j=min(1,int(t)); fraction=t-j
        color=tuple(round(stops[j][c]*(1-fraction)+stops[j+1][c]*fraction) for c in range(3))+(255,)
        art.line([(points[i][0]-left,points[i][1]-top),
                  (points[i+1][0]-left,points[i+1][1]-top)],6,color)
    return art,left,top


def paint_curved_cell(art, character, width, cx, cy, rotation):
    cell=Art(width,22)
    glyph=rasterize(character,9 if character.isalpha() else 15,ACCENT if character.isalpha() else INK,SCALE,weight=600)
    cell.canvas.paste(glyph,0 if character=='%' else (width*SCALE-glyph.w)//2,(8 if character.isalpha() else GLYPH_PAD)*SCALE)
    extent=math.hypot(width,22)/2+1
    for yy in range(max(0,math.floor((cy-extent)*SCALE)),min(art.h*SCALE,math.ceil((cy+extent)*SCALE))):
        for xx in range(max(0,math.floor((cx-extent)*SCALE)),min(art.w*SCALE,math.ceil((cx+extent)*SCALE))):
            dx=(xx+.5)/SCALE-cx;dy=(yy+.5)/SCALE-cy
            sx=int((dx*math.cos(rotation)+dy*math.sin(rotation)+width/2)*SCALE)
            sy=int((-dx*math.sin(rotation)+dy*math.cos(rotation)+11)*SCALE)
            if 0<=sx<width*SCALE and 0<=sy<22*SCALE:
                p=(sy*width*SCALE+sx)*4
                if cell.canvas.data[p+3]: art.canvas.rect(xx,yy,1,1,cell.canvas.data[p:p+4])


def save_curved_glyphs(out, arcs=ARCS):
    # Length and slot determine rotation, so only a few hundred small tiles are
    # needed instead of a separate image for every possible step count/date.
    for kind,middle,lengths in [('step',arcs['slots'][0][2],range(1,6)),('battery',arcs['slots'][1][2],range(2,5)),('date',arcs['date'][2],[5])]:
        for length in lengths:
            widths=[11 if kind=='date' and i<3 else 19 if kind=='battery' and i==length-1 else 12 for i in range(length)]
            cursor=-(sum(widths)+1.25*(length-1))/2
            for i,width in enumerate(widths):
                angle=middle-(cursor+width/2)/arcs['text_radius']*180/math.pi
                characters=sorted(set('JANFEBMARAPRMAYJUNJULAUGSEPOCTNOVDEC')) if kind=='date' and i<3 else '%' if kind=='battery' and i==length-1 else '0123456789'
                for character in characters:
                    tile=Art(36,36)
                    paint_curved_cell(tile,character,width,18,18,math.radians(angle-90))
                    tile.save(out/f'curved/{kind}-{length}-{i}-{"percent" if character=="%" else character}.png')
                cursor+=width+1.25


def curved_preview(art,text,middle,radius=ARCS['text_radius']):
    widths=[19 if c=='%' else 11 if c.isalpha() else 12 for c in text]
    cursor=-(sum(widths)+1.25*(len(text)-1))/2
    for character,width in zip(text,widths):
        angle=middle+(1 if middle>180 else -1)*(cursor+width/2)/radius*180/math.pi
        cx=195+radius*math.cos(math.radians(angle))
        cy=225+radius*math.sin(math.radians(angle))
        rotation=math.radians(angle+(90 if middle>180 else -90))
        paint_curved_cell(art,character,width,cx,cy,rotation)
        cursor+=width+1.25


def save_weather_font(out):
    for i in range(10):
        glyph=Art(10,18)
        rendered=rasterize(str(i),12,INK,SCALE,weight=600)
        if rendered.w>10*SCALE or rendered.h>14*SCALE:
            raise ValueError(f'Weather digit {i} exceeds its cell')
        glyph.canvas.paste(rendered,(10*SCALE-rendered.w)//2,GLYPH_PAD*SCALE)
        glyph.save(out/f'weather-metric/{i}.png')
    for name,text in [('celsius','°C'),('fahrenheit','°F')]:
        glyph=Art(17,18)
        rendered=rasterize(text,12,INK,SCALE,weight=600)
        if rendered.w>17*SCALE or rendered.h>14*SCALE:
            raise ValueError(f'Weather unit {name} exceeds its cell')
        glyph.canvas.paste(rendered,0,GLYPH_PAD*SCALE)
        glyph.save(out/f'weather-{name}.png')
    minus=Art(6,18)
    minus.line([(1,7.5),(5,7.5)],1.2,INK)
    minus.save(out/'weather-minus.png')


def draw_dots(art, x, y, asleep):
    """Twelve dot indices on a 150 px radius, larger at 12, 3, 6 and 9."""
    for i in range(12):
        angle=i*math.pi/6
        radius=(2.8 if i%3==0 else 1.9) if asleep else (3.6 if i%3==0 else 2.3)
        color=(87,90,88,255) if asleep else ((210,214,220,255) if i%3==0 else (109,115,125,255))
        # Offset last: keeps the dial resource and preview rounding identical.
        dx,dy=160+150*math.sin(angle),160-150*math.cos(angle)
        art.circle(dx+x-160,dy+y-160,radius,color)


# kind: (width, height, pivot x, pivot y). Must match defaultHands in clock.js,
# or the face's own layout.hands when it passes different sizes.
HANDS = {'hour': (13,105,6,96), 'minute': (13,141,6,132), 'second': (7,158,3,138)}


def save_clock(out, dots=draw_dots, hand=draw_hand, hub=draw_hub, hands=HANDS, dial_size=(320,320), surface=Art, opaque=False):
    """Dial, hands and hub for createClock(). Pass other drawing functions to restyle."""
    for style in ('awake','sleep'):
        asleep = style == 'sleep'
        dial=surface(*dial_size,black=opaque)
        dots(dial,dial_size[0]/2,dial_size[1]/2,asleep)
        dial.save(out/f'dial-{style}.png')
        for kind,(w,h,px,py) in hands.items():
            if asleep and kind == 'second': continue
            art=surface(w,h)
            hand(art,kind,lambda x,y:(x+px,y+py),asleep)
            art.save(out/f'{kind}-{style}.png')
        art=surface(14,14)
        hub(art,7,7,asleep)
        art.save(out/f'hub-{style}.png')


def clock_preview(asleep, dots=draw_dots, hand=draw_hand, hub=draw_hub, surface=Art):
    """Full-screen clock at 10:09:36, ready for sample complications."""
    preview=surface(390,450,black=True)
    dots(preview,195,225,asleep)
    hand_preview(preview,'hour',304.5,asleep,hand)
    hand_preview(preview,'minute',54,asleep,hand)
    if not asleep: hand_preview(preview,'second',216,False,hand)
    hub(preview,195,225,asleep)
    return preview


def arc_preview(art, start, sweep, level, color, reverse=False, radius=ARCS['radius']):
    for fraction,ink in [(1,TRACK),(level,color)]:
        progress_start=start+sweep*(1-fraction) if reverse else start
        points=[(195+radius*math.cos(math.radians(progress_start+sweep*fraction*i/180)),
                 225+radius*math.sin(math.radians(progress_start+sweep*fraction*i/180))) for i in range(181)]
        art.line(points,6,ink)


def save_common(out):
    """Files every face needs: black background and transparent tap overlay."""
    Art(390,450,black=True).save(out/'background.png')
    # Buttons and hit regions use their explicit w/h; no visible overlay.
    Canvas(1,1).save(out/'tap.png')


def save_icons(out, names=('DATE','STEP','BATTERY','WEATHER_CURRENT','HEART','CAL')):
    for name in names:
        make_icon(name).save(out/f'icons/{name}.png')


def save_weather_icons(out, **style):
    for name in WEATHER_NAMES:
        make_weather_icon(name, **style).save(out/f'weather/{name}.png')


def weather_sheet():
    sheet=Canvas(7*72,2*64,(0,0,0,255))
    for i,name in enumerate(WEATHER_NAMES):
        sheet.paste(make_weather_icon(name).finish(),i%7*72+22,i//7*64+20)
    return sheet


def save_digits(out, style, size, w, h, color=INK, weight=600):
    """0-9 centered in w x h cells, with transparent guard rows."""
    for i in range(10):
        glyph=Art(w,h)
        rendered=rasterize(str(i),size,color,SCALE,weight=weight)
        if rendered.w>w*SCALE or rendered.h>(h-2*GLYPH_PAD)*SCALE:
            raise ValueError(f'Font glyph {i} exceeds {style} cell')
        glyph.canvas.paste(rendered,(w*SCALE-rendered.w)//2,GLYPH_PAD*SCALE)
        glyph.save(out/f'{style}/{i}.png')


def save_arcs(out, arcs=ARCS):
    """Round caps, weather gradients and the optional native marker for gauges.js."""
    marker=Art(8,196)
    marker.circle(4,4,4,(0,0,0,255))
    marker.circle(4,4,2.6,IVORY)
    marker.save(out/'weather-marker.png')
    separator=Art(4,10)
    separator.line([(3,1),(1,9)],1,(105,115,126,255))
    separator.save(out/'range-separator.png')
    for name,color in [('track',TRACK),('DATE',ACCENT),
                       ('STEP',ICON_COLORS['STEP']),('BATTERY',ICON_COLORS['BATTERY'])]:
        cap=Art(6,6)
        cap.circle(3,3,3,color)
        cap.save(out/f'cap-{name}.png')
    for index in range(3):
        gradient,_,_=gradient_art(index,arcs)
        gradient.save(out/f'gradient-{index}.png')


def save_weekdays(out, size, w, h, color=INK, weight=500, align='center', folder='week'):
    """week/0.png is Sunday, matching Date.getDay()."""
    for i,name in enumerate(['SUN','MON','TUE','WED','THU','FRI','SAT']):
        art=Art(w,h)
        rendered=rasterize(name,size,color,SCALE,weight=weight)
        if rendered.w>w*SCALE or rendered.h>(h-2*GLYPH_PAD)*SCALE:
            raise ValueError(f'{name} exceeds its cell')
        art.canvas.paste(rendered,(w*SCALE-rendered.w)//(1 if align=='right' else 2),GLYPH_PAD*SCALE)
        art.save(out/f'{folder}/{i}.png')


def save_readings(out):
    """Numerals, months and units for metrics.js and date.js."""
    for style,size,w,h,color in [('metric',15,12,22,INK),('date',15,14,26,INK),('range',9,8,20,INK),
                                 ('range-low',9,8,20,COOL),('range-high',9,8,20,ACCENT)]:
        save_digits(out,style,size,w,h,color)
    for character in sorted(set('JANFEBMARAPRMAYJUNJULAUGSEPOCTNOVDEC')):
        glyph=Art(11,22)
        rendered=rasterize(character,9,ACCENT,SCALE,weight=600)
        if rendered.w>11*SCALE or rendered.h>12*SCALE:
            raise ValueError(f'Month character {character} exceeds its cell')
        glyph.canvas.paste(rendered,(11*SCALE-rendered.w)//2,8*SCALE)
        glyph.save(out/f'letters/{character}.png')
    range_minus=Art(6,20)
    range_minus.line([(1,6),(5,6)],1.2,INK)
    range_minus.save(out/'range-minus.png')
    for kind,color in [('low',(96,180,255,255)),('high',ACCENT)]:
        minus=Art(6,20)
        minus.line([(1,6),(5,6)],1.2,color)
        minus.save(out/f'range-{kind}-minus.png')
    for i,month in enumerate(['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'],1):
        text=Art(48,17)
        text.text(month,0,GLYPH_PAD,9,color=ACCENT)
        text.save(out/f'month/{i}.png')
    for name,text,w in [('minus','-',7),('celsius','°C',21),('fahrenheit','°F',21),('percent','%',19)]:
        glyph=Art(w,22)
        if name == 'minus':
            glyph.line([(1,9),(5,9)],1.3,INK)
        else:
            rendered=rasterize(text,15,INK,SCALE,weight=600)
            if rendered.w>w*SCALE or rendered.h>(22-2*GLYPH_PAD)*SCALE:
                raise ValueError(f'Unit {name} exceeds its cell')
            glyph.canvas.paste(rendered,0,GLYPH_PAD*SCALE)
        glyph.save(out/f'{name}.png')
    save_weather_font(out)

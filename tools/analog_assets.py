"""Original supersampled analog graphics; no image libraries or downloaded fonts."""
import json
import math
import struct
from pathlib import Path

from generate_assets import Canvas
from system_font import rasterize

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'assets/bip-6/images/analog'
SCALE = 4
INK = (210, 214, 220, 255)
IVORY = (244, 246, 250, 255)
ACCENT = (255, 149, 68, 255)
SECOND_RED = (255, 59, 48, 255)
GLYPH_PAD = 2
ICON_COLORS = {
    'DATE': ACCENT,
    'STEP': (255, 132, 113, 255), 'BATTERY': (126, 211, 165, 255),
    'WEATHER_CURRENT': (125, 189, 235, 255), 'HEART': (255, 132, 153, 255),
    'CAL': (255, 175, 99, 255)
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

    def text(self, text, x, y, size=18, color=INK, spacing=3, align='left'):
        glyph = rasterize(text, size, color, SCALE, weight=600 if size>=14 or text.isdigit() else 500)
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

    def save(self, name):
        self.finish().save(OUT/name)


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


def hand_preview(art, kind, angle, asleep):
    layer=Art(390,450)
    a=math.radians(angle)
    draw_hand(layer,kind,lambda x,y:(195+x*math.cos(a)-y*math.sin(a),225+x*math.sin(a)+y*math.cos(a)),asleep)
    art.canvas.paste(layer.canvas,0,0)


def make_weather_icon(name):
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
    return icon.resized(26,22)


def make_icon(name):
    icon = Art(18,16)
    color = ICON_COLORS[name]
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


def gradient_art(index):
    start=[125,25,261][index]
    sweep=18 if index==2 else 30
    points=[(195+187*math.cos(math.radians(start+sweep*i/120)),
             225+187*math.sin(math.radians(start+sweep*i/120))) for i in range(121)]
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


def generate_curved_glyphs():
    # Length and slot determine rotation, so only a few hundred small tiles are
    # needed instead of a separate image for every possible step count/date.
    for kind,middle,lengths in [('step',135,range(1,6)),('battery',45,range(2,5)),('date',90,[5])]:
        for length in lengths:
            widths=[11 if kind=='date' and i<3 else 19 if kind=='battery' and i==length-1 else 12 for i in range(length)]
            cursor=-(sum(widths)+1.25*(length-1))/2
            for i,width in enumerate(widths):
                angle=middle-(cursor+width/2)/207*180/math.pi
                characters=sorted(set('JANFEBMARAPRMAYJUNJULAUGSEPOCTNOVDEC')) if kind=='date' and i<3 else '%' if kind=='battery' and i==length-1 else '0123456789'
                for character in characters:
                    tile=Art(36,36)
                    paint_curved_cell(tile,character,width,18,18,math.radians(angle-90))
                    tile.save(f'curved/{kind}-{length}-{i}-{"percent" if character=="%" else character}.png')
                cursor+=width+1.25


def curved_preview(art,text,middle):
    widths=[19 if c=='%' else 11 if c.isalpha() else 12 for c in text]
    cursor=-(sum(widths)+1.25*(len(text)-1))/2
    for character,width in zip(text,widths):
        angle=middle+(1 if middle>180 else -1)*(cursor+width/2)/207*180/math.pi
        cx=195+207*math.cos(math.radians(angle))
        cy=225+207*math.sin(math.radians(angle))
        rotation=math.radians(angle+(90 if middle>180 else -90))
        paint_curved_cell(art,character,width,cx,cy,rotation)
        cursor+=width+1.25


def generate_weather_font():
    for i in range(10):
        glyph=Art(10,18)
        rendered=rasterize(str(i),12,INK,SCALE,weight=600)
        if rendered.w>10*SCALE or rendered.h>14*SCALE:
            raise ValueError(f'Weather digit {i} exceeds its cell')
        glyph.canvas.paste(rendered,(10*SCALE-rendered.w)//2,GLYPH_PAD*SCALE)
        glyph.save(f'weather-metric/{i}.png')
    for name,text in [('celsius','°C'),('fahrenheit','°F')]:
        glyph=Art(17,18)
        rendered=rasterize(text,12,INK,SCALE,weight=600)
        if rendered.w>17*SCALE or rendered.h>14*SCALE:
            raise ValueError(f'Weather unit {name} exceeds its cell')
        glyph.canvas.paste(rendered,0,GLYPH_PAD*SCALE)
        glyph.save(f'weather-{name}.png')
    minus=Art(6,18)
    minus.line([(1,7.5),(5,7.5)],1.2,INK)
    minus.save('weather-minus.png')


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    previews = {}
    for style in ('awake','sleep'):
        asleep = style == 'sleep'
        dial = Art(320,320)
        preview = Art(390,450,black=True)
        for i in range(12):
            angle=i*math.pi/6
            radius=(2.8 if i%3==0 else 1.9) if asleep else (3.6 if i%3==0 else 2.3)
            color=(87,90,88,255) if asleep else ((210,214,220,255) if i%3==0 else (109,115,125,255))
            x,y=160+150*math.sin(angle),160-150*math.cos(angle)
            dial.circle(x,y,radius,color)
            preview.circle(x+35,y+65,radius,color)
        dial.save(f'dial-{style}.png')
        hour=Art(13,105)
        draw_hand(hour,'hour',lambda x,y:(x+6,y+96),asleep)
        hour.save(f'hour-{style}.png')
        minute=Art(13,141)
        draw_hand(minute,'minute',lambda x,y:(x+6,y+132),asleep)
        minute.save(f'minute-{style}.png')
        if not asleep:
            second=Art(7,158)
            draw_hand(second,'second',lambda x,y:(x+3,y+138),False)
            second.save('second-awake.png')
        hub=Art(14,14)
        draw_hub(hub,7,7,asleep)
        hub.save(f'hub-{style}.png')
        hand_preview(preview,'hour',304.5,asleep)
        hand_preview(preview,'minute',54,asleep)
        if not asleep:
            hand_preview(preview,'second',216,False)
        draw_hub(preview,195,225,asleep)
        if not asleep:
            # Design sample values only; runtime gauges read actual watch sensors.
            for start,sweep,level,color,reverse in [(81,18,14/31,ACCENT,True),
                    (125,30,.867,ICON_COLORS['STEP'],False),
                    (25,30,.75,ICON_COLORS['BATTERY'],False)]:
                cx,cy,radius=195,225,187
                for fraction,ink in [(1,(23,28,32,255)),(level,color)]:
                    progress_start=start+sweep*(1-fraction) if reverse else start
                    points=[(cx+radius*math.cos(math.radians(progress_start+sweep*fraction*i/180)),
                             cy+radius*math.sin(math.radians(progress_start+sweep*fraction*i/180))) for i in range(181)]
                    preview.line(points,6,ink)
            # Forecast range, not fabricated current-temperature progress.
            gradient,left,top=gradient_art(2)
            preview.canvas.paste(gradient.canvas,left*SCALE,top*SCALE)
            # No live marker: legacy native temperature normalization is unknown.
            preview.canvas.paste(make_icon('DATE').canvas,186*SCALE,387*SCALE)
            curved_preview(preview,'AUG14',90)
            for name,x,y in [('STEP',64,319),('BATTERY',308,319)]:
                preview.canvas.paste(make_icon(name).canvas,x*SCALE,y*SCALE)
            weather_text=rasterize('22°C',12,INK,SCALE,weight=600)
            weather_left=(390-26-6-weather_text.w/SCALE)/2
            preview.canvas.paste(make_weather_icon('partly-cloudy').canvas,round(weather_left*SCALE),50*SCALE)
            curved_preview(preview,'8670',135)
            curved_preview(preview,'75%',45)
            preview.canvas.paste(weather_text,round((weather_left+30)*SCALE),53*SCALE)
            preview.text('16',141,40,9,color=(96,180,255,255),align='center')
            preview.text('26',249,40,9,color=ACCENT,align='center')
        previews[style]=preview.finish()
        previews[style].save(ROOT/'artifacts'/f'preview-{style}.png')
    background=Art(390,450,black=True)
    background.save('background.png')
    # IMG_CLICK uses its explicit w/h for the hit region; no visible overlay.
    Canvas(1,1).save(OUT/'tap.png')
    marker=Art(8,196)
    marker.circle(4,4,4,(0,0,0,255))
    marker.circle(4,4,2.6,IVORY)
    marker.save('weather-marker.png')
    separator=Art(4,10)
    separator.line([(3,1),(1,9)],1,(105,115,126,255))
    separator.save('range-separator.png')
    for name,color in [('track',(23,28,32,255)),('DATE',ACCENT),
                       ('STEP',ICON_COLORS['STEP']),('BATTERY',ICON_COLORS['BATTERY'])]:
        cap=Art(6,6)
        cap.circle(3,3,3,color)
        cap.save(f'cap-{name}.png')
    for index in range(3):
        gradient,_,_=gradient_art(index)
        gradient.save(f'gradient-{index}.png')
    for name in ['DATE','STEP','BATTERY','WEATHER_CURRENT','HEART','CAL']:
        make_icon(name).save(f'icons/{name}.png')
    weather_names=['sun','moon','partly-cloudy','cloud','rain','snow','storm','sleet',
                   'hail','fog','dust','unknown','moon-cloud','moon-rain']
    for name in weather_names:
        make_weather_icon(name).save(f'weather/{name}.png')
    weather_sheet=Canvas(7*72,2*64,(0,0,0,255))
    for i,name in enumerate(weather_names):
        weather_sheet.paste(make_weather_icon(name).finish(),i%7*72+22,i//7*64+20)
    weather_sheet.save(ROOT/'artifacts/weather-icons.png')
    for style,size,w,h in [('metric',15,12,22),('date',15,14,26),('range',9,8,20),
                          ('range-low',9,8,20),('range-high',9,8,20)]:
        for i in range(10):
            glyph=Art(w,h)
            color=(96,180,255,255) if style=='range-low' else ACCENT if style=='range-high' else INK
            rendered=rasterize(str(i),size,color,SCALE,weight=600)
            if rendered.w>w*SCALE or rendered.h>(h-2*GLYPH_PAD)*SCALE:
                raise ValueError(f'Font glyph {i} exceeds {style} cell')
            glyph.canvas.paste(rendered,(w*SCALE-rendered.w)//2,GLYPH_PAD*SCALE)
            glyph.save(f'{style}/{i}.png')
    for character in sorted(set('JANFEBMARAPRMAYJUNJULAUGSEPOCTNOVDEC')):
        glyph=Art(11,22)
        rendered=rasterize(character,9,ACCENT,SCALE,weight=600)
        if rendered.w>11*SCALE or rendered.h>12*SCALE:
            raise ValueError(f'Month character {character} exceeds its cell')
        glyph.canvas.paste(rendered,(11*SCALE-rendered.w)//2,8*SCALE)
        glyph.save(f'letters/{character}.png')
    range_minus=Art(6,20)
    range_minus.line([(1,6),(5,6)],1.2,INK)
    range_minus.save('range-minus.png')
    for kind,color in [('low',(96,180,255,255)),('high',ACCENT)]:
        minus=Art(6,20)
        minus.line([(1,6),(5,6)],1.2,color)
        minus.save(f'range-{kind}-minus.png')
    for i,month in enumerate(['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'],1):
        text=Art(48,17)
        text.text(month,0,GLYPH_PAD,9,color=ACCENT)
        text.save(f'month/{i}.png')
    for name,text,w in [('minus','-',7),('celsius','°C',21),('fahrenheit','°F',21),('percent','%',19)]:
        glyph=Art(w,22)
        if name == 'minus':
            glyph.line([(1,9),(5,9)],1.3,INK)
        else:
            rendered=rasterize(text,15,INK,SCALE,weight=600)
            if rendered.w>w*SCALE or rendered.h>(22-2*GLYPH_PAD)*SCALE:
                raise ValueError(f'Unit {name} exceeds its cell')
            glyph.canvas.paste(rendered,0,GLYPH_PAD*SCALE)
        glyph.save(f'{name}.png')
    generate_weather_font()
    generate_curved_glyphs()
    previews['awake'].save(ROOT/'artifacts/preview.png')
    combined=Canvas(820,500,(10,12,12,255))
    combined.paste(previews['awake'],10,25)
    combined.paste(previews['sleep'],420,25)
    combined.save(ROOT/'artifacts/preview-comparison.png')
    small=Canvas(266,307,(0,0,0,255))
    source=previews['awake']
    for y in range(307):
        for x in range(266):
            p=((y*450//307)*390+x*390//266)*4
            small.rect(x,y,1,1,source.data[p:p+4])
    small.save(ROOT/'assets/bip-6/images/preview.png')
    manifest={str(p.relative_to(ROOT/'assets/bip-6/images')).replace('\\','/'):list(struct.unpack('!2I',p.read_bytes()[16:24])) for p in sorted(OUT.rglob('*.png'))}
    (ROOT/'artifacts/analog-assets.json').write_text(json.dumps(manifest,indent=2)+'\n',encoding='utf-8')
    print(f'Generated {len(manifest)} analog assets and awake/AOD previews.')


if __name__ == '__main__':
    main()

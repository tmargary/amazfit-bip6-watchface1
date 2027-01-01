"""Draw the README pictures in docs/images/ from the faces' own generated images.

Run `npm run readme` after `npm run assets <face>`. Every SVG embeds its images, so
GitHub shows it as a plain <img>, animation included.
"""
import base64
from pathlib import Path
import re
import sys
import tempfile

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT/'base/art'))
from hands import HAND_SIZES, HAND_STYLES, styled_hand  # noqa: E402
from smooth import SmoothArt  # noqa: E402

OUT = ROOT/'docs/images'
FACES = [('starry-moon-rays', 'Starry Moon Rays'), ('slate', 'Slate'), ('rays', 'Rays'), ('still', 'Still')]
STARRY = ROOT/'faces/starry-moon-rays/assets/images/analog'
CONFIG = (ROOT/'faces/starry-moon-rays/config.js').read_text(encoding='utf-8')
FONT = "font-family=\"'Segoe UI',system-ui,-apple-system,Helvetica,Arial,sans-serif\""
W, H, CORNER, BEZEL = 390, 450, 86, 16
# One loop of the animated watch, in seconds.
LOOP, SLEEP, WAKE, WAKE_TIME = 14, 9, 12.4, 1


def image(path, x=0, y=0, extra=''):
    data = Path(path).read_bytes()
    w, h = (int.from_bytes(data[i:i+4], 'big') for i in (16, 20))
    return (f'<image x="{x}" y="{y}" width="{w}" height="{h}" {extra} '
            f'href="data:image/png;base64,{base64.b64encode(data).decode()}"/>')


def pair(name):
    return tuple(map(int, re.search(name+r'(?: =|:) \{ x: (\d+), y: (\d+)', CONFIG).groups()))


def watch(content, x, y, scale):
    """A plain watch body around one 390 x 450 screen; x, y is the body's corner."""
    w, h = W+2*BEZEL, H+2*BEZEL
    return f'''<g transform="translate({x} {y}) scale({scale})">
<rect x="{w-3}" y="118" width="11" height="58" rx="5" fill="#3a3e47"/><rect x="{w-3}" y="300" width="11" height="58" rx="5" fill="#3a3e47"/>
<rect width="{w}" height="{h}" rx="{CORNER+BEZEL}" fill="url(#body)" stroke="#4a4f5a" stroke-width="2"/>
<g transform="translate({BEZEL} {BEZEL})" clip-path="url(#screen)"><rect width="{W}" height="{H}"/>{content}</g></g>'''


def preview(face, mode):
    return image(ROOT/f'faces/{face}/artifacts/preview-{mode}.png')


def percent(seconds):
    return f'{seconds/LOOP*100:.3f}%'


def live_starry():
    """The face assembled from its packaged images, in the order index.js draws them.
    Without animation it is simply the awake face."""
    hands = {kind: pair(kind) for kind in ('hour', 'minute', 'second')}
    date = re.search(r'weekX: (\d+), weekY: (\d+), dayX: (\d+), dayY: (\d+), digitWidth: (\d+)', CONFIG)
    week_x, week_y, day_x, day_y, digit = map(int, date.groups())
    stars = [tuple(map(int, star)) for star in re.findall(r'\[(\d+), (\d+)\]', CONFIG[CONFIG.index('twinklers ='):])]
    frames = int(re.search(r'revealFrames = (\d+)', CONFIG).group(1))

    def label(mode):
        return (image(STARRY/f'week{mode}/4.png', week_x, week_y) + image(STARRY/f'date{mode}/0.png', day_x, day_y)
                + image(STARRY/f'date{mode}/8.png', day_x+digit, day_y))

    def hand(kind, mode, angle):
        x, y = hands[kind]
        return image(STARRY/f'{kind}-{mode}.png', 195-x, 225-y, f'transform="rotate({angle} 195 225)"')

    css = [f'.a{{animation-duration:{LOOP}s;animation-iteration-count:infinite;animation-timing-function:step-end}}',
           '.cover,.sleep,.spark{opacity:0}',
           f'.sleep{{animation-name:sleep}}@keyframes sleep{{0%{{opacity:0}}{percent(SLEEP)}{{opacity:1}}{percent(WAKE)},100%{{opacity:0}}}}',
           '.comet{transform-origin:195px 225px;animation:orbit 60s linear infinite}'
           '@keyframes orbit{from{transform:rotate(216deg)}to{transform:rotate(576deg)}}',
           '.spark{animation:spark 6s ease-in-out infinite}@keyframes spark{0%,55%,100%{opacity:0}28%{opacity:1}}']
    layers = [image(STARRY/'dial-awake.png')]
    for i, (x, y) in enumerate(stars):
        layers.append(image(STARRY/'star/11.png', x-7, y-7))
        layers.append(image(STARRY/'star/23.png', x-7, y-7,
                            f'class="spark" style="animation-duration:{4.5+i*1.37%3:.2f}s;animation-delay:-{i*1.9:.1f}s"'))
    layers.append(image(STARRY/'zodiac/9.png', *pair('zodiacPosition')))
    layers.append(image(STARRY/'moon/11.png', *pair('moonPosition')))
    for i in range(frames):
        start, end = (percent(WAKE+WAKE_TIME*(i+n)/frames) for n in (0, 1))
        css.append(f'.c{i}{{animation-name:c{i}}}@keyframes c{i}{{0%{{opacity:0}}{start}{{opacity:1}}{end},100%{{opacity:0}}}}')
        layers.append(image(STARRY/f'reveal/{i}.png', 0, 0, f'class="a cover c{i}"'))
    css.append('@media (prefers-reduced-motion:reduce){.a,.comet,.spark{animation:none}.comet{transform:rotate(216deg)}}')
    x, y = hands['second']
    layers += [label(''), hand('hour', 'awake', 304.5), hand('minute', 'awake', 54),
               image(STARRY/'second-awake.png', 195-x, 225-y, 'class="comet"'),
               f'<g class="a sleep">{image(STARRY/"dial-sleep.png")}{label("-sleep")}'
               f'{hand("hour", "sleep", 304.5)}{hand("minute", "sleep", 54)}</g>']
    return f'<style>{"".join(css)}</style>' + ''.join(layers)


def text(value, x, y, size, color='#e8ebf2', weight=400, spacing=0):
    return (f'<text x="{x}" y="{y}" font-size="{size}" fill="{color}" font-weight="{weight}" '
            f'letter-spacing="{spacing}" text-anchor="middle" {FONT}>{value}</text>')


def save(name, w, h, title, content):
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img">
<title>{title}</title>
<defs><linearGradient id="body" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#30343d"/><stop offset=".5" stop-color="#17191f"/><stop offset="1" stop-color="#25282f"/></linearGradient>
<radialGradient id="back" cx=".5" cy=".62" r=".75"><stop offset="0" stop-color="#1b2244"/><stop offset=".55" stop-color="#0e1122"/><stop offset="1" stop-color="#090a12"/></radialGradient>
<clipPath id="screen"><rect width="{W}" height="{H}" rx="{CORNER}"/></clipPath></defs>
<rect width="{w}" height="{h}" rx="24" fill="url(#back)"/>
{content}
</svg>
'''
    (OUT/name).write_text(svg, encoding='utf-8', newline='\n')
    print(f'docs/images/{name}  {len(svg)//1024} KB')


def hero():
    scale, step = .66, 306
    parts = [text('Bip 6 watch faces', 640, 92, 52, weight=600),
             text('Four faces for the Amazfit Bip 6, built from one shared base', 640, 134, 21, '#9aa4c4')]
    for i, (face, name) in enumerate(FACES):
        x = 42+i*step
        parts.append(watch(live_starry() if i == 0 else preview(face, 'awake'), x, 180, scale))
        parts.append(text(name, x+(W+2*BEZEL)*scale/2, 540, 20, '#cfd6ea', 600))
    save('hero.svg', 1280, 580, 'Four watch faces: Starry Moon Rays, Slate, Rays and Still', '\n'.join(parts))


def face_card(face, name):
    parts = []
    for x, mode, label in ((66, 'awake', 'AWAKE'), (505, 'sleep', 'ALWAYS-ON')):
        parts.append(watch(preview(face, mode), x, 40, .78))
        parts.append(text(label, x+(W+2*BEZEL)*.39, 454, 14, '#8d97b8', 600, 3))
    save(f'{face}.svg', 900, 484, f'{name}: awake and always-on', '\n'.join(parts))


def hand_strip():
    """Every shared hand style: hour and minute hand side by side, pointing up."""
    step, parts = 108, []
    with tempfile.TemporaryDirectory() as folder:
        for i, style in enumerate(HAND_STYLES):
            draw, left = styled_hand(style), 46+i*step
            for kind, x in (('hour', left+10), ('minute', left+46)):
                w, h, px, py = HAND_SIZES[kind]
                art = SmoothArt(w, h)
                draw(art, kind, lambda dx, dy: (px+dx, py+dy), False)
                path = Path(folder)/f'{style}-{kind}.png'
                art.finish().save(path)
                parts.append(image(path, x, 210-py))
            parts.append(text(style, left+44, 272, 16, '#aab4d4'))
    save('hands.svg', 1280, 300, 'The shared hand styles: '+', '.join(HAND_STYLES), '\n'.join(parts))


OUT.mkdir(parents=True, exist_ok=True)
hero()
for item in FACES: face_card(*item)
hand_strip()

"""
Draws the cat mascot as pixel art and writes it to src/app/shared/cat-sprite.ts.

The cat is built from simple shapes (ellipses, polygons, single pixels), layer over layer.
Every layer gets a dark outline and a shaded lower right edge, which gives the chunky, soft
look of a small game character. To change the cat, change the shapes in draw() and run:

    python3 tools/make-cat.py                 # needs: pip install numpy pillow
    python3 tools/make-cat.py --sheet cat.png # also saves a picture of every pose

Then format the written file with: npx prettier --write src/app/shared/cat-sprite.ts
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / 'src/app/shared/cat-sprite.ts'

W, H = 48, 54
PAL = {
    'k': '#2b3042',  # outline of fur
    'K': '#0f1117',  # outline of the suit, pupils
    'q': '#6d7589',  # outline of white parts
    'g': '#b9bfcd',  # fur, light
    'G': '#9ea5b5',  # fur
    'h': '#7e8699',  # fur, shade
    'D': '#5b6375',  # tabby stripes
    'W': '#f8fafd',  # muzzle, shirt, paws
    'w': '#d6dbe7',  # white, shade
    'P': '#ff9fb8',  # ears, nose
    'p': '#e27d9c',  # pink, shade
    'B': '#f2a6ba',  # blush
    'A': '#2fa8ff',  # bow tie
    'a': '#8fd3ff',  # bow tie, light
    'N': '#0c7fe0',  # bow tie, shade and knot
    'n': '#0a5aa8',  # bow tie outline
    'T': '#2a2e3b',  # tuxedo
    't': '#454b5e',  # tuxedo, light
    'L': '#4f566a',  # lapel
    'S': '#aab1c0',  # shirt buttons
    'E': '#6fdc98',  # eyes
    'e': '#b6f2cc',  # eyes, light
    'M': '#3aa56a',  # eyes, dark
}

yy, xx = np.mgrid[0:H, 0:W]

def ell(x0, y0, x1, y1, n=2.0):
    cx, cy, rx, ry = (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0 + 1) / 2, (y1 - y0 + 1) / 2
    return (np.abs((xx - cx) / rx) ** n + np.abs((yy - cy) / ry) ** n) <= 1.0

def rect(x0, y0, x1, y1):
    m = np.zeros((H, W), bool); m[y0:y1 + 1, x0:x1 + 1] = True; return m

def poly(points):
    im = Image.new('1', (W, H)); ImageDraw.Draw(im).polygon(points, fill=1, outline=1)
    return np.array(im, bool)

def dots(points):
    m = np.zeros((H, W), bool)
    for x, y in points: m[y, x] = True
    return m

def mir(m): return m[:, ::-1]
def sym(m): return m | mir(m)
def at(m, dx, dy):
    """m moved by (dx, dy)."""
    out = np.zeros_like(m)
    ys, xs = np.nonzero(m)
    ok = (ys + dy >= 0) & (ys + dy < H) & (xs + dx >= 0) & (xs + dx < W)
    out[ys[ok] + dy, xs[ok] + dx] = True
    return out
def grow(m): return m | at(m, 1, 0) | at(m, -1, 0) | at(m, 0, 1) | at(m, 0, -1)
def rim(m, sides):
    """Pixels of m with nothing of m next to them on one of the given sides."""
    out = np.zeros_like(m)
    for dx, dy in sides: out |= m & ~at(m, -dx, -dy)
    return out

class Sprite:
    def __init__(self): self.px = np.full((H, W), '.', dtype='<U1')
    def fill(self, m, key, clip=None):
        self.px[m if clip is None else m & clip] = key
    def part(self, m, base, line, shade=None, light=None, deep=1):
        self.px[grow(m) & ~m] = line
        self.px[m] = base
        if light: self.px[rim(m, [(-1, 0), (0, -1)])] = light
        if shade:
            s = rim(m, [(1, 0), (0, 1)])
            for _ in range(deep - 1): s |= rim(m & ~s, [(0, 1)])
            self.px[s] = shade
    def rows(self): return [''.join(r) for r in self.px]

def path(points, steps=60):
    """A smooth line through three points (quadratic curve), as pixel centres."""
    (x0, y0), (x1, y1), (x2, y2) = points
    t = np.linspace(0, 1, steps)
    return (1 - t) ** 2 * x0 + 2 * (1 - t) * t * x1 + t ** 2 * x2, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * y1 + t ** 2 * y2

def tail(tip=(43, 29), bend=(46, 46)):
    xs, ys = path([(30, 44), bend, tip])
    body = np.zeros((H, W), bool); stripes = np.zeros((H, W), bool)
    for i, (x, y) in enumerate(zip(xs, ys)):
        d = ell(x - 1.5, y - 1.5, x + 1.5, y + 1.5)
        body |= d
        if (i // 7) % 2 == 1 and i > 8: stripes |= d
    return body, stripes & body

TAIL_TIPS = [(42, 30), (43, 28), (45, 27)]
WAVES = [(0, 0), (-1, -2)]  # how far the raised paw moves in the second position

def draw(tail_at=0, wave=None):
    """The cat without its eyes. wave: None for both arms down, or 0 or 1 for a raised paw."""
    s = Sprite()
    # tail, behind everything
    tb, ts = tail(TAIL_TIPS[tail_at])
    s.part(tb, 'G', 'k', shade='h')
    s.fill(ts, 'D', tb)
    # legs and feet
    s.part(sym(rect(18, 44, 22, 49)), 'T', 'K')
    s.part(sym(ell(15, 48, 22, 51, 2.4)), 'W', 'q', shade='w')
    # body: jacket, shirt, lapels
    torso = ell(16, 29, 31, 46, 3.4)
    s.part(torso, 'T', 'K')
    shirt = poly([(20, 31), (27, 31), (25, 43), (22, 43)])
    s.fill(shirt, 'W', torso)
    lapel = dots([(20, y) for y in range(32, 37)] + [(21, y) for y in range(37, 41)] + [(22, y) for y in range(41, 44)])
    s.fill(sym(lapel), 'L', torso)
    s.fill(dots([(23, 38), (24, 38), (23, 41), (24, 41)]), 'S', torso)
    # arms and paws; a waving arm is drawn last, in front of the head
    def arm(sleeve, paw):
        s.part(sleeve, 'T', 'K'); s.fill(rim(sleeve, [(-1, 0), (0, -1)]), 't')
        s.part(paw, 'W', 'q', shade='w')
    down = (poly([(15, 32), (17, 34), (15, 41), (10, 41), (11, 35)]), ell(9, 40, 14, 44, 2.2))
    arm(mir(down[0]), mir(down[1]))
    if wave is None: arm(*down)
    # ears
    ear = poly([(8, 16), (8, 4), (10, 2), (12, 3), (21, 10)])
    s.part(sym(ear), 'G', 'k', light='g')
    s.fill(sym(poly([(10, 13), (10, 6), (11, 5), (12, 6), (18, 11)])), 'P')
    s.fill(sym(dots([(10, 11), (10, 12), (10, 13), (11, 13), (12, 13)])), 'p')
    # head
    head = ell(7, 7, 40, 30, 2.3) | ell(5, 16, 42, 31, 2.5) | sym(dots([(4, 25), (4, 26), (5, 27)]))
    s.part(head, 'G', 'k', shade='h', light='g', deep=2)
    s.fill(rim(head & ~rim(head, [(0, -1)]), [(0, -1)]) & rect(12, 0, 35, 12), 'g')
    muzzle = ell(16, 22, 31, 32, 2.3)
    s.fill(muzzle, 'W', head)
    s.fill(muzzle & rim(head, [(0, 1)]), 'w', head)
    s.fill(rect(23, 9, 24, 12) | sym(rect(19, 9, 20, 11)), 'D', head)
    s.fill(sym(rect(6, 18, 9, 18) | rect(6, 21, 10, 21)), 'D', head)
    s.fill(sym(ell(10, 25, 13, 26)), 'B', head)
    s.fill(dots([(23, 24), (24, 24)]), 'P')
    s.fill(dots([(21, 26), (22, 27), (23, 26), (24, 26), (25, 27), (26, 26)]), 'k')
    # bow tie under the chin
    wing = poly([(19, 32), (19, 36), (22, 34)])
    s.part(sym(wing), 'A', 'n', shade='N')
    s.fill(sym(dots([(20, 33)])), 'a')
    s.part(rect(23, 33, 24, 35), 'N', 'n')
    if wave is not None:
        dx, dy = WAVES[wave]
        sleeve = poly([(14, 33), (17, 36), (16, 38), (8 + dx, 31 + dy), (7 + dx, 28 + dy), (10 + dx, 27 + dy)])
        arm(sleeve, at(ell(3, 22, 9, 28, 2.2), dx, dy))
    return s

EYES = {
    'open': ['.KKK.', 'KWWKK', 'KWKKK', 'KKKKK', 'KMEEK', 'KEEeK', '.KKK.'],
    'shut': ['.....', '.....', '.....', 'k...k', '.kkk.', '.....', '.....'],
    'happy': ['.....', '.....', '.kkk.', 'k...k', '.....', '.....', '.....'],
}
EYE_AT = (14, 16)  # left eye; the right one sits mirrored

# The top hat the cat earns by being petted. It sits between the ears; y counts from the
# top of the sprite, so the crown reaches above it.
HAT_AT = (15, -5)
HAT = [
    '..KKKKKKKKKKKKKK..',
    '..KtTTTTTTTTTTTK..',
    '..KtTTTTTTTTTTTK..',
    '..KtTTTTTTTTTTTK..',
    '..KtTTTTTTTTTTTK..',
    '..KtTTTTTTTTTTTK..',
    '..KaAAAAAAAAAANK..',
    '..KAAAAAAAAAANNK..',
    'KKKKKKKKKKKKKKKKKK',
    'KttTTTTTTTTTTTTTTK',
    '.KKKKKKKKKKKKKKKK.',
]

def patch(base, rows):
    """What turns `base` into `rows`: the smallest box that holds every changed pixel.
    A space keeps the pixel of base, a dot clears it."""
    a = np.array([list(r) for r in base]); b = np.array([list(r) for r in rows])
    ys, xs = np.nonzero(a != b)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    box = np.where(a != b, b, ' ')[y0:y1 + 1, x0:x1 + 1]
    return {'x': int(x0), 'y': int(y0), 'rows': [''.join(r) for r in box]}

def apply(base, p):
    px = np.array([list(r) for r in base])
    for j, row in enumerate(p['rows']):
        for i, c in enumerate(row):
            if c != ' ': px[p['y'] + j, p['x'] + i] = c
    return [''.join(r) for r in px]

def build():
    base = draw().rows()
    tails = [patch(base, draw(tail_at=i).rows()) for i in (1, 2)]
    waves = [patch(base, draw(wave=i).rows()) for i in (0, 1)]
    used = set(''.join(base + HAT + sum((p['rows'] for p in tails + waves), []) + sum(EYES.values(), []))) - set('. ')
    return {
        'width': W, 'height': H,
        'colors': {k: v for k, v in PAL.items() if k in used},
        'base': base, 'tails': tails, 'waves': waves,
        'eyes': EYES, 'eyeAt': {'x': [EYE_AT[0], W - EYE_AT[0] - len(EYES['open'][0])], 'y': EYE_AT[1]},
        'hat': {'x': HAT_AT[0], 'y': HAT_AT[1], 'rows': HAT},
    }

DOC = {
    'colors': 'One letter per colour.',
    'base': 'Standing with both arms down and the tail in its first position, without eyes. A dot is an empty pixel.',
    'tails': 'The other two positions of the tail, as changes to `base`: a space keeps its pixel, a dot clears it.',
    'waves': 'A raised paw in two positions, as changes to `base`.',
    'eyes': 'Drawn over the face; the right eye is the same picture at the second x.',
    'hat': 'The top hat; its y is above the sprite.',
}

def write(cat):
    lines = ['// Written by tools/make-cat.py. Change the cat there and run it again; do not edit this file.',
             '', '/** A piece of the sprite: its rows of pixels and where its top left corner goes. */',
             'export interface CatPart {', '  x: number;', '  y: number;', '  rows: readonly string[];', '}', '',
             '/** The cat mascot as pixel art, one letter per pixel. */', 'export const CAT = {']
    for key, value in cat.items():
        if key in DOC: lines.append(f'  /** {DOC[key]} */')
        lines.append(f'  {key}: {json.dumps(value, ensure_ascii=False)},')
    lines += ['} as const;', '']
    OUT.write_text('\n'.join(lines), encoding='utf8')

def picture(cat, rows, eyes='open', hat=False, scale=8):
    top = 6
    px = [['.'] * W for _ in range(top)] + [list(r) for r in rows]
    def put(part_rows, x, y):
        for j, row in enumerate(part_rows):
            for i, c in enumerate(row):
                if c != '.': px[top + y + j][x + i] = c
    for x in cat['eyeAt']['x']: put(EYES[eyes], x, cat['eyeAt']['y'])
    if hat: put(HAT, *HAT_AT)
    im = Image.new('RGBA', (W, H + top))
    for y, row in enumerate(px):
        for x, c in enumerate(row):
            if c != '.': im.putpixel((x, y), tuple(int(PAL[c][i:i + 2], 16) for i in (1, 3, 5)) + (255,))
    return im.resize((W * scale, (H + top) * scale), Image.NEAREST)

if __name__ == '__main__':
    cat = build()
    write(cat)
    print(f'make-cat: wrote {OUT.name}, {W} x {H} pixels, {len(cat["colors"])} colours')
    if '--sheet' in sys.argv:
        poses = [(cat['base'], 'open', False), (cat['base'], 'shut', False), (cat['base'], 'happy', False),
                 (apply(cat['base'], cat['waves'][0]), 'open', False), (apply(cat['base'], cat['tails'][1]), 'open', True)]
        tile = picture(cat, cat['base']).size
        sheet = Image.new('RGBA', (tile[0] * len(poses), tile[1] * 2), '#f4f5f8')
        ImageDraw.Draw(sheet).rectangle([0, tile[1], sheet.width, sheet.height], fill='#14161c')
        for i, (rows, eyes, hat) in enumerate(poses):
            for row in (0, 1): sheet.alpha_composite(picture(cat, rows, eyes, hat), (i * tile[0], row * tile[1]))
        sheet.save(sys.argv[sys.argv.index('--sheet') + 1])

#!/usr/bin/env python3
"""Prints the numbers for the fallback fonts in src/styles/_fonts.scss.

For each web font: how much Arial has to be scaled so that typical text is as wide as in the
web font (size-adjust), and the web font's ascent and descent at that scale. With these, the
system font shown while a web font loads takes up the same space, so nothing jumps.

Run after `npm ci` when a font or its weight changes:  python3 tools/font-fallbacks.py
Needs fonttools (with brotli) and the Liberation fonts, which have the metrics of Arial.
"""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

FREQ = "eeeeeeeeeeeennnnnnnniiiiiiiissssssrrrrrraaaaaatttttddddhhhhuuullllccggmmoooobbwwffkkzzppvv" + " " * 18 + "SKDPBAECTHM.,-:0123456789"
ROOT = Path(__file__).resolve().parent.parent
NM = str(ROOT / 'node_modules') + '/'
def avg(font, text=FREQ):
    cmap = font.getBestCmap(); hmtx = font['hmtx']
    return sum(hmtx[cmap[ord(c)]][0] for c in text if ord(c) in cmap) / len(text) / font['head'].unitsPerEm

arial = TTFont('/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf')
arial_b = TTFont('/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf')
fonts = [
  ('Inter 400', NM + '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2', {'wght': 400}, arial, FREQ),
  ('Saira 800', NM + '@fontsource-variable/saira/files/saira-latin-wght-normal.woff2', {'wght': 800}, arial_b, FREQ),
  ('Saira Condensed 600', NM + '@fontsource/saira-condensed/files/saira-condensed-latin-600-normal.woff2', None, arial, FREQ.upper()),
  ('Saira Condensed 700', NM + '@fontsource/saira-condensed/files/saira-condensed-latin-700-normal.woff2', None, arial_b, FREQ.upper()),
  ('Wordmark', str(ROOT / 'src/styles/fonts/wordmark.woff2'), None, arial_b, 'snake.tech'),
]
for name, path, axes, base, text in fonts:
    f = TTFont(path)
    if axes and 'fvar' in f: f = instantiateVariableFont(f, axes)
    upm = f['head'].unitsPerEm
    ratio = avg(f, text) / avg(base, text)
    hh = f['hhea']; os2 = f['OS/2']
    use_typo = bool(os2.fsSelection & (1 << 7))
    asc, desc, gap = (os2.sTypoAscender, -os2.sTypoDescender, os2.sTypoLineGap) if use_typo else (hh.ascent, -hh.descent, hh.lineGap)
    print(f"{name}: size-adjust {ratio*100:.1f}%  ascent-override {asc/upm/ratio*100:.1f}%  descent-override {desc/upm/ratio*100:.1f}%  line-gap-override {gap/upm/ratio*100:.1f}%  (hhea {hh.ascent} {hh.descent} {hh.lineGap} upm {upm})")

"""
Builds the font for the big "snake.tech" wordmark: src/styles/fonts/wordmark.woff2.

The wordmark is set in Archivo (SIL Open Font License), fixed at its widest and
heaviest style and cut down to the basic Latin letters, so the file stays tiny.
Run once after changing the choice of font:

    pip install fonttools brotli
    python3 tools/make-wordmark-font.py
"""

from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2"
TARGET = ROOT / "src/styles/fonts/wordmark.woff2"
AXES = {"wdth": 125, "wght": 900}
LETTERS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.-/ "

font = TTFont(SOURCE)
font = instancer.instantiateVariableFont(font, AXES)

options = subset.Options()
options.flavor = "woff2"
options.layout_features = ["kern"]
subsetter = subset.Subsetter(options)
subsetter.populate(text=LETTERS)
subsetter.subset(font)

font.flavor = "woff2"
font.save(TARGET)
print(f"wrote {TARGET.relative_to(ROOT)}: {TARGET.stat().st_size} bytes")

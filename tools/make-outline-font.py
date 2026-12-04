"""
Builds the font for the big outlined words in the background: src/styles/fonts/outline.woff2.

Those words are drawn as outlines only. Saira builds letters such as R and K from parts
that overlap, as variable fonts do, and an outline shows every part: lines cross inside
the letter. This fixes Saira (SIL Open Font License) at the one weight the outlines use,
merges the parts of every letter into one shape and keeps only the characters a word in
the background can have, so the file stays small. Run once after changing the font or
the weight:

    pip install fonttools brotli skia-pathops
    python3 tools/make-outline-font.py
"""

from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "node_modules/@fontsource-variable/saira/files/saira-latin-wght-normal.woff2"
TARGET = ROOT / "src/styles/fonts/outline.woff2"
AXES = {"wght": 800}
LETTERS = (
    "ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜabcdefghijklmnopqrstuvwxyzäöüß0123456789.,:;-+/&!?'#$%@()_ "
)

font = TTFont(SOURCE)
font = instancer.instantiateVariableFont(font, AXES, overlap=instancer.OverlapMode.REMOVE)

options = subset.Options()
options.flavor = "woff2"
# "rvrn" swaps in the shapes that Saira draws differently at heavy weights (the Q, for one)
options.layout_features = ["kern", "rvrn"]
subsetter = subset.Subsetter(options)
subsetter.populate(text=LETTERS)
subsetter.subset(font)

font.flavor = "woff2"
font.save(TARGET)
print(f"wrote {TARGET.relative_to(ROOT)}: {TARGET.stat().st_size} bytes")

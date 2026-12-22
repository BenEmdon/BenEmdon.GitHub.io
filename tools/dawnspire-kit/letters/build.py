"""Turns letters.txt into two font files. python3 build.py ../../assets/fonts"""
import sys
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

U = 100  # one dot
SIZES = {"small": dict(em=10, bold=False), "big": dict(em=12, bold=True)}

def outlines(dots):
    """Every edge between a dot and nothing, joined up into loops."""
    go = {}
    for (x, y) in dots:
        for (a, b, dx, dy) in [((x, y), (x, y + 1), -1, 0), ((x, y + 1), (x + 1, y + 1), 0, 1), ((x + 1, y + 1), (x + 1, y), 1, 0), ((x + 1, y), (x, y), 0, -1)]:
            if (x + dx, y + dy) not in dots:
                go.setdefault(a, []).append(b)
    loops = []
    while go:
        start = next(iter(go)); at = start; way = None; loop = []
        while True:
            nexts = go[at]
            pick = 0
            if len(nexts) > 1 and way:  # where two dots touch at a corner, keep them apart
                turns = [(b[0] - at[0], b[1] - at[1]) for b in nexts]
                pick = max(range(len(nexts)), key=lambda i: -(way[0] * turns[i][1] - way[1] * turns[i][0]))
            b = nexts.pop(pick)
            if not nexts: del go[at]
            d = (b[0] - at[0], b[1] - at[1])
            if d != way: loop.append(at)
            way, at = d, b
            if at == start: break
        if len(loop) > 2 and (loop[1][0] - loop[0][0]) * (loop[-1][1] - loop[0][1]) == (loop[1][1] - loop[0][1]) * (loop[-1][0] - loop[0][0]): loop = loop[1:]
        loops.append(loop)
    return loops

def read(path):
    out = {}; size = None
    for line in open(path, encoding="utf8"):
        line = line.rstrip("\n")
        if not line or (line.startswith("# ") ): continue
        if line.startswith("== "): _, name, cap = line.split(); size = out[name] = dict(cap=int(cap), glyphs={}); continue
        ch, rest = line[0], line[2:]
        first, *rows = rest.lstrip("|").split("|")
        size["glyphs"][ch] = (int(first), rows)
    return out

def build(name, spec, out):
    s = SIZES[name]; em = s["em"] * U; cap = spec["cap"]
    order = [".notdef", "space", "nbsp"]; cmap = {32: "space", 160: "nbsp"}; pens = {}; wide = {}
    blank = TTGlyphPen(None).glyph()
    space = 3 if name == "small" else 4
    for g in order: pens[g] = blank; wide[g] = (space * U, 0)
    for ch, (first, rows) in spec["glyphs"].items():
        g = f"u{ord(ch):04X}"; order.append(g); cmap[ord(ch)] = g
        w = max(map(len, rows)); dots = set()
        for j, row in enumerate(rows):
            for i, c in enumerate(row):
                if c == "#":
                    y = cap - 1 - first - j
                    dots.add((i, y))
                    if s["bold"]: dots.add((i + 1, y))
        w += 1 if s["bold"] else 0
        pen = TTGlyphPen(None)
        for loop in outlines(dots):
            pen.moveTo(tuple(v * U for v in loop[0]))
            for p in loop[1:]: pen.lineTo(tuple(v * U for v in p))
            pen.closePath()
        pens[g] = pen.glyph(); wide[g] = ((w + 1) * U, 0)
    up, down = (cap + 1) * U, (s["em"] - cap - 1) * U
    fb = FontBuilder(em, isTTF=True); fb.setupGlyphOrder(order); fb.setupCharacterMap(cmap); fb.setupGlyf(pens)
    fb.setupHorizontalMetrics({g: (wide[g][0], pens[g].xMin if hasattr(pens[g], "xMin") else 0) for g in order})
    fb.setupHorizontalHeader(ascent=up, descent=-down, lineGap=0)
    fam = f"Dawnspire {name.title()}"
    fb.setupNameTable(dict(familyName=fam, styleName="Regular", copyright="Drawn for The Long Road to Dawnspire."))
    fb.setupOS2(sTypoAscender=up, sTypoDescender=-down, sTypoLineGap=0, usWinAscent=up, usWinDescent=down, sCapHeight=cap * U, sxHeight=(cap - 2) * U)
    fb.setupPost(); f = fb.font
    f["gasp"] = __import__("fontTools.ttLib", fromlist=["newTable"]).newTable("gasp"); f["gasp"].version = 1; f["gasp"].gaspRange = {0xFFFF: 0}
    f["head"].created = f["head"].modified = 3849120000
    f.flavor = "woff2"; f.save(f"{out}/dawnspire-{name}.woff2"); f.flavor = None; f.save(f"/tmp/dawnspire-{name}.ttf")
    print(name, len(order) - 3, "letters")

if __name__ == "__main__":
    for n, sp in read(__file__.replace("build.py", "letters.txt")).items(): build(n, sp, sys.argv[1])

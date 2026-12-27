"""Turns letters.txt into two font files. python3 build.py ../../assets/fonts"""
import sys
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

U = 100  # one dot
SIZES = {"small": dict(em=12, bold=False), "big": dict(em=15, bold=True), "huge": dict(em=30, bold=False),
         "mid": dict(em=24, bold=False), "tall": dict(em=48, bold=False), "giant": dict(em=60, bold=False)}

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
    space = {"small": 4, "big": 5, "huge": 10, "mid": 8, "tall": 16, "giant": 20}[name]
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
        pens[g] = pen.glyph(); wide[g] = ((w + {"huge": 2, "mid": 2, "tall": 4, "giant": 4}.get(name, 1)) * U, 0)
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

def twice(spec, bold=True):
    """Every letter of one, twice as many dots each way, with the corners of its curves cut off."""
    out = dict(cap=spec["cap"] * 2, glyphs={})
    for ch, (first, rows) in spec["glyphs"].items():
        w = max(map(len, rows)) - (0 if bold else 1); g = [[False] * (w + 1) for _ in rows]
        for j, row in enumerate(rows):
            for i, c in enumerate(row):
                if c == "#":
                    g[j][i] = True
                    if bold: g[j][i + 1] = True
        at = lambda x, y: 0 <= y < len(g) and 0 <= x < w + 1 and g[y][x]; new = []
        for y in range(len(g)):
            a, b = [], []
            for x in range(w + 1):
                p, u, l, r, d = at(x, y), at(x, y - 1), at(x - 1, y), at(x + 1, y), at(x, y + 1)
                a += [u if l == u and l != d and u != r else p, r if u == r and u != l and r != d else p]
                b += [l if d == l and d != r and l != u else p, r if r == d and r != u and d != l else p]
            new += [a, b]
        out["glyphs"][ch] = (first * 2, ["".join("#" if v else "." for v in q) for q in new])
    return out

if __name__ == "__main__":
    for n, sp in read(__file__.replace("build.py", "letters.txt")).items(): build(n, sp, sys.argv[1])
    was = read(__file__.replace("build.py", "letters.txt")); huge = twice(was["big"]); mid = twice(was["small"], False)
    build("huge", huge, sys.argv[1])
    # The signs in a fight are lettered in the picture's own dots, two (or four) to one of the kit's.
    build("mid", mid, sys.argv[1]); build("tall", twice(mid, False), sys.argv[1]); build("giant", twice(huge, False), sys.argv[1])

"""The desert's pieces, on the map's grid. Sandstone was cut by people: straight sides, whole squares, worn where feet went. Rock wasn't. `python3 desert.py` lays them all out."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mapkit import *
def bez(p, n=24): t = np.linspace(0, 1, n)[:, None]; p = [np.array(q, float) for q in p]; return (1 - t) ** 2 * p[0] + 2 * t * (1 - t) * p[1] + t * t * p[2]
def slab(a, x0, y0, x1, y1, k='stone', t=4.3, seed=0, cut=(12, 18)):
    """A row of flat stones seen from above: lit, a dark joint between, a glint along the far edge."""
    r = np.random.default_rng(seed); m = a.box(x0, y0, x1, y1); a.part(m, k, v=t, line=False); a.light(a.box(x0, y0, x1, y0 + 1), .7); x = x0
    while x < x1:
        w = int(r.integers(*cut)); q = a.box(x, y0, min(x1, x + w), y1); a.v[q] += r.choice([-.45, 0, 0, .35]); x += w
        if x < x1 - 4: a.v[a.box(x - 1, y0, x, y1)] = 1.6
    return m
def worn(a, m, seed, n=5, k=None):
    """Chips out of edges and old splits, inside a mask."""
    r = np.random.default_rng(seed); ys, xs = np.where(m)
    for _ in range(n):
        i = r.integers(len(ys)); x, y = xs[i], ys[i]; p = [(x, y)]
        for _ in range(int(r.integers(2, 4))): x += r.uniform(-3.5, 3.5); y += r.uniform(2, 5); p.append((x, y))
        q = a.pen(p) & m; a.v[q] = 1.; a.fix[q] = True; a.light(np.roll(q, 1, 1) & m & ~q, .8)
def carve(a, rows, x, y, deep=1.2, k=1.):
    """A sign cut into stone: dark inside, its lower right lip lit."""
    for j, row in enumerate(rows):
        for i, c in enumerate(row):
            if c != '.' and 0 <= y + j < a.h and 0 <= x + i < a.w and a.v[y + j, x + i] >= 0: a.v[y + j, x + i] = deep; a.fix[y + j, x + i] = True
    M = np.zeros((a.h, a.w), bool)
    for j, row in enumerate(rows):
        for i, c in enumerate(row): M[y + j, x + i] |= c != '.'
    a.light(np.roll(M, (1, 1), (0, 1)) & ~M, .8 * k)
SIGN = ['....#....', '#..###..#', '.#.....#.', '..#####..', '.##...##.', '##..#..##', '.##...##.', '..#####..', '.#.....#.', '#..###..#', '....#....']   # the sun of the desert kingdom
SMALL = ['..#..', '#.#.#', '.###.', '##.##', '.###.', '#.#.#', '..#..']
def zigzag(a, x0, x1, y, h, k='stone'):
    """A carved band: a groove above and below, between them a row of cut triangles, lit on the left, shaded on the right."""
    x0, x1 = int(x0), int(x1); b = a.box(x0, y, x1, y + h) & (a.v >= 0); a.v[b] = 1.75; n = h - 3; off = ((x1 - x0) % 8) // 2
    for X in range(x0 + off, x1 - 7, 8):
        for j in range(n): hw = int(round((j + 1) * 3.5 / n)); a.v[a.box(X + 4 - hw, y + 1 + j, X + 4, y + 2 + j) & b] = 4.8; a.v[a.box(X + 4, y + 1 + j, X + 4 + hw, y + 2 + j) & b] = 3.2
    a.v[a.box(x0, y, x1, y + 1) & b] = 1.2; a.v[a.box(x0, y + h - 2, x1, y + h - 1) & b] = 4.2; a.v[a.box(x0, y + h - 1, x1, y + h) & b] = 1.2; a.fix[b] = True
def bite(a, x, y, w, h, left):
    """A corner knocked off: the outline steps in, and the break shows its darker face."""
    for j in range(h):
        n = max(0, int(round(w * (1 - j / h)))); r_ = a.box(x, y + j, x + n, y + j + 1) if left else a.box(x - n, y + j, x, y + j + 1); a.v[r_] = -1; e = a.box(x + n, y + j, x + n + 2, y + j + 1) if left else a.box(x - n - 2, y + j, x - n, y + j + 1); a.v[e & (a.v >= 0)] = 3.6 if left else 1.7; a.fix[e] = True
def pier(a, x, foot, w, tall, seed, sign=None, cap=3, k='stone'):
    """A cut post: a flat cap you see the top of, a carved band under it, worn blocks below, a wider foot."""
    top = foot - tall; m = a.box(x, foot - tall, x + w, foot); deep = 7 if w > 18 else 4; big = tall > 30 and w > 18
    bricks(a, a.box(x, top + cap + 2, x + w, foot), k, (7, 8, 7), seed, (8, 13), base=np.interp(a.X, [x, x + w * .5, x + w], [3.3, 2.7, 1.9]))
    if big: a.part(a.box(x - 2, foot - 6, x + w + 2, foot), k, v=np.interp(a.X, [x, x + w], [3.4, 2.])); a.v[a.box(x - 1, foot - 6, x + w + 1, foot - 5)] = 4.7
    a.part(a.box(x - 2, top + 5, x + w + 2, top + 9), k, v=np.interp(a.X, [x - 2, x + w + 2], [3.7, 2.2])); lid = a.box(x - 2, top + 5 - deep - 4, x + w + 2, top + 5); a.part(lid, k, v=np.where(a.X + a.Y * .6 < x + w * .62 + top * .6, 4.6, 4.1), line=False); a.light(a.box(x - 2, top + 4, x + w + 1, top + 5), .9); a.dark(a.box(x, top + 9, x + w, top + 10), .9)
    if big:                                                     # its top: a raised square with a groove round it
        q = a.box(x + 2, top - deep + 4, x + w - 2, top + 2); a.v[q & ~a.box(x + 3, top - deep + 5, x + w - 3, top + 1)] = 2.6; a.v[a.box(x + 3, top + 2, x + w - 2, top + 3)] = 5.2; a.v[a.box(x + 3, top - deep + 5, x + w - 3, top + 1)] = 4.9
        zigzag(a, x, x + w, top + 12, 9)
    if sign and not big: carve(a, sign, x + (w - len(sign[0])) // 2, top + (21 if big else 12))
    if big:
        r = np.random.default_rng(seed); left = bool(seed % 2); bite(a, x - 2 if left else x + w + 2, top + 1 - deep, 5, 6, left); bite(a, x - 2 if not left else x + w + 2, foot - 6, 3, 3, not left); cx = x + (w - 8 if left else 7); a.crack([(cx, top + 5), (cx + 1, top + 9), (cx - 1, top + 12)])
    return m
def stairs(wide=3, steps=6, seed=3, wall=12, riser=5, tread=6, pierh=26):
    """A flight between two straight walls. wide: squares you can walk on."""
    W = wide * SQ; H = steps * (riser + tread); a = Art(W + 2 * wall + 12, H + pierh + 18); x0 = 6 + wall; x1 = x0 + W; foot = a.h - 3; r = np.random.default_rng(seed); top = foot - H; c0 = x0 + W / 2
    for i in range(steps):                                  # from the top down, the nearest last
        y = foot - (steps - i) * (riser + tread); m = a.box(x0, y, x1, y + tread); a.part(m, 'stone', v=4.35, line=False); f = a.box(x0, y + tread, x1, y + tread + riser); a.part(f, 'stone', v=np.interp(a.X, [x0, x1], [2.35, 1.75]), line=False)
        a.v[a.box(x0, y + tread - 1, x1, y + tread)] = 5.2; a.v[a.box(x0, y, x1, y + 1)] = 3.1; a.v[a.box(x0, y + tread + riser - 1, x1, y + tread + riser)] = 1.0
        for x in range(x0 + 13 + (i % 2) * 12, x1 - 6, 25): a.v[a.box(x, y, x + 1, y + tread + riser)] = 1.1; a.v[a.box(x + 1, y, x + 2, y + tread - 1)] = 4.9
        c = c0 + r.uniform(-5, 5); hw = r.uniform(9, 14); hollow = np.sqrt(np.clip(1 - ((a.X - c) / hw) ** 2, 0, 1)) * 1.7; lip = (a.Y >= y + tread - 1) & (a.Y < y + tread - 1 + hollow) & (np.abs(a.X - c) < hw); a.v[lip] = 3.7; e = np.roll(lip, 1, 0) & ~lip & f; a.v[e] = 4.8; a.dark(m & (np.abs(a.X - c) < hw * .8) & (a.Y > y + 1) & (a.Y < y + tread - 1), .8)      # where feet went
        if i in (1, 4): q = x0 + int(r.choice([7, W - 13])); b = a.box(q, y + tread - 2, q + 6, y + tread + 2) & ~(a.box(q, y + tread + 1, q + 2, y + tread + 2)); a.v[b] = 2.; a.v[a.box(q, y + tread - 3, q + 6, y + tread - 2)] = 5.
    sh = a.box(x0, 0, x0 + 12, a.h) & (a.X - x0 < 10 - ((foot - a.Y) % (riser + tread)) * .6); a.dark(sh & (a.v > 1.4), 1.6)          # the left wall's shade falls over the steps
    for x, s in ((x0 - wall, 0), (x1, 1)):                 # side walls: their tops climb with the steps
        n = 3; seg = H / n
        for j in range(n):
            y = int(foot - H + j * seg); y1 = int(foot - H + (j + 1) * seg); m = a.box(x, y - 4, x + wall, y1); a.part(m, 'stone', v=np.where(a.X < x + wall * .55, 4.55, 4.05)); q = a.box(x, y1 - 11, x + wall, y1); a.v[q] = 2.9 - .5 * s; a.v[a.box(x, y1 - 12, x + wall, y1 - 11)] = 5.2; a.v[a.box(x, y1 - 1, x + wall, y1)] = 1.2; a.v[a.box(x + 1, y - 3, x + 2, y1 - 11)] = 5.2
            if wall > 18:                                   # a sunk panel in each cap stone, a carved band on its front, a split or a lost corner
                p = a.box(x + 4, y, x + wall - 4, y1 - 15); a.v[p] = 3.5; a.v[p & ~np.roll(p, 1, 0)] = 1.9; a.v[p & ~np.roll(p, 1, 1)] = 2.3; a.v[a.box(x + 5, y1 - 15, x + wall - 3, y1 - 14)] = 5.2; zigzag(a, x, x + wall, y1 - 10, 8)
                if (j + s) % 2: a.crack([(x + wall - 6, y - 3), (x + wall - 8, y + 2), (x + wall - 5, y + 6)])
                else: bite(a, x if s == 0 else x + wall, y1 - 12, 4, 4, s == 0)
            else: a.v[a.box(x, y1 - 5, x + wall, y1 - 4)] = 1.7
        pier(a, x - 1, foot, wall + 2, pierh, seed + 40 + s, SMALL)
    return Piece(a.finish(), (wide + round(2 * wall / SQ), 3), name='stairs', walk=True, shade=.0)
def lowsteps(wide=3, seed=5):
    W = wide * SQ; a = Art(W + 6, 34); foot = 31; x0 = 3
    for i, (y, ins) in enumerate(((foot - 26, 7), (foot - 13, 0))):
        q = (x0 + ins, x0 + W - ins); slab(a, q[0], y, q[1], y + 7, t=4.6, seed=seed + i, cut=(15, 24)); m = a.box(q[0], y + 7, q[1], y + 13); a.part(m, 'stone', v=np.interp(a.X, [x0, x0 + W], [3., 2.1]), line=False); a.v[a.box(q[0], y + 7, q[1], y + 8)] = 5.1; a.v[a.box(q[0], y + 12, q[1], y + 13)] = 1.2
        for x in range(q[0] + 13 + i * 6, q[1] - 6, 19): a.v[a.box(x, y + 8, x + 1, y + 13)] = 1.3
    return Piece(a.finish(), (wide, 1), name='two steps', walk=True, low=True, shade=.3)
def down(seed=9):
    """Steps going down into the dark, under a cut lintel: a way into a ruin."""
    W = 78; a = Art(W + 8, 92); x0, foot = 4, 88; c = x0 + W / 2
    bricks(a, a.box(x0 + 2, foot - 78, x0 + W - 2, foot - 44), 'stone', (9, 8, 9), seed, (11, 17), base=np.interp(a.X, [x0, x0 + W], [3.4, 2.1])); a.part(a.box(x0, foot - 84, x0 + W, foot - 76), 'stone', v=np.where(a.X < c, 4.9, 4.4)); a.v[a.box(x0, foot - 77, x0 + W, foot - 76)] = 5.2; a.part(a.box(x0, foot - 76, x0 + W, foot - 72), 'stone', v=np.interp(a.X, [x0, x0 + W], [3.6, 2.2])); carve(a, SMALL, int(c) - 2, foot - 70)
    hole = a.poly((x0 + 15, foot - 2), (x0 + W - 15, foot - 2), (x0 + W - 21, foot - 60), (c, foot - 63), (x0 + 21, foot - 60)); a.part(hole, 'dark', v=.0)
    n = 6; y = foot - 3.
    for i in range(n):                                      # the near step is in the sun, each one after it a tone deeper
        h = [9, 8, 7, 6, 6, 5][i]; w0 = 15 + i * 1.4; q = a.box(x0 + w0, y - h, x0 + W - w0, y) & hole; k = 'stone' if i < 3 else 'dark'; t = [4.4, 3.3, 2.2, 4.3, 2.9, 1.7][i]; a.part(q, k, v=t, line=False); a.light(a.box(x0 + w0, y - 1, x0 + W - w0, y) & hole, .6); a.v[a.box(x0 + w0, y - h, x0 + W - w0, y - h + 2) & hole] = [2.2, 1.4, .8, 2., 1., .4][i]; y -= h
    for s, x in ((0, x0), (1, x0 + W - 14)):               # the kerb beside the hole
        a.part(a.box(x, foot - 46, x + 14, foot - 8), 'stone', v=np.where(a.X < x + 8, 4.8, 4.2)); a.part(a.box(x, foot - 8, x + 14, foot), 'stone', v=2.9 - s * .7, line=False); a.v[a.box(x, foot - 9, x + 14, foot - 8)] = 5.1; a.v[a.box(x, foot - 28, x + 14, foot - 27)] = 1.6; a.v[a.box(x + 1, foot - 45, x + 2, foot - 9)] = 5.2
    a.dark(a.box(x0 + 15, foot - 46, x0 + 24, foot) & hole & (a.X - x0 - 15 < (foot - a.Y) * .2 + 3), 1.)
    worn(a, a.box(x0 + 4, foot - 70, x0 + W - 4, foot - 48) & ~hole, seed, 3); return Piece(a.finish(), (3, 3), name='down into a ruin', sight=True)
def terrace(squares, seed=1, tall=44, left=False, right=False, rough=()):
    """The front of a raised floor, in cut blocks: a pale lip, its shade, courses, a foot. rough: where the blocks have fallen and the rock shows (from, to in squares)."""
    W = squares * SQ; a = Art(W + 8, tall + 20); x0, foot = 4, a.h - 3; top = foot - tall
    m = a.box(x0, top + 8, x0 + W, foot); bricks(a, m, 'stone', (9, 8, 9, 8), seed, (13, 21), base=np.interp(a.Y, [top, foot], [2.95, 2.35]))
    for f, t in rough: rockface(a, x0 + f * SQ, x0 + t * SQ, top + 6, foot, seed + int(f * 7))
    a.part(a.box(x0, foot - 6, x0 + W, foot), 'stone', v=2.7); a.v[a.box(x0, foot - 6, x0 + W, foot - 5)] = 4.6
    for x in range(x0 + 15, x0 + W - 4, 26): a.v[a.box(x, foot - 5, x + 1, foot)] = 1.2
    slab(a, x0, top - 6, x0 + W, top + 4, t=4.6, seed=seed + 3, cut=(18, 30)); a.part(a.box(x0, top + 4, x0 + W, top + 9), 'stone', v=3.3, line=False); a.v[a.box(x0, top + 4, x0 + W, top + 5)] = 5.2; a.v[a.box(x0, top + 9, x0 + W, top + 11) & (a.v > 1)] = 1.25; r = np.random.default_rng(seed)
    for x in range(x0 + 20, x0 + W - 6, 24): a.v[a.box(x, top + 5, x + 1, top + 9)] = 1.4
    for _ in range(max(1, squares // 2)): x = x0 + int(r.integers(6, W - 12)); b = a.box(x, top + 3, x + int(r.integers(4, 9)), top + 7); a.v[b] = 2.1; a.light(np.roll(b, 1, 0) & ~b, 1.2)
    worn(a, a.box(x0 + 3, top + 12, x0 + W - 3, foot - 12), seed, squares)
    if left: pier(a, x0, foot, 16, tall + 8, seed + 5, SMALL)
    if right: pier(a, x0 + W - 16, foot, 16, tall + 8, seed + 6, SMALL)
    return Piece(a.finish(), (squares, 1), name='terrace', sight=False)
def rockface(a, x0, x1, y0, y1, seed):
    r = np.random.default_rng(seed); x = x0 - 3
    while x < x1: w = r.uniform(17, 27); mesa(a, x + w / 2, y1, w, (y1 - y0) * r.uniform(.72, 1.), 9, int(r.integers(1e6)), 'rock', n=8, layer=6, rough=1.3); x += w * .74
def column(broken=True, tall=66, seed=2):
    a = Art(40, tall + 14); c, foot = 20, a.h - 3; a.part(a.box(c - 15, foot - 9, c + 15, foot), 'stone', v=np.interp(a.X, [c - 15, c + 15], [3.4, 1.9])); a.part(a.box(c - 15, foot - 15, c + 15, foot - 9), 'stone', v=np.where(a.X < c + 2, 4.9, 4.3), line=False); a.v[a.box(c - 15, foot - 10, c + 15, foot - 9)] = 5.2
    y = foot - 12; j = 0; h = 13
    while y - h > foot - tall:
        n = a.tube(c, 11); m = (np.abs(a.X + .5 - c) < 11) & (a.Y + .5 > y - h + 3 * np.sqrt(np.clip(1 - ((a.X + .5 - c) / 11) ** 2, 0, 1)) - 3) & (a.Y + .5 < y + 3 * np.sqrt(np.clip(1 - ((a.X + .5 - c) / 11) ** 2, 0, 1)))
        fl = .55 * np.sign(np.sin(np.arcsin(np.clip((a.X + .5 - c) / 11, -1, 1)) * 9 + .6)); a.part(m, 'stone', v=np.interp(lit(n), [-.2, .2, .55, .85, 1], [1., 1.8, 2.9, 4., 4.7]) + fl * .55); a.light(m & ~np.roll(m, 1, 0), .8); y -= h; j += 1
    if broken: top = y; m = a.poly((c - 11, top + 6), (c - 8, top - 5), (c - 3, top - 1), (c + 2, top - 9), (c + 6, top - 3), (c + 11, top + 1), (c + 11, top + 6)); a.part(m, 'stone', v=np.interp(a.X, [c - 11, c, c + 11], [4.2, 3., 1.5]), line=False); a.v[m & ~np.roll(m, 1, 0)] = 5.1
    else: a.part(a.box(c - 15, y - 4, c + 15, y + 4), 'stone', v=np.interp(a.X, [c - 15, c + 15], [3.8, 2.])); a.part(a.box(c - 15, y - 10, c + 15, y - 4), 'stone', v=4.8, line=False); a.v[a.box(c - 15, y - 5, c + 15, y - 4)] = 5.3
    worn(a, a.box(c - 9, foot - tall + 14, c + 9, foot - 18), seed, 2); return Piece(a.finish(), (1, 1), name='broken column' if broken else 'column', sight=False)
def drum(seed=4):
    """A piece of column lying down."""
    a = Art(46, 30); foot = 27; n = 1; Y = a.Y + .5; q = np.clip((Y - 16) / 10., -1, 1); m = a.box(12, 6, 42, 26); a.part(m, 'stone', v=np.interp(-q, [-1, -.3, .3, 1], [1.2, 2.3, 3.6, 4.9]) + .4 * np.sign(np.sin(np.arcsin(q) * 8))); a.part(a.oval(13, 16, 7, 10), 'stone', v=3.4); a.part(a.oval(13, 16, 3, 4.5), 'stone', v=2., line=False); a.v[a.oval(12.6, 15.6, 7, 10) & ~a.oval(13.4, 16.6, 6.6, 9.6) & (a.X + a.Y < 30)] = 5.; worn(a, a.box(22, 8, 40, 24), seed, 2); return Piece(a.finish(), (2, 1), name='fallen drum', sight=True)
def gate(seed=6, clear=3):
    """The way on: two leaning towers of cut stone and a lintel with the sun on it. Everybody walks under it."""
    P = 44; O = clear * SQ; W = 2 * P + O; H = 124; a = Art(W + 12, H + 10); x0, foot = 6, a.h - 3; top = foot - H + 18; c = x0 + W / 2
    for s, x in ((0, x0), (1, x0 + P + O)):
        lean = 5; m = a.poly((x + lean, top), (x + P - 1 - (lean if s else 2), top), (x + P - 1 if s else x + P - 1, foot - 1), (x, foot - 1)); inn = np.interp(a.X, [x, x + P * .5, x + P], [3.5, 2.95, 2.3] if not s else [3.4, 2.7, 1.8]); bricks(a, m, 'stone', (10, 9, 10, 9), seed + s, (13, 21), base=inn)
        rd = a.box(x + 12, top + 26, x + P - 12, foot - 24) & m; a.part(rd, 'stone', v=2.3, line=False); a.v[a.box(x + 12, top + 26, x + P - 12, top + 28)] = 1.1; a.v[a.box(x + 12, top + 26, x + 13, foot - 24)] = 1.1; a.v[a.box(x + 12, foot - 25, x + P - 12, foot - 24)] = 4.7; a.v[a.box(x + P - 13, top + 28, x + P - 12, foot - 24)] = 4.2; figure(a, x + P // 2, foot - 27, s)
        a.part(a.box(x - 2, foot - 8, x + P + (0 if not s else 2), foot), 'stone', v=np.interp(a.X, [x, x + P], [3.4, 2.1])); a.v[a.box(x - 2, foot - 8, x + P + 2, foot - 7) & (a.v >= 0)] = 4.9
    ix = x0 + P; lt = top + 6; lb = top + 28
    a.part(a.box(ix - 1, lb - 1, ix + 7, foot), 'stone', v=np.interp(a.Y, [lb, foot], [1.1, 2.])); a.part(a.poly((ix + O - 6, lb - 1), (ix + O + 6, lb - 1), (ix + O + 1, foot - 1), (ix + O - 6, foot - 1)), 'stone', v=np.interp(a.Y, [lb, foot], [2.6, 3.9]))      # the thickness of the towers: left one in shade, right one in the sun
    for y in range(int(lb) + 9, foot, 10): a.v[a.box(ix - 1, y, ix + 7, y + 1)] = .8; a.v[a.box(ix + O - 6, y + 3, ix + O + 1, y + 4)] = 1.3
    bricks(a, a.box(ix - 6, lt, ix + O + 6, lb), 'stone', (22,), seed + 9, (24, 32), base=np.interp(a.X, [ix, ix + O], [3.3, 2.6])); a.part(a.box(ix, lb, ix + O, lb + 5), 'stone', v=1.1, line=False)
    y = top - 4; a.part(a.box(x0 + 1, y, x0 + W - 1, y + 10), 'stone', v=np.interp(a.X, [x0, x0 + W], [3.7, 2.5])); a.v[a.box(x0 + 1, y + 9, x0 + W - 1, y + 11)] = 1.1
    for i, x in enumerate(range(x0 + 4, x0 + W - 6, 8)): a.v[a.box(x, y + 2, x + 1, y + 9)] = 1.5; a.v[a.box(x + 1, y + 2, x + 2, y + 9)] = 4.6
    a.part(a.box(x0 - 2, y - 11, x0 + W + 2, y), 'stone', v=np.where(a.X < c + 14, 4.9, 4.4)); a.v[a.box(x0 - 2, y - 1, x0 + W + 2, y)] = 5.3; a.part(a.box(x0 - 2, y, x0 + W + 2, y + 2), 'stone', v=2.9, line=False)
    for x in range(x0 + 22, x0 + W - 8, 29): a.v[a.box(x, y - 11, x + 1, y - 1)] = 2.
    d = a.oval(c, lt + 8, 12, 12); a.part(d, 'gold', n=a.ball(c, lt + 8, 15, 15, .8)); carve(a, SIGN, int(c) - 5, int(lt) + 3, deep=1.5)
    for s in (-1, 1):                                       # wings of the sun
        for j in range(3): m = a.poly((c + s * 12, lt + 5 + j * 4), (c + s * (30 - j * 5), lt + 3 + j * 4.5), (c + s * (27 - j * 5), lt + 7 + j * 4.5), (c + s * 12, lt + 9 + j * 4)); a.part(m, 'gold', v=(3.7 - j * .6) - (.6 if s > 0 else 0))
    worn(a, a.box(x0 + 4, top + 12, x0 + P - 14, foot - 14), seed, 3); worn(a, a.box(x0 + P + O + 30, top + 12, x0 + W - 4, foot - 14), seed + 1, 3)
    b = a.poly((x0 + W - 12, y - 12), (x0 + W + 4, y - 12), (x0 + W + 4, y + 7), (x0 + W - 5, y + 3), (x0 + W - 8, y - 5)); a.v[b] = -1; p = Piece(a.finish(), (2 * P // SQ + clear + 1, 1), name='gate', walk=True); p.open = clear; return p
def figure(a, cx, foot, s):
    """A guard cut into the wall, half round, looking to the gate: striped cloth, kilt, a spear."""
    f = -1 if s else 1; k = 'stone'; P = lambda *p: a.poly(*[(cx + f * x, foot - y) for x, y in p])
    def cut(q, add=0.): a.part(q, k, v=np.interp(lit(a.puff(q, 3.2, .9)), [-.2, .1, .4, .6, .85], [1.7, 2.5, 3.5, 4.1, 5.]) + add, line=1.2)
    a.part(a.box(cx + f * 8 - (f < 0), foot - 47, cx + f * 8 + 2 - (f < 0), foot), k, v=np.where((a.X - cx) * f % 2 < 1, 4.4, 3.), line=1.2); cut(P((6, 46), (9, 54), (12, 46)), .3)
    cut(P((-6, 0), (-1, 0), (0, 14), (0, 19), (-5, 19)), -.5); cut(P((1, 0), (7, 0), (7, 2), (4, 3), (4, 19), (-1, 19)))
    cut(P((-6, 13), (6, 14), (4, 26), (-4, 26))); 
    for q in (-3, 0, 3): a.v[a.pen([(cx + f * q, foot - 23), (cx + f * q * 1.4, foot - 15)])] = 1.7
    a.part(a.box(cx - 5, foot - 27, cx + 5, foot - 25), k, v=2.0, line=False); cut(P((-4, 26), (4, 26), (7, 35), (5, 38), (-6, 38), (-8, 35)))
    cut(P((-8, 36), (-5, 37), (-5, 28), (-6, 22), (-9, 22), (-9, 29))); cut(P((4, 37), (7, 35), (7, 31), (10, 32), (10, 28), (5, 27), (3, 31)))
    cut(P((-2, 38), (2, 38), (4, 40), (5, 42), (4, 44), (4, 48), (-3, 49), (-5, 46), (-6, 36), (-3, 36))); a.part(P((-3, 50), (4, 49), (5, 46), (-2, 45), (-4, 38), (-7, 36), (-6, 46)), k, v=np.where((a.Y - foot) % 3 == 0, 1.8, 4.2), line=1.2); a.v[P((2, 43), (4, 43), (4, 44), (2, 44))] = 1.
def statue(seed=7, flip=False):
    """A seated queen of the desert kingdom, twice as tall as a person, worn by the wind."""
    a = Art(66, 122); c, foot = 33, 118; S = 'stone'; tn = lambda n: np.interp(lit(n), [-.35, 0, .3, .55, .8, 1.], [.9, 1.6, 2.4, 3.2, 4.2, 4.9])
    bricks(a, a.box(c - 27, foot - 13, c + 27, foot), S, (13,), seed, (16, 24), base=np.interp(a.X, [c - 27, c + 27], [3.3, 1.8])); a.part(a.box(c - 27, foot - 22, c + 27, foot - 13), S, v=np.where(a.X < c + 6, 4.9, 4.3)); a.v[a.box(c - 27, foot - 14, c + 27, foot - 13)] = 5.3
    a.part(a.oval(c, 25, 21, 21), 'gold', v=np.interp(np.hypot(a.X - c, a.Y - 25), [8, 15, 19, 21], [2.2, 2.6, 3.3, 3.9]) + np.where(a.X + a.Y < c + 22, .8, -.3))                                         # the sun behind her head
    for i in range(16): t = i / 16 * 2 * np.pi + .2; a.v[a.pen([(c + np.cos(t) * 14, 25 + np.sin(t) * 14), (c + np.cos(t) * 19, 25 + np.sin(t) * 19)]) & (a.v >= 0)] = 1.4
    a.part(a.box(c - 19, 42, c + 19, foot - 18), S, v=np.interp(a.X, [c - 19, c + 19], [2.8, 1.5])); a.v[a.box(c - 19, 42, c - 17, foot - 18)] = 4.2          # back of the seat
    a.part(a.box(c - 22, 72, c + 22, foot - 17), S, v=np.interp(a.X, [c - 22, c + 22], [3.1, 1.6])); a.part(a.box(c - 22, 67, c + 22, 73), S, v=np.where(a.X < c, 4.7, 4.)); carve(a, ['###', '#.#', '###'], c - 21, 82); carve(a, ['###', '#.#', '###'], c + 18, 82)
    cape = a.poly((c - 11, 46), (c + 11, 46), (c + 15, 70), (c - 15, 70)); a.part(cape, S, v=tn(a.tube(c, 17, -.1)))                                   # body
    for x in (c - 5, c, c + 5): a.v[a.pen([(x, 55), (x + (x - c) * .4, 69)]) & cape] = 1.8
    a.part(a.poly((c - 12, 45), (c + 12, 45), (c + 9, 53), (c, 57), (c - 9, 53)), S, v=np.where((a.Y + np.abs(a.X - c) * .4).astype(int) % 3 == 0, 1.7, 4.2) - np.where(a.X > c + 4, .8, 0))                              # wide collar
    lap = a.rbox(c - 15, 66, c + 15, 78, 5); a.part(lap, S, v=np.interp(a.Y, [66, 71, 78], [4.9, 4.2, 2.8]) - np.where(a.X > c + 7, .7, 0))
    for s in (-1, 1):                                       # shins under a long robe, feet
        x = c + s * 7.5; n = a.tube(x, 8, -.05); leg = a.poly((x - 7, 74), (x + 7, 74), (x + 7.5, foot - 20), (x - 7.5, foot - 20)); a.part(leg, S, v=tn(n))
        for q in (-3, 1, 4): a.v[a.pen([(x + q, 80), (x + q * 1.15, foot - 22)]) & leg] = np.where(q < 2, 2.1, 1.3)
        a.part(a.rbox(x - 6, foot - 24, x + 6, foot - 15, 3), S, v=np.interp(a.Y, [foot - 24, foot - 19, foot - 15], [4.8, 3.8, 2.2]) - (s > 0) * .5); a.v[a.box(x - 2, foot - 18, x - 1, foot - 15)] = 1.3; a.v[a.box(x + 2, foot - 18, x + 3, foot - 15)] = 1.3
        arm = a.poly((c + s * 10, 46), (c + s * 15, 48), (c + s * 17, 62), (c + s * 13, 70), (c + s * 8, 69), (c + s * 11, 60)); a.part(arm, S, v=tn(a.tube(c + s * 13, 5.5))); a.part(a.rbox(min(c + s * 5, c + s * 13), 67, max(c + s * 5, c + s * 13), 73, 2), S, v=4.6 - (s > 0) * .8); a.v[a.box(c + s * 13 - 3, 60, c + s * 13 + 3, 62) & arm] = 1.6
    a.part(a.rbox(c - 5, 38, c + 5, 45, 2), S, v=np.interp(a.X, [c - 5, c + 5], [3.2, 2.])); a.v[a.box(c - 5, 40, c + 5, 41)] = 1.4
    a.part(a.poly((c - 12, 45), (c + 12, 45), (c + 9, 53), (c, 57), (c - 9, 53)), S, v=np.where((a.Y + np.abs(a.X - c) * .4).astype(int) % 3 == 0, 1.7, 4.4) - np.where(a.X > c + 4, .9, 0)); cloth = a.poly((c - 11, 14), (c + 11, 14), (c + 14, 30), (c + 13, 47), (c + 6, 47), (c + 7, 30), (c - 7, 30), (c - 6, 47), (c - 13, 47), (c - 14, 30)); a.part(cloth, S, v=tn(a.tube(c, 15, -.1))); a.v[cloth & (a.Y % 4 == 0)] = 1.6; a.light(cloth & (a.Y % 4 == 1), .5)     # striped head cloth
    f = a.oval(c, 29, 8.2, 11.4); a.part(f, S, v=tn(a.ball(c, 28, 10.5, 14, .9)) + .25)
    a.v[a.box(c - 6, 25, c - 1, 26)] = 1.3; a.v[a.box(c + 2, 25, c + 7, 26)] = 1.; a.part(a.box(c - 5, 27, c - 1, 29), S, v=3.1, line=False); a.part(a.box(c + 2, 27, c + 6, 29), S, v=2.2, line=False); a.v[a.box(c - 5, 29, c - 1, 30)] = 1.; a.v[a.box(c + 2, 29, c + 6, 30)] = .9
    a.v[a.box(c - 1, 26, c, 33)] = 4.9; a.v[a.box(c + 1, 26, c + 2, 34)] = 1.8; a.v[a.box(c - 1, 33, c + 2, 34)] = 1.6; a.v[a.box(c - 3, 36, c + 4, 37)] = 1.1; a.v[a.box(c - 2, 37, c + 3, 38)] = 4.4; a.fix[a.box(c - 7, 24, c + 8, 39)] = True
    band = a.poly((c - 11, 14), (c + 11, 14), (c + 11, 20), (c - 11, 20)); a.part(band, 'gold', v=np.interp(a.X, [c - 11, c - 4, c + 11], [3.6, 4.4, 1.8])); a.part(a.oval(c + .5, 16.5, 3, 3), 'teal', v=3.8); a.part(a.poly((c - 9, 14), (c + 9, 14), (c + 7, 5), (c + 3, 9), (c, 2), (c - 3, 9), (c - 7, 5)), 'gold', v=np.interp(a.X, [c - 9, c - 2, c + 9], [4.3, 3.9, 1.7]))
    if seed == 7: a.crack([(c + 6, 21), (c + 4, 27), (c + 7, 33)]); a.crack([(c - 12, 50), (c - 8, 56), (c - 10, 62), (c - 6, 66)]); a.crack([(c - 25, foot - 12), (c - 20, foot - 6), (c - 21, foot - 1)]); a.crack([(c + 5, 80), (c + 9, 88), (c + 7, 95)])
    else: a.crack([(c - 14, 76), (c - 9, 84), (c - 11, 93)]); a.crack([(c + 21, foot - 12), (c + 16, foot - 7), (c + 18, foot - 1)]); a.crack([(c + 12, 36), (c + 9, 42)])
    if seed != 7: q = a.poly((c - 30, foot - 24), (c - 19, foot - 24), (c - 22, foot - 18), (c - 25, foot - 16), (c - 28, foot - 8)); a.v[q] = -1
    b = a.poly((c + 13, 40), (c + 24, 40), (c + 24, 58 if seed == 7 else 44), (c + 18, 55), (c + 17, 47)); a.v[b & (a.r == a.ramp(S)) & (a.X > c + 16)] = -1
    o = a.finish(); return Piece(o, (2, 1), name='seated queen', sight=True, clear=0)
def leafrib(a, Q, wide, k, base, step=4, drop=.25, cut=1., line=.9, tip=.7):
    """A feathered leaf along a curve, in three clean tones: the half towards the sun, the half away from it, the rib. Broad leaflets, so its edge is a saw and never a fringe."""
    Q = np.asarray(Q); D = np.gradient(Q, axis=0); D /= np.linalg.norm(D, axis=1)[:, None] + 1e-6; N = len(Q); up = np.zeros((a.h, a.w), bool); lo = up.copy()
    for j in range(2, N - 1, step):
        u = j / (N - 1); ln = wide * np.sin(np.pi * min(1, u * .80 + .14)) ** .8; d = D[j]; p0, p1 = Q[max(0, j - 2)], Q[min(N - 1, j + step - 1)]
        for sg in (-1, 1):
            nm = np.array([-d[1], d[0]]) * sg; e = Q[j] + nm * ln * .86 + d * ln * .72 * cut + np.array([0, drop * ln]); q = a.poly(tuple(p0), tuple(p1), tuple(e))
            if nm[1] < 0 or (abs(nm[1]) < .25 and nm[0] < 0): up |= q
            else: lo |= q
    both = up | lo; both = nd.binary_opening(np.pad(both, 1), np.ones((2, 2)))[1:-1, 1:-1]; a.part(both, k, v=np.where(lo & ~up, base - 1.25, base), line=line)
    sp = a.pen([tuple(q) for q in Q[:-2]]) & both; a.v[sp] = min(5, base + 1.05); a.fix[sp] = True; a.light(both & up & (np.hypot(a.X - Q[-1][0], a.Y - Q[-1][1]) < wide * 1.1), tip); return both
def trunk(a, P, w, foot, rings=6, k='trunk', shag=0.):
    """A ringed stem along P, w thick at each of its dots."""
    m = np.zeros((a.h, a.w), bool); u = np.zeros((a.h, a.w)); q = u.copy()
    for (x, y), ww in zip(P, w): row = (np.abs(a.Y + .5 - y) < .9) & (np.abs(a.X + .5 - x) < ww); m |= row; u[row] = (a.X[row] + .5 - x) / ww; q[row] = foot - y
    g = (q + np.abs(u) * -2.2) % rings; a.part(m, k, v=np.interp(u, [-1, -.45, .1, .6, 1], [3.6, 4.2, 3.1, 2., 1.2]) + np.where(g < 1.2, -1.3, 0) + np.where(g > rings - 1.2, .55, 0)); a.dark(m & (a.Y < P[-1][1] + 13), 1.); return m
def dates(a, x, y, n=9, seed=1, s=0.):
    """A hanging bunch: a yellow stalk, round fruit in rows."""
    r = np.random.default_rng(seed); a.v[a.pen([(x, y - 7), (x + s * .3, y)])] = 4; a.r[a.pen([(x, y - 7), (x + s * .3, y)])] = a.ramp('gold')
    for j, (dx, dy) in enumerate(((-2, 0), (2, 1), (-4, 4), (0, 5), (4, 5), (-2, 9), (2, 9))[:n]): X_ = round(x + dx + s * (.3 + dy * .05)); Y_ = round(y + dy); a.part(a.oval(X_, Y_, 2.6, 2.8), 'clay', v=np.where((a.X + .5 - X_) + (a.Y + .5 - Y_) < -1.2, 4.1, 2.4), line=1.)
def palm(kind=0, tall=92, lean=10, sway=0., size=1.):
    """Three trees. 0: a tall date palm, long feathers that rise and then hang, dates, one dead brown leaf down its stem. 1: a fan palm, stiff round fans on stalks, a skirt of dry ones. 2: a young one, short, its feathers still upright."""
    R = {0: 50, 1: 44, 2: 40}[kind] * size; W = int(2 * R + abs(lean) * 2 + 34); a = Art(W, int(tall + 48)); foot = a.h - 3; bx = W / 2 - lean / 2; tx, ty = bx + lean, foot - tall + 8; n = int(tall * 1.7); th = {0: (6.4, 3.4), 1: (8.2, 5.4), 2: (7.4, 4.6)}[kind]
    P = bez([(bx, foot), (bx - lean * .3, foot - tall * .5), (tx, ty)], n); w = np.linspace(*th, n); w[:9] += np.linspace(2.2, 0, 9); C = lambda *p: bez([(tx + x * size, ty + y * size) for x, y in p], 30)
    if kind == 0:
        S = lambda k, i: k * sway * (1 + .35 * np.sin(i * 2.1))
        for i, (p, b) in enumerate(((((0, 0), (18, -24), (34, -4)), 1.9), (((0, 0), (-16, -26), (-33, -10)), 2.1), (((0, 0), (3, -24), (12, -31)), 2.3))): leafrib(a, C(p[0], (p[1][0] + S(.4, i), p[1][1]), (p[2][0] + S(1, i), p[2][1])), 8.4 * size, 'frond', b)
        trunk(a, P, w, foot, 6)
        leafrib(a, C((-2, 2), (-15, 4), (-15 + sway * .5, 46)), 7. * size, 'dry', 3.0, drop=.1)                                     # the dead one
        for x, y, s in ((9, 11, 1), (-1, 15, 2)): dates(a, tx + x * size, ty + y * size, 8, s, sway * .6)
        for i, (p, b) in enumerate((((( 0, 0), (30, -20), (43, 24)), 2.7), (((0, 0), (-28, -24), (-46, 14)), 3.6), (((0, 0), (17, -14), (24, 34)), 3.0), (((0, 0), (-20, -15), (-30, 32)), 3.3))): leafrib(a, C(p[0], (p[1][0] + S(.5, i), p[1][1]), (p[2][0] + S(1.5, i + 3), p[2][1])), 9.6 * size, 'frond', b)
        a.part(a.oval(tx, ty, 4.4, 3.4), 'frond', v=2.)
    if kind == 1:
        def fan(ang, L, r, b, i, nb=7, spread=2.7):
            """A stalk and one stiff round fan of pointed blades: a dark heart, a lit rim, a dark line between it and what's behind."""
            hx, hy = tx + np.cos(ang) * L * size + sway * .8 * (1 + .3 * np.sin(i)), ty + np.sin(ang) * L * size; a.part(a.pen([(tx, ty), (hx, hy)], 2), 'dry', v=2.6); rr = r * size; g = spread / (nb - 1) / 2; T_ = [ang + (j / (nb - 1) - .5) * spread for j in range(nb)]
            hp = lambda t, d: (hx + np.cos(t) * d, hy + np.sin(t) * d * .9 + abs(np.cos(t)) * d * .14); M = a.poly((hx - np.cos(ang) * 4, hy - np.sin(ang) * 4), *[q for t in T_ for q in (hp(t - g * .9, rr * .62), hp(t, rr * (1.04 - .10 * abs(t - ang))), hp(t + g * .9, rr * .62))]); d = np.hypot(a.X + .5 - hx, (a.Y + .5 - hy) / .92)
            v = np.full((a.h, a.w), b) + np.where((a.X + .5 - hx) * .5 + (a.Y + .5 - hy) < -rr * .12, .95, 0) - np.where(d < rr * .30, .9, 0); a.part(M, 'frond', v=v, line=.6)
            for t in T_[:-1]: q = a.pen([hp(t + g, 2), hp(t + g, rr * .62)]) & M; a.v[q] = np.maximum(a.v[q] - 1.25, .8); a.fix[q] = True
        for i, (g, L, r, b) in enumerate(((-2.25, 15, 22, 1.9), (-.9, 15, 22, 1.7), (-1.57, 17, 23, 2.3))): fan(g, L, r, b, i)
        a.part(a.oval(tx, ty - 4, 15, 10), 'frond', v=.9, line=False)
        trunk(a, P, w, foot, 5)
        for x, l, v in ((-8, 20, 3.1), (7, 19, 1.9), (-3, 24, 3.6), (3, 23, 2.6)): a.part(a.poly((tx + x * .5 - 3, ty + 1), (tx + x * .5 + 3, ty + 1), (tx + x + 4, ty + l * .62), (tx + x + sway * .4, ty + l), (tx + x - 4, ty + l * .62)), 'dry', v=np.where(a.X + .5 < tx + x * .8, v, v - .9), line=1.)      # last year's leaves, folded down
        for i, (g, L, r, b) in enumerate(((.42, 15, 22, 2.0), (2.72, 15, 22, 2.8), (-.36, 9, 22, 2.5), (-2.78, 9, 22, 3.3), (-1.62, 4, 19, 3.0))): fan(g, L, r, b, i + 3)
    if kind == 2:
        for i, (p, b) in enumerate(((((0, 0), (6, -22), (17, -36)), 2.0), (((0, 0), (-5, -24), (-15, -38)), 2.4))): leafrib(a, C(p[0], p[1], (p[2][0] + sway, p[2][1])), 9. * size, 'frond', b, drop=-.05)
        trunk(a, P, w, foot, 7)
        for x, y in ((-5, 7), (5, 5), (-4, 14), (5, 12)): a.part(a.poly((tx + x - 3 - lean * y * .012, ty + y + 4), (tx + x + 3 - lean * y * .012, ty + y + 4), (tx + x * 1.7 - lean * y * .012, ty + y - 6)), 'trunk', v=3.4 if x < 0 else 2.)                         # stubs where leaves were cut
        for i, (p, b) in enumerate((((( 0, 0), (17, -15), (31, -20)), 2.6), (((0, 0), (-16, -17), (-32, -24)), 3.4), (((0, 0), (15, -5), (27, 0)), 2.5), (((0, 0), (-14, -7), (-27, -4)), 3.1), (((0, 0), (1, -22), (1, -43)), 3.5))): leafrib(a, C(p[0], p[1], (p[2][0] + sway * (1 + .3 * i % 2), p[2][1])), 9.6 * size, 'frond', b, drop=0.)
        a.part(a.oval(tx, ty + 1, 4.6, 3.6), 'frond', v=2.2)
    return Piece(a.finish(), (1, 1), ax=bx, name=['date palm', 'fan palm', 'young palm'][kind], sight=False)
def saguaro(tall=58, arms=((-1, .42, .78), (1, .56, .95)), seed=3):
    a = Art(56, tall + 10); c, foot = 28, a.h - 3
    def stem(pts, rad, hold):
        Q = bez(pts, 60) if len(pts) == 3 else np.linspace(*map(np.array, pts), 60); d = np.sqrt(((a.X[..., None] + .5 - Q[:, 0]) ** 2 + (a.Y[..., None] + .5 - Q[:, 1]) ** 2)); i = d.argmin(-1); m = d.min(-1) < rad; D = np.gradient(Q, axis=0); D /= np.linalg.norm(D, axis=1)[:, None] + 1e-6
        ox, oy = a.X + .5 - Q[i, 0], a.Y + .5 - Q[i, 1]; u = np.clip((ox * -D[i, 1] + oy * D[i, 0]) / rad, -1, 1) * hold; rib = np.sin(np.arcsin(np.clip(u, -1, 1)) * 6.4 + .4)
        a.part(m, 'cactus', v=np.interp(u, [-1, -.5, 0, .55, 1], [3.4, 4.3, 3.3, 2.1, 1.3]) + rib * .75); r = np.random.default_rng(seed); s = m & (rib > .75) & ((a.Y * 1.0 + a.X * 2).astype(int) % 6 == 0); a.v[s] = 5.2; a.fix[s] = True
    for s, f, t in arms:
        if s < 0: y0 = foot - tall * f; stem([(c, y0), (c + s * 17, y0 + 3), (c + s * 16, foot - tall * t)], 4.6, 1 if s > 0 else 1)
    stem([(c, foot + 2), (c, foot - tall + 8)], 7.6, -1)
    for s, f, t in arms:
        if s > 0: y0 = foot - tall * f; stem([(c + 4, y0), (c + s * 17, y0 + 3), (c + s * 16, foot - tall * t)], 4.6, 1)
    a.part(a.oval(c - 1, foot - tall + 1, 3.5, 2.5), 'red', v=4.); return Piece(a.finish(), (1, 1), ax=c, name='tall cactus')
def barrel(seed=1):
    a = Art(30, 28); c, foot = 15, 25; n = a.ball(c, foot - 9, 11.5, 11); m = a.oval(c, foot - 9, 11.5, 11) & (a.Y < foot); th = np.arcsin(np.clip((a.X + .5 - c) / (11.6 * np.sqrt(np.clip(1.02 - ((a.Y + .5 - foot + 9) / 11.2) ** 2, .05, 1))), -1, 1)); rib = np.sin(th * 7.5 + .7); a.part(m, 'cactus', v=np.interp(lit(n), [-.3, 0, .4, .7, 1], [1., 1.9, 3., 3.9, 4.6]) + rib * .7); s = m & (rib > .8) & (a.Y % 4 == 1); a.v[s] = 5.2; a.fix[s] = True
    for x, y in ((-4, -18), (1, -20), (5, -18)): a.part(a.oval(c + x, foot + y, 3, 2.6), 'red', v=3.4 + (x < 2) * 1.)
    return Piece(a.finish(), (1, 1), name='round cactus')
def pear(seed=2):
    a = Art(44, 42); c, foot = 22, 39
    for x, y, rx, ry, t in ((-10, -22, 6, 8, 0), (11, -24, 6, 8, 0), (0, -28, 6.5, 9, .3), (-5, -10, 8, 10, .2), (8, -10, 7, 9, -.2), (1, -15, 6, 8, .5)):
        m = a.oval(c + x, foot + y, rx, ry) & (a.Y < foot); a.part(m, 'cactus', v=np.interp(lit(a.ball(c + x, foot + y, rx * 1.5, ry * 1.5)), [0, .4, .7, 1], [1.6, 2.9, 3.8, 4.7]) + t * .6, edge=.7)
        for i in range(5): t_ = i * 2.4; px, py = int(c + x + np.cos(t_) * rx * .5), int(foot + y + np.sin(t_) * ry * .55); a.put(a.box(px, py, px + 1, py + 1) & m, 'cactus', 5)
    for x, y in ((-13, -31), (-8, -31), (0, -38), (4, -36), (12, -33), (16, -30)): a.part(a.oval(c + x, foot + y, 2.6, 3), 'red', v=3. + (x < 3) * 1.)
    return Piece(a.finish(), (1, 1), name='prickly pear')
def grass(kind=0, seed=1, sway=0., w=44, h=37, k='grass', part=None):
    """A clump that hides whoever stands in it: a dark mass at the foot, a few broad blades over it, two or three tips in the light. kind: 0 broad, 1 with two ears, 2 low."""
    r = np.random.default_rng(seed * 13 + kind); H = {0: h, 1: h + 2, 2: h * .6}[kind]; a = Art(w + 36, int(H) + 18); c, foot = a.w / 2, a.h - 3; fl = -1 if seed % 2 else 1
    def blade(x, L, lean, wd, v, foot_=0, split=.9):
        s = sway * L / H; Q = bez([(x, foot - foot_), (x + lean * .12 + s * .15, foot - foot_ - L * .62), (x + lean + s, foot - foot_ - L)], 18); D = np.gradient(Q, axis=0); D /= np.linalg.norm(D, axis=1)[:, None] + 1e-6; q = (np.linspace(1, 0, 18)[:, None] ** .55) * wd / 2 + .15; N_ = np.stack([-D[:, 1], D[:, 0]], 1); m = a.poly(*[tuple(p) for p in np.concatenate([Q + N_ * q, (Q - N_ * q)[::-1]])])
        mid = np.interp(a.Y, Q[::-1, 1], Q[::-1, 0]); y_ = foot - a.Y; a.part(m, k, v=np.where((a.X + .5 > mid + wd * .10) & (split > 0), v - split, v), line=False); return Q[-1]
    j = lambda q: r.uniform(-q, q)
    a.part(a.oval(c, foot - 1, w * .46, H * .50) & (a.Y < foot + 3 - 5 * ((a.X + .5 - c) / (w * .46)) ** 2), k, v=1.15, line=False)
    for e, l, t in ((-.62, .80, -5), (-.22, .97, -1), (.20, 1., 2), (.60, .82, 6)): blade(c + e * w * .5 + j(1.5), H * l * r.uniform(.93, 1.03), t + j(1.5), 11, 2.05, 5, 0)      # the row behind: one tone
    F = [(-.74, .56, -9, 3.05), (.76, .54, 10, 2.9), (-.42, .80, -4, 3.95), (.44, .74, 5, 3.0), (.02, .90, 1.5 * fl, 3.95 if fl > 0 else 3.1)]
    for e, l, t, v in F: tip = blade(c + e * w * .46 * (1 if fl > 0 else 1) + j(1.5), H * l * r.uniform(.94, 1.04), t + j(1.2), 10.5, v)
    if kind == 1:
        for x, l, t in ((-6, 1.16, -3), (8, 1.05, 4)): s = sway * l; X, Y = c + x + t + s, foot - H * l; q = a.pen([(c + x, foot - H * .5), (X, Y)]) & (a.Y < foot - H * .5); a.part(q, k, v=2., line=False); e = a.oval(X, Y - 3, 2.6, 6.); a.part(e, 'cream', v=np.where(a.X + .5 < X + .3, 4.2, 2.9), line=False)
    for e, l, t in ((-.84, .27, -5), (-.52, .40, -2), (-.18, .33, 1), (.16, .42, -1), (.50, .35, 2), (.84, .28, 5)): blade(c + e * w * .45 + j(1.2), H * l * r.uniform(.9, 1.1), t, 10, 1.2, 0, 0)      # the dark at the foot, itself made of blades
    a.v[(a.Y >= foot + 2 - 5 * ((a.X + .5 - c) / (w * .46)) ** 2)] = -1
    return Piece(a.finish(pale=True), (1, 1), ax=c, ay=foot + 1, name=['thick grass', 'eared grass', 'low grass'][kind], hides=kind != 2, shade=.35)
def well(seed=5):
    """A ring of cut stone, a roof of red tiles on two posts, a bucket on a rope."""
    a = Art(78, 86); c, foot = 39, 82; rx, ry, tall = 27, 13, 20; cy = foot - ry - tall
    out = a.oval(c, cy, rx, ry); front = (a.oval(c, foot - ry, rx, ry) | (a.box(c - rx, cy, c + rx, foot - ry))) & ~a.oval(c, cy, rx, ry); u = np.arcsin(np.clip((a.X + .5 - c) / rx, -1, 1)); dy = a.Y + .5 - cy - ry * np.sqrt(np.clip(1 - ((a.X + .5 - c) / rx) ** 2, 0, 1))
    row = np.floor(dy / 7).astype(int); col = np.floor((u / np.pi + .5) * 7 + (row % 2) * .5); fx = ((u / np.pi + .5) * 7 + (row % 2) * .5) % 1; r = np.random.default_rng(seed); q = r.uniform(-.4, .4, (9, 12)); v = np.interp(u, [-1.5, -.8, -.1, .7, 1.5], [2.7, 3.9, 3.1, 2., 1.]) + q[np.clip(row, 0, 8), np.clip(col.astype(int), 0, 11)]; v = np.where(dy % 7 < 1, v + .9, v); v = np.where((dy % 7 >= 6) | (fx < .10), 1.05, v); a.part(front, 'stone', v=v)
    a.part(out, 'stone', v=np.where((a.X - c) * .5 + (a.Y - cy) < 0, 4.9, 4.3)); 
    for t in np.linspace(0, 2 * np.pi, 13)[:-1]: a.v[a.pen([(c + np.cos(t) * (rx - 7), cy + np.sin(t) * (ry - 4)), (c + np.cos(t) * rx, cy + np.sin(t) * ry)]) & out] = 1.7
    a.v[out & ~a.oval(c, cy - 1, rx, ry)] = 5.2; hole = a.oval(c, cy, rx - 7, ry - 4); a.part(hole, 'stone', v=np.interp(a.Y, [cy - 9, cy + 2], [2.4, .8])); wt = hole & a.oval(c, cy + 5, rx - 8, ry - 4); a.part(wt, 'water', v=2.4, line=False); a.v[wt & (a.Y == int(cy + 3)) & (np.abs(a.X - c + 4) < 7)] = 4.4; a.v[wt & (a.Y == int(cy + 6)) & (np.abs(a.X - c - 5) < 5)] = 3.6
    for s in (-1, 1): x = c + s * 21; a.part(a.box(x - 2.5, cy - 34, x + 2.5, cy + 3), 'wood', v=np.interp(a.X, [x - 2.5, x + 2.5], [4.2, 2.])); a.dark(a.box(x - 3, cy - 34, x + 3, cy - 26), 1.2)
    a.part(a.box(c - 23, cy - 21, c + 23, cy - 17), 'wood', v=np.interp(a.Y, [cy - 21, cy - 17], [4.2, 1.8])); a.part(a.box(c - 6, cy - 23, c + 6, cy - 15), 'dry', v=np.where((a.X * 2 + a.Y) % 4 == 0, 1.8, np.interp(a.Y, [cy - 23, cy - 15], [4.6, 2.6]))); a.v[a.box(c, cy - 15, c + 1, cy - 5)] = 3.8; a.r[a.box(c, cy - 15, c + 1, cy - 5)] = a.ramp('cream'); a.fix[a.box(c, cy - 15, c + 1, cy - 5)] = True
    a.part(a.poly((c - 4, cy - 6), (c + 5, cy - 6), (c + 4, cy + 3), (c - 3, cy + 3)), 'wood', v=np.interp(a.X, [c - 4, c + 5], [4.4, 1.9])); a.v[a.box(c - 4, cy - 3, c + 5, cy - 2) & (a.v > 1)] = 1.2; a.part(a.oval(c + .5, cy - 6, 4.5, 1.6), 'wood', v=1.)
    y = cy - 34; rf = a.poly((c - 32, y + 6), (c + 32, y + 6), (c + 24, y - 14), (c - 24, y - 14)); t = (a.Y - y + 14); row = t // 5; X = (a.X - c) / (24 + t * .4) * 30; fx = (X + (row % 2) * 4 + 800) % 8; v = 3.5 - X * .035 + np.where(t % 5 == 0, .9, 0) - np.where(t % 5 == 4, 1.5, 0) - np.where(fx < 1, 1.1, 0) + r.uniform(-.35, .35, (9, 24))[np.clip(row, 0, 8).astype(int), np.clip(((X + (row % 2) * 4 + 80) // 8).astype(int), 0, 23)]; a.part(rf, 'clay', v=v); a.part(a.box(c - 25, y - 17, c + 25, y - 13), 'clay', v=np.interp(a.X, [c - 25, c + 25], [4.9, 3.])); a.part(a.box(c - 32, y + 5, c + 33, y + 8), 'wood', v=np.interp(a.X, [c - 32, c + 32], [3.4, 1.8]))
    return Piece(a.finish(), (2, 1), name='well', clear=1)
def pot(kind=0, k='clay', seed=0):
    a = Art(30, 36); c, foot = 15, 33; prof = {0: [(0, 5), (4, 9), (10, 11), (16, 9), (20, 5), (23, 4), (26, 6)], 1: [(0, 4), (5, 7), (14, 8.5), (20, 6), (24, 3.2), (28, 3.2), (30, 5)], 2: [(0, 6), (3, 10), (8, 12), (12, 11), (14, 8), (16, 10)]}[kind]; ys = [p[0] for p in prof]; rs = [p[1] for p in prof]; q = foot - a.Y - .5; R = np.interp(q, ys, rs); m = (np.abs(a.X + .5 - c) < R) & (q >= 0) & (q <= ys[-1]); u = (a.X + .5 - c) / np.maximum(R, 1); a.part(m, k, v=np.interp(u, [-1, -.5, 0, .5, 1], [3., 4.6, 3.6, 2.3, 1.2]) + np.interp(q, [0, ys[-1] * .4, ys[-1]], [-.8, .1, .3])); b = m & ((q.astype(int) == int(ys[-1] * .55)) | (q.astype(int) == int(ys[-1] * .55) - 4)); a.part(m & (q > ys[-1] * .55 - 4) & (q < ys[-1] * .55 + 1), 'cream' if k != 'cream' else 'teal', v=np.interp(u, [-1, -.3, 1], [3.8, 4.2, 1.6]), line=False); a.v[b] = 1.3
    a.part(a.oval(c, foot - ys[-1], rs[-1], 2.2), k, v=4.6); a.part(a.oval(c, foot - ys[-1] + .3, rs[-1] - 1.8, 1.3), k, v=.6, line=False); a.fix[a.oval(c, foot - ys[-1], rs[-1], 2.2)] = True; return Piece(a.finish(), (1, 1), name='pot', low=True)
def skull(seed=0):
    a = Art(48, 32); c, foot = 24, 29
    for s in (-1, 1): Q = bez([(c + s * 7, foot - 17), (c + s * 20, foot - 14), (c + s * 21, foot - 27)], 16); m = np.zeros((a.h, a.w), bool); [m.__ior__(np.hypot(a.X + .5 - x, a.Y + .5 - y) < 3.2 * (1 - i / 17)) for i, (x, y) in enumerate(Q)]; a.part(m, 'bone', v=np.interp(a.Y, [foot - 26, foot - 13], [4.6, 2.4]) - (s > 0) * .5)
    a.part(a.poly((c - 9, foot - 20), (c + 9, foot - 20), (c + 8, foot - 12), (c + 5, foot - 3), (c + 4, foot), (c - 4, foot), (c - 5, foot - 3), (c - 8, foot - 12)), 'bone', v=np.interp(a.X, [c - 9, c - 2, c + 9], [4.4, 4.6, 2.2])); [a.part(a.oval(c + s * 5, foot - 13, 2.6, 2.9), 'bone', v=.3, line=False) for s in (-1, 1)]; a.v[a.box(c - 2, foot - 5, c - 1, foot - 2)] = 1; a.v[a.box(c + 1, foot - 5, c + 2, foot - 2)] = 1; a.crack([(c, foot - 20), (c + 1, foot - 16), (c - 1, foot - 12)]); return Piece(a.finish(), (1, 1), name='horned skull', low=True)
def ribs(seed=0):
    a = Art(58, 36); foot = 33; a.part(a.poly((3, foot - 4), (54, foot - 8), (54, foot - 4), (4, foot)), 'bone', v=3.6)
    for i in range(5):
        x = 9 + i * 10; h = [20, 27, 30, 26, 18][i]
        for s, t in ((1, 2.2), (0, 4.3)): Q = bez([(x + s * 3, foot - 4 - i * .8), (x - 6 + s * 9, foot - h * .7), (x + 6 + s * 3, foot - h - s * 1.5)], 18); m = np.zeros((a.h, a.w), bool); [m.__ior__(np.hypot(a.X + .5 - q[0], a.Y + .5 - q[1]) < 2.1 * (1 - j / 26)) for j, q in enumerate(Q)]; a.part(m, 'bone', v=t + np.interp(a.Y, [foot - h, foot], [.6, -.8]))
    return Piece(a.finish(), (2, 1), name='ribs of something big', low=True, shade=.6)
def stall(seed=2, sway=0.):
    """A cloth against the sun on four poles, pots and rolled rugs under it."""
    a = Art(92, 82); c, foot = 46, 78
    for x in (c - 34, c + 33): a.part(a.box(x, foot - 58, x + 3, foot - 12), 'wood', v=2.)
    bricks(a, a.box(c - 28, foot - 17, c + 28, foot - 2), 'wood', (5, 5, 5), seed, (16, 26), base=np.interp(a.X, [c - 28, c + 28], [3.4, 2.1])); a.part(a.box(c - 31, foot - 24, c + 31, foot - 16), 'wood', v=np.where(a.X < c + 8, 4.7, 4.)); a.v[a.box(c - 31, foot - 17, c + 31, foot - 16)] = 5.1
    for i, (x, w, k) in enumerate(((-24, 12, 'red'), (-11, 11, 'teal'), (2, 12, 'gold'))): n = np.clip((a.Y + .5 - foot + 25) / 4.5, -1, 1); a.part(a.box(c + x, foot - 30, c + x + w, foot - 20), k, v=np.interp(n, [-1, 0, 1], [4.8, 3.2, 1.4])); a.part(a.oval(c + x + w, foot - 25, 2.5, 5), k, v=2.4); a.v[a.oval(c + x + w, foot - 25, 1, 2)] = 4.6
    a.part(a.oval(c + 23, foot - 26, 5, 6), 'clay', n=a.ball(c + 23, foot - 26, 6, 7)); a.part(a.oval(c + 23, foot - 32, 3, 1.4), 'clay', v=1.)
    sag = 7 * (1 - ((a.X - c) / 40.) ** 2); t0, t1 = foot - 72 + sag * .45, foot - 50 + sag; m = (np.abs(a.X + .5 - c) < 40 - (a.Y < t0 + 3) * 0) & (a.Y >= t0) & (a.Y < t1); st = ((a.X - c + 40 + sway * (a.Y - t0) / 22) // 10).astype(int) % 2; f = (a.Y - t0) / (t1 - t0); v = np.interp(f, [0, .25, .7, 1], [5., 4.4, 3.5, 2.8]) - np.where(a.X > c + 18, .5, 0) + .3 * np.sin((a.X - c) * .31); a.part(m & (st == 0), 'red', v=v); a.part(m & (st == 1), 'cream', v=v, line=False)
    fr = (np.abs(a.X + .5 - c) < 40) & (a.Y >= t1) & (a.Y < t1 + 6 - np.abs(((a.X - c + 40) % 10) - 4.5) * .9); a.part(fr & (st == 0), 'red', v=2.2, line=False); a.part(fr & (st == 1), 'cream', v=2.7, line=False); a.v[m & np.roll(~m & (a.Y >= t1), -1, 0)] = 1.7
    a.dark(a.box(c - 38, foot - 46, c + 38, foot - 30) & (a.v >= 0) & ~m & ~fr, .9)
    for x in (c - 40, c + 37): a.part(a.box(x, foot - 62, x + 3, foot), 'wood', v=np.interp(a.X, [x, x + 3], [4.4, 1.9])); a.part(a.oval(x + 1.5, foot - 63, 2.6, 2.6), 'gold', v=4.)
    return Piece(a.finish(), (3, 1), name='sun cloth and counter', clear=0)
def golem(i=None, look=0):
    """The sand golem at the map's size: boulders that hang together, seen from the side, going left. i: one of six steps, heavy ones: it drops when a foot takes the weight."""
    a = Art(84, 78); c, foot = 42, 73; k = 'golem'; ph = 0 if i is None else i / 6 * 2 * np.pi; go = 0 if i is None else 1; ch = chips(a, 5, 8, 6)
    bob = int(round([0, 2, 0, 0, 2, 0][i or 0] * go)); warp = noise(a.h, a.w, 6, 3) * 1.1
    def blob(cx, cy, rx, ry, p=2.6, add=0., dark=0., seed=0):
        """A boulder: round in outline, knocked into flat faces that each hold one tone."""
        X, Y = (a.X + .5 - cx + np.roll(warp, seed * 7, 1)) / rx, (a.Y + .5 - cy + np.roll(warp, seed * 5, 0)) / ry; m = np.abs(X) ** p + np.abs(Y) ** p <= 1
        r = np.random.default_rng(seed + 40); C = [(0, 0)] + [(np.cos(t) * q, np.sin(t) * q) for q, n_ in ((.62, 5), (1.0, 8)) for t in np.arange(n_) / n_ * 2 * np.pi + r.uniform(0, 1)]; C = np.array(C) + r.uniform(-.13, .13, (len(C), 2)); C[0] = (-.12, -.14)
        w_ = np.argmin((X[..., None] - C[:, 0]) ** 2 + (Y[..., None] - C[:, 1]) ** 2, -1); q = np.clip(np.hypot(C[:, 0], C[:, 1]), 0, .97); n = unit(C[:, 0], C[:, 1], np.sqrt(1.04 - q * q)); l = np.interp(lit(n), [-.35, 0, .3, .55, .8, 1.], [1., 1.6, 2.4, 3.2, 4.1, 4.9])[w_]
        a.part(m, k, v=l + add - dark * np.clip((Y + .2), 0, 1), line=1.); return m
    def step(f): return np.cos(f) * 8 * go, max(0., np.sin(f)) * 5 * go
    dx, up = step(ph + np.pi); blob(c + 6 + dx, foot - 7 - up, 9, 8, add=-.9, dark=.6, seed=1)               # far foot
    ax, au = step(ph); blob(c - 13 + ax * .7, foot - 25 + bob, 8, 13, add=-.9, seed=2); blob(c - 15 + ax * .95, foot - 11 - au * .4 + bob * .5, 8, 8, add=-.9, seed=3)      # far arm
    blob(c + 6, foot - 34 + bob, 21, 20, 2.3, dark=.8, seed=4); blob(c + 9, foot - 45 + bob, 16, 12, 2.2, seed=5)          # back
    g = np.random.default_rng(4)
    for x, y, r in ((4, -57, 4.2), (12, -56, 5), (19, -51, 4.4), (25, -43, 4.2), (27, -34, 3.4), (10, -48, 3), (19, -40, 3), (0, -51, 2.6), (14, -34, 2.4)): m = a.poly(*[(c + x + np.cos(t) * r * g.uniform(.8, 1.15), foot + bob + y + np.sin(t) * r * g.uniform(.8, 1.1)) for t in np.linspace(0, 2 * np.pi, 7)[:-1]]); a.part(m, 'slate', v=np.where((a.X - c - x) + (a.Y - foot - bob - y) * 1.3 < -.6, 4.4, np.where(a.X - c - x > r * .3, 1.7, 2.9)))
    dx, up = step(ph); blob(c + 4 + dx * .55, foot - 17 - up * .5 + bob * .5, 9, 9, dark=.4, seed=6); blob(c + 3 + dx, foot - 7 - up, 10.5, 8, seed=7)    # near leg and foot
    for q in (-6, -1, 4): a.v[a.pen([(c + 3 + dx + q, foot - 3 - up), (c + 3 + dx + q, foot - 1 - up)]) & (a.v > 0)] = 1.2
    hy = foot - 45 + (bob if i is None else int(round([1, 2, 1, 1, 2, 1][i]))); hx = c - 20 - (1 if go and i in (1, 4) else 0)
    F = lambda t, *p: a.part(a.poly(*[(hx + x, hy + y) for x, y in p]), k, v=t, line=False)
    a.part(a.poly(*[(hx + x, hy + y) for x, y in ((-11, -15), (-3, -17), (3, -16), (6, -18), (11, -15), (12, -5), (10, 0), (12, 6), (8, 12), (-2, 15), (-9, 13), (-10, 5), (-13, 2), (-12, -6))]), k, v=3.05)
    F(4.6, (-11, -15), (-3, -17), (3, -16), (6, -18), (11, -15), (5, -12), (-3, -13)); F(2.1, (11, -15), (12, -5), (10, 0), (12, 6), (8, 12), (4, 5), (5, -12)); F(3.9, (-11, -15), (-3, -13), (-2, -6), (-12, -5)); F(3.4, (-3, -13), (5, -12), (5, -5), (-2, -6))
    F(4.1, (-13, 2), (-3, 1), (-3, 7), (-10, 6)); F(2.7, (-10, 6), (-3, 7), (4, 5), (8, 12), (-2, 15), (-9, 13)); F(1.6, (-9, 13), (-2, 11), (8, 9), (8, 12), (-2, 15))
    q = lambda *b: a.box(int(hx) + b[0], int(hy) + b[1], int(hx) + b[2], int(hy) + b[3])
    a.v[q(-9, -6, 4, -4)] = 4.9; a.v[q(-8, -4, 2, 2)] = .6; a.v[q(1, -3, 4, 0)] = 1.2
    if look != 2: a.put(q(-6, -3, -2, 2), 'eye', 4); a.put(q(-6, -3, -4, 0), 'eye', 5)
    else: a.put(q(-7, 0, -2, 1), 'eye', 3)
    a.v[a.pen([(hx - 9, hy + 7), (hx - 4, hy + 8), (hx + 1, hy + 7)])] = .8; a.v[a.pen([(hx + 6, hy - 8), (hx + 8, hy - 4), (hx + 7, hy + 1)])] = 1.
    m = a.oval(hx + 7, hy - 14, 2.6, 2.2); a.part(m, 'slate', v=np.where(a.X < hx + 7, 4.2, 2.6))
    ax, au = step(ph + np.pi); sx = c + 9; blob(sx, foot - 41 + bob, 11, 10, 2.3, seed=8); blob(sx - 2 + ax * .55, foot - 26 + bob, 8.5, 12, seed=9); blob(sx - 4 + ax * 1.05, foot - 11 - au * .6 + bob * .6, 10.5, 9.5, 2.8, seed=10)                       # near arm: the hand nearly drags
    fx, fy = sx - 4 + ax * 1.05, foot - 11 - au * .6 + bob * .6
    for q in (-6, -2, 2): a.v[a.pen([(fx + q, fy + 3), (fx + q - .5, fy + 8)]) & (a.v > 0)] = 1.2
    for x, y, r in ((sx + 6, foot - 45 + bob, 3), (sx + 3, foot - 24 + bob, 2.4)): m = a.oval(x, y, r, r); a.part(m, 'slate', v=np.where((a.X - x) + (a.Y - y) < -.5, 4.4, 2.6))
    return Piece(a.finish(), (2, 1), ax=c, ay=foot, name='sand golem', sight=False)
def bush(w=40, h=30, seed=1, k='leaf'):
    """A round shrub: small leaves in rows, light above and dark below. What the next place looks like from here."""
    r = np.random.default_rng(seed); a = Art(w + 10, h + 10); c, f = a.w / 2, h + 6; a.part(a.oval(c, f - h * .48, w * .47, h * .5) & (a.Y < f), k, v=1.1, line=False); L = []
    for j in range(6):
        y = f - h * .86 + j * h * .155; hw = w * .5 * np.sqrt(max(.12, 1 - ((y - (f - h * .46)) / (h * .56)) ** 2)); n = max(2, int(hw * 2 / 7))
        for i in range(n): e = (i + .5 + (j % 2) * .25) / n * 2 - 1; L.append((c + e * hw, y + r.uniform(-1, 1) + abs(e) * 2, e, j))
    for x, y, e, j in L: d = 4.6 - j * .52 - max(0, e) * 1.1 + r.choice([-.3, 0, .3]); m = a.poly((x - 4, y - 1), (x - 1, y - 4), (x + 3, y - 3), (x + 4, y + 1), (x + e * 3, y + 5), (x - 3, y + 2)); a.part(m, k, v=np.where((a.X - x) + (a.Y - y) * 1.4 < .5, d, d - 1), line=1.2)
    return Piece(a.finish(), (max(1, round(w / SQ)), 1), name='bush', sight=False)
# a stone's faces as seen from the front: which way each one faces, then its corners, x from -.5 to .5 and y from the ground up. T top, L towards the sun, F front, R away from it, U underneath
CRAGS = dict(
    slab=[('R', (.10, 0), (.44, 0), (.47, .20), (.34, .33), (.16, .26)), ('T', (.16, .26), (.34, .33), (.47, .20), (.30, .17)), ('U', (-.08, 0), (.14, 0), (.36, .52), (.10, .30)), ('L', (-.49, 0), (-.30, 0), (.24, .86), (.07, .96)), ('F', (-.31, 0), (.02, 0), (.47, .70), (.24, .87)), ('T', (.07, .96), (.24, .865), (.47, .70), (.44, .82), (.22, 1.))],
    split=[('L', (.02, 0), (.05, .52), (.15, .70), (.17, .30), (.16, 0)), ('F', (.14, 0), (.15, .52), (.36, .46), (.40, 0)), ('R', (.36, 0), (.35, .47), (.44, .40), (.50, .18), (.49, 0)), ('T', (.05, .52), (.15, .72), (.30, .70), (.44, .40), (.35, .46), (.15, .52)), ('U', (-.16, 0), (-.04, 0), (-.02, .40), (-.08, .92), (-.16, .86)), ('L', (-.5, 0), (-.49, .40), (-.40, .66), (-.33, .52), (-.35, 0)), ('F', (-.36, 0), (-.34, .54), (-.15, .62), (-.11, 0)), ('T', (-.40, .66), (-.30, .90), (-.13, 1.), (-.08, .92), (-.14, .62), (-.33, .52))],
    low=[('L', (-.5, 0), (-.48, .34), (-.36, .62), (-.27, .46), (-.32, 0)), ('F', (-.33, 0), (-.28, .48), (.16, .54), (.20, 0)), ('R', (.18, 0), (.15, .55), (.38, .52), (.50, .24), (.49, 0)), ('T', (-.36, .62), (-.12, .95), (.16, 1.), (.32, .80), (.39, .52), (.15, .54), (-.28, .46))],
    stack=[('L', (-.5, 0), (-.47, .22), (-.38, .34), (-.30, .24), (-.32, 0)), ('F', (-.33, 0), (-.31, .26), (.22, .28), (.24, 0)), ('R', (.22, 0), (.21, .28), (.42, .30), (.5, .14), (.48, 0)), ('T', (-.38, .34), (-.24, .42), (.30, .42), (.42, .30), (.21, .27), (-.31, .25)),
           ('U', (-.20, .34), (.34, .34), (.30, .42), (-.18, .42)), ('L', (-.30, .44), (-.31, .56), (-.22, .66), (-.13, .58), (-.14, .37)), ('F', (-.15, .37), (-.14, .59), (.20, .56), (.20, .36)), ('R', (.19, .36), (.19, .57), (.35, .58), (.41, .46), (.34, .37)), ('T', (-.22, .66), (-.10, .73), (.24, .70), (.35, .58), (.19, .56), (-.14, .58)),
           ('U', (-.14, .66), (.14, .66), (.12, .74), (-.12, .74)), ('L', (-.25, .74), (-.23, .86), (-.14, .94), (-.09, .84), (-.10, .67)), ('F', (-.11, .67), (-.10, .85), (.09, .84), (.09, .67)), ('R', (.08, .67), (.08, .85), (.16, .88), (.20, .76), (.14, .67)), ('T', (-.14, .94), (-.02, 1.), (.10, .98), (.17, .87), (.08, .83), (-.09, .84))],
    spire=[('R', (.10, .10), (.13, .40), (.30, .52), (.36, .30), (.44, .10)), ('T', (.13, .40), (.20, .56), (.27, .58), (.30, .52)), ('L', (-.5, 0), (-.42, .15), (-.27, .25), (-.17, .13), (-.20, 0)), ('F', (-.21, 0), (-.18, .15), (.14, .17), (.17, 0)), ('R', (.15, 0), (.13, .17), (.36, .20), (.47, .09), (.5, 0)), ('T', (-.42, .15), (-.27, .26), (.26, .27), (.40, .16), (.13, .15), (-.18, .14)),
           ('L', (-.31, .19), (-.33, .40), (-.20, .52), (-.22, .72), (-.06, 1.), (-.10, .62), (-.05, .40), (-.09, .16)), ('F', (-.10, .15), (-.06, .40), (-.11, .62), (-.06, 1.), (.05, .74), (.13, .60), (.08, .42), (.12, .16)), ('R', (.11, .16), (.07, .42), (.12, .61), (.04, .76), (-.03, .90), (.13, .70), (.21, .56), (.18, .42), (.27, .22)), ('T', (-.33, .40), (-.20, .52), (-.09, .47), (-.06, .40))])
def crag(kind='low', w=54, h=44, seed=1, k='rock', flip=False, foot=None, layer=8, add=0.):
    """One of five stones. Each face keeps its own tone; the wear of the wind runs across in bands, darker towards the ground."""
    foot = foot or (max(1, round(w / SQ)), 1); w = min(w, foot[0] * SQ + 2); a = Art(w + 10, h + 10); c, f = a.w / 2, a.h - 4; r = np.random.default_rng(seed); wx, wy = noise(a.h, a.w, 9, seed + 2) * 1.2, noise(a.h, a.w, 8, seed + 1) * 1.1; TN = dict(T=4.35, L=3.55, F=2.75, R=1.75, U=.95); sg = -1 if flip else 1; ch = chips(a, seed + 31, 10, 8); br = noise(a.h, a.w, 6, seed + 5); J = {}
    def pt(p):
        if p not in J: J[p] = (c + p[0] * w * sg + r.uniform(-.022, .022) * w, f - p[1] * h + (r.uniform(-.018, .018) * h if p[1] > .02 else 0))
        return J[p]
    def warped(P): i = Image.new('L', (a.w * 2, a.h * 2)); ImageDraw.Draw(i).polygon([(x * 2, y * 2) for x, y in P], fill=255, outline=255); q = np.array(i); return q[np.clip((a.Y + .5 + wy) * 2, 0, a.h * 2 - 1).astype(int), np.clip((a.X + .5 + wx) * 2, 0, a.w * 2 - 1).astype(int)] > 127
    ph = r.uniform(0, layer); tw = r.uniform(-.28, .28, 60); lean = (a.X - c) * r.uniform(-.10, .10); allm = np.zeros((a.h, a.w), bool)
    for side, *P in CRAGS[kind]:
        m = warped([pt(p) for p in P]) & (a.Y < f); s_ = {'L': 'R', 'R': 'L'}.get(side, side) if flip else side; v = np.full((a.h, a.w), TN[s_]); up = f - a.Y - .5; 
        if s_ in 'LFR':
            g = (up + wy * 1.5 + lean + ph) % layer; b = np.floor((up + wy * 1.5 + lean + ph) / layer).astype(int); v += tw[np.clip(b, 0, 59)] + ch * .38 - np.where((g < 1) & (br > -.30), .95, 0) + np.where((g >= layer - 1) & (br > -.30), .55, 0) - .8 * np.clip(1 - up / 11., 0, 1)
        elif s_ == 'T': cx = np.mean([pt(p)[0] for p in P]); v += np.where((a.X - cx) / w + noise(a.h, a.w, 9, seed + 7) * .10 < -.05, .6, 0) - np.where((a.X - cx) / w - noise(a.h, a.w, 9, seed + 8) * .08 > .16, .55, 0)
        a.part(m, k, v=v + add, line=False); allm |= m
        if s_ == 'T': rim = m & ~np.roll(m, -1, 0) & np.roll(allm, -1, 0); a.v[rim & (br > -.4)] = np.minimum(5.2, a.v[rim & (br > -.4)] + .75)
        if s_ == 'U': a.fix[m] = True
    x, y = c + r.uniform(-.12, .12) * w, f - h * r.uniform(.40, .55); p = [(x, y)]
    for _ in range(3): x += r.uniform(-3, 3); y += r.uniform(3, 6); p.append((x, y))
    a.crack(p); return Piece(a.finish(), foot, ax=c, ay=f, name=kind, sight=h > 34)
def crab(i=0, look=0):
    """The teapot crab at the map's size: a glazed pot with a real round belly, a lid, a spout and a handle, carried on six legs behind two big claws. i: one of four steps."""
    a = Art(74, 56); c, foot = 38, 52; bob = [0, 1, 0, 1][i % 4]; st = [1, 0, -1, 0][i % 4]; k = 'clay'; by = foot - 24 + bob
    for s in (-1, 1):                                            # legs: up to a knee, down to a point
        for j, (x, kx, ky, ex) in enumerate(((12, 25, 17, 31), (11, 21, 11, 24))):
            d = st * (1 if (j + (s > 0)) % 2 else -1); Q = [(c + s * x, foot - 14 + bob), (c + s * kx, foot - ky + bob - max(0, d)), (c + s * ex + d * 1.5, foot - max(0, d) * 2)]; g_ = np.array(Q); m = np.zeros((a.h, a.w), bool)
            for (p, q), (r0, r1) in zip(((g_[0], g_[1]), (g_[1], g_[2])), ((2.4, 2.9), (2.7, 1.1))):
                for t in np.linspace(0, 1, 16): z = p + (q - p) * t; m |= np.hypot(a.X + .5 - z[0], a.Y + .5 - z[1]) < r0 + (r1 - r0) * t
            m &= a.Y < foot; a.part(m, 'red', v=np.where(a.Y < Q[1][1] + 1, 3.8, 2.6) - (s > 0) * .8)
    m = a.oval(c + 21, by - 3, 9, 11) & ~a.oval(c + 20, by - 3, 4.4, 6.4); a.part(m, k, v=np.interp((a.X - c - 21) + (a.Y - by + 3), [-14, 0, 14], [4.2, 2.8, 1.5]))                       # handle
    Q = bez([(c - 15, by + 5), (c - 27, by + 3), (c - 28, by - 13)], 40); m = np.zeros((a.h, a.w), bool); [m.__ior__(np.hypot(a.X + .5 - x, a.Y + .5 - y) < 5.2 - 2.4 * j / 39) for j, (x, y) in enumerate(Q)]; a.part(m, k, n=a.puff(m, 4, .9)); a.part(a.oval(c - 28.5, by - 13, 4.2, 2.4), k, v=4.4); q = a.oval(c - 28.5, by - 13.5, 2.4, 1.2); a.v[q] = .6; a.fix[q] = True       # spout
    bl = a.oval(c, by, 20.5, 17.5); n = a.ball(c, by, 21, 18); a.part(bl, k, v=np.interp(lit(n), [-.45, -.05, .3, .62, .86, .97], [1.1, 1.7, 2.6, 3.3, 4.1, 4.9])); a.v[bl & a.box(c - 11, by - 9, c - 7, by - 6)] = 5; a.v[bl & a.box(c - 12, by - 6, c - 10, by - 3)] = 5
    ly = by - 15; a.part(a.oval(c, ly + 1, 13.5, 4.6), 'red', v=np.interp(a.X, [c - 13, c + 13], [2.9, 1.4])); d = a.oval(c, ly - 1, 11.5, 6.) & (a.Y < ly + 2); a.part(d, k, n=a.ball(c, ly + 1, 12, 8), add=.1); a.v[a.pen([(c - 8, ly - 3), (c - 5, ly - 5)])] = 5
    a.part(a.oval(c, ly - 9, 3.6, 3.4), 'red', n=a.ball(c, ly - 9, 4, 3.8), add=.3); a.v[a.box(c - 2, ly - 11, c, ly - 10)] = 5
    fy = foot - 12 + bob; fc = a.oval(c, fy, 13, 6.5); a.part(fc, 'red', n=a.ball(c, fy, 14, 8), add=-.1)                                                # his own face under the rim
    for s in (-1, 1):                                            # eyes on short stalks
        x, y = c + s * 6, fy - 5; a.part(a.box(x - 1, y, x + 2, y + 5), 'red', v=2.4); w = a.oval(x + .5, y - 1, 3., 3.4); a.part(w, 'cream', v=4.6)
        if look == 2: a.part(w, 'red', v=3.); a.v[a.box(x - 2, y - 1, x + 4, y)] = .6
        else: p = a.box(x, y - 3, x + 2, y + 1); a.put(p, 'dark', 0); a.put(a.box(x, y - 3, x + 1, y - 2), 'cream', 5)
    a.v[a.pen([(c - 2, fy + 1), (c, fy + 2), (c + 2, fy + 1)])] = .7
    for s in (-1, 1):                                            # claws: a big round hand, two fingers with a gap
        x, y = c + s * 13.5, foot - 7 + bob * .5 - (1 if st * s > 0 else 0); a.part(a.oval(x, y, 8.4, 6.8), 'red', n=a.ball(x, y, 8.8, 7.2), add=.35 if s < 0 else 0); g = a.poly((x + s * 1, y + 1), (x - s * 7, y - 2), (x - s * 8, y + 5)) & a.oval(x, y, 8.4, 6.8); a.v[g & (a.v >= 0)] = .6; a.fix[g] = True; a.light(np.roll(g, 1, 0) & ~g & a.oval(x, y, 8.4, 6.8), .8); a.v[a.oval(x - 2, y - 4, 2.2, 1.2)] = 4.9
    return Piece(a.finish(), (2, 1), ax=c, ay=foot, name='teapot crab', sight=False)
KIT = lambda: [stairs(), lowsteps(), down(), terrace(4, left=True), terrace(4, 8, right=True, rough=((1, 2.4),)), gate(), statue(), column(), column(False, 80), drum(), well(), stall(), palm(0, 104, -10), palm(1, 78, 8), palm(2, 56, -6), saguaro(), saguaro(44, ((-1, .5, .9),)), barrel(), pear(), grass(0), grass(1), grass(2), pot(0), pot(1, 'cream'), pot(2, 'teal'), skull(), ribs(), *[crag(q, 54, 48, n) for n, q in enumerate(CRAGS)], crab()]
if __name__ == '__main__': show(KIT(), sys.argv[1] if len(sys.argv) > 1 else '/tmp/kit.png', up=3, cols=8)

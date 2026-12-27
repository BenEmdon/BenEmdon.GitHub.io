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
def pier(a, x, foot, w, tall, seed, sign=None, cap=3, k='stone'):
    """A cut post: a flat cap you see the top of, blocks below."""
    top = foot - tall; bricks(a, a.box(x, top + cap + 2, x + w, foot), k, (7, 8, 7), seed, (8, 13), base=np.interp(a.X, [x, x + w * .5, x + w], [3.3, 2.7, 1.9])); m = a.box(x, foot - tall, x + w, foot)
    a.part(a.box(x - 2, top + 5, x + w + 2, top + 9), k, v=np.interp(a.X, [x - 2, x + w + 2], [3.7, 2.2])); a.part(a.box(x - 2, top - 4, x + w + 2, top + 5), k, v=np.where(a.X + a.Y * .6 < x + w * .62 + top * .6, 5., 4.4), line=False); a.light(a.box(x - 2, top + 4, x + w + 1, top + 5), .8); a.dark(a.box(x, top + 9, x + w, top + 10) , .9)
    if sign: carve(a, sign, x + (w - len(sign[0])) // 2, top + 12)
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
            y = foot - H + j * seg; m = a.box(x, y - 4, x + wall, y + seg); a.part(m, 'stone', v=np.where(a.X < x + wall * .55, 4.8, 4.2)); q = a.box(x, y + seg - 9, x + wall, y + seg); a.v[q] = 2.7 - .5 * s; a.v[a.box(x, y + seg - 10, x + wall, y + seg - 9)] = 5.2; a.v[a.box(x, y + seg - 1, x + wall, y + seg)] = 1.2; a.v[a.box(x, y + seg - 5, x + wall, y + seg - 4)] = 1.7; a.v[a.box(x + 1, y - 3, x + 2, y + seg - 9)] = 5.2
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
def palm(tall=92, lean=10, seed=1, sway=0., n=10, size=1.):
    """A ringed trunk that leans, fronds that spring up, bend and hang: the upper side in the sun, the under side dark."""
    r = np.random.default_rng(seed); R = 38 * size; W = int(2 * R + abs(lean) * 2 + 26); a = Art(W, int(tall + 34)); foot = a.h - 3; bx = W / 2 - lean / 2; tx, ty = bx + lean, foot - tall + 6; P = bez([(bx, foot), (bx - lean * .25, foot - tall * .5), (tx, ty)], int(tall * 1.6)); w = np.linspace(6.2, 3.6, len(P)); w[:10] += np.linspace(2.4, 0, 10)
    F = []
    for i in range(n):
        t = -np.pi / 2 + (i - (n - 1) / 2) / ((n - 1) / 2) * 2.05 + r.uniform(-.1, .1); L = R * r.uniform(.88, 1.12); up = max(0, -np.sin(t)); ex = tx + np.cos(t) * L; ey = ty + np.sin(t) * L * .62 + L * (.62 - .25 * up); mx = tx + np.cos(t) * L * .62; my = ty + np.sin(t) * L * .75 - L * .26
        s = sway * (1.2 + np.sin(i * 1.7)); F.append((abs(np.cos(t)) * 1.0 + (ey - ty) / R, t, bez([(tx, ty), (mx + s * .5, my), (ex + s * 1.4, ey + abs(s) * .2)], 34)))
    def frond(Q, t, back):
        D = np.gradient(Q, axis=0); D /= np.linalg.norm(D, axis=1)[:, None] + 1e-6; N = len(Q); top = np.zeros((a.h, a.w), bool); low = top.copy()
        for j in range(1, N):
            u = j / (N - 1); ln = 9.6 * size * np.sin(np.pi * min(1, u * .86 + .10)) ** .7 * (1 if j % 4 < 2 else .5); d = D[j]; nx, ny = -d[1], d[0]
            for sg in (-1, 1):
                e = Q[j] + (np.array([nx, ny]) * sg * ln * .72 + d * ln * .62 + np.array([0, .22 * ln])); q = a.pen([tuple(Q[j]), tuple(e)], 1)
                if ny * sg < 0: top |= q
                else: low |= q
        both = top | low; both = nd.binary_closing(np.pad(both, 2), np.ones((2, 2)))[2:-2, 2:-2]; both = both & (nd.uniform_filter(both.astype(float), 3) > .36); sun = np.cos(t) * -.55; base = 3.2 + sun * .9 - (1.1 if back else 0)
        a.part(both, 'frond', v=np.where(low & ~top, base - 1.35, base), line=.9); sp = a.pen([tuple(q) for q in Q[1:-3]]); a.v[sp & both] = min(5, base + 1.4); a.fix[sp & both] = True; tip = both & (np.hypot(a.X - Q[-1][0], a.Y - Q[-1][1]) < 9 * size); a.light(tip & top, .8)
    F.sort(key=lambda f: f[0]); k = len(F) // 3
    for _, t, Q in F[:k]: frond(Q, t, True)
    m = np.zeros((a.h, a.w), bool); u = np.zeros((a.h, a.w)); q = np.zeros((a.h, a.w)); 
    for i, ((x, y), ww) in enumerate(zip(P, w)): row = (np.abs(a.Y + .5 - y) < .9) & (np.abs(a.X + .5 - x) < ww); m |= row; u[row] = (a.X[row] + .5 - x) / ww; q[row] = foot - y
    ring_ = (q + np.abs(u) * -2.2) % 6; a.part(m, 'trunk', v=np.interp(u, [-1, -.45, .1, .6, 1], [3.6, 4.3, 3.1, 2., 1.2]) + np.where(ring_ < 1.2, -1.3, 0) + np.where(ring_ > 4.8, .55, 0)); a.dark(m & (a.Y < ty + 15), 1.)
    for x, y in ((-4, 6), (3, 7), (-1, 9)): a.part(a.oval(tx + x, ty + y, 3.2, 3.6), 'clay', n=a.ball(tx + x, ty + y, 3.6, 4))
    for _, t, Q in F[k:]: frond(Q, t, False)
    a.part(a.oval(tx, ty - .5, 4, 2.6), 'frond', v=2.2); p = Piece(a.finish(), (1, 1), ax=bx, name='palm', sight=False); return p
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
def grass(kind=0, seed=1, sway=0., w=34, h=34, k='grass', part=None):
    """A clump that hides whoever stands in it. kind: 0 broad blades, 1 taller, with ears, 2 low and wide. It goes from dark at the foot to light at the tips, so rows of clumps read as rows."""
    r = np.random.default_rng(seed * 13 + kind); H = {0: h, 1: h + 7, 2: h - 13}[kind]; a = Art(w + 34, H + 12); c, foot = a.w / 2, a.h - 3; n = {0: 5, 1: 5, 2: 5}[kind]; B = []
    for z, (cnt, tall, off) in enumerate(((n, 1., 0), (n - 1, .74, .5), (n, .44, 0))):
        for i in range(cnt): e = ((i + off + .5) / n - .5) * 2 + r.uniform(-.10, .10); B.append((z / 2, c + e * w * .43, H * tall * r.uniform(.88, 1.04) * (1 - .24 * e * e), e * (5 + 6 * z) + r.normal(0, 1.4)))
    a.part(a.oval(c, foot, w * .47, H * .62) & (a.Y < foot), k, v=np.interp(foot - a.Y, [0, H * .6], [1.2, 2.2]), line=False)
    for i_, (z, x, L, lean) in enumerate(B):
        s = sway * L / H; push = np.sign(x - c - part[0] + .1) * part[1] * np.exp(-((x - c - part[0]) / 8) ** 2) * L / H if part else 0
        Q = bez([(x, foot - (1 - z) * 4), (x + lean * .15 + s * .2, foot - L * .6), (x + lean + s + push, foot - (1 - z) * 4 - L)], 16); wd = (9. if kind != 1 else 7.6) * r.uniform(.88, 1.1)
        D = np.gradient(Q, axis=0); D /= np.linalg.norm(D, axis=1)[:, None] + 1e-6; q = (np.linspace(1, 0, 16)[:, None] ** .62) * wd / 2 + .2; N_ = np.stack([-D[:, 1], D[:, 0]], 1); m = a.poly(*[tuple(p) for p in np.concatenate([Q + N_ * q, (Q - N_ * q)[::-1]])])
        mid = np.interp(a.Y, Q[::-1, 1], Q[::-1, 0]); u = np.clip((foot - a.Y) / H, 0, 1); a.part(m, k, v=1.5 + u * 2.7 + np.where(a.X < mid, .55, -.55) + (.2 if x < c else -.2), line=1.4)
        if kind == 1 and z < .2 and i_ % 2 == 0:
            t = Q[-1]; e = a.poly((t[0] - 2, t[1] + 7), (t[0] + 2, t[1] + 7), (t[0] + 2.4, t[1] + 1), (t[0] + s * .15 + .4, t[1] - 5), (t[0] - 2.2, t[1] + 1)); a.part(e, 'cream', v=np.where(a.X < t[0], 4.4, 3.), line=1.5)
    return Piece(a.finish(pale=True), (1, 1), ax=c, name=['thick grass', 'eared grass', 'low grass'][kind], hides=kind != 2, shade=.35)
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
def heap(w, h, seed, k='rock', more=1, layer=7, foot=None): return Piece(rock(w, h, seed, k, more=more, layer=layer).finish(), foot or (max(1, round(w / SQ)), 1), name='rock', sight=h > 34)
KIT = lambda: [stairs(), lowsteps(), down(), terrace(4, left=True), terrace(4, 8, right=True, rough=((1, 2.4),)), gate(), statue(), column(), column(False, 80), drum(), well(), stall(), palm(94, 12, 1), palm(70, -14, 5, n=10, size=.85), palm(110, 5, 9), saguaro(), saguaro(44, ((-1, .5, .9),)), barrel(), pear(), grass(0), grass(1), grass(2), pot(0), pot(1, 'cream'), pot(2, 'teal'), skull(), ribs(), heap(18, 16, 1, more=0, layer=0), heap(26, 24, 2, more=0), heap(40, 36, 3, more=0), heap(50, 46, 4), heap(74, 62, 5, more=2)]
if __name__ == '__main__': show(KIT(), sys.argv[1] if len(sys.argv) > 1 else '/tmp/kit.png', up=3, cols=8)

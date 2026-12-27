"""One room of the desert, put together the way the game would: squares first, then ground, then everything with a foot by its foot line. `python3 desertroom.py OUT_DIR [still|gif|kit|check]`"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from desert import *
import minifig
W, H = 14 * SQ, 27 * SQ; VX, VY, VW, VH = 22, 8, 292, 632                   # what a phone sees
SAND = np.array([rgb(c) for c in 'b98058 cf9a69 dcab77 e7bd88 f0cd9b f8dfb4'.split()])
def lay(g, m, c): g[m] = SAND[c] if isinstance(c, int) else rgb(c)
def pen(g, pts, c, wide=1): i = Image.new('1', (W, H)); ImageDraw.Draw(i).line([(round(x), round(y)) for x, y in pts], fill=1, width=wide); g[np.array(i)] = SAND[c] if isinstance(c, int) else rgb(c)
CX, LANE = 168, 240
def way(y):
    """The middle of the path, from the foot of the stairs down."""
    return CX + 10 * np.sin((y - 288) / 118.) * np.clip((y - 288) / 60., 0, 1)
def track(y): """The middle of the dirt track beyond the gate."""; return CX - 13 * np.clip((112 - y) / 60., 0, 3) ** 2
def paving(g, y0, y1, half, seed=3, mid=way, ragged=1., tones=('9c6b4c', 'dcb482', 'ecca98', 'f6dcb0', 'fdeccc')):
    """Worn slabs, set by people, half sunk in the sand: pale, with dark joints on the shaded side and a glint on the lit one."""
    r = np.random.default_rng(seed); J, a_, b_, c_, d_ = [rgb(t) for t in tones]; Y, X = np.mgrid[:H, :W]; y = y0; row = 0; all_ = np.zeros((H, W), bool)
    wob = noise(H, W, 14, seed) * 1.2
    while y < y1:
        hh = int(r.integers(13, 18)); m0 = mid(y + hh / 2); xs = [-half - (row % 2) * 6 + r.uniform(-3, 3)]
        while xs[-1] < half: xs.append(xs[-1] + r.uniform(17, 27))
        for x0, x1 in zip(xs[:-1], xs[1:]):
            edge = min(abs(x0), abs(x1)) > half - 14
            if edge and r.random() < .30 * ragged: continue
            jy = r.uniform(-1.4, 1.4) if edge else 0; q = (X + wob >= m0 + x0 + 1) & (X + wob < m0 + x1) & (Y + wob * .7 >= y + 1 + jy) & (Y + wob * .7 < y + hh + jy); t = r.choice([a_, b_, b_, c_, b_]) if not edge else r.choice([a_, b_]); 
            if not q.any(): continue
            ed = lambda dx, dy: q & ~np.roll(q, (dy, dx), (0, 1)); rim = (np.roll(q, 1, 0) | np.roll(q, 1, 1)) & ~q; g[rim & ~all_] = J; g[q] = t; g[ed(0, 1) | ed(1, 0)] = d_ if (t == c_).all() else c_; low = ed(0, -1) | ed(-1, 0); g[low] = (t * .55 + J * .45).astype(int); all_ |= q
            if r.random() < .22:
                sg = r.choice([-1, 1]); cx = m0 + r.uniform(x0 + 5, x1 - 6); p = [(cx, y + 1), (cx + sg * 2, y + hh * .4), (cx + sg * 5, y + hh * .62)]; i = Image.new('1', (W, H)); ImageDraw.Draw(i).line(p, fill=1); k = np.array(i) & q; g[k] = (J * .8 + t * .2).astype(int)
        y += hh; row += 1
    return all_
def ground():
    g = np.zeros((H, W, 3), np.uint8) + SAND[3].astype(np.uint8); Y, X = np.mgrid[:H, :W]
    n = noise(H, W, 46, 11) + .5 * noise(H, W, 20, 12); lay(g, n > .55, 4); lay(g, n < -.72, 2)                       # broad swells of sand, two clean tones
    r = np.random.default_rng(8)
    for cx, cy, w, k in ((80, 326, 44, 3), (255, 440, 46, 3), (74, 452, 40, 4), (262, 300, 34, 3), (240, 560, 40, 3), (96, 566, 38, 3), (62, 196, 30, 2), (276, 196, 30, 2)):                                         # wind ripples: a lit line over a shaded one
        for j in range(k):
            y = cy + j * 7; x0 = cx - w / 2 + r.uniform(-5, 5) + j * 3; p = [(x0 + t * w, y - 3.2 * np.sin(np.pi * t) + 1.4 * np.sin(t * 9 + j)) for t in np.linspace(0, 1, 14)]; pen(g, [(x, y + 1) for x, y in p], 1); pen(g, p[1:-1], 5)
    # beyond the gate the next place already shows: grass, a bright dirt track, water
    wv = noise(H, W, 9, 3) * 4; gr = Y + wv < 118; lay(g, gr, '7cae50'); n2 = noise(H, W, 15, 5); lay(g, gr & (n2 > .45), 'a4cc5e'); lay(g, gr & (n2 < -.5), '5c9048'); e = gr & ~np.roll(gr, -1, 0); lay(g, e | np.roll(e, 1, 0), '3e6c40'); lay(g, np.roll(e, 2, 0) & gr, 'c4e070')
    mid = track(Y); tr = (np.abs(X - mid + noise(H, W, 7, 9) * 2) < 17 + np.clip(Y - 108, 0, 30) * .8) & (Y < 138); lay(g, tr, 'f8dfa8'); lay(g, tr & ~np.roll(tr, 2, 1), 'c89a60'); lay(g, tr & ~np.roll(tr, -1, 1), 'fff2cc')
    for ox, c in ((-7, 'e2bd7c'), (7, 'e2bd7c')): pen(g, [(track(y) + ox * (1 + (y - 60) * .004), y) for y in range(0, 134)], c, 2)
    for x, y in ((146, 88), (150, 108), (192, 78), (196, 102), (189, 116), (143, 70)): g[y, x - 1:x + 2] = rgb('fff6e0'); g[y - 1:y + 2, x] = rgb('fff6e0'); g[y, x] = rgb('f0b040'); g[y + 2:y + 5, x] = rgb('3e6c40')
    paving(g, 134, 214, 46, 5, lambda y: CX, .6); P = paving(g, 292, 648, 32, 3)
    # the lane where the tall grass has been walked down
    ln = (np.abs(X - LANE - noise(H, W, 8, 14) * 2.5) < 13) & (Y > 484) & (Y < 552); lay(g, ln, 'c9a158'); lay(g, ln & (noise(H, W, 7, 15) > .3), 'b08a44'); rr = np.random.default_rng(2)
    for _ in range(26): x, y = LANE + rr.uniform(-11, 9), rr.uniform(490, 548); f = rr.choice([-1, 1]); pen(g, [(x, y + 1), (x + f * 7, y + 3)], '7c6830'); pen(g, [(x, y), (x + f * 7, y + 2)], 'e6d468')
    # the well's own floor
    ring_ = ((X - 252) / 58.) ** 2 + ((Y - 372) / 40.) ** 2; m = ring_ < 1; an = np.arctan2((Y - 372) / 40., (X - 252) / 58.); R = np.sqrt(ring_); g[m] = rgb('ecca98')
    k = (np.floor(R * 3.2) * 7 + np.floor(((an / (2 * np.pi)) + .5 + (np.floor(R * 3.2) % 2) * .03) * 14)).astype(int); rr = np.random.default_rng(4).choice(3, 400, p=[.3, .5, .2]); T_ = np.array([rgb('dcb482'), rgb('ecca98'), rgb('f6dcb0')]); g[m] = T_[rr[k[m] % 400]]
    j = m & ((np.roll(k, 1, 0) != k) | (np.roll(k, 1, 1) != k)); g[j] = rgb('9c6b4c'); q = np.roll(j, (1, 1), (0, 1)) & m & ~j; g[q] = rgb('fdeccc'); rim = m & ~(((X - 252) / 58.) ** 2 + ((Y - 371) / 39.) ** 2 < .97); g[rim] = rgb('9c6b4c')
    return g
def tidbits(g):
    """Small things gathered along the way: pebbles in twos and threes, a few cracks, tufts. Never spread evenly."""
    r = np.random.default_rng(5)
    def peb(x, y, w=4, t='rock'):
        k = T[t]; x, y = int(x), int(y); g[y - 2:y + 1, x:x + w] = k[1]; g[y - 3:y, x:x + w - 1] = k[3]; g[y - 3:y - 2, x:x + w - 1] = k[5]; g[y + 1:y + 2, x + 1:x + w + 2] = SAND[1]
    for cx, cy in ((122, 318), (212, 452), (118, 470), (206, 306), (128, 590), (214, 584), (110, 404), (60, 300), (128, 440)):
        for _ in range(int(r.integers(2, 5))): peb(cx + r.uniform(-11, 11), cy + r.uniform(-7, 7), int(r.integers(3, 6)), r.choice(['rock', 'stone']))
    for x, y in ((132, 506), (96, 424), (288, 316), (130, 336)):
        for dx, h in ((-3, 5), (-1, 7), (1, 6), (3, 4)): pen(g, [(x + dx * .6, y), (x + dx * 1.5, y - h)], '7c9c4c' if dx < 1 else '4c7c48')
    return g
def leftrocks():
    """The room's edge on both sides: heaps in rows, the front row whole, the rows behind duller. x is the middle, y the foot."""
    L = [(0, 96, 70, 62, 31, 2, 'rock2'), (36, 72, 54, 58, 32, 1, 'rock2'), (0, 144, 70, 64, 33, 2, 'rock'), (12, 240, 52, 56, 34, 1, 'rock'), (12, 312, 52, 60, 35, 2, 'rock'), (12, 384, 46, 42, 36, 1, 'rock'), (12, 456, 54, 58, 41, 2, 'rock'), (-12, 504, 54, 48, 42, 1, 'rock'), (0, 600, 70, 62, 43, 2, 'rock'), (60, 624, 54, 48, 44, 1, 'rock'), (12, 648, 54, 58, 45, 2, 'rock'),
         (336, 96, 70, 66, 51, 2, 'rock2'), (300, 72, 54, 58, 52, 1, 'rock2'), (324, 144, 54, 58, 53, 2, 'rock'), (324, 192, 50, 44, 54, 1, 'rock'), (324, 312, 48, 50, 55, 2, 'rock'), (324, 408, 44, 52, 56, 1, 'rock'), (324, 480, 52, 58, 57, 2, 'rock'), (324, 528, 48, 48, 58, 1, 'rock'), (324, 576, 54, 60, 59, 2, 'rock'), (276, 648, 54, 44, 60, 1, 'rock'), (324, 648, 54, 60, 61, 2, 'rock'),
         (84, 48, 54, 50, 62, 1, 'far'), (252, 48, 54, 52, 63, 1, 'far'), (24, 48, 66, 56, 64, 2, 'far'), (312, 48, 66, 56, 65, 2, 'far'), (204, 24, 54, 40, 66, 1, 'far')]
    return L
def field(x0, x1, ys, seed, gap=None):
    """Tall grass over whole squares, in rows; whoever stands in one row is hidden to the waist by the row in front."""
    r = np.random.default_rng(seed); out = []
    for j, y in enumerate(ys):
        x = x0 + 11 + (j % 2) * 11
        while x < x1 - 4:
            if not (gap and gap[0] < x < gap[1] and y > gap[2]): out.append((x + r.uniform(-2, 2), y, int(r.choice([0, 0, 0, 1])), int(r.integers(1, 7))))
            x += 21
    return out
def build(t=0.):
    """Everything in its place at time t (seconds)."""
    g = tidbits(ground()); R = Room(W, H, g); C = CACHE
    def one(key, make): 
        if key not in C: C[key] = make()
        return C[key]
    for x, y, w, h, s, more, k in leftrocks(): R.add(one(('rock', s), lambda: heap(w, h, s, k, more, foot=(max(1, round(w / SQ)), 1))), x, y, kind='edge')
    for q in (('gate', gate, CX, 144, 'gate'), ('tl', lambda: terrace(4, 1), 60, 264, 'terrace'), ('tr', lambda: terrace(4, 8), 276, 264, 'terrace'), ('st', lambda: stairs(wall=24), CX, 288, 'stairs'), ('st1', statue, 60, 288, 'statue'), ('st2', lambda: statue(17), 276, 288, 'statue'), ('col', column, 48, 168, 'column'), ('dr', drum, 108, 216, 'drum'), ('well', well, 252, 384, 'well'), ('down', down, 72, 408, 'ruin'),
              ('cac', saguaro, 264, 600, 'cactus'), ('bar', barrel, 120, 432, 'cactus'), ('pear', pear, 96, 600, 'cactus'), ('sk', skull, 240, 624, 'skull'), ('pt', pot, 120, 384, 'pot')): R.add(one(q[0], q[1]), q[2], q[3], kind=q[4])
    for q, (x, y, tall, lean, sd, sz) in enumerate(((288, 432, 84, 20, 1, .92), (312, 240, 104, -10, 5, .85), (48, 600, 70, -14, 9, .85))): k = int(round(np.sin(t * 2 * np.pi / SWAY - q * .9) * 2)); R.add(one(('p', q, k), lambda: palm(tall, lean, sd, sway=k * .9, size=sz)), x, y, kind='palm')
    for i, (x, y, w, h) in enumerate(((60, 120, 44, 30), (276, 120, 46, 32), (108, 72, 38, 28), (228, 72, 40, 28), (60, 24, 40, 28))): R.add(one(('b', i), lambda: bush(w, h, i + 1)), x, y, kind='edge')
    for i, (x, y, kd, sd) in enumerate(GRASS):
        u = np.sin(t * 2 * np.pi / SWAY - x * .02 - y * .01); push = None
        cx = crabx(t); d = np.hypot((x - cx) / 17, (y - CRABY) / 13); sh = int(round(u * 1.6)); w = 0
        if d < 1: w = int(round((1 - d) * 3 * np.sin(t * 2 * np.pi * 2.5 + i))) ; sh += w * 2
        key = ('g', kd, sd, sh); R.add(one(key, lambda: grass(kd, sd, sway=float(sh) * 1.5)), x, y, feet=False, kind='grass')
    return R
CACHE = {}
FIELDS = ((12, 108, 504, 576), (204, 300, 432, 552))                           # whole squares: left, right, back, front
GRASS = field(16, 108, range(519, 576, 16), 3) + field(208, 304, range(455, 552, 16), 4, (LANE - 15, LANE + 15, 490))
CRABY = 487
def crabx(t): return LANE + 2 + 20 * np.sin(t * 2 * np.pi / PERIOD)
def peek(t): """How far its lid is up out of the grass: it looks once as she goes by."""; u = (t % PERIOD) / PERIOD; return 20 * np.clip(np.sin((u - .24) / .18 * np.pi) * 1.6, 0, 1) if .24 < u < .42 else 0.
PERIOD = 7.04; SWAY = PERIOD / 2
def person(o, ax, ay): p = Piece.__new__(Piece); p.o, p.ax, p.ay, p.shade, p.foot = o, ax, ay, .5, (1, 1); return p
def dressed(o, neck):
    """The merchant: his own head, and a robe, a shawl, a sash and two hands drawn dot by dot in the map's tones. neck: the row where the drawing takes over."""
    m = o[..., 3] > 0; ys = np.where(m.any(1))[0]; foot = ys.max() + 1; a = Art(o.shape[1], o.shape[0]); c = 32; P = lambda *p: a.poly(*[(c + x, foot - y) for x, y in p]); H_ = foot - neck
    tn = lambda n: np.interp(lit(n), [-.35, 0, .3, .55, .8, 1.], [1.1, 1.8, 2.6, 3.4, 4.2, 4.9])
    for x in (-6, 2): a.part(P((x - 1, 0), (x + 5, 0), (x + 5, 3), (x + 3, 5), (x, 5), (x - 1, 3)), 'wood', v=np.where(a.Y < foot - 3, 3., 1.8))
    robe = P((-7, H_ - 2), (7, H_ - 2), (9, 12), (11, 4), (7, 2), (0, 3), (-7, 2), (-11, 4), (-9, 12)); a.part(robe, 'cream', v=tn(a.tube(c, 12, -.1)))
    for p in (((-4, 13), (-6, 4)), ((1, 13), (1, 5)), ((5, 13), (7, 5))): q = a.pen([(c + x, foot - y) for x, y in p]) & robe; a.v[q] = 1.9; a.light(np.roll(q, 1, 1) & robe & ~q, .6)
    a.part(P((-11, 6), (0, 5), (11, 6), (11, 4), (0, 3), (-11, 4)) & robe, 'teal', v=np.interp(a.X, [c - 11, c + 11], [4.2, 2.]), line=False)
    a.part(P((-8, 17), (8, 17), (8, 13), (-8, 13)), 'teal', v=np.interp(a.X, [c - 8, c - 2, c + 8], [3.4, 3.9, 2.])); a.part(a.box(c - 2, foot - 17, c + 2, foot - 13), 'gold', v=np.where(a.X < c, 4.6, 3.2)); a.part(P((3, 14), (6, 14), (7, 7), (4, 7)), 'teal', v=2.9)
    for s_ in (-1, 1): arm = P((s_ * 6, H_ - 1), (s_ * 11, H_ - 5), (s_ * 13, 16), (s_ * 8, 13), (s_ * 7, 17)); a.part(arm, 'cream', v=tn(a.tube(c + s_ * 9, 6))); a.part(P((s_ * 8, 16), (s_ * 13, 18), (s_ * 13, 16), (s_ * 8, 13)), 'teal', v=3.6 - (s_ > 0) * .8, line=False)
    a.part(P((-10, H_ - 5), (-6, H_ + 1), (6, H_ + 1), (10, H_ - 5), (4, H_ - 9), (-1, H_ - 10), (-6, H_ - 8)), 'clay', v=np.interp(a.X, [c - 9, c - 3, c + 4, c + 9], [3.7, 4.2, 3., 1.8]) + np.where((a.X - c + (a.Y - foot) * 2) % 9 == 0, -1.1, 0))
    skin = [rgb(q) for q in ('5a2a1c', 'e09a68', 'fccc98')]; b = Piece.__new__(Piece); out = a.finish()
    for x, y in ((-13, 16), (9, 16)): X, Y = c + x, foot - y; out[Y:Y + 5, X:X + 4] = out[Y + 1:Y + 4, X - 1:X + 5] = (*skin[0], 255); out[Y + 1:Y + 4, X:X + 4] = (*skin[2], 255); out[Y + 3, X:X + 4] = (*skin[1], 255)
    x, y = c - 12, foot - 22; J = Art(10, 11); J.part(J.oval(5, 6.5, 4, 4), 'red', n=J.ball(5, 6.5, 4.6, 4.6)); J.part(J.box(3, 1, 7, 4), 'gold', v=np.where(J.X < 5, 4.4, 3.)); J = J.finish(); paste4(out, J, x - 3, y - 4)
    k = o.copy(); k[neck:] = 0; k[neck - 4:, :22] = 0
    for y, x0, x1 in ((40, 26, 37), (41, 27, 37), (42, 28, 36)): k[y, x0:x1] = (*skin[2], 255)
    k[43, 29:35] = (*skin[1], 255); k[44, 29:35] = 0; k[41, 29] = k[41, 32] = (*rgb('a85038'), 255); k[42, 30:32] = (*rgb('a85038'), 255)
    q = k[..., 3] > 0; out[q] = k[q]; return out
def paste4(o, a, x, y): h, w = a.shape[:2]; q = o[y:y + h, x:x + w]; m = a[..., 3] > 0; q[m] = a[m]
def folk():
    """The heroine's steps, the merchant, the creatures."""
    if 'walk' in CACHE: return CACHE
    F = minifig.FOOT if hasattr(minifig, 'FOOT') else 84; w = minifig.away('her'); CACHE['walk'] = [person(q, minifig.MID, F) for q in w]
    M = minifig; M.WHO['sandm'] = ('103', (930, 435, 1530, 1318), 452, 640, 1236, 1255, [(815, 10.5), (1200, 28), (1310, 34)], 15.5, 4); M.FACE['sandm'] = ('warm', 26, 37, 44, 36, 28, 34, '4a2414 9a5828', '2a1814', 34); m = dressed(M.make('sandm'), NECK); ys = np.where((m[..., 3] > 0).any(1))[0]; CACHE['merchant'] = person(m, M.MID, ys.max() + 1)
    for i in (0, 1, 2, 3, 4, 5, 'stand', 'blink'): a = golem(None if isinstance(i, str) else i, 2 if i == 'blink' else 0); b = Piece.__new__(Piece); b.o, b.ax, b.ay, b.shade, b.foot, b.name = a.o[:, ::-1], a.w - a.ax, a.ay, a.shade, a.foot, a.name; CACHE[('gl', i)] = a; CACHE[('gr', i)] = b
    import json; G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../assets/img/game/'); d = json.load(open(G + 'n-foes.json'))['map/teapot-crab']; im = Image.open(G + d['s'] + '.png').convert('RGBA'); CACHE['crab'] = [person(np.array(im.crop((q[0], q[1], q[0] + q[2], q[1] + q[3]))), d['ax'] - q[4], d['ay'] - q[5]) for q in d['q'][:8]]
    return CACHE
def eyes(on=True):
    """What shows of somebody low in the grass: a dark hollow between the blades, two eyes, the knob of a lid."""
    o = np.zeros((30, 34, 4), np.uint8); Y, X = np.mgrid[:30, :34]; q = (((X - 16.5) / 12.) ** 2 + ((Y - 18) / 9.) ** 2 < 1) & (Y > 11); o[q] = (*rgb('2e2a1c'), 255); x, y = 17, 16
    def dot(y0, y1, x0, x1, c): o[y0:y1, x0:x1] = (*rgb(c), 255)
    for dx in (-7, 3):
        if on: dot(y - 2, y + 2, x + dx, x + dx + 4, 'fcd838'); dot(y - 2, y - 1, x + dx, x + dx + 3, 'fff8c8'); dot(y - 1, y + 2, x + dx + 2, x + dx + 3, '3c1c18')
        else: dot(y, y + 1, x + dx, x + dx + 4, 'c89020')
    for yy, w, c in ((-12, 2, 'fcba84'), (-11, 4, 'ec8058'), (-10, 4, 'c85040'), (-9, 2, '9c2f38'), (-8, 8, 'ec8058'), (-7, 12, 'c85040'), (-6, 16, '9c2f38'), (-5, 18, '681c30')): dot(y + yy, y + yy + 1, x - w // 2 - 1, x + w // 2 + 1, '32121e'); dot(y + yy, y + yy + 1, x - w // 2, x + w // 2, c)
    return person(o, 17, 0)
N = 176; MS = 40; HELD = 7                                              # pictures in the loop, how long each stays, how many of them one of the golem's steps lasts
ON = [0, 4, 12, 16, 20, 28, 32, 36, 44, 48]                             # how far it has come after each step: just what the foot on the ground gives, so nothing slides
def golemat(f):
    """Its round: over to one side, a rest, and back."""
    h = N // 2; u = f % h; d = 1 if f % N < h else -1; j = u // HELD; go = ON[min(j, 9)]; return 60 + go if d > 0 else 108 - go, d, (j % 6 if j < 9 else 'blink' if 74 <= u < 78 else 'stand'), u - j * HELD
def dust(k):
    """What a heavy foot throws up: three small clouds that thin out."""
    o = np.zeros((10, 44, 4), np.uint8); Y, X = np.mgrid[:10, :44]
    for x, y, r in ((6 - k, 7, 3.6 - k * .7), (12 - k, 5 - k, 2.8 - k * .7), (37 + k, 7, 3.4 - k * .7), (31 + k, 5 - k, 2.4 - k * .6)):
        if r > .8: q = (X - x) ** 2 + (Y - y) ** 2 < r * r; o[q] = (*SAND[1].astype(int), 255); q = (X - x + .8) ** 2 + (Y - y + .9) ** 2 < (r - .7) ** 2; o[q] = (*SAND[5].astype(int), 255)
    return person(o, 22, 9)
def frame(f, hero=None):
    """Picture f of the loop: she comes in at the bottom and goes out at the top, 4 dots a picture, a step of her walk each time."""
    t = f * MS / 1000.; C = folk(); R = build(t); hy = hero if hero is not None else 704 - 4 * f; ex = []; up = 200 < hy <= 288
    ex.append(dict(p=C['walk'][f % 8], x=heroX(hy), y=hy, z=288.5 if up else hy, feet=not up, last=1, kind='her'))
    if up: o = np.zeros((5, 24, 4), np.uint8); Y, X = np.mgrid[:5, :24]; o[((X - 11.5) / 11.5) ** 2 + ((Y - 2) / 2.4) ** 2 <= 1] = (*rgb('8a5c44'), 255); ex.append(dict(p=person(o, 12, 3), x=heroX(hy), y=hy, z=288.4, feet=False, kind='crab'))
    ex.append(dict(p=C['merchant'], x=214, y=402, feet=True, last=1, kind='merchant'))
    gx, d, i, k = golemat(f); ex.append(dict(p=C[('gr' if d > 0 else 'gl', i)], x=gx, y=GY, feet=True, kind='golem'))
    if i in (0, 3) and k < 4 and f % (N // 2) > HELD: ex.append(dict(p=dust(k), x=gx - d * 2, y=GY + 1, feet=False, kind='crab'))
    cx = int(round(crabx(t))); pk = int(round(peek(t))); q = C['crab'][4 + (f // 4) % 4]
    if pk: n = 14 + pk; ex.append(dict(p=person(q.o[:n], q.ax, pk + 33), x=cx, y=CRABY - 1, feet=False, kind='crab'))
    else: q = eyes(f % 60 > 4); q.ay = 53; ex.append(dict(p=q, x=cx, y=CRABY - 2, feet=False, kind='crab'))
    base = R.things; R.things = base + ex; S = R.shades(only=lambda t_: t_.get('kind') not in ('grass', 'crab')); R.things = base; return R.draw(S, ex)
GY = 480; NECK = 45
def heroX(y): return way(y) if y > 288 else track(y)
def heroY(y): return y
X0 = 12                                                                 # the squares start here, so that the path, three wide, runs up the middle
def cells(t, x, y): w, d = t.foot; return [(int((x - w * 12 - X0) // SQ) + i, int(y // SQ) - 1 - j) for i in range(w) for j in range(d)]
def check():
    """The room against the rules of the grid. Prints the map of feet and whatever breaks a rule."""
    R = build(0.); own = {}; bad = []; n = {}; mark = dict(edge='#', gate='G', terrace='T', stairs='=', statue='Q', column='I', drum='d', well='W', ruin='D', palm='P', cactus='c', skull='s', pot='o')
    for t in R.things:
        k = t['kind']; p = t['p']; w, d = p.foot
        if k == 'grass': continue
        if (t['x'] - w * 12 - X0) % SQ or t['y'] % SQ: bad.append((k, t['x'], t['y'], 'not on the squares'))
        f = np.where((p.o[max(0, int(p.ay) - 12):int(p.ay), :, 3] > 0).any(0))[0]; L, Rr = f[0] - p.ax + w * 12, w * 12 - (f[-1] + 1 - p.ax)
        if min(L, Rr) < -4: bad.append((k, t['x'], t['y'], 'foot wider than its squares by', -min(L, Rr)))
        C = cells(p, t['x'], t['y'])
        if k == 'gate': C = [c for c in C if not 5 <= c[0] <= 7]
        for c in C:
            if c in own and k != 'stairs' and own[c] != 'stairs': bad.append((k, 'and', own[c], 'share', c))
            own[c] = k
    for x0, x1, y0, y1 in FIELDS:
        for i in range((x0 - X0) // SQ, (x1 - X0) // SQ):
            for j in range(y0 // SQ, y1 // SQ):
                if (i, j) in own: bad.append(('grass on', own[i, j], (i, j)))
                own[i, j] = 'grass'
    near = lambda q, r: [c for c in own if own[c] not in ('grass',) + q[1:] and any(max(abs(c[0] - a), abs(c[1] - b)) <= r for a, b in own if own[a, b] == q[0])]
    if near(('well', 'well'), 1): bad.append(('round the well', near(('well', 'well'), 1)))
    pl = [c for c in own if own[c] == 'palm']; bad += [('palms too close', a, b) for a in pl for b in pl if a < b and max(abs(a[0] - b[0]), abs(a[1] - b[1])) < 2]
    for i in (5, 6, 7):
        for j in range(0, 27):
            if own.get((i, j), 'stairs') not in ('stairs',) and j > 3: bad.append(('on the way up', own[i, j], (i, j)))
    for i in range(int((60 - 24 - X0) // SQ), int((108 + 24 - X0) // SQ)):
        if (i, 19) in own: bad.append(("on the golem's round", own[i, 19], (i, 19)))
    mark['grass'] = '"'; print('\n'.join('%2d ' % j + ''.join(mark.get(own.get((i, j)), ':' if 5 <= i <= 7 else '.') for i in range(-1, 14)) for j in range(27))); print('breaks:', bad or 'none'); return bad
def view(o): return o[VY:VY + VH, VX:VX + VW]
def big(o, k): return Image.fromarray(np.repeat(np.repeat(o, k, 0), k, 1))
def beside(a, b, gap=12):
    h = max(a.shape[0], b.shape[0]); o = np.zeros((h, a.shape[1] + b.shape[1] + gap, 3), np.uint8) + np.uint8(255); o[:a.shape[0], :a.shape[1]] = a; o[:b.shape[0], a.shape[1] + gap:] = b; return o
def sheet():
    """The pieces on plain ground, every one on the squares it stands on."""
    rows = [[gate(), stairs(wall=24), statue(), statue(17)], [terrace(4, 1), terrace(2, 4, right=True), lowsteps(), column(False), column(), drum()], [down(), well(), stall(), pot(), pot(1), pot(2, 'teal'), skull(), ribs()], [palm(104, -10, 5, size=.85), palm(84, 20, 1, size=.92), palm(70, -14, 9, size=.85), saguaro(), barrel(), pear()],
            [heap(70, 64, 33, 'rock', 2), heap(54, 58, 41, 'rock', 2), heap(54, 44, 60, 'rock', 1), heap(46, 42, 36, 'rock', 1), heap(28, 26, 71, 'rock', 0), heap(54, 58, 32, 'rock2', 1), heap(66, 56, 64, 'far', 2)], [grass(0, 1), grass(1, 2), grass(2, 2), bush(44, 30, 1), golem(), golem(2)]]
    WW = 28 * SQ; plan = []; y = 0
    for r in rows:
        y += (max(int(p.ay) for p in r) // SQ + 2) * SQ; x = SQ
        for p in r: n = int(np.ceil(max(p.foot[0] * SQ, 2 * (p.foot[0] * 12 + max(0, p.ax - p.foot[0] * 12 - 8, p.w - p.ax - p.foot[0] * 12 - 8))) / SQ)); n += (n - p.foot[0]) % 2; plan.append((p, x + n * 12, y)); x += (n + 1) * SQ
        assert x <= WW + SQ, x
    HH = y + SQ; g = np.zeros((HH, WW, 3), np.uint8) + SAND[3].astype(np.uint8); ln = (SAND[3] * .55 + SAND[2] * .45).astype(int); g[::SQ] = ln; g[:, ::SQ] = ln
    for p, x, y in plan: w, d = p.foot; q = g[y - d * SQ:y + 1, int(x - w * 12):int(x + w * 12) + 1]; q[:] = rgb('d99a62'); q[::SQ] = rgb('9c5a3c'); q[:, ::SQ] = rgb('9c5a3c')
    R = Room(WW, HH, g); [R.add(p, x, y, feet=not p.hides) for p, x, y in plan]; return R.draw(R.shades())
if __name__ == '__main__':
    D = sys.argv[1]; what = sys.argv[2] if len(sys.argv) > 2 else 'still'
    if what == 'check': check()
    if what == 'still': o = view(frame(40)); big(o, 3).save(os.path.join(D, 'new-style-82-desert.png')); np.save('/tmp/still.npy', o); print('ok', o.shape)
    if what == 'frames':
        for f in range(int(sys.argv[3]), int(sys.argv[4])): Image.fromarray(view(frame(f))).save(os.path.join(D, 'f%03d.png' % f))
    if what == 'gif':
        F = [Image.open(os.path.join(sys.argv[3], 'f%03d.png' % f)) for f in range(N)]; w, h = F[0].size; s = Image.new('RGB', (w * 6, h)); [s.paste(F[i * 29], (w * i, 0)) for i in range(6)]; P = s.quantize(255, dither=0)
        Q = [q.quantize(palette=P, dither=0).resize((w * 2, h * 2), 0) for q in F]; Q[0].save(os.path.join(D, 'new-style-82-desert-walk.gif'), save_all=True, append_images=Q[1:], duration=MS, loop=0, optimize=False, disposal=1); print(os.path.getsize(os.path.join(D, 'new-style-82-desert-walk.gif')) / 1e6, 'MB')
    if what == 'pieces': o = sheet(); big(o, 3).save(os.path.join(D, 'new-style-83-desert-pieces.png')); print(o.shape)

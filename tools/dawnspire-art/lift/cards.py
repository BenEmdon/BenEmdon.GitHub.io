"""The owner's card pictures (54 to 64) as dots: one window of W by H for every card, the thing itself always inside the middle 48.
   Each comes out on its own picture's grid (or two of them to a dot), and the ground behind it carries on to both sides."""
import numpy as np
from lift import sheet, lab, beat, few
W, H, CORE = 100, 48, 48
# The left edges and the top and bottom of the pictures on each sheet, in half pixels of the sheet, and its own size of dot.
SHEET = {
  '54': ([22, 212, 401, 591, 782, 974], 150, 34, 354, 11.31), '55': ([24, 215, 405, 595, 787, 978], 146, 106, 328, 9.545),
  '56': ([36, 223, 408, 594, 780, 966], 142, 62, 336, 5.715), '57': ([22, 214, 404, 594, 785, 974], 150, 68, 344, 12.52),
  '58': ([22, 212, 403, 594, 786, 978], 144, 46, 370, 9.1), '59': ([24, 214, 404, 594, 785, 974], 146, 88, 358, 8.26),
  '60': ([25, 215, 405, 596, 787, 978], 146, 100, 342, 11.4), '61': ([36, 224, 410, 598, 786, 974], 142, 64, 320, 12.7),
  '62': ([28, 218, 407, 597, 786, 976], 142, 52, 362, 9.0), '63': ([36, 224, 412, 600, 784, 974], 140, 62, 330, 8.0),
  '64': ([18, 208, 400, 590, 780, 970], 160, 60, 332, 8.0)}
def phase(a, s, ax):
    a = a.astype(float); g = np.abs(np.diff(a, axis=ax)).sum(2); p = np.where(g > 50, np.minimum(g, 200), 0).sum(1 - ax); p = p - p.mean(); x = np.arange(len(p)) + 1
    ps = np.arange(s * .985, s * 1.015, .004); z = np.array([(p * np.exp(-2j * np.pi * x / q)).sum() for q in ps]); i = int(np.abs(z).argmax())
    return ps[i], (np.angle(z[i]) * -ps[i] / (2 * np.pi)) % ps[i]
def dotted(n, box, s, times=1, k=30):
    """Every square takes the colour most of its middle has."""
    x0, y0, x1, y1 = box; a = sheet(n)[y0:y1, x0:x1]; (sx, ox), (sy, oy) = phase(a, s, 1), phase(a, s, 0); sx *= times; sy *= times
    w = int((x1 - x0 - ox) / sx); h = int((y1 - y0 - oy) / sy); N = 7
    u = .5 + (np.arange(N) - (N - 1) / 2) / N * .72
    gx = (ox + (np.arange(w)[:, None] + u) * sx).ravel().astype(int); gy = (oy + (np.arange(h)[:, None] + u) * sy).ravel().astype(int)
    P = a[np.ix_(gy, gx)]; cols, near = few(P.reshape(-1, 3), k); near = near.reshape(h, N, w, N).transpose(0, 2, 1, 3).reshape(h, w, -1)
    out = np.zeros((h, w, 3), np.uint8)
    for y in range(h):
        for x in range(w): v, c = np.unique(near[y, x], return_counts=True); out[y, x] = cols[v[c.argmax()]]
    return out
def whole(n, i, times=1, pad=0):
    xs, w, t, b, s = SHEET[n]; return dotted(n, (2 * xs[i] + pad, 2 * t, 2 * (xs[i] + w) - pad, 2 * b), s, times)

def twice(a):
    """A picture drawn in dots twice ours: the same picture, with its stairs cut finer."""
    a = a.astype(int); h, w = a.shape[:2]; o = np.repeat(np.repeat(a, 2, 0), 2, 1); p = np.pad(a, ((1, 1), (1, 1), (0, 0)), mode='edge'); same = lambda u, v: (np.abs(u - v).sum(-1) < 40)
    U, D, L, R = p[:-2, 1:-1], p[2:, 1:-1], p[1:-1, :-2], p[1:-1, 2:]
    for (dy, dx, A, B, C, E) in ((0, 0, U, L, D, R), (0, 1, U, R, D, L), (1, 0, D, L, U, R), (1, 1, D, R, U, L)):
        m = same(A, B) & ~same(A, E) & ~same(B, C); o[dy::2, dx::2][m] = A[m]
    return o.astype(np.uint8)
BAY = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 + 1 / 32
def lum(a): return np.asarray(a, float) @ [.3, .55, .15]
def ground_of(a, thr, sky=False):
    """The plain ground behind a thing, row by row, as one of at most four colours and how far it is to the next."""
    h, w = a.shape[:2]; L = lum(a); q = np.concatenate([a[:, :7], a[:, -7:]], 1); l = np.concatenate([L[:, :7], L[:, -7:]], 1); m = (q[..., 2].astype(int) > q[..., 0].astype(int) + 8) & (l > thr) if sky else l < thr
    mid = np.median(q[m], 0) if m.any() else np.median(q.reshape(-1, 3), 0); m &= np.sqrt(((lab(q) - lab(mid)) ** 2).sum(-1)) < (22 if sky else 11); c = np.zeros((h, 3))
    for y in range(h):
        z = [q[max(0, y - r):y + r + 1][m[max(0, y - r):y + r + 1]] for r in (7, 12, 20, h)]; z = next((v for v in z if len(v) > 10), mid[None]); c[y] = z.mean(0)
    return c
def widen(a, top=0, flat=None, floor=99, cut=1, left=0, sides=None, fade=23, sky=False, arm=None):
    """Out to W by H. The ground goes on past both edges, darker the further it goes, in dots. flat: anything darker than this is plain ground, and that's
       what goes on, down to the row `floor`; below it, or with no `flat`, the scene does: `sides` says how many dots of each edge to go on with."""
    a = a[:, cut:a.shape[1] - cut] if cut else a; h, w = a.shape[:2]; o = np.zeros((H, W, 3), np.uint8); x0 = (W - w) // 2 + left; sides = sides or (w, w)
    q = a.reshape(-1, 3); dark = q[lum(q) <= np.percentile(lum(q), 12)].mean(0) * .8; G = ground_of(a, flat, sky) if flat is not None else None
    if G is not None: lo, hi = G[lum(G).argmin()], G[lum(G).argmax()]; steps = 1 if np.abs(hi - lo).sum() < 24 else 2 if np.abs(hi - lo).sum() < 90 else 3
    for y in range(H):
        v = y + top; vv = min(max(v, 0), h - 1)
        for x in range(W):
            u = x - x0; off = u < 0 or u >= w or not 0 <= v < h
            if off and G is not None and v < floor:
                if arm and u < 0 and lum(a[vv, 0]) > arm and lum(a[vv, 2]) > arm: c = a[vv, 0]
                else: t = np.clip((lum(G[vv]) - lum(lo)) / (lum(hi) - lum(lo) + 1e-6), 0, 1) * steps; t = np.floor(t) + (t % 1 > (.36 if (x + y) % 2 else .64)); c = lo + (hi - lo) * t / steps
            else:
                n, uu, v2 = sides[u >= w], u, v
                if u < 0 or u >= w:
                    k = -u - 1 if u < 0 else u - w; k %= 2 * abs(n); k = 2 * abs(n) - 1 - k if k >= abs(n) else k; uu = k if (u < 0) == (n > 0) else w - 1 - k
                while v2 < 0 or v2 >= h: v2 = -v2 - 1 if v2 < 0 else 2 * h - 1 - v2
                c = a[v2, uu]
            far = max(0, abs(x - W / 2 + .5) - 27)
            o[y, x] = dark if fade and far / fade - .12 > BAY[y % 4, x % 4] else c
    return o
# card: (sheet, which, how many of its dots to one of ours, first row, more)
HIS = {
  'icicle': ('54', 0, 1, 3, dict(flat=70)), 'snowball': ('54', 1, 1, 4, dict(flat=70)), 'rink': ('54', 2, 1, 5, dict(flat=70)), 'snap': ('54', 3, 1, 4, dict(flat=70)), 'freeze': ('54', 4, 1, 7, dict(flat=70)), 'blizzard': ('54', 5, 1, 8, dict(sides=(5, 5))),
  'spark': ('55', 0, 1, -1, dict(flat=60)), 'static': ('55', 1, 1, -1, dict(flat=60)), 'forked': ('55', 2, 1, 0, dict(flat=90, floor=28, sides=(5, 9))), 'clap': ('55', 3, 1, 0, dict(flat=60)), 'vane': ('55', 4, 1, 0, dict(flat=80, floor=33, sides=(3, 6))), 'jar': ('55', 5, 1, 0, dict(flat=70)),
  'whip': ('56', 0, 2, 0, dict(flat=150, sky=True, floor=37, sides=(-7, 7))), 'bramble': ('56', 1, 1, 40), 'herbs': ('56', 2, 2, 0, dict(flat=150, sky=True, floor=36, sides=(5, 5))), 'overgrow': ('56', 3, 1.45, 8, dict(sides=(9, 9))), 'acorn': ('56', 4, 2, 0, dict(flat=150, sky=True, floor=38, sides=(2, 2))), 'greatoak': ('56', 5, 2, 0),
  'glint': ('57', 0, 1, -2, dict(flat=60)), 'sunbeam': ('57', 1, 1, -2, dict(sides=(5, -5))), 'nightlight': ('57', 2, 1, -2, dict(sides=(10, -10))), 'dazzle': ('57', 3, 1, -2, dict(flat=60)), 'beacon': ('57', 4, 1, -2, dict(flat=50, floor=28, sides=(3, 4))), 'dawn': ('57', 5, 1, -2, dict(sides=(6, 6))),
  'pinch': ('58', 0, 1, 20, dict(flat=30)), 'whisper': ('58', 1, 1, 14, dict(flat=40, left=-6, arm=60)), 'creep': ('58', 2, 1, 21, dict(sides=(8, 6))), 'bargain': ('58', 3, 1, 16, dict(flat=30)), 'nightfall': ('58', 4, 1, 20, dict(sides=(8, 8))), 'urn': ('58', 5, 1, 5, dict(flat=30)),
  'gravel': ('59', 0, 1, 12, dict(flat=60, sky=True, left=-5, arm=1)), 'cobble': ('59', 1, 1, 11, dict(flat=60, sky=True)), 'rockfall': ('59', 2, 1, 8, dict(sides=(5, 9))), 'rampart': ('59', 3, 1, 14, dict(sides=(10, 10))), 'cairn': ('59', 4, 1, 14, dict(sides=(6, 6))), 'boulder': ('59', 5, 1, 8, dict(sides=(4, -9))),
  'sword': ('60', 0, 1, -3, dict(flat=60)), 'buckler': ('60', 1, 1, -3, dict(flat=44)), 'plate': ('60', 2, 1, -3, dict(flat=44)), 'whetstone': ('60', 3, 1, -3, dict(flat=44)), 'flurry': ('60', 4, 1, -3, dict(flat=44)), 'armour': ('60', 5, 1, -3, dict(flat=44)),
  'cat': ('63', 0, 0, 14, dict(flat=40, floor=48, sides=(4, 4))), 'hedgehog': ('63', 1, 0, 14, dict(flat=40, floor=48, sides=(6, 6))), 'imp': ('63', 2, 0, 8, dict(flat=60, floor=46, sides=(6, 6))), 'flame': ('63', 3, 0, 8, dict(flat=60)), 'snowman': ('63', 4, 0, 16, dict(flat=40, floor=55, sides=(3, 3))), 'cloud': ('63', 5, 0, 10, dict(flat=40, floor=48, sides=(8, 8))),
  'squire': ('64', 0, 1, 6, dict(flat=40)), 'bear': ('64', 1, 1, 8, dict(flat=40)), 'gnome': ('64', 2, 1, 10, dict(flat=40)), 'gargoyle': ('64', 3, 1, 8, dict(flat=40)), 'firefly': ('64', 4, 1, 12, dict(flat=40, floor=50, sides=(6, 6))), 'bat': ('64', 5, 1, 14, dict(flat=40))}
_w = {}
def his(k):
    n, i, times, top, *more = HIS[k]; z = (n, i, times)
    if z not in _w:
        if times: _w[z] = whole(n, i, times)
        else: xs, w, t, b, s = SHEET[n]; _w[z] = twice(dotted(n, (2 * xs[i], 2 * t, 2 * (xs[i] + w), 2 * b), 16.0))
    return (OWN[k] if k in OWN else lambda: widen(_w[z], top, **(more[0] if more else {})))()
def wide(n, box, s, times): return dotted(n, tuple(2 * v for v in box), s, times)
def whip():
    a = wide('56', (2, 62, 196, 336), 5.715, 2); r, g, b = [a[..., i].astype(int) for i in range(3)]; o = widen(whole('56', 2, 2), 0, flat=150, sky=True, floor=36, sides=(5, 5), cut=1, fade=0)
    clean = widen(whole('56', 2, 2)[:, :6], 0, flat=150, sky=True, floor=36, sides=(3, 3), cut=1, fade=0); on = (g > r + 14) & (g > b + 14) | (r > 200) & (b < 190) | (lum(a) < 40); on[:, -2:] = False; on[39:, 12:] = False; g_ = (g > r + 14) & (g > b + 14); on[:, 9:15] &= g_[:, 9:15]
    x0 = (W - a.shape[1]) // 2; h = min(H, a.shape[0])
    for y in range(h):
        for x in range(a.shape[1]):
            if on[y, x]: clean[y, x0 + x] = a[y, x]
    return clean
def oak():
    top, low = wide('56', (926, 32, 1142, 328), 5.715, 2), whole('56', 5, 2); o = widen(low, -3, sides=(2, 2), fade=0); sky = widen(whole('56', 4, 2), 0, flat=150, sky=True, floor=99, fade=0); x0 = (W - top.shape[1]) // 2
    for y in range(H):
        for x in range(W):
            u = x - x0
            if y < 30 and not (W - low.shape[1]) // 2 <= x < (W + low.shape[1]) // 2: o[y, x] = sky[y, x]
            if 0 <= u < top.shape[1] and y < top.shape[0]:
                p = top[y, u].astype(int)
                if y < 24 and p[1] > p[0] + 6 and p[1] > p[2] + 10 or y < 26 and 7 < u < top.shape[1] - 7: o[y, x] = p
    return o
OWN = {'whip': whip, 'greatoak': oak}

# ---------- the ground behind the ones he hasn't drawn: his own sorts of place, in a few tones and dots in turn ----------
def hx(s): return np.array([[int(c[i:i + 2], 16) for i in (0, 2, 4)] for c in s.split()], float)
LOOK = {'fire': '17131c 2b1a18 3c141c 64202a', 'ice': '17131c 18203c 26345c 3a5282', 'lightning': '17131c 18203c 1b2433 2a3548', 'growth': '17131c 18261f 263d2c 3a5a38', 'dark': '17131c 201830 38284c 57406e', 'crush': '1b2433 2a3548 3d4b60 566680',
        'pierce': '17131c 241f2b 35323f 4b4a58', 'plain': '17131c 241f2b 35323f 4b4a58', 'bad': '17131c 241f2b 3c141c 5a2c44', 'water': '18261f 1c3434 2c504c 44746a', 'wood': '17131c 2b1a18 452b22 63402c', 'sun': '38284c 5a2c44 86485e d8a0a0', 'royal': '201830 38284c 57406e 7c6290', 'noon': '587aa8 86a6c8 b8cfde cad6dc', 'snow': '26345c 3a5282 587aa8 86a6c8', 'gold': '17131c 2b1a18 5c3418 8a5424', 'field': '566680 7789a0 a0b0c0 cad6dc'}
def level(v, x, y): b = np.floor(v); f = v - b; return int(b + (f > .7 or (f > .3 and (x + y) % 2 == 0)))
def paint(fn, ramp):
    o = np.zeros((H, W, 3)); n = len(ramp) - 1
    for y in range(H):
        for x in range(W): o[y, x] = ramp[min(n, max(0, level(fn(x - W / 2 + .5, y), x, y)))]
    return o
def noise(x, y, k=0): h = (x * 374761393 + y * 668265263 + k * 69069) & 0xffffffff; h = ((h ^ (h >> 13)) * 1274126177) & 0xffffffff; return ((h ^ (h >> 16)) & 0xffff) / 65536
def halo(r, cy=24, rx=27, ry=24): return paint(lambda x, y: 2.5 - np.hypot(x / rx, (y - cy) / ry) * 1.9, r)
def floor(o, y0, ramp, boards=False):
    for y in range(y0, H):
        for x in range(W):
            v = 1.9 - abs(x - W / 2) / 40 - (y - y0) * .05
            if boards and ((y - y0) in (0,) or (y - y0) % 5 == 4 or (x + (y - y0) // 5 * 17) % 26 == 0): v = 0
            o[y, x] = ramp[min(3, max(0, level(v, x, y)))]
    return o
def bricks(ramp, bw=11, bh=6, deep=0):
    o = np.zeros((H, W, 3))
    for y in range(H):
        for x in range(W):
            r = y // bh; u = x + (r % 2) * (bw // 2); c = u // bw; v = 1.2 + noise(c, r, 3) * .9 - max(0, np.hypot((x - W / 2) / 40, (y - 20) / 30) - .4) * 1.6
            if y % bh == bh - 1 or u % bw == bw - 1: v = 0
            elif y % bh == 0 or u % bw == 0: v += .5
            o[y, x] = ramp[min(3, max(0, level(v - deep, x, y)))]
    return o
def stars(o, col='e8ecff', n=14, k=1, below=30):
    c = hx(col)[0]
    for i in range(n): x, y = int(noise(i, 1, k) * W), int(noise(i, 2, k) * below); o[y, x] = c
    return o
def hills(o, ramp, y0=36, amp=5, k=0):
    for x in range(W):
        for q, (yy, c) in enumerate(((y0, 1), (y0 + 5, 0))):
            t = int(yy + np.sin(x * .13 + k + q * 2) * amp + np.sin(x * .31 + k) * 1.5)
            for y in range(max(0, t), H): o[y, x] = ramp[c + (y - t < 2 and (x + y) % 2)]
    return o
def grass(o, y0, ramp, k=0):
    for x in range(W):
        t = y0 - int(noise(x, 5, k) * 4)
        for y in range(t, H): o[y, x] = ramp[min(3, max(0, level(2.4 - (y - y0) * .14 + (noise(x, y // 3, k) - .5) * .9, x, y)))]
    return o
def rays(ramp, cx=W / 2 - .5, cy=24, n=12):
    return paint(lambda x, y: 1.9 - np.hypot(x / 34, (y - cy) / 30) * 1.7 + (.75 if np.sin(np.arctan2(y - cy, x) * n) > .2 else 0), ramp)
def sky(ramp, a=3.2, b=.4): return paint(lambda x, y: b + (a - b) * y / H, ramp)
def rain(o, col, n=26, k=2):
    c = hx(col)[0]
    for i in range(n):
        x, y = int(noise(i, 1, k) * W), int(noise(i, 2, k) * H)
        for j in range(4): X, Y = x - j // 2, y + j; o[Y % H, X % W] = c
    return o
def flakes(o, n=24, k=3):
    for i in range(n): x, y = int(noise(i, 1, k) * W), int(noise(i, 2, k) * H); o[y, x] = (214, 236, 255); 
    return o
def motes(o, col, n=16, k=4):
    c = hx(col)
    for i in range(n): o[int(noise(i, 2, k) * H), int(noise(i, 1, k) * W)] = c[i % len(c)]
    return o
def lk(n): return hx(LOOK[n])
wood = lambda: lk('wood')
PLACE = {
  'fire': lambda: motes(floor(halo(lk('fire')), 41, lk('fire')), 'ff9420 ee5c10'), 'hearth': lambda: floor(bricks(lk('fire')), 41, wood(), True), 'ash': lambda: motes(floor(halo(lk('fire'), 34, 34, 20), 38, hx('120c12 1e141a 2e1e22 442a26')), 'ffcc44 ee5c10', 20),
  'desert': lambda: hills(sky(lk('sun'), 3.4, .6), hx('452b22 8a5424 b57c34'), 40, 3), 'sunrise': lambda: hills(sky(lk('sun'), 3.4, .2), hx('1c1426 34203a 5a3040'), 38, 4),
  'ice': lambda: flakes(floor(halo(lk('ice')), 42, lk('snow'))), 'snow': lambda: flakes(hills(sky(lk('ice'), 2.4, .4), hx('5a80b8 a8c8e8 e8f4ff'), 40, 2), 30), 'frost': lambda: flakes(bricks(lk('ice')), 12),
  'storm': lambda: rain(hills(sky(lk('lightning'), 2.2, .8), hx('0a1018 121c28 1c2a3a'), 40, 3), '4a78a4'), 'spark': lambda: halo(lk('lightning')), 'dusk': lambda: hills(stars(sky(lk('lightning'), 2.8, .3)), hx('0c1420 162434 22384c'), 39, 4),
  'garden': lambda: grass(sky(lk('noon'), 3.2, 1.2), 39, hx('18261f 263d2c 3a5a38 567a48')), 'thicket': lambda: grass(halo(lk('growth')), 41, lk('growth')), 'dark': lambda: floor(halo(lk('dark')), 41, lk('dark')), 'night': lambda: hills(stars(sky(lk('dark'), 2.6, .2), 'ccbcec', 18), hx('0a0614 140c24 20143a'), 39, 4),
  'crush': lambda: floor(halo(lk('crush')), 40, hx('1c1e24 2c2e34 42434a 5c5c60')), 'wall': lambda: floor(bricks(lk('crush'), 12, 7), 41, hx('1c1e24 2c2e34 42434a 5c5c60')), 'field': lambda: grass(sky(lk('field'), 3.2, .5), 40, hx('18261f 263d2c 3a5a38 567a48')), 'dust': lambda: floor(sky(hx('4a4440 6a5e50 8e7c62 b09c78'), 2.8, .8), 40, hx('3a2c22 56402e 7a5c3e 9c7a50')),
  'steel': lambda: floor(halo(lk('pierce')), 42, lk('pierce')), 'armoury': lambda: floor(bricks(lk('pierce')), 41, wood(), True), 'room': lambda: floor(halo(lk('plain')), 40, wood(), True), 'plain': lambda: floor(halo(lk('plain')), 42, lk('plain')), 'kitchen': lambda: floor(bricks(lk('plain'), 9, 9), 39, wood(), True), 'rays': lambda: rays(lk('plain')), 'gold': lambda: rays(lk('gold')), 'royal': lambda: rays(lk('royal')), 'royalroom': lambda: floor(halo(lk('royal')), 42, lk('royal')),
  'lab': lambda: motes(floor(halo(lk('dark')), 40, wood(), True), '8658cc 5c38a0', 10), 'bad': lambda: motes(halo(lk('bad')), '8a2f5a 58243c', 22), 'badroom': lambda: floor(halo(lk('bad')), 41, lk('bad')), 'water': lambda: paint(lambda x, y: 1.2 + (y > 30) * .8 + np.sin(y * .9 + np.sin(x * .3) * 1.2) * .7, lk('water')), 'town': lambda: hills(stars(sky(lk('royal'), 2.4, .3)), hx('120c26 1e1640 2c2258'), 40, 2)}

# card: (place, how big, dots across, dots down). The thing's own drawing is in draw.mjs, under card:<id> or the card's icon.
MINE = {
  'shove': ('wall', .6), 'duck': ('water', .58, 0, 1), 'dagger': ('kitchen', .72), 'match': ('fire', .62), 'torch': ('hearth', .6), 'coals': ('ash', .6), 'flare': ('fire', .58), 'kindling': ('ash', .62), 'stoke': ('hearth', .58, 0, 2), 'brazier': ('hearth', .62), 'forge': ('hearth', .66), 'bonfire': ('night', .62, 0, 1),
  'hedge': ('garden', .62, 0, 6), 'quick': ('storm', .62), 'parry': ('steel', .62), 'heavy': ('wall', .62), 'bash': ('steel', .62), 'window': ('frost', .64), 'whistle': ('garden', .6), 'banner': ('field', .6), 'breath': ('garden', .6), 'second': ('room', .64, 0, 1), 'tiptoe': ('room', .62, 0, 1), 'smoke': ('dark', .6), 'plan': ('rays', .6), 'prism': ('steel', .6), 'encore': ('royal', .62),
  'bucket': ('kitchen', .58, 2), 'rug': ('room', .6, 0, 4), 'cracker': ('fire', .66), 'jaws': ('thicket', .6, 0, 3), 'decoy': ('field', .58), 'vines': ('thicket', .62), 'boots': ('room', .6, 0, 2), 'tinhat': ('plain', .64), 'wings': ('rays', .66), 'helping': ('kitchen', .66, 0, 5), 'collar': ('steel', .66),
  'firewater': ('hearth', .62), 'ink': ('lab', .6, 0, 1), 'fizz': ('kitchen', .6), 'holy': ('town', .62), 'cinders': ('ash', .6), 'smoulder': ('ash', .6), 'bellows': ('hearth', .62), 'flashover': ('fire', .62), 'heatwave': ('desert', .6), 'raindance': ('storm', .58), 'firstsnow': ('snow', .6), 'brace': ('wall', .6), 'oldscore': ('wall', .62),
  'treat': ('kitchen', .64, 0, 3), 'cheer': ('kitchen', .64, 0, 3), 'opendoor': ('wall', .66), 'stampede': ('dust', .62), 'offyoupop': ('town', .62, 0, 3), 'rollcall': ('room', .62), 'patter': ('storm', .6), 'metronome': ('room', .64, 0, 1), 'downpour': ('storm', .6), 'tripwire': ('wall', .6), 'innocent': ('garden', .6), 'mischief': ('dark', .62, 0, 3), 'boo': ('night', .6),
  'nettles': ('garden', .62, 0, 2), 'hug': ('garden', .6, 0, 1), 'comeon': ('thicket', .58), 'hail': ('ice', .6), 'shatter': ('ice', .62), 'rimecoat': ('frost', .56), 'spite': ('dark', .64), 'oldgrudge': ('dark', .6), 'eatwords': ('dark', .64), 'daggers': ('kitchen', .62), 'hone': ('armoury', .6), 'lastword': ('steel', .6), 'rummage': ('room', .6, 0, 1), 'justthething': ('gold', .6), 'lostfound': ('room', .58, 0, 1), 'toolbag': ('armoury', .6),
  'longburn': ('night', .58), 'keep': ('sunrise', .6), 'oldstorm': ('storm', .6), 'deadwinter': ('snow', .58), 'rosequeen': ('garden', .56, 0, 1), 'perfectplan': ('armoury', .66), 'badcompany': ('night', .62, 0, 2), 'oldsword': ('gold', .62), 'moonstick': ('town', .6), 'goldgoose': ('garden', .58), 'breakfast': ('kitchen', .62, 0, 4), 'royalecho': ('royal', .66), 'cheeseroll': ('kitchen', .62, 0, 3),
  'bruise': ('bad', .62), 'coldfeet': ('bad', .6), 'butter': ('badroom', .6), 'loud': ('badroom', .6), 'penny': ('bad', .62), 'page': ('badroom', .62), 'toad': ('badroom', .66, 0, 3), 'heavyheart': ('bad', .64), 'doubt': ('bad', .64), 'jinx': ('badroom', .64)}
def drawn(ids, w=W, h=H, scale=.6):
    """Things from draw.mjs on nothing, as RGBA."""
    import json, os, subprocess, tempfile
    f = tempfile.mktemp('.json'); here = os.path.dirname(os.path.abspath(__file__)); subprocess.run(['node', here + '/draw.mjs', f, str(w), str(h), str(scale), *ids], check=True); J = json.load(open(f)); os.remove(f); out = {}
    for k, v in J.items():
        a = np.zeros((h, w, 4), np.uint8)
        for i, c in enumerate(v):
            if c: a[i // w, i % w] = [*c, 255]
        out[k] = a
    return out
def mine(cards, icons, own):
    """Every card of ours, by scale so the pen only runs a few times."""
    out = {}; by = {}
    for k in cards: by.setdefault(MINE[k][1], []).append(k)
    for s, ks in by.items():
        D = drawn(sorted({f'card:{k}' if f'card:{k}' in own else icons[k] for k in ks}), W, H, s)
        for k in ks: out[k] = lay(D[f'card:{k}' if f'card:{k}' in own else icons[k]], *([MINE[k][0]] + list(MINE[k][2:])))
    return out
OPEN = {'garden', 'field', 'dust', 'desert', 'sunrise'}  # out of doors, by day: the view goes on to the edge
FLOATS = {'water', 'storm', 'spark', 'rays', 'gold', 'royal', 'bad', 'night', 'town'}
def lay(t, place, dx=0, dy=0):
    o = PLACE[place]().copy(); a = np.roll(t, (dy, dx), (0, 1)); on = a[..., 3] > 0; ys, xs = np.where(on)
    if place not in FLOATS and len(ys): # a shadow at its foot, in dots
        foot = min(H - 2, ys.max()); cx = (xs.min() + xs.max()) / 2; rx = (xs.max() - xs.min()) / 2 + 3
        for y in range(foot - 3, min(H, foot + 4)):
            for x in range(W):
                z = ((x - cx) / rx) ** 2 + ((y - foot) / 3.6) ** 2
                if z < 1 and (z < .55 or (x + y) % 2): o[y, x] *= .5
    else: # or thrown on the air behind it
        for y in range(H - 2):
            for x in range(W - 2):
                if on[y, x] and (x + y) % 2: o[y + 2, x + 2] *= .6
    o[on] = a[on][:, :3]
    for y in range(H):
        for x in range(W):
            far = max(0, abs(x - W / 2 + .5) - 27)
            if place not in OPEN and not on[y, x] and far / 22 - .12 > BAY[y % 4, x % 4]: o[y, x] = o[y, x] * .45
    return np.clip(o, 0, 255).astype(np.uint8)
def everybody():
    """All the small ones at once, each in his own dots."""
    o = PLACE['town']().astype(np.uint8); xs, w, t, b, s = SHEET['63']
    for i, x0, foot, r0, r1, c0, c1 in ((3, 4, 41, 6, 27, 1, 16), (4, 53, 42, 12, 32, 1, 17), (2, 40, 45, 6, 28, 1, 16), (0, 18, 46, 13, 32, 0, 17), (1, 33, 47, 17, 30, 1, 17)):
        a = dotted('63', (2 * xs[i], 2 * t, 2 * (xs[i] + w), 2 * b), 16.0)[r0:r1, c0:c1]; on = lum(a) > (34 if i == 1 else 58)
        from scipy import ndimage as nd
        l, n = nd.label(on, np.ones((3, 3))); z = nd.sum(on, l, range(n + 1)); on = l == int(np.argmax(z)); on = nd.binary_fill_holes(on); line = nd.binary_dilation(on) & ~on; h, wd = on.shape
        pad = np.pad(on, 1); pic = np.pad(a, ((1, 1), (1, 1), (0, 0)), mode='edge'); line = nd.binary_dilation(pad) & ~pad
        for y in range(h + 2):
            for x in range(wd + 2):
                Y, X = foot - h - 1 + y, x0 + x - 1
                if 0 <= Y < H and 0 <= X < W and (pad[y, x] or line[y, x]): o[Y, X] = pic[y, x] if pad[y, x] else (18, 12, 32)
    return o
HIS['everybody'] = ('63', 0, 0, 0); OWN['everybody'] = everybody
def few_colours(path, n=255):
    """The whole sheet in one palette, so it's a small file."""
    from PIL import Image; from scipy.cluster.vq import kmeans2
    im = Image.open(path).convert('RGBA'); a = np.array(im); on = a[..., 3] > 0; q, back, c = np.unique(a[on][:, :3], axis=0, return_inverse=True, return_counts=True); L = lab(q)
    if len(q) > n:
        w = np.repeat(np.arange(len(q)), np.clip(c // 40 + 1, 1, 60)); np.random.seed(5); k, _ = kmeans2(L[w], n, iter=25, minit='++', seed=5); near = np.concatenate([((L[i:i + 4000, None] - k[None]) ** 2).sum(-1).argmin(1) for i in range(0, len(L), 4000)])
        cols = np.array([np.average(q[near == i], 0, c[near == i]) if (near == i).any() else (0, 0, 0) for i in range(n)]); back = near[back.ravel()]
    else: cols = q; back = back.ravel()
    o = np.zeros(on.shape, np.uint8); o[on] = back + 1; p = Image.fromarray(o, 'P'); p.putpalette([0, 0, 0] + [int(round(v)) for v in cols.ravel()]); p.save(path, optimize=True, transparency=0)
# ---------- the second pass on his: the thing itself off its ground, onto a place that goes all the way across ----------
def lifted(k, far=13, fill=False, keep=5, shut=0, arm=False, shape=None, x=None, y=None, over=None):
    """The thing in his picture on nothing, in the middle of W by H. far: how different from the ground a dot has to be. x, y: only this much of it. over: rows below this are ground."""
    from scipy import ndimage as nd
    n, i, times, top, *more = HIS[k]; his_raw(k); a = _w[(n, i, times)]; a = a[:, 1:-2] if n == '64' else a; m = more[0] if more else {}; h, w = a.shape[:2]; G = ground_of(a, m.get('flat', 60), m.get('sky', False)); L = lab(a)
    on = np.sqrt(((L - lab(G)[:, None]) ** 2).sum(-1)) > far; edge = L[..., 0] < 13; on |= edge & nd.binary_dilation(on) & (lab(G)[:, None, 0] > 24)
    if x: on[:, :x[0]] = on[:, x[1]:] = False
    if y: on[:y[0]] = on[y[1]:] = False
    if over: on[over:] = False
    if shape: yy, xx = np.mgrid[0:h, 0:w]; on = shape(xx, yy)
    if shut: r = shut; p = np.pad(on, r + 1); d = np.hypot(*np.mgrid[-r:r + 1, -r:r + 1]) <= r + .3; on = nd.binary_fill_holes(nd.binary_closing(p, d))[r + 1:-r - 1, r + 1:-r - 1]; on = nd.binary_dilation(on)
    if fill: on = nd.binary_fill_holes(nd.binary_closing(np.pad(on, 2), np.ones((3, 3))))[2:-2, 2:-2] | on
    l, c = nd.label(on, np.ones((3, 3))); z = nd.sum(on, l, range(c + 1)); on &= ~np.isin(l, [j for j in range(1, c + 1) if z[j] < keep])
    o = np.zeros((H, W, 4), np.uint8); x0 = (W - w) // 2 + m.get('left', 0)
    for yy in range(H):
        v = yy + top
        if 0 <= v < h: o[yy, x0:x0 + w][on[v]] = np.concatenate([a[v][on[v]], np.full((on[v].sum(), 1), 255)], 1)
        if arm and 0 <= v < h and on[v, 0]: o[yy, :x0] = [*a[v, 1], 255]
    return o
def his_raw(k):
    n, i, times, *_ = HIS[k]; z = (n, i, times)
    if z not in _w:
        if times: _w[z] = whole(n, i, times)
        else: xs, w, t, b, s = SHEET[n]; _w[z] = twice(dotted(n, (2 * xs[i], 2 * t, 2 * (xs[i] + w), 2 * b), 16.0))
def on_place(k, place, dx=0, dy=0, **m): return lay(lifted(k, **m), place, dx, dy)
def pines(o, y0, tone, k=0, step=9, tall=16):
    """A row of firs: three skirts each, snow on the side the light's on when there's a third tone."""
    t = hx(tone)
    for i in range(-1, W // step + 2):
        x = int(i * step + noise(i, 1, k) * 5); hgt = int(tall * (.7 + noise(i, 2, k) * .5)); y1 = y0 + int(noise(i, 3, k) * 3)
        for j in range(hgt):
            r = (j % 6) * .55 + j * .22 + .4
            for q in range(-int(r), int(r) + 1):
                X, Y = x + q, y1 - hgt + j
                if 0 <= X < W and 0 <= Y < H: o[Y, X] = t[2] if len(t) > 2 and q < 0 and j % 6 in (0, 1, 2) and (X + Y) % 2 or len(t) > 2 and q == -int(r) and j % 6 < 4 else t[1] if q < r * .3 else t[0]
        for j in range(3):
            if 0 <= x < W and y1 + j < H: o[y1 + j, x] = t[0]
    return o
def blizzard():
    o = sky(hx('18203c 26345c 3a5282 587aa8'), 2.6, .3); pines(o, 38, '18203c 26345c', 7, 7, 14); o = hills(o, hx('86a6c8 b8cfde e4e0d2'), 39, 2, 1); pines(o, 43, '18203c 1b2433 cad6dc', 2, 15, 26)
    for i, (y0, a, l, x0) in enumerate(((7, 2.5, 60, -6), (13, 3, 70, 26), (20, 2.5, 48, 4), (26, 3, 60, 42), (32, 2, 40, 14))): # the wind, in long strokes that thin out
        for q in range(l):
            x = x0 + q; y = int(round(y0 + a * np.sin(q * .13 + i) + q * .05)); thin = q < 8 or q > l - 10
            if 0 <= x < W and 0 <= y < H and not (thin and x % 2):
                o[y, x] = hx('e4e0d2')[0]
                if not thin and (x + i) % 3: o[min(H - 1, y + 1), x] = hx('a0b0c0')[0]
    return flakes(o, 46, 5)
def boulder():
    o = sky(lk('field'), 3, .6); o = hills(o, hx('566680 656674 84868f'), 30, 3, 2)
    for x in range(W): # the slope it's coming down
        t = int(24 + x * .21 + np.sin(x * .4) * .8)
        for y in range(max(0, t), H): o[y, x] = hx('63402c 8f7a5e b59c78 d3bd94')[3 if y == t else 2 if y - t < 2 else min(2, max(0, level(1.9 - (y - t) * .09 + (noise(x // 3, y // 2, 4) - .5) * 1.1, x, y)))]
    his_raw('boulder')
    n, i, times, top, *_ = HIS['boulder']; r = _w[(n, i, times)]; return rock_on(o, r, top)
def rock_on(o, r, top):
    """His boulder, cut round its own edge, with a kick of dust and small stones behind it."""
    h, w = r.shape[:2]; cy, cx, rad = BOULDER; x0 = 32; y0 = -7
    for i in range(26):
        x, y = int(20 + noise(i, 1, 8) * 22), int(26 + noise(i, 2, 8) * 10 - (noise(i, 1, 8)) * 4); s = 1 + (noise(i, 3, 8) > .6)
        o[y:y + s, x:x + s] = hx('d3bd94 b59c78 84868f')[i % 3]
    for y in range(h):
        for x in range(w):
            if np.hypot(y - cy, x - cx) < rad and 0 <= y + y0 < H: o[y + y0, x + x0] = r[y, x]
    for q in range(-14, 15): # its own shadow on the slope
        X = 52 + q; Y = int(24 + X * .21) + 1
        for j in range(3 - abs(q) // 6):
            if (X + Y + j) % 2 or j == 0: o[min(H - 1, Y + j), X] = hx('452b22')[0]
    return o
BOULDER = (28.2, 17.6, 13.2)
def sunbeam():
    o = paint(lambda x, y: .4 + (y < 30) * .5, hx('17131c 18261f 263d2c 3a5a38')); 
    for i in range(13): # trunks, the far ones thin
        x = int(i * 8 + noise(i, 1, 3) * 5); wd = 2 + int(noise(i, 2, 3) * 4); c = hx('1b2433 18261f 17131c')[i % 3]
        o[:40, max(0, x):x + wd] = c
        if wd > 3: o[:40, max(0, x)] = hx('2c504c')[0]
    o = grass(o, 40, hx('17131c 18261f 263d2c 3a5a38'), 2)
    for y in range(H):
        l, r = 58 - y * .42, 70 - y * .28
        for x in range(W):
            e = min(x - l, r - x)
            if e > 0: o[y, x] = hx('8a5424 d4a24c e8c878 fff4b0')[min(3, max(0, level(.6 + e * .7, x, y)))]
            elif e > -5 and (x + y) % 2 and e > -3 - noise(x, y) * 3: o[y, x] = hx('5c3418')[0]
        if y > 40:
            for x in range(26, 66):
                if noise(x, y, 6) > .55 + abs(x - 46) / 40: o[y, x] = hx('ccd4a0 a4ba7a')[(x + y) % 2]
    return motes(o, 'fff4b0 e8c878', 10, 9)
def beacon():
    o = stars(sky(hx('17131c 18203c 26345c 3a5282'), 2.6, .5), 'e4e0d2', 16, 4, 24)
    for y in range(30, H):
        for x in range(W): o[y, x] = hx('17131c 18203c 26345c 3a5282 86a6c8')[4 if noise(x // 4, y, 2) > .93 else min(3, max(0, level(.9 + np.sin(y * 1.1 + np.sin(x * .2) * 1.3) * .8, x, y)))]
    lx, ly = 28, 13
    for x in range(lx + 3, W): # the beam, wider the further it gets
        d = x - lx; half = 1.5 + d * .13
        for y in range(H):
            e = abs(y - ly - d * .06) / half
            if e < 1 and (1 - d / 95) * (1.25 - e) > BAY[y % 4, x % 4] * .9: o[y, x] = hx('fff4b0 e8c878 d4a24c')[0 if e < .3 and d < 34 else 1 if e < .7 else 2]
    for x in range(12, 46): # the rock
        t = int(33 + abs(x - 28) ** 1.6 * .09 + noise(x // 2, 1, 1) * 2)
        for y in range(t, H): o[y, x] = hx('17131c 1b2433 3d4b60')[2 if y == t and x < 30 else 1 if (x + y) % 3 == 0 else 0]
    for y in range(9, 35): # and the tower on it, in stripes
        r = 2.4 + (y - 9) * .085
        for x in range(lx - 5, lx + 6):
            if abs(x - lx + .0) <= r: red = (y - 18) // 5 % 2 == 0 and y > 17; o[y, x] = hx('64202a 8e2f32 b44a40' if red else '656674 a5a6a6 e4e0d2')[2 if x < lx - r * .3 else 1 if x < lx + r * .5 else 0]
    o[16:18, lx - 4:lx + 5] = hx('17131c')[0]; o[10:16, lx - 3:lx + 4] = hx('fff4b0')[0]; o[10:16, lx - 3] = o[10:16, lx + 3] = o[10:16, lx] = hx('63402c')[0]
    for j in range(5): o[5 + j, lx - j:lx + j + 1] = hx('8e2f32')[0]; o[5 + j, lx + j] = hx('64202a')[0]
    return o
def dawn():
    o = sky(hx('26345c 57406e b47080 dc9a74 e8c878'), 4.2, .1); S = (50, 31)
    for y in range(H):
        for x in range(W):
            d = np.hypot(x - S[0], (y - S[1]) * 1.1)
            if d < 9: o[y, x] = hx('fff4b0')[0]
            elif d < 11.5: o[y, x] = hx('ffd048')[0]
            elif d < 22 and (22 - d) / 11 > BAY[y % 4, x % 4]: o[y, x] = hx('e8c878')[0]
    for i, (cx, cy, l) in enumerate(((20, 9, 17), (74, 13, 20), (46, 17, 10), (6, 21, 10), (92, 25, 11))): # long clouds, lit from under
        for x in range(cx - l, cx + l):
            u = 1 - ((x - cx) / l) ** 2; t = int(u * 3 + noise(x // 4, i, 2) * 1.6)
            for j in range(t + 1):
                if 0 <= x < W: o[cy - j + t // 2, x] = hx('f0c09c d8a0a0 86485e')[0 if j == 0 else 1 if j == 1 and x % 3 else 2]
    o = hills(o, hx('201830 38284c 57406e'), 38, 4, 1); return pines(o, 47, '17131c 201830', 5, 11, 12)
def creep():
    o = np.zeros((H, W, 3))
    for y in range(H): # a door, shut, with the light on behind it, and boards on the floor
        for x in range(W):
            if y < 30: o[y, x] = hx('17131c 241f2b 38284c')[0 if x % 13 == 12 else 2 if x % 13 == 0 else 1 if (x * 3 + y // 7) % 5 else 0]
            elif y < 33: o[y, x] = hx('ffd048 fff4b0 ff9a30')[1 if y == 31 else 0 if y == 32 else 2]
            else: v = 2.6 - (y - 33) * .16 - abs(x - 50) / 60; o[y, x] = hx('17131c 2b1a18 5c3418 b57c34')[0 if (y - 33) % 6 == 5 or (x + (y - 33) // 6 * 19) % 33 == 0 else min(3, max(0, level(v, x, y)))]
    o[28:30] = hx('17131c')[0]; o[12:17, 78:83] = hx('8a5424')[0]; o[13:16, 79:82] = hx('d4a24c')[0]
    for i, (x0, lean, l) in enumerate(((36, -.5, 11), (42, -.2, 14), (48, 0, 15), (54, .2, 14), (61, .55, 10))): # and somebody's fingers coming under it
        for j in range(-2, l):
            c = x0 + lean * j; r = 2.2 - j * .1 if j < l - 3 else .8
            for x in range(int(c - r), int(c + r) + 1): o[32 + j, x] = hx('201830')[0] if x > c - r + 1 else hx('57406e')[0]
    for y in range(29, 36):
        for x in range(33, 66):
            if y < 34 or (x + y) % 2: o[y, x] = hx('201830')[0] if y > 30 else o[y, x]
    return o
def nightfall():
    o = sky(hx('86485e d8a0a0 f0ccc0 f4e2ae'), 3, .8); o = hills(o, hx('38284c 57406e 7c6290'), 33, 3, 2)
    for i, x in enumerate((4, 17, 29, 44, 58, 71, 84)): # a small town
        wd, y1, hh = 9 + i % 3, 44 - i % 2, 8 + (i * 5) % 4; o[y1 - hh:y1, x:x + wd] = hx('241f2b')[0]; o[y1 - hh:y1, x] = hx('4b4a58')[0]
        for j in range(5): o[y1 - hh - 5 + j, max(0, x + 4 - j):x + 5 + j + wd % 2] = hx('17131c')[0]
        o[y1 - 5:y1 - 2, x + 3:x + 5] = hx('ffd048')[0]
        if wd > 9: o[y1 - 5:y1 - 2, x + 7:x + 9] = hx('ff9a30')[0]
    o[44:] = hx('17131c')[0]
    for y in range(H): # the night, drawn across it like a curtain
        e = 57 + np.sin(y * .16) * 5 - (y - 20) * .25
        for x in range(W):
            if x < e:
                f = np.sin(x * .55 + y * .05); base = hx('17131c 201830 38284c 57406e')[min(3, max(0, level(1.4 + f * 1.1, x, y)))]; o[y, x] = base if y < 44 - max(0, (e - x)) * .02 or (x + y) % 2 else o[y, x]
            elif x < e + 1.5: o[y, x] = hx('a68cb0')[0]
    for i in range(16):
        x, y = int(noise(i, 1, 6) * 46), int(noise(i, 2, 6) * 36); o[y, x] = hx('e4e0d2')[0]
    return o
def rockfall():
    o = sky(hx('566680 7789a0 a0b0c0 cad6dc'), 2.8, .8); o = hills(o, hx('566680 656674 84868f'), 34, 3, 1)
    for x in range(W):
        t = int(6 + max(0, 62 - x) ** 1.25 * .30 + noise(x // 3, 1, 5) * 4)
        for y in range(max(0, t), H):
            v = 1.6 - (x - 45) * .012 + (noise(x // 5, y // 4, 3) - .5) * 1.5; o[y, x] = hx('35323f 4b4a58 656674 84868f a5a6a6')[4 if y - t < 1 else min(3, max(0, level(v, x, y)))]
    for i, (x, y, r) in enumerate(((44, 10, 6), (30, 20, 8), (54, 26, 7), (38, 35, 9), (62, 40, 6), (22, 38, 5), (68, 18, 4), (50, 44, 6), (12, 45, 6), (80, 45, 5))): # what's coming down
        for yy in range(int(y - r), int(y + r + 1)):
            for xx in range(int(x - r), int(x + r + 1)):
                u, v = (xx - x) / r, (yy - y) / (r * .82); d = u * u + v * v + (noise(int(np.arctan2(v, u) * 2 + 9), i, 4) - .5) * .35
                if 0 <= xx < W and 0 <= yy < H and d < 1: o[yy, xx] = hx('17131c')[0] if d > .8 else hx('4b4a58 656674 84868f a5a6a6 e4e0d2')[min(4, max(0, level(2.3 - u * 1.3 - v * 1.7, xx, yy)))]
        for j in range(3): # and how fast
            if i < 7 and y - r - 3 - j * 2 > 0: o[int(y - r - 3 - j * 2), x + (-3, 0, 3)[j]] = hx('e4e0d2')[0]
    for i in range(22): x, y = int(8 + noise(i, 1, 9) * 78), int(10 + noise(i, 2, 9) * 34); o[y, x] = hx('d3bd94 c7c5bb')[i % 2]
    return o
OWN.update(blizzard=blizzard, boulder=boulder, sunbeam=sunbeam, beacon=beacon, dawn=dawn, creep=creep, nightfall=nightfall, rockfall=rockfall)
def whisper():
    o = PLACE['dark'](); t = lifted('whisper', far=9, shut=2); x0 = np.where(t[..., 3].any(0))[0].min()
    for y in range(H): # the side of a head, going off into the dark
        for x in range(x0 + 3): e = x0 - x + abs(y - 22) * .5; o[y, x] = hx('57406e 38284c 201830')[min(2, max(0, level(e / 16, x, y)))]
    return _over(o, t)
def _over(o, t): on = t[..., 3] > 0; o[on] = t[on][:, :3]; return o
OWN['whisper'] = whisper
def ours(name):
    """A summon as it stands in a fight (picture 52, n-pals), dot for dot."""
    import json, os; from PIL import Image
    d = os.path.dirname(os.path.abspath(__file__)) + '/../../../assets/img/game/'; e = json.load(open(d + 'n-pals.json'))['wee/' + name]; q = e['q'][0]; return np.array(Image.open(d + e['s'] + '.png').convert('RGBA'))[q[1]:q[1] + q[3], q[0]:q[0] + q[2]]
def summoned(name, place, dx=0, y0=2):
    def go():
        p = ours(name); t = np.zeros((H, W, 4), np.uint8); h, w = p.shape[:2]; x0 = (W - w) // 2 + dx; n = min(h, H - y0); t[y0:y0 + n, x0:x0 + w] = p[:n]; return lay(t, place)
    return go
OWN.update(cat=summoned('cat', 'desert', -6), hedgehog=summoned('hedgehog', 'thicket', -2, 0), imp=summoned('imp', 'dark', 0, 0), flame=summoned('flame', 'ash', 0, 0), snowman=summoned('snowman', 'snow', 0, 1), cloud=summoned('cloud', 'dusk', -6, 1))
def cobble(): # thrown, with its speed behind it
    o = PLACE['field']()
    for i, (y, l) in enumerate(((14, 16), (18, 24), (22, 18), (26, 28), (30, 15), (34, 21))):
        for q in range(l):
            x, Y = 46 - q, y + q // 6
            if q < l - 6 or q % 2: o[Y, x] = hx('f6ecd0 e4e0d2')[i % 2]
    return _over(o, lifted('cobble', shape=lambda x, y: np.hypot(x - 19.6, y - 31.6) < 11.2))
OWN['cobble'] = cobble
def resky(k):
    """His plain pale day, as the same sky the other garden cards have."""
    def go(f=OWN[k]):
        o = f().copy(); L = lab(o.astype(np.uint8)); s = PLACE['garden'](); m = (L[..., 0] > 72) & (L[..., 1] < 3) & (L[..., 2] < 4); m[38:] = False; o[m] = s[m]; return o
    return go
def regrow(k, x0, x1, low):
    """And only the thing itself, on the same grass as the rest."""
    def go(f=OWN[k]):
        o = f(); L = lab(o.astype(np.uint8)); s = PLACE['garden']().copy(); sky_ = (L[..., 0] > 66) & (L[..., 1] < 4) & (L[..., 2] < 6); m = ~sky_; m[:, :x0] = m[:, x1:] = False; m[low:] = False
        for x in range(int((x0 + x1) / 2) - 13, int((x0 + x1) / 2) + 14): s[low - 1:low + 1, x] = hx('18261f')[0] if x % 2 else s[low - 1:low + 1, x]
        s[m] = o[m]; return s
    return go
OWN['whip'], OWN['greatoak'] = regrow('whip', 32, 66, 40), regrow('greatoak', 31, 69, 43)
for _k, _v in {
  'icicle': ('ice',), 'snowball': ('snow',), 'rink': ('ice',), 'snap': ('snow',), 'freeze': ('ice', dict(fill=True)), 'spark': ('spark',), 'static': ('spark', dict(shut=1)), 'forked': ('dusk', dict(over=30)), 'clap': ('storm', dict(shut=2)), 'vane': ('field', dict(over=34, shut=1)), 'jar': ('room', dict(fill=True)),
  'whip': ('garden', dict(over=38)), 'herbs': ('garden', dict(over=38)), 'acorn': ('garden', dict(over=38)), 'glint': ('dark',), 'dazzle': ('spark',), 'pinch': ('dark',), 'bargain': ('dark', dict(shut=2)), 'urn': ('dark', dict(far=5, shut=2)),
  'cobble': ('field', dict(shape=lambda x, y: np.hypot(x - 19.6, y - 31.6) < 11.2)), 'gravel': ('field', dict(arm=True, shut=1)), 'cairn': ('field', dict(shape=lambda x, y: (y > 25) & (y < 47) & (np.abs(x - 15.8) < 4.2 + (y - 26) * .33) & (np.abs(x - 15.8) < 4.4 + (y - 26) * .3 + ((y - 26) % 4 > 0))), 0, 4), 'sword': ('wall', dict(shape=lambda x, y: (np.abs((x - 3.2) - (y - 2.5) * .468) < np.where(y > 13, 1.9 - np.maximum(0, y - 33) * .22, 1.7)) & (y < 39) | (np.abs((y - 12.3) + (x - 7) * .28) < 1.8) & (np.abs(x - 7) < 5.2) | (np.hypot(x - 2.8, y - 2.5) < 2))), 'buckler': ('armoury', dict(shut=2)), 'plate': ('steel', dict(far=7, shut=2)), 'whetstone': ('steel', dict(far=6, shut=3)), 'flurry': ('armoury', dict(far=8, shut=2)), 'armour': ('armoury', dict(shut=2)),
  'cat': ('desert', dict(over=57)), 'hedgehog': ('thicket', dict(shut=2, over=50)), 'imp': ('dark', dict(over=51, keep=30)), 'flame': ('ash',), 'snowman': ('snow',), 'cloud': ('dusk', dict(over=53)), 'squire': ('armoury', dict(shut=4)), 'bear': ('thicket', dict(shut=4)), 'gnome': ('crush', dict(shut=3)), 'gargoyle': ('night', dict(shut=3)), 'firefly': ('thicket',), 'bat': ('night', dict(shut=2))}.items():
    if _k not in OWN: OWN[_k] = (lambda k=_k, v=_v: on_place(k, v[0], *v[2:], **(v[1] if len(v) > 1 else {})))
def snap(o):
    """A thing on nothing, on the palette by the same rule."""
    o = np.array(o).copy(); m = o[..., 3] > 0
    if m.any(): o[m] = np.concatenate([settle(o[m][None, :, :3], False)[0], o[m][:, 3:]], 1)
    return o
def settle(a, his=True):
    """The second pass every card gets: on the game's palette (the bright rows only where something really shines), and no dot left on its own by the lifting."""
    from palette import near
    a = np.asarray(a)[..., :3].astype(np.uint8); h, w = a.shape[:2]; q = a.reshape(-1, 3); L = lab(q); C = np.hypot(L[:, 1], L[:, 2]); u, inv = np.unique(q, axis=0, return_inverse=True); inv = inv.ravel()
    calm_, lit = near(u)[inv], near(u, True)[inv]; far = np.sqrt(((lab(lit) - L) ** 2).sum(1)); shine = (L[:, 0] > 60) & (C > 44) & (far < 26); o = np.where(shine[:, None], lit, calm_).reshape(h, w, 3).astype(np.uint8)
    if his:
        P = lab(o.reshape(-1, 3)).reshape(h, w, 3); b = o.copy()
        for y in range(1, h - 1):
            for x in range(1, w - 1):
                N = [(y + j, x + i) for j in (-1, 0, 1) for i in (-1, 0, 1) if i or j]; d = [np.abs(P[n] - P[y, x]).sum() for n in N]
                if min(d) < 14: continue
                if P[y, x, 0] > max(P[n][0] for n in N) + 12: continue  # a spark, a star, a flake
                k = {}
                for n in N: k[tuple(o[n])] = k.get(tuple(o[n]), 0) + (1.5 if n[0] == y or n[1] == x else 1)
                b[y, x] = max(k, key=k.get)
        o = b
    return o
def pack():
    import json, os, subprocess
    from lift import Pack, OUT
    here = os.path.dirname(os.path.abspath(__file__)); js = "import('" + here + "/../../../assets/js/game/cards.js').then((K) => console.log(JSON.stringify(Object.fromEntries(Object.entries(K.CARDS).map(([i, c]) => [i, c.icon])))))"
    icons = json.loads(subprocess.run(['node', '-e', js], check=True, capture_output=True, text=True).stdout); src = open(here + '/draw.mjs').read(); own = {l.split('"')[1] for l in src.split('\n') if l.strip().startswith('"card:')}
    P = mine([k for k in icons if k not in HIS], icons, own); import beastcards, gardencards; P.update({k: f() for k, f in {**beastcards.CARDS, **gardencards.CARDS}.items()}); z = Pack('n-cards')
    for k in icons:
        a = settle(his(k)) if k in HIS else settle(P[k], False); z.add('pic/card-' + k, [np.dstack([a, np.full(a.shape[:2], 255, np.uint8)])], 0, 0, 's')
    z.write(1021); few_colours(OUT + 'n-cards.png'); print(len(icons), 'cards', os.path.getsize(OUT + 'n-cards.png') // 1024, 'KB')
if __name__ == '__main__': pack()

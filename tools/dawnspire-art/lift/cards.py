"""The owner's card pictures (54 to 64) as dots: one window of W by H for every card, the thing itself always inside the middle 48.
   Each comes out on its own picture's grid (or two of them to a dot), and the ground behind it carries on to both sides."""
import numpy as np
from lift import sheet, lab, beat, few
W, H, CORE = 72, 48, 48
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
def widen(a, top=0, flat=None, floor=99, cut=1, left=0, sides=None, fade=15, sky=False, arm=None):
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
            far = max(0, abs(x - W / 2 + .5) - 21)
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
    a = wide('56', (2, 62, 196, 336), 5.715, 2); r, g, b = [a[..., i].astype(int) for i in range(3)]; o = widen(whole('56', 2, 2), 0, flat=150, sky=True, floor=36, sides=(5, 5), cut=1)
    clean = widen(whole('56', 2, 2)[:, :6], 0, flat=150, sky=True, floor=36, sides=(3, 3), cut=1); on = (g > r + 14) & (g > b + 14) | (r > 200) & (b < 190) | (lum(a) < 40); on[:, -2:] = False; on[39:, 12:] = False; g_ = (g > r + 14) & (g > b + 14); on[:, 9:15] &= g_[:, 9:15]
    x0 = (W - a.shape[1]) // 2; h = min(H, a.shape[0])
    for y in range(h):
        for x in range(a.shape[1]):
            if on[y, x]: clean[y, x0 + x] = a[y, x]
    return clean
def oak():
    top, low = wide('56', (926, 32, 1142, 328), 5.715, 2), whole('56', 5, 2); o = widen(low, -3, sides=(2, 2)); sky = widen(whole('56', 4, 2), 0, flat=150, sky=True, floor=99); x0 = (W - top.shape[1]) // 2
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
LOOK = {'fire': '160a10 2a1016 43181a 602418', 'ice': '0a1238 101e56 183078 2348a0', 'lightning': '0a1220 121f36 1c3350 2a4a6c', 'growth': '0c1a14 12281c 1c3a26 2a5232', 'dark': '0c0816 170e28 261840 3a2560', 'crush': '20262e 2e3844 42505e 5c6c7a',
        'pierce': '12131c 1c1f2c 2a2f3e 3c4354', 'plain': '18141c 251f2a 352d38 4a4048', 'bad': '14080f 26101c 3c182a 58243c', 'water': '08202c 0e3344 18505f 28707a', 'wood': '1c100e 301a14 4a2a1c 66402a', 'sun': '2a1424 5a2434 9c4030 e08434', 'royal': '161034 241a58 382a84 5240b0', 'noon': '5c88a4 80aabc a8c8d0 cfe2e0', 'snow': '142050 24387c 4668a8 86a8d4', 'gold': '241404 44280a 70440e a06a1a'}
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
            v = 1.9 - abs(x - W / 2) / 34 - (y - y0) * .05
            if boards and ((y - y0) in (0,) or (y - y0) % 5 == 4 or (x + (y - y0) // 5 * 17) % 26 == 0): v = 0
            o[y, x] = ramp[min(3, max(0, level(v, x, y)))]
    return o
def bricks(ramp, bw=11, bh=6, deep=0):
    o = np.zeros((H, W, 3))
    for y in range(H):
        for x in range(W):
            r = y // bh; u = x + (r % 2) * (bw // 2); c = u // bw; v = 1.2 + noise(c, r, 3) * .9 - max(0, np.hypot((x - 36) / 40, (y - 20) / 30) - .4) * 1.6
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
def rays(ramp, cx=36, cy=24, n=12):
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
  'desert': lambda: hills(sky(lk('sun'), 3.4, .6), hx('4a1c2a 7a3030 b05a30'), 40, 3), 'sunrise': lambda: hills(sky(lk('sun'), 3.4, .2), hx('1c1426 34203a 5a3040'), 38, 4),
  'ice': lambda: flakes(floor(halo(lk('ice')), 42, lk('snow'))), 'snow': lambda: flakes(hills(sky(lk('ice'), 2.4, .4), hx('5a80b8 a8c8e8 e8f4ff'), 40, 2), 30), 'frost': lambda: flakes(bricks(lk('ice')), 12),
  'storm': lambda: rain(hills(sky(lk('lightning'), 2.2, .8), hx('0a1018 121c28 1c2a3a'), 40, 3), '4a78a4'), 'spark': lambda: halo(lk('lightning')), 'dusk': lambda: hills(stars(sky(lk('lightning'), 2.8, .3)), hx('0c1420 162434 22384c'), 39, 4),
  'garden': lambda: grass(sky(lk('noon'), 3.2, 1.2), 39, lk('growth') * 1.25), 'thicket': lambda: grass(halo(lk('growth')), 41, lk('growth')), 'dark': lambda: floor(halo(lk('dark')), 41, lk('dark')), 'night': lambda: hills(stars(sky(lk('dark'), 2.6, .2), 'ccbcec', 18), hx('0a0614 140c24 20143a'), 39, 4),
  'crush': lambda: floor(halo(lk('crush')), 40, hx('1c1e24 2c2e34 42434a 5c5c60')), 'wall': lambda: floor(bricks(lk('crush'), 12, 7), 41, hx('1c1e24 2c2e34 42434a 5c5c60')), 'field': lambda: grass(sky(lk('crush'), 3.3, 1.4), 40, hx('28301c 3e4a28 5c683a 7c8650')), 'dust': lambda: floor(sky(hx('4a4440 6a5e50 8e7c62 b09c78'), 2.8, .8), 40, hx('3a2c22 56402e 7a5c3e 9c7a50')),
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
            far = max(0, abs(x - W / 2 + .5) - 21)
            if not on[y, x] and far / 15 - .12 > BAY[y % 4, x % 4]: o[y, x] = o[y, x] * .45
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
def pack():
    import json, os, subprocess
    from lift import Pack, OUT
    here = os.path.dirname(os.path.abspath(__file__)); js = "import('" + here + "/../../../assets/js/game/cards.js').then((K) => console.log(JSON.stringify(Object.fromEntries(Object.entries(K.CARDS).map(([i, c]) => [i, c.icon])))))"
    icons = json.loads(subprocess.run(['node', '-e', js], check=True, capture_output=True, text=True).stdout); src = open(here + '/draw.mjs').read(); own = {l.split('"')[1] for l in src.split('\n') if l.strip().startswith('"card:')}
    P = mine([k for k in icons if k not in HIS], icons, own); z = Pack('n-cards')
    for k in icons:
        a = his(k) if k in HIS else P[k]; z.add('pic/card-' + k, [np.dstack([a, np.full(a.shape[:2], 255, np.uint8)])], 0, 0, 's')
    z.write(1021); few_colours(OUT + 'n-cards.png'); print(len(icons), 'cards', os.path.getsize(OUT + 'n-cards.png') // 1024, 'KB')
if __name__ == '__main__': pack()

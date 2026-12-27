"""The map's drawing kit: things that stand on the grid, drawn dot by dot from their form. A thing is built of parts, back to front. Each part has a shape, a form (which way it faces) and a set of six tones; the kit
lights them all from the upper left, puts a dark line where one part lies over another, and one round the whole. Every piece carries its card: the squares it stands on, its foot line, its cast shadow."""
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
SQ = 24
SUN = np.array([-.56, -.62, .55]); SUN = SUN / np.linalg.norm(SUN)
rgb = lambda s: np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)])
T = {k: np.array([rgb(c) for c in v.split()]) for k, v in dict(          # dark to light: line, deep, shade, middle, light, glint
    rock='2e1820 5c3032 8c4c3a b87048 dc9a5e f4c88c', rock2='2a1a2a 4c2e3a 74483f 98644c ba855c d8ab78', far='2c2234 443446 5e4850 78605c 94786a ae937c',
    stone='38222a 70483e a4764f cfa268 ecc98e fdebc0', stone2='30222e 5c4244 8a6a58 b4946c d4b88a eedcb0', dark='140e1c 1e1628 2c2034 443044 5e4450 7c5e5c',
    trunk='2c1822 58342e 875438 b57e4c dcae70 f4d49c', frond='10262c 1c443a 30683e 58903f 98b850 dce07c', cactus='10282c 1e4840 347052 5c985a 98c06c dce498',
    grass='38301e 625c26 938a30 c2b03e e6d468 fcf4ac', leaf='16302c 24563c 3c7e44 68a848 a8cc58 e4ec94', dry='4c3228 7c5a3c a88454 cca970 e6cc94 f8e6bc', bone='3a2a34 7a6868 ac9c8c d6c8ac f2e6c8 fffaea', red='32121e 681c30 9c2f38 c85040 ec8058 fcba84',
    teal='10242e 1c4650 2c6e74 4a9a92 86c4ac c8e8c8', cream='4a3436 8a6e62 bca083 e2cda4 f8ebc8 fffbe8', clay='341a20 6c3228 a0502f cc7a44 eaa668 f8d29c', water='101c3c 1c3c6c 2a64a0 4c98cc 94d0e4 e4fafc',
    golem='2c161e 6c3a28 a8662c da983c f2c464 fdeaa4', slate='2a2028 4c4048 70646a 968a86 bcb2a4 e6dcc4', eye='5c3418 8a5424 c89020 e8b820 fcd838 fff8a8', wood='26161e 4e2e28 7a4a30 a46e40 cc9a5c ecc88c', gold='3c2020 7c4c20 b47c28 e0ac3c f8d868 fff4b0', plum='1e1428 3c2a4c 5e4470 84689a ac94ba d8c8dc').items()}
B2 = np.array([[.25, .75], [1., .5]])
def noise(h, w, cell, seed):
    """Smooth hills from -1 to 1."""
    r = np.random.default_rng(seed); g = r.uniform(-1, 1, (int(h / cell) + 5, int(w / cell) + 5)); Y, X = np.mgrid[:h, :w]; return nd.map_coordinates(g, [Y / cell + 1.5, X / cell + 1.5], order=3) * 1.35
def unit(x, y, z): n = np.sqrt(x * x + y * y + z * z) + 1e-9; return x / n, y / n, z / n
def lit(n): return n[0] * SUN[0] + n[1] * SUN[1] + n[2] * SUN[2]
def tone(l, lo=.95, hi=4.95): """How bright a face is, as a tone: 1 deep, 5 glint."""; return lo + (hi - lo) * np.clip((l + .30) / 1.28, 0, 1)
class Art:
    """A canvas for one thing. Dots are kept as (which tones, how light) until finish()."""
    def __init__(s, w, h): s.w, s.h = w, h; s.v = np.full((h, w), -1.); s.r = np.zeros((h, w), int); s.names = []; s.Y, s.X = np.mgrid[:h, :w]; s.fix = np.zeros((h, w), bool); s.hot = {}
    def ramp(s, k):
        if k not in s.names: s.names.append(k)
        return s.names.index(k)
    def poly(s, *p): i = Image.new('1', (s.w, s.h)); ImageDraw.Draw(i).polygon([(float(a), float(b)) for a, b in p], fill=1); return np.array(i)
    def box(s, x0, y0, x1, y1): return (s.X >= x0) & (s.X < x1) & (s.Y >= y0) & (s.Y < y1)
    def oval(s, cx, cy, rx, ry): return ((s.X + .5 - cx) / rx) ** 2 + ((s.Y + .5 - cy) / ry) ** 2 <= 1
    def rbox(s, x0, y0, x1, y1, r=2):
        m = s.box(x0, y0, x1, y1); X, Y = s.X + .5, s.Y + .5; dx = np.maximum(np.maximum(x0 + r - X, X - x1 + r), 0); dy = np.maximum(np.maximum(y0 + r - Y, Y - y1 + r), 0); return m & (dx * dx + dy * dy <= r * r + .3)
    # forms
    def flat(s, nx, ny, nz): return tuple(np.full((s.h, s.w), float(q)) for q in unit(*map(float, (nx, ny, nz))))
    def ball(s, cx, cy, rx, ry, k=1.): x, y = (s.X + .5 - cx) / rx, (s.Y + .5 - cy) / ry; z = np.sqrt(np.clip(1.04 - x * x - y * y, .03, 1)); return unit(x * k, y * k, z)
    def tube(s, cx, r, ny=0., k=1.): x = np.clip((s.X + .5 - cx) / r, -1, 1); return unit(x * k, np.full_like(x, ny), np.sqrt(np.clip(1.02 - x * x, .02, 1)))
    def puff(s, m, r=5., k=1.):
        """Rounded towards its edges, whatever its shape."""
        d = nd.distance_transform_edt(np.pad(m, 1))[1:-1, 1:-1]; z = np.sqrt(np.clip(1 - (1 - np.clip(d / r, 0, 1)) ** 2, 0, 1)) * r; z = nd.gaussian_filter(z, .8); gy, gx = np.gradient(z); return unit(-gx * k, -gy * k, np.ones_like(z))
    # painting
    def part(s, m, k, n=None, v=None, add=0., line=True, edge=.0, over=1.):
        """A part in front of what's there. line: a deep dot on the older drawing just outside its shaded sides. edge: how much lighter its lit rim gets."""
        m = m & np.ones((s.h, s.w), bool); 
        if not m.any(): return m
        val = tone(lit(n)) if v is None else np.broadcast_to(np.asarray(v, float), (s.h, s.w)).copy(); val = val + add
        if edge: e = m & ~(np.roll(m, 1, 0) & np.roll(m, 1, 1)); val = np.where(e, val + edge, val)
        if line:
            old = (s.v >= 0) & ~m; out = old & (np.roll(m, 1, 0) | np.roll(m, 1, 1) | np.roll(m, -1, 1) | np.roll(m, -1, 0)); s.v[out] = np.minimum(s.v[out], over if line is True else line)
        s.v[m] = np.clip(val[m], 0, 5.49); s.r[m] = s.ramp(k); s.fix[m] = False; return m
    def dark(s, m, by=1., low=.9): q = m & (s.v >= 0); s.v[q] = np.maximum(s.v[q] - by, low)
    def light(s, m, by=1., top=5.3): q = m & (s.v >= 0); s.v[q] = np.minimum(s.v[q] + by, top)
    def put(s, m, k, t): s.v[m] = t; s.r[m] = s.ramp(k); s.fix[m] = True
    def pen(s, pts, wide=1): i = Image.new('1', (s.w, s.h)); ImageDraw.Draw(i).line([(int(round(a)), int(round(b))) for a, b in pts], fill=1, width=wide); return np.array(i)
    def crack(s, pts, under=True, deep=1.):
        """A split: a dark line, its lower lip lit."""
        m = s.pen(pts) & (s.v >= 0); s.v[m] = deep; s.fix[m] = True
        if under: q = np.roll(m, (1, 1), (0, 1)) & ~m & (s.v >= 0) & ~s.fix; s.v[q] = np.minimum(np.round(s.v[q]) + 1, 5)
    def finish(s, soft=.0, line=True, still=3, pale=False):
        m = s.v >= 0; b = np.tile(B2, (s.h // 2 + 1, s.w // 2 + 1))[:s.h, :s.w] - .62; t = np.clip(np.floor(s.v + b * soft + .5), 0, 5).astype(int); t[~m] = -1
        for _ in range(still):                                   # a dot that agrees with none of its four neighbours goes with the most of them
            P = np.pad(t, 1, constant_values=-1); R = np.pad(s.r, 1); N = np.stack([P[:-2, 1:-1], P[2:, 1:-1], P[1:-1, :-2], P[1:-1, 2:]]); Q = np.stack([R[:-2, 1:-1], R[2:, 1:-1], R[1:-1, :-2], R[1:-1, 2:]])
            same = ((N == t) & (Q == s.r)).sum(0); lone = m & (same == 0) & ~s.fix
            for y, x in zip(*np.where(lone)):
                c = [N[j, y, x] for j in range(4) if N[j, y, x] >= 0 and Q[j, y, x] == s.r[y, x]]
                if c: t[y, x] = sorted(c)[len(c) // 2]
        o = np.zeros((s.h, s.w, 4), np.uint8); L = np.stack([T[k] for k in s.names]); o[m, :3] = L[s.r[m], t[m]]; o[m, 3] = 255
        if line:                                                 # the line lies on the outermost dots; on the lit side it's a tone lighter
            P = np.pad(m, 1); up, lf, dn, rt = ~P[:-2, 1:-1], ~P[1:-1, :-2], ~P[2:, 1:-1], ~P[1:-1, 2:]; e = m & (up | lf | dn | rt); sun = e & (up | lf) & ~dn & ~rt; o[e, :3] = L[s.r[e], 0]; o[sun, :3] = ((L[s.r[sun], 0] * 2. + L[s.r[sun], 1]) / 3).astype(int)
            if pale: w = nd.uniform_filter(m.astype(float), 5)[e] > .52; q = o[e]; q[:, :3] = np.where(w[:, None], L[s.r[e], 1], np.clip(L[s.r[e], np.clip(t[e] - 1, 1, 5)], 0, 255)); o[e] = q      # thin leaves: no dark line swallows a tip
        for (y, x), c in s.hot.items(): o[y, x] = (*rgb(c), 255)
        return o
class Piece:
    """What goes on the map. foot: squares wide and deep; ax, ay: the dot that sits on the middle of its front edge."""
    def __init__(s, o, foot=(1, 1), ax=None, ay=None, tall=None, shade=1., name='', low=False, walk=False, sight=False, clear=0, hides=False):
        ys, xs = np.where(o[..., 3] > 0); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; s.o = o[y0:y1, x0:x1]; s.ax = (ax if ax is not None else (x0 + x1) / 2) - x0; s.ay = (ay if ay is not None else y1) - y0
        s.foot, s.shade, s.name, s.low, s.walk, s.sight, s.clear, s.hides = foot, shade, name, low, walk, sight, clear, hides; s.h, s.w = s.o.shape[:2]
def chips(a, seed, cw=9., ch=7.):
    """Small faces knocked out of the stone: each leans its own way, -1 to 1."""
    r = np.random.default_rng(seed); gh, gw = int(a.h / ch) + 3, int(a.w / cw) + 3; px = (np.arange(gw)[None] + r.uniform(-.1, 1.1, (gh, gw)) - 1) * cw; py = (np.arange(gh)[:, None] + r.uniform(-.1, 1.1, (gh, gw)) - 1) * ch; t = r.choice([-1., -.6, 0, 0, .5, 1.], (gh, gw)).ravel()
    d = np.abs(a.X[..., None] - px.ravel()) / cw * 1.0 + np.abs(a.Y[..., None] - py.ravel()) / ch * 1.05; return t[d.argmin(-1)]
def ring(cx, cy, rx, ry, n, r, jit=.16, turn=0.):
    """A rough outline seen from above, clockwise from the back."""
    A = np.sort((np.arange(n) + r.uniform(-.32, .32, n)) / n * 2 * np.pi + turn); q = 1 + r.uniform(-jit, jit * .5, n); return [(cx + np.cos(t) * rx * k, cy + np.sin(t) * ry * k) for t, k in zip(A, q)]
def mesa(a, cx, foot, w, tall, dep, seed, k='rock', n=9, flare=1.14, layer=7, rough=1.1, add=0., cracks=1, top=4.35, jit=.16):
    """A block of desert rock: a flat lit top, faces that turn from the light to the shade, worn in layers, a little wider at the foot. foot: the row of its front edge."""
    r = np.random.default_rng(seed); wy = noise(a.h, a.w, 9, seed + 1) * rough; wx = noise(a.h, a.w, 8, seed + 2) * rough; P = ring(0, 0, w / 2 / flare, dep / 2, n, r, jit); cyt = foot - tall - dep / 2; cyb = foot - dep / 2
    def warped(p, y0=None):
        """A straight-edged shape with the wear of the stone in its edges."""
        i = Image.new('L', (a.w * 2, a.h * 2)); ImageDraw.Draw(i).polygon([(x * 2, y * 2) for x, y in p], fill=255); q = np.array(i); Y, X = np.clip((a.Y + .5 + wy) * 2, 0, a.h * 2 - 1).astype(int), np.clip((a.X + .5 + wx) * 2, 0, a.w * 2 - 1).astype(int); return q[Y, X] > 127
    body = np.zeros((a.h, a.w), bool); val = np.zeros((a.h, a.w)); Q = [(cx + x, cyt + y) for x, y in P]; B = [(cx + x * flare, cyb + dep * .22 + y * .56) for x, y in P]; seams = []
    F = []
    for i in range(n):
        j = (i + 1) % n; ex, ey = P[j][0] - P[i][0], P[j][1] - P[i][1]; nx, ny = ey, -ex; ny = ny * .95 / (dep / w) ** .5      # outwards, in real proportions
        nx, ny = (nx, ny) if nx * (P[i][0] + P[j][0]) + ny * (P[i][1] + P[j][1]) > 0 else (-nx, -ny); F.append((ny, i, j, nx))
    for ny, i, j, nx in sorted(F):
        if ny <= 0: continue
        q = warped([Q[i], Q[j], B[j], B[i]]); l = lit(tuple(unit(nx, -.10 * np.hypot(nx, ny), ny))); body |= q; val[q] = np.interp(l, [-.4, 0., .3, .55, .72, .9], [.9, 1.35, 1.9, 2.6, 3.4, 4.1]); seams.append((Q[i], B[i], l)); seams.append((Q[j], B[j], l))
    lid = warped(Q); body |= lid
    body = nd.binary_closing(np.pad(body, 2), iterations=1)[2:-2, 2:-2]; hole = body & (val == 0) & ~lid; val[hole] = 2.2
    val += np.where(body & ~lid, chips(a, seed + 31) * .7, 0)
    sl = a.Y + wy * 1.5 + (a.X - cx) * r.uniform(-.05, .05); br = noise(a.h, a.w, 6, seed + 5); h_ = foot - sl; face = body & ~lid; ph = r.uniform(0, layer)
    if layer: g = (h_ + ph) % layer; b_ = np.floor((h_ + ph) / layer).astype(int); w_ = r.uniform(-.34, .34, 60); val += np.where(face, w_[np.clip(b_, 0, 59)], 0); val -= np.where(face & (g < 1) & (br > -.45), 1.0, 0); val += np.where(face & (g >= layer - 1) & (br > -.45), .6, 0)
    val -= np.where(face, .9 * np.clip(1 - h_ / (tall * .42), 0, 1), 0)
    a.part(body, k, v=val + add); u = (a.X - cx) / w + (a.Y - cyt) / dep * .8; t_ = noise(a.h, a.w, 9, seed + 7); a.part(lid, k, v=top + add + np.where(u + t_ * .35 < -.12, .75, 0) - np.where((u - t_ * .4 > .42), .8, 0) , line=False)
    rim = lid & ~np.roll(lid, -1, 0); a.light(rim & (br > -.5), .75); under = face & np.roll(lid, 1, 0); a.dark(under & (br < -.2), .8)
    for _ in range(cracks):
        x = cx + r.uniform(-.3, .3) * w; y = foot - tall + dep * .5 * (1 - abs(x - cx) / w) - 1; p = [(x, y)]
        for _ in range(int(r.integers(2, 4))): x += r.uniform(-2.4, 2.4); y += r.uniform(3, 6.5); p.append((x, y))
        q = a.pen(p) & face; a.v[q] = 1.; a.fix[q] = True; e = np.roll(q, 1, 1) & face & ~q; a.light(e, .8)
    return body
def rock(w, h, seed, k='rock', tops=.4, layer=7, more=0, **o):
    """One boulder, or a heap: more blocks behind and beside, each lower one in front."""
    a = Art(w + 8, h + 8); r = np.random.default_rng(seed + 99); c = a.w / 2; f = h + 5; d = w * tops
    if more >= 1: mesa(a, c + r.choice([-1, 1]) * w * .08, f - d * .35, w * .66, h - d * .62, d * .62, seed + 11, k, layer=layer, **o)
    if more >= 1: mesa(a, c, f, w, h * (.56 if more > 0 else 1) - d * .3, d * .95, seed, k, layer=layer, **o)
    else: mesa(a, c, f, w, h - d, d, seed, k, layer=layer, **o)
    if more >= 2: sgn = r.choice([-1, 1]); mesa(a, c + sgn * w * .3, f, w * .4, h * .26, d * .5, seed + 21, k, layer=max(4, layer - 2), **o)
    return a
def bricks(a, m, k, rows, seed=0, wide=(11, 17), base=3., face=None, gap=1., var=.42, y0=0, off=0):
    """Cut blocks inside m. rows: how high each course is. Every block has a lit upper edge, a shaded lower one, and its own tone; base may be a map."""
    r = np.random.default_rng(seed); y = y0; j = 0; B = np.broadcast_to(np.asarray(base, float), (a.h, a.w)); a.part(m, k, v=B, line=True); 
    while y < a.h:
        hh = rows[j % len(rows)]; x = -r.integers(0, wide[0]) + off
        while x < a.w:
            ww = int(r.integers(*wide)); q = m & a.box(x, y, x + ww, y + hh)
            if q.any():
                a.v[q] += r.choice([-var, 0, 0, var * .9]); a.light(q & a.box(x, y, x + ww - 1, y + 1), .85); a.light(q & a.box(x, y, x + 1, y + hh - 1), .4); a.dark(q & a.box(x, y + hh - 2, x + ww, y + hh - 1), .55); a.dark(q & a.box(x + ww - 2, y + 1, x + ww - 1, y + hh), .5); a.v[q & (a.box(x, y + hh - 1, x + ww, y + hh) | a.box(x + ww - 1, y, x + ww, y + hh))] = gap
                if r.random() < .16 and ww > 9: cx = x + int(r.integers(2, ww - 5)); a.v[q & a.box(cx, y + hh - 3, cx + 3, y + hh)] = gap; a.light(q & a.box(cx, y + hh - 4, cx + 3, y + hh - 3), -.6)
            x += ww
        y += hh; j += 1
def show(P, path, up=4, cols=6, bg=(232, 196, 148)):
    P = [p.o if isinstance(p, Piece) else p for p in P]; R = [P[i:i + cols] for i in range(0, len(P), cols)]; W = max(sum(o.shape[1] + 8 for o in r) for r in R) + 8; H = sum(max(o.shape[0] for o in r) + 8 for r in R) + 8; c = np.zeros((H, W, 3), np.uint8) + np.array(bg, np.uint8); y = 8
    for r in R:
        h = max(o.shape[0] for o in r); x = 8
        for o in r: q = c[y + h - o.shape[0]:y + h, x:x + o.shape[1]]; k = o[..., 3] > 0; q[k] = o[k][:, :3]; x += o.shape[1] + 8
        y += h + 8
    Image.fromarray(np.repeat(np.repeat(c, up, 0), up, 1)).save(path); print(path, W * up, H * up)
def shadow_of(p, k=.34, back=.16, most=44):
    """Where a thing's shade falls: flat on the ground, to the right and a little back. Returns a mask and where its (ax, ay) dot is in it."""
    m = p.o[..., 3] > 0; h, w = m.shape; H = int(h * back) + 8; W = w + most + 8; out = np.zeros((H, W), bool); ay = H - 4; yy, xx = np.where(m); up = np.maximum(0, p.ay - 1 - yy); dx = np.minimum(up * k, most); X = np.round(xx + dx).astype(int); Y = np.round(ay - up * back).astype(int); ok = (X < W) & (Y >= 0) & (Y < H); out[Y[ok], X[ok]] = True
    return nd.binary_closing(np.pad(out, 3), np.ones((3, 3)))[3:-3, 3:-3], p.ax, ay
class Room:
    """Ground first, then everything with a foot, sorted by where the foot is."""
    def __init__(s, w, h, ground): s.w, s.h, s.g, s.things = w, h, ground, []
    def add(s, p, x, y, feet=True, **k): s.things.append(dict(p=p, x=x, y=y, feet=feet, **k)); return s.things[-1]
    def shades(s, cool=(.80, .73, .82), deep=(.60, .52, .66), only=None):
        """All the shadows as one flat shape, so two never add up."""
        S = np.zeros((s.h, s.w), bool); C = S.copy()
        for t in s.things:
            p = t['p']
            if only and not only(t): continue
            if p.shade: m, ax, ay = shadow_of(p, .34 * p.shade); put(S, m, int(round(t['x'] - ax)), int(round(t['y'] - ay)))
            if t['feet']: f = np.where((p.o[max(0, int(p.ay) - 5):int(p.ay), :, 3] > 0).any(0))[0]; Y, X = np.mgrid[:7, :len(f) and (f[-1] - f[0] + 9)] if len(f) else np.mgrid[:1, :1]; n = X.shape[1]; m = ((X + .5 - n / 2) / (n / 2)) ** 2 + ((Y + .5 - 3.5) / 3.2) ** 2 <= 1; put(C, m, int(round(t['x'] - p.ax + (f[0] if len(f) else 0) - 3)), int(t['y'] - 5))
        return S, C
    def draw(s, S=None, extra=()):
        o = s.g.copy()
        if S is not None: a, c = S; o = shaded(o, a, c)
        for t in sorted(s.things + list(extra), key=lambda t: (t.get('z', t['y']), t.get('last', 0))): paste(o, t['p'].o, int(round(t['x'] - t['p'].ax)), int(round(t['y'] - t['p'].ay)))
        return o
def put(M, m, x, y):
    h, w = m.shape; y0, x0 = max(0, y), max(0, x); y1, x1 = min(M.shape[0], y + h), min(M.shape[1], x + w)
    if y1 > y0 and x1 > x0: M[y0:y1, x0:x1] |= m[y0 - y:y1 - y, x0 - x:x1 - x]
def paste(o, a, x, y):
    h, w = a.shape[:2]; y0, x0 = max(0, y), max(0, x); y1, x1 = min(o.shape[0], y + h), min(o.shape[1], x + w)
    if y1 > y0 and x1 > x0: q = a[y0 - y:y1 - y, x0 - x:x1 - x]; m = q[..., 3] > 0; o[y0:y1, x0:x1][m] = q[m][:, :3]
def shaded(o, a, c, cool=(.79, .71, .80), deep=(.60, .50, .64)): o = o.astype(float); o[a & ~c] = o[a & ~c] * cool; o[c] = o[c] * deep; return np.round(o).astype(np.uint8)

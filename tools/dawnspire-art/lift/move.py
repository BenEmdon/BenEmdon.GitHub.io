"""Making one drawing move, in whole dots: rows taken out for a breath, rows leaned for a wind-up, a flame blown about.
   Nothing's ever blurred or stretched between dots. Every drawing here is H x W x 4, and most things return a new one."""
import numpy as np
from scipy import ndimage as nd
from lift import lab, hexc

R = lambda v: int(np.floor(v + .5))
def pad(o, l=24, t=16, r=24, b=0):
    q = np.zeros((o.shape[0] + t + b, o.shape[1] + l + r, 4), np.uint8); q[t:t + o.shape[0], l:l + o.shape[1]] = o; return q
def slide(o, dx, dy=0):
    q = np.zeros_like(o); H, W = o.shape[:2]; dx = R(dx); dy = R(dy)
    q[max(0, dy):H + min(0, dy), max(0, dx):W + min(0, dx)] = o[max(0, -dy):H + min(0, -dy), max(0, -dx):W + min(0, -dx)]; return q
def over(a, b):
    a = a.copy(); m = b[..., 3] > 0; a[m] = b[m]; return a
def lean(o, n, foot=None, p=1.15, top=None):
    """The top goes n dots to the right (left if it's less than nought), the feet stay."""
    ys = np.where(o[..., 3].any(1))[0]
    if not len(ys): return o.copy()
    top = ys[0] if top is None else top; foot = ys[-1] if foot is None else foot; q = np.zeros_like(o); W = o.shape[1]
    for y in ys:
        s = R(n * max(0, min(1.3, (foot - y) / max(1, foot - top))) ** p)
        q[y, max(0, s):W + min(0, s)] = o[y, max(0, -s):W + min(0, -s)]
    return q
def drop(o, n, a, b):
    """n rows between a and b are taken out, and everything above comes down by that much."""
    if n <= 0: return o.copy() if n == 0 else grow(o, -n, a, b)
    n = min(n, b - a - 1); gone = set(R(a + (i + .5) * (b - a) / n) for i in range(n)); keep = [y for y in range(o.shape[0]) if y not in gone]; q = np.zeros_like(o); q[o.shape[0] - len(keep):] = o[keep]; return q
def grow(o, n, a, b):
    """n rows between a and b are there twice, and everything above goes up."""
    if n <= 0: return o.copy()
    twice = [R(a + (i + .5) * (b - a) / n) for i in range(n)]; rows = []
    for y in range(o.shape[0]): rows += [y] * (1 + twice.count(y))
    return o[rows][-o.shape[0]:].copy()
def wide(o, n, a, b):
    """The same sideways: n columns between a and b twice (or gone, if it's less than nought)."""
    t = o.transpose(1, 0, 2); q = grow(t, n, a, b) if n > 0 else drop(t, -n, a, b); return slide(q.transpose(1, 0, 2), R(n / 2) if n > 0 else -R(-n / 2))
def poly(shape, *pts):
    """A mask with corners at pts."""
    from PIL import Image, ImageDraw
    i = Image.new('L', (shape[1], shape[0])); ImageDraw.Draw(i).polygon([tuple(p) for p in pts], fill=1, outline=1); return np.array(i) > 0
def box(shape, x, y, w, h): m = np.zeros(shape[:2], bool); m[max(0, y):y + h, max(0, x):x + w] = True; return m
def part(o, m): q = o.copy(); q[~m] = 0; return q
def heal(o, m, ring=None):
    """Takes the dots of m away, and fills in behind them with whatever's nearest (only where there's body on both sides)."""
    q = o.copy(); q[m] = 0; on = q[..., 3] > 0; inn = nd.binary_fill_holes(on) & m if ring is None else ring & m
    i = nd.distance_transform_edt(~on, return_distances=False, return_indices=True); q[inn] = q[i[0][inn], i[1][inn]]; return q
def shift(o, m, dx, dy, fill=True, behind=False):
    """One part of somebody goes dx, dy dots, by itself."""
    p = slide(part(o, m), dx, dy); rest = heal(o, m & (o[..., 3] > 0)) if fill else part(o, ~m)
    return over(p, rest) if behind else over(rest, p)
def wave(o, m, amp, per=12, ph=0., a=None, b=None, up=False):
    """The dots of m go to and fro, row by row, not at all at row a and all of it at row b. up: columns go up and down instead."""
    if up: return wave(o.transpose(1, 0, 2), m.T, amp, per, ph, a, b).transpose(1, 0, 2)
    ys = np.where((m & (o[..., 3] > 0)).any(1))[0]
    if not len(ys): return o.copy()
    a = ys[0] if a is None else a; b = ys[-1] if b is None else b; p = part(o, m); q = part(o, ~m); r = np.zeros_like(o); W = o.shape[1]
    for y in ys:
        g = max(0, min(1, (y - a) / ((b - a) or 1))); s = R(amp * g * np.sin((y / per + ph) * 2 * np.pi)); r[y, max(0, s):W + min(0, s)] = p[y, max(0, -s):W + min(0, -s)]
    # nothing opens up between the part and the rest of them
    hole = m & (o[..., 3] > 0) & (r[..., 3] == 0) & (q[..., 3] == 0) & (nd.uniform_filter((q[..., 3] > 0).astype(float), 3) > .3); q[hole] = o[hole]
    return over(q, r)
def bigger(o):
    """Twice the size with the corners kept (so turning something doesn't chew it)."""
    k = o.astype(np.int64); v = (k[..., 0] << 24) | (k[..., 1] << 16) | (k[..., 2] << 8) | k[..., 3]; p = np.pad(v, 1); c = p[1:-1, 1:-1]; u, d, l, r = p[:-2, 1:-1], p[2:, 1:-1], p[1:-1, :-2], p[1:-1, 2:]
    q = np.zeros((v.shape[0] * 2, v.shape[1] * 2), np.int64); w = (u != d) & (l != r)
    q[::2, ::2] = np.where(w & (l == u), l, c); q[::2, 1::2] = np.where(w & (u == r), r, c); q[1::2, ::2] = np.where(w & (l == d), l, c); q[1::2, 1::2] = np.where(w & (d == r), r, c)
    return np.stack([(q >> 24) & 255, (q >> 16) & 255, (q >> 8) & 255, q & 255], -1).astype(np.uint8)
def turn(o, deg, x, y, m=None, behind=False, fill=True):
    """Turned about x, y (clockwise if it's more than nought): all of them, or the part m."""
    if m is not None:
        p = turn(part(o, m), deg, x, y); rest = heal(o, m & (o[..., 3] > 0)) if fill else part(o, ~m); return over(p, rest) if behind else over(rest, p)
    if not deg: return o.copy()
    k = 4; g = bigger(bigger(o)); H, W = o.shape[:2]; t = np.radians(deg); c, s = np.cos(t), np.sin(t); Y, X = np.mgrid[0:H, 0:W]; votes = []
    for j, i in ((.5, .5), (.3, .3), (.3, .7), (.7, .3), (.7, .7)):
        dx, dy = X + i - x - .5, Y + j - y - .5; a = ((c * dx + s * dy + x + .5) * k).astype(int); b = ((-s * dx + c * dy + y + .5) * k).astype(int); ok = (a >= 0) & (b >= 0) & (a < W * k) & (b < H * k); v = np.zeros((H, W, 4), np.uint8); v[ok] = g[b[ok], a[ok]]; votes.append(v)
    q = votes[0].copy(); V = np.stack(votes); on = (V[..., 3] > 0).sum(0); q[on < 2] = 0; need = (on >= 3) & (q[..., 3] == 0)
    for v in votes[1:]: n = need & (q[..., 3] == 0) & (v[..., 3] > 0); q[n] = v[n]
    return q
def bend(o, m, dx=0, dy=0, deg=0, at=(0, 0), reach=14, body=None):
    """The part m goes dx, dy (and turns), and what's next to it is drawn out after it, so nothing comes apart.
       body: dots that stay put however near they are."""
    H, W = o.shape[:2]; d = nd.distance_transform_edt(~m); w = np.clip(1 - d / reach, 0, 1); w = w * w * (3 - 2 * w)
    if body is not None: w = np.where(body & ~m, w * np.clip(nd.distance_transform_edt(body) / -reach + 1, 0, 1), w)
    Y, X = np.mgrid[0:H, 0:W].astype(float); sx, sy = X.copy(), Y.copy()
    for _ in range(7):
        q = nd.map_coordinates(w, [sy, sx], order=1, mode='nearest'); t = -np.radians(deg) * q; ax, ay = X - dx * q - at[0], Y - dy * q - at[1]; c, s = np.cos(t), np.sin(t); sx, sy = c * ax - s * ay + at[0], s * ax + c * ay + at[1]
    k = 4; g = bigger(bigger(o)); i = ((sx + .5) * k).astype(int); j = ((sy + .5) * k).astype(int); ok = (i >= 0) & (j >= 0) & (i < W * k) & (j < H * k); q = np.zeros_like(o); q[ok] = g[j[ok], i[ok]]; return q
def mixed(o, m, hexa, f):
    """The dots of m go some of the way to a colour."""
    q = o.copy(); n = m & (o[..., 3] > 0); q[n, :3] = np.clip(np.round(q[n, :3] * (1 - f) + np.array(hexc(hexa)[:3]) * f), 0, 255); return q
def lit(o, m, f):
    q = o.copy(); n = m & (o[..., 3] > 0); q[n, :3] = np.clip(np.round(q[n, :3] * f), 0, 255); return q
def shut(o, *eyes, line='1a1428'):
    """Eyes closed: (x, y, w, h[, lid]). The lid's the colour all round it, with a line where it meets."""
    q = o.copy()
    for x, y, w, h, *lid in eyes:
        ring = o[max(0, y - 2):y + h + 2, max(0, x - 2):x + w + 2].reshape(-1, 4); ring = ring[ring[:, 3] > 0]; L = lab(ring[:, :3])[:, 0]; c = hexc(lid[0])[:3] if lid and lid[0] else np.median(ring[(L >= np.percentile(L, 25)) & (L <= np.percentile(L, 80))][:, :3], 0) if len(ring) > 6 else [90, 80, 90]
        if w >= 9 and h >= 7: # a big one: a round lid with light on top of it, coming down to a curved line
            Y, X = np.mgrid[0:h, 0:w]; u, v = (X - (w - 1) / 2) / (w / 2 + .3), (Y - (h - 1) / 2) / (h / 2 + .3); e = np.hypot(u, v) < 1; low_ = .34 - .5 * u * u; a = q[y:y + h, x:x + w]; e &= a[..., 3] > 0; c = np.array(c, float); b = (np.tile(BAYER, (h // 4 + 1, w // 4 + 1))[:h, :w] + .5) / 16 - .5
            k = (-v - .35 * u) + .25 * b; a[e, :3] = np.clip(c, 0, 255); a[e & (k > .42), :3] = np.clip(c * 1.28 + 6, 0, 255); a[e & (k < -.2), :3] = c * .76; a[e & (np.abs(v - low_) < 1.05 / (h / 2)), :3] = hexc(line)[:3]; continue
        m = q[y:y + h, x:x + w, 3] > 0; q[y:y + h, x:x + w][m, :3] = c; r = y + min(h - 1, R(h * .6)); n = q[r, x:x + w, 3] > 0; q[r, x:x + w][n, :3] = hexc(line)[:3]
    return q
def edge(m): return m & ~nd.binary_erosion(m)
def rng(*k): return np.random.default_rng(abs(hash(k)) % (2 ** 32) if not all(isinstance(v, int) for v in k) else list(k))
def specks(o, pts, cols):
    q = o.copy(); H, W = q.shape[:2]
    for (x, y), c in zip(pts, cols):
        x, y = R(x), R(y)
        if 0 <= x < W and 0 <= y < H: q[y, x] = hexc(c)
    return q
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]])
def screen(o, v):
    """Fewer of their dots, evenly: v from 0 (none) to 1 (all). v may be a number for every dot."""
    H, W = o.shape[:2]; b = (np.tile(BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W] + .5) / 16; q = o.copy(); q[~(b < v)] = 0; return q

class Pup:
    """Somebody with one drawing. acts() makes the lot: idle, wind, attack, hurt, trick, sleep, fall."""
    L, T, Rt = 40, 30, 40
    def __init__(s, o, eyes=(), rows=None, k=None, breath=1, parts=None, line='1a1428', strike=None, trick=None, floats=0, fall=None, room=None, wind=None, u=1):
        s.u = u; eyes = [(R(x * u), R(y * u), R(w * u), R(h * u), *r) for x, y, w, h, *r in eyes] if u != 1 else eyes; rows = tuple(R(v * u) for v in rows) if rows and u != 1 else rows
        if room: s.L, s.T, s.Rt = room
        s.o = pad(o, s.L, s.T, s.Rt); s.w, s.h = o.shape[1], o.shape[0]; s.eyes = [(x + s.L, y + s.T, *r) for x, y, *r in eyes]; a, b = rows or (R(s.h * .35), R(s.h * .8)); s.rows = (a + s.T, b + s.T); s.k = k or max(3, R(s.h * .11)); s.breath = breath; s.parts = parts; s.line = line; s.strike = strike; s.trick = trick; s.floats = floats; s.fallen = fall; s.windup = wind
    def poly(s, *p): return poly(s.o.shape, *[(x * s.u + s.L, y * s.u + s.T) for x, y in p])
    def box(s, x, y, w, h): return box(s.o.shape, R(x * s.u) + s.L, R(y * s.u) + s.T, R(w * s.u), R(h * s.u))
    def at(s, x, y): return x * s.u + s.L, y * s.u + s.T
    def base(s, ph=0., closed=False):
        o = s.parts(s, s.o, ph) if s.parts else s.o.copy(); return shut(o, *s.eyes, line=s.line) if closed and s.eyes else o
    def low(s, o, n): return drop(o, n, *s.rows)
    def idle(s, n=8):
        out = []
        for i in range(n):
            ph = i / n; o = s.base(ph, i == n - 2)
            if s.floats: o = slide(o, 0, -R(s.floats * (.5 - .5 * np.cos(ph * 2 * np.pi))))
            else: o = s.low(o, R(s.breath * (.5 - .5 * np.cos(ph * 2 * np.pi))))
            out.append(o)
        return out
    def wind(s):
        if s.windup: return s.windup(s)
        return [lean(s.low(s.base(.2), 1), s.k * .5), lean(s.low(s.base(.4), 2 + s.h // 40), s.k)]
    def attack(s):
        if s.strike: return s.strike(s)
        k = s.k; return [slide(lean(s.low(s.base(.6), -1), -k * .7), -3), slide(lean(s.low(s.base(.7), -1), -k * 1.4), -7), slide(lean(s.low(s.base(.8), 1), -k), -5), lean(s.base(.9), -k * .3)]
    def hurt(s): return [slide(lean(s.low(s.base(.3, True), 1), s.k * .9), 2), lean(s.base(.4, True), s.k * .4)]
    def tricks(s):
        if s.trick: return s.trick(s)
        return [s.low(s.base(.2), 3), slide(s.low(s.base(.5), -2), 0, -4), s.low(s.base(.8), 1)]
    def sleep(s):
        o = s.base(0, True); f = s.floats and s.floats // 2; return [slide(s.low(o, 2 if not s.floats else 0), 0, f), slide(s.low(s.base(.25, True), 3 if not s.floats else 0), 0, f), slide(s.low(s.base(.5, True), 3 if not s.floats else 1), 0, f), slide(s.low(s.base(.75, True), 2 if not s.floats else 1), 0, f)]
    def fall(s):
        if s.fallen: return s.fallen(s)
        h = s.h; o = s.base(.3, True); return [slide(lean(s.low(o, 1), s.k), 2), slide(lean(s.low(o, R(h * .12)), s.k * 1.3), 3), slide(lean(drop(o, R(h * .3), s.T + R(h * .12), s.T + R(h * .9)), s.k * .8), 3), slide(drop(o, R(h * .45), s.T + R(h * .08), s.T + R(h * .92)), 3)]
    def acts(s, **more):
        F = []; A = {}
        for name, fr in [('idle', s.idle()), ('wind', s.wind()), ('attack', s.attack()), ('hurt', s.hurt()), ('trick', s.tricks()), ('sleep', s.sleep()), ('fall', s.fall()), *[(k, v(s) if callable(v) else v) for k, v in more.items()]]:
            A[name] = [len(F), len(fr)]; F += fr
        A['idle'] += [6]; A['sleep'] += [2]
        return F, A
    def add(s, pack, key, ax=None, b=None, foot=0, **more):
        """ax: the column they stand on, in the drawing's own dots."""
        F, A = s.acts(**more); pack.add(key, F, s.L + (R(s.w / 2) if ax is None else ax), s.T + s.h - 1 + foot, acts=A)
        if b: pack.boxes = {**getattr(pack, 'boxes', {}), key: b}
        return F, A
def topple(s, way=1, x=None):
    """Goes over like a tree, and lies there."""
    x = s.L + (R(s.w * (.7 if way > 0 else .3)) if x is None else x); y = s.T + s.h - 1; o = s.base(.3, True); out = []
    for d in (14, 38, 68, 88):
        q = turn(pad(o, 60, 40, 60, 60), d * way, x + 60, y + 40); ys = np.where(q[..., 3].any(1))[0]; q = slide(q, 0, y + 40 - ys[-1]); out.append(q[40:40 + o.shape[0], 60:60 + o.shape[1]])
    return out

def sheets(name, items, own=('wee/', 'big/'), wide=1024):
    """Writes the drawings: a picture each for the ones in a fight (they load when they're wanted), one between them for the rest, and one list.
       items: {key: (frames, ax, ay, acts, extra)}."""
    import json, os; from PIL import Image; from lift import OUT, Pack; from dress import dress, OWN
    items = {k: (dress("map-twokings" if k == "map/twokings" else k.split("/")[-1], v[0]), *v[1:]) for k, v in items.items()}
    def lay(sheet, group):
        P = Pack(sheet); P.name = sheet; cells = {}; at = {}
        for key, (fr, *_ ) in group.items():
            for i, f in enumerate(fr):
                ys, xs = np.where(f[..., 3] > 0)
                if len(ys): cells[key, i] = (f[ys.min():ys.max() + 1, xs.min():xs.max() + 1], int(xs.min()), int(ys.min()))
        uniq = {(c.shape, c.tobytes()): c for c, _, _ in cells.values()}; order = sorted(uniq.items(), key=lambda e: (-e[1].shape[0], -e[1].shape[1])); area = sum((c.shape[0] + 1) * (c.shape[1] + 1) for _, c in order); W = min(2048, max(max(c.shape[1] for _, c in order), int(np.sqrt(area) * 1.12))); x = y = row = 0
        for q, c in order:
            h, w = c.shape[:2]
            if x + w > W: x = 0; y += row + 1; row = 0
            at[q] = (x, y); x += w + 1; row = max(row, h)
        im = np.zeros((y + row, W, 4), np.uint8)
        for q, (a, b) in at.items(): c = uniq[q]; im[b:b + c.shape[0], a:a + c.shape[1]] = c
        out = {}
        for key, (fr, ax, ay, acts, extra) in group.items():
            qs = []
            for i in range(len(fr)):
                if (key, i) not in cells: qs.append([0, 0, 1, 1, 0, 0]); continue
                c, ox, oy = cells[key, i]; qs.append([*map(int, at[c.shape, c.tobytes()]), c.shape[1], c.shape[0], ox, oy])
            out[key] = dict(s=sheet, d=1, w=int(fr[0].shape[1]), h=int(fr[0].shape[0]), ax=int(ax), ay=int(ay), f=len(fr), k='b' if key.startswith(own) else 'm', q=qs, **({'acts': acts} if acts else {}), **({'own': 1} if key.startswith(own) and key.split('/')[1] in OWN else {}), **(extra or {}))
        v = im.astype(np.uint32); v = (v[..., 0] << 24) | (v[..., 1] << 16) | (v[..., 2] << 8) | v[..., 3]; v[im[..., 3] == 0] = 0; u, idx = np.unique(v, return_inverse=True)
        if len(u) <= 256: # few enough to be a list of colours, which is a third of the size
            i = Image.fromarray(idx.reshape(v.shape).astype(np.uint8), 'P'); i.putpalette([b for c in u for b in ((int(c) >> 24) & 255, (int(c) >> 16) & 255, (int(c) >> 8) & 255)]); i.save(OUT + sheet + '.png', optimize=True, transparency=bytes([0 if int(c) & 255 == 0 else 255 for c in u]))
        else: Image.fromarray(im).save(OUT + sheet + '.png', optimize=True)
        return out, os.path.getsize(OUT + sheet + '.png'), len(u)
    # what's there already and isn't ours to write stays exactly as it is (other hands write in the same list)
    path = OUT + name + '.json'; there = lambda: json.load(open(path)) if os.path.exists(path) else {}
    def back(e):
        im = np.array(Image.open(OUT + e['s'] + '.png').convert('RGBA')); fr = []
        for x, y, w, h, ox, oy in e['q']: q = np.zeros((e['h'], e['w'], 4), np.uint8); q[oy:oy + h, ox:ox + w] = im[y:y + h, x:x + w]; fr.append(q)
        return fr, e['ax'], e['ay'], e.get('acts'), {k: v for k, v in e.items() if k not in ('s', 'd', 'w', 'h', 'ax', 'ay', 'f', 'k', 'q', 'acts')}
    L = {}; total = 0; rest = {}
    for key, it in items.items():
        if key.startswith(own): o, s, n = lay(f"{name}-{key.split('/')[1]}", {key: it}); L.update(o); total += s
        else: rest[key] = it
    if rest: # one picture between them: the ones we haven't got come back out of it first
        rest = {**{k: back(e) for k, e in there().items() if not k.startswith(own) and k not in rest}, **rest}; o, s, n = lay(name, rest); L.update(o); total += s; print(name, 'shared', s // 1024, 'KB', n, 'colours')
    D = there(); D.update(L); json.dump(D, open(path, 'w'), separators=(',', ':')); print(name, len(L), 'of', len(D), 'drawings', total // 1024, 'KB')

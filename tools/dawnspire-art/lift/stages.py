"""Where a fight happens: his scenes, taken apart and put together again for the fight's window. 1280 by 680 dots, the ground from row 380."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lift import *
from busts import up2, tone, slim, hue, ramp, recol
_p = {}
def pict(n, s=4.0, ox=0, oy=0, k=120, box=None):
    """A whole scene as dots, s of its pixels to one: each takes the colour most of its square has, out of k."""
    key = (n, s, ox, oy, k, box); f = f'/tmp/lift-pict-{n}-{s}-{ox}-{oy}-{k}-{"_".join(map(str, box or []))}.npy'
    if key in _p: return _p[key].copy()
    try: o = np.load(f)
    except Exception:
        a = sheet(n); a = a[box[1]:box[3], box[0]:box[2]] if box else a; H, W = a.shape[:2]; w, h = int((W - ox) / s), int((H - oy) / s); N = 4; u = (np.arange(N) + .5) / N
        gx = np.clip((ox + (np.arange(w)[:, None] + u[None]) * s).ravel().astype(int), 0, W - 1); gy = np.clip((oy + (np.arange(h)[:, None] + u[None]) * s).ravel().astype(int), 0, H - 1); P = a[np.ix_(gy, gx)]
        L = lab(P); rng = np.random.default_rng(3); fl = L.reshape(-1, 3); c, _ = kmeans2(fl[rng.choice(len(fl), 22000, replace=False)], k, iter=14, minit='++', seed=3); near = np.concatenate([((fl[i:i + 40000, None] - c[None]) ** 2).sum(-1).argmin(1) for i in range(0, len(fl), 40000)])
        px = P.reshape(-1, 3); cols = np.stack([np.bincount(near, px[:, j], k) for j in range(3)], 1) / np.maximum(np.bincount(near, minlength=k), 1)[:, None]
        cells = near.reshape(h, N, w, N).transpose(0, 2, 1, 3).reshape(h, w, -1); v = np.zeros((h, w, k), np.uint8); wt = np.outer([2, 3, 3, 2], [2, 3, 3, 2]).ravel()
        for q in range(N * N): np.add.at(v, (np.arange(h)[:, None], np.arange(w)[None], cells[..., q]), wt[q])
        o = np.zeros((h, w, 4), np.uint8); o[..., :3] = np.round(cols[v.argmax(-1)]); o[..., 3] = 255; np.save(f, o)
    _p[key] = o; return o.copy()
def look(o, path, up=1):
    c = Image.new('RGB', (o.shape[1], o.shape[0]), (255, 0, 255)); i = Image.fromarray(o); c.paste(i, (0, 0), i); c.resize((c.width * up, c.height * up), 0).save(path)

def xy(o): return np.meshgrid(np.arange(o.shape[1]), np.arange(o.shape[0]))
def under(o, pts):
    """True below a line drawn through these points."""
    X, Y = xy(o); return Y >= np.interp(X, [p[0] for p in pts], [p[1] for p in pts])
def nosky(o, pts, green=(), boxes=(), dark=30, bits=12):
    """Land only. Above the line pts it's sky, but for what's green or dark inside the boxes `green` (trees), and everything inside `boxes`."""
    L = lab(o[..., :3]); X, Y = xy(o); keep = under(o, pts)
    for x, y, w, h in green: k = (X >= x) & (X < x + w) & (Y >= y) & (Y < y + h); keep |= k & (((L[..., 1] < -1.2) & (L[..., 2] > 1.5)) | (L[..., 0] < dark) | ((L[..., 2] > 2.5) & (L[..., 0] < 58) & (L[..., 1] < 4)))
    for x, y, w, h in boxes: keep |= (X >= x) & (X < x + w) & (Y >= y) & (Y < y + h)
    l, n = nd.label(keep, np.ones((3, 3))); s = nd.sum(keep, l, range(1, n + 1)); keep &= ~np.isin(l, 1 + np.where(s < bits)[0]); o = o.copy(); o[~keep] = 0; return o

def _path(E):
    """The cheapest way down a field of costs, one step to the side at most."""
    H, W = E.shape; C = E.copy(); B = np.zeros((H, W), int)
    for y in range(1, H):
        a = np.pad(C[y - 1], 1, constant_values=1e9); t = np.stack([a[:-2], a[1:-1], a[2:]]); B[y] = t.argmin(0) - 1; C[y] += t.min(0)
    p = np.zeros(H, int); p[-1] = C[-1].argmin()
    for y in range(H - 2, -1, -1): p[y] = np.clip(p[y + 1] + B[y + 1][p[y + 1]], 0, W - 1)
    return p
def diff(a, b):
    d = np.abs(lab(a[..., :3]) - lab(b[..., :3])).sum(-1); m, n = a[..., 3] > 0, b[..., 3] > 0; return np.where(m & n, d, np.where(m | n, 40, 0))
def even(o, size=14, k=.85):
    """The same ground with no big patches of light and shade in it, so any piece goes with any other."""
    c = o[..., :3].astype(float); g = np.stack([nd.gaussian_filter(c[..., j], size) for j in range(3)], -1); q = o.copy(); q[..., :3] = np.clip(np.round(c * (1 - k + k * c.mean((0, 1)) / np.maximum(g, 8))), 0, 255); return q
def beside(a, b, lap):
    """Two scenes of the same height side by side, joined where they differ least."""
    p = _path(nd.uniform_filter(diff(a[:, -lap:], b[:, :lap]), 3) + .5); X = np.arange(lap)[None]; m = X < p[:, None]; o = np.concatenate([a, b[:, lap:]], 1); o[:, a.shape[1] - lap:a.shape[1]] = np.where(m[..., None], a[:, -lap:], b[:, :lap]); return o
def above(a, b, lap): return beside(a.transpose(1, 0, 2), b.transpose(1, 0, 2), lap).transpose(1, 0, 2)
def at_height(o, h, y):
    """The scene in a taller picture, its top row at y."""
    q = np.zeros((h, o.shape[1], 4), np.uint8); a = max(0, y); b = min(h, y + o.shape[0]); q[a:b] = o[a - y:b - y]; return q
def quilt(src, w, h, top=None, n=44, lap=14, tries=70, seed=5):
    """More of the same ground, made of patches of it laid so that the joins can't be seen. top: rows already there, which it has to go on from."""
    rng = np.random.default_rng(seed); S = np.asarray(src); used = np.zeros(S.shape[:2]); sh, sw = S.shape[:2]; st = n - lap; o = np.zeros((h + n, w + n, 4), np.uint8); LS = lab(S[..., :3]); LO = np.zeros((h + n, w + n, 3)); have = np.zeros((h + n, w + n), bool)
    if top is not None: t = top.shape[0]; o[:t, :w] = top; LO[:t, :w] = lab(top[..., :3]); have[:t, :w] = top[..., 3] > 0
    for y in range(0 if top is None else max(0, top.shape[0] - lap), h, st):
        for x in range(0, w, st):
            H_ = have[y:y + n, x:x + n]; T = LO[y:y + n, x:x + n]; best = None; c_ = max(1, H_.sum())
            for t_ in range(tries * 12):
                if t_ >= tries and best: break
                j, i = rng.integers(0, max(1, sh - n + 1)), rng.integers(0, sw - n + 1); P = LS[j:j + n, i:i + n]
                if (S[j:j + n, i:i + n, 3] == 0).any(): continue
                e = ((np.abs(P - T).sum(-1) * H_).sum() / c_ if H_.any() else 0) + used[j:j + n, i:i + n].mean() * 5
                if best is None or e < best[0]: best = (e, j, i)
            _, j, i = best; used[j + n // 4:j + n - n // 4, i + n // 4:i + n - n // 4] += 1; P = S[j:j + n, i:i + n]; E = np.abs(LS[j:j + n, i:i + n] - T).sum(-1); m = np.ones((n, n), bool)
            if H_[:, :lap].all(): p = _path(E[:, :lap] + .1); m &= np.arange(n)[None] >= p[:, None]
            if H_[:lap].all(): p = _path(E[:lap].T + .1); m &= np.arange(n)[:, None] >= p[None]
            m |= ~H_; o[y:y + n, x:x + n][m] = P[m]; LO[y:y + n, x:x + n][m] = LS[j:j + n, i:i + n][m]; have[y:y + n, x:x + n] = True
    return o[:h, :w]
def light(o, gain=(1, 1, 1), sat=1., lift=0., m=None):
    """Another hour: every colour through the same glass, then a little more or less of it."""
    c = o[..., :3].astype(float) * np.array(gain) + lift * 255; g = c @ [.3, .59, .11]; c = g[..., None] + (c - g[..., None]) * sat; q = o.copy(); q[..., :3] = np.clip(np.round(c), 0, 255) if m is None else np.where(m[..., None], np.clip(np.round(c), 0, 255), o[..., :3]); return q
def alike(o, to, k=1.):
    """One scene's colours leaning towards another's: the same middle and spread."""
    a, b = o[..., 3] > 0, to[..., 3] > 0; A, B = o[a][:, :3].astype(float), to[b][:, :3].astype(float); q = o.copy(); q[a, :3] = np.clip(np.round(A + k * ((A - A.mean(0)) / A.std(0) * B.std(0) + B.mean(0) - A)), 0, 255); return q
def bleed(o, least=79, far=26, where=None):
    """Scraps of sky left along the top of the land go too: anything pale that touches the open air."""
    L = lab(o[..., :3])[..., 0]; pale = (o[..., 3] > 0) & (L > least); air = o[..., 3] == 0
    if where is not None: pale &= where
    grow = air.copy()
    for _ in range(far): grow |= nd.binary_dilation(grow) & pale
    o = o.copy(); o[grow] = 0; m = o[..., 3] > 0; l, n = nd.label(m, np.ones((3, 3))); s = nd.sum(m, l, range(1, n + 1)); o[np.isin(l, 1 + np.where(s < 9)[0])] = 0; return o
def noise(w, h, size, seed=1):
    g = np.random.default_rng(seed).random((h // size + 3, w // size + 3)); return np.clip(nd.zoom(g, size, order=3)[:h, :w], 0, 1)
W_, H_, LINE = 1280, 680, 380
def edge(o, m, c, k=.62):
    """A dark lip along the upper edge of whatever lies on something."""
    e = m & ~nd.binary_erosion(m, iterations=1); q = o.copy(); q[e, :3] = np.round(q[e, :3] * k); return q
def road(o, y0, path, sample, seed=3, rough=9, was=None):
    """The road goes on down to the bottom: path gives its middle and half its width by row; its dots come out of a sample of it."""
    H, W = o.shape[:2]; y0 -= 14; p = quilt(sample, W, H - y0, top=(o if was is None else was)[y0:y0 + 14], n=min(40, sample.shape[0] - 1), lap=14, seed=seed); Y = np.arange(y0, H); cx, half = path(Y); n = noise(W, H - y0, 7, seed) - .5; X = np.arange(W)[None]; m = np.abs(X - cx[:, None]) + n * rough * 2 * np.clip((Y - y0) / 12, 0, 1)[:, None] < half[:, None]; q = o.copy(); part = q[y0:]; part[m] = p[m]; d = nd.binary_dilation(m, iterations=2) & ~m & (n > -.1); part[d, :3] = np.round(part[d, :3] * .66); q[y0:] = part; return q
def save(o, name, n=128):
    """Out of few colours, and small."""
    Image.fromarray(o).save(OUT + name + '.png'); slim(OUT + name + '.png', n)
def spread_ground(o, src, seed=5, n=46, lap=16, top=None):
    """Fills what's open below the scene with more of the ground in src."""
    a = o[..., 3] > 0; last = np.array([np.where(a[:, x])[0].max() if a[:, x].any() else 0 for x in range(o.shape[1])]).min() + 1; g = quilt(src, o.shape[1], H_ - last + lap + 8, top=o[last - lap - 8:last], n=n, lap=lap, seed=seed); q = o.copy(); q[last - lap - 8:] = g; return q

def barley():
    a = nosky(pict('80'), [(0, 102), (25, 104), (60, 118), (230, 128), (250, 122), (300, 128), (330, 130), (372, 132), (395, 122), (470, 124), (500, 130), (530, 128), (550, 118), (572, 122)], green=[(58, 36, 170, 140)], boxes=[(404, 86, 20, 40)])
    L = lab(a[..., :3]); X, Y = xy(a); t = (X >= 403) & (X < 425) & (Y < 124); a[t & ((L[..., 2] > -1.2) | (L[..., 0] > 76))] = 0; a = bleed(a); plain = a.copy(); plain[(X > 398) & (X < 430) & (Y < 122)] = 0
    c = np.concatenate([a], 1); left = plain[:, 160:572]; right = plain[:, 190:572][:, ::-1]; w = beside(beside(left, c, 60), np.concatenate([a[:, -1:][:, ::-1], right], 1)[:, 1:], 2); x0 = (w.shape[1] - W_) // 2; w = w[:, x0:x0 + W_]; o = at_height(w, H_, 205)
    g = np.concatenate([even(pict('80')[178:262, :80]), even(pict('80')[178:262, 390:572])], 1); was = o.copy(); o = spread_ground(o, g); mid = (left.shape[1] - 60 - x0)
    o = road(o, 474, lambda y: (66 - (y - 474) * .5, 74 + (y - 474) * .4), pict('80')[205:272, 190:318], was=was, seed=8); o = road(o, 474, lambda y: (1222 + (y - 474) * .4, 56 + (y - 474) * .4), pict('80')[205:272, 190:318], was=was, seed=9)
    return road(o, 474, lambda y: (mid + 236 - (y - 474) * .32, 100 + (y - 474) * .55), pict('80')[205:272, 190:318], was=was)

def ground_below(o, y, src, seed=5, n=46, lap=16):
    """From row y down, all new ground out of src, going on from what's above."""
    q = o.copy(); q[y:] = 0; g = quilt(src, o.shape[1], H_ - y + lap + 4, top=o[y - lap - 4:y], n=n, lap=lap, seed=seed); q[y - lap - 4:] = g; return q
def patch(o, x, y, w, h, src, seed=2):
    """Something taken out of a picture, and the ground it stood on put back."""
    g = quilt(src, w, h, n=min(30, src.shape[0] - 1), lap=10, seed=seed); a = o[y:y + h, x:x + w]; Y, X = np.mgrid[:h, :w]; m = (((X - w / 2) / (w / 2)) ** 2 + ((Y - h / 2) / (h / 2)) ** 2 + (noise(w, h, 6, seed) - .5) * .5) < .92; a[m] = g[m]; return o
def sides(c, left, right, lap=50):
    """The scene in the middle of 1280, with left pieces and right ones out to the edges, round and round till it's wide enough."""
    o = c; x = 0; half = W_ // 2 - c.shape[1] // 2; i = 0
    while x < half: p = left[i % len(left)]; o = beside(p, o, lap); x += p.shape[1] - lap; i += 1
    i = 0
    while o.shape[1] < x + c.shape[1] // 2 + W_ // 2: o = beside(o, right[i % len(right)], lap); i += 1
    a = x + c.shape[1] // 2 - W_ // 2; return o[:, a:a + W_], x - a
def samples(*ps):
    """Bits of ground from here and there, for quilt to choose from. No patch goes over a gap."""
    h = max(p.shape[0] for p in ps); q = []
    for p in ps: a = np.zeros((h, p.shape[1] + 1, 4), np.uint8); a[:p.shape[0], :p.shape[1]] = even(p); q.append(a)
    return np.concatenate(q, 1)
F = lambda o: o[:, ::-1]
def arches():
    a = pict('79'); g = a[88:166, 262:322].copy(); Y, X = np.mgrid[:78, :74]; m = ((X - 37) / 33) ** 2 + ((Y - 42) / 36) ** 2 + (noise(74, 78, 6, 3) - .5) * .5 < .9; src = beside(g, F(g), 46)[:, :74]; b = a[88:166, 320:394]; b[m] = src[m]  # no gateway in the middle of it
    w, x = sides(a, [a], [a], 90); o = at_height(w, H_, 196); up = quilt(a[:44][::-1], W_, 196 + 12, top=o[196:208][::-1], n=40, lap=12)[::-1]; o[:196] = up[:196]
    for y0, y1, k in ((0, 150, .72), (0, 100, .7), (0, 56, .6), (0, 20, .5)):  # it gets darker, higher up
        q = o[y0:y1 + 24]; b_ = np.tile(__import__('busts').BAY, (q.shape[0] // 4 + 1, W_ // 4 + 1))[:q.shape[0], :W_]; n_ = noise(W_, q.shape[0], 22, y1 + 1) * 30; t = b_ > (np.arange(q.shape[0])[:, None] + n_ - y1) / 24; q[t] = light(q, (k, k, k * 1.06))[t]
    was = o.copy(); o = ground_below(o, 452, np.concatenate([even(a[212:270, :130]), even(a[212:270, 440:572])], 1), n=44); st = even(a[222:272, 190:390])
    for m_ in (-482, 482): o = road(o, 452, lambda y: (x + 300 + m_ + np.sign(m_) * (y - 452) * .5, 90 + (y - 452) * .4), st, was=was, rough=12, seed=6)
    return road(o, 452, lambda y: (x + 300 + 0 * y, 104 + (y - 452) * .7), st, was=was, rough=12)
def dunes():
    sun = lambda o: light(o, (1.12, 1.3, 1.24), .98, -.02); a = sun(pict('84')); floor_ = even(a[272:320, 200:340]); sand = even(sun(alike(pict('82')[252:334, 14:150], pict('84')[84:140, 330:448]))); a = nosky(a, [(0, 96), (30, 92), (60, 90), (75, 94), (95, 92), (112, 100), (138, 104), (200, 106), (240, 100), (280, 104), (284, 92), (304, 92), (308, 104), (340, 100), (372, 88), (410, 84), (448, 82)], green=[(236, 104, 90, 60)])
    far = pict('82')[96:136].copy(); far = alike(far, pict('84')[86:140, 372:448]); far = sun(far); far = nosky(far, [(0, 10), (40, 12), (75, 18), (100, 10), (125, 8), (150, 14), (200, 14), (240, 14), (300, 16), (340, 14), (370, 10), (392, 8), (420, 12), (448, 14)]); e = np.zeros((336, 448, 4), np.uint8); e[84:84 + 40] = far; e[118:] = quilt(sand, 448, 218, top=None, n=44)
    j = quilt(sand, 448, 30, top=e[104:118], n=30, lap=12); e[104:134] = j; w, x = sides(a, [e], [F(e)], 70); o = at_height(w, H_, 142); was = o.copy(); o = ground_below(o, 470, sand, n=44)
    return road(o, 470, lambda y: (x + 236 + 0 * y, 150 + (y - 470) * .5), floor_, was=was, rough=12)
def shore():
    a = light(pict('86'), (1.14, 1.2, 1.12), 1.08, -.02); sand = even(a[284:336, 110:238]); patch(a, 98, 204, 118, 80, sand); sea = a[134:]; L = lab(sea[..., :3]); X, Y = xy(sea); k = (L[..., 1] > .6) & (X > 280) & (L[..., 2] < 2.2) & ((Y < 46) | (Y > 60)); pal = ramp('5a9cc8 74b4d6 96cce0 c4e6ec'); sea[..., :3][k] = pal[np.clip(((L[..., 0][k] - 55) / 9).astype(int), 0, 3)]
    a = nosky(a, [(0, 96), (60, 100), (100, 104), (140, 110), (190, 120), (222, 126), (330, 134), (335, 128), (372, 130), (400, 134), (448, 135)], green=[(0, 0, 124, 120)], boxes=[(222, 100, 92, 40)]); L = lab(a[..., :3]); X, Y = xy(a); a[(Y < 134) & (X >= 212) & (L[..., 0] > 62) & (L[..., 1] > 1.4)] = 0
    w, x = sides(a, [F(a[:, 34:]), a], [a], 34); return ground_below(at_height(w, H_, 150), 478, sand, n=42)
def hedges():
    f = pict('87'); a = nosky(f, [(0, 120), (30, 128), (70, 128), (140, 146), (200, 158), (262, 140), (300, 128), (448, 120)], green=[(0, 78, 60, 60)]); L = lab(f[..., :3]); X, Y = xy(f); t = (X > 268) & (X < 322) & (Y > 6) & (Y < 132) & (L[..., 0] < 63); l, n = nd.label(t, np.ones((3, 3))); z = nd.sum(t, l, range(1, n + 1)); t = l == 1 + z.argmax(); a = bleed(a, 80); plain = a[:, 54:].copy(); a[t] = f[t]; a = a[:, 54:]
    p2 = plain[:, 150:]; w, x = sides(a, [F(p2), p2], [F(p2), p2], 40); x -= 54; o = at_height(w, H_, 128); was = o.copy(); g = samples(f[284:334, 0:74], f[284:334, 8:80]); o = ground_below(o, 455, g, n=44); st = even(f[290:336, 110:230])
    return road(o, 455, lambda y: (x + 150 + (y - 455) * .75, 92 + (y - 455) * .42), st, was=was, rough=6)
def hill():
    a = pict('89'); v = a[:, :178]; s_ = a[:, 332:]; w, x = sides(a, [v, F(s_), F(v)], [v, s_, F(v)], 40); o = at_height(w, H_, 122); s = np.load('/tmp/stage-sky-night.npy'); o[:122 + 14] = np.where((np.tile(__import__('busts').BAY, (34, 320))[:136, :W_] < (136 - np.arange(136)[:, None]) / 14)[..., None], s[40:176], o[:136])
    was = o.copy(); g = samples(a[264:298, 0:68], a[300:334, 98:170], a[300:334, 376:412]); o = ground_below(o, 450, g, n=32, lap=12); return road(o, 450, lambda y: (x + 215 + 0 * y, 132 + (y - 450) * .7), even(a[286:336, 130:300]), was=was, rough=6)
# ---- indoors: his rooms, seen from the same place, with their walls made tall enough to stand in front of
BAY = __import__('busts').BAY
rm = lambda n, x0, y0, x1, y1: pict(n, 3.0)[y0:y1, x0:x1].copy()
def bricks(w, h, like=None, seed=2):
    """The tower's wall (43), as much as it takes, in the colours of another."""
    a, b = even(rm('43', 98, 74, 165, 218), 16, .8), even(rm('43', 270, 74, 336, 218), 16, .8); b = alike(b, a); g = np.concatenate([a, np.zeros((144, 1, 4), np.uint8), b], 1); o = quilt(g, w, h, n=48, lap=16, seed=seed); return o if like is None else alike(o, like)
def dusk_up(o, steps, seed=3):
    """Darker towards the top, in dots. steps: (row where it starts, how dark)."""
    for y1, k in steps: q = o[:y1 + 26]; b = np.tile(BAY, (q.shape[0] // 4 + 1, o.shape[1] // 4 + 1))[:q.shape[0], :o.shape[1]]; t = b > (np.arange(q.shape[0])[:, None] + noise(o.shape[1], q.shape[0], 22, seed + y1) * 24 - y1) / 24; q[t] = light(q, (k, k, k * 1.05))[t]
    return o
def thing(n, box, cond, grow=1, least=.05, s=3.0, solid=True):
    """One thing out of a room: the dots cond picks (light, green to red, blue to yellow), what they close in, and the line round it."""
    x0, y0, x1, y1 = box; o = pict(n, s)[y0:y1, x0:x1].copy(); L = lab(o[..., :3]); m = cond(L[..., 0], L[..., 1], L[..., 2]); m = nd.binary_closing(np.pad(m, 4), iterations=2)[4:-4, 4:-4]
    if solid: m = nd.binary_fill_holes(m)
    l, k = nd.label(m, np.ones((3, 3))); z = nd.sum(m, l, range(1, k + 1)); m = np.isin(l, 1 + np.where(z > z.max() * least)[0]); d = nd.binary_dilation(m, iterations=grow) & (L[..., 0] < 36) if grow else m; o[~(m | d)] = 0; return trim(o)
warm = lambda L, a, b: (b > 3.5) | ((a > 4) & (b > -2))
whole = lambda n, *b: rm(n, *b)
def shape(o, pts):
    from PIL import ImageDraw
    i = Image.new('1', (o.shape[1], o.shape[0])); ImageDraw.Draw(i).polygon([tuple(p) for p in pts], fill=1); o = o.copy(); o[~np.array(i)] = 0; return o
def foot(o, p, cx, y, flip=False): return stick(o, p, int(cx - p.shape[1] // 2), int(y - p.shape[0]), flip)
def glow(o, x, y, r, c=(255, 170, 70), k=.55, warm_=1.):
    """Light round a flame, in dots, on whatever's there."""
    Y, X = np.mgrid[:o.shape[0], :o.shape[1]]; d = np.hypot(X - x, (Y - y) * 1.15) / r; b = np.tile(BAY, (o.shape[0] // 4 + 1, o.shape[1] // 4 + 1))[:o.shape[0], :o.shape[1]]
    for lo, kk in ((1., .16), (.7, .16), (.42, .18)): m = (d < lo) & (b < (lo - d) / (lo * .55)) & (o[..., 3] > 0); q = o[m][:, :3].astype(float); o[m, :3] = np.clip(np.round(q * (1 + kk * k * 1.6) + np.array(c) * kk * k), 0, 255)
    return o
def seal(to=None):
    """The ring of light on the tower's wall."""
    o = rm('43', 163, 38, 270, 146); L = lab(o[..., :3]); m = (L[..., 2] < -7) & (L[..., 0] > 33); m = nd.binary_closing(m); o[~m] = 0; o = tidy(o); return recol(o, to) if to else o
def mirrored(p, w=None):
    """A piece of room in the middle, turned round and round to the sides."""
    w = w or W_; o = p; i = 0
    while o.shape[1] < w: q = F(p) if i % 2 == 0 else p; o = np.concatenate([q, o, q], 1); i += 1
    x = (o.shape[1] - w) // 2; return o[:, x:x + w]
def room(wall, floor_, base=374):
    o = np.zeros((H_, W_, 4), np.uint8); o[:base] = wall[:base]; o[base:] = floor_[:H_ - base]; k = o[base:base + 12]; b = np.tile(BAY, (3, W_ // 4)); t = b > (np.arange(12)[:, None]) / 13; k[t] = light(k, (.62, .62, .7))[t]; o[base - 2:base] = light(o[base - 2:base], (.55, .55, .62)); return o
def ledge(o, y, src):
    p = mirrored(src); o[y:y + p.shape[0]] = p; o[y + p.shape[0]:y + p.shape[0] + 3] = light(o[y + p.shape[0]:y + p.shape[0] + 3], (.6, .6, .68)); return o
TORCH = lambda: thing('47', (238, 14, 262, 42), warm, 1)
CANDLE = lambda: thing('37', (138, 262, 162, 292), lambda L, a, b: (L > 62) & (b > 4), 1, .1)
PLANT = lambda: thing('47', (238, 46, 262, 84), lambda L, a, b: (a < -3) | (b > 6) | (a > 5), 1, .1)
def great():
    like = light(rm('47', 116, 30, 170, 58), (1.08, 1.08, 1.08)); w = bricks(W_, 374, like); o = room(w, np.zeros((H_, W_, 4), np.uint8)); fl = quilt(samples(rm('47', 40, 300, 143, 344), rm('47', 40, 80, 140, 130), rm('47', 288, 300, 392, 344)), W_, H_ - 374, n=42, lap=12, seed=4); rug = rm('47', 189, 150, 243, 456)
    fl[:, 640 - 27:640 + 27] = rug[:H_ - 374]; o = room(w, fl); dusk_up(o, ((150, .72), (90, .7), (40, .6))); win = shape(rm('47', 82, 14, 110, 62), [(1, 47), (1, 40), (2, 38), (2, 14), (6, 5), (13, 1), (20, 5), (25, 14), (25, 38), (27, 40), (27, 47)]); ban = thing('47', (194, 0, 238, 56), warm, 1, .1)
    for x in range(-560, 561, 160):
        for d in (-56, 56): stick(o, win, 640 + x + d - 14, 236)
        if x % 320 == 0: foot(o, ban, 640 + x, 318)
        else: foot(o, ban, 640 + x, 300)
        for d in (-29, 29): glow(o, 640 + x + d, 292, 34, k=.4); foot(o, TORCH(), 640 + x + d, 312)
    st = thing('47', (146, 152, 172, 200), lambda L, a, b: (L < 62) & (b < 2.4), 1, .3)
    for x in (-190, -120, 120, 190, -330, 330, -470, 470, -560, 560): foot(o, PLANT() if abs(x) in (120, 470) else st, 640 + x, 396)
    return o
def vault():
    like = rm('41', 40, 22, 100, 48); w = bricks(W_, 374, like, 5); fl = quilt(samples(rm('41', 128, 186, 212, 270), rm('41', 146, 106, 190, 152), rm('41', 178, 438, 236, 506), rm('41', 262, 272, 306, 318)), W_, H_ - 374, n=44, lap=14, seed=7); o = room(w, fl); dusk_up(o, ((170, .7), (110, .66), (50, .5)))
    r1 = rm('41', 105, 18, 171, 65); r2 = rm('41', 193, 18, 328, 65); br = [thing('41', (x0, 84, x1, 115), warm, 1, .3) for x0, x1 in ((104, 126), (126, 148), (148, 171))]; cr = rm('41', 105, 62, 149, 86); well = thing('41', (14, 44, 100, 118), lambda L, a, b: (L > 40) | (b > 4), 2, .2)
    x = 0
    for x, p, y in ((-560, r2, 374), (-420, r1, 374), (-250, r2, 374), (-250, r2, 318), (-82, r1, 374), (92, r2, 374), (92, r2, 318), (270, r1, 374), (270, r1, 318), (440, r2, 374), (590, r1, 374)): foot(o, p, 640 + x, y)
    for x, k in ((-150, 0), (-128, 1), (-139, 2), (176, 1), (198, 2), (330, 0), (352, 1), (-330, 1), (-352, 0), (-500, 2), (520, 0)): foot(o, br[k], 640 + x, 398 if x != -139 else 408)
    foot(o, well, 640 - 9, 400); foot(o, cr, 640 + 385, 392); foot(o, cr, 640 - 460, 392)
    for (n, b), x, y in zip((('41', (190, 78, 242, 124)), ('41', (262, 232, 322, 278)), ('41', (276, 456, 336, 516)), ('41', (190, 324, 238, 370))), (-60, 120, -330, 380), (470, 560, 530, 480)): foot(o, thing(n, b, lambda L, a, c: c < -4.6, 1, .3), 640 + x, y)
    for x, y in ((-190, 392), (60, 390), (230, 396), (-400, 396), (480, 396)): glow(o, 640 + x, y - 10, 66, k=.5); foot(o, CANDLE(), 640 + x, y)
    return o
def spire():
    like = rm('37', 192, 24, 240, 38); w = alike(bricks(W_, 374, None, 8), rm('38', 60, 20, 330, 60)); a = rm('37', 26, 368, 180, 558); mid = np.concatenate([a[:, 60:], np.repeat(a[:, -1:], 64, 1), F(a[:, 60:])], 1); rug = rm('37', 180, 160, 250, 350); c = mid.shape[1] // 2; fl0 = mirrored(a[:, :150]); fl = fl0.copy(); L = lab(rug[..., :3]); rx = 640 - 35; m = (L[..., 2] < -9); fl[:190, rx:rx + 70][m] = rug[m]; full = np.zeros((H_, W_, 4), np.uint8); full[:190] = fl; full[190:380] = fl[::-1] if 0 else fl; o = room(w, full); dusk_up(o, ((160, .72), (100, .7), (45, .55)))
    sh = rm('37', 23, 20, 191, 91); case = shape(rm('37', 191, 38, 240, 107), [(1, 6), (5, 1), (43, 1), (47, 6), (47, 68), (1, 68)]); ban = thing('37', (24, 206, 62, 300), lambda L, a, b: (b < -9) | (b > 6), 1, .1)
    for x in (-111, 111, -279, 279, -447, 447, -615, 615): foot(o, sh, 640 + x, 376); foot(o, sh, 640 + x, 306) if abs(x) > 120 else None
    foot(o, case, 640, 398); glow(o, 640, 250, 110, (70, 130, 255), .6); stick(o, seal(), 640 - 53, 192)
    for x in (-363, 363, -531, 531): foot(o, ban, 640 + x, 318)
    for x in (-86, 86): foot(o, ban, 640 + x, 296)
    return o
def wall():
    like = rm('40', 62, 22, 122, 56); w = alike(bricks(W_, 374, None, 11), light(like, (1.25, 1.25, 1.25))); c = rm('40', 62, 150, 370, 456); o = room(w, mirrored(c)); dusk_up(o, ((180, .7), (120, .66), (55, .5))); ban = thing('40', (130, 14, 162, 66), lambda L, a, b: (b < -8) | (b > 6), 1, .1); pil = rm('43', 80, 6, 95, 130); tc = thing('40', (16, 246, 36, 272), lambda L, a, b: (L > 60) | (b > 5), 1, .2); bl = [thing('40', b, lambda L, a, c: L > 30, 1, .3) for b in ((322, 46, 350, 78), (348, 44, 372, 72), (370, 66, 392, 86), (298, 78, 324, 106))]
    p = alike(pil, light(like, (1.4, 1.4, 1.4)))
    for x in range(-600, 601, 120):
        for y in (374, 250, 126): foot(o, p, 640 + x, y)
        o[372:378, 640 + x - 10:640 + x + 10] = light(o[372:378, 640 + x - 10:640 + x + 10], (1.5, 1.5, 1.5))
        foot(o, ban, 640 + x + 60, 316)
    for x in range(-600, 601, 120): glow(o, 640 + x, 316, 54, k=.5); foot(o, tc, 640 + x, 330)
    for x, y, k in ((-150, 392, 0), (-124, 388, 1), (150, 390, 2), (180, 396, 0), (-300, 394, 3), (330, 392, 1), (470, 394, 0), (-480, 392, 2), (-196, 402, 2)): foot(o, bl[k], 640 + x, y)
    return o
def temple_wardens():
    like = rm('38', 160, 20, 330, 48); w = alike(bricks(W_, 374, None, 14), like); f = rm('38', 104, 150, 180, 230); a = pict('38', 3.0); fl = quilt(samples(rm('40', 62, 280, 180, 456), rm('40', 256, 280, 366, 456)), W_, H_ - 374, n=52, lap=16, seed=3); o = room(w, alike(fl, rm('38', 116, 112, 180, 200)) if 0 else fl); dusk_up(o, ((170, .7), (110, .68), (50, .5)))
    b1 = rm('38', 63, 22, 131, 106); b2 = rm('38', 131, 34, 187, 106); b3 = shape(rm('38', 187, 60, 265, 107), [(0, 3), (50, 3), (50, 0), (77, 0), (77, 46), (0, 46)]); ban = thing('38', (22, 16, 64, 70), lambda L, a, b: (b < -8) | (b > 6), 1, .1)
    k = lambda p: (lambda q, L: (q.__setitem__((slice(0, 14), slice(None)), np.where((L[:14, :, 2:] < .8) & (L[:14, :, :1] < 40), 0, q[:14])), q)[1])(p.copy(), lab(p[..., :3]))
    for x, p in ((-120, k(b1)), (-58, k(b2)), (112, k(b1)), (60, k(b2)), (-300, b3), (290, b3), (-400, k(b2)), (400, k(b1)), (-520, k(b1)), (520, k(b2)), (600, b3)): foot(o, p, 640 + x, 400)
    glow(o, 640, 244, 110, (70, 130, 255), .6); stick(o, seal(), 640 - 53, 190)
    for x in (-200, 200, -350, 350, -480, 480, -90, 90): foot(o, ban, 640 + x, 300)
    return o
def temple(stone, ring, floor_, like=1., seed=20, up=((160, .72), (100, .7), (45, .55)), light_=(255, 200, 110)):
    w = recol(bricks(W_, 374, None, seed), stone, spread=(2, 98)); o = room(w, floor_); dusk_up(o, up); p = recol(rm('43', 80, 6, 95, 130), stone, spread=(2, 92))
    for x in range(-560, 561, 160):
        for y in (376, 252, 128): foot(o, p, 640 + x, y)
    r = seal(ring)
    for x in (0, -320, 320, -640, 640): glow(o, 640 + x, 244, 120, light_, .45); stick(o, r, 640 + x - 53, 190)
    return o
def temple_desert():
    a = light(pict('84'), (1.12, 1.3, 1.24), .98, -.02); fl = quilt(recol(np.concatenate([rm('40', 62, 280, 180, 456), rm('40', 256, 280, 366, 456)], 1), '6e4634 94643e b8864e d4a868 ecca8c', spread=(2, 98)), W_, H_ - 374, n=50, lap=16, seed=6); o = temple('3a2028 5e3830 8a5a3c b4814c d8a864 f0cc88', 'c8842c f0b848 fce488 fffbd8', fl); pl = PLANT(); jar = [thing('82', b, warm, 1, .3, 4.0) for b in ((54, 226, 72, 250), (296, 226, 312, 252))]; lamp = a[280:312, 164:186]
    for x in (-250, -72, 72, 250, -400, 400, -560, 560): foot(o, pl, 640 + x, 392)
    for x in range(-560, 561, 160): glow(o, 640 + x, 298, 50, k=.4); foot(o, TORCH(), 640 + x, 318)
    return o
def temple_seaside():
    a = pict('83'); sea = a[214:330, 330:440]; fl = quilt(recol(np.concatenate([rm('40', 62, 280, 180, 456), rm('40', 256, 280, 366, 456)], 1), '14303c 1e4650 2c5e66 42787c 64969a', spread=(2, 98)), W_, H_ - 374, n=50, lap=16, seed=9); o = temple('0e2434 183c4c 28586a 3f7a88 66a0a4 9cc8c0', '2c9cb4 58d0d8 a8f4ec ffffff', fl, light_=(120, 230, 240))
    wt = recol(quilt(sea, W_, 34, n=30, lap=10, seed=4), '0c2c58 144a80 2070a8 3c9cc8 84d4e4 e0fcff', spread=(3, 99)); o[380:414] = wt; o[414:418] = light(o[414:418], (.55, .55, .6)); o[378:380] = light(o[376:378], (1.4, 1.4, 1.4)); jet = shape(wt[:, :11].repeat(1, 0), [(0, 0), (10, 0), (10, 33), (0, 33)])
    for x in range(-480, 481, 320):
        for y in range(286, 382, 32): stick(o, light(jet, (1.25, 1.2, 1.12)), 640 + x - 5, y)
        dots(o, ('0e2434', 640 + x - 9, 278, 18, 10), ('66a0a4', 640 + x - 8, 278, 16, 2)); 
        for q in range(9): dots(o, ('ffffff', 640 + x - 12 + int(q * 2.9), 380 + (q * 7) % 5, 3, 1))
    return o
def temple_field():
    g = pict('80'); fl = quilt(recol(np.concatenate([rm('40', 62, 280, 180, 456), rm('40', 256, 280, 366, 456)], 1), '4a2c24 6e4630 946642 b48852 ccaa6c', spread=(2, 98)), W_, H_ - 374, n=50, lap=16, seed=12); o = temple('3c2234 5a3440 80504a a87858 cca070 ecd090', 'd89c30 f8d058 fff0a0 ffffe0', fl, light_=(255, 210, 100)); c = CANDLE(); pl = PLANT(); r = np.random.default_rng(4)
    for x in range(-600, 601, 100): glow(o, 640 + x, 388, 80, k=.35)
    for k in range(46):
        x = int(r.integers(10, 1270)); y = int(r.integers(384, 404)) if k % 3 else int(r.integers(404, 420))
        if abs((x - 640 + 80) % 160 - 80) > 14: foot(o, c, x, y)
    for x in (-80, 80, -240, 240, -400, 400, -560, 560): foot(o, pl, 640 + x, 396)
    return o
def temple_forest():
    a = pict('78'); m = a[62:142, 344:396].copy(); d = a[70:144, 396:444]; q = m[4:78, 2:50]; Y, X = np.mgrid[:74, :48]; k = (np.abs(X - 24) < 21) & ((Y > 18) | (((X - 24) / 21) ** 2 + ((Y - 18) / 17) ** 2 < 1)); d[k] = light(q, (1.5, 1.25, .9))[k]; b = np.tile(BAY, (19, 12))[:74]; t = b > (74 - np.arange(74)[:, None]) / 60; d[k & t] = light(q, (2.3, 1.7, .8))[k & t]
    w, x = sides(a, [F(a[:, :300])], [F(a[:, 60:])], 4); o = at_height(w, H_, 186); up = quilt(light(pict('79')[:44][::-1], (.5, .62, .78)), W_, 200, top=o[186:198][::-1], n=40, lap=12, seed=3)[::-1]; o[:188] = up[:188]; lv = quilt(light(pict('79')[:44], (.5, .62, .78)), W_, 90, n=40, lap=12, seed=8); X, Y = xy(lv); k = Y < 12 + noise(W_, 90, 26, 5) * 50 + noise(W_, 90, 7, 6) * 26 + 10 * np.abs(np.sin(X / 47)); L = lab(lv[..., :3]); sk = lab(o[176:266, :, :3])[..., 2] < -2.; k &= sk | (Y < 16); o[176:266][k] = lv[k]; dusk_up(o, ((110, .72), (60, .66))); return ground_below(o, 446, samples(a[205:272, 280:470], a[205:272, 440:572]), n=40)
def blue():
    a = pict('83'); rock = samples(a[150:235, 250:330], a[230:330, 218:272]); w = recol(quilt(rock, W_, 384, n=46, lap=16, seed=5), '080e26 101c40 1c3460 305488 5080b4 88b4dc', spread=(2, 99)); fl = recol(quilt(even(a[240:330, 20:130]), W_, H_ - 374, n=44, lap=14, seed=6), '0c1634 162850 24406c 38608c 5c88ac', spread=(2, 98)); o = room(w, fl); dusk_up(o, ((190, .7), (130, .66), (60, .5)))
    sea = recol(quilt(a[214:330, 330:440], 330, 60, n=30, lap=10, seed=2), '0c2c58 144a80 2070a8 3c9cc8 84d4e4 e0fcff', spread=(3, 99)); Y, X = np.mgrid[:60, :330]; m = ((X - 165) / 160) ** 2 + ((Y - 26) / 24) ** 2 + (noise(330, 60, 9, 3) - .5) * .4 < 1
    for cx in (640 + 40, 640 - 420, 640 + 500): p = sea.copy(); e = m & ~nd.binary_erosion(m, iterations=2); p[~m] = 0; p[e, :3] = hexc('9ce8f4')[:3]; stick(o, p, cx - 165, 376)
    fall = recol(quilt(a[214:330, 330:440].transpose(1, 0, 2), 30, 400, n=24, lap=8, seed=8), '144a80 2070a8 3c9cc8 84d4e4 e0fcff', spread=(3, 97))
    for x, hw in ((96, 15), (-330, 10), (520, 12)):
        stick(o, light(fall[:392, :hw * 2], (1.2, 1.2, 1.1)), 640 + x - hw, 0)
        for q in range(16): dots(o, ('ffffff', 640 + x - hw - 5 + int(q * (hw * 2 + 10) / 16), 392 + (q * 7) % 7, 3, 2))
        glow(o, 640 + x, 380, 70, (120, 220, 255), .6)
    for x, y, k in ((-140, 384, 1), (-116, 392, .7), (-190, 392, .8), (210, 388, 1.), (236, 396, .7), (360, 390, .9), (-520, 394, 1.), (430, 396, .7), (-260, 398, .6)):
        for dx, l, r in ((-9, .6, 5), (9, .7, 5), (0, 1, 7)):
            ln = 46 * k * l; Yc, Xc = np.mgrid[:H_, :W_]; u = (y - Yc) / ln; v = Xc - (640 + x + dx * k + (y - Yc) * dx * .02); hw = r * k * np.where(u < .7, 1, (1 - u) / .3); z = (u >= 0) & (u <= 1) & (np.abs(v) <= hw); t = np.where(v < -hw * .35, 3, np.where(v < hw * .3, 2, 1)); pal = ramp('1c3c88 3878c8 74c8f0 d4fcff'); o[z, :3] = pal[np.clip(t[z] - (np.abs(v[z]) > hw[z] - 1.2) * 3, 0, 3)]; o[z, 3] = 255
        glow(o, 640 + x, y - 22, 56, (90, 190, 255), .6)
    return o

# ---- his skies, one for each hour: 1280 wide, the horizon along the bottom
SKY = 420
def shaded(w, h, tones, bend=1., soft=1.):
    """From the first colour at the top to the last at the bottom, in dots."""
    from busts import BAY
    r = ramp(tones); Y, X = np.mgrid[:h, :w]; v = (Y / h) ** bend * (len(r) - 1); b = np.tile(BAY, (h // 4 + 1, w // 4 + 1))[:h, :w] - .5; o = np.zeros((h, w, 4), np.uint8); o[..., :3] = r[np.clip(np.round(v + b * soft), 0, len(r) - 1).astype(int)]; o[..., 3] = 255; return o
def cloudcut(n, box, blue=-6.2, light_=66, least=14):
    """The clouds out of a piece of blue sky: whatever's pale and not blue."""
    x, y, w, h = box; o = pict(n)[y:y + h, x:x + w]; L = lab(o[..., :3]); m = (L[..., 2] > blue) & (L[..., 0] > light_) & ~((L[..., 1] < -1.5) & (L[..., 2] > 1)); m = nd.binary_opening(nd.binary_fill_holes(m)); l, c = nd.label(m); s = nd.sum(m, l, range(1, c + 1)); m = np.isin(l, 1 + np.where(s >= least)[0]); o[~m] = 0; return o
def stick(o, p, x, y, flip=False):
    p = p[:, ::-1] if flip else p; H, W = o.shape[:2]; a, b, c, d = max(0, -x), min(p.shape[1], W - x), max(0, -y), min(p.shape[0], H - y)
    if b <= a or d <= c: return o
    q = p[c:d, a:b]; m = q[..., 3] > 0; o[y + c:y + d, x + a:x + b][m] = q[m]; return o
def taller(o, h, deep, stars=0, seed=4, mix=14):
    """More sky on top, from `deep` down to the colour the picture starts with, and the join lost in dots."""
    from busts import BAY
    k = h - o.shape[0]; first = np.median(o[:3, :, :3].reshape(-1, 3), 0); a = np.array(hexc(deep)[:3], float); hexes = ' '.join('%02x%02x%02x' % tuple(int(v) for v in np.round(a + (first - a) * t)) for t in np.linspace(0, 1, 7)); g = shaded(o.shape[1], k + mix, hexes, 1.1); r = np.random.default_rng(seed)
    for _ in range(stars): x, y = int(r.random() * o.shape[1]), int(r.random() ** 1.4 * k); g[y, x, :3] = [[250, 244, 228], [170, 176, 220], [140, 146, 200]][int(r.integers(0, 3))]
    b = np.tile(BAY, (mix // 4 + 1, o.shape[1] // 4 + 1))[:mix, :o.shape[1]]; m = b < np.arange(mix)[:, None] / mix; g[-mix:][m] = o[:mix][m]; return np.concatenate([g, o[mix:]])
def fill_to(parts, laps=50, w=None):
    """The same few pieces over and over till it's wide enough, every other time turned round."""
    w = w or W_; o = None; i = 0
    while o is None or o.shape[1] < w + 40: p = parts[i % len(parts)]; p = p[:, ::-1] if (i // len(parts)) % 2 else p; o = p if o is None else beside(o, p, laps); i += 1
    x = (o.shape[1] - w) // 2; return o[:, x:x + w]
def sky_day():
    o = shaded(W_, SKY, '2450b0 2c5cbc 366cc8 447cd4 5890de 70a4e6 8cb8ea a8cbec c4d8ea dfe0e0 f2e2cc f8dcb8', 2.1)
    a = pict('80'); c1 = cloudcut('80', (2, 10, 126, 72)); c2 = cloudcut('80', (178, 24, 160, 48)); c3 = cloudcut('80', (262, 74, 70, 24)); c4 = cloudcut('80', (344, 6, 90, 32)); c5 = cloudcut('80', (344, 6, 90, 32)); w1 = cloudcut('87', (30, 50, 160, 70), -7)
    for p, x, y, f in ((c1, 470, 286, 0), (c2, 690, 312, 0), (c4, 610, 240, 0), (c5, 860, 254, 0), (c3, 580, 366, 0), (c3, 800, 372, 1), (c4, 480, 226, 1), (c2, 190, 300, 1), (c1, 1080, 300, 1), (c5, 40, 200, 1), (c3, 330, 326, 1), (c4, 300, 176, 1), (c3, 960, 322, 0), (c1, 760, 110, 1), (c2, 380, 90, 0), (c5, 560, 60, 1), (c4, 960, 120, 0), (c2, 1000, 40, 1), (c1, 100, 70, 0)): stick(o, p, x, y, f)
    return o
def band(*parts, laps=60):
    o = parts[0]
    for p in parts[1:]: o = beside(o, p, laps)
    return o
def sky_sunset(): return taller(fill_to([pict('82')[:100, :352], pict('82')[:100, 30:448][:, ::-1][:, 70:]]), SKY, '14143c', 260, mix=48)
def sky_dawn():
    from busts import BAY
    a = pict('84')[:90, 22:340]; o = taller(a, 128, '6a86a8', 0); b = np.tile(BAY, (8, 80))[:30, :a.shape[1]]; m = b > (np.arange(30)[:, None] + 2) / 26; o[34:64][m, :3] = np.repeat(o[30:31, :, :3], 30, 0)[m]
    o = taller(fill_to([o, o[:, ::-1]], 30), SKY, '5a64a4', 40)
    for p, x, y, f in ((('80', (2, 10, 126, 72)), 100, 236, 1), (('80', (344, 6, 90, 32)), 420, 210, 0), (('80', (344, 6, 90, 32)), 700, 250, 0), (('80', (178, 24, 160, 48)), 860, 180, 1), (('80', (262, 74, 70, 24)), 560, 268, 1), (('80', (344, 6, 90, 32)), 240, 150, 1), (('80', (344, 6, 90, 32)), 1120, 250, 1), (('80', (2, 10, 126, 72)), 560, 96, 0), (('80', (178, 24, 160, 48)), 1010, 90, 0), (('80', (262, 74, 70, 24)), 330, 60, 0)): stick(o, light(cloudcut(*p), (1.0, .7, .72)), x, y, f)
    return o
def sky_dusk(): return taller(fill_to([pict('85')[:146, :346], pict('85')[:146, 170:350][:, ::-1]], 70), SKY, '3e4c88', 90)
def sky_night():
    a = pict('89'); b = a[:112, 330:448]; c = a[:112, :210].copy(); L = lab(c[..., :3]); c[14:34, 140:160] = c[14:34, 100:120]; o = taller(fill_to([c, b, c[:, ::-1]]), SKY, '10142e', 420)
    from busts import disc
    m = pict('83')[8:34, 282:304]; k = lab(m[..., :3])[..., 0] > 74; m[~k] = 0; m = m.copy(); return stick(o, up2(m)[:, ::-1] if 0 else m, 556, SKY - 176)
def sky_rain(): return taller(fill_to([light(pict('88')[:120, :158], (.74, .84, .96), .5), light(pict('88')[:120, 330:448], (.74, .84, .96), .5)]), SKY, '3c4660')
if __name__ == '__main__':
    for n in sys.argv[1:]:
        o = globals()[n.replace('-', '_')](); np.save(f'/tmp/stage-{n}.npy', o); save(o, n if n[:3] == 'sky' else 'stage-' + n, 48 if n[:3] == 'sky' else 72 if n in ('arches', 'dunes', 'shore', 'barley', 'hedges', 'hill') else 52)

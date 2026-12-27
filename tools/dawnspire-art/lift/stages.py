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
    p = p[:, ::-1] if flip else p; H, W = o.shape[:2]; a, b, c, d = max(0, -x), min(p.shape[1], W - x), max(0, -y), min(p.shape[0], H - y); q = p[c:d, a:b]; m = q[..., 3] > 0; o[y + c:y + d, x + a:x + b][m] = q[m]; return o
def taller(o, h, deep, stars=0, seed=4):
    """More sky on top, from `deep` down to the colour the picture starts with, and the join lost in dots."""
    from busts import BAY
    k = h - o.shape[0]; first = np.median(o[:3, :, :3].reshape(-1, 3), 0); a = np.array(hexc(deep)[:3], float); hexes = ' '.join('%02x%02x%02x' % tuple(int(v) for v in np.round(a + (first - a) * t)) for t in np.linspace(0, 1, 7)); g = shaded(o.shape[1], k + 14, hexes, 1.1); r = np.random.default_rng(seed)
    for _ in range(stars): x, y = int(r.random() * o.shape[1]), int(r.random() ** 1.4 * k); g[y, x, :3] = [[250, 244, 228], [170, 176, 220], [140, 146, 200]][int(r.integers(0, 3))]
    b = np.tile(BAY, (4, o.shape[1] // 4 + 1))[:14, :o.shape[1]]; m = b < np.arange(14)[:, None] / 14; g[-14:][m] = o[:14][m]; return np.concatenate([g, o[14:]])
def fill_to(parts, laps=50, w=None):
    """The same few pieces over and over till it's wide enough, every other time turned round."""
    w = w or W_; o = None; i = 0
    while o is None or o.shape[1] < w + 40: p = parts[i % len(parts)]; p = p[:, ::-1] if (i // len(parts)) % 2 else p; o = p if o is None else beside(o, p, laps); i += 1
    x = (o.shape[1] - w) // 2; return o[:, x:x + w]
def sky_day():
    o = shaded(W_, SKY, '2450b0 2c5cbc 366cc8 447cd4 5890de 70a4e6 8cb8ea a8cbec c4d8ea dfe0e0 f2e2cc f8dcb8', 2.1)
    a = pict('80'); c1 = cloudcut('80', (2, 10, 126, 72)); c2 = cloudcut('80', (178, 24, 160, 48)); c3 = cloudcut('80', (262, 74, 70, 24)); c4 = cloudcut('80', (344, 6, 90, 32)); c5 = cloudcut('80', (408, 8, 94, 34)); w1 = cloudcut('87', (30, 50, 160, 70), -7)
    for p, x, y, f in ((c1, 470, 286, 0), (c2, 690, 312, 0), (c4, 610, 240, 0), (c5, 860, 254, 0), (c3, 580, 366, 0), (c3, 800, 372, 1), (c4, 480, 226, 1), (c2, 190, 300, 1), (c1, 1080, 300, 1), (c5, 40, 200, 1), (c3, 330, 326, 1), (c4, 300, 176, 1), (c3, 960, 322, 0), (c1, 760, 110, 1), (c2, 380, 90, 0), (c5, 560, 60, 1), (c4, 960, 120, 0), (c2, 1000, 40, 1), (c1, 100, 70, 0)): stick(o, p, x, y, f)
    return o
def band(*parts, laps=60):
    o = parts[0]
    for p in parts[1:]: o = beside(o, p, laps)
    return o
def sky_sunset(): return taller(fill_to([pict('82')[:100, :352], pict('82')[:100, 30:448][:, ::-1][:, 70:]]), SKY, '14143c', 260)
def sky_dawn(): return taller(fill_to([pict('84')[:90, 14:], pict('84')[:90, :430][:, ::-1]]), SKY, '6a78b4', 0)
def sky_dusk(): return taller(fill_to([pict('85')[:146, :346], pict('85')[:146, 170:350][:, ::-1]], 70), SKY, '3e4c88', 90)
def sky_night():
    a = pict('89'); b = a[:112, 330:448]; c = a[:112, :210].copy(); L = lab(c[..., :3]); c[14:34, 140:160] = c[14:34, 100:120]; o = taller(fill_to([c, b, c[:, ::-1]]), SKY, '10142e', 420)
    from busts import disc
    m = pict('83')[8:34, 282:304]; k = lab(m[..., :3])[..., 0] > 74; m[~k] = 0; m = m.copy(); return stick(o, up2(m)[:, ::-1] if 0 else m, 556, SKY - 176)
def sky_rain(): return taller(fill_to([light(pict('88')[:120, :158], (.74, .84, .96), .5), light(pict('88')[:120, 330:448], (.74, .84, .96), .5)]), SKY, '3c4660')
if __name__ == '__main__':
    for n in sys.argv[1:]:
        o = globals()[n.replace('-', '_')](); np.save(f'/tmp/stage-{n}.npy', o); save(o, n if n[:3] == 'sky' else 'stage-' + n, 48 if n[:3] == 'sky' else 72)

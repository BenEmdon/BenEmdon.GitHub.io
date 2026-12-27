"""Where a fight happens: his scenes, taken apart and put together again for the fight's window. 1280 by 680 dots, the ground from row 380."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lift import *
from busts import up2, tone, slim, hue, ramp, recol
import ground as G
from ground import HC, WALL, world, at, tones, strew, rgb, bay, TUFT, FERN, STONE, LEAF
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
def setin(n, row, col, left, right, lap=50, s=4.0, a=None):
    """A scene put where its horizon (row) is ours and column col is the middle, with pieces of it out to the sides. Gives the picture and where its left edge is."""
    a = pict(n, s) if a is None else a; w = a; k = 0
    while w.shape[1] - 0 < 10: pass
    L, R = left(a), right(a); o = a; x = 0
    while x < 640 - col: p = L[k % len(L)]; o = beside(p, o, lap); x += p.shape[1] - lap; k += 1
    k = 0
    while o.shape[1] - x - col < 640: o = beside(o, R[k % len(R)], lap); k += 1
    a0 = x + col - 640; return at_height(o[:, a0:a0 + W_], H_, LINE - row), x - a0
def barley():
    a = nosky(pict('80'), [(0, 102), (25, 104), (60, 118), (230, 128), (250, 122), (300, 128), (330, 130), (372, 132), (395, 122), (470, 124), (500, 130), (530, 128), (550, 118), (572, 122)], green=[(58, 36, 170, 140)], boxes=[(404, 86, 20, 40)])
    L = lab(a[..., :3]); X, Y = xy(a); t = (X >= 403) & (X < 425) & (Y < 124); a[t & ((L[..., 2] > -1.2) | (L[..., 0] > 76))] = 0; a = bleed(a); plain = a.copy(); plain[(X > 398) & (X < 430) & (Y < 122)] = 0
    o, x = setin('80', 152, 300, lambda a: [F(plain[:, 230:])], lambda a: [F(plain[:, 230:]), plain[:, 230:]], a=a); m = o[..., 3] > 0; q = G.haze(o, LINE - 60, LINE + 8, '86a6c8', .3, .22, .7); X, Y = xy(o); oak = (X > x + 50) & (X < x + 236) & (Y > LINE - 124) & (Y < LINE + 24) & (lab(o[..., :3])[..., 2] > -4); q[oak] = o[oak]; q = G.haze(q, LINE + 8, LINE + 130, '7c9c5c', .25, .1, .5); q = light(q, sat=.8); q[~m] = 0
    q = G.lonely(G.on_pal(q, 'leaf moss blue slate sand wood', .5), 2); q[~m] = 0; cx = x + 268
    g, w, d = G.meadow_path(cx, lambda d: 44 + 62 * np.clip((d - 50) / 70, 0, 1), '6b5a48 8f7a5e b59c78 d3bd94', '3a5a38 567a48 7c9c5c a4ba7a', seed=11, sun=.2, bold=.2, lip='6b5a48'); edge_ = 74 + (at(9, np.broadcast_to(np.arange(W_)[None] * 1., d.shape), d * 0, 50) - .5) * 26; q = G.lay_ground(q, g, (d > edge_) | (w & (d > 54)))
    off = ~w & (d > 82); inn = (d > 60) & w; strew(q, TUFT, 260, dict(a='a4ba7a', b='7c9c5c', c='3a5a38'), 7, off); strew(q, STONE, 26, dict(a='a5a6a6', b='84868f', c='656674', d='4b4a58'), 4, off); strew(q, G.FLOWER, 60, dict(a='f6ecd0', b='e8c878', c='3a5a38'), 5, off); strew(q, G.FLOWER, 34, dict(a='a68cb0', b='ccb8cc', c='3a5a38'), 6, off); strew(q, STONE[1:], 16, dict(a='c7c5bb', b='a5a6a6', c='84868f', d='656674'), 9, inn, sizes=(140, 62))
    # his signpost stood just where a hand would hold it: grass there instead
    from lightup import B8
    Y, X = np.mgrid[374:422, 526:574]; f = np.clip(np.minimum(np.minimum(X - 526, 573 - X), np.minimum(Y - 374, 421 - Y)) / 7, 0, 1); b = (np.tile(np.array(B8), (6, 6)) + .5) / 64; m = (b < f) & (q[374:422, 526:574, 3] > 0); q[374:422, 526:574][m] = q[374:422, 806:854][m]; return q
def shore():
    a = pict('86'); a = nosky(a, [(0, 96), (60, 100), (100, 104), (140, 110), (190, 120), (222, 126), (330, 134), (335, 128), (372, 130), (400, 134), (448, 135)], green=[(0, 0, 124, 120)], boxes=[(222, 100, 92, 40)]); L = lab(a[..., :3]); X, Y = xy(a); a[(Y < 134) & (X >= 212) & (L[..., 0] > 62) & (L[..., 1] > 1.4)] = 0
    a[:98, :150] = 0; Lg = lab(a[..., :3]); gr = (Lg[..., 2] > 3) & (Lg[..., 0] < 63) & (X < 224 - np.clip(Y - 130, 0, 90) * .7) & (Y < 262) & (Lg[..., 1] < 11); a[gr, :3] = tones(np.clip((Lg[..., 0] - 14) / 46, 0, .99), '263d2c 3a5a38 567a48 7c9c5c', .5)[gr][:, :3]; o, x = setin('86', 134, 226, lambda b: [F(b[:, :150]), b[:, :150]], lambda b: [F(b[:, 380:]), b[:, 380:]], lap=30, a=a); m = o[..., 3] > 0; q = G.haze(o, LINE - 40, LINE + 90, 'c7c5bb', .22, .06, .7); q = light(q, sat=.85); q[~m] = 0; q = G.lonely(G.on_pal(q, 'sand blue slate leaf moss wood', .5), 2); q[~m] = 0
    cx = 640; X, Z, d = world(cx=cx); n, n2 = at(21, X, Z, 70), at(22, X, Z, 24); fr = d / HC; far = 1 / np.maximum(d, 20); line = 226 + 13000 * (far - 1 / 110) + (n - .5) * 60 * fr + np.sin(Z / 30) * 8 * fr; sx = X * fr - line; sand = sx < 0; lit = np.exp(-((X * fr / 190) ** 2 + ((d - 112) / 62) ** 2))
    v = .44 + (n - .5) * .24 + (n2 - .5) * .2 + lit * .2 - np.clip((d - 170) / 420, 0, .16) - np.clip(1 + sx / (22 * fr), 0, 1) * .34; g = tones(np.clip(v, .05, 1), 'b59c78 d3bd94 ead9b4'); wt = tones(np.clip(.7 - sx / (150 * fr) + (n2 - .5) * .3, 0, 1), '3a5282 587aa8 86a6c8'); g[~sand] = wt[~sand]
    for at_, k in ((0, 3.2), (17, 1.6), (39, 1.2)): e = np.abs(sx - (at_ + (n2 - .5) * 9) * fr) < k * fr; g[e & ((at_ == 0) | (n2 > .42)), :3] = rgb('f6ecd0' if at_ == 0 else 'b8cfde')[0]
    top = 60 + (at(9, np.broadcast_to(np.arange(W_)[None] * 1., d.shape), d * 0, 60) - .5) * 14; hill_ = np.arange(W_)[None] < x + 106 - np.clip(d - 60, 0, 200) * .9 + (n - .5) * 60 + (n2 - .5) * 24; q = G.lay_ground(q, g, (d > top) & ~hill_ & (np.arange(W_)[None] < W_))
    low = hill_ & (d > 104); q[LINE:][low] = g[low]; s_ = sand & (d > 66) & (sx < -20) & (~hill_ | (d > 104)); strew(q, STONE, 34, dict(a='a0b0c0', b='7789a0', c='566680', d='3d4b60'), 4, s_, sizes=(150, 80, 40)); strew(q, G.RIPPLE, 60, dict(a='ead9b4', b='b59c78'), 6, s_); strew(q, TUFT, 46, dict(a='ccd4a0', b='a4ba7a', c='567a48'), 8, s_ & (np.abs(X * fr) > 150) & (X < 0)); strew(q, FERN, 30, dict(a='a4ba7a', b='7c9c5c', c='567a48'), 11, s_ & (X * fr < -165)); strew(q, G.LEAF, 20, dict(a='f0ccc0', b='d8a0a0', c='b47080'), 9, s_); return q
def dunes():
    """The desert, seen from as high as somebody's head: dunes, a gate that leads nowhere, houses with their fronts to you, and his palm."""
    q = np.zeros((H_, W_, 4), np.uint8); far = nosky(pict('84'), [(0, 96), (330, 100), (360, 96), (372, 88), (410, 84), (448, 82)])[78:136, 300:448]; f = np.zeros((58, W_, 4), np.uint8); ridge = lambda k, a, b: a + b * np.sin(np.arange(W_) / k + a) + b * .5 * np.sin(np.arange(W_) / k * 2.3 + 1); X, Y = xy(q)
    for (top, cols, k, seed) in ((LINE - ridge(140, 24, 9), 'd3bd94 b59c78 a68cb0', 60, 1), (LINE + 2 - ridge(95, 12, 8), 'ead9b4 d3bd94 b59c78', 44, 2), (LINE + 14 - ridge(66, 8, 5), 'ead9b4 d3bd94 c49c70', 34, 3)):
        m = (Y > top[None]) & (Y < LINE + 40); depth = Y - top[None]; turn = np.clip(np.gradient(nd.gaussian_filter(top, 6)) * 5 + .5, 0, 1)[None]; v = np.clip(.05 + depth / k * .5 + (1 - turn) * .5 * np.clip(1 - depth / 30, .3, 1) + (noise(W_, H_, 26, seed) - .5) * .2, 0, 1); c = tones(v, cols); q[m] = c[m]; q[m & (depth < 1.5), :3] = rgb('f6ecd0' if seed > 1 else 'ead9b4')[0]
    g, w, d = G.meadow_path(640, lambda d: d * 0 - 999, 'd3bd94', 'b59c78 d3bd94 ead9b4', seed=31, sun=.26, bold=.2); XX, Z, _ = world(); wave = np.sin(Z / 7 + (at(33, XX, Z, 120) - .5) * 9); g2 = tones(np.clip(.5 + wave * .13 * np.clip((d - 40) / 60, 0, 1) + (at(34, XX, Z, 50) - .5) * .3 + np.exp(-((XX * d / HC / 180) ** 2 + ((d - 112) / 62) ** 2)) * .12 - np.clip((d - 175) / 420, 0, .16), 0, 1), 'b59c78 d3bd94 ead9b4'); q = G.lay_ground(q, g2, d > 18)
    for x, y, w_, h_, s in ((-78, 30, 58, 40, 5), (-196, 40, 76, 66, 4), (-150, 54, 104, 58, 3), (262, 44, 84, 56, 5), (330, 58, 110, 72, 6), (-330, 48, 100, 60, 7), (-520, 60, 120, 78, 8), (470, 46, 90, 62, 9), (590, 58, 112, 70, 10)): hut(q, 640 + x, LINE + y, w_, h_, s)
    a = pict('84'); p = a[108:250, 232:328].copy(); L = lab(p[..., :3]); Xp, Yp = xy(p); lf = (L[..., 1] < 1.5) & (L[..., 0] < 58) & (Yp < 72) | ((L[..., 0] < 26) & (Yp < 66)); tr = (Yp >= 60) & (np.abs(Xp - np.interp(Yp, [60, 100, 142], [54, 52, 41])) < 6.5); p[~(lf | tr)] = 0; p = alone_(p); foot(q, G.on_pal2(p, 'leaf moss wood') if 0 else pal_(p, 'leaf moss wood ink'), 640 + 172, LINE + 64); foot(q, pal_(p, 'leaf moss wood ink'), 640 - 410, LINE + 72, True); gt = a[156:206, 306:372].copy(); Lt = lab(gt[..., :3]); gt = shape(gt, [(0, 49), (0, 20), (8, 6), (22, 0), (44, 0), (56, 8), (62, 18), (65, 49), (46, 49), (44, 20), (34, 12), (26, 14), (22, 24), (22, 49)]); foot(q, pal_(light(gt, (1.25, 1.35, 1.35), .7), 'sand wood leaf'), 640 + 52, LINE + 46)
    sun_ = d > 70; strew(q, G.RIPPLE, 70, dict(a='f6ecd0', b='b59c78'), 6, sun_); strew(q, STONE, 26, dict(a='dcc096', b='b59c78', c='8f7a5e', d='6b5a48'), 4, (d > 66), clear=(480, 800, 95, 135)); strew(q, TUFT, 44, dict(a='a4ba7a', b='7c9c5c', c='6b5a48'), 8, (d > 40) & (np.abs(XX * d / HC) > 60)); return q
def pal_(p, ramps): m = p[..., 3] > 0; o = G.on_pal(p, ramps, .4); o[~m] = 0; return o
def alone_(p):
    l, n = nd.label(p[..., 3] > 0, np.ones((3, 3))); z = nd.sum(p[..., 3] > 0, l, range(1, n + 1)); p = p.copy(); p[l != 1 + np.argmax(z)] = 0; return trim(p)
def hut(o, cx, y, w, h, seed):
    """A flat-roofed house of the desert, its front to you: lit from the left, one or two windows, a door, a blue awning, pots."""
    r = np.random.default_rng(seed); x0 = cx - w // 2; Y, X = np.mgrid[:h, :w]; v = .72 - X / w * .3 - np.clip(1 - Y / 5, 0, 1) * 0 + (noise(w, h, 9, seed) - .5) * .3; c = tones(np.clip(v, 0, 1), 'a67a50 c49c70 dcc096 ead9b4'); 
    c[:3] = [*rgb('ead9b4')[0], 255]; c[3] = [*rgb('a67a50')[0], 255]; c[:, -1] = [*rgb('855a3a')[0], 255]
    for _ in range(int(w * h / 260)): a, b = int(r.random() * (w - 9)), 7 + int(r.random() * (h - 12)); c[b, a:a + 5 + int(r.random() * 4)] = [*rgb('a67a50')[0], 255]
    def hole(x, yy, ww, hh, lit=False):
        for j in range(hh):
            for i in range(ww):
                k = ww / 2; ins = j >= k or (i + .5 - k) ** 2 + (j + .5 - k) ** 2 < k * k
                if ins: c[yy + j, x + i] = [*rgb('452b22' if not lit else ('e8c878' if j > 2 else 'b57c34'))[0], 255] if 1 <= i < ww - 1 and j >= 1 else [*rgb('855a3a')[0], 255]
    dh = min(38, int((y - LINE) * .8)); dw = dh // 2; dx = int(w * (.22 + .4 * r.random())); hole(dx, h - dh, dw, dh); c[h - dh + 9:, dx + dw // 2] = [*rgb('2b1a18')[0], 255]
    for wx in (int(w * .08), int(w * .78)):
        if abs(wx - dx) > dw + 2 or wx > dx + dw: hole(min(wx, w - 14), 16, 11, 14, r.random() < .5)
    stick(o, c.astype(np.uint8), x0, y - h)
    ax, aw = x0 + dx - 9, dw + 20
    for j in range(13):
        for i in range(aw - (13 - j) // 2 * 0): t = (i + j) // 5 % 2; o[y - dh - 8 + j, np.clip(ax + i - j // 3, 0, W_ - 1)] = [*rgb(('86a6c8' if t else '587aa8') if j < 11 else '3a5282')[0], 255]
    for q_ in (0, aw - 2): xx = ax + q_ - 4; o[y - dh + 4:y, np.clip(xx, 0, W_ - 1)] = [*rgb('63402c')[0], 255]
    pot = ['.abb.', 'abbbc', 'abbbc', 'abbcc', '.bcc.']; G.small(o, pot, x0 + dx + dw + 8, y + 1, dict(a='e2a48c', b='b87050', c='8a4a38')); G.small(o, pot[1:], x0 + dx + dw + 14, y + 2, dict(a='e2a48c', b='b87050', c='8a4a38'))
    for i in range(-3, w + 14):  # its shadow, away from the light
        for j in range(5):
            if (bay(8, W_)[(y + j) % 4, np.clip(x0 + i, 0, W_ - 1)] < .75 - j * .15): o[y + j, np.clip(x0 + i, 0, W_ - 1)] = [*rgb('8f7a5e')[0], 255]
def lamplight(o, x, y, r, own=None):
    """What a lamp does at night: a flat pool of it on the ground, thin air round the glass, in the lamp's own oranges and never through green or pink."""
    Y, X = np.mgrid[:o.shape[0], :o.shape[1]]; B = bay(*o.shape[:2]); L = lab(o[..., :3])[..., 0]; d = np.hypot((X - x) / r, (Y - y) / (r * .34)); v = np.clip(1 - d, 0, 1)
    for least, c in ((.12, '452b22'), (.44, '6b5a48'), (.8, '8a5424')): m = (v * .95 - .05 > B * .8 + least * .4) & (v > 0); o[m, :3] = rgb(c)[0]
    m = (v > .35) & (B < v * .2) & (L > 24); o[m, :3] = rgb('a67a50')[0]; d = np.hypot(X - x, Y - (y - 19)) / (r * .42)
    for w, c in ((.95, '452b22'), (.6, '8a5424'), (.36, 'b57c34')): m = ((1 - d) * .8 > B + (1 - w) * .25 + .06) & (d < w); o[m, :3] = rgb(c)[0]
def ranges(o, layers, seed=3):
    """Hills one behind the other, drawn right across, each with a lit side and a dark one, and a line of firs on the nearest. layers: (row, height, how long, lit, plain, dark)."""
    import giants; H, W = o.shape[:2]; Y, X = np.mgrid[:H, :W]
    for n, (row, high, long_, lit, mid, dark) in enumerate(layers):
        r = np.random.default_rng(seed * 10 + n); px = [-long_]; 
        while px[-1] < W + long_: px.append(px[-1] + long_ * r.uniform(.35, .75))
        py = [row - high * (r.uniform(.55, 1) if i % 2 else r.uniform(.05, .4)) for i in range(len(px))]; top = np.interp(np.arange(W), px, py); top = nd.gaussian_filter1d(top, 3) + nd.gaussian_filter1d(r.random(W) - .5, 2) * 9 + nd.gaussian_filter1d(r.random(W) - .5, 7) * 26
        sl = nd.gaussian_filter1d(np.gradient(top), 5); c = giants.clumps(H, W, seed + n, 9, 4); rib = np.sin((X + (Y - top) * np.sign(sl)[None] * .9) / 13. + c * 1.1); dep = Y - top[None]; v = np.where(sl[None] < 0, .78, .3) + rib * .16 + c * .09 - np.clip(dep / 90., 0, .3); m = (Y >= top[None]) & (Y < row + 40)
        o[m] = tones(np.clip(v, 0, .99), f'{dark} {mid} {lit}')[m]; e = m & (dep < 1.2) & (sl[None] < .1); o[e, :3] = rgb(lit)[0]
    return o
def firs(o, row, seed, cols, tall=(7, 17), gap=5):
    r = np.random.default_rng(seed); x = -4; W = o.shape[1]; Y, X = np.mgrid[:o.shape[0], :W]; low = row + nd.gaussian_filter1d(r.random(W) - .5, 30) * 60; m = (Y >= low[None]) & (Y < row + 60); o[m] = [*rgb(cols[0])[0], 255]
    while x < W + 4:
        h = r.integers(*tall); y0 = low[int(np.clip(x, 0, W - 1))] + 3
        for j in range(int(h) + 4):
            w = int((j % 4 + 1) * .55 + j * .22); y = int(y0 - h + j); a, b = max(0, x - w), min(W, x + w + 1)
            if b > a and 0 <= y < o.shape[0]: o[y, a:b] = [*rgb(cols[0])[0], 255]; q = max(0, x - w); o[y, q:min(W, max(q, x - w // 2)), :3] = rgb(cols[1])[0]
        x += int(r.integers(3, gap + 3) + (r.random() < .18) * r.integers(6, 20))
def hedges():
    f = pict('87'); a = nosky(f, [(0, 120), (30, 128), (70, 128), (140, 146), (200, 158), (262, 140), (300, 128), (448, 120)], green=[(0, 78, 60, 60)]); L = lab(f[..., :3]); X, Y = xy(f); t = (X > 268) & (X < 322) & (Y > 6) & (Y < 132) & (L[..., 0] < 63); l, n = nd.label(t, np.ones((3, 3))); z = nd.sum(t, l, range(1, n + 1)); t = l == 1 + z.argmax(); a = bleed(a, 80); plain = a[:, 54:].copy(); a = plain.copy(); tw = pict('80')[84:140, 360:492].copy(); Lt = lab(tw[..., :3]); Yt = xy(tw)[1]; tw[~((Lt[..., 2] < -1.2) & (Lt[..., 0] < 74))] = 0; tw = alone_(tw); stick(a, tw, 160, 134 - tw.shape[0] + 12)
    o, x = setin('87', 172, 190, lambda b: [F(plain[:, 150:]), plain[:, 150:]], lambda b: [F(plain[:, 150:]), plain[:, 150:]], lap=40, a=a); m = o[..., 3] > 0; q = G.haze(o, LINE - 170, LINE + 50, '86a6c8', .22, .16, .7); q = light(q, sat=.85); q[~m] = 0; q = G.lonely(G.on_pal(q, 'leaf moss blue slate stone', .5), 2); q[~m] = 0; cx = 640
    was = q.copy(); q[:LINE + 60] = 0; ranges(q, ((LINE + 4, 74, 210, 'a0b0c0', '86a6c8', '7789a0'), (LINE + 10, 50, 150, '86a6c8', '7789a0', '587aa8'), (LINE + 16, 30, 120, '7789a0', '587aa8', '566680')), 5); tw_ = G.on_pal(tw, 'blue slate', .5); on_ = tw_[..., 3] > 0; pk = int(np.nonzero(on_.any(1))[0].min()); px_ = int(np.nonzero(on_[pk])[0].mean()); Yt_, Xt_ = np.mgrid[:tw_.shape[0], :tw_.shape[1]]; tw_[np.abs(Xt_ - px_) > 7 + (Yt_ - pk) * .5] = 0; tw_ = tw_[:, max(0, px_ - 34):px_ + 34]; on_ = tw_[..., 3] > 0; low_ = np.nonzero(on_.any(1))[0].max(); stick(q, tw_, 664 - tw_.shape[1] // 2, LINE - 24 - low_); ranges(q, ((LINE + 14, 34, 170, '7789a0', '587aa8', '566680'),), 9); firs(q, LINE + 4, 4, ('566680', '587aa8'), (4, 15), 6); firs(q, LINE + 16, 8, ('3d4b60', '566680'), (5, 21), 8); firs(q, LINE + 32, 9, ('2c504c', '44746a'), (6, 26), 10)
    g, w, d = G.meadow_path(cx, lambda d: 26 + 74 * np.clip((d - 40) / 75, 0, 1), '4b4a58 656674', '3a5a38 567a48 7c9c5c a4ba7a', seed=41, sun=.2, rough=22, bold=.2, lip='6b5a48', bend=-20); g = G.cobbles(g, w, cx, '4b4a58 656674 84868f a5a6a6'); crest = 44 + (at(9, np.broadcast_to(np.arange(W_)[None] * 1., d.shape), d * 0, 90) - .5) * 26; q = G.lay_ground(q, g, d > crest); e = (np.abs(d - crest) < 1.4) & ~w; strew(q, TUFT, 260, dict(a='a4ba7a', b='7c9c5c', c='567a48'), 17, (np.abs(d - crest - 1) < 3) & ~w, y0=20, y1=90, sizes=(110, 80, 20))
    off = ~w & (d > crest + 6); strew(q, TUFT, 240, dict(a='a4ba7a', b='7c9c5c', c='3a5a38'), 7, off); strew(q, STONE, 30, dict(a='a5a6a6', b='84868f', c='656674', d='4b4a58'), 4, off & ~nd.binary_dilation(w, iterations=5)); strew(q, G.FLOWER, 50, dict(a='f6ecd0', b='e8c878', c='3a5a38'), 5, off); strew(q, G.FLOWER, 30, dict(a='86a6c8', b='b8cfde', c='3a5a38'), 6, off)
    for xx, y in ((-74, 74), (70, 70), (-215, 84), (208, 82), (-400, 78), (420, 80)): post(q, cx + xx, LINE + y)
    return q
def post(o, x, y, lit=True):
    """A road lamp, half again shorter than somebody stood beside it."""
    rows = ['...ccccc...', '..cbbbbbc..', '.ccccccccc.', '..clwwwlc..', '..cwwwwwc..', '..clwwwlc..', '..cllwllc..', '..ccccccc..', '...cbbbc...', '....cbc....', '....cbc....', '....cbc....', '....cbc....', '....cbc....', '....cbc....', '....cbc....', '....cbc....', '....cbc....', '....cbc....', '...cbbbc...', '..cbbbbbc..']
    G.small(o, rows, x, y, dict(c='241f2b', b='63402c', l='ffd048' if lit else '84868f', w='fff4b0' if lit else 'a5a6a6'))
def hill():
    a = pict('89'); v = a[:, :178]; s_ = a[:, 332:]; o, x = setin('89', 125, 236, lambda b: [v, F(s_), F(v)], lambda b: [v, s_, F(v)], lap=40, a=a); t = LINE - 125; q = o.copy(); T = t + 2; q[:T + 12] = taller(o[T:T + 12], T + 12, '18203c', 190, mix=12); X, Y = xy(q); tx = 640 + 54; n = noise(W_, H_, 30, 7) * .6 + noise(W_, H_, 13, 8) * .4; e = 1 - np.hypot((X - tx - 14) / 92, (Y - T - 4) / 74) + (n - .5) * .9; cl = (Y < T + 5) & (e > .02); cc = tones(np.clip(e * .9 + (n - .5) * .5, 0, .99), '2a3548 3d4b60 566680 7789a0'); q[cl] = cc[cl]; q[T + 12:LINE] = o[T + 12:LINE]; k = (Y >= T) & (Y < T + 12) & (o[..., 3] > 0) & (bay(H_, W_) < (Y - T + 1) / 12); q[k] = o[k]; tw = np.abs(X - tx) < 9; q[tw & (Y >= T) & (Y < T + 14)] = o[tw & (Y >= T) & (Y < T + 14)]; glow(q, tx, T + 4, 40, (255, 190, 100), .5)
    import giants # one sky: the night's own, coming down into his clouds in clumps, with nothing ruled across it
    sky = np.array(Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../assets/img/game/sky-night.png')).convert('RGBA')); n_ = sky.shape[0]; night = sky[max(0, n_ - LINE - 2):][:LINE]; night = np.roll(night, -330, 1); c1 = giants.clumps(H_, W_, 3, 26, 7); c2 = giants.clumps(H_, W_, 4, 9, 3); up = (Y - T - 34) / 44. + c1 * .5 + c2 * .22; keep = up > (bay(H_, W_) - .5) * .3; near_ = np.abs(X - tx) < 10; bare = (Y < T + 100) & ~keep & ~(near_ & (Y >= T)); bare &= (Y < LINE - 40)
    q = G.haze(q, 0, LINE + 70, '26345c', .2, .12, .75); q[Y < T + 14] = 0; h_ = night.shape[0]; b_ = bare | (Y < T + 14); b_[h_:] = False; b_ &= ~(near_ & (Y >= T)); q[:h_][b_[:h_]] = night[b_[:h_]]; tw = (np.abs(X - tx) < 9) & (Y >= T) & (Y < T + 14) & (lab(o[..., :3])[..., 0] < 45) & (o[..., 3] > 0); q[tw] = o[tw]; bare = (q[..., 3] == 0) & (Y < LINE); q[bare] = [*rgb('26345c')[0], 255]; spire = (np.abs(X - tx) < 1 + (Y - T + 12) * .3) & (np.abs(X - tx) < 8) & (Y >= T - 12) & (Y < T + 22); q[spire] = [*rgb('241f2b')[0], 255]
    q = G.lonely(G.on_pal(q, 'slate plum leaf moss blue ink gold wood', .5, 'lantern'), 2); cx = 640
    g, w, d = G.meadow_path(cx, lambda d: 30 + 78 * np.clip((d - 50) / 66, 0, 1), '35323f 4b4a58', '18261f 263d2c 3a5a38', seed=51, sun=.24, rough=22, bold=.2, lip='17131c', bend=30); g = G.cobbles(g, w, cx, '35323f 4b4a58 656674'); crest = 50 + (at(9, np.broadcast_to(np.arange(W_)[None] * 1., d.shape), d * 0, 90) - .5) * 26; q = G.lay_ground(q, g, d > crest)
    off = ~w & (d > crest + 6); strew(q, TUFT, 240, dict(a='567a48', b='3a5a38', c='18261f'), 7, off); strew(q, STONE, 26, dict(a='656674', b='4b4a58', c='35323f', d='241f2b'), 4, off & ~nd.binary_dilation(w, iterations=5)); strew(q, G.FLOWER, 60, dict(a='a0b0c0', b='cad6dc', c='263d2c'), 5, off)
    q = G.settle_(q, 'slate leaf moss blue ink stone wood gold', 'lantern')
    # smoke off the top of the tower, in clumps, each lit from underneath by what's burning
    r = np.random.default_rng(6); sm = [] # one plume, straight up at first and leaning over as it goes
    for i in range(11): u = i / 10.; sm.append((tx + 1 + u ** 1.7 * 50 + (-1) ** i * (1.5 + 7 * u), T - 14 - u ** 1.05 * 108, 4.5 + u ** .8 * 15 + (i % 3 == 1) * 2))
    for i, (x_, y_, z_) in list(enumerate(sm))[::-1]:
        s_ = (-1) ** i; k = giants.oval(H_, W_, x_, y_, z_ * 1.1, z_) | giants.oval(H_, W_, x_ + s_ * z_ * .85, y_ + z_ * r.uniform(-.1, .5), z_ * r.uniform(.45, .7), z_ * r.uniform(.4, .6)) | giants.oval(H_, W_, x_ - s_ * z_ * .7, y_ - z_ * r.uniform(-.1, .4), z_ * r.uniform(.4, .6), z_ * r.uniform(.4, .55)); v = giants.light(k, z_, (-.35, .75)) * .84 + giants.clumps(H_, W_, int(x_), 3, 2) * .05
        giants.lay(q, k, v, ('452b22', '6b4e42', 'a0704a', 'd49a5c') if i < 2 else ('453a40', '6b5a58', '8f7a72', 'b59c8a') if i < 4 else ('34405a', '4b5a74', '6c7f98', '93a6ba'), .25, None)
    B = bay(H_, W_); fire = np.hypot((X - tx), (Y - (T + 6)) * 1.1); dark = spire | ((np.abs(X - tx) < 9) & (Y > T + 4) & (lab(q[..., :3])[..., 0] < 42))
    for rad, c_ in ((60, '452b22'), (38, '8a5424'), (22, 'd4a24c'), (13, 'ffd048')): k = (fire < rad) & ((1 - fire / rad) * (.9 if rad > 30 else 1.3) > B + .06) & ~dark; q[k, :3] = rgb(c_)[0]
    # the lamp room itself: a roof, glass with the fire behind it, a rail round it
    from sculpt import text
    text(q, tx - 8, T - 7, ['        k        ', '        k        ', '       kbk       ', '      kkbbk      ', '     kkkbbbk     ', '    kkkkbbbbk    ', '   kkkkkkbbbbk   ', '  kkkkkkkkkkkkk  ', '  ooykyywyykyoo  ', '  oyykywwwykyyo  ', '  oyykwwwwwkyyo  ', '  oyykwwwwwkyyo  ', '  ooykywwwykyoo  ', '  oookoyyyokooo  ', ' kkkkkkkkkkkkkkk ', ' k k k k k k k k ', ' bbbbbbbbbbbbbbb ', '  kkkkkkkkkkkkk  '], dict(k='17131c', b='3d4b60', o='ff9a30', y='ffd048', w='fff4b0'))
    for xx, y in ((-78, 80), (76, 76), (-215, 92), (212, 90), (-400, 84), (420, 86)): lamplight(q, cx + xx, LINE + y, 52)
    for xx, y in ((-78, 80), (76, 76), (-215, 92), (212, 90), (-400, 84), (420, 86)): post(q, cx + xx, LINE + y)
    return q
def roof():
    """The top of the tower: a low wall with gaps in it, the land a long way down behind it, and the night. The wall stands where the walls stand indoors, so it's half your height there."""
    o = np.zeros((H_, W_, 4), np.uint8); sky = np.array(Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../assets/img/game/sky-night.png')).convert('RGBA')); n = sky.shape[0]; o[:LINE + 2] = sky[n - LINE - 2:]; X, Y = xy(o); f = lambda a, b, k: sum(b * w * np.sin(X[0] / v + k * q) for v, w, q in ((a, 1, 1), (a / 2.3, .5, 2), (a / 5.1, .22, 3)))
    for top, c in ((LINE - 20 - f(130, 9, 1), '26345c'), (LINE - 6 - f(80, 5, 4), '1b2433'), (LINE + 6 - f(50, 3, 2), '18203c')): o[Y > top] = [*rgb(c)[0], 255]
    r = np.random.default_rng(8)
    for _ in range(46): x, y = r.integers(4, W_ - 4), r.integers(LINE - 4, LINE + 22); o[y, x] = [*rgb('d4a24c' if r.random() < .6 else '8a5424')[0], 255]
    w = G.on_pal(light(even(bricks(W_, 60, None, 5), 10, .5), (.8, .84, 1.)), 'slate stone', .4); base = LINE + G.WALL; top = base - 26; o[top:base] = w[:26]; o[top:top + 1] = [*rgb('a0b0c0')[0], 255]; o[top + 1:top + 3] = [*rgb('7789a0')[0], 255]; o[top + 3:top + 4] = [*rgb('1b2433')[0], 255]
    for x in range(640 - 22 - 58 * 11, W_, 58):
        a, b = max(0, x), min(W_, x + 34)
        if b <= a: continue
        o[top - 17:top + 1, a:b] = w[30:48, a:b]; o[top - 18:top - 17, a:b] = [*rgb('cad6dc')[0], 255]; o[top - 17:top - 15, a:b] = [*rgb('a0b0c0')[0], 255]; o[top - 15:top - 14, a:b] = [*rgb('2a3548')[0], 255]
        if x >= 0: o[top - 15:top + 1, x:x + 1] = [*rgb('7789a0')[0], 255]
        if x + 34 < W_: o[top - 18:top + 1, x + 33:x + 34] = [*rgb('1b2433')[0], 255]
    g = G.under_wall(G.tiles('2a3548 3d4b60', '3d4b60 566680', joint='1b2433', seed=23, wear=.6)); o[base:] = G.on_pal(g, 'ink slate stone', .9)[base - LINE:]; o[base:base + 2] = [*rgb('17131c')[0], 255]; o[..., 3] = 255
    for x in (-233, 231): pass
    o = G.settle_(o, 'slate stone ink blue', 'lantern'); B = bay(H_, W_); air = np.hypot(X - 640, 0 * Y)
    for x in (-233, 231): # from orange straight into blue
        d = np.hypot(X - 640 - x, Y - (top - 30)); own = lab(o[..., :3])[..., 0]
        for rad, c in ((56, '452b22'), (34, '8a5424'), (18, 'b57c34')): k = (d < rad) & ((1 - d / rad) * .85 > B + .06); o[k, :3] = rgb(c)[0]
        k = (np.abs(X - 640 - x) < 40) & (Y >= top - 18) & (Y < base) & ((1 - d / 62) * 1.3 > B + .2); hi = k & (own > 38); o[k & ~hi, :3] = rgb('6b5a48')[0]; o[hi, :3] = rgb('b59c78')[0]
    t = TORCH(); k = t[..., 3] > 0
    for x in (-233, 231): y = top - 17 - t.shape[0]; z = 640 + x - t.shape[1] // 2; o[y:y + t.shape[0], z:z + t.shape[1]][k] = t[k]
    return G.settle_(o, 'slate stone ink blue gold wood sand', 'lantern')
def arches():
    a = pict('79'); g = a[88:166, 262:322].copy(); Y, X = np.mgrid[:78, :74]; m = ((X - 37) / 33) ** 2 + ((Y - 42) / 36) ** 2 + (noise(74, 78, 6, 3) - .5) * .5 < .9; src = beside(g, F(g), 46)[:, :74]; b = a[88:166, 320:394]; b[m] = src[m]
    w, x = sides(a, [a], [a], 90); top = LINE - 160; o = at_height(w, H_, top); up = quilt(a[:44][::-1], W_, top + 12, top=o[top:top + 12][::-1], n=40, lap=12)[::-1]; o[:top] = up[:top]
    o[:top + 60] = G.haze(o, 0, top + 60, '18261f', .8, .1, .5)[:top + 60]      # the leaves overhead: dark and plain
    o = G.haze(o, top + 60, LINE + 20, '44746a', .12, .3, .55)                      # the far trees: pale and flat
    o = G.haze(o, LINE + 20, top + 272, '3a5f50' if 0 else '2c504c', .3, .05, .55)
    cx = x + 340 - 40; X, Z, d = world(cx=cx); n = at(3, X, Z, 60); n2 = at(5, X, Z, 26)
    half = 44 + 70 * np.clip((d - 60) / 70, 0, 1); wob = (n - .5) * 90 + (n2 - .5) * 30
    fr = d / HC; dirt = np.abs(X) * fr < half + wob * fr
    sun = np.exp(-((X * fr / 170) ** 2 + ((d - 112) / 60) ** 2))
    v = .36 + (n - .5) * .2 + (n2 - .5) * .2 + sun * .24 - np.clip((d - 175) / 420, 0, .16)
    gd = tones(np.maximum(v, .24), '2b1a18 452b22 6b5a48 8f7a5e b59c78'); gv = .3 + (n - .5) * .3 + (n2 - .5) * .24 + sun * .3 - np.clip((d - 150) / 260, 0, .3); gr = tones(gv, '18261f 263d2c 3a5a38 567a48')
    gd[~dirt] = gr[~dirt]; rim = dirt & ~nd.binary_erosion(dirt, iterations=2); gd[rim & (bay(*rim.shape) < .6), :3] = rgb('2b1a18')[0]
    mask = None; pic_edge = 258 - 160 + (at(9, X * 0 + np.arange(W_)[None], d * 0, 50) - .5) * 24; pathrow = 62 + (n - .5) * 14; mask = (d > np.minimum(pic_edge, 109)) | (dirt & (d > pathrow))
    hi = G.on_pal(o, 'leaf moss', .45); o = G.on_pal(o, 'leaf moss wood sand slate', .5); o[:LINE - 60] = hi[:LINE - 60]; o = G.lonely(o, 2); o = G.lay_ground(o, gd, mask)
    off = ~dirt & (d > 90); strew(o, STONE, 40, dict(a='7789a0', b='566680', c='3d4b60', d='2a3548'), 4, off); strew(o, FERN, 90, dict(a='567a48', b='3a5a38', c='263d2c'), 6, off); strew(o, TUFT, 150, dict(a='7c9c5c', b='567a48', c='263d2c'), 7, off)
    ed = nd.binary_dilation(dirt, iterations=7) & ~nd.binary_erosion(dirt, iterations=5) & (d > 64); strew(o, TUFT, 70, dict(a='7c9c5c', b='567a48', c='263d2c'), 8, ed); strew(o, LEAF, 60, dict(a='a67a50', b='855a3a', c='452b22'), 9, dirt & (d > 60)); strew(o, STONE[1:], 14, dict(a='84868f', b='656674', c='4b4a58', d='35323f'), 10, dirt & (d > 70), sizes=(140, 62))
    return o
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
def room(wall, floor_=None, base=374):
    """A wall to stand things against. The floor's laid after, by stand()."""
    o = np.zeros((H_, W_, 4), np.uint8); mid = '%02x%02x%02x' % tuple(np.round(wall[:base, :, :3].mean((0, 1))).astype(int)); o[:base] = G.haze(wall[:base], 0, base, mid, .2, .2, .45); o[base - 2:base] = light(o[base - 2:base], (.55, .55, .62)); return o
def stand(o, floor_, ramps, mix=.5, lights='', flat=.7, far='241f2b', a=.25, tidy_=2, base=374):
    """The wall and what's by it, WALL rows under the horizon, on a floor that runs away from you: quiet, and on a few of the palette's colours."""
    d = LINE + G.WALL - base; q = np.zeros_like(o); q[d:] = o[:H_ - d]; q[:d] = o[:d][::-1]; m = q[..., 3] > 0; q = G.haze(q, 0, LINE + G.WALL + 40, far, a, a * .55, flat); q[~m] = 0
    q = G.lonely(G.on_pal(q, ramps, mix, lights), tidy_); g = np.zeros_like(o); g[LINE:] = G.on_pal(G.under_wall(floor_), 'ink ' + ramps, .9); q[~m] = g[~m]; q[..., 3] = 255; return q
def ledge(o, y, src):
    p = mirrored(src); o[y:y + p.shape[0]] = p; o[y + p.shape[0]:y + p.shape[0] + 3] = light(o[y + p.shape[0]:y + p.shape[0] + 3], (.6, .6, .68)); return o
TORCH = lambda: thing('47', (238, 14, 262, 42), warm, 1)
CANDLE = lambda: thing('37', (138, 262, 162, 292), lambda L, a, b: (L > 62) & (b > 4), 1, .1)
PLANT = lambda: thing('47', (238, 46, 262, 84), lambda L, a, b: (a < -3) | (b > 6) | (a > 5), 1, .1)
def great():
    like = light(rm('47', 116, 30, 170, 58), (1.08, 1.08, 1.08)); w = bricks(W_, 374, like); o = room(even(w, 10, .5)); dusk_up(o, ((110, .8), (50, .75))); win = shape(rm('47', 82, 14, 110, 62), [(1, 47), (1, 40), (2, 38), (2, 14), (6, 5), (13, 1), (20, 5), (25, 14), (25, 38), (27, 40), (27, 47)]); ban = thing('47', (194, 0, 238, 56), warm, 1, .1)
    for x in range(-640, 641, 160):
        for d in (-56, 56): stick(o, win, 640 + x + d - 14, 236)
        if x % 320 == 0: foot(o, ban, 640 + x, 318)
        else: foot(o, ban, 640 + x, 300)
        for d in (-29, 29): glow(o, 640 + x + d, 292, 34, k=.4); foot(o, TORCH(), 640 + x + d, 312)
    st = thing('47', (146, 152, 172, 200), lambda L, a, b: (L < 62) & (b < 2.4), 1, .3)
    for x in (-262, 262, -340, 340, -470, 470, -560, 560): foot(o, PLANT() if abs(x) in (262, 470) else st, 640 + x, 396) # nothing where anybody stands: leaves behind a head grow out of it
    return stand(o, G.runner(G.tiles('4b4a58 656674 84868f', '656674 84868f a5a6a6', joint='4b4a58', seed=12), 40, '64202a 8e2f32 b44a40', 'd4a24c', mark='d4a24c'), 'stone slate wood red gold leaf', .5, 'lantern', .85, '35323f', .16)
def vault():
    like = rm('41', 40, 22, 100, 48); w = bricks(W_, 374, like, 5); o = room(even(w, 10, .5)); dusk_up(o, ((120, .8), (60, .7)))
    r1 = rm('41', 105, 18, 171, 65); r2 = rm('41', 193, 18, 328, 65); br = [thing('41', (x0, 84, x1, 115), warm, 1, .3) for x0, x1 in ((104, 126), (126, 148), (148, 171))]; cr = rm('41', 105, 62, 149, 86); well = thing('41', (14, 44, 100, 118), lambda L, a, b: (L > 40) | (b > 4), 2, .2)
    x = 0
    for x, p, y in ((-560, r2, 374), (-420, r1, 374), (-250, r2, 374), (-250, r2, 318), (-82, r1, 374), (92, r2, 374), (92, r2, 318), (270, r1, 374), (270, r1, 318), (440, r2, 374), (590, r1, 374)): foot(o, p, 640 + x, y)
    for x, k in ((-196, 0), (-174, 1), (-185, 2), (176, 1), (198, 2), (330, 0), (352, 1), (-330, 1), (-352, 0), (-500, 2), (520, 0)): foot(o, br[k], 640 + x, 398 if x != -185 else 408)
    foot(o, cr, 640 + 385, 392); foot(o, cr, 640 - 460, 392)
    for x, y in ((-60, 392), (60, 390), (230, 396), (-400, 396), (480, 396)): glow(o, 640 + x, y - 10, 66, k=.5); foot(o, CANDLE(), 640 + x, y)
    return stand(o, G.tiles('2a3548 35323f 4b4a58', '35323f 4b4a58 656674', size=46, joint='241f2b', seed=14, wear=.8), 'stone slate wood gold moss', .5, 'lantern', .85, '241f2b', .16)
def spire():
    like = rm('37', 192, 24, 240, 38); w = alike(bricks(W_, 374, None, 8), rm('38', 60, 20, 330, 60)); o = room(even(w, 10, .5)); dusk_up(o, ((120, .8), (60, .75)))
    sh = rm('37', 23, 20, 191, 91); case = shape(rm('37', 191, 38, 240, 107), [(1, 6), (5, 1), (43, 1), (47, 6), (47, 68), (1, 68)]); ban = thing('37', (24, 206, 62, 300), lambda L, a, b: (b < -9) | (b > 6), 1, .1)
    for x in (-111, 111, -279, 279, -447, 447, -615, 615): foot(o, sh, 640 + x, 377)
    for x in (-279, 279, -447, 447, -615, 615): foot(o, sh, 640 + x, 306)
    foot(o, case, 640, 384)
    for x in (-195, 195, -363, 363, -531, 531): foot(o, ban, 640 + x, 300 if abs(x) < 200 else 230)
    for x in (-150, 150): glow(o, 640 + x, 262, 60, k=.5); foot(o, TORCH(), 640 + x, 280)
    fl = G.runner(G.tiles('2a3548 3d4b60 566680', '3d4b60 566680 7789a0', joint='2a3548'), 40, '18203c 26345c 3a5282', 'b57c34')
    return stand(o, fl, 'slate stone wood blue', .5, 'lantern', .85, '1b2433', .16)
def wall():
    like = rm('40', 62, 22, 122, 56); w = alike(bricks(W_, 374, None, 11), light(like, (1.25, 1.25, 1.25))); c = rm('40', 62, 150, 370, 456); o = room(even(w, 10, .5)); dusk_up(o, ((120, .8), (60, .7))); ban = thing('40', (130, 14, 162, 66), lambda L, a, b: (b < -8) | (b > 6), 1, .1); pil = rm('43', 80, 6, 95, 130); tc = thing('40', (16, 246, 36, 272), lambda L, a, b: (L > 60) | (b > 5), 1, .2); bl = [thing('40', b, lambda L, a, c: L > 30, 1, .3) for b in ((322, 46, 350, 78), (348, 44, 372, 72), (370, 66, 392, 86), (298, 78, 324, 106))]
    p = alike(pil, light(like, (1.4, 1.4, 1.4)))
    for x in range(-600, 601, 120):
        for y in (374, 250, 126): foot(o, p, 640 + x, y)
        o[372:378, 640 + x - 10:640 + x + 10] = light(o[372:378, 640 + x - 10:640 + x + 10], (1.5, 1.5, 1.5))
        foot(o, ban, 640 + x + 60, 316)
    for x in range(-600, 601, 120): glow(o, 640 + x, 316, 54, k=.5); foot(o, tc, 640 + x, 330)
    for x, y, k in ((-150, 392, 0), (-124, 388, 1), (150, 390, 2), (180, 396, 0), (-300, 394, 3), (330, 392, 1), (470, 394, 0), (-480, 392, 2), (-196, 402, 2)): foot(o, bl[k], 640 + x, y)
    return stand(o, G.tiles('1b2433 2a3548 3d4b60', '2a3548 3d4b60 566680', joint='1b2433', seed=16), 'slate stone wood blue gold', .5, 'lantern', .85, '1b2433', .16)
def temple_wardens():
    like = rm('38', 160, 20, 330, 48); w = alike(bricks(W_, 374, None, 14), like); f = rm('38', 104, 150, 180, 230); a = pict('38', 3.0); o = room(even(w, 10, .5)); dusk_up(o, ((120, .8), (60, .7)))
    b1 = rm('38', 63, 22, 131, 106); b2 = rm('38', 131, 34, 187, 106); b3 = shape(rm('38', 187, 60, 265, 107), [(0, 3), (50, 3), (50, 0), (77, 0), (77, 46), (0, 46)]); ban = thing('38', (22, 16, 64, 70), lambda L, a, b: (b < -8) | (b > 6), 1, .1)
    k = lambda p: (lambda q, L: (q.__setitem__((slice(0, 14), slice(None)), np.where((L[:14, :, 2:] < .8) & (L[:14, :, :1] < 40), 0, q[:14])), q)[1])(p.copy(), lab(p[..., :3]))
    for x, p in ((-120, k(b1)), (-58, k(b2)), (112, k(b1)), (60, k(b2)), (-300, b3), (290, b3), (-400, k(b2)), (400, k(b1)), (-520, k(b1)), (520, k(b2)), (600, b3)): foot(o, p, 640 + x, 400)
    glow(o, 640, 244, 110, (70, 130, 255), .6); stick(o, seal(), 640 - 53, 190)
    for x in (-200, 200, -350, 350, -480, 480, -90, 90): foot(o, ban, 640 + x, 300)
    return stand(o, G.runner(G.tiles('2a3548 35323f 4b4a58', '35323f 4b4a58 656674', joint='241f2b', seed=18), 40, '18203c 26345c 3a5282', '7789a0'), 'slate stone wood blue gold', .5, 'frost', .85, '1b2433', .16)
def temple(stone, ring, floor_=None, like=1., seed=20, up=((110, .8), (50, .72)), light_=(255, 200, 110)):
    w = recol(bricks(W_, 374, None, seed), stone, spread=(2, 98)); o = room(even(w, 10, .5)); dusk_up(o, up); p = recol(rm('43', 80, 6, 95, 130), stone, spread=(2, 92))
    for x in range(-560, 561, 160):
        for y in (376, 252, 128): foot(o, p, 640 + x, y)
    r = seal(ring)
    for x in (0, -320, 320, -640, 640): glow(o, 640 + x, 244, 110, light_, .2); stick(o, light(r, (.8, .8, .8)), 640 + x - 53, 190)
    return o
def temple_desert():
    a = light(pict('84'), (1.12, 1.3, 1.24), .98, -.02); fl = None; o = temple('3a2028 5e3830 8a5a3c b4814c d8a864 f0cc88', 'c8842c f0b848 fce488 fffbd8', fl); pl = PLANT(); jar = [thing('82', b, warm, 1, .3, 4.0) for b in ((54, 226, 72, 250), (296, 226, 312, 252))]; lamp = a[280:312, 164:186]
    for x in (-250, -72, 72, 250, -400, 400, -560, 560): foot(o, pl, 640 + x, 392)
    for x in range(-560, 561, 160): glow(o, 640 + x, 298, 50, k=.4); foot(o, TORCH(), 640 + x, 318)
    return stand(o, G.tiles('8f7a5e b59c78 d3bd94', 'b59c78 d3bd94 ead9b4', joint='8f7a5e', seed=20), 'sand wood skin gold leaf', .5, 'lantern', .85, '6b5a48', .16)
def temple_seaside():
    a = pict('83'); sea = a[214:330, 330:440]; fl = None; o = temple('0e2434 183c4c 28586a 3f7a88 66a0a4 9cc8c0', '2c9cb4 58d0d8 a8f4ec ffffff', fl, light_=(120, 230, 240))
    wt = recol(quilt(sea, W_, 34, n=30, lap=10, seed=4), '0c2c58 144a80 2070a8 3c9cc8 84d4e4 e0fcff', spread=(3, 99)); o[380:414] = wt; o[414:418] = light(o[414:418], (.55, .55, .6)); o[378:380] = light(o[376:378], (1.4, 1.4, 1.4)); jet = shape(wt[:, :11].repeat(1, 0), [(0, 0), (10, 0), (10, 33), (0, 33)])
    for x in range(-480, 481, 320):
        for y in range(286, 382, 32): stick(o, light(jet, (1.25, 1.2, 1.12)), 640 + x - 5, y)
        dots(o, ('0e2434', 640 + x - 9, 278, 18, 10), ('66a0a4', 640 + x - 8, 278, 16, 2)); 
        for q in range(9): dots(o, ('ffffff', 640 + x - 12 + int(q * 2.9), 380 + (q * 7) % 5, 3, 1))
    return stand(o, G.tiles('1c3434 2c504c 44746a', '2c504c 44746a 6c9a8a', joint='1c3434', seed=22), 'moss slate blue stone', .5, '', .85, '1c3434', .16)
def temple_field():
    g = pict('80'); fl = None; o = temple('3c2234 5a3440 80504a a87858 cca070 ecd090', 'd89c30 f8d058 fff0a0 ffffe0', fl, light_=(255, 210, 100)); c = CANDLE(); pl = PLANT(); r = np.random.default_rng(4)
    for x in range(-600, 601, 100): glow(o, 640 + x, 388, 80, k=.35)
    for k in range(46):
        x = int(r.integers(10, 1270)); y = int(r.integers(384, 404)) if k % 3 else int(r.integers(404, 420))
        if abs((x - 640 + 80) % 160 - 80) > 14: foot(o, c, x, y)
    for x in (-80, 80, -240, 240, -400, 400, -560, 560): foot(o, pl, 640 + x, 396)
    return stand(o, G.tiles('6b5a48 855a3a a67a50', '8f7a5e a67a50 c49c70', joint='63402c', seed=24), 'wood sand gold leaf', .5, 'lantern', .85, '63402c', .16)
def temple_forest():
    a = pict('78'); m = a[62:142, 344:396].copy(); d = a[70:144, 396:444]; q = m[4:78, 2:50]; Y, X = np.mgrid[:74, :48]; k = (np.abs(X - 24) < 21) & ((Y > 18) | (((X - 24) / 21) ** 2 + ((Y - 18) / 17) ** 2 < 1)); d[k] = light(q, (1.5, 1.25, .9))[k]; b = np.tile(BAY, (19, 12))[:74]; t = b > (74 - np.arange(74)[:, None]) / 60; d[k & t] = light(q, (2.3, 1.7, .8))[k & t]
    w, x = sides(a, [F(a[:, :300])], [F(a[:, 60:])], 4); top = LINE - 85; o = at_height(w, H_, top); dim = light(pict('79')[:44], (.5, .62, .78)); up = quilt(dim[::-1], W_, top + 12, top=o[top:top + 12][::-1], n=40, lap=12, seed=3)[::-1]; o[:top] = up[:top]
    lv = quilt(dim, W_, 70, n=40, lap=12, seed=8); X, Y = xy(lv); k = Y < 10 + noise(W_, 70, 26, 5) * 40 + noise(W_, 70, 7, 6) * 20 + 8 * np.abs(np.sin(X / 47)); sk = lab(o[top - 10:top + 60, :, :3])[..., 2] < -2.; k &= sk | (Y < 14); o[top - 10:top + 60][k] = lv[k]
    o[:top + 40] = G.haze(o, 0, top + 40, '18261f', .7, .1, .6)[:top + 40]; o = G.haze(o, LINE - 60, LINE + 130, '2c504c', .16, .06, .8); bl = lab(o[..., :3])[..., 2] < -3; q1, q2, q3 = G.on_pal(o, 'moss leaf slate wood gold', .5, 'lantern'), G.on_pal(o, 'slate blue', .5), G.on_pal(o, 'leaf moss', .5); q1[:LINE - 20][~(lab(o[:LINE - 20, :, :3])[..., 1] > 12)] = q3[:LINE - 20][~(lab(o[:LINE - 20, :, :3])[..., 1] > 12)]; q1[bl] = q2[bl]; o = G.lonely(q1, 2)
    X, Z, d = world(); n, n2 = at(71, X, Z, 60), at(72, X, Z, 24); g = G.tiles('1c3434 2a3548 3d4b60', '2a3548 3d4b60 566680', size=44, joint='1b2433', seed=26, wear=.8); gr = tones(np.clip(.4 + (n2 - .5) * .7, 0, .99), '18261f 263d2c 3a5a38'); fr = d / HC; m = (n > .62 + .1 * np.exp(-(X * fr / 120) ** 2)) | (np.abs(X) * fr > 190 + (n2 - .5) * 70); g[m] = gr[m]
    q = G.lay_ground(o, g, d > 100 + (at(9, np.broadcast_to(np.arange(W_)[None] * 1., d.shape), d * 0, 40) - .5) * 10); strew(q, TUFT, 150, dict(a='7c9c5c', b='3a5a38', c='18261f'), 7, m & (d > 98)); strew(q, FERN, 60, dict(a='567a48', b='3a5a38', c='18261f'), 8, m & (d > 104) & (np.abs(X) * fr > 180)); strew(q, STONE, 24, dict(a='7789a0', b='566680', c='3d4b60', d='1b2433'), 4, m & (d > 100)); return q
def blue():
    a = pict('83'); rock = samples(a[150:235, 250:330], a[230:330, 218:272]); w = recol(quilt(rock, W_, 384, n=46, lap=16, seed=5), '080e26 101c40 1c3460 305488 5080b4 88b4dc', spread=(2, 99)); o = room(even(w, 12, .5)); dusk_up(o, ((130, .8), (60, .7)))
    sea = recol(quilt(a[214:330, 330:440], 330, 60, n=30, lap=10, seed=2), '0c2c58 144a80 2070a8 3c9cc8 84d4e4 e0fcff', spread=(3, 99)); Y, X = np.mgrid[:60, :330]; m = ((X - 165) / 160) ** 2 + ((Y - 26) / 24) ** 2 + (noise(330, 60, 9, 3) - .5) * .4 < 1
    for cx in (640 + 40, 640 - 420, 640 + 500): p = sea.copy(); e = m & ~nd.binary_erosion(m, iterations=2); p[~m] = 0; p[e, :3] = hexc('9ce8f4')[:3]; stick(o, p, cx - 165, 376)
    fall = recol(quilt(a[214:330, 330:440].transpose(1, 0, 2), 30, 400, n=24, lap=8, seed=8), '144a80 2070a8 3c9cc8 84d4e4 e0fcff', spread=(3, 97))
    for x, hw in ((96, 15), (-330, 10), (520, 12)):
        fl = light(fall[:392, :hw * 2], (1.2, 1.2, 1.1)); r = np.random.default_rng(x + 900); ed = lambda k: nd.gaussian_filter1d(r.random(392), 9) * 60 % 1 * 0 + np.clip((nd.gaussian_filter1d(r.random(392) - .5, 11) * 26 + nd.gaussian_filter1d(r.random(392) - .5, 3) * 7) + 3.2, 0, 9); l_, r_ = ed(0), ed(1); yy, xx = np.mgrid[:392, :hw * 2]; wide_ = np.clip((yy - 300) / 92., 0, 1) * 3; out_ = (xx < l_[:, None] - wide_) | (xx > hw * 2 - 1 - r_[:, None] + wide_); fl[out_] = 0; rimm = ~out_ & (nd.binary_dilation(out_, iterations=2)); fl[rimm & (yy % 11 < 7), :3] = rgb('b8f0ff')[0]; fl[rimm & (yy % 11 >= 7), :3] = rgb('86a6c8')[0]; stick(o, fl, 640 + x - hw, 0)
        for q in range(16): dots(o, ('ffffff', 640 + x - hw - 5 + int(q * (hw * 2 + 10) / 16), 392 + (q * 7) % 7, 3, 2))
        glow(o, 640 + x, 380, 60, (90, 140, 200), .25)
    for x, y, k in ((-140, 384, 1), (-116, 392, .7), (-190, 392, .8), (210, 388, 1.), (236, 396, .7), (360, 390, .9), (-520, 394, 1.), (430, 396, .7), (-260, 398, .6)):
        for dx, l, r in ((-9, .6, 5), (9, .7, 5), (0, 1, 7)):
            ln = 46 * k * l; Yc, Xc = np.mgrid[:H_, :W_]; u = (y - Yc) / ln; v = Xc - (640 + x + dx * k + (y - Yc) * dx * .02); hw = r * k * np.where(u < .7, 1, (1 - u) / .3); z = (u >= 0) & (u <= 1) & (np.abs(v) <= hw); t = np.where(v < -hw * .35, 3, np.where(v < hw * .3, 2, 1)); pal = ramp('1c3c88 3878c8 74c8f0 d4fcff'); o[z, :3] = pal[np.clip(t[z] - (np.abs(v[z]) > hw[z] - 1.2) * 3, 0, 3)]; o[z, 3] = 255
        glow(o, 640 + x, y - 22, 56, (90, 190, 255), .6)
    X, Z, d = world(); n, n2 = at(61, X, Z, 64), at(62, X, Z, 20); lit = np.exp(-((X * d / HC / 180) ** 2 + ((d - 112) / 62) ** 2)); g = tones(np.clip(.34 + (n - .5) * .4 + (n2 - .5) * .3 + lit * .22 - np.clip((d - 170) / 400, 0, .16), 0, .99), '18203c 26345c 3d4b60 566680'); cr = (np.abs(n - .5) < .012) & (d > 60); g[cr, :3] = rgb('18203c')[0]
    q = stand(o, g, 'blue slate ink', .5, 'frost', .8, '18203c', .2); strew(q, STONE, 40, dict(a='7789a0', b='566680', c='3d4b60', d='26345c'), 4, d > 66, clear=(470, 810, 92, 130)); return q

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
CALM = dict(day=('blue slate sand', .8), dawn=('blue plum rose skin sand', .75), sunset=('blue plum rose skin sand', .85), dusk=('blue plum rose slate', .8), night=('blue slate plum ink', .9), rain=('slate', .7))
def quiet_sky(o, kind): r, sat = CALM[kind]; return G.lonely(G.on_pal(light(o, sat=sat), r, .9 if kind in ('day', 'night') else .7), 1)
def sky_day():
    o = shaded(W_, SKY, '2450b0 2c5cbc 366cc8 447cd4 5890de 70a4e6 8cb8ea a8cbec c4d8ea dfe0e0 f2e2cc f8dcb8', 2.1)
    a = pict('80'); c1 = cloudcut('80', (2, 10, 126, 72)); c2 = cloudcut('80', (178, 24, 160, 48)); c3 = cloudcut('80', (262, 74, 70, 24)); c4 = cloudcut('80', (344, 6, 90, 32)); c5 = cloudcut('80', (344, 6, 90, 32)); w1 = cloudcut('87', (30, 50, 160, 70), -7)
    for p, x, y, f in ((c1, 470, 286, 0), (c2, 690, 312, 0), (c4, 610, 240, 0), (c5, 860, 254, 0), (c3, 580, 366, 0), (c3, 800, 372, 1), (c4, 480, 226, 1), (c2, 190, 300, 1), (c1, 1080, 300, 1), (c5, 40, 200, 1), (c3, 330, 326, 1), (c4, 300, 176, 1), (c3, 960, 322, 0), (c1, 760, 110, 1), (c2, 380, 90, 0), (c5, 560, 60, 1), (c4, 960, 120, 0), (c2, 1000, 40, 1), (c1, 100, 70, 0)): stick(o, p, x, y, f)
    return o
def band(*parts, laps=60):
    o = parts[0]
    for p in parts[1:]: o = beside(o, p, laps)
    return o
def sky_sunset(): p = light(pict('86')[:94, 118:448], (1.06, .98, .9)); return taller(fill_to([p, p[:, ::-1]], 60), SKY, '3a4478', 60, mix=40)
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
def sky_day_(): return quiet_sky(sky_day(), 'day')
if __name__ == '__main__':
    for n in sys.argv[1:]:
        o = globals()[n.replace('-', '_')](); o = quiet_sky(o, n[4:]) if n[:3] == 'sky' else o; np.save(f'/tmp/stage-{n}.npy', o); import lightup, skies; o = skies.sky(n[4:], sky_day_() if n != 'sky-day' else o) if n[:3] == 'sky' else lightup.lit(n, o); save(o, n if n[:3] == 'sky' else 'stage-' + n, 48 if n[:3] == 'sky' else 72 if n in ('arches', 'dunes', 'shore', 'barley', 'hedges', 'hill', 'roof') else 52)

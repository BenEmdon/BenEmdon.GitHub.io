"""The artist's own close-ups, dot for dot: every tone, fold and jewel as drawn. All of a person's moods share one small palette of the sheet's own colours, and each is laid on the grid where its eyes and mouth come out sharpest."""
import sys, os, pickle, hashlib; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import busts
from lift import *
from busts import BOX, TALL, clean, hue
W, H = 100, 90
Y, X = np.mgrid[:H, :W]
#        sheet, scale, eye row, middle of the face (both in the old drawing's dots), turned over, hat rows to take out, extra rows down
SPOT = {'hero-her': ('01', .9, 31, 47, 0), 'hero-him': ('07', .89, 36, 35, 0), 'becalyn': ('09', 1.0, 34, 42, 0), 'baker': ('18', .87, 48, 48, 0), 'innkeeper': ('19', .87, 43, 27, 1), 'lampsister': ('20', .87, 42, 29, 1),
    'smith': ('12.0', .86, 39, 42, 0), 'osk': ('12.1', .93, 42, 23, 1), 'old-knight': ('12.2', .86, 37, 25, 1), 'peddler': ('12.3', .86, 43, 30, 1), 'hat-seller': ('14', 1.02, 43, 32, 1), 'moth-seller': ('15', 1.05, 46, 35, 1), 'witch': ('16', 1.05, 46, 40, 1), 'cook': ('17', 1.03, 46, 35, 1),
    'wizard': ('51', .88, 47, 38, 1), 'guard-sword': ('21', .95, 44, 37, 0), 'guard-halberd': ('22', 1.0, 48, 32, 0), 'guard-archer': ('23', .92, 38, 40, 0), 'guard-torch': ('24', .92, 45, 30, 0), 'dizzy': ('02', .9, 31, 47, 0)}
BOX['02'] = [(845, 295, 1655, 1075)]; TALL['02'] = 86
N = 5; S = 5     # looks at N by N places in a dot; tries S by S ways of laying the grid
def vote(P, B, near, k, d, ox, oy, x0, y0, w, h, dark, L, soft=.42, reach=1):
    """Which colour each dot has most of, the middle of it counting most and a little of its neighbours."""
    n = N; m = n * (1 + 2 * reach) if reach else n; u = (np.arange(n) + .5) / n
    gx = (ox + (np.arange(-1 if reach else 0, w + (1 if reach else 0))[:, None] + u[None]) * d).ravel(); gy = (oy + (np.arange(-1 if reach else 0, h + (1 if reach else 0))[:, None] + u[None]) * d).ravel()
    ix = np.clip(gx.astype(int), 0, P.shape[1] - 1); iy = np.clip(gy.astype(int), 0, P.shape[0] - 1); lab_ = np.where(B[np.ix_(iy, ix)], k, near[np.ix_(iy, ix)]); lab_[(gy < 0) | (gy >= P.shape[0])] = k; lab_[:, (gx < 0) | (gx >= P.shape[1])] = k
    g = np.exp(-((np.arange(m) + .5) / n - (.5 + reach)) ** 2 / soft ** 2); V = np.zeros((h, w, k + 1))
    for c in np.unique(lab_):
        q = (lab_ == c).astype(float); q = nd.convolve1d(q, g, 0, mode='constant'); q = nd.convolve1d(q, g, 1, mode='constant'); V[..., c] = q[(reach * n + n // 2)::n, (reach * n + n // 2)::n][:h, :w]
    V /= g.sum() ** 2; V[..., :k] *= np.where(L < 38, dark, 1.); return V
def moods(who, k=64, dark=1.18, only=None):
    n, z, e, cx, fl = SPOT[who][:5]; f = f'/tmp/scenes_tl_{who}_{hashlib.md5(open(__file__, "rb").read()[:0] + str((SPOT[who], k, dark, N, S, 11)).encode()).hexdigest()[:8]}.pkl'
    if os.path.exists(f): return pickle.load(open(f, 'rb'))
    n, i = (n.split('.') + [None])[:2]; bx = BOX[n] if i is None else [BOX[n][int(i)]]; a = sheet(n)
    if n in ('12', '14'): clean(n, 23 if n == '12' else 19.5)
    b = bare_of(n); d = (bx[0][3] - bx[0][1]) / (TALL.get(n, 88) * z); cr = []; px = []
    for x0, y0, x1, y1 in bx:
        P = a[y0:y1, x0:x1]; B = b[y0:y1, x0:x1].copy(); cr.append((P, B)); px.append(P[~B])
    allp = np.concatenate(px).astype(float); cols, near = few(allp, k); K = len(cols); L = lab(cols)[:, 0]; out = []; at = 0
    for (P, B), q in zip(cr, px):
        ne = np.zeros(B.shape, int); ne[~B] = near[at:at + len(q)]; at += len(q); h = int(np.ceil(P.shape[0] / d)) + 1; w = int(np.ceil(P.shape[1] / d)) + 1; best = None; ey, ex = e * z, cx * z
        for sy in range(S):
            for sx in range(S):
                ox, oy = -sx / S * d, -sy / S * d; r0, r1, c0, c1 = int(ey - 7), int(ey + 19), int(ex - 17), int(ex + 18); V = vote(P[...], B, ne, K, d, ox + c0 * d, oy + r0 * d, 0, 0, c1 - c0, r1 - r0, dark, L, reach=0); s = V[..., :K].max(-1).mean() + .5 * np.sort(V[..., :K].max(-1).ravel())[:80].mean()
                if best is None or s > best[0]: best = (s, ox, oy)
        _, ox, oy = best; V = vote(P, B, ne, K, d, ox, oy, 0, 0, w, h, dark, L); empty = V[..., K]; pick = V[..., :K].argmax(-1); o = np.zeros((h, w, 4), np.uint8); m = empty < .5; o[m, :3] = np.round(cols[pick[m]]); o[m, 3] = 255; out.append(o)
    r = []; x0 = int(round(50 - cx * z)); y0 = int(round(46 - e * z))
    for o in out:
        bad = {'bad': clean(n, 23 if n == '12' else 19.5)} if n in ('12', '14') else {}
        if ground(a)[1] < 90 and ground(a)[0] > 140: o = rimfix(o, **bad)
        o = magenta(o, n); c = np.zeros((H + 60, W + 60, 4), np.uint8); h, w = o.shape[:2]; yy, xx = y0 + 30, x0 + 30; c[max(0, yy):yy + h, xx:xx + w] = o[max(0, -yy):, :][:H + 60 - max(0, yy), :W + 60 - xx]; r.append(c)
    ref = r[0]
    for j in range(1, len(r)): r[j] = join(ref, r[j])
    if fl: r = [np.roll(o[:, ::-1], 1, 1) for o in r]
    pickle.dump(r, open(f, 'wb')); return r
def join(a, b, t=4):
    """The next mood slid until its clothes and hair lie on the first one's."""
    A, B = lab(a[..., :3]) * (a[..., 3:] > 0), lab(b[..., :3]) * (b[..., 3:] > 0); best = None
    for dy in range(-t, t + 1):
        for dx in range(-t, t + 1):
            q = np.roll(B, (dy, dx), (0, 1)); s = np.minimum(np.abs(A - q).sum(-1), 25)[60:120, 10:150].sum() 
            if best is None or s < best[0]: best = (s, dy, dx)
    return np.roll(b, best[1:], (0, 1))
def magenta(o, n):
    if n == '14' or ground(sheet(n))[1] > 90 or ground(sheet(n))[0] < 140: return o
    L = lab(o[..., :3]); q = (o[..., 3] > 0) & (np.abs((hue(L) + 28 + 180) % 360 - 180) < 13) & (np.hypot(L[..., 1], L[..., 2]) > (17 if n == '12' else 12))
    for y, x in zip(*np.where(q)):
        a = o[max(0, y - 1):y + 2, max(0, x - 1):x + 2].reshape(-1, 4); k = q[max(0, y - 1):y + 2, max(0, x - 1):x + 2].reshape(-1); a = a[(a[:, 3] > 0) & ~k]
        if len(a): o[y, x, :3] = a[a[:, :3].sum(1).argmin(), :3]
        else: o[y, x] = 0
    return o
def crisp(R, k=15, box=(35, 40, 68, 63), seed=4):
    """Eyes and mouths out of few, clear colours: in the face every dot takes the nearest of k, picked so that the darkest, the brightest and the strongest are among them. No in-between shades beside a lash or a lip."""
    x0, y0, x1, y1 = [v + 30 for v in box]; P = np.concatenate([o[y0:y1, x0:x1][o[y0:y1, x0:x1, 3] > 0][:, :3] for o in R]); u, n = np.unique(P, axis=0, return_counts=True); L = lab(u); w = n ** .6; i = [int(n.argmax())]
    while len(i) < k: d = ((L[:, None] - L[i][None]) ** 2).sum(-1).min(1) * w; i.append(int(d.argmax()))
    c = L[i]
    for _ in range(12):
        near = ((L[:, None] - c[None]) ** 2).sum(-1).argmin(1); c = np.array([(L[near == j] * n[near == j, None]).sum(0) / n[near == j].sum() if (near == j).any() else c[j] for j in range(k)])
    near = ((L[:, None] - c[None]) ** 2).sum(-1).argmin(1); col = np.array([u[near == j][n[near == j].argmax()] if (near == j).any() else u[0] for j in range(k)]); to = {tuple(a): col[b] for a, b in zip(u, near)}; out = []
    for o in R:
        o = o.copy(); q = o[y0:y1, x0:x1]
        for y, x in zip(*np.where(q[..., 3] > 0)): q[y, x, :3] = to[tuple(q[y, x, :3])]
        out.append(o)
    return out
def specks(o, least=2, near=9, keep=None):
    """A dot on its own goes to whatever is most like it next door, unless it's a glint."""
    o = o.copy()
    for _ in range(2):
        L = lab(o[..., :3]); m = o[..., 3] > 0; q = o.copy(); D = np.zeros(m.shape, int)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                if dy or dx: D += (np.sqrt(((L - np.roll(L, (dy, dx), (0, 1))) ** 2).sum(-1)) < 3.2) & np.roll(m, (dy, dx), (0, 1))
        for y, x in zip(*np.where(m & (D < least - 1 + 0))):
            if keep is not None and keep[y, x]: continue
            if not (0 < y < H - 1 and 0 < x < W - 1): continue
            r = o[y - 1:y + 2, x - 1:x + 2].reshape(-1, 4); l = L[y - 1:y + 2, x - 1:x + 2].reshape(-1, 3); e = np.sqrt(((l - l[4]) ** 2).sum(-1)); e[4] = 99; e[r[:, 3] == 0] = 99
            if (e < 99).sum() < 6: continue
            if e.min() < 25: q[y, x, :3] = r[e.argmin(), :3]
        o = q
    return o
def frame(o): return o[30:30 + H, 30:30 + W].copy()
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(6) as ex: R = dict(zip(SPOT, ex.map(moods, SPOT)))
    show([frame(o) for k in SPOT for o in R[k][:1]], '/tmp/scenes_tl.png', up=3, cols=5, bg=(61, 75, 96)); print({k: len(v) for k, v in R.items()})

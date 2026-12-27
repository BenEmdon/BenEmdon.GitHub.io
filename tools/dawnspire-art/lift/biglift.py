"""The artist's close-ups again for the story pictures, at the finest dots his sheets hold: same faces, hair and clothes, nothing enlarged and nothing drawn over."""
import truelift as T
from truelift import *
def drawn(who, K, k=96):
    """All moods of one person at K dots to every dot of a close-up, whole and unclipped, with where the eyes' row and the middle of the face are."""
    n, z, e, cx, fl = SPOT[who][:5]; f = f'/tmp/scenes_big_{who}_{K}_{k}.pkl'
    if os.path.exists(f): return pickle.load(open(f, 'rb'))
    n, i = (n.split('.') + [None])[:2]; bx = BOX[n] if i is None else [BOX[n][int(i)]]; a = sheet(n); b = bare_of(n); d = (bx[0][3] - bx[0][1]) / (TALL.get(n, 88) * z) / K; print(who, 'pixels to a dot', round(d, 2)); cr = []; px = []
    for x0, y0, x1, y1 in bx: P = a[y0:y1, x0:x1]; B = b[y0:y1, x0:x1].copy(); cr.append((P, B)); px.append(P[~B])
    allp = np.concatenate(px).astype(float); cols, near = few(allp, k); L = lab(cols)[:, 0]; out = []; at = 0
    for (P, B), q in zip(cr, px):
        ne = np.zeros(B.shape, int); ne[~B] = near[at:at + len(q)]; at += len(q); h = int(np.ceil(P.shape[0] / d)); w = int(np.ceil(P.shape[1] / d)); V = vote(P, B, ne, len(cols), d, 0, 0, 0, 0, w, h, 1.12, L, soft=.46); o = np.zeros((h, w, 4), np.uint8); m = V[..., -1] < .5; o[m, :3] = np.round(cols[V[..., :-1].argmax(-1)[m]]); o[m, 3] = 255
        if ground(a)[1] < 90 and ground(a)[0] > 140: o = rimfix(o)
        o = magenta(o, n); out.append(o[:, ::-1] if fl else o)
    r = (out, int(round(e * z * K)), [int(round(cx * z * K)) if not fl else o.shape[1] - int(round(cx * z * K)) for o in out]); pickle.dump(r, open(f, 'wb')); return r
EYES = {'becalyn': [((74, 81, 25, 17), -1), ((120, 81, 25, 17), 1)]}; LIPS = {'becalyn': (109, 119)}
INKS = dict(K='28141a', k='3c1c22', s='fdd5ad', l='f0b890', r='b0604c', R='dc8c74', m='5c1c24', t='fcecc8', g='c46058')
hx = lambda c: np.array(hexc(INKS[c])[:3])
def ys_(o): return np.mgrid[:o.shape[0], :o.shape[1]]
def tone_(o, box):
    x, y, w, h = box; c = o[y:y + h, x:x + w].reshape(-1, 4); c = c[c[:, 3] > 0][:, :3]; u, n = np.unique(c, axis=0, return_counts=True); L = lab(u); n = n * ((L[:, 0] > 82) & (L[:, 0] < 95)); return u[n.argmax()]
def shut_big(o, who, up=False):
    """Lids down, or, with up, eyes closed by a smile: skin where the eye was, one thick lash line, a crease."""
    o = o.copy(); y_, x_ = ys_(o)
    for (x, y, w, h), sx in EYES[who]:
        L = lab(o[..., :3]); r = (x_ >= x) & (x_ < x + w) & (y_ >= y) & (y_ < y + h) & (o[..., 3] > 0); hair = (L[..., 1] > 7) & (L[..., 0] < 60) & (L[..., 0] > 24) & ((x_ - (x + w / 2)) * sx > w * .36); sk = tone_(o, (x, y + h - 2, w, 8)); o[..., :3][r & ~hair] = sk; cx = x + w / 2 - .5 - sx; u = (x_ - cx) / (w * .44); mid = (y + 14 - 7 * u ** 2 + (u * sx > 0) * -1.2 * np.abs(u)) if not up else (y + 6 + 6.4 * u ** 2)
        t = np.clip(1.9 - 1.1 * np.abs(u) ** 2.2, .6, 9); m = r & (np.abs(u) <= 1) & (np.abs(y_ - mid) < t); o[..., :3][m] = hx('K'); e = r & (np.abs(u) <= 1) & (y_ - mid < -t) & (y_ - mid > -t - 1.01) & (np.abs(u) < .8); o[..., :3][e] = hx('l') if not up else sk
        if not up: c = r & (np.abs(u) < .8) & (np.abs(y_ - mid + 7) < .5); o[..., :3][c] = hx('l')
        for i in (0, 1): a, b = int(round(cx + sx * w * (.40 - .12 * i))), int(round(mid[0, int(np.clip(cx + sx * w * (.40 - .12 * i), 0, o.shape[1] - 1))])); [o.__setitem__((b + (1 + j if not up else 0 + j), a + sx * (j + 1)), [*hx('K'), 255]) for j in range(3 - i)]
    return o
def half_big(o, who, n=3):
    """Lids half down: the lash line comes down over the iris."""
    o = o.copy()
    for (x, y, w, h), sx in EYES[who]:
        was = o[y:y + 9, x:x + w].copy(); L = lab(was[..., :3]); m = (L[..., 0] < 32); keep = np.zeros_like(m); q = o[y:y + 9, x:x + w, :3]; q[m & (np.arange(9)[:, None] < 6)] = tone_(o, (x, y + h - 2, w, 8)); z = o[y + n:y + n + 9, x:x + w, :3]; z[m] = was[..., :3][m]
    return o
def says(o, who, kind):
    """A mouth in her own lip colours. small, talk, laugh: how far it's open."""
    o = o.copy(); y_, x_ = ys_(o); cx, cy = LIPS[who]; r = (np.abs(x_ - cx) < 15) & (y_ > cy - 7) & (y_ < cy + 8); o[..., :3][r & (o[..., 3] > 0)] = tone_(o, (cx - 16, cy - 8, 32, 5))
    if kind == 'rest': kind = None
    w, h = dict(small=(6, 3.4), talk=(8, 6), laugh=(11, 8.4))[kind]; top = cy - 3 + (np.abs(x_ - cx) / w) ** 2 * (1. if kind != 'laugh' else -1.4); u = (x_ - cx) / w; low = top + h * np.sqrt(np.clip(1 - u ** 2, 0, 1)); m = (np.abs(u) < 1) & (y_ >= top) & (y_ <= low)
    e = nd.binary_dilation(m, np.ones((3, 3))) & ~m; o[..., :3][e] = hx('r'); o[..., :3][m] = hx('m'); o[..., :3][m & (y_ < top + (2.2 if kind != 'small' else 1.2)) & (np.abs(u) < .78)] = hx('t'); o[..., :3][m & (((x_ - cx) / (w * .62)) ** 2 + ((y_ - low.max() - .5) / (h * .42)) ** 2 < 1)] = hx('g'); lo = cy - 3 + h + 3; o[..., :3][(np.abs(x_ - cx) < w * .45) & (np.abs(y_ - lo) < .6)] = hx('l'); return o
def breeze(o, f, n, cx, y0, inner=34, outer=62, amp=1.7, long=19.):
    """The loose hair at the sides goes over by a dot or two, more the further it hangs from the face."""
    q = np.zeros_like(o); X_ = np.arange(o.shape[1]); k = np.clip((np.abs(X_ - cx) - inner) / (outer - inner), 0, 1)
    for y in range(o.shape[0]): d = np.sin(y / long - f / n * 2 * np.pi) * amp * np.clip((y - y0) / 70, 0, 1); s = X_ - np.round(d * k).astype(int); ok = (s >= 0) & (s < o.shape[1]); q[y, ok] = o[y, s[ok]]
    return q
def tidy_(o): l, n = nd.label(o[..., 3] > 0, np.ones((3, 3))); z = nd.sum(o[..., 3] > 0, l, range(n + 1)); z[0] = 0; o = o.copy(); o[l != z.argmax()] = 0; return np.pad(o, ((2, 0), (6, 6), (0, 0)))
WHO = dict(bec='becalyn', her='hero-her', him='hero-him')
def feeling(who, mood, eyes='open', frames=4, K=2.6):
    """What the story needs of somebody: four frames of moving hair, lids half and all the way down, and two shapes of the mouth."""
    w = WHO[who]; O, e, c = drawn(w, K); i = dict(rest=0, smile=1, sad=2, shock=3)[mood]; o = O[i]
    if who == 'bec':
        if eyes == 'half': o = half_big(o, w)
        if eyes == 'arch': o = shut_big(o, w, True)
        sad = o.copy(); s3 = O[3]; bx = (slice(110, 128), slice(94, 124)); sad[bx] = s3[bx]
        X_ = [half_big(o, w) if eyes == 'open' else o, shut_big(o, w) if eyes != 'arch' else o, says(o, w, 'laugh' if mood == 'smile' else 'talk') if mood != 'sad' else sad, says(o, w, 'small')]
    else: X_ = [o] * 4
    B = [breeze(o, f, frames, c[i], e, 30 if who != 'him' else 40, 62 if who != 'him' else 70, 1.7 if who != 'him' else 1.) for f in range(frames)]; B[0] = o; return [tidy_(a) for a in B + X_]
def king():
    """The king near enough to see the steam: the boy's face grown up, in the king's own grey hair and beard, pink ermine, blue robe, brocade and crown."""
    import portrait as p
    from artist import recolour
    K = 2.6; O, e, c = drawn('hero-him', K); s = O[0]; p.fine(K, 100, 124); o = p.blank(); X, Y = p.X, p.Y; G = '2a262c 443e46 605860 7c747a 989094 b2aaac cac2c2'; mi = lambda q: [(100 - x, y) for x, y in q]; rng = np.random.default_rng(4)
    f = p.blank(); y0, x0 = int(round(46 * K)) - e, int(round(50 * K)) - c[0]; f[y0:y0 + s.shape[0], x0:x0 + s.shape[1]] = s; L = lab(f[..., :3]); h, ch = hue(L) % 360, np.hypot(L[..., 1], L[..., 2]); m = f[..., 3] > 0
    face = p.area([(36, 42), (46, 41), (50, 30), (57, 31), (63, 41), (63, 54), (55, 64), (44, 64), (37, 55)], False); skin_ = m & face & (L[..., 0] > 68) & (h < 72) & (h > 40); hair = m & (Y < 64) & ~face; f = recolour(f, hair, G, (1, 99)); br = m & face & (Y < 44) & (Y > 33) & ~skin_ & (h > 40) & (L[..., 0] < 78); f = recolour(f, br, G, (1, 90)); f[Y > 64] = 0; L = lab(f[..., :3]); h, ch = hue(L) % 360, np.hypot(L[..., 1], L[..., 2]); eye_b = (Y > 42) & (Y < 50) & (X > 36) & (X < 63); gold_ = m & (h > 58) & (ch > 11.5) & ~eye_b; right = m & ((X > 61.5) | (X > 60) & (L[..., 0] < 74)) & (Y > 42) & (Y < 64); f = recolour(f, gold_ | right, G, (1, 99)); ir = m & eye_b & (h > 15) & (ch > 7) & (L[..., 0] < 84) & (L[..., 0] > 34) & (np.abs(Y - 45.6) < 1.8) & ((np.abs(X - 41.2) < 1.8) | (np.abs(X - 55.) < 1.9)); f = recolour(f, ir, '24406c 3c608c 6488ac 9cb8cc', (4, 96))
    p.torso(o, '0c1430 14224c 1c3468 284884 3c62a0 5880b8', top=69, wide=42, base=.5, bot=140)
    for q, v in (([(20, 84), (16, 100), (17, 124)], .24), ([(26, 80), (22, 98), (24, 124)], .66), ([(80, 84), (84, 100), (83, 124)], .2), ([(75, 82), (78, 100), (76, 124)], .56)): p.strand(o, q, (.7, 1.6, 1.2), '0c1430 14224c 1c3468 284884 3c62a0 5880b8', v, line=False, amp=0)
    g = p.area([(41, 66), (59, 66), (63, 126), (37, 126)], False); GB = '4c2a10 7c4c18 a87024 c8942c e4bc50 f4d880'; p.blob(o, g, GB, .5)
    for j in np.arange(69, 125, 3.4):
        for i in np.arange(39, 62, 4.6): x = i + (int(j) % 2) * 2.2 + rng.random() * .8; k = [(x - 1.4, j + .8), (x, j - .9), (x + 1.5, j + .2), (x + .5, j + 1.3)]; t = p.blank(); p.strand(t, k, (.3, .45, .45, .25), GB, .74 - .012 * (x - 45), line=False, amp=0); q = (t[..., 3] > 0) & g; o[q] = t[q]
    F = '6a5054 947478 b4989a ccb4b4 dfccca f0e4e0'
    for n, q in enumerate(([(43, 64), (33, 65), (23, 71), (18, 82), (20, 126), (36, 126), (37, 92), (41, 76), (47, 69)],) * 2):
        q = mi(q) if n else q; a = p.area(q); p.blob(o, a, F, .62 - .1 * n, puff=4, line=None); ys, xs = np.where(a); done = []
        for i in rng.permutation(len(ys))[:9000]:
            x, y = X[ys[i], xs[i]], Y[ys[i], xs[i]]
            if any((x - u) ** 2 + ((y - v) * 1.1) ** 2 < 10 for u, v in done): continue
            done.append((x, y))
        for x, y in sorted(done, key=lambda u: u[1]): d = 1 if n else -1; p.strand(o, [(x - .4 * d, y - 1.8), (x + d * .5, y + .4), (x + d * 1.2, y + 2.2)], (1.3, 1.6, .8), F, .66 - .1 * n + rng.random() * .3 - .15, line=False, amp=0)
    m = f[..., 3] > 0; o[m] = f[m]
    for n, (q, w, v) in enumerate((([(38, 32), (33, 44), (33.6, 57), (29, 68)], (2.6, 3.8, 3.6, .8), .5), ([(38, 36), (35.4, 48), (37, 60)], (1.4, 2.2, .6), .66), ([(36, 34), (30, 46), (30, 58), (26, 66)], (1.6, 2.4, 2.2, .5), .42), ([(37, 40), (34, 52), (35, 64), (33, 70)], (.6, 1.4, 1.4, .4), .74))): p.strand(o, q, w, G, v, amp=0); p.strand(o, mi(q), w, G, v - .1, amp=0)
    zone = p.area([(37, 37.6), (63, 37.6), (63.6, 51), (36.4, 51)], False) & (o[..., 3] > 0); L = lab(o[..., :3]); warm = nd.binary_dilation((hue(L) % 360 < 80) & (np.hypot(L[..., 1], L[..., 2]) > 8), iterations=2); inner = zone & (X > 37.2) & (X < 61.8) & ((X < 47.4) | (X > 51.6) | (Y < 48)) & (Y < 50) & (warm | (Y > 39)); fc = o[(Y > 50) & (Y < 53) & (X > 40) & (X < 46), :3]; uq, nq = np.unique(fc, axis=0, return_counts=True); SK = '%02x%02x%02x' % tuple(int(v) for v in uq[nq.argmax()]); inner |= p.area([(37.4, 49), (62, 49), (62, 54.6), (38, 54.6)], False) & (warm | (X < 60)); o[inner, :3] = hexc(SK)[:3]; o[inner & (X < 38.4 + (Y - 42) * .05), :3] = hexc('eca468')[:3]; o[inner & (X > 60.4 - (Y - 40) * .05), :3] = hexc('eca468')[:3]
    o[p.area([(51.8, 41.6), (52.8, 40.8), (52.2, 45), (53.2, 49), (53.8, 51.6), (52, 50.2), (51.2, 46)], False), :3] = hexc('eca468')[:3]; ns = p.area([(47.4, 51.8), (48.8, 49.6), (51, 49), (53, 50), (54, 52), (53, 54.4), (50.6, 55), (48.2, 54.2)]); o[ns, :3] = hexc('f0a870')[:3]; o[ns & (np.hypot(X - 50, (Y - 50.9)) < 1.9), :3] = hexc('ffd8a4')[:3]; o[ns & (np.hypot(X - 49.7, (Y - 50.5)) < .7), :3] = hexc('fff0d0')[:3]; o[ns & (Y > 53) | ns & (X > 53), :3] = hexc('c87848')[:3]
    L = lab(o[..., :3]); hr_ = (Y > 28) & (Y < 41) & (X > 49) & (X < 60) & (hue(L) % 360 < 64) & (np.hypot(L[..., 1], L[..., 2]) > 10) & (L[..., 0] < 76); o[hr_, :3] = hexc('d89458')[:3]; o[hr_ & (L[..., 0] < 50), :3] = hexc('7a5a48')[:3]
    for ex, d in ((42.2, -1), (56.6, 1)):                                           # his own eyes: older, kinder, a lid with some weight, a pouch under
        x, y = X * K, Y * K; cx, cy = round(ex * K), round(45.4 * K); u = (x - cx) / 10.2; t = np.clip(1 - u * u, 0, 1); up_, lo = cy - 3.9 * t ** .7 + d * u * .9, cy + 3.3 * t ** .8 + d * u * .9; al = (np.abs(u) < 1) & (y >= up_) & (y <= lo); put = lambda m, c: o.__setitem__((m & (o[..., 3] > 0), slice(0, 3)), hexc(c)[:3])
        put(al, 'f4ece0'); put(al & (y < up_ + 2.6), 'd0c4bc'); r = np.hypot(x - cx, (y - cy + .4)); put(al & (r < 4.7), '24406c'); put(al & (r < 3.9), '4c74a4'); put(al & (r < 3.9) & (y > cy + .6), '84a8cc'); put(al & (r < 1.9), '101a2c'); put((np.abs(x - cx + 1.6) < 1.1) & (np.abs(y - cy + 1.6) < 1.1) & al, 'ffffff')
        w_ = np.abs(u) < 1.1; put(w_ & (y >= up_ - 1.7) & (y < up_ + .4), '3a2826'); put((np.abs(u) < .8) & (np.abs(y - lo - .5) < .6), 'c08058'); put((np.abs(u) < .98) & (np.abs(y - up_ + 4.4 - np.abs(u)) < .6), 'c88858'); put((np.abs(u) < .72) & (np.abs(y - lo - 4 + 1.6 * u * u * 2) < .55), 'e0a070')
        for q in ([(ex + d * 4.7, 45.4), (ex + d * 6, 44.4)], [(ex + d * 4.8, 46.6), (ex + d * 6.2, 46.8)], [(ex + d * 4.4, 47.8), (ex + d * 5.6, 48.9)]): p.strand(o, q, (.22, .22), 'c88858 c88858', .5, line=False)
    for i in range(9):                                                              # the single hairs that make it hair
        u = i / 8; q = [(37.6 - 5 * u, 34 + 3 * u), (34.4 - 4.4 * u, 45 + 2 * u), (35 - 5 * u, 57 + u), (32.6 - 7 * u, 66 + (i % 3))]
        for z, dk in ((q, 0), (mi(q), .12)): p.strand(o, z, (.25, .62, .55, .2), G, (.86, .3, .62)[i % 3] - dk, line=False, amp=0)
    for r, (w, v) in enumerate(((2.6, .3), (2.2, .46), (1.7, .6), (1.1, .74))):        # the beard, short and thick
        xs = np.linspace(-13.6, 13.6, 9 + r * 2)
        for x in sorted(xs, key=lambda v_: -abs(v_)): t = 1 - (abs(x) / 14.6) ** 2; a = 51 + 9.6 * t ** .5 + (r > 1) * .8; b_ = 64 + 14.5 * t ** .6 - r * 1.8; k = 50 + x; p.strand(o, [(k, a), (k + x * .05 + rng.random() - .5, (a + b_) / 2), (50 + x * .8 + rng.random() * 1.4 - .7, b_)], (w * .7, w, .35), G, v - .005 * x, amp=0)
    mo = p.area([(46.5, 57.6), (50, 57), (53.5, 57.6), (52, 60.2), (48, 60.2)]); o[mo, :3] = hexc('5c1c24')[:3]; o[mo & (Y > 58.8), :3] = hexc('b0604c')[:3]
    for sx in (-1, 1):
        for q, w, v in (([(50, 55), (50 + sx * 5.4, 56), (50 + sx * 11, 60.6)], (1.4, 2.3, .5), .62), ([(50.4, 54.6), (50 + sx * 5, 55), (50 + sx * 9.6, 58.4)], (.5, .9, .3), .84)): p.strand(o, q, w, G, v - .04 * sx, amp=0)
        p.strand(o, [(50 + sx * 3.2 + .6, 40.6), (50 + sx * 8 + .6, 38.9), (50 + sx * 13 + .2, 42.6)], (1.1, 1.7, .5), G, .6, amp=0); p.strand(o, [(50 + sx * 3.8 + .6, 40.1), (50 + sx * 8 + .6, 38.3), (50 + sx * 12 + .2, 41)], (.4, .6, .3), G, .9, line=False, amp=0)
        for q in ([(50 + sx * 5.4, 51.4), (50 + sx * 9, 52.8)],): p.strand(o, q, (.25, .3), 'd08858 d08858', .5, line=False)
    C = '5c3010 8c5418 bc8428 e0b04c f4d488 fff0c0'; w, y = 16, 21; pts = [(50 - w, y), (50 - w - 2, y - 8), (50 - w * .62, y - 3), (50 - w * .42, y - 11), (50 - w * .2, y - 4), (50, y - 14), (50 + w * .2, y - 4), (50 + w * .42, y - 11), (50 + w * .62, y - 3), (50 + w + 2, y - 8), (50 + w, y), (50 + w - 1, y + 5), (50, y + 7), (50 - w + 1, y + 5)]; a = p.area(pts, False); p.blob(o, a, C, .6, puff=1.8)
    p.strand(o, [(50 - w + .6, y + .4), (50, y + 1.8), (50 + w - .6, y + .4)], (.5,) * 3, C, .94, line=False, amp=0); p.strand(o, [(50 - w + 1.4, y + 4), (50, y + 5.8), (50 + w - 1.4, y + 4)], (.5,) * 3, C, .4, line=False, amp=0)
    for x, yy in ((50, y - 14), (50 - w * .42, y - 11), (50 + w * .42, y - 11), (50 - w - 2, y - 8), (50 + w + 2, y - 8)): p.blob(o, ((X - x) / 1.5) ** 2 + ((Y - yy) / 1.5) ** 2 <= 1, C, .72, puff=1)
    for x, yy, r in ((50, y + 3.4, 1.8), (41, y + 2.6, 1.3), (59, y + 2.6, 1.3)): p.blob(o, ((X - x) / r) ** 2 + ((Y - yy) / r) ** 2 <= 1, '6a1420 a01c28 cc3c3c f07860', .66, puff=1)
    m = o[..., 3] > 0; e = m & ~nd.binary_erosion(np.pad(m, ((0, 1), (0, 0)), mode='edge'))[:-1]; o[..., :3][e] = np.round(o[..., :3][e] * .45); p.fine(1); return o
def figure(n, box, tall, k=80, face=(.08, .2), dark=1.2):
    """A whole figure off a sheet, tall dots high, in the sheet's own colours, on the grid where the face comes out sharpest."""
    a = sheet(n); x0, y0, x1, y1 = box; P = a[y0:y1, x0:x1]; B = bare_of(n)[y0:y1, x0:x1]; d = (y1 - y0) / tall; cols, near = few(P[~B].astype(float), k); K = len(cols); ne = np.zeros(B.shape, int); ne[~B] = near; L = lab(cols)[:, 0]; w = int(np.ceil((x1 - x0) / d)) + 1; best = None; r0, r1 = int(tall * face[0]), int(tall * face[1])
    for sy in range(5):
        for sx in range(5):
            ox, oy = -sx / 5 * d, -sy / 5 * d; V = vote(P, B, ne, K, d, ox, oy + r0 * d, 0, 0, w, r1 - r0, dark, L, reach=0); s = V[..., :K].max(-1).mean() + .5 * np.sort(V[..., :K].max(-1).ravel())[:80].mean()
            if best is None or s > best[0]: best = (s, ox, oy)
    V = vote(P, B, ne, K, d, best[1], best[2], 0, 0, w, tall + 1, dark, L); o = np.zeros((tall + 1, w, 4), np.uint8); m = V[..., K] < .5; o[m, :3] = np.round(cols[V[..., :K].argmax(-1)[m]]); o[m, 3] = 255
    if ground(a)[1] < 90 and ground(a)[0] > 140: o = rimfix(o)
    return magenta(o, n)
if __name__ == '__main__':
    if sys.argv[1:] == ['king']: show([king()], '/tmp/scenes_big.png', up=3, cols=1, bg=(61, 75, 96)); sys.exit()
    P = [a for m in (('bec', 'rest'), ('bec', 'smile'), ('bec', 'smile', 'arch'), ('bec', 'sad')) for a in feeling(*m)[3:]]; show(P, '/tmp/scenes_big.png', up=2, cols=5, bg=(61, 75, 96))

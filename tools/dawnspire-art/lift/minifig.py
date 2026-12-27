"""Minifigures: everybody on the map, one build. Out of the artist's own drawings, put on our dots once, the head larger than the body, then one light, one outline and one face template by hand."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lift import *
import palette
from palette import calm
HEAD = 20                      # crown to chin, everybody
W, H, FOOT, MID = 64, 84, 80, 32   # the canvas, the ground line, the middle
#      sheet, box, crown, chin (rows on the sheet), middle of head and of body (columns), body: dots high from chin to sole, picture pixels to a dot across, head px to a dot across (0: as down)
WHO = {
    'her':   ('03', (111, 444, 396, 911), 446, 618, 268, 262, 36, 8.6),
    'him':   ('08', (102, 72, 343, 621), 74, 180, 218, 221, 38, 8.4),
    'bec':   ('09', (22, 142, 210, 682), 158, 262, 116, 116, 36, 9.0),
    'smith': ('12', (9, 347, 355, 1043), 349, 512, 204, 186, 40, 11.8),
    'bard':  ('12', (480, 327, 776, 1042), 392, 548, 618, 610, 37, 11.6),
    'red':   ('17', (167, 45, 341, 392), 88, 191, 252, 253, 37, 5.9),
    'lamp':  ('20', (31, 17, 216, 390), 20, 128, 150, 140, 36, 6.4),
    'baker': ('18', (61, 33, 232, 468), 38, 152, 147, 147, 34, 7.2),
    'maid':  ('18', (438, 494, 864, 1314), 510, 702, 660, 600, 34, 12.6),
    'wiz':   ('51', (718, 240, 1100, 851), 326, 472, 908, 900, 38, 11.6),
}
CUT = {'bard': [(738, 327, 776, 520), (744, 327, 776, 420)], 'smith': [(322, 342, 355, 545)], 'wiz': [(1056, 190, 1100, 851)], 'maid': [(820, 1000, 864, 1314)]}
def sample(n, box, crown, chin, hx, bx, tall, across, k=30, dark=1.2, ease=9, scale=1., N=5, soft=.5, reach=0.25, cut=()):
    """The figure on the dots, once: rows of head at the head's size, rows of body at the body's, easing from one to the other below the chin for hair that hangs down."""
    a = sheet(n); SH, SW = a.shape[:2]; x0, y0, x1, y1 = box; hd = (chin - crown) / (HEAD * scale); bd = (y1 - chin) / (tall * scale); across = across / scale
    chinrow = FOOT - tall * scale; w = 1 + 2 * reach; u = (np.arange(N) + .5) / N * w - reach
    ry = (np.arange(H)[:, None] + u[None]).ravel(); rx = (np.arange(W)[:, None] + u[None]).ravel(); sy = np.where(ry < chinrow, chin + (ry - chinrow) * hd, chin + (ry - chinrow) * bd)
    t = np.clip((ry - chinrow) / ease, 0, 1); t = t * t * (3 - 2 * t); sc = hd + (across - hd) * t; cx = hx + (bx - hx) * t; sx = cx[:, None] + (rx[None] - MID) * sc[:, None]
    iy = np.clip(np.repeat(sy.astype(int)[:, None], len(rx), 1), 0, SH - 1); ix = np.clip(sx.astype(int), 0, SW - 1); out = (sy[:, None] < y0) | (sy[:, None] >= y1) | (sx < x0) | (sx >= x1)
    for q in cut: out |= (sy[:, None] >= q[1]) & (sy[:, None] < q[3]) & (sx >= q[0]) & (sx < q[2])
    B = bare_of(n)[iy, ix] | out; P = a[iy, ix]; g0 = ground(a)
    if ground(a).max() - ground(a).min() < 40:   # a grey sheet has its own shadow painted under the feet
        L_ = lab(P); s0 = lab(g0 * .66); low = sy > y1 - (y1 - y0) * .1; B |= (np.hypot(L_[..., 1] - s0[1], L_[..., 2] - s0[2]) < 2.2) & (np.abs(L_[..., 0] - s0[0]) < 7) & low[:, None]
    else:
        L_ = lab(P); h = np.degrees(np.arctan2(L_[..., 2], L_[..., 1])); B |= (np.hypot(L_[..., 1], L_[..., 2]) > 34) & (np.abs((h + 32 + 180) % 360 - 180) < 16)
    ok = ~B; cols, near = few(P[ok].astype(float), k); K = len(cols); idx = np.full(ok.shape, K); idx[ok] = near
    g = np.exp(-((u - .5) / soft) ** 2); wt = np.outer(g, g).ravel(); c = idx.reshape(H, N, W, N).transpose(0, 2, 1, 3).reshape(H, W, N * N); V = np.zeros((H, W, K + 1))
    for q in range(N * N): np.add.at(V, (np.arange(H)[:, None], np.arange(W)[None], c[..., q]), wt[q])
    L = lab(cols)[:, 0]; e = V[..., K] / wt.sum(); v = V[..., :K] * np.where(L < 32, dark, 1.); o = np.zeros((H, W, 4), np.uint8); m = e < .5; o[m, :3] = np.round(cols[v.argmax(-1)[m]]); o[m, 3] = 255
    return rimfix(tidy(o)) if g0[0] > 140 else tidy(o)
def base(k, **kw):
    n, *r = WHO[k]; return sample(n, *r, cut=CUT.get(k, ()), **kw)
ORDER = ['her', 'him', 'bec', 'smith', 'bard', 'red', 'lamp', 'baker', 'wiz', 'maid']
def unlab(L):
    q = np.asarray(L, float) / 100 @ np.linalg.inv(np.array([[.2105, .7936, -.0041], [1.978, -2.4286, .4506], [.0259, .7828, -.8087]]).T); a = q ** 3 @ np.linalg.inv(np.array([[.4122, .5363, .0514], [.2119, .6807, .1074], [.0883, .2817, .63]]).T)
    a = np.clip(a, 0, 1); return np.round(np.where(a > .0031308, 1.055 * a ** (1 / 2.4) - .055, a * 12.92) * 255)
# ---- one set of colours for everybody: the artist's own, gathered from all of them together
CAST = None
def cast(k=72):
    global CAST
    if CAST is None:
        px = np.concatenate([base(w)[base(w)[..., 3] > 0][:, :3] for w in ORDER]).astype(float); L = lab(px); c, _ = kmeans2(L, k, iter=40, minit='++', seed=5); near = ((L[:, None] - c[None]) ** 2).sum(-1).argmin(1); CAST = np.array([np.round(np.median(px[near == i], 0)) for i in range(k) if (near == i).any()])
    return CAST
def snap(o, C=None):
    C = cast() if C is None else C; o = o.copy(); m = o[..., 3] > 0; D = ((lab(o[m][:, :3])[:, None] - lab(C)[None]) ** 2).sum(-1); q = o[m]; q[:, :3] = C[D.argmin(1)]; o[m] = q; return o
def shift(o, dL):
    """Lighter or darker by so much, warm in the light and cool in the shade."""
    L = lab(o[..., :3]).astype(float); L[..., 0] = np.clip(L[..., 0] + dL, 4, 98); L[..., 2] += np.clip(dL, -9, 9) * .12; o = o.copy(); o[..., :3] = unlab(L); return o
def light(o, chin, much=5):
    """One lamp for all of them: warm, upper left. The form comes from the outline: what turns left and up gets it, what turns right and down goes cool; the head shades the neck."""
    m = (o[..., 3] > 0).astype(float); f = nd.gaussian_filter(m, 2.6); gy, gx = np.gradient(f); s = (gx * .8 + gy * .6) / .12; dL = np.clip(s, -1, 1) * much * m
    Y = np.arange(H)[:, None] * np.ones(W); n = (Y > chin) & (Y <= chin + 2) & (np.abs(np.arange(W) - MID) < 6); dL[n] -= 5; return shift(o, dL)
def outline(o):
    """One dot, all round, the thing's own colour gone dark: nearly black in the shade, a step lighter where the light falls."""
    m = o[..., 3] > 0; p = np.pad(m, 1); rim = m & ~(p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]); lit = ~p[:-2, 1:-1] | (~p[1:-1, :-2] & p[1:-1, 2:]); L = lab(o[..., :3]); o = o.copy()
    thin = (~p[1:-1, :-2] & ~p[1:-1, 2:]) | (~p[:-2, 1:-1] & ~p[2:, 1:-1]); t = np.where(lit, 34, 26) + np.where(thin, 12, 0); q = L.copy().astype(float); d = rim & (L[..., 0] > t); q[d, 0] = t[d]; q[d, 1:] *= .8; o[..., :3][d] = unlab(q[d]); return o
def specks(o, keep=None):
    """A dot by itself goes with whoever's most like it next door, unless it's much brighter: that's a glint."""
    for _ in range(2):
        L = lab(o[..., :3]); m = o[..., 3] > 0; q = o.copy()
        for y in range(1, H - 1):
            for x in range(1, W - 1):
                if not m[y, x] or (keep is not None and keep[y, x]): continue
                r = o[y - 1:y + 2, x - 1:x + 2].reshape(-1, 4); l = L[y - 1:y + 2, x - 1:x + 2].reshape(-1, 3); e = np.sqrt(((l - l[4]) ** 2).sum(-1)); e[4] = 999; e[r[:, 3] == 0] = 999
                if (e < 8).sum() == 0 and (e < 999).sum() > 5:
                    f = e[[1, 3, 5, 7]]; i = [1, 3, 5, 7][int(f.argmin())]
                    if l[4, 0] - np.median(l[e < 999, 0]) < 30: q[y, x, :3] = r[i, :3]
        o = q
    return o
# ---- faces: one template
SKIN = {'fair': '9c5238 dc9468 f6be92 ffdfba', 'warm': '8c3e2a d07a4c f4a876 ffca98'}
#      skin, face from column to column, chin row, eye row (lash), near eye and far eye (left column of two), iris, brow colour, mouth column
FACE = {
    'her': ('warm', 28, 38, 43, 36, 29, 36, '3e1c0c 8c4612', '8a4a14', 33), 'him': ('warm', 29, 38, 42, 35, 30, 36, '3e1c0c 844410', '8a4a14', 34),
    'bec': ('fair', 28, 37, 43, 36, 29, 35, '2a6a38 58a850', '6a3420', 32), 'smith': ('warm', 28, 37, 39, 32, 30, 35, '5a2c18 9a5830', '2a0c14', 34),
    'bard': ('warm', 27, 35, 42, 35, 28, 33, '14706c 3cb4a4', '6a3018', 31), 'red': ('warm', 26, 35, 42, 36, 27, 33, '3e120c 84361a', '5a1418', 31),
    'lamp': ('fair', 26, 35, 43, 36, 27, 33, '1c7468 58b4a0', '7c7888', 31), 'baker': ('fair', 26, 37, 45, 39, 28, 34, '3e1c0c 7c3e18', '6a3014', 32),
    'wiz': ('fair', 22, 31, 40, 34, 23, 28, '44200c a8501a', '10101c', 27), 'maid': ('fair', 30, 38, 44, 38, 31, 36, '2c4490 6c94d4', '26305c', 34)}
INK = '24121a'
def face(o, k, kind):
    sk, x0, x1, chin, ey, a, b, iris, brow, mo = FACE[k]; s = [hexc(c) for c in SKIN[sk].split()]; o = o.copy(); m = o[..., 3] > 0
    for y in range(ey, chin + 1):
        t = max(0, y - (chin - 3)); l = x0 + [0, 0, 1, 3][t]; r = x1 - [0, 1, 2, 3][t]
        for x in range(l, r + 1): o[y, x] = s[3]
        o[y, r] = s[2]
        if t >= 2: o[y, r - 1] = s[2]
    o[ey, x0:x1 + 1] = s[2]                                        # the shade of the fringe or the hat
    o[chin, x0 + 3:x1 - 2] = s[2]
    D = lambda c, *p: [o.__setitem__((y, x), hexc(c) if isinstance(c, str) else c) for x, y in p]; i0, i1 = iris.split(); mid = (a + b + 1) / 2
    if kind == 'A':
        D(INK, *[(x, ey + j) for x in (a, a + 1, b, b + 1) for j in (0, 1, 2)]); D('f4a08a', (a - 1, ey + 4), (a, ey + 4), (b + 1, ey + 4), (b + 2, ey + 4) if x1 > b + 2 else (b + 1, ey + 4))
    else:
        lady = k not in ('him', 'smith', 'bard', 'wiz'); D(INK, (a, ey), (a + 1, ey), (b, ey), (b + 1, ey)); D(INK if lady else s[2], (a - 1, ey + (0 if not lady else 1)), (b + 2, ey + (0 if not lady else 1)))
        D(i0, (a, ey + 1), (a + 1, ey + 1), (b, ey + 1), (b + 1, ey + 1)); D(i1, (a, ey + 2), (a + 1, ey + 2), (b, ey + 2), (b + 1, ey + 2)); D('fff8ee', (a, ey + 1), (b, ey + 1))
        D('f4a08a', (a - 1, ey + 4), (b + 2, ey + 4)); D('c8604c', (mo, chin - 2), (mo + 1, chin - 2))
        if k == 'bard': D('9c2c2c', (mo - 1, chin - 2), (mo, chin - 1), (mo + 1, chin - 1)); D('fff8ee', (mo, chin - 2), (mo + 1, chin - 2)); D('9c2c2c', (mo + 2, chin - 2))
    if k in ('smith', 'wiz'): D(brow, (a - 1, ey - 2), (a, ey - 2), (a + 1, ey - 1), (b, ey - 1), (b + 1, ey - 2), (b + 2, ey - 2))
    return o
# ---- by hand, dot by dot
PEN = dict(k='24121a', K='3a1c14', b='6a3418', B='a05a28', t='cf8a48', c='f0c890', w='fff0d4', W='fffaf0', d='c49c78', g='a86c1c', G='f0b838', Y='ffe88c', O='ff9a30', s='4a5060', S='98a0b0', L='d8dce4', u='141c40', U='2a3c80', v='4a68b4', V='90acdc', r='5a141c', R='a83030', q='d8584c', p='ffca98', P='f4a876', o='d07a4c', n='1c4a50', N='2c8c84', m='74c4b0')
def P(o, x, y, *rows):
    for j, r in enumerate(rows):
        for i, c in enumerate(r):
            if c == '_': o[y + j, x + i] = 0
            elif c != '.': o[y + j, x + i] = hexc(PEN[c])
    return o
def recolour(o, m, to, lo=None, hi=None):
    r = np.array([hexc(c)[:3] for c in to.split()]); L = lab(o[..., :3])[..., 0]; m = m & (o[..., 3] > 0)
    if not m.any(): return o
    lo = np.percentile(L[m], 5) if lo is None else lo; hi = np.percentile(L[m], 95) if hi is None else hi; o[..., :3][m] = r[np.clip(((L[m] - lo) / (hi - lo + 1e-6) * len(r)).astype(int), 0, len(r) - 1)]; return o
LAMP = ('.kkk.', 'k...k', '.gGg.', 'gkkkg', 'kYWYk', 'kYWYk', 'kOYOk', 'gGGGg')
def hand(k, o):
    Y, X = np.mgrid[:H, :W]; box = lambda x0, y0, x1, y1: (X >= x0) & (X <= x1) & (Y >= y0) & (Y <= y1); hue = np.degrees(np.arctan2(lab(o[..., :3])[..., 2], lab(o[..., :3])[..., 1])); ch = np.hypot(*np.moveaxis(lab(o[..., :3])[..., 1:], -1, 0)); LL = lab(o[..., :3])[..., 0]
    m = o[..., 3] > 0; dot = lambda c, *p: [o.__setitem__((y, x), hexc(PEN[c])) for x, y in p]; grey = (ch < 4) & (LL > 45)
    if k == 'her': o[box(14, 65, 22, 74)] = 0; P(o, 16, 64, *LAMP); P(o, 31, 43, 'rRRRr', '.rqR.', '.Rr..')
    if k == 'him':
        o[box(18, 60, 24, 71)] = 0; P(o, 19, 59, *LAMP); P(o, 30, 43, 'RqRRr', '.RqR.', '.rRr.', '.Rr..'); dot('G', (32, 50), (32, 53)); P(o, 40, 46, 'wwwcd', 'wwccd', 'wwwcd', 'wwccd', 'wwwcd', 'ccddd'); dot('G', (32, 55), (33, 55), (32, 56), (33, 56))
    if k == 'bec':
        dot('G', (32, 47), (31, 48), (32, 48), (33, 48), (32, 49), (24, 31), (25, 31), (24, 32), (39, 31), (40, 31), (39, 32), (28, 55), (29, 56), (30, 56), (31, 57), (32, 57), (33, 57), (34, 56), (35, 56), (36, 55), (32, 58), (31, 58), (33, 58)); dot('Y', (32, 48), (32, 57))
        for y in range(60, 77):
            r = [x for x in range(27, 38) if LL[y, x] > 70 and m[y, x]]
            if r: dot('g' if y % 5 else 'G', (r[0], y), (r[-1], y))
        for x in range(23, 41):
            if m[76, x] and LL[76, x] < 70: o[76, x] = hexc(PEN['G' if x % 3 else 'g'])
        dot('G', (23, 59), (24, 60), (25, 61), (41, 59), (40, 60), (39, 61))
    if k == 'bard':
        o[box(43, 36, 56, 48) & ~box(43, 44, 44, 48)] = 0
        for i in range(12): dot('B', (41 + i, 46 - i // 2)); dot('b', (41 + i, 47 - i // 2))
        P(o, 51, 38, 'kkk.', 'kBbk', 'kBbk', 'kkkk'); dot('c', (50, 38), (55, 40)); P(o, 29, 51, 'kk', 'kk'); dot('c', (32, 50), (34, 49), (26, 54), (25, 55))
        o[box(36, 18, 50, 29) & (Y < 29) & ((X > 40) | (Y < 23))] = 0; P(o, 36, 19, '...kkkk...', '..kWWLLk..', '.kWLLLSSk.', 'kWLSSLLLSk', 'kLSkkSSLLk', '.kk..kkSSk', '.......kk.')
    if k == 'smith': o[box(0, 38, 18, 48)] = 0; o[box(19, 38, 20, 41)] = 0; dot('d', (19, 43), (19, 44), (20, 42), (21, 41)); P(o, 28, 59, '.kkkk.', 'kLSSsk', 'kLSSsk', 'kSSssk', 'kSsssk', '.kkkk.'); dot('G', (35, 54), (36, 54), (35, 55), (36, 55)); dot('g', (33, 54), (38, 54), (31, 54))
    if k == 'red':
        P(o, 34, 22, '..G..', '.GYG.', 'GYYYG', '.GgG.'); dot('G', (37, 26), (38, 27), (38, 29), (39, 30)); dot('Y', (24, 39), (36, 39), (24, 40), (36, 40))
        for x in range(20, 43):
            for y in (64, 67):
                if m[y, x] and LL[y, x] < 42 and not box(26, 0, 36, 99)[y, x] and (x + y) % 3: o[y, x] = hexc(PEN['R' if x < 32 else 'r'])
        for y in range(48, 57, 2): dot('q', (31, y), (32, y + 1))
    if k == 'lamp': o[box(17, 60, 23, 72)] = 0; P(o, 18, 60, '..kk..', '.k..k.', '.kSSk.', 'kSLSsk', 'kYWWYk', 'kYWWYk', 'kYWYOk', 'kOYYOk', 'kSSssk', '.kkkk.'); P(o, 18, 27, '.WW.N', 'WWGWW', '.WWWn', 'N.Wnn'); dot('G', (29, 47), (34, 52))
    if k == 'baker':
        P(o, 28, 48, 'wwwBwwwc', 'wwbBbwwc', 'wwwBwwcc', 'wwbBbwcc', 'wwwBwwcc', 'cwwBwwcd', 'dccccccd'); dot('R', (25, 52), (26, 52), (38, 52), (39, 52)); dot('r', (25, 53), (39, 53)); P(o, 27, 54, 'pP......oo', '.pP....oP.')
        P(o, 25, 56, '..KKKKK.KKKKK..', '.KtcctbKtcctbK.', 'KtcbccttcbcctbK', 'KBtBBtBBtBBtBbK', 'KbKbKbKbKbKbKbK', '.KBtBtBtBtBtBK.', '.KbBbBbBbBbBbK.', '..KBtBtBtBtBK..', '..KbbbbbbbbbK..', '...KKKKKKKKK...')
    if k == 'wiz':
        o[box(0, 14, 17, 41)] = 0; P(o, 14, 28, 'kuUU', '.kkk')
        for i in range(17): x = 11 + int(i * .5); P(o, x, 25 + i, 'kSsk' if i % 5 == 0 else 'kbKk')
        P(o, 9, 18, '..SLLS..', '.LkkkkS.', 'LkUvVkkS', 'LkvVWvkS', 'SkUvVUkS', 'SkkUUkks', '.SkkkkS.', '..SSss..'); P(o, 14, 29, 'uUU')
        q = grey & box(17, 50, 46, 78); o[q] = hexc(PEN['u'])
        for x in range(19, 42):
            c = [y for y in range(64, 77) if m[y, x]]
            if c and x not in (24, 25, 26, 33, 34): o[c[-1] - 1, x] = hexc(PEN['L' if x < 28 else 'S' if x < 36 else 's'])
        for y in range(46, 72):
            if y % 6: dot('S' if y < 56 else 's', (24, y))
        dot('S', (26, 56), (27, 57), (29, 58), (30, 58), (32, 57), (33, 56)); dot('G', (24, 55))
    if k == 'maid':
        hair = box(18, 22, 42, 46) & (hue > 40) & (hue < 85) & (LL < 74) & (ch > 5) & ~box(FACE[k][1], FACE[k][4], FACE[k][2], FACE[k][3]); recolour(o, hair, '1a2244 2e3a70 4a5a9c 6c80bc 94a8d8'); bow = box(18, 28, 27, 41) & (hue < 42) & (ch > 8); recolour(o, bow, '1c3a78 3c6cb8 7cacdc')
        o[box(39, 38, 56, 52)] = 0; d = box(18, 45, 46, 65) & (o[..., 3] > 0) & ~box(18, 40, 22, 45); recolour(o, d, '26305c 3c5494 5c7cbc 86a4d8', 45, 95)
        for y in range(52, 64):
            t = (y - 52) / 11; l, r = int(round(28 - 3 * t + (2 * max(0, t - .7) * 8))), int(round(35 + 4 * t - (2 * max(0, t - .7) * 8)))
            for x in range(l, r + 1): dot('W' if x < l + 3 else 'w' if x < r - 2 else 'c', (x, y))
            dot('d', (l, y), (r, y))
        for x, a_, b_, c_ in ((25, 57, 62, 'v'), (23, 59, 62, 'U'), (40, 57, 62, 'U'), (42, 59, 62, 'v')):
            for y in range(a_, b_ + 1): dot(c_, (x, y))
        dot('V', (26, 45), (25, 46), (27, 45)); dot('U', (28, 47), (27, 48))
        P(o, 29, 47, 'Wwwwwc', 'Wwwwwc', 'dwwwcd', 'vdccdv'); P(o, 32, 44, 'oPPo', '.oP.'); P(o, 36, 46, 'KKKKKKKK.', 'pppppPPoK', 'PPPPPPooK', 'KKKKKKK..')
        P(o, 41, 37, '....kk.....', '..uuVVuu.uu', '.uWWWwwduWu', 'uuWWWwwdWu.', 'uWuWWwwdu..', '.uuVVVvvu..', 'kLLLLSSSSsk', '.kkkkkkkkk.'); P(o, 43, 45, 'pP..pP')
        g = o[64:80, 27:36].copy(); g[..., :3] = g[..., :3] * .8; b_ = o[63:79, 32:41]; q = (g[..., 3] > 0) & (b_[..., 3] == 0); b_[q] = g[q]
        L2 = lab(o[..., :3]); m2 = o[..., 3] > 0; leg = box(28, 65, 34, 74) & (L2[..., 0] > 60) & m2; recolour(o, leg, 'b0acc0 d8d4dc fffaf0 fffaf0', 60, 92); recolour(o, box(35, 65, 41, 73) & (L2[..., 0] > 48) & m2, '8c88a4 a8a4b8 c4c0cc', 48, 80)
    return o
def bits(o, least=5):
    o = o.copy(); l, n = nd.label(o[..., 3] > 0, np.ones((3, 3)))
    for i in range(1, n + 1):
        if (l == i).sum() < least: o[l == i] = 0
    return o
def make(k, kind='A'):
    o = base(k); o = shift(o, np.full((H, W), 4.)) if k == 'wiz' else o; o = light(o, FACE[k][3]); o = snap(o); o = specks(o); o = bits(outline(o)); o = hand(k, o); o = face(o, k, kind); return bits(o)
# ---- turned round: the same build from the side and from behind
TURN = {('her', 'side'): ('03', (752, 444, 1028, 911), 446, 618, 905, 890, 36, 8.6), ('her', 'back'): ('03', (1052, 444, 1342, 911), 446, 618, 1175, 1190, 36, 8.6),
        ('red', 'side'): ('17', (888, 50, 1059, 392), 88, 191, 962, 975, 37, 5.9), ('red', 'back'): ('17', (1258, 45, 1430, 395), 88, 191, 1345, 1345, 37, 5.9),
        ('smith', 'side'): ('08', (1042, 74, 1220, 619), 76, 180, 1125, 1130, 40, 7.6), ('smith', 'back'): ('08', (1272, 74, 1507, 619), 76, 180, 1392, 1376, 40, 7.6)}
SIDEEYE = {'her': (36, 36, 1), 'red': (25, 34, -1), 'smith': (23, 34, -1)}   # where the one eye sits and which way they look
def box(x0, y0, x1, y1): Y, X = np.mgrid[:H, :W]; return (X >= x0) & (X <= x1) & (Y >= y0) & (Y <= y1)
def leg(o, hip, knee, foot, far=False, way=1):
    """A bare thigh into a turned-down boot, three or four dots thick, the sole flat on the ground or the toe trailing."""
    from PIL import ImageDraw
    i = Image.new('L', (W, H)); d = ImageDraw.Draw(i); d.line([hip, knee], fill=1, width=5); d.line([knee, foot], fill=2, width=5); a = np.array(i); f = foot; toe = f[1] >= FOOT - 2
    a[f[1] - 1:f[1] + 2, min(f[0] - 2, f[0] - 2 + (0 if way > 0 else -3)):max(f[0] + 3, f[0] + 3 + (3 if way > 0 else 0))] = 2; a[FOOT:] = 0
    ink = {1: ('P', 'p', 'o') if not far else ('o', 'P', 'o'), 2: ('t', 'B', 'b') if not far else ('b', 'b', 'K')}
    for y in range(H):
        for v in (1, 2):
            r = np.where(a[y] == v)[0]
            if not len(r): continue
            for x in r: o[y, x] = hexc(PEN['K' if x in (r[0], r[-1]) else ink[v][0 if x == r[0] + 1 else 2 if x == r[-1] - 1 else 1]])
    y = knee[1]; r = np.where(a[y + 1] == 2)[0]
    for q in (0, 1): 
        for x in r: o[y + 1 + q, x] = hexc(PEN['K' if x in (r[0], r[-1]) else ('c' if q == 0 else 't') if not far else 'b'])
    r = np.where(a[min(f[1] + 1, FOOT - 1)] == 2)[0]
    for x in r: o[min(f[1] + 1, FOOT - 1), x] = hexc(PEN['k'])
    return o
def turn(k, view, kind='A', legs=None):
    t = TURN[(k, view)]; o = sample(t[0], *t[1:]); chin = FOOT - t[6]; o = bits(outline(specks(snap(light(o, chin))))); L = lab(o[..., :3]); m = o[..., 3] > 0; hue = np.degrees(np.arctan2(L[..., 2], L[..., 1])); ch = np.hypot(L[..., 1], L[..., 2]); D = lambda c, *p: [o.__setitem__((y, x), hexc(PEN.get(c, c))) for x, y in p]
    if k == 'smith':
        hair = m & (box(12, 10, 46, 39) & ~box(18, 31, 28, 41) if view == 'side' else box(12, 10, 46, 39)); recolour(o, hair, '1a0c10 34121a 4e1a1e 6a2424 7e2a26', 28, 92)
        if view == 'side':
            top = m & box(12, 30, 30, 32) & (L[..., 0] > 60); recolour(o, top, '34121a 4e1a1e 6a2424', 60, 90); D('p', *[(x, y) for y in range(33, 41) for x in range(22 + (y > 38), 29 - (y > 37) - (y > 38))]); D('P', *[(x, 33) for x in range(22, 29)], (27, 38), (26, 39), (25, 40), (26, 40)); D('o', (28, 36), (28, 37)); D('K', (21, 34), (21, 35), (21, 38), (21, 39)); D('p', (21, 36), (21, 37))
            q = m & box(33, 43, 38, 53) & (L[..., 0] < 55); recolour(o, q, '8a6a50 c49c70 e8cca0'); o[box(20, 56, 31, 69)] = 0
            for y in range(60, 70):
                for x in range(25, 33): D('k' if x == 25 else 's' if x < 31 else 'K', (x, y))
            for y in range(42, 67):
                l = [26, 25, 25, 24, 24, 24, 23, 23, 23, 23, 23, 24][y - 42] if y < 54 else 23 if y < 58 else 22; r = 30
                for x in range(l, r + 1): D('K' if x == l or y == 66 else 'B' if x == l + 2 and y % 7 > 1 else 'b' if x < l + 5 else '4e2418', (x, y))
            D('b', (27, 41), (28, 42)); D('K', *[(x, 54) for x in range(24, 37)]); D('G', (24, 54), (25, 54), (24, 55), (25, 55)); D('g', (28, 54), (31, 54))
            for y in range(48, 60): D('P', (29, y), (30, y)) if y > 51 else 0; D('p', (28, y)) if y > 51 else 0; D('K', (27, y), (31, y)) if y > 51 else 0
            D('b', (28, 53), (29, 53), (30, 53), (28, 54), (29, 54), (30, 54), (28, 55), (29, 55), (30, 55)); P(o, 26, 58, 'KpPoK', 'KpPoK', '.KBK.', '..B..', '..b..'); P(o, 25, 61, '.kkkkkk.', 'kLSSSSsk', 'kLSSSssk', 'kSSsssk.', '.kkkkk..')
        else:
            o[box(40, 60, 50, 72)] = 0; o[box(19, 59, 21, 62)] = 0; q = m & box(22, 42, 35, 55) & (L[..., 0] < 62); recolour(o, q, 'c49c70 e2c090 f0d8ac fff0d4')
            for i in range(13): D('b', (22 + i, 42 + i), (23 + i, 42 + i), (35 - i, 42 + i), (34 - i, 42 + i))
            D('K', *[(x, 55) for x in range(21, 37)], *[(x, 56) for x in range(21, 37)]); tr = o[58, 34].copy()
            for y in range(57, 63):
                for x in range(21, 30): o[y, x] = tr if x > 21 else hexc(PEN['k'])
            D('B', (28, 55), (29, 56), (28, 57), (30, 57), (27, 58), (31, 58)); P(o, 18, 56, 'KpPK', 'KpPK', 'KpoK', '.KK.'); P(o, 41, 58, '.b.....', '.Bkkkk.', '.kLSSsk', '.kLSSsk', '.kSssk.', '..kkk..')
    if k == 'her':
        if view == 'side':
            o[box(22, 65, 31, 71) & (L[..., 0] > 60)] = hexc(PEN['K'])
            for y in range(57, 67):
                a_, b_ = 32, int(38 + (y - 57) * .55)
                for x in range(a_, b_ + 1): D('k' if x == b_ or y == 66 else 'r' if (x + (y - 57) // 3) % 4 == 0 or x < 34 else 'q' if x == b_ - 2 and y < 62 else 'R', (x, y))
            D('k', *[(x, 66) for x in range(24, 32)])
            for x, y, n_, sl in ((25, 27, 6, -.4), (29, 26, 7, -.35), (33, 26, 6, -.2), (37, 28, 4, .3)): D('t', *[(int(round(x + i * sl)), y + i) for i in range(n_)])
            D('Y', (28, 27), (29, 27), (32, 28), (27, 29), (31, 30)); D('p', *[(x, y) for x in range(35, 40) for y in range(39, 43)]); D('P', (39, 41), (38, 42), (39, 42), (35, 42))
        else: o[box(44, 64, 54, 75)] = 0; P(o, 46, 63, *LAMP)
    if k == 'red' and view == 'side': P(o, 32, 22, '..G..', '.GYG.', 'GYYYG', '.GgG.'); D('G', (35, 26), (36, 27), (37, 28))
    if view == 'side':
        if legs:
            o[67:] = 0
            for a in legs: leg(o, *a)
        x, y, w = SIDEEYE[k]; ir = {'her': ('3e1c0c', '8c4612'), 'red': ('3e120c', '84361a'), 'smith': ('3a1810', '6a3818')}[k]; a, b = (x, x + 1)
        for yy in (y, y + 1, y + 2): D(INK, (a, yy), (b, yy)) if kind == 'A' else D(ir[0] if yy < y + 2 else ir[1], (a, yy), (b, yy))
        if kind == 'B': D(INK, (a - (w > 0), y), (a, y), (b, y), (b + (w < 0), y)); D('fff8ee', (b if w > 0 else a, y + 1)); D('c8604c', ((x + 1, chin - 2) if w > 0 else (x, chin - 2)))
        D('f4a08a', (x, y + 4))
        if k == 'her' : P(o, 28, 63, *LAMP)
        if k == 'smith': o = outline(o)
    return bits(o)
STEP = [None, [((36, 67), (39, 70), (34, 75), True), ((33, 67), (33, 69), (32, 78))], 'swap', [((33, 67), (33, 69), (32, 78), True), ((36, 67), (39, 70), (34, 75))]]
def walk(kind='A'):
    """Four steps: heel down, passing, heel down, passing. The foot on the ground slides back under her as fast as she goes forward; she's a dot higher in passing and the hair drags a beat behind."""
    con = lambda far1: [((31, 67), (28, 70), (25, 78), far1), ((36, 67), (39, 70), (42, 78), not far1)]
    F = [con(True), STEP[1], con(False), STEP[3]]; F = [sorted(f, key=lambda a: not (len(a) > 3 and a[3])) for f in F]; out = []
    for i, f in enumerate(F):
        o = turn('her', 'side', kind, f)
        if i % 2: q = o.copy(); q[:-1] = o[1:]; q[67:] = o[67:]; o = q
        out.append(o)
    return out
OUT_ = '/mnt/project-files/game-progress/'
BG = (91, 112, 118)
def shade(a, x, y, wide=11, deep=.72):
    """The shadow they stand in: one flat tone, longer to the right, a checkered edge where it fades."""
    Hh, Ww = a.shape[:2]; Y, X = np.mgrid[:Hh, :Ww]; r = ((X - x - 5 - (Y - y) * -1.2) / (wide + 4)) ** 2 + ((Y - y + .5) / 3.6) ** 2; m = (r < .72) | ((r < 1.08) & ((X + Y) % 2 == 0)); a[m] = np.round(a[m] * deep); return a
def stand(a, o, x, y):
    """o on the picture a with its feet at x, y."""
    q = o[:FOOT]; h, w = q.shape[:2]; x0 = x - MID; y0 = y - FOOT; Y, X = np.where(q[..., 3] > 0); k = (Y + y0 >= 0) & (X + x0 >= 0) & (X + x0 < a.shape[1]); a[Y[k] + y0, X[k] + x0] = q[Y[k], X[k], :3]; return a
def words(im, at, t, size=30, fill=(240, 234, 216)):
    from PIL import ImageDraw, ImageFont
    f = next((q for q in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',) if os.path.exists(q)), None); ImageDraw.Draw(im).text(at, t, fill=fill, font=ImageFont.truetype(f, size) if f else None)
STANDING = [((37, 67), (37, 69), (38, 78), True), ((32, 67), (32, 69), (31, 78))]
def rowof(R, step=54, tall=80, up=4, left=30):
    a = np.zeros((tall, step * len(R) + 6, 3), np.uint8); a[:] = BG
    for i in range(len(R)): shade(a, left + i * step, tall - 7)
    for i, o in enumerate(R): stand(a, o, left + i * step, tall - 6)
    return Image.fromarray(a).resize((a.shape[1] * up, tall * up), 0)
def page(blocks, path, up=4):
    """blocks: a title or a row of pictures."""
    W_ = max(b.width for b in blocks if not isinstance(b, str)); H_ = sum(64 if isinstance(b, str) else b.height for b in blocks) + 20; im = Image.new('RGB', (W_, H_), BG); y = 10
    for b in blocks:
        if isinstance(b, str): words(im, (24, y + 14), b); y += 64
        else: im.paste(b, (0, y)); y += b.height
    im.save(path); print(path, im.size)
FROM = {'her': 'lifted from 03', 'him': 'built from 08', 'bec': 'built from 09', 'smith': 'built from 12', 'bard': 'built from 12', 'red': 'lifted from 17', 'lamp': 'lifted from 20', 'baker': 'lifted from 18', 'wiz': 'built from 51', 'maid': 'built from 18, recoloured, hand drawn apron and tray'}
def sheets():
    A, B = [make(k, 'A') for k in ORDER], [make(k, 'B') for k in ORDER]; turns = lambda q: ([make('her', q), turn('her', 'side', q, STANDING), turn('her', 'back')], [make('red', q), turn('red', 'side', q), turn('red', 'back')], [make('smith', q), turn('smith', 'side', q), turn('smith', 'back')])
    page(['A   Plain eyes', rowof(A[:5]), rowof(A[5:]), 'B   Drawn eyes', rowof(B[:5]), rowof(B[5:])], OUT_ + 'new-style-67-lineup-minifigures.png')
    t = turns('B'); page(['Front, side and back', rowof(t[0] + t[1][:2]), rowof([t[1][2]] + t[2]), 'Her walk, four steps', rowof(walk('B'))], OUT_ + 'new-style-67-turned-and-walking.png')
    blocks = []
    for j in (0, 5):
        r = rowof(B[j:j + 5]); blocks.append(r); c = Image.new('RGB', (r.width, 74), BG)
        for i, k in enumerate(ORDER[j:j + 5]):
            w = FROM[k].split(); t1 = ' '.join(w[:3]); words(c, (22 + i * 216, 4), t1, 20); words(c, (22 + i * 216, 30), ' '.join(w[3:5]), 16); words(c, (22 + i * 216, 50), ' '.join(w[5:]), 16)
        blocks.append(c)
    page(['Which picture each comes from'] + blocks + ['The smith from the side and behind is built on the boy (08)'], OUT_ + 'new-style-67-marked.png')
    # on today's map, one dot to a dot
    M_ = np.array(Image.open(OUT_ + 'new-style-58-the-map.png').convert('RGB'))[8:640, 608:900].copy(); M_[380:436, 124:168] = M_[318:374, 124:168]; J = json.load(open(OUT + 'n-people.json')); old = np.array(Image.open(OUT + 'n-people.png').convert('RGBA')); spots = [(146, 440), (112, 398), (170, 372), (128, 340), (166, 306)]; who = ['bec', 'smith', 'red', 'bard', 'lamp']; was = ['becalyn', 'smith', 'cook', 'osk', 'lampsister']; two = []
    for new in (0, 1):
        a = M_.copy()
        for x, y in spots: shade(a, x, y - 1, 9 if not new else 11, .8)
        for (x, y), k, w in sorted(zip(spots, who, was), key=lambda t: t[0][1]):
            if new: stand(a, make(k, 'B'), x, y); continue
            e = J['map/' + w]; q = e['q'][0]; p = old[q[1]:q[1] + q[3], q[0]:q[0] + q[2]]; yy, xx = np.where(p[..., 3] > 0); a[yy + y - e['ay'] + q[5], xx + x - e['ax'] + q[4]] = p[yy, xx, :3]
        two.append(Image.fromarray(a[216:476]).resize((292 * 3, 260 * 3), 0))
    im = Image.new('RGB', (292 * 3, 260 * 6 + 130), (30, 28, 36)); words(im, (20, 14), 'Now'); im.paste(two[0], (0, 60)); words(im, (20, 260 * 3 + 78), 'New'); im.paste(two[1], (0, 260 * 3 + 125)); im.save(OUT_ + 'new-style-67-on-the-map.png')
    import truedots; print('dots, fails above', truedots.LIMIT, max(truedots.worst(o)[0] for o in A + B + walk('B') + sum(t, [])))
if __name__ == '__main__': sheets()

"""The rest of the cast at the talking size, off their newest sheets: every mood the sheet has, laid on the first one, put on dots once. `python3 charcast.py OUT.png [who ...]`; get(who) gives {mood: picture}. Eyes on row 46, chin near 62, canvas 100 by 90."""
import sys, os, pickle, hashlib; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import charsys as C
from charsys import cie, hue
from charbust import vote, W, H, N, pen, back, sleeve, LACE
from lift import *
#        sheet, eye row and middle of the face for the calm one (sheet pixels), pixels to a dot, eye row and middle column on the canvas, last row of the drawing, moods: name -> (left edge, right edge, how far the face is from the calm one's)
CAST = {
    'king': ('92', 284, 652, 3.8, 46, 47, 447, dict(idle=(520, 803, 0), sad=(800, 1050, 248), shock=(1046, 1302, 492), shut=(1294, 1590, 744)), 'shut', 0),
    'owl': ('94', 541, 693, 4.35, 47, 49, 700, dict(idle=(556, 900, 0), shut=(205, 550, -352), shock=(896, 1264, 363), cross=(1270, 1612, 710)), None, None),
    'fisher': ('95', 543, 362, 3.8, 46, 46, 719, dict(idle=(226, 522, 0), glad=(510, 802, 283), shock=(790, 1080, 564), shut=(1078, 1370, 849)), None, None),
    'farmer': ('96', 207, 752, 4.55, 46, 47, 368, dict(idle=(600, 910, 0), glad=(876, 1186, 270), shock=(1150, 1456, 546), cross=(1424, 1735, 822)), 'cross', 'idle'),
    'nobleman': ('97', 170, 780, 4.55, 46, 45, 355, dict(idle=(670, 957, 0), glad=(957, 1190, 226), cross=(1188, 1428, 456), shock=(1440, 1735, 684)), 'shock', 'idle'),
    'captain': ('98', 253, 908, 3.6, 45, 47, 397, dict(idle=(815, 1042, 0), cross=(1041, 1260, 219), shut=(1258, 1484, 439), sad=(1483, 1715, 662)), None, None),
    'priestess': ('102', 224, 868, 3.75, 49, 49, 372, dict(idle=(780, 1005, 0), shut=(1003, 1234, 226), sad=(1234, 1463, 451), shock=(1462, 1690, 678)), None, None),
    'sand-merchant': ('103', 213, 826, 3.5, 46, 46, 370, dict(idle=(730, 990, 0), glad=(985, 1242, 251), laugh=(1240, 1494, 505), think=(1490, 1750, 760)), None, None),
    'carpenter': ('104', 218, 852, 4.2, 46, 46, 387, dict(idle=(750, 1005, 0), glad=(985, 1245, 243), laugh=(1230, 1480, 478), cross=(1465, 1722, 710)), None, None),
    'net-mender': ('116', 357, 250, 4.3, 46, 45, 528, dict(idle=(158, 390, 0), glad=(383, 600, 212), sad=(600, 815, 427), shock=(812, 1068, 645)), 'shock', 'idle'),
    'beekeeper': ('117', 1288, 160, 4.45, 46, 46, 1460, dict(idle=(28, 292, 0), glad=(286, 534, 248), cross=(533, 777, 494), shock=(777, 1104, 738)), 'shock', 'idle'),
    'sweeper': ('118', 440, 166, 4.1, 46, 45, 620, dict(idle=(66, 362, 0), glad=(348, 632, 276), sad=(622, 902, 561), shock=(890, 1170, 802)), None, None),
    'windblown-lord': ('119', 968, 393, 4.2, 46, 47, 1130, dict(idle=(254, 545, 0), glad=(14, 300, -246), cross=(496, 785, 240), shock=(736, 1012, 474)), None, None),
    'umber': ('120', 540, 172, 4.0, 46, 47, 728, dict(idle=(34, 325, 0), smirk=(298, 572, 262), glad=(545, 806, 502), cross=(790, 1062, 743)), None, None),
    'asker': ('121', 553, 163, 3.1, 48, 49, 742, dict(idle=(40, 285, 0), tilt=(280, 500, 252), far=(515, 750, 447), dark=(740, 965, 717)), None, None)}
WHOLE = {'owl': ('shock', 'cross', 'shut'), 'farmer': ('cross',), 'sand-merchant': ('think',), 'asker': ('tilt', 'far', 'dark'), 'carpenter': ('cross',)}   # the head itself moves
SKINS = {'king': 'fair', 'fisher': 'warm', 'farmer': 'warm', 'nobleman': 'fair', 'captain': 'tan', 'priestess': 'fair', 'sand-merchant': 'tan', 'carpenter': 'warm', 'net-mender': 'warm', 'beekeeper': 'warm', 'sweeper': 'warm', 'windblown-lord': 'fair', 'umber': 'fair'}
WIPE = {'119': [(0, 780, 318, 906), (0, 780, 263, 1000), (0, 1000, 299, 1140), (518, 890, 560, 945), (541, 780, 560, 1140), (532, 1040, 575, 1140)], '104': [(989, 330, 1006, 400), (1463, 180, 1476, 250), (1440, 320, 1482, 400)], '96': [(1420, 290, 1452, 400)], '120': [(304, 650, 335, 770)], '117': [(1060, 1060, 1110, 1316)], '102': []}     # bits of the neighbour, sheet pixels
BROAD = {'priestess': .2, 'farmer': .2, 'nobleman': .04, 'captain': .2, 'net-mender': .16, 'carpenter': .12, 'beekeeper': .1, 'asker': .12, 'fisher': .06, 'windblown-lord': .12, 'umber': .14}   # his busts taper to a point: the shoulders come out to everybody's
SEE = {'120': 2.6, '119': 4, '104': 4, '121': 3}
def bg(n):
    f = f'/tmp/cast-bg-{n}.npy'
    if os.path.exists(f): return np.load(f)
    a = sheet(n).astype(float); L = cie(a); l0 = cie(np.array(ground(sheet(n)), float)[None])[0]; e = np.sqrt(((L - l0) ** 2).sum(-1)); b = bare_of(n) | nd.binary_opening(e < SEE.get(n, 5), iterations=2); np.save(f, b); return b
def canon(who, mood, shift=(0, 0)):
    """That mood in the calm one's place: the eye's row and the face's middle where the canvas wants them, in the sheet's own pixels."""
    n, ey, cx, d, row, col, end, M, *_ = CAST[who]; x0, x1, dx = M[mood]; h, w = int(H * d) + 2, int(W * d) + 2; oy, ox = int(round(ey - row * d)) + shift[0], int(round(cx + dx - col * d)) + shift[1]; S = sheet(n); a = np.zeros((h, w, 3)); m = np.zeros((h, w), bool)
    ys, xs = np.arange(h) + oy, np.arange(w) + ox; oky, okx = (ys >= 0) & (ys < min(S.shape[0], end)), (xs >= max(0, x0)) & (xs < min(S.shape[1], x1)); a[np.ix_(oky, okx)] = S[np.ix_(ys[oky], xs[okx])]; m[np.ix_(oky, okx)] = ~bg(n)[np.ix_(ys[oky], xs[okx])]
    for u0, v0, u1, v1 in WIPE.get(n, []) if mood in ('idle', *WHOLE.get(who, ())) or n == '117' else []: m[np.ix_((ys >= v0) & (ys < v1), (xs >= u0) & (xs < u1))] = False
    m = nd.binary_opening(m, iterations=1); l_, k = nd.label(m); s = nd.sum(m, l_, range(1, k + 1)); mid = nd.center_of_mass(m, l_, range(1, k + 1)) if k else []; m &= np.isin(l_, [j + 1 for j in range(k) if s[j] == max(s) or (s[j] > 60 and abs(mid[j][1] - w / 2) < w * .36 and j)]); g_ = nd.binary_fill_holes(m) & ~m; l_, k = nd.label(g_); s = nd.sum(g_, l_, range(1, k + 1)); m |= np.isin(l_, [j + 1 for j in range(k) if s[j] < 60])
    a[~m] = 0; return a, m, xs, (x0, x1)
def lay(who, mood):
    """Slides a mood until its hat, hair and clothes lie on the calm one's."""
    if mood == 'idle' or mood in WHOLE.get(who, ()) and who in ('asker', 'owl'): return (0, 0)
    A, M, *_ = canon(who, 'idle'); B, K, *_ = canon(who, mood); d = CAST[who][3]; row = CAST[who][4]; best = None; q = 3; A, M, B, K = A[::q, ::q].mean(-1), M[::q, ::q], B[::q, ::q].mean(-1), K[::q, ::q]; y = np.arange(A.shape[0])[:, None] * q / d; x = np.arange(A.shape[1])[None] * q / d; use = ~((np.abs(x - CAST[who][5]) < 15) & (y > row - 8) & (y < row + 17)) & (y < 84)
    for dy in range(-9, 10):
        for dx in range(-13, 14):
            Bs, Ks = np.roll(B, (-dy, -dx), (0, 1)), np.roll(K, (-dy, -dx), (0, 1)); both = use & M & Ks; s = np.minimum(np.abs(A - Bs), 60)[both].sum() + 45 * (use & (M ^ Ks))[:, 14:-14].sum()
            if best is None or s < best[0]: best = (s, dy * q, dx * q)
    return best[1:]
def source(who, mood):
    a, m, *_ = canon(who, mood, lay(who, mood)); right, left = CAST[who][8], CAST[who][9]; d = CAST[who][3]
    for donor, side in ((right, 1), (left, -1)):                                               # what a neighbour covers comes from the mood that shows it
        if not isinstance(donor, str) or donor == mood: continue
        b, k, xs, _ = canon(who, donor, lay(who, donor)); _, _, x_, (x0, x1) = canon(who, mood, lay(who, mood)); out = (x_ >= x1 - 2) if side > 0 else (x_ < x0 + 2); q = out[None] & k; a = np.where(q[..., None], b, a); m |= q
    ey, end = CAST[who][4] * d, CAST[who][6] - CAST[who][1] + CAST[who][4] * d; end = int(end); h, w = m.shape; was, b = a.copy(), m.copy(); t = int(2.4 * d)
    for x in range(w):                                                                        # the sheet's busts end in a curve or a cut: clothes and hair go on down to the canvas's foot
        ys = np.where(b[:, x])[0]
        if not len(ys) or ys.max() < ey + 27 * d or ys.max() >= h - 2: continue
        yl = min(ys.max(), end - 1) - t; y = np.arange(yl + 1, h); sy = yl - ((y - yl) * .22).astype(int); ok = b[sy, x]; a[y[ok], x] = was[sy[ok], x]; m[y, x] = ok
    r = int(ey + 26 * d); m[r:] = nd.binary_closing(np.pad(m[r:], 12, mode='edge'), iterations=8)[12:-12, 12:-12]; f = nd.distance_transform_edt(~(a.sum(-1) > 0), return_indices=True)[1]; z = m & (a.sum(-1) == 0); a[z] = a[f[0], f[1]][z]
    if who in BROAD:
        Y, X = np.mgrid[:h, :w]; t = np.clip((Y / d - 67) / 15, 0, 1); t = t * t * (3 - 2 * t); mid = CAST[who][5] * d; sx = np.round(mid + (X - mid) / (1 + BROAD[who] * t)).astype(int); a, m = a[Y, sx], m[Y, sx]
    return a, m
def ownskin(o):
    """The light tone of this sheet's own skin."""
    q = o[36:62, 34:62]; q = q[q[..., 3] > 0][:, :3].astype(float); L = cie(q); h = hue(L); k = (L[:, 0] > 70) & (L[:, 0] < 92) & (h > 40) & (h < 82) & (np.hypot(L[:, 1], L[:, 2]) > 16); u, n = np.unique(q[k], axis=0, return_counts=True); return tuple(cie(u[n.argmax()][None])[0]) if len(u) else (85, 12, 30)
def raws(who, k=64):
    key = f'/tmp/cast-{who}-{hashlib.md5((str(CAST[who]) + str(k) + str(SEE) + "8" + str(WIPE) + str(BROAD.get(who))).encode()).hexdigest()[:8]}.pkl'
    if os.path.exists(key): return pickle.load(open(key, 'rb'))
    d, row, col = CAST[who][3:6]; P = {m: source(who, m) for m in CAST[who][7]}; cols, near = few(np.concatenate([a[m] for a, m in P.values()]), k); K = len(cols); at = 0; ph = None; R = {}
    for mood, (a, m) in P.items():
        ids = np.full(m.shape, K); ids[m] = near[at:at + m.sum()]; at += m.sum()
        if ph is None or mood in WHOLE.get(who, ()):
            best = None
            for sy in range(5):
                for sx in range(5):
                    y = ((np.arange(H * N) + .5) / N + sy / 5 - .5) * d; x = ((np.arange(W * N) + .5) / N + sx / 5 - .5) * d; V = vote(a, m, x[(col - 18) * N:(col + 18) * N], y[(row - 6) * N:(row + 15) * N], cols, ids); s = V[..., :-1].max(-1).mean()
                    if best is None or s > best[0]: best = (s, x, y)
            ph = best[1:] if ph is None else ph; use = best[1:]
        else: use = ph
        V = vote(a, m, *use, cols, ids); e = V[..., -1]; p = V[..., :-1].argmax(-1); o = np.zeros((H, W, 4), np.uint8); q = e < .5; o[q, :3] = np.round(cols[p[q]]); o[q, 3] = 255; R[mood] = tidy(o)
    pickle.dump(R, open(key, 'wb')); return R
FACE = {}                                                                                     # a box where a mood may differ, when the usual one doesn't fit
def moods(who):
    """Only the face changes from mood to mood; hat, hair and clothes stay dot for dot."""
    R = raws(who); I = R['idle']; out = {}; row, col = CAST[who][4:6]; Y, X = np.mgrid[:H, :W]; x0, y0, x1, y1 = FACE.get(who, (col - 15, row - 9, col + 14, row + 17)); f = ((X - (x0 + x1) / 2) / ((x1 - x0) / 2)) ** 4 + ((Y - (y0 + y1) / 2) / ((y1 - y0) / 2)) ** 4 < 1
    for m, o in R.items():
        if m != 'idle' and m not in WHOLE.get(who, ()): q = I.copy(); k = f & (I[..., 3] > 0) & (o[..., 3] > 0); q[k] = o[k]; o = q
        out[m] = o
    return out
def marks(o, who, mood):
    """Eyes and mouth by hand."""
    if FIX.get((who, mood)):
        q = o[36:62, 34:60]; q = q[q[..., 3] > 0][:, :3]; L = cie(q.astype(float)); h = hue(L); q = q[(L[:, 0] > 70) & (h > 38) & (h < 84) & (np.hypot(L[:, 1], L[:, 2]) > 14)]; u, n = np.unique(q, axis=0, return_counts=True); sk = u[n.argmax()]; sh = np.round(C.unlab(cie(sk[None].astype(float))[0] + (-11, 7, 5))).astype(int)
        ink = {**INK, 'm': '%02x%02x%02x' % tuple(sk), 't': '%02x%02x%02x' % tuple(sh), **IRIS.get(who, {})}
        for x, y, rows in FIX[who, mood]: o = put(o, x, y, rows, ink)
    return o
def finish(o, who, mood):
    l_, k = nd.label(o[..., 3] > 0, np.ones((3, 3))); n = nd.sum(o[..., 3] > 0, l_, range(1, k + 1)); o = o.copy(); o[l_ != 1 + int(np.argmax(n))] = 0
    row = CAST[who][4]
    if who in SKINS: C.WEARS[who] = SKINS[who]; C.CHEEK[('bust', who)] = ownskin(raws(who)['idle']); o = C.grade(o, who, 'bust')
    if who in DRESS: o = DRESS[who](o, mood)
    o = marks(o, who, mood)
    o = np.pad(o, ((0, 1), (0, 0), (0, 0)), mode='edge'); o, q = C.line(o, lit=22., dark=12.); o = o[1:-2, 1:-1]; q = q[1:-2, 1:-1]; f = np.zeros(o.shape[:2], bool); f[row - 7:row + 17, 28:70] = True; o = C.specks(o, f | q); m = o[..., 3] > 0; cols, nn = few(o[m][:, :3].astype(float), 88); o[..., :3][m] = np.round(cols[nn]); return C.specks(o, f | q)
def put(o, x, y, rows, ink):
    o = o.copy()
    for j, r in enumerate(rows.split()):
        for i, c in enumerate(r):
            if c in ink and 0 <= y + j < H and 0 <= x + i < W: o[y + j, x + i, :3] = hexc(ink[c])[:3]; o[y + j, x + i, 3] = 255
    return o
INK = dict(K='24140f', W='f6ece0', d='985038', r='b04a40', R='6c1c20', T='fff6ec', b='5c3420', s='e8dcd0')      # lash, white of the eye, line of the mouth, lip, inside of the mouth, teeth, brow
IRIS = {'farmer': dict(G='7c8c34', g='4c5c1c'), 'priestess': dict(G='7c5428', g='3c2814', d='b46c4c'), 'umber': dict(G='d08c2c', g='8c4c14', d='8c4438'), 'net-mender': dict(G='84501c', g='4c2c10'), 'windblown-lord': dict(G='3c8cb0', g='1c4c74'), 'carpenter': dict(G='6c4420', g='3c2410'), 'beekeeper': dict(G='94581c', g='542c0c'), 'fisher': dict(G='54341c', g='2c1c10')}
def king(o, mood):
    p = pen(o); x, y = p.x, p.y; h = hue(cie(p.o[..., :3])); L = cie(p.o[..., :3]); gold = p.has() & (y > 77) & (x > 27) & (x < 58) & (h > 60) & (h < 100) & (np.hypot(L[..., 1], L[..., 2]) > 24)
    mid = gold & (x > 36.5) & (x < 53) | (p.has() & (y > 83) & (x > 37) & (x < 53)); p.ink(gold, 'ecdccc'); p.ink(mid, '2c2424'); [p.stroke(q, .45, c, line=None, where=mid) for q, c in (([(40, 80), (41, 90)], '443836'), ([(50, 80), (49, 90)], '181214'))]
    for a, b in ((31, 80), (53, 81)): p.art(a, b, ['.kkk.', 'kLGGk', 'kGYdk', 'kGddk', '.kkk.'], dict(k='4c2c10', L='fff0a8', G='e8b040', Y='fff8dc', d='a86c1c'))
    pts = [(35, 84), (37.6, 86.4), (40.6, 88), (44, 88.6), (47.6, 88.2), (50.6, 86.6), (53, 84.6)]; p.stroke(pts, .9, 'ffe07c e8b040 a86c1c', line='4c2c10', where=y < 90)
    for i, (a, b) in enumerate(zip(pts, pts[1:])): p.art(int(round((a[0] + b[0]) / 2)), int(round((a[1] + b[1]) / 2)), ['d'], dict(d='7c4c14'))
    p.stroke([(44.6, 70), (45, 79), (44.6, 86)], .5, 'e8b040 a86c1c', line=None, where=mid); return back(p)
def owl(o, mood):
    if mood != 'idle' and mood != 'shut' and mood != 'cross': k = 2
    else: k = 0
    p = pen(o); x, y = p.x, p.y; L = cie(p.o[..., :3]); belly = p.area((29, 73), (68, 73), (70, 80), (70, 91), (27, 91), (27, 80)); dark = belly & (y > 76) & (L[..., 0] < 66); w = np.round(1.6 * np.sin(y / 3.4)); p.ink(belly & (y > 74), 'fbd8a8'); p.ink(belly & (x > 62 + w - (y - 76) * .1) & (y > 74), 'eec08c'); p.ink(belly & (x > 67 + w) & (y > 74), 'd89c60'); p.ink(belly & (x < 30.5 + w * .5) & (y > 74), 'e8b880')
    for a, b in ((57, 77), (49, 77), (62, 80), (53, 81), (58, 84), (64, 85), (55, 87), (61, 88), (34, 80), (38, 84), (33, 86), (43, 87), (38, 88)): p.art(a, b, ['a.a', '.a.'], dict(a='dca468' if a < 62 else 'c08448'))
    p.stroke([(29.6, 69), (36, 76), (45, 84), (55, 92)], 1.7, '8c5030 6c3820 4c2414', line='341608', where=(y > 68) & (y < 90) & belly | (y > 90)); return back(p)
def priestess(o, mood):
    p = pen(o); x, y = p.x, p.y; low = p.has() & (y > 85) & (x > 38) & (x < 56); p.ink(low, 'fbe8cc'); p.ink(low & (x < 41), 'e4c8a0'); p.art(45, 86, ['GGd', 'GGd', 'LGd', '.G.'], dict(G='d8a83c', d='906018', L='f8dc80')); p.stroke([(53, 84), (55, 91)], .5, 'e4c8a0', line=None, where=p.has() & (y < 90)); p.stroke([(38.6, 84), (37, 91)], .5, 'd8b888', line=None, where=p.has() & (y < 90)); return back(p)
DRESS = {'king': king, 'owl': owl, 'priestess': priestess}
FIX = {('fisher', 'idle'): [(39, 55, 'mmmmmmmmmm mddddddmmm mmmmmmmmmm')],
    ('farmer', 'idle'): [(35, 45, 'KKKKK WGgKm WGgmm'), (46, 45, 'KKKKKKKm mWGgGWmm mWGgGmmm'), (39, 55, 'mmmmmmmmdmmm ddddddddmmmm')],
    ('farmer', 'glad'): [(39, 53, 'mmmmmmmmmmmm mmmmmmmmmmdm dddddddddddm mRTTTTTTRmmm mmRrrrRmmmmm mmmmmmmmmmmm')],
    ('nobleman', 'idle'): [(42, 56, 'mmmmmmmmddm mdddddddmmm mmmmmmmmmmm')], ('nobleman', 'cross'): [(41, 56, 'mmmmmmmmmm mmddddddmm mdmmmmmmmm')],
    ('captain', 'sad'): [(39, 56, 'mmmmmmmmmmm mdddddddddm mmmmmmmmmmm')],
    ('priestess', 'idle'): [(41, 48, 'KWK KgK KgG mGG'), (51, 48, 'KWKm KgKm KgGm mGGm'), (45, 56, 'mmmmmm mddddm mmmmmm')],
    ('priestess', 'shut'): [(42, 55, 'mmmmmmmmm mdmmmmmdm mmdddddmm mmmmmmmmm')],
    ('priestess', 'sad'): [(43, 56, 'mmmmmmm mmdddmm mdmmmdm')],
    ('carpenter', 'idle'): [(39, 55, 'mmmmmmmddm dddddddmmm')], ('carpenter', 'cross'): [(38, 55, 'mmmmmmmmm mmddddmmm mdmmmmmmm')],
    ('net-mender', 'idle'): [(38, 56, 'mmmmmmmmmm mmmmmmmmdm ddddddddmm')], ('net-mender', 'sad'): [(39, 55, 'mmmmmmmmm mmddddmmm mdmmmmdmm mmmmmmmmm')],
    ('beekeeper', 'idle'): [(40, 56, 'mmmmmmmmm mddddddmm')], ('beekeeper', 'cross'): [(42, 55, 'mmmmmmmmm mmdddddmm mdmmmmdmm mmmmmmmmm')],
    ('windblown-lord', 'idle'): [(41, 56, 'mmmmmmmddm dddddddmmm')], ('windblown-lord', 'cross'): [(41, 56, 'mmmmmmmmmm mdddddddmm mmmmmmmmmm')],
    ('windblown-lord', 'glad'): [(44, 43, 'mmmmmmmmm KKKKKKKmm mKGgWKmmm mmGGmmmmm mmmmmmmmmm mmmmmmmmmm mmmmmmmmmm')],
    ('umber', 'idle'): [(38, 44, 'KKKKKm mGgKmm'), (47, 43, 'KKKKKKKKK mKGgKWKmm mmGGmmmmm'), (41, 55, 'mmmmmmmmm dddddmmmm mmmmmmmmm'), (54, 49, 'm'), (56, 51, 'm')],
    ('umber', 'smirk'): [(37, 44, 'KKKKKm mGgKmm'), (45, 43, 'KKKKKKKKm mKGgKWKmm mmGGmmmmm')], ('umber', 'glad'): [(37, 44, 'KKKKKm mGgKmm'), (46, 43, 'KKKKKKKKm mKGgKWKmm mmGGmmmmm')], ('umber', 'cross'): [(37, 44, 'KKKKKm mGgKmm'), (46, 43, 'KKKKKKKKm mKGgKWKmm mmGGmmmmm')]}
MOUTH = {'king': (39, 57, 9), 'fisher': (40, 56, 6), 'farmer': (39, 56, 10), 'nobleman': (43, 57, 7), 'captain': (41, 57, 7), 'priestess': (45, 57, 5), 'sand-merchant': (40, 59, 10), 'carpenter': (39, 56, 9), 'net-mender': (38, 58, 10), 'beekeeper': (40, 57, 8), 'sweeper': (39, 58, 9), 'windblown-lord': (41, 57, 9), 'umber': (42, 56, 6)}
SHUT = {'king': 'shut', 'owl': 'shut', 'fisher': 'shut', 'captain': 'shut', 'priestess': 'shut', 'farmer': 'glad'}                 # whose sheet has the eyes shut
LIDS = {'nobleman': [(36, 46, 'mmmmmm KKKKKm mmmmmm mmmmmm'), (45, 43, 'mmmmmmmmm mmmmmmmmm KKKKKKKKm mmmmmmmmm')], 'sand-merchant': [(33, 48, 'mmmmm KKKKm mmmmm')], 'carpenter': [(34, 44, 'mmmmmmm mmmmmmm mmmmmmm KKKKKKm mmmmmmm')], 'net-mender': [(35, 45, 'mmmmm mmmmm KKKKm mmmmm'), (45, 44, 'mmmmmmmm mmmmmmmm KKKKKKKm mmmmmmmm')],
    'beekeeper': [(36, 44, 'mmmmmm mmmmmm KKKKKm mmmmmm'), (47, 43, 'mmmmmmmm mmmmmmmm mmmmmmmm KKKKKKKm mmmmmmmm')], 'sweeper': [(34, 45, 'mmmmm KKKKK mmmmm'), (45, 44, 'mmmmmmm mmmmmmm KKKKKKm mmmmmmm')], 'windblown-lord': [(46, 44, 'mmmmmmmm mmmmmmmm KKKKKKKm mmmmmmmm')], 'umber': [(38, 44, 'KKKKKm mmmmmm'), (47, 43, 'KKKKKKKKK mmmmmmmmm mmmmmmmmm')]}
def extra(who, R):
    """Talking and blinking, made on the calm face: the mouth opened by hand, the lids from the sheet where it has them."""
    I = R['idle']; row, col = CAST[who][4:6]
    if who == 'asker': return {'talk': R['tilt'], 'blink': I}
    b, t = I.copy(), I.copy()
    if who in SHUT: s = R[SHUT[who]]; q = np.s_[row - (9 if who == 'owl' else 4):row + (8 if who == 'owl' else 4), col - (22 if who == 'owl' else 14):col + (24 if who == 'owl' else 10)]; b[q] = s[q]
    if who == 'sand-merchant': q = np.s_[42:50, 43:56]; b[q] = R['glad'][q]
    if who == 'carpenter': q = np.s_[41:49, 45:54]; b[q] = R['laugh'][q]
    FIX[who, 'blink'] = LIDS.get(who, [])
    if who == 'owl': FIX[who, 'talk'] = [(48, 60, 'RRR RrR .R.')]
    else: x, y, w = MOUTH[who]; k = (w - 4) // 2; FIX[who, 'talk'] = [(x - 1, y - 1, 'm' * (w + 2) + ' ' + 'm' * (k + 1) + 'RRRR' + 'm' * (w - 3 - k) + ' ' + 'm' * (k + 1) + 'RrrR' + 'm' * (w - 3 - k) + ' ' + 'm' * (k + 2) + 'dd' + 'm' * (w - 2 - k))]
    if who == 'owl': FIX[who, 'talk'] = [(47, 61, 'RRRRR .RrR.')]
    if who in ('nobleman', 'sand-merchant'): x, y, w = MOUTH[who]; FIX[who, 'talk'] += [(x - 2, y - 3, ' '.join(['m' * (w + 4)] * 2)), (x - 3, y - 1, 'm mm mm'), (x + w - 1, y - 1, 'mmm mmm mm')]
    return {'talk': t, 'blink': b}
def one(who, mood):
    R = moods(who)
    if mood in ('talk', 'blink'):
        o = finish(R['idle'], who, 'idle'); E = extra(who, {**{k: finish(v, who, k) for k, v in R.items() if k in (SHUT.get(who), 'glad', 'laugh', 'tilt')}, 'idle': o})[mood]; return marks(E, who, mood)
    return finish(R[mood], who, mood)
def get(who, extras=True):
    R = {m: finish(o, who, m) for m, o in moods(who).items()}
    return {**R, **({k: marks(o, who, k) for k, o in extra(who, R).items()} if extras else {})}
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor as E
    w = sys.argv[2:] or list(CAST)
    with E(4) as ex: R = list(ex.map(get, w))
    show([o for r in R for o in r.values()], sys.argv[1], up=3 if len(w) > 2 else 6, cols=4 if len(w) < 6 else 8, bg=(91, 112, 118))

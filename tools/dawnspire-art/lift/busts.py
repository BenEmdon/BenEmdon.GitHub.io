"""Everybody who talks, close up: out of the owner's close-ups where he drew one, out of his big poses at twice the dots where he didn't."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lift
from lift import *

def hue(L): return np.degrees(np.arctan2(L[..., 2], L[..., 1]))
def clean(n, least=19.5):
    """Sheets with purple in the drawing: the magenta has to be stronger before it's background."""
    a = sheet(n); L = lab(a); b = lab(ground(a)); d = np.sqrt(((L - b) ** 2).sum(-1)); hb = hue(b)
    lift._b[(n, 'None')] = (d < 9) | ((np.abs((hue(L) - hb + 180) % 360 - 180) < 13) & (np.hypot(L[..., 1], L[..., 2]) > least))
    return lambda L: (np.hypot(L[..., 1], L[..., 2]) > least - 2.5) & (np.abs((hue(L) - hb + 180) % 360 - 180) < 16)

def up2(o, t=6.5):
    """Twice as many dots, corners rounded off the way a hand would: a corner takes the two sides' colour when they agree."""
    P = np.pad(o, ((1, 1), (1, 1), (0, 0))); L = np.concatenate([lab(P[..., :3]), (P[..., 3:] > 0) * 60.], -1)
    c = L[1:-1, 1:-1]; A, B, C, D = L[:-2, 1:-1], L[1:-1, 2:], L[1:-1, :-2], L[2:, 1:-1]; pa, pb, pc, pd = P[:-2, 1:-1], P[1:-1, 2:], P[1:-1, :-2], P[2:, 1:-1]
    e = lambda x, y: np.sqrt(((x - y) ** 2).sum(-1)); near = lambda x, y: e(x, y) < t; far = lambda x, y: e(x, y) >= t
    out = np.repeat(np.repeat(o, 2, 0), 2, 1)
    for (dy, dx), (X, Y, Z, Q, px) in {(0, 0): (C, A, D, B, pa), (0, 1): (A, B, C, D, pb), (1, 0): (D, C, B, A, pc), (1, 1): (B, D, A, C, pd)}.items():
        m = near(X, Y) & far(X, Z) & far(Y, Q) & (e(c, X) > e(X, Y)); out[dy::2, dx::2][m] = px[m]
    return out

def ramp(s): return np.array([hexc(c)[:3] for c in s.split()], float)
def recol(o, to, h=None, ch=(0, 99), li=(0, 100), box=None, keep=None, spread=(4, 96)):
    """Everything of one colour made another: picked by hue (from, to), how strong and how light, and laid on a ramp by how light it was."""
    o = o.copy(); L = lab(o[..., :3]); m = o[..., 3] > 0; c = np.hypot(L[..., 1], L[..., 2]); m &= (c >= ch[0]) & (c <= ch[1]) & (L[..., 0] >= li[0]) & (L[..., 0] <= li[1])
    if h: q = (hue(L) - h[0]) % 360; m &= q <= (h[1] - h[0]) % 360
    if box: k = np.zeros_like(m); x, y, w, hh = box; k[y:y + hh, x:x + w] = True; m &= k
    if keep is not None: m &= ~keep
    if not m.any(): return o
    r = ramp(to); lo, hi = np.percentile(L[..., 0][m], spread); v = np.clip((L[..., 0] - lo) / max(hi - lo, 1), 0, 1) * (len(r) - 1); o[..., :3][m] = np.round(r[np.clip(np.round(v[m]).astype(int), 0, len(r) - 1)]); return o

def skinny(o, li=52):
    L = lab(o[..., :3]); h = hue(L); c = np.hypot(L[..., 1], L[..., 2]); return (o[..., 3] > 0) & (h > 18) & (h < 82) & (c > 3) & (L[..., 0] > li)

BAY = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 + 1 / 32
def tone(shape, v, to, dith=0):
    """A shade from 0 to 1 on a ramp, in whole tones, with a little dither between them if it's wanted."""
    H, W = shape; r = ramp(to); b = np.tile(BAY, (H // 4 + 1, W // 4 + 1))[:H, :W] - .5; return r[np.clip(np.floor(np.clip(v, 0, .999) * len(r) + b * dith), 0, len(r) - 1).astype(int)]
def lay(o, m, c):
    o[..., :3][m] = np.round(c[m] if c.ndim == 3 else c); o[..., 3][m] = 255; return o
def disc(o, cx, cy, rx, ry, to, line='1c1420', dith=0, only=None, sun=(-.5, -.6), flat=0):
    """A round thing lit from the upper left, with its own dark outline."""
    H, W = o.shape[:2]; Y, X = np.mgrid[:H, :W]; u, v = (X - cx) / rx, (Y - cy) / ry; r = np.hypot(u, v); m = r <= 1
    if only is not None: m &= only(X, Y)
    s = .62 + .42 * (u * sun[0] + v * sun[1]) / .78 - .25 * r ** 3 + flat; lay(o, m, tone((H, W), s, to, dith))
    if line: e = m & ~nd.binary_erosion(m); lay(o, e, np.array(hexc(line)[:3]))
    return m
def outline(o, line):
    """One dark dot all round, where there's room for it."""
    m = o[..., 3] > 0; e = m & ~nd.binary_erosion(m, border_value=1); lay(o, e, np.array(hexc(line)[:3])); return o
def poly(o, pts, to, v=None, dith=0, line=None):
    from PIL import ImageDraw
    H, W = o.shape[:2]; i = Image.new('1', (W, H)); ImageDraw.Draw(i).polygon([tuple(p) for p in pts], fill=1); m = np.array(i); Y, X = np.mgrid[:H, :W]; x0, x1 = X[m].min(), X[m].max() + 1; y0, y1 = Y[m].min(), Y[m].max() + 1
    s = v((X - x0) / (x1 - x0), (Y - y0) / (y1 - y0)) if v else np.full((H, W), .5); lay(o, m, tone((H, W), s, to, dith))
    if line: e = m & ~nd.binary_erosion(m, border_value=0); lay(o, e, np.array(hexc(line)[:3]))
    return m

def cover(o, area, to, line, trim_, folds=((.22, 9), (.45, 8), (.7, 8), (.9, 7)), keep=None):
    """Fuller clothes: whatever skin shows inside the outline `area` becomes cloth, up to a neckline with a light trim. Hair and chains in front stay in front."""
    from PIL import ImageDraw
    H, W = o.shape[:2]; i = Image.new('1', (W, H)); ImageDraw.Draw(i).polygon([tuple(p) for p in area], fill=1); A = np.array(i); L = lab(o[..., :3]); h = hue(L); c = np.hypot(L[..., 1], L[..., 2])
    s = (o[..., 3] > 0) & A & (L[..., 0] > 47) & (h > 14) & (h < 80) & (c > 4) & (c < 19); s = np.pad(s, 4, mode='edge'); s = nd.binary_closing(s, iterations=2)[4:-4, 4:-4] & A & (o[..., 3] > 0); red = ((h < 34) & (h > -20) & (c > 9) & (L[..., 0] < 52)) if keep == 'red' else np.zeros_like(s); red = nd.binary_dilation(nd.binary_opening(red), iterations=1) & (L[..., 0] < 52); s = nd.binary_fill_holes(s) & ~((L[..., 0] > 74) & (c < 4.5)) & ~red; l, n = nd.label(s)
    if n: z = nd.sum(s, l, range(1, n + 1)); s = np.isin(l, 1 + np.where(z > 14)[0])
    Y, X = np.mgrid[:H, :W]; ys, xs = np.where(s); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; u, v = (X - x0) / (x1 - x0), (Y - y0) / max(y1 - y0, 1)
    sh = .86 - .34 * u - .2 * v ** 2 + .1 * np.sin(u * 9 + v * 2.2)
    for f, w in folds: d = (X - (x0 + (x1 - x0) * f) + (Y - y0) * (.5 - f) * .9 + 1.6 * np.sin((Y - y0) / 5 + f * 9)); sh += np.where(np.abs(d) < 1, -.24, np.where((d >= 1) & (d < 3), .12, 0))
    ok = nd.distance_transform_edt(s); sh = np.where(ok < 1.5, sh - .22, sh); lay(o, s, tone((H, W), sh, to))
    top = s & ~np.vstack([np.zeros((1, W), bool), s[:-1]]) & (Y < y0 + (y1 - y0) * .8)
    for y, x in zip(*np.where(top)):  # the edge of the cloth, against skin
        if y and o[y - 1, x, 3] and L[y - 1, x, 0] > 47 and 14 < h[y - 1, x] < 80: o[y, x, :3] = hexc(line)[:3]; o[min(y + 1, H - 1), x, :3] = hexc(trim_)[:3]
    return o

# ---- faces that move
def around(o, x, y, w, h):
    """The skin next to a patch: the commonest light colour round it."""
    a = o[max(0, y - 2):y + h + 3, max(0, x - 1):x + w + 1]; p = a[a[..., 3] > 0][:, :3]; L = lab(p); k = (hue(L) > 14) & (hue(L) < 84) & (L[:, 0] > 60) & (np.hypot(L[:, 1], L[:, 2]) > 2); p = p[k] if k.sum() > 4 else p
    q, n = np.unique(p, axis=0, return_counts=True); return q[n.argmax()]
def shut(o, *eyes, line=None):
    """Lids down: skin over the eye and a lash line that dips in the middle."""
    o = o.copy()
    for x, y, w, h in eyes:
        c = around(o, x, y + h - 1, w, 2); a = o[y:y + h, x:x + w]; L = lab(a[..., :3]); d = a[L[..., 0].argmin() // w, L[..., 0].argmin() % w, :3].copy() if line is None else hexc(line)[:3]
        a[..., :3] = c; k = y + max(2, int(h * .62))
        for i in range(w): e = 0 if 1 < i < w - 2 else -1; o[k + e, x + i, :3] = d
        for i in range(2, w - 2): o[k - 2, x + i, :3] = np.round(c * .86)
    return o
def say(o, x, y, w, h=3, lip='8a3a34', ins='5a1420', tongue='c8554e', clear=None):
    """An open mouth: skin first, then a dark hollow with a tongue in it and a lip under it."""
    o = o.copy(); cx, cy, cw, ch = clear or (x - 1, y - 1, w + 2, h + 1); o[cy:cy + ch, cx:cx + cw, :3] = around(o, cx, cy + ch - 1, cw, 1)
    o[y, x:x + w, :3] = hexc(lip)[:3]
    for j in range(1, h): i = 1 if j == h - 1 else 0; o[y + j, x + i:x + w - i, :3] = hexc(ins if j < h - 1 or h < 4 else tongue)[:3]
    o[y + h, x + 1:x + w - 1, :3] = hexc(lip)[:3]
    if w > 5: o[y + 1, x + 1:x + w - 1, :3] = hexc('f4e0d0')[:3]
    return o
def nod(o, y):
    """A breath: everything above the collar a dot lower."""
    q = o.copy(); q[1:y + 1] = o[:y]; q[0] = 0; return q

# ---- the cast
BOX = {'01': [(40, 905, 454, 1320), (469, 905, 894, 1320), (898, 905, 1307, 1320), (1315, 905, 1731, 1320)], '07': [(42, 1020, 420, 1503), (432, 1021, 794, 1503), (808, 1022, 1172, 1503), (1185, 1020, 1558, 1504)],
  '09': [(26, 787, 444, 1201), (465, 786, 883, 1201), (903, 786, 1322, 1201), (1336, 786, 1754, 1201)], '12': [(306, 342, 488, 566), (733, 327, 916, 556), (1170, 342, 1368, 560), (1578, 345, 1772, 562)],
  '14': [(636, 1277, 884, 1563), (860, 1275, 1105, 1563), (1075, 1275, 1321, 1563), (1303, 1275, 1546, 1563)], '15': [(168, 1229, 474, 1567), (477, 1228, 788, 1568), (807, 1230, 1118, 1568), (1121, 1230, 1436, 1567)],
  '16': [(157, 1228, 474, 1554), (474, 1224, 795, 1554), (795, 1224, 1106, 1554), (1106, 1224, 1434, 1554)], '17': [(163, 1213, 477, 1553), (486, 1214, 800, 1553), (816, 1215, 1122, 1553), (1138, 1216, 1438, 1553)],
  '18': [(817, 1026, 1059, 1312), (1061, 1026, 1303, 1312), (1305, 1026, 1547, 1312), (1550, 1026, 1790, 1312)], '19': [(128, 1000, 522, 1326), (541, 1000, 904, 1325), (921, 1000, 1260, 1326), (1348, 1000, 1679, 1326)],
  '20': [(769, 1064, 1021, 1330), (1031, 1064, 1280, 1329), (1289, 1064, 1538, 1328), (1546, 1064, 1792, 1328)], '51': [(51, 894, 441, 1290), (465, 894, 870, 1291), (893, 895, 1300, 1290), (1318, 893, 1741, 1292)],
  '21': [(80, 1149, 420, 1511), (449, 1149, 787, 1511), (822, 1149, 1149, 1511), (1188, 1149, 1521, 1511)], '22': [(706, 1036, 948, 1304), (967, 1039, 1213, 1305), (1230, 1036, 1472, 1304), (1488, 1038, 1734, 1305)],
  '23': [(499, 1207, 764, 1464), (772, 1210, 1033, 1464), (1036, 1211, 1301, 1465), (1301, 1203, 1569, 1465)], '24': [(40, 1115, 398, 1512), (412, 1112, 773, 1512), (786, 1114, 1162, 1512), (1177, 1116, 1544, 1514)]}
TALL = {'01': 86, '07': 88, '09': 86, '12': 84, '20': 86, '22': 82}
POSE = {'67': (0, 0, 44, 22, 76), '69': (0, 28, 72, 0, 30), '70': (0, 0, 45, 22, 70), '71': (0, 36, 81, 10, 64), '73': (1, 21, 66, 30, 82), '74': (0, 0, 45, 0, 48), '75': (0, 0, 45, 14, 64), '76': (0, 0, 45, 0, 52), '68': (0, 0, 46, 0, 56), '72': (0, 0, 46, 0, 50)}

def closeups(n):
    bad = clean(n, 23 if n == '12' else 19.5) if n in ('12', '14') else None; r = []
    for b in BOX[n]:
        o = redot(n, b, tall=TALL.get(n, 88), solo=True, k=44); o = rimfix(o, **({'bad': bad} if bad else {})); m = nd.binary_dilation(o[..., 3] == 0, iterations=2) | True
        if n != '14':  # the odd magenta dot that got through, inside or out
            L = lab(o[..., :3]); q = (o[..., 3] > 0) & (np.abs((hue(L) + 28 + 180) % 360 - 180) < 13) & (np.hypot(L[..., 1], L[..., 2]) > (17 if n == '12' else 12))
            for y, x in zip(*np.where(q)):
                a = o[max(0, y - 1):y + 2, max(0, x - 1):x + 2].reshape(-1, 4); k = q[max(0, y - 1):y + 2, max(0, x - 1):x + 2].reshape(-1); a = a[(a[:, 3] > 0) & ~k]
                if len(a): o[y, x, :3] = a[a[:, :3].sum(1).argmin(), :3]
                else: o[y, x] = 0
        r.append(trim(tidy(o)))
    return r
def pose(n):
    i, y0, y1, x0, x1 = POSE[n]; return up2(redot(n, figures(n)[i], own=True, solo=True)[y0:y1, x0:x1])[:, ::-1]

CLOTH = {'01': ([(38, 62), (48, 62), (62, 64), (73, 70), (74, 96), (36, 96)], 'b98a54 d8b074 efd09a fbe4b6 fff0cc', '8a5a34', 'fff6dc'),
  '19': ([(14, 75), (20, 72), (40, 72), (44, 76), (44, 96), (10, 96)], 'b08a5c d8b684 f0d8a8 fff0cc', '96603c', 'fff6dc'),
  '14': ([(8, 65), (26, 66), (36, 65), (41, 60), (66, 60), (66, 96), (6, 96)], '36182e 4e2440 6e3452 8c4462 a85a74', '2a1226', 'c8788a'),
  '15': ([(8, 66), (28, 68), (40, 66), (66, 64), (70, 96), (4, 96)], '16141c 24212c 34303e 484254 5e5668', '0e0c14', '8a7a90'),
  '16': ([(22, 70), (42, 69), (56, 69), (62, 66), (76, 68), (80, 96), (20, 96)], '26301f 3a4a2c 526036 6e7440 8e8a50', '1a2418', 'b8a868'),
  '17': ([(16, 64), (30, 70), (42, 70), (48, 64), (68, 64), (68, 96), (14, 96)], '3a1220 561a2c 78263a 9a3448 b84c58', '280c18', 'd8a050')}
def dressed(n, o, i=0):
    if n not in CLOTH: return o
    was = o.copy(); o = cover(o.copy(), *CLOTH[n])
    if n == '01':
        L = lab(was[..., :3]); k = np.zeros(L.shape[:2], bool); k[56:77, 44:63] = True; k &= (L[..., 0] < 47) & (hue(L) < 40) & (np.hypot(L[..., 1], L[..., 2]) > 6) & (was[..., 3] > 0); l, c = nd.label(k)
        if c: s = nd.sum(k, l, range(1, c + 1)); o[l == 1 + s.argmax()] = was[l == 1 + s.argmax()]
        if i < 2: q = o[:12] if i == 0 else o[:14, :16]; LL = lab(q[..., :3]); q[(LL[..., 0] < 42) & ((np.arange(q.shape[1])[None] > 54) if i == 0 else True)] = 0  # the end of a staff from the row above
        l, c = nd.label(o[..., 3] > 0, np.ones((3, 3))); s = nd.sum(o[..., 3] > 0, l, range(1, c + 1)); o[(l > 0) & (l != 1 + s.argmax()) & (np.arange(len(o))[:, None] < 24)] = 0
    return trim(tidy(o))

W, H = 100, 90
class One:
    """Somebody: the drawing, where the eyes and the mouth are, and which way they face in the picture."""
    def __init__(s, o, eyes, mouth, neck, flip=False, moods=(), dx=0, hush=None, lids=None, talk=None, blink=None, lip={}):
        s.o, s.eyes, s.mouth, s.neck, s.flip, s.moods, s.dx, s.hush, s.lids, s.talk_, s.blink_, s.lip = o, eyes, mouth, neck, flip, list(moods), dx, hush, lids, talk, blink, lip
    def frames(s):
        rest = s.hush(s.o.copy()) if s.hush else s.o; f = [rest, nod(rest, s.neck)]
        f.append(s.talk_(rest.copy(), 0) if s.talk_ else say(rest, *s.mouth, **s.lip)); f.append(s.talk_(rest.copy(), 1) if s.talk_ else say(rest, s.mouth[0] + 1, s.mouth[1], max(2, s.mouth[2] - 2), max(2, (s.mouth[3] if len(s.mouth) > 3 else 3) - 1), **{**s.lip, 'clear': s.lip.get('clear') or (s.mouth[0] - 1, s.mouth[1] - 1, s.mouth[2] + 2, (s.mouth[3] if len(s.mouth) > 3 else 3) + 1)}))
        f.append(s.blink_(rest.copy()) if s.blink_ else shut(rest, *s.eyes, line=s.lids)); f += s.moods
        out = []
        for o in f:
            q = on(o, W, H, o.shape[1] // 2 - s.dx, H); out.append(q[:, ::-1] if s.flip else q)
        return out
ACTS = dict(idle=[0, 2, 1.6], talk=[2, 2, 6], blink=[4, 1]); MOODS = dict(ACTS, glad=[5, 1, 1], sad=[6, 1, 1], surprised=[7, 1, 1])

def cast(C, P):
    d = lambda n: [dressed(n, o, i) for i, o in enumerate(C[n])]; A = {}
    her, him, bec = d('01'), C['07'], C['09']
    A['hero-her'] = One(her[0], [(34, 28, 11, 6), (53, 28, 10, 6)], (46, 42, 6, 4), 50, moods=her[1:]); A['hero-him'] = One(him[0], [(20, 33, 11, 4), (37, 33, 9, 4)], (30, 47, 8, 4), 58, moods=him[1:])
    A['becalyn'] = One(bec[0], [(29, 31, 9, 6), (45, 31, 11, 6)], (38, 44, 6, 3), 54, moods=bec[1:])
    b = d('18'); A['baker'] = One(b[0], [(35, 43, 9, 9), (53, 43, 8, 8)], (45, 59, 6, 4), 70, moods=b[1:]); t = d('19'); A['innkeeper'] = One(t[0], [(12, 39, 8, 8), (30, 38, 10, 8)], (22, 54, 7, 4), 66, True, t[1:])
    l = d('20'); A['lampsister'] = One(l[0], [(13, 40, 9, 6), (33, 38, 10, 7)], (26, 53, 5, 3), 62, True, l[1:])
    for k, n, e, m, nk in (('hat-seller', '14', [(21, 41, 6, 6), (32, 41, 9, 6)], (26, 52, 5, 3), 60), ('moth-seller', '15', [(24, 43, 6, 4), (35, 42, 9, 5)], (30, 52, 5, 4), 62), ('witch', '16', [(31, 44, 5, 5), (40, 43, 9, 5)], (36, 54, 6, 3), 62), ('cook', '17', [(24, 44, 6, 5), (36, 43, 9, 5)], (31, 54, 6, 3), 62)):
        w = d(n); A[k] = One(w[0], e, m, nk, True, w[1:])
    z = C['51']; A['wizard'] = One(z[0], [(28, 46, 5, 5), (38, 45, 10, 6)], (32, 60, 7, 3), 60, True, z[1:])
    s = C['12']; A['smith'] = One(s[0], [(30, 36, 9, 5), (47, 36, 5, 5)], (37, 49, 9, 4), 58)
    def grin(o): return dots(o, *[('b05a3c', 18, 52, 1, 1), ('b05a3c', 19, 53, 8, 1), ('b05a3c', 27, 52, 1, 1), ('b05a3c', 28, 51, 1, 1)]) if o[50:58, 17:30, :3].__setitem__(slice(None), around(o, 17, 56, 12, 2)) is None else o
    A['osk'] = One(s[1], [(12, 40, 5, 7), (24, 38, 8, 7)], (19, 51, 8, 5), 60, True, hush=grin)
    A['old-knight'] = One(old(s[2]), [(12, 34, 6, 7), (28, 34, 8, 7)], (20, 50, 7, 3), 60, True); p = s[3].copy(); p[56:, :17] = 0; p = trim(tidy(p)); A['peddler'] = One(p, [(19, 41, 7, 4), (30, 41, 9, 4)], (26, 52, 9, 4), 60, True, dx=0)
    return A

def hairof(o, n=30, hi=50):
    """The hair of the knight in picture 12: everything dark above his ears, and his brow left alone."""
    Y, X = np.mgrid[:o.shape[0], :o.shape[1]]; skin = skinny(o, 50); L = lab(o[..., :3]); m = (o[..., 3] > 0) & (Y < 48) & (L[..., 0] < 44) & ~nd.binary_dilation(skin & (Y > 33) & (X < 40)) & ~((X > 10) & (X < 38) & (Y > 32) & (Y < 42))
    return m | ((o[..., 3] > 0) & (Y < 23) & (L[..., 0] < 56))
def beard(o, cx, cy, rx, ry, top, to, gap=None, spare=None, waves=1.15):
    """Laid over the skin round a mouth, thicker at the sides, in strands."""
    Y, X = np.mgrid[:o.shape[0], :o.shape[1]]; m = (o[..., 3] > 0) & (((X - cx) / rx) ** 2 + ((Y - cy) / ry) ** 2 < 1) & (Y > top - np.minimum(np.abs(X - cx + 1), rx) * .7); L = lab(o[..., :3]); m &= (L[..., 0] > 30) & (np.hypot(L[..., 1], L[..., 2]) > 4) & (hue(L) > -8) & (hue(L) < 86)
    if gap: x, y, w, h = gap; m &= ~((X >= x) & (X < x + w) & (Y >= y) & (Y < y + h))
    v = .92 - (Y - cy + 3) / (ry * 1.7) - .012 * (X - cx) + .13 * np.sin(X * waves + np.sin(Y * .5) * 1.6); return lay(o, m, tone(m.shape, v, to))
def old(o):
    """The knight from the road, forty years on: grey hair, a full beard."""
    o = recol(o.copy(), '2c2c38 3e404e 585c6a 767a88 989ca6 b8bcc2', keep=~hairof(o), spread=(3, 99.7)); return beard(o, 25, 48, 14, 11.5, 53, '4c505e 6a6e7c 8a8e9a a8acb4 c8cacc', (20, 50, 8, 3))
def only(o, x0=0, y0=0, x1=999, y1=999):
    Y, X = np.mgrid[:o.shape[0], :o.shape[1]]; o[(X < x0) | (X >= x1) | (Y < y0) | (Y >= y1)] = 0; return o
BLUE = (200, 320)

def more(C, P, A):
    """The ones from the big poses, and those he hasn't drawn, made from his nearest."""
    k = trim(tidy(only(P['74'].copy(), x1=78))); dots(k, ('4a3a40', 43, 27, 7, 1), ('f2e6e0', 44, 29, 3, 3), ('26324e', 47, 28, 2, 4), ('8a6a62', 44, 32, 4, 1)); A['king'] = One(k, [(43, 28, 6, 5)], (46, 41, 4, 3), 47, dx=-3)
    q = dots(P['75'].copy(), ('b8564e', 86, 51, 4, 1), ('d88a78', 87, 52, 2, 1)); A['queen'] = One(q, [(79, 38, 8, 7)], (86, 50, 4, 3), 58, dx=-6)
    def mutter(o, i): return dots(o, ('5a1c20', 85, 47, 8, 3 - i), ('8a3a34', 86, 50 - i, 6, 1))
    n = P['67']; A['nobleman'] = One(n, [(79, 21, 8, 7)], None, 40, talk=mutter)
    p = P['70'].copy()
    def chat(o, i): return dots(o, ('4a1c14', 80, 49, 10, 4), ('b4483c', 82, 52, 6, 2), ('fff0e0', 82, 50, 7, 1)) if not i else dots(o, ('5a2a1a', 81, 50, 8, 2))
    p = only(p, y1=90); A['pip'] = One(p, [(75, 32, 9, 10)], None, 62, talk=chat, dx=2)
    g = dots(P['73'].copy(), ('b05a48', 84, 57, 4, 1)); A['gardener'] = One(g, [(78, 38, 7, 10)], (83, 56, 5, 3), 64, dx=2)
    w = P['76'].copy()
    def jaw(o, i):
        if i: return o
        c = o[37:48, 74:87].copy(); u = o[38:40, 74:80].copy(); o[37:50, 76:87] = 0; m = c[..., 3] > 0; o[39:50, 74:87][m] = c[m]; dots(o, ('4a3440', 76, 38, 6, 2)); return o
    def wink(o): return dots(o, ('b4b0a0', 77, 20, 4, 4), ('3c3850', 77, 23, 4, 1))
    A['old-lord'] = One(w, [], None, 30, talk=jaw, blink=wink, dx=-2)
    s = P['69'].copy(); a = s[..., :3].astype(int); s[(np.abs(a - [62, 66, 71]).max(-1) < 7) & (np.arange(s.shape[1])[None] > 36) & (np.arange(len(s))[:, None] > 26)] = 0; s = tidy(s); hol = nd.binary_fill_holes(s[..., 3] > 0) & (s[..., 3] == 0); hol[36:] = False; lay(s, hol, np.array(hexc('5c646e')[:3])); s[(lab(s[..., :3])[..., 0] < 20) & (s[..., 3] > 0)] = hexc('140f1c')
    dots(s, ('e8fbf6', 38, 31, 3, 3), ('e8fbf6', 31, 32, 2, 3)); A['guard'] = One(s, [], None, 38, talk=lambda o, i: dots(o, ('140f1c', 31, 31, 11, 5), ('e8fbf6', 38, 32 - i, 3, 2), ('e8fbf6', 31, 33 - i, 2, 2)), blink=lambda o: dots(o, ('140f1c', 31, 31, 11, 5), ('8ab4b8', 38, 33, 3, 1), ('8ab4b8', 31, 34, 2, 1)))
    # a fisher: the watchman's hat and coat in yellow, and somebody in them
    f = P['68'].copy(); dark = (lab(f[..., :3])[..., 0] < 20) & (f[..., 3] > 0); Y, X = np.mgrid[:f.shape[0], :f.shape[1]]; f = recol(f, '2e2010 5a3c12 8e6418 c08a20 e4b434 f6d860 fdf0a0', BLUE, (1.2, 40), box=(0, 0, 72, 95)); f = recol(f, '2e2010 5a3c12 8e6418 c08a20 e4b434 f6d860', (180, 330), (1.2, 40), box=(60, 30, 24, 60))
    face = dark & (X > 36) & (X < 68) & (Y > 37) & (Y < 66) & (Y > 64 - X * .5 - 2 + 6 * 0); l, c = nd.label(face); z = nd.sum(face, l, range(1, c + 1)); face = l == 1 + z.argmax(); u = nd.distance_transform_edt(face); v = np.clip(.95 - (Y - 40) / 60 - (u < 2) * .3 - (Y < 66 - X * .5 + 3) * .35, 0, 1); lay(f, face, tone(face.shape, v, '7a4030 b0684a d89468 f0b888 fbd0a4'))
    f = recol(f, 'c08a20 e4b434 f6d860 fdf0a0', (0, 360), (0, 5), (38, 90), (40, 8, 42, 45), spread=(0, 100)); f[(X >= 61) & (Y > 35 - (X - 61) * .45)] = 0; f[(X > 80)] = 0; f[(X > 70) & (Y < 21)] = 0; f[(X > 75) & (Y < 23)] = 0; f = recol(f, 'e4b434 f6d860 fdf0a0', (0, 360), (0, 7), (45, 90), (44, 8, 40, 26), spread=(0, 100))
    f = recol(f, '2e2010 5a3c12 8e6418 c08a20 e4b434', (180, 340), (.6, 40), (0, 60), (0, 0, 84, 95)); f = tidy(f)
    dots(f, ('f8d4a8', 44, 38, 10, 5), ('d89468', 55, 36, 5, 4), ('fff4e4', 46, 41, 4, 3), ('26304a', 48, 41, 2, 3), ('5a3020', 45, 40, 5, 1), ('fff4e4', 55, 40, 3, 3), ('26304a', 56, 40, 2, 3), ('5a3020', 54, 39, 5, 1), ('fbd8b0', 51, 43, 4, 4), ('e8a47c', 52, 46, 4, 2), ('b0684a', 53, 48, 3, 1), ('d8dadc', 43, 37, 6, 2), ('d8dadc', 54, 36, 4, 2))
    f = beard(f, 49, 51, 13, 13, 52, '6a6e7c 989ca6 bcc0c4 dcdcd8 f0eee6', (47, 52, 7, 2)); dots(f, ('a04c40', 47, 52, 7, 1)); A['fisher'] = One(trim(tidy(f))[:], [(45, 32, 5, 4), (54, 31, 5, 4)], (47, 44, 7, 3), 52, dx=-2, lip=dict(clear=(47, 44, 7, 2)))
    h = n.copy(); L = lab(h[..., :3]); Y, X = np.mgrid[:h.shape[0], :h.shape[1]]; ruff = (Y > 38) & (np.hypot(L[..., 1], L[..., 2]) < 7) & (L[..., 0] > 40) & ((X < 46) | (Y > 58)) & ~((X > 34) & (X < 46) & (Y < 46)); h = recol(h, '141a2c 1e2a44 2c3e5e 42587c 60789a', keep=~ruff); h = recol(h, '121626 1a2238 26324e 34486a', (290, 360), box=(0, 70, 110, 20))
    h = np.vstack([np.zeros((3, h.shape[1], 4), np.uint8), h]); disc(h, 68, 10, 25, 12, '1a2238 26324e 34486a 4a6490', '10141f', only=lambda X, Y: Y < 13 + (68 - X) * .12); poly(h, [(44, 14), (92, 8), (94, 13), (45, 20)], '10141f 1a2238 c89a30 e8c050 1a2238', lambda u, v: .99 * v, line='10141f'); poly(h, [(86, 13), (94, 11), (104, 15), (102, 17), (90, 17)], '0c0f18 1c2230 3a4660', lambda u, v: 1 - v, line='0c0f18'); disc(h, 84, 7, 4, 4, '8a5a18 c89a30 f0d060 fdf0a0', '4a2c10')
    A['harbourmaster'] = One(trim(h)[:89], [(79, 22, 8, 7)], None, 41, talk=lambda o, i: mutter(np.roll(o, 0), i) if 0 else dots(o, ('5a1c20', 85, 48, 8, 3 - i), ('8a3a34', 86, 51 - i, 6, 1)))
    w = k.copy(); w[:18] = 0; w[:, :][(np.mgrid[:w.shape[0], :w.shape[1]][1] > 40) & False] = 0; w = recol(w, '2a1c16 46301f 644a2e 84663e a4844e', (220, 320), (3, 40)); w = recol(w, '3a4030 545c40 717a52 919a68 b0b684', (-30, 70), (0, 6.5), (45, 100), (0, 44, 62, 50)); w = recol(w, '3c3428 5a5040 7a6e58 9a8c70', (50, 100), (6, 40), box=(26, 48, 40, 50))
    disc(w, 34, 17, 17, 9, '2e3a4a 40526a 587088 7890a4', '18202c', only=lambda X, Y: Y < 19 + (X - 34) * .06); poly(w, [(42, 15), (56, 18), (60, 21), (44, 21)], '18202c 2e3a4a 40526a', lambda u, v: 1 - v, line='121a24'); dots(w, ('26324e', 47, 28, 2, 4), ('f2e6e0', 44, 29, 3, 3)); A['sweeper'] = One(trim(w), [(43, 21, 6, 5)], (46, 34, 4, 3), 40, dx=-3)
    m = q.copy(); m = recol(m, '16302e 1f4a46 2c6a62 40897c 64a894', (-20, 40), (6, 40), (0, 60), (50, 58, 60, 40)); m = recol(m, 'a08a64 c8b48a e8d8b4 fbf0d4', (50, 100), (6, 40), box=(60, 56, 50, 40)); m[:26][(np.hypot(*np.moveaxis(lab(m[:26, :, :3])[..., 1:], -1, 0)) > 4) | (lab(m[:26, :, :3])[..., 0] < 45)] = 0
    Y, X = np.mgrid[:m.shape[0], :m.shape[1]]; sc = (((X - 66) / 28) ** 2 + ((Y - 31) / 20) ** 2 < 1) & (Y < 33 - (X - 66) * .32) & (X > 36) | ((((X - 44) / 9) ** 2 + ((Y - 44) / 10) ** 2 < 1) & (Y > 30)); r = np.hypot((X - 58) / 34, (Y - 20) / 26); lay(m, sc, tone(sc.shape, .95 - r * .75 + .1 * np.sin(X * .55 - Y * .8), '5a2430 7e3440 a84c50 cc6e64 e89a80')); e = sc & ~nd.binary_erosion(sc); lay(m, e, np.array(hexc('3a1420')[:3]))
    for y, x in ((18, 60), (22, 72), (26, 54), (31, 46), (20, 48), (16, 72), (28, 64), (44, 42), (24, 82)):
        if sc[y, x]: dots(m, ('fbe0b4', x, y, 2, 2))
    A['net-mender'] = One(trim(tidy(m)), [(62, 26, 8, 7)], (69, 38, 4, 3), 46, dx=-2)
    b = C['18'][0].copy(); L = lab(b[..., :3]); Y, X = np.mgrid[:b.shape[0], :b.shape[1]]; hh = hue(L); sk = skinny(b, 78) | nd.binary_dilation(skinny(b, 84) & (Y > 38) & (X > 30)); hair = (np.hypot(L[..., 1], L[..., 2]) > 3.5) & (hh > 34) & (hh < 80) & (Y < 72) & (L[..., 0] < np.where(Y < 43, 81, 74)) & ~((X > 34) & (X < 58) & (Y > 42)) & ~((X > 20) & (X < 29) & (Y > 45) & (Y < 59)) & ~((X > 34) & (Y > 64) & (X < 58)); hair |= (X > 53) & (Y > 11) & (Y < 40) & (hh > 34) & (hh < 80) & (np.hypot(L[..., 1], L[..., 2]) > 6) & (L[..., 0] < 84); hair |= (Y < 72) & (L[..., 0] < 42) & (hh > 34) & (hh < 100) & ~((X > 33) & (X < 58) & (Y > 42)); hair[(X >= 58) & (Y > 53) & (Y < 72)] = True; hair[(X > 57) & (X < 61) & (Y < 62)] &= L[(X > 57) & (X < 61) & (Y < 62)][:, 0] < 45
    def hairs(to, ribbon, dress=None):
        o = recol(b, to, keep=~(hair & (b[..., 3] > 0))); o = recol(o, ribbon, (0, 34), (7, 40), box=(0, 18, 27, 45))
        if dress: o = recol(o, dress, box=(0, 71, 34, 20), li=(0, 100), keep=(X > 31)); o = recol(o, dress, box=(52, 71, 30, 20))
        return o
    A['maid'] = One(calm(hairs('181420 2a2434 3e384c 5a5468 7c788c', '1c2a4a 2c4470 4468a0 6c94c4', '141a2e 202a46 304060 465a80'), (0, 0, 74, 42)), [(35, 43, 9, 9), (53, 43, 8, 8)], (45, 59, 6, 4), 70)
    bee = hairs('3a2410 6a4418 a87428 d8a444 f4d078', '6a4a14 a87820 d8a838 f4d060'); st = P['71'].copy(); LL = lab(st[..., :3]); hs = hue(LL); Yh, Xh = np.mgrid[:st.shape[0], :st.shape[1]]; hat = (st[..., 3] > 0) & (Yh > 7) & (Xh < 97) & (((hs > 50) & (hs < 160) & (np.hypot(LL[..., 1], LL[..., 2]) > 4)) | (LL[..., 0] < 45)) & (Yh < 62 - Xh * .19) & (Yh > (Xh - 64) * .28 + 21 - (Xh < 66) * 30) & ~((Xh > 92) & (Yh > 44)); l, c = nd.label(nd.binary_opening(hat)); z = nd.sum(hat, l, range(1, c + 1)); hat = l == 1 + z.argmax(); hat = nd.binary_fill_holes(nd.binary_opening(hat & ~((np.hypot(LL[..., 1], LL[..., 2]) < 6.8) & (LL[..., 0] > 60)), iterations=1)); hat &= ~((Yh > 37) & (Xh > 57) & (Xh < 74) & (LL[..., 0] > 62)); hatp = st.copy(); hatp[~hat] = 0; hatp = trim(hatp); o = np.zeros((104, 112, 4), np.uint8); o[104 - bee.shape[0]:, 20:20 + bee.shape[1]] = bee; o[:46, :40] = 0; o[:34] = 0; o[:50] *= (np.arange(50) > 30)[:, None, None].astype(np.uint8) if 0 else np.uint8(1); m_ = hatp[..., 3] > 0; oy, ox = 4, 8; o[oy:oy + m_.shape[0], ox:ox + m_.shape[1]][m_] = hatp[m_]; o[:oy + 10] = np.where(o[:oy + 10] > 300, 0, o[:oy + 10]); o = trim(o); o = o[:, :]; dy = 88 - o.shape[0]; A['beekeeper'] = One(calm(o[:90], (25, 30, 65, 26)), [(48, 55, 9, 9), (66, 55, 8, 8)], (58, 71, 6, 4), 82, dx=2)
    y = C['07'][0]; LL = lab(y[..., :3]); hs = hue(LL); Yh, Xh = np.mgrid[:y.shape[0], :y.shape[1]]; blond = (((hs > 74) & (hs < 104)) | ((np.hypot(LL[..., 1], LL[..., 2]) > 12) & (hs > 45))) & (Yh < 56) & ~((((Xh - 34) / 14) ** 2 + ((Yh - 41) / 15) ** 2 < 1) & (Yh > 28)) | ((LL[..., 0] < 58) & (Yh < 56) & (hs > 40) & ~((Xh > 19) & (Xh < 48) & (Yh > 30))); blond = nd.binary_closing(blond & (y[..., 3] > 0)) & (y[..., 3] > 0); bt = recol(y, '1a2430 26384a 365468 4c7488 74a0ac', keep=~(blond & (y[..., 3] > 0))); bt = recol(bt, '7a3410 b05418 e08028 f8b04c', (0, 40), (9, 40), (0, 60), (14, 60, 40, 30)); bt = recol(bt, '1c3a3c 2a5654 3e7670 5c9888', (20, 90), (1, 12), (0, 60), (0, 58, 80, 32)); A['bait-seller'] = One(bt, [(20, 33, 11, 4), (37, 33, 9, 4)], (30, 47, 8, 4), 58)
    c_ = C['12'][0].copy(); LL = lab(c_[..., :3]); Yh, Xh = np.mgrid[:c_.shape[0], :c_.shape[1]]; hr = (c_[..., 3] > 0) & (Yh < 52) & (LL[..., 0] < 46) & ~((Xh > 27) & (Xh < 54) & (Yh > 32)); ca = recol(c_, '3a2414 5e3e20 8a6230 b48a48 d8b06c', keep=~hr); ca = recol(ca, '2a3c5a 3e5a80 5a7ca4 84a4c4 b4cce0', (10, 100), (0, 8.2), (38, 100), (0, 52, 80, 34)); ca = beard(ca, 38, 47, 17, 13, 51, '6a3e1c 8c5a28 ae7a38 c89a54', (32, 48, 12, 4), waves=1.7); poly(ca, [(14, 27), (31, 21), (32, 23), (15, 30)], '8a5a10 e0b030 f8d860', lambda u, v: 1 - v, line=None); dots(ca, ('f0d0a8', 31, 21, 2, 2), ('2a2028', 33, 20, 2, 2), ('d06a5a', 13, 28, 2, 2)); A['carpenter'] = One(ca, [(30, 36, 9, 5), (47, 36, 5, 5)], (37, 49, 8, 3), 58, lip=dict(clear=(36, 48, 9, 4)))
    v_ = C['12'][2].copy(); hr = hairof(v_); sk = skinny(v_, 36) & (Yk(v_) > 20) & (Yk(v_) < 62) & ~hr; sm = recol(v_, '7a5a40 a88458 d0b080 ecd6a8 fdf2d0', keep=~hr, spread=(2, 98)); sm = recol(sm, '4a2418 74402a 9a5c3a ba7c50 d29a6a', keep=~sk); sm = recol(sm, '4a1c1c 7c2c26 b04a30 d8743c', BLUE, (5, 40), box=(0, 50, 80, 40)); sm = recol(sm, '4a3420 7a5630 aa7e48 d0a868 ecd090', None, (0, 6), (16, 100), (0, 52, 80, 40)); poly(sm, [(8, 25), (28, 17), (52, 26), (51, 30), (28, 22), (10, 30)], '7c2c26 b04a30 d8743c', lambda u, v: 1 - v, line='4a1c1c'); disc(sm, 25, 19, 4, 5, '1c5a5a 2c8a84 5cc4b0 c0f4e0', '6a3c10'); sm = beard(sm, 24, 54, 6, 6, 54, '1c1418 2e2228 443238 5a4448', (20, 50, 8, 3)); A['sand-merchant'] = One(sm, [(12, 34, 6, 7), (28, 34, 8, 7)], (20, 50, 7, 3), 60, True)
    ow = owl(); A['owl'] = One(ow, [], None, 0, talk=lambda o, i: dots(o, ('9a5a18', 46, 43, 8, 1), ('4a1420', 47, 45, 6, 5 - i * 2), ('d08a28', 49, 50 - i * 2, 2, 2)), blink=lidded)
    f_ = P['71'].copy(); f_[:20, :32] = 0; A['farmer'] = One(f_, [], None, 0, talk=lambda o, i: dots(o, ('5a2820', 74, 66 + i, 7, 3 - i)) if 0 else np.where(np.arange(o.shape[0])[:, None, None] > 200, 0, o), blink=lambda o: o, dx=4)
    br = P['72'].copy(); A['barrel'] = One(br, [], None, 0, talk=lambda o, i: dots(o, ('2a1210', 78, 74, 11, 5 - i * 2), ('c8544a', 81, 77 - i * 2, 6, 2)), blink=lambda o: dots(o, ('c8803c', 67, 57, 11, 13), ('c8803c', 86, 55, 8, 13), ('2a1210', 68, 65, 9, 2), ('2a1210', 87, 63, 6, 2)))
    return A
def Yk(o): return np.mgrid[:o.shape[0], :o.shape[1]][0]
def owl():
    """No owl in his pictures, so a new one with his creatures' depth: clumps of feathers in rows, each lit at its shoulder and dark under its tip."""
    from borrow import blob, area, strand, LCH
    BR = '2a1a14 43291c 5e3c28 7c5438 9c7048 bc9264 d8b888'; CR = '6e4c34 97714c c09c70 dcc098 f0dcb8 fcf0d8'; o = np.zeros((90, 100, 4), np.uint8); Y, X = np.mgrid[:90, :100]; hx = lambda c: np.array(hexc(c)[:3])
    def el(cx, cy, rx, ry): return ((X - cx) / rx) ** 2 + ((Y - cy) / ry) ** 2 <= 1
    def rows(m, ramp, sx=6, sy=5, lo=.2, hi=.75, seed=1, lean=0):
        """Feathers in overlapping rows, from the bottom up."""
        r = ramp.split(); n = len(r); ys = range(int(np.where(m.any(1))[0].max()) + sy, int(np.where(m.any(1))[0].min()) - sy, -sy); R = np.random.RandomState(seed)
        for j, y in enumerate(ys):
            for x in range(-3 + (j % 2) * (sx // 2), 104, sx):
                x_ = x + int(round(lean * (y - 40))); f = m & (((X - x_) / (sx * .62)) ** 2 + ((Y - y) / (sy * 1.25)) ** 2 <= 1) & (Y >= y - sy)
                if not f.any(): continue
                b = lo + (hi - lo) * np.clip(.62 - (x_ - 50) / 90 - (y - 45) / 130, 0, 1) + R.uniform(-.05, .05); v = b + .16 * (y - Y) / sy - .10 * (X - x_) / sx; k = np.clip((v * n).astype(int), 0, n - 1); edge = f & ~(((X - x_) / (sx * .62)) ** 2 + ((Y - y + 1) / (sy * 1.25)) ** 2 <= 1); k[edge] = np.maximum(k[edge] - 2, 0); k[f & (X == x_) & (Y < y + sy // 2)] = np.minimum(k[f & (X == x_) & (Y < y + sy // 2)] + 1, n - 1)
                pal = np.array([hx(c) for c in r]); o[..., :3][f] = pal[k][f]; o[..., 3][f] = 255
    body = el(50, 82, 34, 36) & (Y > 44); rows(body, BR, 7, 6, seed=2); belly = el(50, 88, 19, 30) & (Y > 58); rows(belly, CR, 6, 5, .35, .95, seed=3)
    for j in range(5):
        for i in range(-3, 4):
            x, y = 50 + i * 6 + (j % 2) * 3, 66 + j * 5
            if el(50, 88, 17, 26)[min(89, y), min(99, x)]: dots(o, ('7c5438', x - 1, y, 3, 1), ('5e3c28', x, y + 1, 1, 1))
    for sx in (-1, 1): w = el(50 + sx * 30, 84, 11, 34) & (Y > 54); rows(w, BR, 5, 8, .22, .86, seed=5 + sx, lean=-.05 * sx); q = w & ~nd.binary_erosion(w) & ((X - 50) * sx < 30) & (Y > 58); o[..., :3][q] = hx('2a1a14')
    head = el(50, 35, 31, 26); ears = area([(24, 24), (19, 5), (27, 9), (41, 14)], False) | area([(76, 24), (81, 5), (73, 9), (59, 14)], False); blob(o, ears, BR, .5); [strand(o, q, (.8, 1.6, .8), BR, .75, amp=0) for q in ([(21, 9), (27, 14), (33, 19)], [(79, 9), (73, 14), (67, 19)])]; rows(head, BR, 6, 5, .2, .8, seed=7)
    for sx in (-1, 1):                                                       # the two pale dishes round the eyes, their feathers running out like rays
        cx, cy = 50 + sx * 13, 40; d = np.hypot((X - cx) / 15.5, (Y - cy) / 15.5); f = (d <= 1) & ((X - 50) * sx >= 0); an = np.arctan2(Y - cy, X - cx); r = CR.split(); v = .86 - .34 * d ** 2 - (X - 50) / 130 - .10 * (np.sin(an * 15) > .35); k = np.clip((v * 6).astype(int), 0, 5); k[d > .93] = 0; k[(d > .84) & (d <= .93)] = np.minimum(k[(d > .84) & (d <= .93)], 2); o[..., :3][f] = np.array([hx(c) for c in r])[k][f]
        e = np.hypot((X - cx + sx) / 7.6, (Y - 46) / 7.2); o[..., :3][e <= 1] = hx('1c100e'); i = e <= .82; v = .5 + (Y - 46) / 16 - (X - cx) / 40; ir = ['8c4c10', 'c47c18', 'ecb030', 'fcd860']; o[..., :3][i] = np.array([hx(c) for c in ir])[np.clip((v * 4).astype(int), 0, 3)][i]; pu = np.hypot(X - cx + sx, (Y - 45.5)) <= 3.4; o[..., :3][pu] = hx('0e0a10'); x = cx - sx
        dots(o, ('ffffff', x - 2, 44, 2, 2), ('c8a878', x + 2, 48, 1, 1)); lid = (e <= 1.02) & (Y < 42.4 - sx * (X - 50 - sx * 12) * .14); o[..., :3][lid] = hx('7c5438'); o[..., :3][lid & ~nd.binary_erosion(lid, np.ones((3, 1)))] = hx('1c100e')
        strand(o, [(50 + sx * 2, 40), (50 + sx * 10, 33), (50 + sx * 21, 27), (50 + sx * 29, 21)], (1.6, 2.2, 1.8, .7), '7c5438 bc9264 dcc098 f0dcb8', .56, amp=0)
    k = area([(46, 44), (54, 44), (55, 50), (50, 60), (45, 50)], False); blob(o, k, '4a2410 8c5018 c88028 ecac48 fcd484', .62); dots(o, ('4a2410', 48, 48, 1, 1), ('4a2410', 52, 48, 1, 1))
    m = o[..., 3] > 0; e = m & ~nd.binary_erosion(np.pad(m, ((0, 1), (0, 0)), mode='edge'))[:90]; o[..., :3][e] = hx('1c100e'); return o
def lidded(o):
    Y, X = np.mgrid[:90, :100]
    for sx in (-1, 1):
        e = np.hypot((X - 50 - sx * 12) / 7.6, (Y - 46) / 7.2) <= 1
        for c, m in (('9c7048', e), ('bc9264', e & (Y < 44)), ('7c5438', e & (Y > 48)), ('1c100e', e & ((Y == 49) | (Y == 50) & (np.abs(X - 50 - sx * 12) < 5)))): o[..., :3][m] = hexc(c)[:3]
    return o
def calm(o, box, t=9):
    """Odd dots left over from a change of colour take the commonest colour round them."""
    x, y, w, h = box
    for _ in range(4):
        q = o.copy(); L = lab(q[..., :3])
        for j in range(max(1, y), min(o.shape[0] - 1, y + h)):
            for i in range(max(1, x), min(o.shape[1] - 1, x + w)):
                if not q[j, i, 3]: continue
                a = q[j - 1:j + 2, i - 1:i + 2].reshape(-1, 4); l = L[j - 1:j + 2, i - 1:i + 2].reshape(-1, 3); k = a[:, 3] > 0; e = np.sqrt(((l - l[4]) ** 2).sum(-1)); like = ((e < t) & k).sum() - 1
                if like <= 2 and k.sum() > 5 and (e[k] >= t).sum() >= 5 and L[j, i, 1] > 2: p = a[(e >= t) & k][:, :3]; u, n = np.unique(p, axis=0, return_counts=True); o[j, i, :3] = u[n.argmax()]
    return o

def slim(path, n=255):
    """The whole sheet out of n colours, picked where they show most: a third of the weight, and nobody can tell."""
    im = np.array(Image.open(path).convert('RGBA')); m = im[..., 3] > 0; u, inv, c = np.unique(im[m][:, :3], axis=0, return_inverse=True, return_counts=True); inv = inv.ravel(); L = lab(u); w = np.sqrt(c)
    rng = np.random.default_rng(2); cen = L[rng.choice(len(L), min(n, len(L)), replace=False, p=w / w.sum())]
    for _ in range(25):
        near = np.concatenate([((L[i:i + 4000, None] - cen[None]) ** 2).sum(-1).argmin(1) for i in range(0, len(L), 4000)]); d = ((L - cen[near]) ** 2).sum(-1) * w
        for k in range(len(cen)):
            q = near == k
            if q.any(): cen[k] = (L[q] * w[q, None]).sum(0) / w[q].sum()
            else: cen[k] = L[d.argmax()]; d[d.argmax()] = 0
    near = np.concatenate([((L[i:i + 4000, None] - cen[None]) ** 2).sum(-1).argmin(1) for i in range(0, len(L), 4000)]); pal = np.zeros((256, 3), np.uint8)
    for k in range(len(cen)):
        q = near == k
        if q.any(): pal[k + 1] = np.round((u[q] * w[q, None]).sum(0) / w[q].sum())
    ix = np.zeros(m.shape, np.uint8); ix[m] = near[inv] + 1; p = Image.fromarray(ix, 'P'); p.putpalette(pal.tobytes()); p.save(path, transparency=0, optimize=True); print(path.split('/')[-1], os.path.getsize(path) // 1024, 'KB, worst', round(float(np.sqrt(((L - cen[near]) ** 2).sum(-1)).max()), 1))

OLD = ['idle', 'talk', 'talk2', 'blink']; SETS = ['glad', 'laugh', 'sad', 'shock', 'cross', 'cry', 'dizzy', 'tired', 'hit']; SAYS = ['glad', 'sad', 'shock', 'tired', 'cross', 'cry']
def everybody():
    """{id: {mood: picture}}: his own close-ups (artist.py), the ones built on them (borrow.py), and the owl and the barrel."""
    from concurrent.futures import ProcessPoolExecutor
    import artist, borrow, faces; own = [k for k in borrow.ALLB if k not in faces.ALL]
    K = [k for k in artist.SPOT if k != 'dizzy']
    with ProcessPoolExecutor(4) as ex:
        D = dict(zip(K, ex.map(artist.frames, K))); D.update(zip(own, ex.map(borrow.one, own)))
        D.update(zip(faces.ALL, ex.map(faces.allof, faces.ALL)))      # the ones modelled first and painted after: they take the place of borrow.py's
    return mend(D) | {'barrel': barrelish()}
def mend(D):
    """Two old seams: the bard's sleeves changed colour near the bottom, and the hat seller's last rows had stray lines and a gap."""
    for o in D['osk'].values():
        for a, b in (('f5d8c0', 'fce8bc'), ('e0c4a8', 'fce8bc'), ('c89478', 'd8a470')):
            L = lab(o[..., :3]); m = (np.sqrt(((L - lab(np.array(hexc(a)[:3]))) ** 2).sum(-1)) < 7) & (o[..., 3] > 0); m[:81] = False; m[:, 26:60] = False; o[..., :3][m] = hexc(b)[:3]
    for o in D['hat-seller'].values(): o[87:90, 15:36] = o[86, 15:36]; o[89, 70:75] = o[88, 70:75]
    return D
def owlish():
    from palette import calm as onpal
    ow = onpal(on(owl(), W, H, None, H)); s_ = owl(); OX, OY = 50 - s_.shape[1] // 2, H - s_.shape[0]; say_ = lambda i: onpal(dots(ow.copy(), *[(c, x + OX, y + OY, w, h) for c, x, y, w, h in (('4a1420', 48, 56, 4, 5 - i * 2), ('2a0c10', 48, 56, 4, 1), ('c88028', 48, 61 - i * 2, 4, 1), ('8c5018', 49, 62 - i * 2, 2, 1))])); return dict(idle=ow, talk=say_(0), talk2=say_(1), blink=onpal(on(lidded(s_.copy()), W, H, None, H)))
def barrelish():
    """The friendly barrel out of picture 72, turned to look at you: his staves and hoops dot for dot, the face put in the middle."""
    b = figures('72')[0]; o = redot('72', b, size=4.35, k=26, solo=True); o = on(o, W, H, o.shape[1] // 2 - 2, H + o.shape[0] - 88); L = lab(o[..., :3])
    y0, y1 = 37, 66; bad = np.zeros((H, W), bool); bad[y0:y1, 4:34] = True; bad &= o[..., 3] > 0; src = o.copy()
    for y in range(y0, y1):
        r = np.where(src[y, :, 3] > 0)[0]
        for x in range(r[0] + 1, 38):
            q = src[y, max(0, min(W - 1, r[-1] - (x - r[0]))), :3]; o[y, x, :3] = q
    o[:, :8][o[:, :8, 3] > 0] = 0; r = np.where(o[83, :, 3] > 0)[0]                # his little feet are out of the picture: the staves run on instead
    for y in range(84, H): i = (y - 82) // 2; a_, b_ = r[0] + i, r[-1] - i; o[y] = 0; o[y, a_:b_ + 1] = o[83 - (y - 83) // 2, a_:b_ + 1]; o[y, a_:b_ + 1, :3] = np.round(o[y, a_:b_ + 1, :3] * (1 - .05 * (y - 83)))
    m = o[..., 3] > 0; e = m & ~nd.binary_erosion(np.pad(m, ((0, 1), (0, 0)), mode='edge'), border_value=0)[:-1]; o[..., :3][e] = hexc('2a140c')[:3]
    def face(o, eye='open', mouth='smile'):
        o = o.copy(); c = dict(K='1c0e0c', w='fff4e0', b='6a3414', o='4a1410', r='c05a44', t='f8e8d0', c='e08c50', d='8a4a1c')
        def st(x, y, rows, flip=False):
            for j, r in enumerate(rows):
                for i, q in enumerate(r[::-1] if flip else r):
                    if q != '.': o[y + j, x + i, :3] = hexc(c[q])[:3]
        E_ = dict(open=['.KKKK.', 'KKKKKK', 'KwwKKK', 'KwwKKK', 'KKKKKK', 'KKKKcK', '.KKKK.'], shut=['......', '......', '......', 'K....K', 'KK..KK', '.KKKK.', '......'], glad=['......', '..KK..', '.KKKK.', 'KK..KK', 'K....K', '......', '......'], shock=['.KKKK.', 'KwwwwK', 'KwKKwK', 'KwKKwK', 'KwwwwK', '.KKKK.', '......'])[eye]
        st(37, 42, E_); st(57, 42, E_); br = dict(sad=['...bbb', '.bbb..', 'bb....']).get(mouth, ['.bbbb.', 'bb..bb']); st(37, 38 if mouth != 'sad' else 37, br); st(57, 38 if mouth != 'sad' else 37, br, True); [st(x, 51, ['cccc', '.cc.']) for x in (34, 62)]
        st(44, 53, dict(smile=['K..........K', 'KK........KK', '.KKKKKKKKKK.', '...dddddd...'], a=['.KKKKKKKKKK.', 'KttttttttttK', 'KoooooooooK.'.replace('oK.', 'ooK'), '.KoorrrrooK.', '..KKKKKKKK..'], b=['............', '..KKKKKKKK..', '..KooooooK..', '...KKKKKK...'], sad=['............', '..KKKKKKKK..', '.KK......KK.', 'KK........KK'], oh=['....KKKK....', '...KooooK...', '...KooooK...', '...KorroK...', '....KKKK....'])[mouth]); return o
    return dict(idle=face(o), talk=face(o, 'open', 'a'), talk2=face(o, 'open', 'b'), blink=face(o, 'shut'), glad=face(o, 'glad'), sad=face(o, 'open', 'sad'), shock=face(o, 'shock', 'oh'))
def fewer(F, n=250):
    """A sheet holds 255 colours: the rarest go to the nearest of the rest."""
    c = np.concatenate([o[o[..., 3] > 0][:, :3] for o in F.values()]); u, k = np.unique(c, axis=0, return_counts=True)
    if len(u) <= n: return F
    keep = u[np.argsort(-k)[:n]]; LK = lab(keep); to = {tuple(a): keep[((lab(a) - LK) ** 2).sum(-1).argmin()] for a in u}; out = {}
    for m, o in F.items(): o = o.copy(); q = o[o[..., 3] > 0]; q[:, :3] = [to[tuple(v)] for v in q[:, :3]]; o[o[..., 3] > 0] = q; out[m] = o
    return out
def pictures(F):
    f = [F['idle'], nod(F['idle'], 65), F['talk'], F['talk2'], F['blink']]; a = dict(idle=[0, 2, 1.6], talk=[2, 2, 6], blink=[4, 1])
    for m in SETS:
        if m in F: a[m] = [len(f), 1, 1]; f.append(F[m])
    for m in SAYS:
        if m + '+a' in F: a['talk-' + m] = [len(f), 2, 6]; f += [F[m + '+a'], F[m + '+b']]
    if 'shock' in a: a['surprised'] = a['shock']
    return f, a
if __name__ == '__main__':
    import pickle, glob; D = everybody(); L = {}; total = 0
    for f in glob.glob(OUT + 'n-busts*.png'): os.remove(f)
    for k, F in D.items():
        F = D[k] = fewer(F); f, a = pictures(F); check(f[0][:88], k); w = np.where(f[0][..., 3].any(0))[0]
        if w[0] < 1 or w[-1] > W - 2: print('  touches the side', k, w[0], w[-1])
        q = Pack('n-busts-' + k); q.add('bust/' + k, f, 50, H, acts=a).write(620); L.update(json.load(open(OUT + f'n-busts-{k}.json'))); os.remove(OUT + f'n-busts-{k}.json'); n = OUT + f'n-busts-{k}.png'; im = np.array(Image.open(n).convert('RGBA')); m = im[..., 3] > 0; u, inv = np.unique(im[m][:, :3], axis=0, return_inverse=True)
        if len(u) > 255: print('  too many colours', k, len(u)); continue
        key = np.zeros(m.shape, np.uint8); key[m] = inv.ravel() + 1; q = Image.fromarray(key, 'P'); q.putpalette([0, 0, 0] + [int(v) for c in u for v in c]); q.save(n, transparency=0, optimize=True); total += os.path.getsize(n)
    json.dump(L, open(OUT + 'n-busts.json', 'w'), separators=(',', ':')); print(len(L), 'people', total // 1024, 'KB'); pickle.dump(D, open('/tmp/scenes_busts.pkl', 'wb'))

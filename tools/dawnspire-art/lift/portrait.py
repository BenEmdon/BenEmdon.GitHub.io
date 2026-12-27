"""Close-ups by hand: heads, hair in strands, cloth, and one set of eyes, brows and mouths for everybody. Canvas 100 by 90, eyes on row 46, chin on row 62."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lift import *
from palette import RAMPS, LIGHTS, calm, CALM, near
from PIL import ImageDraw
W, H = 100, 90
Y, X = np.mgrid[:H, :W]
BAY = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 + 1 / 32
BY = np.tile(BAY, (H // 4 + 1, W // 4 + 1))[:H, :W] - .5
K = 1
def fine(k, w=100, h=90):
    """The same drawing with k times the dots each way: X and Y stay in the small one's units, everything's drawn afresh on the finer dots."""
    global W, H, X, Y, BY, K
    K, W, H = k, int(round(w * k)), int(round(h * k)); Y, X = np.mgrid[:H, :W]; BY = np.tile(BAY, (H // 4 + 1, W // 4 + 1))[:H, :W] - .5
    if k != 1: X, Y = (X + .5) / k - .5, (Y + .5) / k - .5
R = {k: [np.array(hexc(c)[:3]) for c in v.split()] for k, v in {**RAMPS, **LIGHTS}.items()}
def ramp(s):
    """'wood' or 'wood:1:5' or codes with spaces."""
    if ' ' in s: return np.array([hexc(c)[:3] for c in s.split()])
    p = s.split(':'); r = R[p[0]]; return np.array(r[int(p[1]):int(p[2])] if len(p) > 1 else r)
def blank(): return np.zeros((H, W, 4), np.uint8)
def put(o, m, v, to, dith=0):
    r = ramp(to); i = np.clip(np.floor(np.clip(v + BY * dith / len(r), 0, .999) * len(r)), 0, len(r) - 1).astype(int); o[..., :3][m] = r[i[m]] if np.ndim(v) else r[int(i.flat[0])]; o[..., 3][m] = 255; return m
def curve(pts, n=14, closed=False):
    """A smooth line through the points."""
    p = [np.array(q, float) for q in pts]; p = [p[-1]] + p + [p[0], p[1]] if closed else [2 * p[0] - p[1]] + p + [2 * p[-1] - p[-2]]; out = []
    for a, b, c, d in zip(p, p[1:], p[2:], p[3:]):
        for t in np.linspace(0, 1, n, endpoint=False): out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    if not closed: out.append(p[-2])
    return np.array(out)
def area(pts, smooth=True):
    q = curve(pts, 10, True) if smooth else np.array(pts, float); i = Image.new('1', (W * 4, H * 4 + 160)); ImageDraw.Draw(i).polygon([((x * K + (K - 1) / 2) * 4 + 2, (y * K + (K - 1) / 2) * 4 + 2) for x, y in q], fill=1); a = np.array(i)[:H * 4].astype(float); return a.reshape(H, 4, W, 4).mean((1, 3)) >= .5
def rim(m): return m & ~nd.binary_erosion(m, border_value=1)
def blob(o, m, to, base=.5, puff=3.5, k=1.6, line=True, dith=0, extra=0, only=None):
    """A thing with body: lit from the upper left, darker away from it, with its own dark line round."""
    if not isinstance(m, np.ndarray): m = area(m)
    if only is not None: m = m & only
    if not m.any(): return m
    n_ = int(12 * K); big = np.pad(m.astype(float), n_, mode='edge'); g = nd.gaussian_filter(big, puff * K); gy, gx = np.gradient(g); s = (gx * .62 + gy * .78)[n_:-n_, n_:-n_] * K; v = base + s * k * puff * .9 + extra
    put(o, m, v, to, dith)
    if line: r = ramp(to); e = rim(m); o[..., :3][e] = r[0] if line is True else hexc(line)[:3]
    return m
def strand(o, pts, w, to, base=.5, band=None, amp=.35, k=.34, line=True, clip=None):
    """A lock of hair along a line, w thick at each point. band: (row, height) where the light falls across it."""
    seg = max(np.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(pts, pts[1:])); c = curve(pts, int(max(16, seg * 1.4) * K)); r = np.interp(np.linspace(0, 1, len(c)), np.linspace(0, 1, len(w)), w); d = np.sqrt((X[..., None] - c[:, 0]) ** 2 + (Y[..., None] - c[:, 1]) ** 2) - r; i = d.argmin(-1); m = np.take_along_axis(d, i[..., None], -1)[..., 0] <= 0
    if clip is not None: m &= clip
    q = r[i] + .01; dx, dy = (X - c[i, 0]) / q, (Y - c[i, 1]) / q; v = base + k * (-dx * .75 - dy * .45) - .12 * (dx ** 2 + dy ** 2)
    if band: v = v + amp * np.exp(-((Y - band[0] - .12 * (X - 50) * np.sign(50 - X) * -1) / band[1]) ** 2)
    put(o, m, v, to)
    if line: e = rim(m) & ((dx > .1) | (dy > .55)); o[..., :3][e] = ramp(to)[0 if line is True else line]
    return m
def stamp(o, x, y, rows, ink, flip=False, clip=None):
    for j, r in enumerate(rows):
        r = r[::-1] if flip else r
        for i, c in enumerate(r):
            if c in ink and ink[c] is not None and 0 <= y + j < H and 0 <= x + i < W and (clip is None or clip[y + j, x + i]): o[y + j, x + i] = hexc(ink[c])
    return o

# ---- a head
SKINS = dict(fair=('63402c', '8a4a38', 'dc9a74', 'f0c09c', 'fbe0c4', 'd8a0a0'), warm=('452b22', '8a4a38', 'b87050', 'dc9a74', 'f0c09c', 'cf7460'), dark=('2b1a18', '452b22', '63402c', '8a4a38', 'b87050', '8a4a38'), pale=('35323f', '656674', '84868f', 'a5a6a6', 'c7c5bb', 'a5a6a6'))
SHAPE = dict(lady=[(26, 12), (32, 16.5), (40, 17.4), (47, 17), (51, 15.6), (55, 12.4), (58, 9), (60, 6.2), (62, 3)], man=[(26, 12.5), (32, 17), (40, 17.6), (48, 17), (53, 15.2), (56, 13), (59, 9.8), (61, 7), (62, 5)],
    round_=[(26, 14), (32, 18), (40, 19.4), (48, 19.6), (53, 18), (57, 14.5), (60, 10), (62, 5)], broad=[(24, 14), (32, 18.4), (40, 19), (47, 19.4), (53, 19.4), (57, 17), (60, 13), (62, 8)], long_=[(26, 11), (32, 14.5), (40, 15.4), (47, 14.4), (51, 13), (55, 11.4), (59, 9), (62, 5)], kid=[(26, 14), (32, 18), (40, 19), (48, 19), (53, 17), (57, 13.4), (60, 9), (62, 4)])
def head(o, shape='lady', skin='fair', cx=50, neck=7, ears=True, turn=1, fringe=33):
    """The face with nothing on it, its neck and its ears. Returns the face's mask."""
    k = SKINS[skin]; s = SHAPE[shape]; ys, ws = zip(*s); hw = np.interp(Y, ys, ws); m = (Y >= 26) & (Y <= 62) & (np.abs(X - cx + (Y > 52) * -0) <= hw)
    n = (np.abs(X - cx + .5) <= neck + np.maximum(0, Y - 68) * .9) & (Y > 54) & (Y < 80); put(o, n, .5, k[3] + ' ' + k[3]); sh = n & ((Y < 67 + (cx - X) * .16) | (X > cx + neck - 3)); o[..., :3][sh] = hexc(k[2])[:3]; o[..., :3][rim(n)] = hexc(k[1])[:3]
    if ears:
        w = np.interp(45, ys, ws)
        for sx in (-1, 1):
            e = ((X - cx - sx * (w + .6)) / 3.6) ** 2 + ((Y - 47.5) / 5.4) ** 2 <= 1; o[..., 3][e] = 255; o[..., :3][e] = hexc(k[3])[:3]; i = ((X - cx - sx * (w + .8)) / 1.6) ** 2 + ((Y - 47.5) / 3) ** 2 <= 1; o[..., :3][i] = hexc(k[2])[:3]; o[..., :3][rim(e)] = hexc(k[1])[:3]
    o[..., 3][m] = 255; o[..., :3][m] = hexc(k[4])[:3]
    e = nd.distance_transform_edt(m) / K; side = m & (X > cx) & (e < 3.4) & (Y > 38); o[..., :3][side] = hexc(k[3])[:3]; low = m & (Y > 58) & (e < 2.6); o[..., :3][low] = hexc(k[3])[:3]
    top = m & (Y < fringe + 3); o[..., :3][top] = hexc(k[3])[:3]; o[..., :3][rim(m)] = hexc(k[1])[:3]; return m

# ---- eyes, brows, mouths. Drawn for the left eye in the picture, outer corner on the left; the right one is the same turned over
EYES = dict(
    lady=dict(open=['..KKKKKK.', '.KKKKKKKK', 'KKwIPPIwK', '.KwIPPIwK', '..wiPPiw.', '..wijjiw.', '...KKKK..'], wide=['..KKKKKK.', '.KKwwwwKK', 'KKwwwwwwK', '.KwIPPIwK', '.wwiPPiww', '..wijjiw.', '..wwwwww.', '...KKKK..'], half=['', '', '..KKKKKK.', 'KKKKKKKKK', '.KwiPPiw.', '..wijjiw.', '...KKKK..'], cross=['', '.KKKK....', 'KKKKKKKK.', '.KwIPPKKK', '..wiPPiw.', '..wijjiw.', '...KKKK..'],
        shut=['', '', '', '', 'K.......K', '.KK...KK.', 'K.KKKKK..'], arch=['', '..KKKKK..', '.KKKKKKK.', 'KK.....KK', 'K.......K', '']),
    man=dict(open=['', '.KKKKKKK.', 'KKwIPPIwK', '..wIPPIw.', '..wijjiw.', '...KKKK..'], wide=['.KKKKKKK.', 'KwwwwwwwK', 'KwwIPPIwK', '.wwiPPiw.', '..wwjjw..', '...KKK...'], half=['', '', '.KKKKKKK.', 'KKKKKKKKK', '..wiPPiw.', ''], cross=['', 'KKKK.....', '.KKKKKKK.', '..wIPPKKK', '..wiPPiw.', ''],
        shut=['', '', '', '', 'KKKKKKKKK', '..KKKKK..'], arch=['', '', '..KKKKK..', '.KKKKKKK.', 'KK.....KK', '']),
    old=dict(open=['..LLLLL..', '.KKKKKKK.', 'KwIPPIwwK', '..iPPi...', '..LLLL...', '.L.......'], wide=['.KKKKKKK.', 'KwwwwwwwK', 'KwwIPPIwK', '.wwiPPiw.', '..KKKKK..', ''], half=['', '..LLLLL..', '.KKKKKKK.', 'KKKPPKKKK', '..LLLL...', ''], cross=['', 'LLLL.....', '.KKKKKKK.', '..wIPPKKK', '..LLLLL..', ''],
        shut=['', '..LLLLL..', '', 'KKKKKKKKK', '..KKKKK..', '.L.LLL...'], arch=['', '', '..KKKKK..', '.KKKKKKK.', 'KK.....KK', '']),
    kid=dict(open=['..KKKK...', '.KKKKKK..', 'KKPPPPK..', 'KKPPPPK..', '.KPPPPK..', '.KiiiiK..', '..jjjj...'], wide=['..KKKK...', '.KwwwwK..', 'KwwPPwwK.', 'KwPPPPwK.', 'KwPPPPwK.', '.KwiiwK..', '..KKKK...'], half=['', '', '.KKKKKK..', 'KKKKKKKK.', '.KPPPPK..', '.KiiiiK..', '..jjjj...'], cross=['', '.KKK.....', '.KKKKK...', 'KKPPPKK..', '.KPPPPK..', '.KiiiiK..', '..jjjj...'],
        shut=['', '', '', '', 'K......K.', '.KKKKKK..', ''], arch=['', '', '..KKKK...', '.KKKKKK..', 'KK....KK.', '', '']))
for e in EYES.values():
    e['dizzy'] = ['KKKKKKK.', '.......K', '.KKKKK.K', '.K...K.K', '.K.KKK.K', '.K.....K', '..KKKKK.']; e['hit'] = ['', 'KK.......', '..KKK....', '.....KKK.', '..KKK....', 'KK.......']
BROWS = dict(rest=['..BBBBBB.', 'BBB......'], up=['..BBBBB..', 'BB.....B.'], cross=['BBB......', '..BBBBBBB'], sad=['.....BBBB', '..BBBB...', 'BB.......'])
THICK = dict(rest=['..BBBBBB.', 'BBBBBBBBB', 'BB.......'], up=['..BBBBBB.', 'BBBBBBBBB', 'B........'], cross=['BBBB.....', 'BBBBBBBB.', '...BBBBBB'], sad=['.....BBBB', '..BBBBBBB', 'BBBBB....'])
M = dict(rest=['MMMMMM', '.LLLL.'], small=['MMMM', '.LL.'], line=['MMMMMMM', '..LLL..'], smile=['M......M', '.MMMMMM.', '..LLLL..'], smirk=['......MM', 'MMMMMM..', '.LLL....'], sad=['..MMMM..', '.M....M.', '..LLLL..'], flat=['.MMMMMMM.', 'M.......M'],
    open=['.MMMMMM.', 'MttttttM', 'MooooooM', '.MrrrrM.', '..LLLL..'], half=['.MMMM.', 'MooooM', '.MLLM.'], laugh=['MMMMMMMMMM', 'MttttttttM', '.MooooooM.', '.MorrrroM.', '..MrrrrM..', '...LLLL...'], oh=['.MMM.', 'MoooM', 'MoooM', 'MoooM', '.MMM.'], wavy=['.MM...MM.', 'M..M.M..M', '....M....'], grit=['MMMMMMMM', 'MttMttMM', 'MMMMMMMM', '.LLLLLL.'], pout=['.MMMM.', 'M.LL.M'])
MOODS = dict(idle=('open', 'rest', None), talk=('open', 'rest', 'open'), talk2=('open', 'rest', 'half'), blink=('shut', 'rest', None), glad=('open', 'up', 'smile'), laugh=('arch', 'up', 'laugh'), sad=('half', 'sad', 'sad'), cry=('shut', 'sad', 'sad'), shock=('wide', 'up', 'oh'),
    dizzy=('dizzy', 'sad', 'wavy'), tired=('half', 'rest', 'flat'), hit=('hit', 'cross', 'grit'), cross=('cross', 'cross', 'flat'))
for m_, (e_, b_, _) in {k: v for k, v in MOODS.items() if k in ('glad', 'sad', 'shock', 'tired', 'cross', 'cry')}.items(): MOODS[m_ + '+a'] = (e_, b_, 'open'); MOODS[m_ + '+b'] = (e_, b_, 'half')
class Face:
    """Where somebody's features go. near, far: left column of each eye; y: the eyes' top row. eye: which set; iris: three shades, dark to light."""
    def __init__(s, eye='lady', iris='63402c a67a50 d4a24c', lash='2b1a18', brow='63402c', skin='fair', cx=50, near=37, far=54, y=43, browy=None, mouth=(50, 57), rest='rest', lip='8e2f32 cf7460', nose=None, cheek=True, thick=False, white='f6ecd0', mouths={}, eyes={}, after=None, clip=None, brows=True):
        s.__dict__.update({k: v for k, v in locals().items() if k != 's'}); s.browy = y - 4 if browy is None else browy
    def on(s, o, mood='idle'):
        o = o.copy(); k = SKINS[s.skin]; e, b, m = MOODS[mood]; e = s.eyes.get(e, e); m = s.mouths.get(m or 'rest', m) or s.rest; I = s.iris.split(); L = s.lip.split(); deep = '17131c' if s.eye != 'kid' else '241f2b'
        ink = dict(K=s.lash, w=s.white, I=I[0], i=I[1], j=I[2], P=deep, B=s.brow, L=k[2]); st = EYES[s.eye][e]
        if s.nose is None: stamp(o, s.cx + 1, 52, ['.a', 'aa'], dict(a=k[2]))
        else: stamp(o, s.nose[0], s.nose[1], s.nose[2], dict(a=k[2], b=k[1], c=k[4], d=k[3], e=k[5]))
        if s.cheek and mood[:5] not in ('tired', 'dizzy'):
            c = dict(a=k[5]); stamp(o, s.near + 1, s.y + 9, ['aaa', '.aaa'] if mood[:4] in ('glad', 'laug', 'cry', 'cry+') else ['aaa'], c); stamp(o, s.far + 4, s.y + 9, ['aaa', 'aa'] if mood[:4] in ('glad', 'laug', 'cry', 'cry+') else ['aaa'], c)
        w = len(max(st, key=len)); st = [r.ljust(w, '.') for r in st]
        for x, f in ((s.near, False), (s.far, True)):
            stamp(o, x, s.y, st, ink, f, s.clip); r = [q[::-1] if f else q for q in st]
            for j, q in enumerate(r):  # one light dot, always on the same side
                i = q.find('PP')
                if i >= 0 and e not in ('half',): i = q.find('P'); dots(o, ('fbf4e4' if s.eye != 'kid' else 'f6ecd0', x + i - (0 if s.eye == 'kid' else 1), s.y + j, 1 if s.eye != 'kid' else 2, 1 if s.eye != 'kid' else 2)); break
            if mood[:5] == 'tired': stamp(o, x + 1, s.y + 7, ['aaaaaa.'], dict(a=k[2]), f)
        if s.brows:
            br = (THICK if s.thick else BROWS)[b]; u = {'up': -2, 'sad': -1, 'cross': 1}.get(b, 0) + (1 if e == 'half' and b == 'rest' else 0)
            for x, f in ((s.near, False), (s.far, True)): stamp(o, x, s.browy + u, br, ink, f, s.clip)
        g = M[m]; w = max(len(q) for q in g); mx, my = s.mouth; big = {'open': -1, 'laugh': -1, 'oh': -1, 'grit': -1, 'smile': -1, 'smirk': -1}.get(m, 0); stamp(o, mx - w // 2, my + big, g, dict(M=L[0], L=L[1], t='f6ecd0', o='3c141c', r='b44a40'))
        if mood[:3] == 'cry':
            for x in (s.near + 2, s.far + 5): dots(o, ('cad6dc', x, s.y + 7, 2, 6), ('a0b0c0', x + 1, s.y + 8, 1, 6), ('cad6dc', x, s.y + 13, 2, 2))
        if mood == 'shock' and s.eye != 'kid': pass
        return s.after(o, mood) if s.after else o

# ---- the rest
def finish(o):
    """One dark line round the whole figure, in the colour of what it's round."""
    m = o[..., 3] > 0; e = rim(m) ; e[-1] = False; c = o[..., :3][e] * .42; L = c.sum(1) > 0
    if e.any(): u, i = np.unique(c.round().astype(int), axis=0, return_inverse=True); o[..., :3][e] = near(u)[i.ravel()]
    return o
def settle(o, passes=2, keep=None):
    """No dot on its own: one with nobody of its own colour round it takes the commonest colour next to it."""
    for _ in range(passes):
        k = (o[..., 0].astype(int) << 16 | o[..., 1].astype(int) << 8 | o[..., 2]) * (o[..., 3] > 0) - (o[..., 3] == 0) * 1; p = np.pad(k, 1, constant_values=-1); out = o.copy()
        for y, x in zip(*np.where(o[..., 3] > 0)):
            if keep is not None and keep[y, x]: continue
            n = p[y:y + 3, x:x + 3].ravel(); v = n[4]; n = np.delete(n, 4)
            if (n == v).sum() == 0:
                n = n[n >= 0]
                if len(n): u, c = np.unique(n, return_counts=True); g = int(u[c.argmax()]); out[y, x, :3] = (g >> 16, g >> 8 & 255, g & 255)
        o = out
    return o
def quiet(o, least=3, keep=None):
    """Specks of one or two dots go to whatever is round them; lines and shapes stay."""
    k = (o[..., 0].astype(int) << 16 | o[..., 1].astype(int) << 8 | o[..., 2]) * (o[..., 3] > 0) - (o[..., 3] == 0) * 1; out = o.copy(); pad = np.pad(k, 1, constant_values=-1)
    for v in np.unique(k[k >= 0]):
        l, n = nd.label(k == v, np.ones((3, 3)))
        if not n: continue
        z = nd.sum(k == v, l, range(1, n + 1))
        for i, s in enumerate(nd.find_objects(l)):
            if z[i] >= least: continue
            ys, xs = np.where(l[s] == i + 1); ys = ys + s[0].start; xs = xs + s[1].start
            if keep is not None and keep[ys, xs].any(): continue
            r = np.concatenate([pad[y:y + 3, x:x + 3].ravel() for y, x in zip(ys, xs)]); r = r[(r != v) & (r >= 0)]
            if len(r): u, c = np.unique(r, return_counts=True); g = int(u[c.argmax()]); out[ys, xs, :3] = (g >> 16, g >> 8 & 255, g & 255)
    return out
def torso(o, to, wide=39, top=70, neck=9, cx=50, base=.55, bot=98, folds=((-24, 5, 2), (-13, -3, 2), (12, 3, 2), (25, -5, 2)), **kw):
    """Shoulders that run off the bottom edge."""
    p = [(cx - neck, top - 5), (cx - neck - 7, top - 1), (cx - wide + 9, top + 2), (cx - wide + 2, top + 9), (cx - wide - 1, bot), (cx + wide + 1, bot), (cx + wide - 2, top + 9), (cx + wide - 9, top + 2), (cx + neck + 7, top - 1), (cx + neck, top - 5)]
    if bot > 98: p[4:6] = [(cx - wide - .6, top + 24), (cx - wide - 2, top + 50), (cx - wide - 3, bot), (cx + wide + 3, bot), (cx + wide + 2, top + 50), (cx + wide + .6, top + 24)]
    ex = np.zeros((H, W))
    for f, lean, w in folds: d = X - (cx + f + (Y - top - 8) * lean / 20); on_ = Y > top + 5 + abs(f) % 5; ex += on_ * np.where(np.abs(d) < 1, -.24, np.where((d <= -1) & (d > -1 - w), .12, 0))
    ex -= .10 * (X > cx + 14) + .1 * (X > cx + 28) + .22 * (X < cx - wide + 6); return blob(o, area(p), to, base, extra=ex, **kw)
def fur(o, pts, to, n=1.0, seed=1, base=.62):
    """A furry edge: tufts along the outline."""
    rng = np.random.default_rng(seed); c = curve(pts, 10, True); d = np.hypot(*np.diff(np.vstack([c, c[:1]]), axis=0).T); t = np.cumsum(d); q = c[np.searchsorted(t, np.arange(0, t[-1], 4.2 * n)) % len(c)]; m = area(pts)
    for x, y in q: r = 2.4 + rng.random(); m |= (X - x) ** 2 + (Y - y) ** 2 <= r * r
    ex = nd.gaussian_filter(rng.standard_normal((H, W)), (1.6 * K, .8 * K)) * .5 * K if K > 1 else .16 * np.sin(X * 1.1 + np.sin(Y * .9) * 1.7) * np.cos(Y * .8 + X * .25); return blob(o, m, to, base, extra=ex, k=1.3)

"""The three title pictures, drawn over the model: sky, clouds, hills, trees, grass and road by hand, the tower's stones and slates from where they are on it. `python dots.py a|b|c`"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
if len(sys.argv) > 1 and sys.argv[1] in 'abc': os.environ['VER'] = sys.argv[1]
os.environ.setdefault('OUT', '/home/claude/work/title')
import ground; sys.modules['ground'] = ground
sys.path.insert(1, os.path.join(HERE, '..', 'scene3d'))
import numpy as np
from scipy import ndimage as nd
from PIL import Image, ImageDraw
import todots as T
from todots import hx, hsh, BAY
from ground import *
OUT = os.environ['OUT']; Y_, X_ = np.mgrid[:H, :W]; BY = np.tile(BAY, (H // 4 + 1, W // 4 + 1))[:H, :W]
T.OF.update(star='gold', gate='bark', goldtip='gold')
# every thing's own ramp, dark to light, cool in the shade and warm in the light
C = dict(
    a=dict(stone='2c3252 4a5478 6d7a9c 98a3b8 c4c6c4 e8e0c8 fdf6dc', trim='39406a 5e6990 8b97b0 b8bebf dcd8c4 f4ead0 fff9e4', slate='141f4a 1f3678 2c55a8 4078cc 6ca2e0 a4cdee d8ecf4', bark='2a1c28 48303a 6c4638 94643c bc8c54 dcb67c f4dcb0', red='4a1430 7c1f34 b03434 d85440 f08458 f8b080 fbd4a4', gold='6a4420 9c6a28 cc9438 ecbc4c f8da74 fdeeb0 fffbe0',
        grass='163a3a 1f5444 32744a 55963e 86b446 b6cf58 dfe685', leaf='12303a 184a44 24684a 3f8848 6ca848 a0c654 d6e07c', road='5c5264 7e6e78 a48c84 c8ac90 e2caa0 f2e2be fcf4dc',
        sky='3f7ec4 5594d2 70abde 90c1e8 b2d6ee d0e6ee e8f0e6 f6f4dc', cloud='86a8d0 aac8e2 d2e4ee f4f6ee fffef6', hills='9fc4d8 86b3c4 6fa3a4 5b9484', pane='22305c 34508c 5c86bc 9cc4dc'),
    b=dict(stone='241c48 372d62 54437e 755890 9a6c92 cc8a88 f6b88a', trim='241c46 3a2c60 58427a 7c5688 a86e88 dc9484 fcc894', slate='10153a 1b2456 2a3a78 3f5294 6470a8 9c8cb4 e4ae9c', bark='140f26 241a38 3a2844 5a3a4c 845450 b87c58 e8b474', red='2a0f30 4c1838 7c2440 ac3c44 d86450 f49864 fcc88c', gold='5c3028 90502c c8803a f0b048 fcd468 ffee9c fffbdc',
        grass='1e2a4c 28405a 34585e 4a7460 728e5c a8a654 e2c05e', leaf='182048 1e3250 28485a 3a6060 587858 90904e d6b256', road='342c54 4c3e68 6c5478 926c80 ba8682 e0a888 fad09a',
        sky='2b2a66 453a7e 684a90 925c98 bd7096 de8a8c f2a984 fbc886 fee3a0', cloud='4c3f80 74508e a8648e e08c84 fdc894', hills='c08a9c 966f98 6c5688 473f70', pane='6a3a34 c87838 f8bc50 fff0b0'),
    c=dict(stone='303a5e 4e5c84 7484a6 a0acbe cacac4 ece2c8 fff8e0', trim='3c4670 626f98 909db4 bcc2c0 e0dac4 f6ecd0 fffae6', slate='13204e 1c3a80 2a5cb2 4080d2 6ea8e4 a8d2f0 dcf0f6', bark='2a1c28 48303a 6c4638 94643c bc8c54 dcb67c f4dcb0', red='4a1430 7c1f34 b03434 d85440 f08458 f8b080 fbd4a4', gold='6a4420 9c6a28 cc9438 ecbc4c f8da74 fdeeb0 fffbe0',
        grass='14403c 1c5e44 2f8048 58a040 8cbc48 bcd65c e4ea8c', leaf='10323a 165044 226e48 409048 70ae4a a6cc58 dae482', road='5c5264 7e6e78 a48c84 c8ac90 e2caa0 f2e2be fcf4dc',
        sky='2f6cba 3f80ca 5496d8 70ace2 92c4ea b8daee', cloud='7ea4d2 a8c8e4 d4e6f0 f6f8f0 fffef8', hills='8fbad4 74a8b8 5c9890 4c8c70', pane='22305c 34508c 5c86bc 9cc4dc'))[VER]
C = {k: hx(v) for k, v in C.items()}; C['iron'] = C['bark']
LX, LY = dict(a=(-.62, -.62), b=(.35, -.75), c=(-.66, -.58))[VER]      # where the light on round soft things comes from, on the page
def lobes(L, light=None, squash=1.):
    """A heap of round lumps seen from the front: which one is in front at each dot, and how much light it gets there (0 to 1)."""
    Z = np.full((H, W), -1e9); I = np.zeros((H, W), int); S = np.zeros((H, W)); lx, ly = light or (LX, LY); lz = .5; n = np.sqrt(lx * lx + ly * ly + lz * lz)
    for i, (cx, cy, r, z) in enumerate(L, 1):
        x0, x1, y0, y1 = max(0, int(cx - r - 1)), min(W, int(cx + r + 2)), max(0, int(cy - r - 1)), min(H, int(cy + r + 2))
        if x0 >= x1 or y0 >= y1: continue
        u, v = (X_[y0:y1, x0:x1] - cx) / r, (Y_[y0:y1, x0:x1] - cy) / (r * squash); q = 1 - u * u - v * v; k = q > 0; h = np.sqrt(np.maximum(q, 0)); zz = z + h * r; k &= zz > Z[y0:y1, x0:x1]
        Z[y0:y1, x0:x1][k] = zz[k]; I[y0:y1, x0:x1][k] = i; S[y0:y1, x0:x1][k] = ((u * lx + v * ly + h * lz) / n)[k]
    return I, S, Z
def steps(v, n, dith=.3):
    """A value from 0 to n as whole steps, the ordered dots only where two meet."""
    f = v - np.floor(v); return np.clip(np.floor(v) + (f > 1 - dith + BY * dith), 0, n - 1).astype(int)
def cloud(o, m, cx, cy, w, h, seed, tones=None, n=26, foot=None, sq=.92, belly=1.5):
    """A heaped cloud: big lumps low down, small ones on top, a flat foot. Lit from the sun's side, a shaded belly."""
    r = np.random.default_rng(seed); L = []; tones = C['cloud'] if tones is None else tones
    for i in range(n):
        t = i / n; a = r.uniform(-1, 1); top = (1 - abs(a) ** 1.7); y = top * r.uniform(.1, 1); q = (h * .34 + w * .05) * (1.05 - .62 * y) * r.uniform(.75, 1.15); L.append((cx + a * w * .5 * (1 - .35 * y), cy - y * h * .86, max(3, q), r.uniform(-6, 6) - y * 7))
    I, S, Z = lobes(L, squash=sq); foot = cy + h * .12 if foot is None else foot; k = (I > 0) & (Y_ <= foot + np.round(1.3 * np.sin(X_ / 9. + seed))) & m
    t = np.clip((Y_ - (cy - h * .25)) / (h * .55), 0, 1.4); v = 2.95 + S * 2.0 * (1 - .66 * np.minimum(t * 1.6, 1)) - t * belly; j = nd.median_filter(steps(v, len(tones), .001), 9 if h > 45 else 5 if h > 24 else 3); j = tidy(j, k, 5); o[k] = tones[j][k]; return k
def tidy(j, m, least=5):
    """Patches of a tone smaller than a few dots go to what's round them."""
    j = np.where(m, j, -1); out = j.copy()
    for t in np.unique(j[m]):
        l, n = nd.label(j == t); 
        if not n: continue
        s = nd.sum(j == t, l, np.arange(n + 1)); bad = (s[l] < least) & (l > 0)
        if bad.any():
            for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)): q = np.roll(out, (dy, dx), (0, 1)); g = bad & (q >= 0) & (q != t); out[g] = q[g]; bad &= ~g
    return np.where(m, out, 0)
def tree(o, dep, x, foot, d, y, hgt, seed, kind='round', ramp=None, dim=0.):
    """One tree at its place: a crown of lumps in clear tones with a dark underside, or a pine in tiers. d: dots to a metre."""
    r = np.random.default_rng(seed); ramp = C['leaf'] if ramp is None else ramp; h = hgt * d; see = dep >= y - .5
    if kind == 'pine':
        n = 3 if h < 22 else 4 if h < 40 else 5; w = h * .27; k = np.zeros((H, W), bool); tn = np.zeros((H, W))
        for i in range(n):
            t0 = foot - h + (h * .86) * i / n * .92; t1 = t0 + h * .86 / n * 1.55; ww = w * (.38 + .62 * (i + 1) / n); q = np.clip((Y_ - t0) / max(1, t1 - t0), 0, 1); edge = ww * q + np.where(q > .82, np.where((X_ // 2) % 2 == 0, .8, -.6), 0); g = (Y_ >= t0) & (Y_ < t1) & (np.abs(X_ - x) <= edge); k |= g; u = (X_ - x) / np.maximum(edge, 1); tn[g] = (3.1 - 1.7 * u * np.sign(-LX if LX else 1) - q * 1.5 + (q < .25) * .4)[g]
        tk = (np.abs(X_ - x) < max(1, h * .035)) & (Y_ >= foot - h * .12) & (Y_ <= foot); tr = tk & ~k & see; o[tr] = C['bark'][1]; dep[tr] = y; k &= see; j = tidy(steps(tn - dim, 7, .001), k, 3); o[k] = ramp[j][k]; rim = k & (nd.binary_erosion(k) == 0) & (X_ > x - 1); o[rim] = ramp[0 if dim < .6 else 1]; dep[k] = y; return
    w = h * (.50 if kind == 'round' else .95); cy = foot - h * (.54 if kind == 'round' else .34); L = []; n = 5 if h < 14 else 9 if h < 30 else 16 if h < 70 else 34
    for i in range(n): a = r.uniform(0, 6.28); q = r.uniform(.15, 1) ** .6; L.append((x + np.cos(a) * w * .62 * q, cy + np.sin(a) * h * .27 * q, max(2.2, w * (.52 if n < 9 else .40 if n < 16 else .33 if n < 30 else .25) * r.uniform(.8, 1.2)), r.uniform(-3, 3) + np.sin(a) * 4))
    I, S, Z = lobes(L, squash=.88); k = (I > 0) & see & ((Y_ <= foot) | (kind == 'round')); v = 2.55 + S * 2.6 - np.clip((Y_ - cy) / (h * .34), -.6, 1) * 1.25 - dim
    cr = (I != np.roll(I, -1, 0)) & (np.roll(I, -1, 0) > 0) & (I > 0) if h > 26 else np.zeros_like(k); v = v - cr * 1.1; j = tidy(steps(v, 7, .001), k, 4 if h > 26 else 3)
    tk = (np.abs(X_ - x - (Y_ - foot) * .03) < max(1, h * .045)) & (Y_ >= cy) & (Y_ <= foot) & see & ~k & (kind == 'round'); o[tk] = C['bark'][1]; lt = tk & (X_ < x); o[lt] = C['bark'][3]; dep[tk] = y
    o[k] = ramp[j][k]; sh = nd.binary_erosion(k, np.array([[0, 0, 0], [1, 1, 0], [0, 1, 0]])) if LX > 0 else nd.binary_erosion(k, np.array([[0, 0, 0], [0, 1, 1], [0, 1, 0]])); rim = k & ~sh; o[rim] = ramp[1 if dim > .6 else 0]; dep[k] = y
def air(o, m, y, haze, y0, y1, q):
    """Far things take the sky's colour, in clean steps."""
    a = np.clip((y - y0) / (y1 - y0), 0, 1); a = np.round(a * 4) / 4 * q; o[m] = np.round(o[m] * (1 - a[m][:, None]) + haze * a[m][:, None])
# ---------------------------------------------------------------- the castle, off the model
def castle_():
    """Its dots with nothing round it: colours, which are castle, and where its tip and foot are."""
    D = T.soften(T.load(f'-{VER}')); P = D['P']
    for k, a in P.items():
        if a['mat'] == 'gate' : a['mat'] = 'wood'
    T.patterns(D); T.edges(D); ids, L, y = D['id'], D['L'], D['y']; lid = D['P_land']; m = (ids > 0) & (ids != lid)
    sky = np.clip(L['sky'], 0, 1.2); sun = np.clip(L['sun'], 0, 1); lamp = np.clip(L['lamp'], 0, 9); q = LIT[VER]
    v = q['base'] + q['sky'] * sky ** .8 + q['sun'] * sun ** .8; nz = D['n'][..., 0]; v = v + q['side'] * nz * m
    c = D['cell']; lab = np.unique(c)[1:]; 
    if len(lab): md, lo, hi = nd.median(v, c, lab), nd.minimum(v, c, lab), nd.maximum(v, c, lab); i = np.searchsorted(lab, c).clip(0, len(lab) - 1); one = (c > 0) & ((hi - lo)[i] < 1.5); v[one] = md[i][one]
    add = D['add'] * q['grain'] - D['gap'] * q['gap'] + D['cap'] * .5; o = np.zeros((H, W, 3))
    for i, a in P.items():
        k = m & (ids == i)
        if not k.any(): continue
        mt = T.OF.get(a['mat'], 'stone'); r = C[mt]; w = v[k] + (add[k] if mt in ('stone', 'slate') else 0) + (.4 if mt == 'trim' else 0) + (q.get('slate', 0) if mt == 'slate' else 0); o[k] = r[np.clip(np.round(w), 0, 6).astype(int)]
        if a['mat'] == 'pane':
            top = np.roll(k, 1, 0) & k; o[k] = C['pane'][1]; o[k & ~top] = C['pane'][0]; o[k & np.roll(k, 1, 1) & ~np.roll(k, -1, 1)] = C['pane'][2]
            if VER == 'b': o[k] = C['pane'][2]; o[k & np.roll(k, -3, 0) & top] = C['pane'][3]
        if a['name'] in ('great lamp',): o[k] = C['gold'][5 if VER != 'b' else 6]
        if a['name'] == 'gate': o[k] = C['bark'][2]; o[k & ((X_ % 4) == 0)] = C['bark'][1]
    for i, a in P.items():
        if a['mat'] == 'pane' or a['name'] in ('great lamp', 'gate'): m2 = nd.binary_dilation(ids == i, np.ones((3, 3))) & m & (ids != i) & np.isin(ids, [k for k, b in P.items() if T.OF.get(b['mat']) in ('stone', 'trim')]) & (a['mat'] == 'pane'); o[m2] = C['trim'][np.clip(np.round(v[m2] + .9), 0, 6).astype(int)]
    e = m & D['out'] & ~D['lit']; o[e] = C['stone'][q['line']]; sl = np.isin(ids, [k for k, b in P.items() if T.OF.get(b['mat']) == 'slate']); o[e & sl] = C['slate'][q['line']]
    e = m & (D['fold'] | (D.get('under', np.zeros_like(m)) & True)); o[e & D['under']] = C['stone'][max(0, q['line'])]
    N_ = {a['name']: k for k, a in P.items()}; lr = np.argwhere((ids == N_['lamp room posts']) | (ids == N_['great lamp'])); y0, x0 = lr.min(0); y1, x1 = lr.max(0); cx = (x0 + x1) / 2; w = (x1 - x0) / 2 + .5; r = C['gold']; day = VER != 'b'
    q = np.zeros((H, W), bool); q[y0:y1 + 1, x0:x1 + 1] = 1; u = (X_ - cx) / w; dd = np.sqrt(((X_ - cx) / 1.) ** 2 + ((Y_ - (y0 + y1) / 2 - .5) / 1.) ** 2) / w; o[q] = r[3 if not day else 1]; o[q & (dd < (.95 if not day else 1.02))] = r[4 if not day else 2]; o[q & (dd < (.72 if not day else .78))] = r[5 if not day else 4]; o[q & (dd < (.5 if not day else .46))] = r[6]; m |= q
    for t in (-.94, -.42, .42, .94): c_ = int(round(cx + t * w)); a = max(1, int(round(w / 6.5))); s_ = slice(max(0, c_ - a // 2), c_ - a // 2 + a); o[y0:y1 + 1, s_] = C['trim'][(5, 4, 3, 2)[int(np.clip((t + 1) * 2, 0, 3))] if day else (2 if abs(t) < .5 else 1)]
    for t0, t1 in ((-.94, -.42), (-.42, .42), (.42, .94)):          # a round head to each opening
        e = q & (X_ > cx + t0 * w) & (X_ < cx + t1 * w) & (((X_ - cx - (t0 + t1) / 2 * w) / ((t1 - t0) / 2 * w + .3)) ** 2 + ((Y_ - y0 - 4) / 4.) ** 2 > 1) & (Y_ < y0 + 4); o[e] = C['trim'][3 if day else 1]
    o[y0, x0:x1 + 1] = C['trim'][2 if day else 1]
    for nm in ('front left', 'back right'):
        a = np.argwhere(ids == N_[nm + ' flag pole']); f = np.argwhere(ids == N_[nm + ' flag']); rf = [k for n_, k in N_.items() if n_.startswith(nm) and P[k]['mat'] == 'slate'][0]; top = np.argwhere(ids == rf)[0]; c_ = int(top[1]); fy = int(f[:, 0].min()) - 1; o[fy:top[0] + 1, c_] = C['bark'][2 if day else 1]; m[fy:top[0] + 1, c_] = 1; o[fy - 1, c_] = r[4]; m[fy - 1, c_] = 1; gp = int(f[:, 1].min()) - c_
        if gp > 1:
            for yy in range(int(f[:, 0].min()), int(f[:, 0].max()) + 1): z_ = f[f[:, 0] == yy]; o[yy, c_ + 1:z_[:, 1].min()] = o[yy, z_[:, 1].min()]; m[yy, c_ + 1:z_[:, 1].min()] = 1
    tip = np.argwhere(m)[0]; foot = int(np.median(spot(*at(0, 3.4), BASE)[1])); return o, m, tip, foot, D
LIT = dict(a=dict(base=1.3, sky=1.1, sun=2.7, side=-.9, grain=.8, gap=.8, line=1, slate=-.2), b=dict(base=.9, sky=1.1, sun=2.2, side=1.0, grain=.7, gap=.6, line=0, slate=-.1), c=dict(base=1.25, sky=1.1, sun=2.8, side=-1.0, grain=.8, gap=.9, line=1, slate=-.2))
def put_on(o, src, m, dx, dy):
    a = np.argwhere(m); y, x = a[:, 0] + dy, a[:, 1] + dx; k = (y >= 0) & (y < H) & (x >= 0) & (x < W); o[y[k], x[k]] = src[a[k, 0], a[k, 1]]; q = np.zeros((H, W), bool); q[y[k], x[k]] = 1; return q
# ---------------------------------------------------------------- ground, drawn in layers from far to near
from scipy.interpolate import PchipInterpolator as Pch
def crest(*pts): p = np.array(pts, float); return Pch(p[:, 0], p[:, 1], extrapolate=True)(np.arange(W))
def wob(seed, *w): r = np.random.default_rng(seed); return sum(a * np.sin(X_[0] / b * 6.28 + r.uniform(0, 6.28)) for a, b in w)
def ridge(o, c, ramp, v0, slope=2., fall=0., seed=1, bump=.35, size=26., lo=0, hi=6, lip=0, dith=.14, cx=None):
    """One fold of the land: what's under its crest line, lit by which way it leans, in clean patches that follow it."""
    m = Y_ >= np.round(c)[None]; g = nd.gaussian_filter1d(np.gradient(c), 5); d = Y_ - c[None]; g = g[None] if cx is None else g[(cx + (X_ - cx) * np.clip(1 - np.maximum(d, 0) / 210., .45, 1)).round().astype(int).clip(0, W - 1)]; r = np.random.default_rng(seed); n = nd.gaussian_filter(r.normal(0, 1, (H, W)), (size * .32, size)); n /= n.std() + 1e-9
    v = v0 - np.sign(LX) * -1 * slope * g * np.exp(-d / 90) * -1 - fall * d / 60. + bump * n; v = v + lip * (d < 2.); j = tidy(steps(v, len(ramp), dith).clip(lo, hi), m, 9); o[m] = ramp[j][m]; return m, v
def path(o, pts, m, ramp, v, seed=2, edge=True, stones=True):
    """A road by its middle line: (column, row, half width) from near to far."""
    p = np.array(pts, float); t = np.arange(len(p)); u = np.linspace(0, len(p) - 1, 900); x, y, w = (Pch(t, p[:, i])(u) for i in range(3)); k = np.zeros((H, W), bool); wm = np.zeros((H, W)); ed = np.zeros((H, W)) + 9; 
    for a, b, c in zip(x, y, w):
        x0, x1 = int(max(0, a - c * 1.5 - 1)), int(min(W, a + c * 1.5 + 2)); y0, y1 = int(max(0, b - c * .5 - 1)), int(min(H, b + c * .5 + 2)); s = np.sqrt(((X_[y0:y1, x0:x1] - a) / max(c, .5)) ** 2 + ((Y_[y0:y1, x0:x1] - b) / max(c * .36, .5)) ** 2); q = s <= 1; k[y0:y1, x0:x1] |= q; ed[y0:y1, x0:x1] = np.minimum(ed[y0:y1, x0:x1], s); wm[y0:y1, x0:x1][q] = c
    k &= m; r = np.random.default_rng(seed); n = nd.gaussian_filter(r.normal(0, 1, (H, W)), (3, 14)); n /= n.std(); j = tidy(steps(v + .45 * n, 7, .1), k, 8); o[k] = ramp[j][k]
    if edge:
        up = k & ~np.roll(k, 1, 0); dn = k & ~np.roll(k, -1, 0); o[up & (wm > 3)] = ramp[max(0, int(v) - 1)]; o[dn & (wm > 5)] = ramp[max(0, int(v) - 2)]
    if stones:
        for y_, x_ in np.argwhere(k & (wm > 9)):
            if r.random() < .010: w_ = 2 + int(wm[y_, x_] / 14) + r.integers(2); hh = max(1, w_ // 3); s = (slice(y_, min(H, y_ + hh)), slice(x_, x_ + w_)); 
            else: continue
            if k[s].all(): o[s] = ramp[min(6, int(v) + 1)]; k[min(H - 1, y_ + hh), x_] and o.__setitem__((min(H - 1, y_ + hh), slice(x_, x_ + w_)), ramp[max(0, int(v) - 1)])
    return k
TUF = [np.array([[int(c) for c in r] for r in s.split()], bool) for s in ('1', '101 010', '0100 1010 0110', '10010 01010 01100', '0010010 1001010 0101100 0011100', '00100100 10010010 01010100 00111000 00011000')]
def tufts(o, m, n, y0, y1, ramp, t0, seed=3, big=(1, 5), flowers=()):
    r = np.random.default_rng(seed); a = np.argwhere(m & (Y_ >= y0) & (Y_ < y1))
    if not len(a): return
    for y, x in sorted(map(tuple, a[r.integers(0, len(a), n)])):
        q = (y - y0) / max(1, y1 - y0); s = TUF[int(np.clip(round(big[0] + q * (big[1] - big[0]) + r.uniform(-.6, .6)), 0, 5))]; s = s[:, ::-1] if r.random() < .5 else s; h, w = s.shape; dk = r.random() < .55; t = int(np.clip(t0 + (-1 if dk else 1), 0, 6))
        if y - h < 0 or x + w >= W or not m[y, x:x + w].all(): continue
        o[y - h:y, x:x + w][s] = ramp[t]
        if flowers and r.random() < .3: f = hx(flowers[r.integers(len(flowers))])[0]; k = 2 if q > .5 else 1; o[y - h - 1:y - h - 1 + k, x + 1:x + 1 + k] = f
def skyfield(o, cols, stops, dith=6, centre=None, seed=0):
    """Flat bands of colour; the ordered dots only in the few rows where two meet. centre: (x, y, squash) makes them round a light."""
    if centre is None: d = Y_.astype(float) + 2.2 * np.sin(X_ / 70. + 1) * np.sin(Y_ / 60.)
    else: cx, cy, q = centre; d = np.sqrt(((X_ - cx) / q) ** 2 + (Y_ - cy) ** 2)
    k = np.zeros((H, W), int)
    for s in stops: k += (d - s) / dith + .5 > BY
    o[:] = cols[k.clip(0, len(cols) - 1)]
def bushes(o, L, seed, d, ramp=None, dim=0., kind='round'):
    for i, (x, y, h) in enumerate(L): tree(o, FARD, x, y, d, 1., h, seed + i, kind, ramp, dim)
FARD = np.full((H, W), 1e9)
def far_trees(o, c, x0, x1, ramp, seed, hgt=(5, 11), gap=5, kind='round', dy=3):
    """A row of small round trees along a crest, heavier in clumps."""
    r = np.random.default_rng(seed); x = x0
    while x < x1:
        if r.random() < .8: h = r.uniform(*hgt); tree(o, FARD, int(x), int(c[int(np.clip(x, 0, W - 1))]) + dy + int(r.integers(3)), 1., 1., h, seed * 7 + int(x), kind if r.random() < .75 or kind == 'pine' else 'pine', ramp)
        x += gap * r.uniform(.5, 1.6)
def mixr(a, b, q): return np.round(a * (1 - q) + b * q)
def heroine(o, x, y, sc, dark=0., rim=None, warm=None):
    z = np.load(OUT + '/hero.npz'); s = z[f'her{sc:g}'].astype(float); c = int(z[f'her{sc:g}@'][0]); h, w = s.shape[:2]; m = s[..., 3] > 0; rgb = s[..., :3].copy()
    if dark:
        rgb = np.round(rgb * (np.array([1, 1, 1]) * (1 - dark) + np.array([.55, .50, .82]) * dark))
        lit = m & ~np.roll(np.pad(m, 1), (1, 0), (0, 1))[1:-1, 1:-1]; sd = m & ~np.pad(m, 1)[1:-1, 2:]; hot = lit | sd; hot &= np.arange(h)[:, None] < h * .97; rgb[hot] = rim
        lam = (z[f'her{sc:g}'][..., :3].astype(int) @ [1, 1, 0] > 400) & (np.arange(h)[:, None] > h * .45) & (np.arange(w)[None] > w * .72); rgb[lam & m] = s[..., :3][lam & m]
    o[y - h + 1:y + 1, x - c:x - c + w][m] = rgb[m]; q = np.zeros((H, W), bool); q[y - h + 1:y + 1, x - c:x - c + w] = m; return q
def shade_(o, k, ramps, by=1):
    """Whatever's under a shadow goes down a step of its own ramp."""
    for r in ramps:
        f = o[k]; 
        for i in range(6, by - 1, -1): e = (f == r[i]).all(-1); q = np.argwhere(k)[e]; o[q[:, 0], q[:, 1]] = r[i - by]

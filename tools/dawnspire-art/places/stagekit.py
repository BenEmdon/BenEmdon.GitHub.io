"""Places for fights, drawn from nothing. Shapes first, then things, then light.
Every thing is painted as a form (tones 0 to 5 of a material: line, deep, shade, middle, light, glint) at a depth. The light comes last: a map of how many steps
brighter or darker each dot is, how much warm lamp falls on it, and how much mist lies in front. Only the light is dithered, and only where one step meets the next."""
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from scipy.spatial import cKDTree
rgb = lambda s: np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)], float)
RAMP = {k: np.array([rgb(c) for c in v.split()]) for k, v in dict(
    bark='1c1620 3c2c32 604638 8a664a b48e62 dcbc8c', bark2='1a1a26 343240 504a50 746a62 9c8e78 c8b898', moss='14261f 26463a 406a42 6a904a 9cb85a d4de8c', leaf='102428 1e403a 306244 508a4e 86b05a c6d884', leaf2='12222e 1e3c46 2e5a56 4a8068 7caa80 b8d4a2',
    stone='22202e 454552 686a70 90928a bab8a4 e4e0c8', stone2='26222c 4c4448 746a62 9e9078 c8b892 ecdfba', slab='262834 484c58 666c72 848a88 a6a99c c8c8b2', dirt='201c26 3a3034 54443c 70604a 8e7c5a b09c74', grass='16282a 2a4a38 426e42 648e4c 90b05a c4d480',
    fern='12282a 204a3c 347446 5a9c50 90c060 d0e48c', vine='121a22 20383a 2f5a44 4c7e48 7ea652 c4d480', bone='30242c 685448 98806a c4ac86 e4d2a6 fcf2d0', wood='22181e 4a2e2a 74482e a06a3e cc9654 f0c884', metal='1c1c28 383a48 5a5c66 84847e b4ac8c e8dcb0', flower='3a1430 701c44 b03454 dc6068 f49c88 fcd8b8',
    mist='7c9890 94ada2 aac0b2 bfd1c0 d3e0cd e8eedc', sky='182440 203254 2c4468 3c5c80 5c84a0 98bcc4').items()}
def noise(h, w, cy, cx=None, seed=0, oy=0, ox=0):
    cx = cx or cy; r = np.random.default_rng(seed); g = r.uniform(-1, 1, (int((h + oy) / cy) + 6, int((w + ox) / cx) + 6)); Y, X = np.mgrid[:h, :w]; return nd.map_coordinates(g, [(Y + oy) / cy + 1.5, (X + ox) / cx + 1.5], order=3, mode='nearest') * 1.35
def bez(p, n=40):
    p = [np.array(q, float) for q in p]; t = np.linspace(0, 1, n)[:, None]
    while len(p) > 1: p = [(1 - t) * a + t * b for a, b in zip(p[:-1], p[1:])]
    return p[0]
def smooth(P, n=80):
    """A soft line through the points."""
    P = np.array(P, float); d = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; from scipy.interpolate import PchipInterpolator as I; t = np.linspace(0, d[-1], n); return np.stack([I(d, P[:, 0])(t), I(d, P[:, 1])(t)], 1)
B4 = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 + 1 / 32
SUN = np.array([-.5, -.62, .6])
def sun(x, y, z): global SUN; SUN = np.array([x, y, z], float); SUN /= np.linalg.norm(SUN); globals().get('_L', {}).clear()
sun(-.5, -.62, .6)
def tone(l, lo=1., hi=4.7): return lo + (hi - lo) * np.clip((l + .34) / 1.3, 0, 1)
class Canvas:
    def __init__(s, w, h):
        s.w, s.h = w, h; s.v = np.full((h, w), -9.); s.r = np.zeros((h, w), np.uint8); s.z = np.ones((h, w)); s.names = []; s.own = np.zeros((h, w), bool); s.rim = np.zeros((h, w), bool); s.hot = np.zeros((h, w, 4), np.uint8); s.Z = 0.; s.flat = np.zeros((h, w), bool)
    def ramp(s, k):
        if k not in s.names: s.names.append(k)
        return s.names.index(k)
    def cut(s, name): """Where one layer ends and the next begins. Only ingame.py's canvas takes notice."""
    def begin(s, z): s.Z = z; s.own[:] = False
    def end(s, line=0, lit=(1, 1), rim=True):
        """Close a thing: its outer line, dark on the side away from the light, and the dots that will take the rim light. line None: no line at all, for things far off."""
        m = s.own; 
        if not m.any(): return
        ys, xs = np.where(m); y0, y1, x0, x1 = max(ys.min() - 1, 0), min(ys.max() + 2, s.h), max(xs.min() - 1, 0), min(xs.max() + 2, s.w); q = np.pad(m[y0:y1, x0:x1], 1); c = q[1:-1, 1:-1]
        up, dn, lf, rt = q[:-2, 1:-1], q[2:, 1:-1], q[1:-1, :-2], q[1:-1, 2:]; e = c & ~(up & dn & lf & rt); V = s.v[y0:y1, x0:x1]
        if line is not None: V[e] = np.minimum(V[e], line)
        s.rim[y0:y1, x0:x1][c] = False
        if rim: s.rim[y0:y1, x0:x1][e & (~up | (~lf if SUN[0] < 0 else ~rt))] = True
    def lay(s, m, x, y, k, v, line=None):
        """A small mask with its tones, its corner at x, y. line: how dark the older drawing of the same thing gets just outside its shaded side."""
        x, y = int(x), int(y); h, w = m.shape; a, b, c, d = max(0, -y), min(h, s.h - y), max(0, -x), min(w, s.w - x)
        if b <= a or d <= c: return
        m = m[a:b, c:d]; Y, X = slice(y + a, y + b), slice(x + c, x + d); v = np.broadcast_to(np.asarray(v, float), (h, w))[a:b, c:d]
        if line is not None:
            Y2, X2 = slice(max(Y.start - 1, 0), min(Y.stop + 2, s.h)), slice(max(X.start - 1, 0), min(X.stop + 2, s.w)); q = np.zeros((Y2.stop - Y2.start, X2.stop - X2.start), bool); q[Y.start - Y2.start:Y.stop - Y2.start, X.start - X2.start:X.stop - X2.start] = m
            o = np.zeros_like(q); o[1:] |= q[:-1]; o[:, 1:] |= q[:, :-1]; o[2:, 1:] |= q[:-2, :-1]; o &= ~q & s.own[Y2, X2]; V = s.v[Y2, X2]; V[o] = np.minimum(V[o], line)
        s.v[Y, X][m] = np.clip(v[m], 0, 5.4); s.r[Y, X][m] = s.ramp(k); s.z[Y, X][m] = s.Z; s.own[Y, X][m] = True; s.flat[Y, X][m] = False; s.hot[Y, X][m] = 0
    def shape(s, pts, k, v, line=None):
        """A polygon. v: a number, or what a dot's place gives."""
        P = np.array(pts, float); x0, y0 = np.floor(P.min(0)).astype(int) - 1; x1, y1 = np.ceil(P.max(0)).astype(int) + 2; i = Image.new('1', (x1 - x0, y1 - y0)); ImageDraw.Draw(i).polygon([(a - x0, b - y0) for a, b in P], fill=1); m = np.array(i)
        if callable(v): Y, X = np.mgrid[y0:y1, x0:x1]; v = v(X, Y)
        s.lay(m, x0, y0, k, v, line); return m, x0, y0
    def tube(s, P, w0, w1=None, k='bark', base=0., seed=0, bark=0., line=1., wide=None, flat=1., cut=False):
        """A round thing along a line: a trunk, a root, a branch, a vine. bark: how deep the ridges go."""
        P = np.asarray(P, float); d = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; n = max(6, int(d[-1] / 1.2)); t = np.linspace(0, d[-1], n); P = np.stack([np.interp(t, d, P[:, 0]), np.interp(t, d, P[:, 1])], 1); u = t / d[-1]
        R = np.array([wide(q) for q in u]) if wide else np.interp(u, [0, 1], [w0, w1]) / 2; R = np.maximum(R, .5); D = np.gradient(P, axis=0); D /= np.linalg.norm(D, axis=1)[:, None] + 1e-9
        g = R.max() + 2; x0, y0 = np.floor(P.min(0) - g).astype(int); x1, y1 = np.ceil(P.max(0) + g).astype(int); x0, y0 = max(x0, -4), max(y0, -4); x1, y1 = min(x1, s.w + 4), min(y1, s.h + 4)
        if x1 <= x0 or y1 <= y0: return
        Y, X = np.mgrid[y0:y1, x0:x1]; Q = np.stack([X.ravel() + .5, Y.ravel() + .5], 1); dist, i = cKDTree(P).query(Q, distance_upper_bound=g); ok = np.isfinite(dist); i = np.where(ok, i, 0)
        off = Q - P[i]; N = np.stack([-D[i, 1], D[i, 0]], 1); side = (off * N).sum(1); q = side / R[i]; m = ok & (dist <= R[i] + .15); m &= ~((i == 0) & ((off * D[i]).sum(1) < -.6)) if cut else True; q = np.clip(q, -1, 1); nz = np.sqrt(1 - q * q * .96); nx, ny = N[:, 0] * q, N[:, 1] * q; l = nx * SUN[0] + ny * SUN[1] + nz * SUN[2] * flat; v = tone(l) + base
        if bark:
            a = np.arcsin(q) / np.pi + .5; L = t[i]; big = 2 * R.max(); nn = noise(int(d[-1] / 1) + 4, 64, 30, 14, seed); wob = nn[np.clip(L.astype(int), 0, nn.shape[0] - 1), np.clip((a * 63).astype(int), 0, 63)]; cnt = max(3, big / 8.5); f = a * cnt + wob * .9; fr = f - np.floor(f); br = noise(int(d[-1]) + 4, 64, 17, 5, seed + 1)[np.clip(L.astype(int), 0, int(d[-1]) + 3), np.clip((a * 63).astype(int), 0, 63)]
            gr = 1.35 / (big / cnt); v = v - np.where((fr < gr * 1.3) & (br > -.52), bark, 0) + np.where((fr >= gr * 1.3) & (fr < gr * 2.9) & (br > -.3), bark * .5, 0); cut = np.abs(np.sin(L / 7.3 + np.floor(f) * 2.1)); v -= np.where((cut < .11) & (br > .1), bark * .7, 0)
        s.lay(m.reshape(Y.shape), x0, y0, k, v.reshape(Y.shape), line)
    def block(s, x, y, w, h, k='stone', base=3., r=None, line=1., chip=True, cut=0):
        """One cut stone, its upper left edges in the light."""
        x, y, w, h = int(round(x)), int(round(y)), int(round(w)), int(round(h)); 
        if w < 2 or h < 2: return
        m = np.ones((h, w), bool); v = np.full((h, w), float(base)); v[0] += .9; v[:, 0] += .45; v[-1] -= 1.; v[:, -1] -= .8
        if h > 9: v[1, 1:-1] += .35; v[-2, 1:-1] -= .4
        if w > 6 and h > 5: m[0, 0] = m[0, -1] = m[-1, 0] = m[-1, -1] = False
        if r is not None and chip:
            if r.random() < .22 and w > 10 and h > 7: c = int(r.integers(2, 5)); T = np.add.outer(np.arange(h), np.arange(w)); T = T if r.random() < .5 else T[:, ::-1]; m &= T >= c; v[T == c] = base + 1; v[T == c + 1] += .3
            if r.random() < .16 and w > 12 and h > 9: 
                cx = r.uniform(.2, .8) * w; cy = 0
                while cy < h * r.uniform(.5, 1.): xi = int(np.clip(cx, 1, w - 2)); v[int(cy), xi] = 1.; v[int(cy), xi + 1] = min(5, base + .8); cy += 1; cx += r.choice([-1, 0, 0, 1])
        s.lay(m, x, y, k, v, line)
    def leaves(s, cx, cy, rx, ry, k='leaf', size=6., seed=0, base=0., fill=1., low=1., line=.9, ragged=.12, lit=1.):
        """A clump of leaves: bunches laid like tiles from the top down, bright where the clump faces the light."""
        r = np.random.default_rng(abs(int(seed))); step = size * .92; rows = int(2 * ry / step) + 2; m = np.zeros((int(ry * 2) + 3, int(rx * 2) + 3), bool); Y, X = np.mgrid[:m.shape[0], :m.shape[1]]; e = ((X - rx - 1) / rx) ** 2 + ((Y - ry - 1) / ry) ** 2; s.lay(e < .74, cx - rx - 1, cy - ry - 1, k, low + base)
        for j in range(rows):
            y = -ry + (j + .3) * step
            if abs(y) > ry * 1.04: continue
            hw = rx * np.sqrt(max(.05, 1 - (y / ry) ** 2)); n = max(1, int(2 * hw / (size * 1.25) * fill))
            for i in range(n):
                u = ((i + .5 + (j % 2) * .5 + r.uniform(-.2, .2)) / n * 2 - 1) * (1 + r.uniform(-ragged, ragged)); x = u * hw; q = np.clip(np.array([x / rx, y / ry]), -1, 1); z = np.sqrt(max(0, 1 - (q ** 2).sum() * .92)); l = (q[0] * SUN[0] + q[1] * SUN[1]) * lit + z * SUN[2]; t = tone(l, 1.2, 4.5) + base + r.choice([-.35, 0, 0, .35])
                a = np.arctan2(q[1] + .55, q[0] + r.uniform(-.4, .4)); M, V = leafset(size, a, int(r.integers(3))); s.lay(M, cx + x - M.shape[1] / 2, cy + y - M.shape[0] / 2, k, V + t, None if line is None else line + base * .5)
    def mask(s): return s.v > -9
    def finish(s, light=None, warm=None, mist=None, mistcol=(190, 208, 192), tint=(1, 1, 1), add=(0, 0, 0), warmcol=(255, 176, 92), warmk=(1.16, 1.0, .82), rimby=0., soft=.85, rimto=None, levels=6, rimcol=None, hardrim=None):
        """light: steps up or down. warm: 0 to 1. mist: 0 to 1. Each goes in whole steps; the edge between two steps is dithered."""
        H, W = s.h, s.w; m = s.mask(); t = np.clip(np.floor(s.v + .5), 0, 5).astype(int); t[~m] = -1; B = np.tile(B4, (H // 4 + 1, W // 4 + 1))[:H, :W] - .5
        for _ in range(3):
            P = np.pad(t, 1, constant_values=-1); R = np.pad(s.r, 1); N = np.stack([P[:-2, 1:-1], P[2:, 1:-1], P[1:-1, :-2], P[1:-1, 2:]]); Q = np.stack([R[:-2, 1:-1], R[2:, 1:-1], R[1:-1, :-2], R[1:-1, 2:]]); ok = (Q == s.r) & (N >= 0); lone = m & (((N == t) & ok).sum(0) == 0) & (ok.sum(0) >= 3)
            n = np.sort(np.where(ok, N, 99), 0); t = np.where(lone, np.minimum(n[1], 5), t)
        T = t.astype(float); L = np.zeros((H, W)) if light is None else light; st = np.floor(L + .5 + B * soft); body = (t > 0); T = np.where(body, np.clip(T + st, 1, 5), T)
        if rimby: rm = s.rim & m & (rimto if rimto is not None else True); T = np.where(rm, np.clip(np.maximum(T, 2) + rimby, 0, 5), T)
        T = np.clip(T, 0, 5).astype(int); C = np.stack([RAMP[k] for k in s.names]); C = np.clip(C * np.array(tint) + np.array(add), 0, 255); 
        lv = lambda a, n: np.clip(np.floor((np.zeros((H, W)) if a is None else a) * n + .5 + B * soft), 0, n).astype(int)
        w = lv(warm, 3); f = lv(mist, levels); o = np.zeros((H, W, 4), np.uint8); col = C[s.r, np.clip(T, 0, 5)]; hotc = np.clip(col * np.array(warmk) + np.array([26, 8, -10]), 0, 255); col = col + (hotc - col) * (w / 3)[..., None]; col = col + (np.array(mistcol, float) - col) * (f / levels)[..., None]
        
        if rimcol is not None: q = s.rim & m & hardrim; col[q] = rimcol
        o[..., :3] = np.round(col); o[..., 3] = np.where(m, 255, 0); h = s.hot[..., 3] > 0; o[h] = s.hot[h]; return o
_L = {}
def leafset(size, a, kind):
    """Three leaves on one stalk, pointing the way they hang."""
    k = (round(size * 2), int(round(a / (np.pi / 8))) % 16, kind)
    if k in _L: return _L[k]
    a = k[1] * np.pi / 8; n = int(size * 2.6) | 1; c = n / 2; Y, X = np.mgrid[:n, :n]; m = np.zeros((n, n), bool); v = np.zeros((n, n)); ln, wd = size * .98, size * .36
    for j, (da, q) in enumerate(((.95 + kind * .12, .86), (-.95 + kind * .1, .86), (0, 1.08))):
        b = a + da; dx, dy = np.cos(b), np.sin(b); x, y = X + .5 - c + dx * -size * .22, Y + .5 - c + dy * -size * .22; u = (x * dx + y * dy) / (ln * q); w = (-x * dy + y * dx); wide = wd * np.sin(np.pi * np.clip(u, 0, 1) ** .72) ** .9; q_ = (u > 0) & (u < 1) & (np.abs(w) <= wide + .12); sg = np.sign(-dy * SUN[0] + dx * SUN[1]); f = np.where(w * sg > -.1, .5, -.55); m |= q_; v[q_] = f[q_]
    e = m & ~(np.roll(m, -1, 0) & np.roll(m, -1, 1)); v[e] -= .45; _L[k] = (m, v); return _L[k]
def over(a, b):
    """b laid on a, dot for dot."""
    q = b[..., 3] > 0; a = a.copy(); a[q] = b[q]; return a
def paste(a, o, x, y): h, w = o.shape[:2]; q = a[y:y + h, x:x + w]; m = o[..., 3] > 0; q[m] = o[m]; return a

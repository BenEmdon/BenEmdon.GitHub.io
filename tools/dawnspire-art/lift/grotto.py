"""The cave the lantern's found in: rock in flat planes, teeth hanging from the roof, a way on into the dark, and blue crystals. Lit from wherever the light is."""
import numpy as np
from scipy import ndimage as nd
from lift import hexc
from busts import BAY
H, W = 440, 480
Y, X = np.mgrid[:H, :W].astype(float)
def planes(seed, size, ax=1., ay=1., tilt=.7):
    """Rock broken into planes: each piece has its own slope. Gives the slope (nx, ny, nz) and how near a crack a dot is."""
    r = np.random.default_rng(seed); n = int(W / ax * H / ay / size ** 2 * 1.3) + 8; P = np.c_[r.random(n) * (W + 60) - 30, r.random(n) * (H + 60) - 30]
    wx = X + 5 * nd.gaussian_filter(r.standard_normal((H, W)), 7) * 7 ; wy = Y + 5 * nd.gaussian_filter(r.standard_normal((H, W)), 7) * 7
    D1 = np.full((H, W), 1e9); D2 = np.full((H, W), 1e9); I = np.zeros((H, W), int)
    for i, (px, py) in enumerate(P):
        d = np.hypot((wx - px) / ax, (wy - py) / ay); a = d < D1; D2 = np.where(a, D1, np.minimum(D2, d)); D1 = np.where(a, d, D1); I[a] = i
    t = r.normal(0, tilt, (n, 2)); g = np.dstack([t[I, 0], t[I, 1] - .15, np.ones((H, W))]); g += np.dstack([(wx - P[I, 0]) / size / ax * .35, (wy - P[I, 1]) / size / ay * .35, np.zeros((H, W))]); g /= np.linalg.norm(g, axis=2, keepdims=True); return g, D2 - D1
def cone(x, w, top, tip, bend=0.):
    """A tooth of rock, from the roof (tip below top) or the floor."""
    t = (Y - top) / (tip - top); c = x + bend * t ** 2; hw = w * np.clip(1 - t, 0, 1) ** .8 * (1 + .12 * np.sin(t * 17 + x)); u = (X - c) / np.maximum(hw, .5); m = (t >= 0) & (t < 1) & (np.abs(u) < 1); return m, u, t
def scene():
    """What every dot is: its slope, how far away it is (0 near, 1 far), and a mask of what's nothing but dark."""
    N, C = planes(3, 20); Nf, Cf = planes(5, 26, 2.6, .8, .32); Nn, Cn = planes(8, 34, .8, 1.3); n = N.copy(); c = C.copy(); z = np.full((H, W), .75); part = np.zeros((H, W), int)
    r = np.random.default_rng(4); wob = lambda s, a: nd.gaussian_filter1d(r.standard_normal(600), s) * a * np.sqrt(s) * 1.9
    fl = 304 + wob(9, 3)[:W] ; f = Y > fl[None]; n[f] = Nf[f] * [1, 1, 1] + [0, -.75, 0]; c[f] = Cf[f]; z[f] = np.clip(.7 - (Y[f] - 300) / 140 * .7, 0, 1); part[f] = 1
    tun = ((X - 196 - wob(5, 2)[:H, None] * .6) / 29) ** 2 + ((np.minimum(Y, 262) - 262) / 58) ** 2 < 1; tun &= Y < 308; hole = tun & ~f
    # teeth, far and small first
    for x, w, L, b in ((224, 9, 58, 2), (246, 13, 92, -4), (272, 8, 50, 3), (292, 12, 78, 0), (206, 11, 74, 5), (170, 13, 88, 4), (312, 14, 104, -5), (120, 12, 90, 3), (380, 12, 86, -2), (60, 14, 96, 2), (430, 14, 92, -3)):
        m, u, t = cone(x, w, 34, 34 + L, b); n[m] = np.dstack([u * .95, np.full_like(u, .28), np.sqrt(np.clip(1 - (u * .95) ** 2, .05, 1))])[m]; c[m] = 9; c[m & (np.abs((t * 9) % 1 - .1 * np.sin(u * 4)) < .07)] = .8; z[m] = .6; part[m] = 2; hole[m] = False
    for x, w, hgt in ((232, 9, 22), (300, 12, 34), (152, 11, 30), (396, 12, 36), (90, 12, 32)):
        m, u, t = cone(x, w, 318, 318 - hgt); n[m] = np.dstack([u * .95, np.full_like(u, -.3), np.sqrt(np.clip(1 - (u * .95) ** 2, .05, 1))])[m]; c[m] = 9; z[m] = .55; part[m] = 2; hole[m] = False
    # the sides, nearer to you
    L_ = 158 + wob(8, 5)[:H] - 26 * np.exp(-((np.arange(H) - 250) / 70.) ** 2) + np.clip((np.arange(H) - 300) / 7, 0, 30); R_ = 332 + wob(8, 5)[:H] + 22 * np.exp(-((np.arange(H) - 230) / 80.) ** 2) - np.clip((np.arange(H) - 330) / 8, 0, 14)
    top = 40 + wob(10, 7)[:W] + 34 * np.abs((np.arange(W) - 245) / 130.) ** 2
    s = (X < L_[:, None]) | (X > R_[:, None]) | (Y < top[None]); n[s] = Nn[s]; e = nd.distance_transform_edt(s); k = s & (e < 9); sx = nd.sobel(nd.gaussian_filter(s.astype(float), 3), 1); sy = nd.sobel(nd.gaussian_filter(s.astype(float), 3), 0); n[k] = np.dstack([-sx * 3, -sy * 3, np.full((H, W), .35)])[k]; c[s] = Cn[s]; z[s] = .15; part[s] = 3; hole[s] = False
    n /= np.maximum(np.linalg.norm(n, axis=2, keepdims=True), 1e-6); return n, c, z, hole, part, e, f
S_ = None
SHARDS = ((170, 330, 1.), (318, 338, 1.15), (264, 302, .6), (60, 330, 1.2), (420, 336, 1.))
def light_(x, y, depth, reach, n, z):
    """How much of a light at (x, y) each dot gets. depth: how far in front of the wall it is."""
    dx, dy, dz = x - X, y - Y, (depth + z * 60); d = np.sqrt(dx ** 2 + dy ** 2 + dz ** 2); return np.clip((n[..., 0] * dx + n[..., 1] * dy + n[..., 2] * dz) / d, 0, 1) / (1 + (d / reach) ** 2) * 1.0
def ramp_(s): return np.array([hexc(c)[:3] for c in s.split()], np.uint8)
B4 = np.tile(BAY, (H // 4 + 1, W // 4 + 1))[:H, :W] - .5
def shaded(v, r, dith=.42): r = ramp_(r); return r[np.clip(np.floor(v * len(r) + B4 * dith), 0, len(r) - 1).astype(int)]
def crystal(o, x, y, s, lit):
    r = ramp_('26345c 3a5282 587aa8 58c8f0 b8f0ff e4e0d2')
    for dx, h, w, lean in ((-9, 15, 4, -.28), (8, 18, 4.4, .24), (-3, 30, 5.6, -.06), (4, 22, 4.6, .1), (-13, 8, 3, -.4), (13, 9, 3, .4)):
        h, w = h * s, w * s; t = (y - Y) / h; c = x + dx * s + lean * (y - Y); hw = np.where(t < .72, w, w * (1 - t) / .28); u = (X - c) / np.maximum(hw, .3); m = (t >= 0) & (t < 1) & (np.abs(u) < 1); face = np.where(u < -.25, 4, np.where(u < .35, 3, 2)) - (t < .16) + ((u > -.25) & (u < -.1) & (t > .2)); o[m, :3] = r[np.clip(face, 0, 5)][m]; e = m & ~nd.binary_erosion(m); o[e, :3] = r[0]
    return o
def grotto(lamp=None, feet=None):
    """lamp: where the light is, or None before there's one. feet: where somebody stands, for their shadow."""
    global S_
    if S_ is None: S_ = scene()
    n, c, z, hole, part, e, f = S_; amb = .10 + .10 * z; blue = sum(light_(x, y - 14 * s, 26, 34 * s, n, np.abs(z - .5)) * s for x, y, s in SHARDS); v = amb + blue * .55; crack = c < 1.1
    o = np.zeros((H, W, 4), np.uint8); o[..., 3] = 255; cool = '17131c 1b2433 2a3548 3d4b60 566680 7789a0'; o[..., :3] = shaded(v * 1.05, cool)
    if lamp:
        g = light_(*lamp, 60, 120, n, z) * np.where(part == 3, .9, 1.25); shadow = np.zeros((H, W), bool)
        v2 = amb * .8 + g * 1.15 + blue * .22; warm = '17131c 2b1a18 452b22 63402c 855a3a a67a50 c49c70 dcc096'; w = shaded(np.clip(v2, 0, .97), warm); k = g * 2.6 + B4 * .5 > .42; o[..., :3][k] = w[k]
    dk = crack & (part != 2) | (part == 2) & (c < 1); o[dk, :3] = np.round(o[dk, :3] * .62)
    q = np.roll(crack, 1, 0) & ~crack & (part != 2) & ((v if not lamp else v2) > .3); o[q, :3] = np.minimum(255, o[q, :3] * 1.22)
    o[hole, :3] = hexc('17131c')[:3]; rim = hole & ~nd.binary_erosion(hole, iterations=2); o[rim, :3] = hexc('241f2b')[:3]
    ed = nd.binary_dilation(part == 3) & (part != 3); o[ed, :3] = hexc('17131c')[:3]
    for x, y, s in SHARDS:
        d = np.hypot(X - x, (Y - y + 10 * s) * 1.1) / (34 * s); m = (B4 + .5 < (1 - d) * .5) & ~hole; o[m, :3] = hexc('3a5282')[:3]; crystal(o, x, y, s, lamp is not None)
    if feet:
        for i in range(2): x, y, w = feet; d = ((X - x - 6 * (i > 0)) / (w * (1 + .5 * (i > 0)))) ** 2 + ((Y - y - 3 * i) / (w * .2)) ** 2; m = d < (1 if i == 0 else 1 - B4 * .9); o[m, :3] = np.round(o[m, :3] * (.42 if i == 0 else .8))
    return o
if __name__ == '__main__':
    from PIL import Image
    a = np.concatenate([grotto()[..., :3], grotto((262, 250), (230, 392, 26))[..., :3]], 1); Image.fromarray(a).resize((1920, 880), 0).save('/tmp/scenes_8.png')

"""Posed creatures, drawn again for every frame: each part is worked out dot by dot in the pose it has, so nothing is ever turned or enlarged."""
import numpy as np, math
from scipy import ndimage as nd
rgb = lambda s: np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)])
R = {k: np.array([rgb(c) for c in v.split()]) for k, v in dict(           # line, deep, shade, middle, light, glint
    gold='28120e 68341a 9c5c24 dc9834 f8bc4c ffe07c', goldfar='28120e 4a2214 68341a 9c5c24 c47c2c dc9834', rock='3a2a28 58443f 7c6660 988078 c8b09c e4d2bc',
    clay='30141c 6c1c24 943028 c85838 f09858 ffd888', clayfar='30141c 48161e 6c1c24 943028 b04830 c85838', wrap='1c1418 5c4a34 90764e bca06e e4cc98 faecc4', wrapfar='1c1418 40322a 5c4a34 90764e a88c5e bca06e',
    feather='1c0e10 341a14 4c2418 6c3820 905030 bc7c4c', white='4c342c 8c6c5c b89880 dcc8b0 f4ece0 ffffff', horn='3c2018 7c4420 b06c28 e0a038 f8c858 ffe898', foot='30181a 6c3c24 94582c c07c3c d89c54 f0c080',
    red='2c1018 641820 942828 c03c30 dc6444 f49c74', plum='1e1420 3a2834 54404c 705c64 98888c c8bcb4', snake='2a1a10 4c2c14 704420 9c6428 e0a63c fcd678', band='241610 3c2414 58361a 74481e 8c5c28 a87838', tealy='10242e 1c4650 2c6e74 4a9a92 86c4ac c8e8c8',
    hide='38220f 6a4420 946430 bc8840 dcac5c f8d88c', hidefar='38220f 503218 6a4420 946430 a87438 bc8840').items()}
SUN = np.array([-.56, -.62, .55]); SUN = SUN / np.linalg.norm(SUN)
SIDE = [1]
def facing(d):
    """Walking right: drawn with the light on the other side, then the page is turned over, so the light still comes from the upper left."""
    SIDE[0] = d; SUN[0] = -abs(SUN[0]) * d
def noise(h, w, cell, seed):
    r = np.random.default_rng(seed); g = r.uniform(-1, 1, (int(h / cell) + 5, int(w / cell) + 5)); return lambda y, x: nd.map_coordinates(g, [np.asarray(y) / cell + 1.5, np.asarray(x) / cell + 1.5], order=1, mode='wrap')
class Page:
    def __init__(s, w, h): s.w, s.h = w, h; s.o = np.zeros((h, w, 4), np.uint8); s.Y, s.X = np.mgrid[:h, :w]; s.Y = s.Y + .5; s.X = s.X + .5
    def put(s, m, t, ramp, line=True, sun=True, edge=None):
        """One part in front of what's there. t: how light each dot is, 1 deep to 5 glint. Its own dark line runs on its outermost dots."""
        m = np.asarray(m) & np.ones((s.h, s.w), bool)
        if not m.any(): return m
        k = np.clip(np.round(np.broadcast_to(np.asarray(t, float), (s.h, s.w))), 1, 5).astype(int); P = np.pad(k, 1, mode='edge'); N = np.stack([P[:-2, 1:-1], P[2:, 1:-1], P[1:-1, :-2], P[1:-1, 2:]]); lone = ((N == k).sum(0) == 0); k = np.where(lone, np.sort(N, 0)[1], k)
        r = R[ramp]; s.o[m, :3] = r[k[m]]; s.o[m, 3] = 255
        if line:
            q = np.pad(m, 1); up, lf, dn, rt = ~q[:-2, 1:-1], ~q[1:-1, :-2], ~q[2:, 1:-1], ~q[1:-1, 2:]; e = m & (up | lf | dn | rt); s.o[e, :3] = r[0] if edge is None else R[edge][0]
        return m
    def patch(s, o, x, y):
        """A finished part, put down on whole dots."""
        h, w = o.shape[:2]; y0, x0 = max(0, y), max(0, x); y1, x1 = min(s.h, y + h), min(s.w, x + w); q = o[y0 - y:y1 - y, x0 - x:x1 - x]; k = q[..., 3] > 0; s.o[y0:y1, x0:x1][k] = q[k]
    def rot(s, cx, cy, a): c, n = math.cos(a), math.sin(a); return (s.X - cx) * c + (s.Y - cy) * n, -(s.X - cx) * n + (s.Y - cy) * c
    def ball(s, cx, cy, rx, ry, a=0., p=2.): u, v = s.rot(cx, cy, a); u, v = u / rx, v / ry; return np.abs(u) ** p + np.abs(v) ** p <= 1, u, v
    def lit(s, u, v, a=0., lo=1., hi=5.):
        z = np.sqrt(np.clip(1.05 - u * u - v * v, .02, 1)); x, y = u * math.cos(a) - v * math.sin(a), u * math.sin(a) + v * math.cos(a); l = x * SUN[0] + y * SUN[1] + z * SUN[2]; return lo + (hi - lo) * np.clip((l + .35) / 1.33, 0, 1)
    def limb(s, pts, rs):
        """A bent tube through pts. Gives its shape, how far along each dot is (0 to n-1), how far to the left of the way it goes (-1 to 1), and how light it is."""
        best = np.full((s.h, s.w), 9e9); A = np.zeros_like(best); S = np.zeros_like(best); L = np.zeros_like(best)
        for i in range(len(pts) - 1):
            (x0, y0), (x1, y1) = pts[i], pts[i + 1]; vx, vy = x1 - x0, y1 - y0; n = vx * vx + vy * vy + 1e-9; u = np.clip(((s.X - x0) * vx + (s.Y - y0) * vy) / n, 0, 1); px, py = s.X - x0 - u * vx, s.Y - y0 - u * vy; r = rs[i] + (rs[i + 1] - rs[i]) * u; d = np.hypot(px, py) / np.maximum(r, .3); w = d < best
            best = np.where(w, d, best); A = np.where(w, i + u, A); S = np.where(w, (px * vy - py * vx) / math.sqrt(n) / np.maximum(r, .3), S); nx, ny = px / np.maximum(r, .3), py / np.maximum(r, .3); L = np.where(w, nx * SUN[0] + ny * SUN[1] + np.sqrt(np.clip(1.03 - nx * nx - ny * ny, .02, 1)) * SUN[2], L)
        return best <= 1, A, S, 1. + 4. * np.clip((L + .35) / 1.33, 0, 1)
    def dots(s, c, *p):
        for x, y in p:
            if 0 <= int(y) < s.h and 0 <= int(x) < s.w: s.o[int(y), int(x)] = (*rgb(c), 255)
    def flood(s, foot): s.o[int(foot):] = 0
def tidy(o, least=4):
    m = o[..., 3] > 0; l, n = nd.label(m, np.ones((3, 3)))
    if n > 1: z = nd.sum(m, l, range(1, n + 1)); o[np.isin(l, 1 + np.where(z < least)[0])] = 0
    return o
def ik(hx, hy, ax, ay, l1, l2, bend):
    dx, dy = ax - hx, ay - hy; d = min(math.hypot(dx, dy), l1 + l2 - .01); d = max(d, abs(l1 - l2) + .01); a = math.acos(np.clip((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)); t = math.atan2(dy, dx) + bend * a; return hx + l1 * math.cos(t), hy + l1 * math.sin(t)
def beat(i, n, down, step, lift, mid=0.):
    """A foot: planted for `down` frames, going by with the ground (step dots a frame), then back through the air. Gives x against its middle, height, and the way it tips."""
    i = i % n; half = step * (down - 1) / 2.
    if i < down: return -half + step * i + mid, 0, 0.
    u = (i - down + 1) / (n - down + 1); return half - (2 * half) * (u * u * (3 - 2 * u)) + mid, lift * math.sin(math.pi * min(1, u * 1.05)), 1 - 2 * u

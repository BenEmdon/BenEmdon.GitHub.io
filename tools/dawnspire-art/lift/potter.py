"""Close-ups modelled before they are painted: a skull, a hat, a coat as solid forms turned three quarters, folds and wrinkles pressed into them with strokes, hair and beard laid on lock by lock, lit by one warm lamp from the top left, then brought down to dots by a vote (S small samples a dot) in each stuff's own few tones. Eyes, mouth and the last touches go on by hand, dot by dot (faces.py).
Everything is measured in dots on the 100 x 90 canvas: x to the right, y down, z towards you."""
import numpy as np, scipy.ndimage as nd
from numba import njit, prange
W, H, S = 100, 90, 6
Lt = np.array([-.52, -.60, .61]); Lt /= np.linalg.norm(Lt)
def rot(yaw=0, pitch=0, roll=0):
    """yaw + turns the face to the right of the picture, pitch + looks down, roll + leans the head to the right."""
    a, b, c = np.radians([yaw, pitch, roll]); Ry = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]]); Rx = np.array([[1, 0, 0], [0, np.cos(b), np.sin(b)], [0, -np.sin(b), np.cos(b)]]); Rz = np.array([[np.cos(c), -np.sin(c), 0], [np.sin(c), np.cos(c), 0], [0, 0, 1]]); return Rz @ Ry @ Rx
class Frame:
    def __init__(s, o, R=None): s.o, s.R = np.array(o, float), np.eye(3) if R is None else R
    def __call__(s, *p): return s.R @ np.array(p, float) + s.o
    def turn(s, at, **k): return Frame(s(*at), s.R @ rot(**k))
class Clay:
    """The solids. Each belongs to a part (a stuff with its own tones); solids of one part melt together by k."""
    def __init__(s): s.P, s.parts = [], []
    def part(s, name):
        if name not in s.parts: s.parts.append(name)
        return s.parts.index(name)
    def add(s, part, t, F, c, r, k, sign, b=(0, 0, 0), e=0):
        w = F(*c); w2 = F(*b) if t == 1 else w; s.P.append([s.part(part), t, *w, *w2, *r, k, sign, e, *F.R.T.ravel()])
    def egg(s, part, F, c, r, k=3, sign=1): r = (r,) * 3 if np.isscalar(r) else r; s.add(part, 0, F, c, r, k, sign); return s
    def bone(s, part, F, a, b, ra, rb=None, k=3, sign=1): s.add(part, 1, F, a, (ra, ra if rb is None else rb, 0), k, sign, b); return s
    def drum(s, part, F, c, r, k=1, e=1, sign=1): s.add(part, 2, F, c, r, k, sign, e=e); return s           # r = (rx, half height, rz), rounded by e
    def ring(s, part, F, c, r, k=1): s.add(part, 3, F, c, r, k, 1); return s                                 # r = (rx, rz, thickness), lying flat
@njit(fastmath=True, cache=True)
def _d(p, x, y, z):
    t = p[1]
    if t == 1:
        ax, ay, az = p[2], p[3], p[4]; bx, by, bz = p[5] - ax, p[6] - ay, p[7] - az; px, py, pz = x - ax, y - ay, z - az; bb = bx * bx + by * by + bz * bz + 1e-9; h = (px * bx + py * by + pz * bz) / bb; h = min(1., max(0., h)); return np.sqrt((px - bx * h) ** 2 + (py - by * h) ** 2 + (pz - bz * h) ** 2) - (p[8] + (p[9] - p[8]) * h)
    dx, dy, dz = x - p[2], y - p[3], z - p[4]; q0 = p[14] * dx + p[15] * dy + p[16] * dz; q1 = p[17] * dx + p[18] * dy + p[19] * dz; q2 = p[20] * dx + p[21] * dy + p[22] * dz; a, b, c = p[8], p[9], p[10]
    if t == 0:
        k0 = np.sqrt((q0 / a) ** 2 + (q1 / b) ** 2 + (q2 / c) ** 2); k1 = np.sqrt((q0 / a ** 2) ** 2 + (q1 / b ** 2) ** 2 + (q2 / c ** 2) ** 2) + 1e-9; return k0 * (k0 - 1) / k1
    if t == 2:
        e = p[13]; m = min(a, c); rr = np.sqrt((q0 / a) ** 2 + (q2 / c) ** 2); g = np.sqrt((q0 / a ** 2) ** 2 + (q2 / c ** 2) ** 2) + 1e-9; dr = (rr - 1) * rr / g if rr > .05 else -m; dr += e; dh = abs(q1) - b + e; return min(max(dr, dh), 0.) + np.sqrt(max(dr, 0.) ** 2 + max(dh, 0.) ** 2) - e
    rr = np.sqrt((q0 / a) ** 2 + (q2 / b) ** 2); g = np.sqrt((q0 / a ** 2) ** 2 + (q2 / b ** 2) ** 2) + 1e-9; dr = (rr - 1) * rr / g if rr > .05 else -min(a, b); return np.sqrt(dr * dr + q1 * q1) - c
@njit(fastmath=True, cache=True)
def _all(P, n, x, y, z):
    best, who = 1e9, -1; i = 0; N = len(P)
    while i < N:
        g = P[i, 0]; d = 1e9
        while i < N and P[i, 0] == g:
            e = _d(P[i], x, y, z); k = P[i, 11]
            if P[i, 12] > 0:
                if d > 1e8: d = e
                else: h = max(k - abs(d - e), 0.) / k; d = min(d, e) - h * h * k * .25
            else: h = max(k - abs(d + e), 0.) / k; d = max(d, -e) + h * h * k * .25
            i += 1
        if d < best: best, who = d, int(g)
    return best, who
@njit(parallel=True, fastmath=True, cache=True)
def _march(P, n, w, h, s):
    Z = np.full((h, w), -999.); M = np.full((h, w), -1)
    for j in prange(h):
        for i in range(w):
            x, y, z = (i + .5) / s, (j + .5) / s, 70.
            for _ in range(140):
                d, who = _all(P, n, x, y, z)
                if d < .02: Z[j, i] = z; M[j, i] = who; break
                z -= max(d * .8, .02)
                if z < -60: break
    return Z, M
@njit(parallel=True, cache=True)
def _shade(Z, lx, ly, lz, s, reach):
    h, w = Z.shape; sh = np.ones((h, w)); ao = np.zeros((h, w)); m = np.hypot(lx, ly); ux, uy, sl = lx / m, ly / m, lz / m
    for j in prange(h):
        for i in range(w):
            if Z[j, i] < -900: continue
            z = Z[j, i]; worst = 0.
            for t in range(2, int(reach * s), 2):
                a, b = int(i + ux * t), int(j + uy * t)
                if a < 0 or b < 0 or a >= w or b >= h: break
                q = Z[b, a] - (z + t / s * sl + .35)
                if q > 0: worst = max(worst, min(1., q / .8))
                if worst >= 1: break
            sh[j, i] = 1 - worst; o = 0.; c = 0
            for k in range(16):
                an = k * .3927
                for r in (1.2, 2.6, 5.):
                    a, b = int(i + np.cos(an) * r * s), int(j + np.sin(an) * r * s); c += 1
                    if 0 <= a < w and 0 <= b < h and Z[b, a] > -900: o += min(1., max(0., (Z[b, a] - z) / r - .25))
            ao[j, i] = o / c
    return sh, ao
@njit(cache=True)
def _lock(Z, M, V, NX, NY, NZ, T, pts, rad, tone, mat, cx, cy, cz, mix, s, streak, lift, edge):
    """One lock of hair: a tapering tube along pts, rounder in the middle, its light half its own, half the whole head's."""
    h, w = Z.shape; n = len(pts)
    for i in range(n - 1):
        ax, ay, az = pts[i]; bx, by, bz = pts[i + 1]; ra, rb = rad[i], rad[i + 1]; r = max(ra, rb) + .3; dx, dy = bx - ax, by - ay; L2 = dx * dx + dy * dy + 1e-9; L = np.sqrt(L2)
        for j in range(max(0, int((min(ay, by) - r) * s)), min(h, int((max(ay, by) + r) * s) + 1)):
            for k in range(max(0, int((min(ax, bx) - r) * s)), min(w, int((max(ax, bx) + r) * s) + 1)):
                x, y = (k + .5) / s, (j + .5) / s; u = ((x - ax) * dx + (y - ay) * dy) / L2
                if (u < 0 and i > 0) or (u > 1 and i < n - 2):
                    if u < -.35 or u > 1.35: continue
                u = min(1., max(0., u)); px, py = x - ax - dx * u, y - ay - dy * u; q = ra + (rb - ra) * u; d = np.sqrt(px * px + py * py)
                if d >= q or q <= 0: continue
                side = (px * -dy + py * dx) / L / q; side = min(1., max(-1., side)); c = np.sqrt(1 - side * side); z = az + (bz - az) * u + c * q * lift
                if z <= Z[j, k]: continue
                nx, ny, nz = -dy / L * side, dx / L * side, c + .25; vx, vy, vz = x - cx, y - cy, max(2., z - cz); m = np.sqrt(vx * vx + vy * vy + vz * vz); nx, ny, nz = nx * (1 - mix) + vx / m * mix, ny * (1 - mix) + vy / m * mix, nz * (1 - mix) + vz / m * mix; m = np.sqrt(nx * nx + ny * ny + nz * nz)
                Z[j, k] = z; M[j, k] = mat; NX[j, k], NY[j, k], NZ[j, k] = nx / m, ny / m, nz / m; T[j, k] = tone + streak * (np.sin(side * 5.3 + tone * 90) + .6 * np.sin(u * 2 + i * .23 + side * 11)) - edge * side ** 6
@njit(parallel=True, cache=True)
def _brush(N, NX, NY, M, L):
    """Noise drawn out along the form, across the way it leans: the marks a small brush leaves."""
    h, w = N.shape; O = np.zeros((h, w))
    for j in prange(h):
        for i in range(w):
            if M[j, i] < 0: continue
            a = 0.; c = 0
            for sg in (-1, 1):
                x, y = float(i), float(j); px, py = 0., 0.
                for t in range(L):
                    b, d = int(y), int(x)
                    if b < 0 or d < 0 or b >= h or d >= w or M[b, d] != M[j, i]: break
                    a += N[b, d]; c += 1; ux, uy = -NY[b, d], NX[b, d]; m = np.sqrt(ux * ux + uy * uy)
                    if m < .02: ux, uy, m = 0., 1., 1.
                    ux, uy = ux / m * sg, uy / m * sg
                    if ux * px + uy * py < 0: ux, uy = -ux, -uy
                    px, py = ux, uy; x += ux; y += uy
            O[j, i] = a / max(1, c)
    return O
def curve(q, n=14):
    """A smooth line through a few points."""
    q = np.array(q, float)
    if len(q) == 2: return q[0] + (q[1] - q[0]) * np.linspace(0, 1, n)[:, None]
    p = np.vstack([2 * q[0] - q[1], q, 2 * q[-1] - q[-2]]); out = []
    for i in range(1, len(p) - 2):
        for t in np.linspace(0, 1, n, endpoint=i == len(p) - 3): out.append(.5 * ((2 * p[i]) + (-p[i - 1] + p[i + 1]) * t + (2 * p[i - 1] - 5 * p[i] + 4 * p[i + 1] - p[i + 2]) * t * t + (-p[i - 1] + 3 * p[i] - 3 * p[i + 1] + p[i + 2]) * t ** 3))
    return np.array(out)
def widths(w, n): w = np.atleast_1d(w).astype(float); return np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(w)), w) if len(w) > 1 else np.full(n, w[0])
class Scene:
    def __init__(s, clay, inks):
        P = sorted(clay.P, key=lambda p: p[0]); s.inks, s.names = inks, list(clay.parts); s.Z, s.M = _march(np.array(P, float), len(s.names), W * S, H * S, float(S)); sh = s.Z.shape; s.V, s.T, s.NX, s.NY, s.NZ = (np.zeros(sh) for _ in range(5)); s.cuts, s.marks, s.L = {}, {}, None; s.sun = .72; s.gy, s.gx = (np.mgrid[:sh[0], :sh[1]] + .5) / S
    def mat(s, n):
        if n not in s.names: s.names.append(n)
        return s.names.index(n)
    def z(s, x, y):
        i, j = min(W * S - 1, max(0, int(x * S))), min(H * S - 1, max(0, int(y * S))); return s.Z[j, i]
    def press(s, part, pts, w, h, sharp=0., ink=0.):
        """A fold (h over nought) or a crease (under) pressed along a line of picture points. sharp from -1 to 1 leans it: steep on one side, soft on the other. ink darkens or lightens it as well."""
        q = curve([(*p, 0) for p in pts], 10)[:, :2]; ww = widths(w, len(q)); hh = widths(h, len(q)); best = np.full(s.Z.shape, 9.); ht = np.zeros(s.Z.shape); m = s.M == s.mat(part)
        for i in range(len(q) - 1):
            a, d = q[i], q[i + 1] - q[i]; L2 = d @ d + 1e-9; u = np.clip(((s.gx - a[0]) * d[0] + (s.gy - a[1]) * d[1]) / L2, 0, 1); px, py = s.gx - a[0] - d[0] * u, s.gy - a[1] - d[1] * u; side = np.sign(px * -d[1] + py * d[0]); r = np.hypot(px, py) / (ww[i] + (ww[i + 1] - ww[i]) * u) / (1 + sharp * side); k = r < best; best[k] = r[k]; ht[k] = (hh[i] + (hh[i + 1] - hh[i]) * u)[k]
        s.Z[m] += (ht * np.clip(1 - best ** 2, 0, 1) ** 1.5)[m]
        if ink: s.T[m] += (ink * np.clip(1 - best ** 2, 0, 1))[m]
        return s
    def paint(s, part, mask, to):
        """Part of a solid is of another stuff."""
        s.M[(s.M == s.mat(part)) & mask] = s.mat(to); return s
    def solid(s):
        """The forms are done: which way does each bit of them face?"""
        Z = s.Z.copy(); gx, gy = np.zeros_like(Z), np.zeros_like(Z)
        for ax, g in ((1, gx), (0, gy)):
            a = np.diff(Z, axis=ax, prepend=np.take(Z, [0], ax)) * S; b = np.diff(Z, axis=ax, append=np.take(Z, [-1], ax)) * S; g[:] = np.where(np.abs(a) < np.abs(b), a, b)
        for g in (gx, gy): g[:] = np.clip(g, -6, 6)
        same = s.M >= 0
        def soft(g, r=1.6): w = nd.gaussian_filter(same.astype(float), r) + 1e-6; return nd.gaussian_filter(np.where(same, g, 0), r) / w
        gx, gy = soft(gx), soft(gy); n = np.sqrt(gx ** 2 + gy ** 2 + 1); s.NX, s.NY, s.NZ = -gx / n, -gy / n, 1 / n; return s
    def lock(s, part, pts, w, z=None, tone=0., vol=(50, 40, -10), mix=.5, streak=.06, over=.6, lift=1., edge=.22):
        """pts in the picture (x, y) lie on whatever is there, `over` it; or (x, y, z) hang free."""
        q = []
        for i, p in enumerate(pts):
            if len(p) == 3: q.append(p)
            else: a = s.z(*p); q.append((*p, (a if a > -900 else (q[-1][2] - over if q else 0)) + over if z is None else z))
        c = curve(q, 12); _lock(s.Z, s.M, s.V, s.NX, s.NY, s.NZ, s.T, c, widths(w, len(c)), float(tone), s.mat(part), *map(float, vol), float(mix), float(S), float(streak), float(lift), float(edge)); return s
    def light(s, amb=.30, dif=.66, reach=16, fill=.10):
        L = Lt if s.L is None else np.array(s.L, float) / np.linalg.norm(s.L); sh, ao = _shade(s.Z, *L, float(S), float(reach)); d = np.clip(s.NX * L[0] + s.NY * L[1] + s.NZ * L[2], 0, 1); s.V = amb + dif * d * (1 - s.sun + s.sun * sh) + fill * np.clip(s.NX * .7 + s.NZ * .3, 0, 1) - .55 * ao + s.T
        if s.marks:
            N = nd.gaussian_filter(np.random.default_rng(11).standard_normal(s.Z.shape), S * .33); N = _brush(N / N.std(), nd.gaussian_filter(s.NX, S * .8), nd.gaussian_filter(s.NY, S * .8), s.M, int(S * 2.6)); N /= N[s.M >= 0].std()
            for k, n in enumerate(s.names):
                if n in s.marks: m = s.M == k; s.V[m] += s.marks[n] * np.clip(N[m], -2, 2)
        return s
    def dots(s):
        """To dots: the commonest stuff wins each dot, and its commonest tone."""
        idx = np.full((H, W), -1); mt = np.full((H, W), -1); zz = np.full((H, W), -999.)
        for j in range(H):
            for i in range(W):
                m = s.M[j * S:j * S + S, i * S:i * S + S].ravel(); u, n = np.unique(m, return_counts=True); k = u[n.argmax()]
                if k < 0: continue
                q = m == k; v = s.V[j * S:j * S + S, i * S:i * S + S].ravel()[q]; r = s.inks[s.names[k]]; t = np.searchsorted(s.cuts[s.names[k]], v) if s.names[k] in s.cuts else np.clip((v * len(r)).astype(int), 0, len(r) - 1); b = np.bincount(t); idx[j, i] = b.argmax(); mt[j, i] = k; zz[j, i] = np.median(s.Z[j * S:j * S + S, i * S:i * S + S].ravel()[q])
        s.idx, s.mt, s.zz = idx, mt, zz; return s
    def lines(s, gap=2.2, inner=2):
        """A dark edge in the stuff's own colour: round the outside (weaker where the light falls), and behind whatever stands in front."""
        I, Mt, z = s.idx, s.mt, s.zz; m = Mt >= 0; p = np.pad(m, ((1, 0), (1, 1))); p = np.vstack([p, p[-1:]]); e = m & ~(p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]); lit = m & ~(p[:-2, 1:-1] & p[1:-1, :-2]) & (p[2:, 1:-1] & p[1:-1, 2:])
        q = np.pad(np.where(m, z, -999), 1, mode='edge'); near = np.max([q[:-2, 1:-1], q[2:, 1:-1], q[1:-1, :-2], q[1:-1, 2:]], 0); back = m & (near - z > gap); I[back] = np.maximum(0, I[back] - inner)
        I[e & ~lit] = 0; I[lit & e] = np.minimum(I[lit & e], 1); return s
    def tidy(s, least=2):
        """No lone dots: a speck takes the tone most of its neighbours have."""
        for _ in range(2):
            I, Mt = s.idx.copy(), s.mt.copy()
            for j in range(1, H - 1):
                for i in range(1, W - 1):
                    if Mt[j, i] < 0: continue
                    a, b = I[j - 1:j + 2, i - 1:i + 2].ravel(), Mt[j - 1:j + 2, i - 1:i + 2].ravel(); same = (b == Mt[j, i]) & (np.abs(a - I[j, i]) < 1)
                    if same.sum() < least:
                        k = [(x, y) for n, (x, y) in enumerate(zip(a, b)) if n != 4 and y >= 0]
                        if k: v = max(set(k), key=k.count); s.idx[j, i], s.mt[j, i] = v
        return s
    def picture(s):
        o = np.zeros((H, W, 4), np.uint8)
        for k, n in enumerate(s.names):
            r = np.array([[int(c[i:i + 2], 16) for i in (0, 2, 4)] for c in s.inks[n]]) if n in s.inks else None; m = s.mt == k
            if m.any(): o[..., :3][m] = r[np.minimum(s.idx[m], len(r) - 1)]; o[..., 3][m] = 255
        return o
    def freeze(s):
        """Light it, bring it to dots, and remember it: what comes after (brows, moustache, a fringe) lies over the eyes and mouth."""
        s.light().dots().lines().tidy(); s.was = (s.M.copy(), s.Z.copy()); s.low = s.picture(); return s.low.copy()
    def over(s, o):
        """The late locks over the finished face o."""
        s.light().dots(); new = np.zeros((H, W), bool); ch = s.Z > s.was[1] + 1e-6
        for j in range(H):
            for i in range(W): new[j, i] = ch[j * S:j * S + S, i * S:i * S + S].mean() > .45
        s.lines().tidy(); p = s.picture(); o = o.copy(); o[new] = p[new]; e = nd.binary_dilation(new, [[0, 0, 0], [0, 1, 0], [0, 1, 0]]) & ~new & (s.low[..., 3] > 0) & (o == s.low).all(-1); o[e] = p[e]; return o

"""The small people of the map, drawn in parts: every part is a shape on the dots with a colour ramp, lit from the upper left, with a thin dithered band
where two tones meet. Parts go on back to front, and the silhouette gets the darkest tone of whatever it runs along. Feet stand at 0,0; up is negative."""
import numpy as np
from scipy import ndimage as nd
from palette import RAMPS, LIGHTS, rgb, near
W, H, CX, FY = 56, 66, 28, 60          # a frame, the middle, and the row under the feet
R = {k: rgb(v) for k, v in {**RAMPS, **LIGHTS, 'neck': '64202a a83a42 d9594c'}.items()}   # neck: the game swaps these two reds for the colour you pick
def ramp(*names):
    """A ramp put together from palette colours, dark to light: 'gold:0-4', 'wood:2', ..."""
    o = []
    for n in " ".join(names).split():
        if ':' in n:
            k, r = n.split(':'); a, b = (r.split('-') + r.split('-'))[:2]; o += list(R[k][int(a):int(b) + 1])
        else: o += list(R[n])
    return np.array(o)
def smooth(pts, n=6):
    """A closed curve through the points."""
    P = np.array(pts, float); m = len(P); t = np.linspace(0, 1, n, endpoint=False)[:, None]; o = []
    for i in range(m):
        a, b, c, d = P[i - 1], P[i], P[(i + 1) % m], P[(i + 2) % m]
        o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.concatenate(o)
_y, _x = np.mgrid[0:H, 0:W]; GX, GY = _x + .5 - CX, _y + .5 - FY
def inside(pts):
    P = np.asarray(pts, float); q = np.roll(P, -1, 0); m = np.zeros((H, W), bool)
    for (x0, y0), (x1, y1) in zip(P, q):
        if y0 == y1: continue
        c = ((y0 > GY) != (y1 > GY)) & (GX < (x1 - x0) * (GY - y0) / (y1 - y0) + x0); m ^= c
    return m
def limb(pts, w):
    """A line with a width: points (x, y) and widths, round at the ends."""
    m = np.zeros((H, W), bool); w = w if hasattr(w, '__len__') else [w] * len(pts)
    for (a, wa), (b, wb) in zip(zip(pts, w), zip(pts[1:], w[1:])):
        a, b = np.array(a, float), np.array(b, float); d = b - a; L = max(1e-6, (d ** 2).sum()); t = np.clip(((GX - a[0]) * d[0] + (GY - a[1]) * d[1]) / L, 0, 1)
        m |= np.hypot(GX - a[0] - t * d[0], GY - a[1] - t * d[1]) <= (wa + (wb - wa) * t) / 2
    return m
B2 = np.array([[0, 2], [3, 1]]) / 4 - .375
BAY = np.tile(B2, (H // 2 + 1, W // 2 + 1))[:H, :W]
class Doll:
    def __init__(s): s.c = np.zeros((H, W, 3)); s.a = np.zeros((H, W), bool); s.edge = np.zeros((H, W, 3))
    def put(s, m, r, base=.55, amp=.4, dith=.11, line=1, soft=.8, clip=None, fall=0, round_=True):
        """One part. base: how light it is; amp: how round; line: which tone its own edge gets (None for no line)."""
        r = ramp(*r.split()) if isinstance(r, str) else r
        m = m if m.dtype == bool else m > 0; line = 0 if line == 1 and len(r) == 3 else line
        if clip is not None: m = m & clip
        if not m.any(): return m
        e = nd.distance_transform_edt(np.pad(m, 2))[2:-2, 2:-2]; g = nd.gaussian_filter(np.minimum(e, 5), soft); gy, gx = np.gradient(g)
        v = base + amp * (gx * .5 + gy * .75) + fall * ((GY - GY[m].mean()) / 10); k = len(r) - 1
        t = np.clip(np.round(v * k + BAY * dith * 2), 1, k).astype(int)
        s.c[m] = r[t][m]
        if line is not None:
            b = m & ~nd.binary_erosion(m); s.c[b] = r[line]
        s.a |= m; s.edge[m] = r[0]; return m
    def dots(s, *what):
        """('colour or ramp:n', x, y, w, h) or a list of rows with letters."""
        for c, x, y, *z in what:
            w, h = (z + [1, 1])[:2] if len(z) < 2 else z; c = ramp(c)[0] if ':' in c else rgb(c)[0]
            j, i = int(round(y + FY)), int(round(x + CX)); s.c[j:j + h, i:i + w] = c; s.a[j:j + h, i:i + w] = True; s.edge[j:j + h, i:i + w] = near([np.array(c) * .55])[0]
    def rows(s, x, y, rows, **ink):
        """Dots put down one by one, from a drawing in letters."""
        x, y = np.floor(x + CX + .5) - CX, np.floor(y + FY + .5) - FY
        for j, r in enumerate(rows):
            for i, c in enumerate(r):
                if c in ink: s.dots((ink[c], x + i, y + j)); (s.edge.__setitem__((int(round(y + FY)) + j, int(round(x + CX)) + i), ramp(ink['k'])[0]) if 'k' in ink else 0)
    def line(s, pts, c, clip=None, w=.9):
        """A crease or a strand."""
        m = np.zeros((H, W), bool); P = np.array(pts, float); c = ramp(c)[0] if isinstance(c, str) else c
        for a, b in zip(P, P[1:]):
            n = int(max(abs(b - a).max(), 1) * 2) + 1
            for t in np.linspace(0, 1, n): q = a + (b - a) * t; m[int(np.floor(q[1] + FY)), int(np.floor(q[0] + CX))] = True
        m &= s.a if clip is None else clip; s.c[m] = c; return m
    def done(s, sil=True):
        o = np.zeros((H, W, 4), np.uint8); c = s.c.copy()
        if sil: b = s.a & ~nd.binary_erosion(s.a); c[b] = s.edge[b]
        o[..., :3] = np.round(c); o[..., 3] = s.a * 255; return o

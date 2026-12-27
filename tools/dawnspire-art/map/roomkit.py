"""Puts a room together: ground, then shadows as one flat shape, then everything with a foot by its foot line."""
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, '..', 'lift')]
import numpy as np
from PIL import Image
from scipy import ndimage as nd
import repixel as R, groundkit as K
def pieces(*names): D = {}; [D.update(R.load(os.path.join(HERE, 'pieces', n))) for n in names]; return D
def spot(M, m, x, y):
    h, w = m.shape; y0, x0, y1, x1 = max(0, y), max(0, x), min(M.shape[0], y + h), min(M.shape[1], x + w)
    if y1 > y0 and x1 > x0: M[y0:y1, x0:x1] |= m[y0 - y:y1 - y, x0 - x:x1 - x]
def lay(o, a, x, y):
    h, w = a.shape[:2]; y0, x0, y1, x1 = max(0, y), max(0, x), min(o.shape[0], y + h), min(o.shape[1], x + w)
    if y1 > y0 and x1 > x0: q = a[y0 - y:y1 - y, x0 - x:x1 - x]; m = q[..., 3] > 0; o[y0:y1, x0:x1][m] = q[m][:, :3]
class Room:
    def __init__(s, g, P): s.g, s.P, s.L = g, P, []
    def put(s, name, x, y, z=None, cast=1., foot=True, flat=False, o=None, ax=None, ay=None):
        """x, y: where the middle of its front edge stands. z: another foot line to sort by. flat: lies on the ground, under every shadow. o: dots of its own."""
        c = {}
        if o is None: o, c = s.P[name]
        ax = c.get('ax', o.shape[1] / 2) if ax is None else ax; ay = c.get('ay', o.shape[0]) if ay is None else ay; s.L.append(dict(n=name, o=o, x=int(round(x - ax)), y=int(round(y - ay)), z=y if z is None else z, fy=int(y), cast=cast, foot=foot, flat=flat)); return s.L[-1]
    def shadows(s):
        h, w = s.g.shape[:2]; C = np.zeros((h, w), bool); F = C.copy()
        for t in s.L:
            if t['flat']: continue
            m = t['o'][..., 3] > 0; yy, xx = np.where(m); up = np.maximum(0, t['fy'] - 1 - (yy + t['y']))
            if t['cast']:
                q = np.zeros((m.shape[0] + 8, m.shape[1] + 60), bool); X = np.round(xx + np.minimum(up * .36 * t['cast'], 46)).astype(int); Y = np.round(m.shape[0] - 1 - np.minimum(up, 130) * .17).astype(int); Y = np.clip(Y + (t['fy'] - t['y'] - m.shape[0]), 0, q.shape[0] - 1); q[Y, X] = True; q = nd.binary_closing(np.pad(q, 3), np.ones((3, 3)))[3:-3, 3:-3]; spot(C, q, t['x'], t['y'])
            if t['foot']:
                b = m[max(0, t['fy'] - t['y'] - 5):t['fy'] - t['y']].any(0); f = np.where(b)[0]
                if len(f): n = f[-1] - f[0] + 7; Y, X = np.mgrid[:7, :n]; spot(F, ((X + .5 - n / 2) / (n / 2)) ** 2 + ((Y + .5 - 3.5) / 3.3) ** 2 <= 1, t['x'] + f[0] - 2, t['fy'] - 5)
        return C, F
    def draw(s):
        o = s.g.copy()
        for t in s.L:
            if t['flat']: lay(o, t['o'], t['x'], t['y'])
        o = K.shade(o, *s.shadows())
        for t in sorted((t for t in s.L if not t['flat']), key=lambda t: t['z']): lay(o, t['o'], t['x'], t['y'])
        return o
def big(o, k): return Image.fromarray(np.repeat(np.repeat(o, k, 0), k, 1))
def person(o, foot): m = o[..., 3] > 0; ys = np.where(m.any(1))[0]; xs = np.where(m[foot - 8:foot].any(0))[0]; return dict(o=o, ax=(xs[0] + xs[-1]) / 2, ay=foot)

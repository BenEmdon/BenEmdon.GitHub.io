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
    def put(s, name, x, y, z=None, cast=1., foot=True, flat=False, o=None, ax=None, ay=None, kind=None):
        """x, y: where the middle of its front edge stands. z: another foot line to sort by. flat: lies on the ground, under every shadow. o: dots of its own."""
        c = {}
        if o is None: o, c = s.P[name]
        ax = c.get('ax', o.shape[1] / 2) if ax is None else ax; ay = c.get('ay', o.shape[0]) if ay is None else ay; s.L.append(dict(n=name, o=o, x=int(round(x - ax)), y=int(round(y - ay)), z=y if z is None else z, fy=int(y), cast=cast, foot=foot, flat=flat, kind=kind)); return s.L[-1]
    def shadows(s, L=None):
        """Every thing throws a rounded pool to the right of its foot: a squat thing a short one, a tall one a longer one, a tree a thin trunk with a round crown at its end; walls and gates a leaning strip; what lies flat, its own shape a little lower. One flat tone, never added up."""
        h, w = s.g.shape[:2]; C = np.zeros((h, w), bool); F = C.copy()
        def pool(M, cx, cy, rx, ry, lean=0.):
            x0, x1, y0, y1 = int(cx - rx - 2), int(cx + rx + 3), int(cy - ry - 2), int(cy + ry + 3); Y, X = np.mgrid[y0:y1, x0:x1]; spot(M, ((X + .5 - cx + (Y + .5 - cy) * lean) / rx) ** 2 + ((Y + .5 - cy) / ry) ** 2 <= 1, x0, y0)
        for t in (s.L if L is None else L):
            if t['flat']: continue
            m = t['o'][..., 3] > 0; fy = t['fy']; b = m[max(0, fy - t['y'] - 6):fy - t['y']].any(0); f = np.where(b)[0]; f = f if len(f) else np.where(m.any(0))[0]; fx0, fx1 = t['x'] + f[0], t['x'] + f[-1] + 1; fw = fx1 - fx0; cx = (fx0 + fx1) / 2; hh = max(4, min(fy - t['y'], m.shape[0])); W = m.any(0).sum(); k = t['cast']; kind = t.get('kind') or ('strip' if t['n'].split('-')[0].split('_')[0] in ('wall', 'low', 'gate', 'pillar') else 'low' if t['n'].split('-')[0] in ('bone', 'rib', 'cow_skull', 'snake', 'lizard', 'rug') else 'pool')
            if k:
                if kind == 'low': spot(C, m, t['x'] + 3, t['y'] + 2)
                elif kind == 'strip': n = int(min(16, hh * .26) * min(1, k * 1.6)); [pool(C, fx1 + n * .25 - j * .5, fy - 3 - j * .9, n * .8, 3.2) for j in range(0, 12, 2)]
                elif fw < W * .5 and hh > 30:
                    v = m.sum(1); top = np.where(v > W * .55)[0]; cr = fy - t['y'] - (top.mean() if len(top) else hh * .7); ex, ey = cx + cr * .40 * k, fy - 2 - cr * .07; rx = W * .40; pool(C, ex, ey, rx, max(4, rx * .36), .25)
                    for u in np.linspace(0, 1, 9): pool(C, cx + (ex - cx) * u, fy - 2 + (ey - fy + 2) * u, max(2.5, fw * .4), max(2., fw * .22))
                else: rx = fw * .5 + min(12, hh * .13) * k; pool(C, cx + min(12, hh * .15) * k + 1, fy - 2 - rx * .06, rx, np.clip(rx * .30, 3, 15), .3)
            if t['foot'] and fw < 130 and kind != 'low': pool(F, cx + .5, fy - 2.2, fw / 2 + 2, np.clip(fw * .09, 2.2, 4.5))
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

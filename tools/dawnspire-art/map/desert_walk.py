"""The desert, walked through: python3 desert_walk.py OUT.gif [how tall the view is] [colours]"""
import sys; from desert_room import *
from PIL import Image
def path(step=4):
    """Where her feet are, a step's length apart: up the road, up the stairs, into the gate."""
    C = K.curve([(118 + 122, 1044 + D), (238, 905 + D)] + [p for p in WAY[3:12]] + [(244, 306), (244, 240), (244, 190), (244, 160)], .25); d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(C, axis=0).T))]); return np.stack([np.interp(np.arange(0, d[-1], step), d, C[:, i]) for i in (0, 1)], 1)
if __name__ == '__main__':
    out = sys.argv[1]; vh = int(sys.argv[2]) if len(sys.argv) > 2 else 632; nc = int(sys.argv[3]) if len(sys.argv) > 3 else 96; S = Desert(); P = path(); F = []; first = int(sys.argv[4]) if len(sys.argv) > 4 else 0
    y0 = None; to = None                                         # the view rests while she's inside it and glides on when she nears its top
    for t, (x, y) in enumerate(P[first:]):
        i = t + first; o = S.at(t, (int(round(x)), int(round(y)), i)); want = int(np.clip(round(y) - vh * .74, 0, H - vh))
        if y0 is None: y0 = to = want
        if y - y0 < vh * .34 and to >= y0: to = want
        if to < y0: y0 = max(to, y0 - min(24, 8 + 8 * (gl := gl + 1)))
        else: gl = 0
        F.append(o[y0:y0 + vh, 22:314].copy())
        if y < 172: break
    F += [F[-1]] * 6; px = np.concatenate([f[::3, ::3].reshape(-1, 3) for f in F[::12]]); q = Image.fromarray(px[:len(px) // 512 * 512].reshape(-1, 512, 3)).quantize(nc, method=Image.Quantize.MEDIANCUT, dither=0); pal = np.array(q.getpalette()[:nc * 3]).reshape(-1, 3); lut = {}
    I = [np.array(Image.fromarray(f).quantize(palette=q, dither=0)) for f in F]; O = [I[0]] + [np.where(b == a, nc, b).astype(np.uint8) for a, b in zip(I, I[1:])]; J = []       # what hasn't changed is left out
    for a in O: im = Image.fromarray(np.repeat(np.repeat(a, 2, 0), 2, 1), 'P'); im.putpalette(q.getpalette()[:nc * 3] + [0, 0, 0]); J.append(im)
    J[0].save(out, save_all=True, append_images=J[1:], duration=100, loop=0, optimize=False, disposal=1, transparency=nc); print(len(F), os.path.getsize(out) / 1e6, 'MB')
    np.save('/tmp/walk.npy', np.array(F[::20]))

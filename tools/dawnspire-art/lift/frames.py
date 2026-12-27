"""The name on the title: the same letters as before, cast in gold the way the card frames are, with a rule and a stone beside the small line.
   Everything else that's framed is made in the browser, by kit.js."""
import os, subprocess, io, numpy as np
from PIL import Image
from scipy import ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = HERE + '/../../../assets/img/game/logo.png'
def hx(s): return [int(s[i:i + 2], 16) for i in (0, 2, 4)]
def letters():
    """Where the letters are, from the first logo (its two light colours), as it stood in 0.6.12."""
    a = np.array(Image.open(io.BytesIO(subprocess.run(['git', '-C', HERE, 'show', 'a02e12c:assets/img/game/logo.png'], check=True, capture_output=True).stdout)).convert('RGBA')); return (a[..., 3] > 0) & (a[..., 0] > 200)
def logo():
    m = letters(); H, W = m.shape; o = np.zeros((H, W, 4), np.uint8); big = m.copy(); big[:18] = False; small = m & ~big; ys = np.where(big.any(1))[0]; t, b = ys.min(), ys.max()
    face = ['f6ecd0', 'f4e2ae', 'e8c878', 'd4a24c', 'b57c34', '8a5424']; side = np.zeros_like(big)
    for q in range(1, 5): side[q:] |= big[:H - q]
    side &= ~big; solid = big | side; line = nd.binary_dilation(solid, np.ones((3, 3))) & ~solid; o[line] = [*hx('17131c'), 255]
    for y, x in zip(*np.where(side)):
        up = next(q for q in range(1, 5) if big[y - q, x]); o[y, x] = [*hx(['', '63402c', '5c3418', '452b22', '2b1a18'][up]), 255]
    for y, x in zip(*np.where(big)):
        v = (y - t) / (b - t) * 4.6; q = int(v); f = v - q; q += int(f > .72 or (f > .34 and (x + y) % 2 == 0)); q = min(q, 4)
        if not big[y - 1, x]: q = 0
        elif not big[y, x - 1]: q = max(0, q - 1)
        elif not big[y, x + 1] or not big[y + 1, x]: q = min(5, q + 1)
        o[y, x] = [*hx(face[q]), 255]
    edge = nd.binary_dilation(small, np.ones((3, 3))) & ~small; o[edge & (o[..., 3] == 0)] = [*hx('17131c'), 255]; o[small] = [*hx('f6ecd0'), 255]
    xs = np.where(small.any(0))[0]; y = int(np.where(small.any(1))[0].mean()); put = lambda X, Y, c: o.__setitem__((Y, X), [*hx(c), 255])
    for s, x0 in ((-1, xs.min() - 7), (1, xs.max() + 7)):
        for i in range(30):
            X = x0 + s * i
            if i > 22 and i % 2: continue
            for d, c in ((-1, '17131c'), (0, 'e8c878' if i < 18 else 'b57c34'), (1, '17131c')): put(X, y + d, c)
        for dy in range(-3, 4):
            for dx in range(-3, 4):
                z = abs(dx) + abs(dy)
                if z < 4: put(x0 + dx, y + dy, '17131c' if z == 3 else 'f4e2ae' if z == 0 or (dy < 0 and dx <= 0) else 'b44a40' if dy <= 0 else '64202a')
    Image.fromarray(o).save(OUT, optimize=True)
if __name__ == '__main__': logo()

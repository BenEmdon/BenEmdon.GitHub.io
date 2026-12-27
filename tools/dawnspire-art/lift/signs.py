"""The little pictures on a fight's signs, drawn at the picture's own dots: 20 dots inside a dark line, light from the upper left.
python3 signs.py writes n-signs.png (one row, 26 across and 22 down each) and n-signs-2.png (the same, redrawn at twice the dots for when the picture steps far back)."""
import os, sys
import numpy as np
from PIL import Image, ImageDraw
from palette import RAMPS, LIGHTS, rgb
W, H = 26, 22
R = {k: [tuple(int(v) for v in c) for c in rgb(v)] for k, v in {**RAMPS, 'fire': '64202a b44a40 ff9a30 ffd048 fff4b0', 'steel': '3d4b60 7789a0 a0b0c0 cad6dc e4e0d2', 'spark': '8a5424 d4a24c e8c878 ffd048 fff4b0'}.items()}
INK = R['ink'][0]
yy, xx = np.mgrid[:H, :W]
def poly(*p, k=8):
    im = Image.new('L', (W * k, H * k)); ImageDraw.Draw(im).polygon([((x + .5) * k, (y + .5) * k) for x, y in p], fill=255); return np.array(im.resize((W, H), Image.BOX)) > 112
def disc(x, y, r, ry=None): return ((xx - x) / r) ** 2 + ((yy - y) / (ry or r)) ** 2 <= 1
def bar(x0, y0, x1, y1, w):
    d = np.hypot(x1 - x0, y1 - y0); u = ((xx - x0) * (x1 - x0) + (yy - y0) * (y1 - y0)) / d; v = np.abs((xx - x0) * (y1 - y0) - (yy - y0) * (x1 - x0)) / d; return (u >= -.4) & (u <= d + .4) & (v <= w / 2)
class Pic:
    def __init__(s): s.o = np.zeros((H, W, 4), np.uint8)
    def put(s, m, c):
        s.o[m] = (*c, 255); return s
    def solid(s, m, ramp, lo=0, hi=None, way=(1, .8), dark=0):
        """A shape filled from its lit corner to its shaded one, with a lit edge and a dark one."""
        r = R[ramp][lo:hi]; n = len(r); v = xx * way[0] + yy * way[1]; a, b = v[m].min(), v[m].max(); u = (v - a) / max(1e-6, b - a); i = np.clip(((1 - u) * (n - 1.2) + .1 - dark).round().astype(int), 0, n - 1)
        up = m & ~np.roll(np.roll(m, 1, 0), 0, 1); dn = m & ~np.roll(m, -1, 0); lf = m & ~np.roll(m, 1, 1); rt = m & ~np.roll(m, -1, 1)
        i = np.where((up | lf) & ~(dn | rt), np.minimum(n - 1, i + 1), np.where((dn | rt) & ~(up | lf), np.maximum(0, i - 1), i)); s.o[m] = np.concatenate([np.array(r)[i[m]], np.full((m.sum(), 1), 255)], 1); return s
    def done(s, line=INK):
        m = s.o[..., 3] > 0; e = np.zeros_like(m)
        for d, x in ((1, 0), (-1, 0), (1, 1), (-1, 1)): e |= np.roll(m, d, x)
        s.o[e & ~m] = (*line, 255); return s.o
def attack():
    p = Pic(); p.solid(poly((20.5, 1), (22, 1), (22, 3), (10.5, 14.5), (8, 12.2)), 'steel', 1); p.put(bar(20.5, 2.5, 9.6, 13.2, .7), R['steel'][4]); p.put(poly((21.6, 3), (10.6, 14), (11.2, 14.6), (22, 4)), R['steel'][0])
    p.solid(bar(6, 9.8, 12.4, 16.2, 2.6), 'gold', 1); p.solid(bar(8, 14.4, 4.6, 17.8, 2.4), 'wood', 1, 5); p.solid(disc(4, 18.4, 1.9), 'gold', 1); return p.done()
def block():
    p = Pic(); m = poly((4, 2.6), (13, 1), (22, 2.6), (21.6, 11), (18.6, 16.4), (13, 20.4), (7.4, 16.4), (4.4, 11)); n = poly((6, 4.4), (13, 3.2), (20, 4.4), (19.6, 10.8), (17.2, 15.2), (13, 18.2), (8.8, 15.2), (6.4, 10.8))
    p.solid(m, 'steel'); p.solid(n & (xx <= 13), 'blue', 2, 6); p.solid(n & (xx > 13), 'blue', 1, 4); p.put(bar(13, 4, 13, 18, .6) & n, R['blue'][5]); p.put(disc(13, 9.4, 2.4), R['gold'][3]); p.put(disc(12.5, 8.8, 1), R['gold'][5]); p.put(disc(13, 9.4, 2.4) & (yy > 10), R['gold'][1]); return p.done()
def power():
    p = Pic(); p.solid(poly((13, .8), (22.4, 10.4), (17, 10.4), (17, 20.4), (9, 20.4), (9, 10.4), (3.6, 10.4)), 'red', 1); p.put(poly((13, 4), (16, 7.2), (10, 7.2)), R['red'][5]); p.put(bar(11, 10, 11, 18.4, .8), R['red'][5]); return p.done()
def fire():
    p = Pic(); m = poly((13.4, .4), (16.6, 5), (18, 8), (19.6, 6), (21.6, 11.6), (20.6, 17), (17, 20.4), (9, 20.4), (5.2, 16.6), (4.6, 11), (6.6, 6.6), (8.6, 9), (10.8, 4.6)); n = poly((13.4, 7), (15.4, 11), (17.6, 11.4), (18, 16), (15.6, 19), (10.4, 19), (8, 15.6), (8.8, 11.6), (11, 12)); q = poly((13, 12.4), (15.4, 16), (14.6, 19), (11.4, 19), (10.6, 16))
    p.solid(m, 'red', 2, 5); p.put(m & disc(13, 14, 7.2, 8.4) & ~n, R['fire'][2]); p.put(n, R['fire'][3]); p.put(q, R['fire'][4]); return p.done(R['red'][0])
def ice():
    p = Pic(); m = poly((13, .6), (19, 7.4), (19, 13), (13, 20.6), (7, 13), (7, 7.4)); L = m & (xx <= 11.4); C = m & (xx > 11.4) & (xx < 15); D = m & (xx >= 15); p.solid(L, 'blue', 3); p.solid(C, 'blue', 4); p.solid(D, 'blue', 1, 4); top = m & (yy < 7.4); p.put(top & (xx > 13), R['blue'][3]); p.put(top & (xx <= 13), R['blue'][5]); p.put(bar(9, 8, 11, 8, .6) | bar(10, 9.6, 10, 12, .6), (228, 224, 210)); return p.done(R['blue'][0])
def lightning():
    p = Pic(); m = poly((13.6, .6), (20.4, .6), (15.8, 7.6), (20.6, 7.6), (8.4, 20.8), (11.6, 11.8), (6.4, 11.8)); p.solid(m, 'spark', 1); p.put(poly((13.8, 2), (16, 2), (11, 10.4), (8.8, 10.4)) & m, R['spark'][4]); return p.done(R['gold'][0])
def dark():
    p = Pic(); m = disc(12, 11, 9.2) & ~disc(16.4, 8.6, 7.2); p.solid(m, 'plum', 1); s = (20, 13)
    p.put(bar(21, 6, 21, 12, .8) | bar(18, 9, 24, 9, .8) | disc(21, 9, 1.2), R['gold'][5]); return p.done(R['plum'][0])
def growth():
    p = Pic(); m = poly((21.8, 1.4), (21.4, 8), (18, 14), (12, 17), (7, 16.4), (6, 11), (9, 5.6), (15, 2)); p.solid(m & (xx + yy < 23.4), 'leaf', 3); p.solid(m & (xx + yy >= 23.4), 'leaf', 2, 5); p.put(bar(20.6, 2.6, 4, 19.4, .8), R['leaf'][1])
    for a in (0, 3.4, 6.8): p.put((bar(17 - a, 6.4 + a, 17 - a, 3.2 + a, .6) | bar(17 - a, 6.4 + a, 20.2 - a, 6.4 + a, .6)) & m, R['leaf'][2])
    p.put(bar(6.6, 16.8, 3.6, 19.8, 1.4), R['wood'][3]); return p.done(R['leaf'][0])
def thorns():
    p = Pic(); xs = np.linspace(4, 22, 60); path = np.zeros((H, W), bool)
    for x in xs: path |= disc(x, 11 + np.sin((x - 4) / 18 * 6.0) * 4.2, 1.7)
    p.solid(path, 'leaf', 1, 6)
    for x, d in ((6, -1), (9.4, 1), (13, -1), (16, 1), (19.4, -1)):
        y = 11 + np.sin((x - 4) / 18 * 6.0) * 4.2; p.solid(poly((x - 2, y + d * 1.2), (x + 2, y + d * 1.2), (x + .6, y + d * 6.4)), 'sand', 2)
    return p.done(R['leaf'][0])
def heal():
    p = Pic(); p.solid(poly((9.4, 1.6), (16.6, 1.6), (16.6, 7.4), (22.4, 7.4), (22.4, 14.6), (16.6, 14.6), (16.6, 20.4), (9.4, 20.4), (9.4, 14.6), (3.6, 14.6), (3.6, 7.4), (9.4, 7.4)), 'leaf', 2); p.put(bar(11, 3.2, 11, 7.6, .8) | bar(5.4, 9, 10, 9, .8), R['leaf'][6]); return p.done(R['leaf'][0])
def stun():
    p = Pic()
    def star(x, y, r, ramp='spark'):
        q = [(x + np.sin(a) * (r if i % 2 == 0 else r * .44), y - np.cos(a) * (r if i % 2 == 0 else r * .44)) for i, a in enumerate(np.linspace(0, 2 * np.pi, 11)[:-1])]; p.solid(poly(*q), ramp, 1)
    star(13, 11.6, 8.4); star(4.6, 4.8, 3.6); star(21.8, 5, 3.2); return p.done(R['gold'][0])
def odd():
    p = Pic(); m = (disc(13, 7, 6.6) & ~disc(13, 7.2, 3)) & ~((xx < 12) & (yy > 7.6)); m |= poly((13, 9.6), (18.6, 9), (15.4, 13.4), (15.2, 15), (11.2, 15), (11.4, 12)); m |= disc(13.2, 18.6, 1.9); p.solid(m, 'plum', 2); return p.done(R['plum'][0])
def ult():
    p = Pic(); q = [(13 + np.sin(a) * (10 if i % 2 == 0 else 5.2), 11 - np.cos(a) * (10 if i % 2 == 0 else 5.2)) for i, a in enumerate(np.linspace(0, 2 * np.pi, 17)[:-1])]; m = poly(*q); p.put(m, R['fire'][1]); p.put(disc(13, 11, 6.2), R['fire'][2]); p.put(disc(13, 11, 4.4), R['fire'][3]); p.put(disc(12.6, 10.6, 2.4), R['fire'][4]); p.put(m & ~disc(13, 11, 6.2) & (xx + yy < 22), R['red'][4]); return p.done(R['red'][0])
def crush():
    p = Pic(); p.solid(bar(13, 10, 13, 20, 3), 'wood', 1, 6); p.solid(poly((4, 2.6), (22, 2.6), (22.6, 5), (22, 10.4), (4, 10.4), (3.4, 5)), 'stone', 1, 6); p.put(bar(5.6, 4, 17, 4, .7), R['stone'][6]); p.put(poly((10.8, 2.6), (15.2, 2.6), (15.2, 10.4), (10.8, 10.4)), R['gold'][2]); p.put(bar(11.4, 3, 11.4, 9.6, .7), R['gold'][4]); return p.done()
def pierce():
    p = Pic(); p.solid(bar(4.6, 19, 15.4, 8.2, 2.4), 'wood', 2, 6); p.solid(poly((22, 1), (20.6, 10.4), (17.6, 9.6), (14, 6), (13, 3)), 'steel', 0); p.put(bar(20.8, 2.4, 16.8, 6.6, .8), R['steel'][4]); p.put(bar(13.2, 7.4, 16.4, 10.6, 1.4), R['gold'][3]); return p.done()
def card():
    p = Pic(); p.solid(poly((8, 3), (20.4, 5.4), (17.6, 20), (5.2, 17.6)), 'sand', 1); p.solid(poly((9.4, 5), (18.4, 6.8), (16.2, 18), (7.2, 16.2)), 'blue', 1, 5); p.put(poly((12.9, 7.6), (15.4, 11.8), (12.6, 15.6), (10.2, 11.2)), R['gold'][4]); p.put(poly((12.9, 9.6), (14, 11.8), (12.7, 13.4), (11.6, 11.4)), R['gold'][2]); return p.done()
def call():
    p = Pic(); m = poly((20.6, 2), (22, 2.6), (22.4, 10), (22, 17.4), (20.6, 18), (15, 13.6), (7, 12.6), (5, 11.6), (5, 8.6), (7, 7.6), (15, 6.6)); p.solid(poly((8, 12), (11.6, 12.6), (12.4, 19), (9.4, 19)), 'wood', 1, 6); p.solid(m, 'gold', 1); p.put(m & (xx >= 20), R['gold'][1]); p.put(bar(8, 9, 17, 8, .8), R['gold'][5]); return p.done()
def page():
    p = Pic(); m = poly((6, 2), (15, 2), (20, 7), (20, 14), (17.6, 16), (19, 19.6), (11, 18.6), (9, 20), (6, 18)); p.solid(m, 'sand', 2); p.put(poly((15, 2), (20, 7), (15, 7)), R['sand'][1]); [p.put(bar(8, y, w, y, .8), R['wood'][3]) for y, w in ((6, 13), (9, 17), (12, 17), (15, 14))]; return p.done()
def up():
    p = Pic()
    for d in (-1, 1):
        for i, (a, b) in enumerate(((9.6, 3), (8.4, 7), (6, 11))): p.solid(poly((13 + d, 10 + i * 2.6), (13 + d * a, b), (13 + d * (a - 1.4), b + 4), (13 + d * 2, 15 + i * 1.6)), 'slate', 2 + (d < 0))
    return p.done()
def down():
    p = Pic(); p.solid(poly((13, 20.6), (22.4, 11), (17, 11), (17, 2), (9, 2), (9, 11), (3.6, 11)), 'sand', 1); p.put(poly((13, 17.4), (16, 14), (10, 14)), R['sand'][5]); return p.done()
def here():
    p = Pic(); p.solid(poly((1.4, 3), (24.6, 3), (13, 17.4)), 'red', 1, way=(.6, 1)); p.put(poly((5, 4.6), (18, 4.6), (16.8, 6), (6.2, 6)), R['red'][5]); return p.done()
ALL = [attack, ult, block, power, fire, ice, lightning, dark, growth, crush, pierce, thorns, heal, stun, odd, card, call, page, up, down, here]
def twice(o):
    """Twice the dots, with every corner looked at again: no block of four stays where a curve goes by."""
    g = o.astype(np.int64); c = np.where(g[..., 3] > 0, g[..., 0] << 16 | g[..., 1] << 8 | g[..., 2], -1); q = np.pad(c, 1, constant_values=-1); p, u, l, r, d = c, q[:-2, 1:-1], q[1:-1, :-2], q[1:-1, 2:], q[2:, 1:-1]
    out = np.empty((c.shape[0] * 2, c.shape[1] * 2), np.int64); out[::2, ::2] = np.where((l == u) & (l != d) & (u != r), u, p); out[::2, 1::2] = np.where((u == r) & (u != l) & (r != d), r, p); out[1::2, ::2] = np.where((d == l) & (d != r) & (l != u), l, p); out[1::2, 1::2] = np.where((r == d) & (r != u) & (d != l), r, p)
    a = np.zeros((*out.shape, 4), np.uint8); k = out >= 0; a[k] = np.stack([out >> 16 & 255, out >> 8 & 255, out & 255, np.full_like(out, 255)], -1)[k]; return a
if __name__ == '__main__':
    A = np.concatenate([f() for f in ALL], 1); to = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../assets/img/game/')
    Image.fromarray(A).save(to + 'n-signs.png', optimize=True); Image.fromarray(np.concatenate([twice(f()) for f in ALL], 1)).save(to + 'n-signs-2.png', optimize=True)
    bg = Image.new('RGBA', A.shape[1::-1], (234, 217, 180, 255)); bg.paste((27, 36, 51, 255), (A.shape[1] // 2, 0, A.shape[1], H)); bg.alpha_composite(Image.fromarray(A)); im = bg.resize((bg.width * 6, bg.height * 6), 0); o = Image.new('RGB', (im.width // 2, im.height * 2)); o.paste(im, (0, 0)); o.paste(im, (-im.width // 2, im.height)); o.save('/tmp/foes_signs.png'); print([f.__name__ for f in ALL], A.shape)

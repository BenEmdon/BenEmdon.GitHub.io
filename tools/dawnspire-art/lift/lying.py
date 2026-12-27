"""Becalyn asleep on the ground: his own falling pose (sheet 10), laid over, her eyes shut and her hair spread out by hand."""
from biglift import *
from PIL import Image
def laid(box=(1378, 99, 1686, 587), turn=72, squash=.84, d=4.8, k=60):
    """The pose turned before it's put on dots, at the sheet's own fineness, a little flatter because you look down at her."""
    a = sheet('10'); b = bare_of('10'); x0, y0, x1, y1 = box; p = 20; P = np.asarray(a[y0 - p:y1 + p, x0 - p:x1 + p])[..., :3].astype(np.uint8); B = np.asarray(b[y0 - p:y1 + p, x0 - p:x1 + p]).copy(); l, n = nd.label(~B); z = nd.sum(~B, l, range(n + 1)); z[0] = 0; B[l != z.argmax()] = True
    q = [Image.fromarray(i[:, ::-1]).rotate(turn, Image.NEAREST, expand=True) for i in (P, (~B * 255).astype(np.uint8))]; w, h = q[0].size; P, B = [np.array(i.resize((w, int(h * squash)), 0)) for i in q]; B = B < 128; ys, xs = np.where(~B); s = (slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1)); P, B = P[s], B[s]
    cols, near = few(P[~B].astype(float), k); ne = np.zeros(B.shape, int); ne[~B] = near; w, h = int(np.ceil(P.shape[1] / d)), int(np.ceil(P.shape[0] / d)); V = vote(P, B, ne, len(cols), d, 0, 0, 0, 0, w, h, 1.15, lab(cols)[:, 0]); o = np.zeros((h, w, 4), np.uint8); m = V[..., -1] < .5; o[m, :3] = np.round(cols[V[..., :-1].argmax(-1)[m]]); o[m, 3] = 255
    return trim(tidy(magenta(rimfix(o), '10')))
SKIN, SHADE, INK, H = 'ffdba8', 'f8c094', '4c2020', ('4c2020', '702a2c', '8c3c30', 'b8623c', 'd88048')
def asleep():
    f = laid(); o = np.zeros((f.shape[0] + 8, f.shape[1] + 12, 4), np.uint8); X, Y = 12, 1
    cx, cy = 27, 18; yy, xx = np.mgrid[:o.shape[0], :o.shape[1]]; r = np.hypot(xx - cx, yy - cy); th = np.degrees(np.arctan2(yy - cy, cx - xx)) + 7 * np.sin(r / 5.5)   # her hair in one piece on the ground: 0 is straight out from the crown, 90 is towards you
    tip = 19 + 7 * np.clip(th / 80, 0, 1) + 3.4 * np.abs(((th + 6) / 13) % 1 * 2 - 1) - 2.6 * np.sin(th / 9.); m = (th > -4) & (th < 96) & (r < tip); t = .5 + .34 * np.sin(th / 3.1 + 1.2 * np.sin(r / 6)) + .22 * np.sin(th / 1.4 + 2) - .012 * (r - 14); o[m] = np.array([hexc(c) for c in H])[np.clip((t * 4.2 + .8).astype(int), 1, 4)][m]; e = m & ~nd.binary_erosion(m); o[e] = hexc(H[0])
    m = f[..., 3] > 0; o[Y:Y + f.shape[0], X:X + f.shape[1]][m] = f[m]
    s = lambda c, *at: [o.__setitem__((y + Y, x + X), hexc(c)) for x, y in at]
    s(SKIN, *[(x, y) for x in range(14, 23) for y in range(9, 19) if not (x < 16 and y < 11) and not (x > 21 and y > 17)], (13, 12), (13, 13), (22, 9)); s(SHADE, (15, 11), (14, 13), (13, 14), (14, 18), (15, 19), (22, 17), (23, 15), (23, 12), (19, 14), (20, 13))
    s(INK, (18, 9), (18, 10), (17, 11), (16, 15), (16, 16), (15, 17)); s('8c5040', (17, 8), (16, 12), (15, 14), (14, 18)); s('f0a080', (20, 10), (20, 11), (18, 17), (18, 18)); s('b85c4c', (21, 13), (21, 14), (21, 15))
    return o
if __name__ == '__main__': show([asleep()], '/tmp/lay.png', up=8, cols=1, bg=(160, 130, 100)); print(check(asleep(), 'asleep'))

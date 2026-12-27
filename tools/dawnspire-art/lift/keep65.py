"""The twelve keepsakes of picture 65, which he drew at twenty dots, drawn again at the size of the ones in 66: his shapes and colours, more turns to the light, one dark line round each."""
import numpy as np
from scipy import ndimage as nd
from lift import hexc
from move import BAYER, poly
from palette import RAMPS
from sculpt import bez
S = 30
class Bit:
    def __init__(s, w=30, h=30): s.w, s.h = w, h; s.o = np.zeros((h, w, 4), np.uint8); s.Y, s.X = np.mgrid[0:h, 0:w].astype(float); s.B = (np.tile(BAYER, (h // 4 + 1, w // 4 + 1))[:h, :w] + .5) / 16 - .5
    def lay(s, m, v, ink, check=.35, line=None):
        """m: where, v: how light 0 to 1, ink: dark to light. line: a dark edge of its own where it lies on something."""
        ink = ink.split() if isinstance(ink, str) else ink; m = m & True; v = np.broadcast_to(v, m.shape); K = len(ink); t = np.clip(np.floor(np.clip(v, 0, .999) * K + s.B * check), 0, K - 1).astype(int); s.o[m] = np.array([hexc(c) for c in ink], np.uint8)[t][m]
        if line: s.o[m & ~nd.binary_erosion(m, border_value=0)] = hexc(line)
        return s
    def ell(s, x, y, rx, ry=None, d=0): a = np.radians(d); u, v = s.X - x, s.Y - y; ry = ry or rx; return ((u * np.cos(a) + v * np.sin(a)) / rx) ** 2 + ((v * np.cos(a) - u * np.sin(a)) / ry) ** 2 <= 1
    def ball(s, x, y, rx, ry=None, k=.55, l=(-.5, -.62)): ry = ry or rx; u, v = (s.X - x) / rx, (s.Y - y) / ry; z = np.sqrt(np.clip(1 - u * u - v * v, 0, 1)); return np.clip(k * (u * l[0] + v * l[1]) + .5 * z + .12, 0, 1)
    def pg(s, *p): return poly((s.h, s.w), *p)
    def tube(s, pts, r):
        P = np.array(bez([(x, y, 0) for x, y in pts], 12))[:, :2]; D = np.hypot(s.X[..., None] - P[:, 0], s.Y[..., None] - P[:, 1]); i = D.argmin(-1); d = D.min(-1); return d <= r, np.clip(.62 - ((s.X - P[i, 0]) * .5 + (s.Y - P[i, 1]) * .62) / r * .42, 0, 1)
    def dot(s, c, *at): 
        for x, y in at: s.o[y, x] = hexc(c)
        return s
    def done(s, soft=()):
        """The line round it, in the dark of whatever it goes round."""
        on = s.o[..., 3] > 0; p = np.pad(s.o, ((1, 1), (1, 1), (0, 0))); on = p[..., 3] > 0; out = nd.binary_dilation(on) & ~on; i = nd.distance_transform_edt(~on, return_distances=False, return_indices=True); near = p[i[0], i[1]][..., :3].astype(float); q = p.copy()
        r, g, b = near[..., 0], near[..., 1], near[..., 2]; hot = r > b + 22; grn = g > np.maximum(r, b) + 4; pur = (b > g + 14) & (r > g + 6)
        for y, x in zip(*np.where(out)): q[y, x] = hexc('18261f' if grn[y, x] else '201830' if pur[y, x] else '2b1a18' if hot[y, x] else '1b2433')
        ys, xs = np.where(q[..., 3] > 0); return q[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
RED = '64202a 8e2f32 b44a40 cf7460 e2a48c'; GOLD = '5c3418 8a5424 b57c34 d4a24c e8c878 f4e2ae'; WOOD = '2b1a18 452b22 63402c 855a3a a67a50'; STEEL = '3d4b60 566680 7789a0 a0b0c0 cad6dc e4e0d2'; CREAM = '8f7a5e b59c78 d3bd94 ead9b4 f6ecd0'; ICE = '3a5282 587aa8 86a6c8 b8cfde cad6dc'; LEAFY = '263d2c 3a5a38 567a48 7c9c5c'
def mug():
    b = Bit(32, 38); X, Y = b.X, b.Y; h1 = b.ell(23.5, 23.5, 7, 7.6) & ~b.ell(23.2, 23.5, 3.6, 4.4) & (X > 19); b.lay(h1, .75 - (Y - 16) / 26 - np.abs(np.hypot((X - 23.5) / 7, (Y - 23.5) / 7.6) - .76) * 1.2, RED)
    body = ((X >= 1) & (X <= 22) & (Y >= 14) & (Y <= 33)) & ~((Y > 30) & (np.abs(X - 11.5) > 10.6 - (Y - 30) * .9)) | b.ell(11.5, 14, 10.6, 3.4); u = (X - 11.5) / 10.6; b.lay(body, .78 - .62 * np.clip((u + .55), 0, 2) ** 1.4 * .5 - .25 * np.clip(-u - .75, 0, 1) - (Y - 14) / 90, RED)
    b.lay(b.ell(11.5, 14, 10.6, 3.5), .8 - (X - 1) / 60, 'cf7460 e2a48c f0c09c fbe0c4'); b.lay(b.ell(11.5, 14.2, 8.8, 2.4), .75 - (Y - 12) / 7 + (X - 11) / 40, '2b1a18 452b22 63402c'); b.lay(b.ell(11.8, 15, 7, 1.4), .5, '63402c')
    for x, y0 in ((6, 7), (11, 5), (16, 8)):
        for j in range(y0 - 5 if x == 11 else y0 - 4, y0 + 3): i = x + int(round(1.3 * np.sin((j - y0) * 1.05 + x))); b.o[max(0, j), i] = hexc('a0b0c0' if j < y0 else 'cad6dc'); b.o[max(0, j), i + 1] = hexc('7789a0' if j < y0 else 'a0b0c0')
    return b.done()
def thimble():
    b = Bit(24, 26); X, Y = b.X, b.Y; hw = 6.2 + (Y - 3) * .13; body = (np.abs(X - 11.5) <= hw) & (Y >= 4) & (Y <= 21) | b.ell(11.5, 4.6, 6.3, 3); u = (X - 11.5) / hw; v = .74 - .5 * np.abs(u + .3) ** 1.5 - .12 * (u > .5); b.lay(body, v, STEEL)
    pit = body & (Y > 5) & (Y < 15) & ((X.astype(int) + (Y.astype(int) // 2) * 2) % 4 == 0) & (Y.astype(int) % 2 == 0); b.lay(pit, v - .34, STEEL); pit2 = np.roll(pit, 1, 0) & body; b.lay(pit2, v + .16, STEEL); b.lay(b.ell(11, 4.4, 4.6, 1.7), .82, STEEL)
    b.lay((np.abs(X - 11.5) <= hw) & (Y == 16), v - .3, STEEL); rim = b.ell(11.5, 21.4, 10, 3) & (Y > 19); b.lay(rim, .92 - np.abs(X - 8) / 22 - (Y - 20) * .13, STEEL); return b.done()
def copper():
    b = Bit(26, 30); X, Y = b.X, b.Y; t, v = b.tube([(5, 24), (3, 19), (4, 15)], 2.2); b.lay(t, v, GOLD, line='5c3418'); b.lay(b.ell(12, 21, 8, 7.4), b.ball(12, 21, 8, 7.4), GOLD, line='5c3418'); b.lay(b.ell(17, 22.5, 3.4, 6), b.ball(17, 22, 3.4, 6), GOLD, line='5c3418'); 
    for x in (8, 14.5, 20): b.lay(b.ell(x, 27, 3, 1.9), b.ball(x, 27, 3, 1.9) + .1, GOLD, line='5c3418')
    for p in (((7, 9), (7.5, 1.5), (12, 5)), ((21, 9), (20.5, 1.5), (16, 5))): b.lay(b.pg(*p), .55 - (X - 7) / 60, GOLD, line='5c3418')
    b.lay(b.ell(14, 9.4, 7.6, 6.2), b.ball(14, 9.4, 7.6, 6.2) + .05, GOLD, line='5c3418'); b.lay((np.abs(Y - 15.4 - .06 * (X - 14) ** 2 * -1) < 1) & (np.abs(X - 14) < 6), .6 - (X - 14) / 20, RED); b.dot('f4e2ae', (13, 17), (14, 17), (13, 18)).dot('b57c34', (14, 18))
    b.dot('2b1a18', (10, 9), (11, 10), (12, 9), (16, 9), (17, 10), (18, 9), (14, 12), (13, 13), (15, 13)).dot('8a5424', (6, 11), (8, 12), (20, 12), (22, 11)); return b.done()
def coin():
    b = Bit(30, 30); X, Y = b.X, b.Y; d = np.hypot(X - 14, Y - 14); b.lay(d < 13.6, .5 - ((X - 14) + (Y - 14)) / 40, GOLD); ring = (d > 9.6) & (d < 12.4); b.lay(ring, .72 - ((X - 14) + (Y - 14)) / 34, GOLD)
    a = np.degrees(np.arctan2(Y - 14, X - 14)); b.lay(ring & (np.abs(d - 11) < 1) & (np.abs((a % 20) - 10) < 4), .95 - ((X - 14) + (Y - 14)) / 60, GOLD); b.lay(d < 9.6, .46 + ((X - 14) + (Y - 14)) / 60, GOLD); b.lay((d < 9.7) & (d > 8.7) & (X + Y < 27), .1, GOLD)
    for i, (x, y) in enumerate(((11, 10.6), (17, 10.6), (11, 16), (17, 16))): b.lay(b.ell(x, y, 3.3, 3), b.ball(x, y, 3.4, 3) + .12, LEAFY, line='263d2c')
    b.dot('a4ba7a', (10, 9), (16, 9), (10, 15), (16, 15)).dot('263d2c', (14, 12), (14, 13), (14, 14), (14, 19), (14, 20), (13, 21)); return b.done()
def lens():
    b = Bit(30, 30); X, Y = b.X, b.Y; t, v = b.tube([(17, 17), (21, 21), (26, 26)], 2.5); b.lay(t, v, '452b22 855a3a b87050 dc9a74', line='2b1a18'); b.lay((np.hypot(X - 18.4, Y - 18.4) < 2.4), .6, GOLD); d = np.hypot(X - 10.6, Y - 10.6); b.lay(d < 10.4, .72 - ((X - 10) + (Y - 10)) / 34, WOOD + ' c49c70'); b.lay(d < 7.9, .1, WOOD)
    b.lay(d < 7, .58 + ((X - 10) + (Y - 10)) / 44, '587aa8 86a6c8 b8cfde cad6dc'); b.lay((d < 6) & (np.abs(X + Y - 15.5) < 1.6) & (X < 12) & (Y < 13), .9, 'cad6dc f6ecd0'); b.lay((d < 6.4) & (np.abs(X + Y - 19.4) < .7) & (X < 13), .8, 'cad6dc'); return b.done()
def slippers():
    b = Bit(32, 26); X, Y = b.X, b.Y; P = '5a2c44 86485e b47080 d8a0a0 f0ccc0'
    for x, y, rx, ry, d in ((21, 6.5, 6, 5, 20), (7.5, 11.5, 7, 6, -20), (25, 12.5, 6.4, 5.6, 30), (15.5, 17.5, 8, 5.8, -4)): b.lay(b.ell(x, y, rx, ry, d), b.ball(x, y, rx, ry), P, line='5a2c44')
    t, v = b.tube([(6, 2.5), (12, 7), (19, 11), (26, 15)], 2.1); b.lay(t, v + .22, 'b47080 d8a0a0 f0ccc0 fbe0c4', line='86485e'); b.lay(b.ell(16, 9.4, 3, 2.6), b.ball(16, 9.4, 3, 2.6) + .3, 'b47080 d8a0a0 f0ccc0 fbe0c4', line='86485e'); return b.done()
def shell():
    b = Bit(32, 30); X, Y = b.X, b.Y; t, v = b.tube([(12, 25), (20, 26), (28, 23)], 3); b.lay(t, v + .1, CREAM, line='6b5a48'); cx, cy = 13.5, 13; dx, dy = X - cx, Y - cy; d = np.hypot(dx, dy); a = np.arctan2(dy, dx) / (2 * np.pi); k = d / 5.1 - a; f = k - np.floor(k); m = d < 13; inks = '452b22 855a3a a67a50 c49c70 dcc096 ead9b4'
    b.lay(m, .30 + .62 * np.sin(np.clip(f, 0, 1) * np.pi) ** .8 - ((dx + dy) / 46), inks); b.lay(m & (f < .13), .02, inks); b.lay(m & (f > .3) & (f < .7) & ((np.degrees(np.arctan2(dy, dx)) % 24) < 6) & (d > 5), .42 - (dx + dy) / 50, inks); return b.done()
def matchbox():
    b = Bit(32, 32); X, Y = b.X, b.Y
    for (x0, y0), (x1, y1) in (((17, 12), (24, 3)), ((20, 14), (27, 6)), ((23, 16), (29.5, 10))): t, v = b.tube([(x0, y0), ((x0 + x1) / 2, (y0 + y1) / 2), (x1, y1)], 1.1); b.lay(t, v + .2, CREAM); b.lay(b.ell(x1, y1, 2.4, 2.4), b.ball(x1, y1, 2.4) + .1, RED, line='64202a')
    b.lay(b.pg((1, 15), (13, 27), (13, 31), (1, 20)), .3 + (Y - 15) / 60, WOOD, line='2b1a18'); [b.lay(b.pg((2, 16.5 + i), (12, 27 + i), (12, 27.6 + i), (2, 17 + i)), .75, WOOD) for i in (1, 3)]
    b.lay(b.pg((13, 27), (27, 14), (27, 18), (13, 31)), .52, RED, line='64202a'); b.lay(b.pg((1, 15), (14, 3), (27, 14), (13, 27)), .75 - (X + Y - 20) / 70, CREAM, line='855a3a'); b.lay(b.pg((5, 15), (14, 7), (23, 14.4), (13, 23)), .62 - (X + Y - 24) / 50, RED); t = b.pg((12, 12), (15, 12), (15, 18), (12, 18)); b.lay(b.ell(14, 15, 2.6, 3.4), .8, CREAM); b.dot('b44a40', (14, 14), (14, 15), (13, 16), (14, 16)); return b.done()
def cube():
    b = Bit(28, 30); X, Y = b.X, b.Y; top = b.pg((1, 7), (13, 1), (26, 7), (14, 13)); lf = b.pg((1, 7), (14, 13), (14, 28), (1, 21)); rt = b.pg((14, 13), (26, 7), (26, 21), (14, 28)); b.lay(lf, .62 - (Y - 8) / 60 + (X - 4) / 70, ICE); b.lay(rt, .34 - (Y - 14) / 80 + (X - 14) / 60, ICE); b.lay(top, .82 - (X - 2) / 90, ICE)
    e = lambda p, c, r=.7: b.lay(b.tube(p, r)[0], .9, c); e([(1, 7), (7, 10), (14, 13)], 'e4e0d2'); e([(14, 13), (20, 10), (26, 7)], 'cad6dc'); e([(14, 13), (14, 20), (14, 27)], 'e4e0d2'); e([(17, 24), (20, 19), (23, 14)], '86a6c8'); e([(18, 25), (21, 21)], '86a6c8', .6); e([(4, 12), (4, 17)], 'e4e0d2'); e([(6, 12), (8, 17), (7, 21)], 'b8cfde', .6)
    b.dot('f6ecd0', (9, 5), (10, 5), (10, 6), (17, 8)).dot('cad6dc', (9, 22), (10, 23), (20, 15)); return b.done()
def thread():
    b = Bit(32, 27); X, Y = b.X, b.Y; C = '3c141c 63402c 8e2f32 b44a40 cf7460 e2a48c'
    t, v = b.tube([(20, 21), (26, 21), (28.5, 16)], 1.7); b.lay(t, v, C, line='3c141c')
    for i in range(6, -1, -1):
        y = 7 + i * 2.1; m = b.ell(13.5, y, 12.6, 5.6) & ~b.ell(13.5, y - 1.7, 11, 4.4); front = m & (Y >= y); b.lay(front, .86 - np.abs(X - 9) / 24 - (Y - y - 3.4) * .1 * 0, C); b.lay(front & ~np.roll(front, -1, 0) & (Y > y), .02, C)
    b.lay(b.ell(13.5, 7, 12.6, 5.7), .84 - np.abs(X - 8) / 26, C, line='3c141c'); b.lay(b.ell(13.5, 7.2, 10.4, 4.2), .3, C); b.lay(b.ell(13.5, 7.2, 9.8, 3.8) & ~b.ell(13.5, 8, 8.2, 2.9), .78 - np.abs(X - 17) / 26, C); b.lay(b.ell(13.5, 8, 8, 2.8), .0, '17131c 2b1a18'); b.lay(b.ell(13.5, 9.6, 6.4, 1.5), .3, '3c141c 63402c'); return b.done()
def thistle():
    b = Bit(32, 34); X, Y = b.X, b.Y; t, v = b.tube([(16, 18), (15.4, 25), (12, 32)], 1.6); b.lay(t, v, LEAFY)
    for s in (-1, 1):
        c = 16; L = lambda *p: b.pg(*[(c + s * x, y) for x, y in p]); b.lay(L((1, 27), (5, 23), (9, 23), (10, 18), (13, 20), (14.6, 16), (15, 22), (12, 25), (12, 27), (8, 28), (4, 30)), .62 - s * .12 - (Y - 20) / 40, LEAFY, line='263d2c'); t, v = b.tube([(c + s * 1, 27.6), (c + s * 7, 25.6), (c + s * 13, 20)], .7); b.lay(t, .95, '7c9c5c')
    P = '38284c 57406e 7c6290 a68cb0 ccb8cc'
    for i, a in enumerate(np.linspace(-78, 78, 13)): r = np.radians(a); l = 14 - abs(a) / 34; x1, y1 = 16 + np.sin(r) * l * 1.05, 16 - np.cos(r) * l; t, v = b.tube([(16 + np.sin(r) * 3, 15), ((16 + x1) / 2 + np.sin(r), (15 + y1) / 2), (x1, y1)], 1.15); b.lay(t, (.4 if i % 2 else .66) - a / 420 + np.clip((8 - Y) / 30, 0, .2), P)
    b.lay(b.ell(16, 17.6, 5, 4.2), b.ball(16, 17.6, 5, 4.2), LEAFY + ' a4ba7a', line='263d2c'); b.dot('263d2c', (13, 17), (15, 18), (17, 17), (19, 18), (14, 20), (16, 20), (18, 20)).dot('a4ba7a', (14, 16), (16, 16)); return b.done()
def candle():
    b = Bit(22, 34); X, Y = b.X, b.Y; body = (np.abs(X - 10.5) <= 7.6) & (Y >= 14) & (Y <= 30) | b.ell(10.5, 30, 7.6, 2) | b.ell(10.5, 14, 7.6, 2.6); u = (X - 10.5) / 7.6; b.lay(body, .84 - .5 * np.clip(u + .35, 0, 2) ** 1.5 - .3 * np.clip(-u - .7, 0, 1) - (Y - 14) / 80, CREAM)
    for x, y, r in ((4, 19, 1.7), (8, 22.5, 1.6), (15.6, 18, 1.7)): b.lay((np.abs(X - x) < r) & (Y > 13) & (Y < y) | b.ell(x, y, r, 1.9), .95 - (X - x) * .14 - (x > 12) * .2, CREAM); b.lay((np.abs(X - x - r) < .6) & (Y > 15) & (Y < y + 1), .3, CREAM)
    b.lay(b.ell(10.5, 14, 6.4, 1.8), .52 + (X - 10) / 40, CREAM); b.lay((np.abs(X - 10.5) < 1) & (Y > 9) & (Y < 14.5), 0, '2b1a18')
    for w, h, c in ((3.4, 11, 'ff9a30'), (2.5, 8.4, 'ffd048'), (1.3, 5, 'fff4b0')): t = (11.6 - Y) / h; b.lay((np.abs(X - 10.5 - .5 * np.sin(t * 4)) < w * np.sqrt(np.clip(np.sin(np.clip(t, 0, 1) ** .6 * np.pi), 0, 1))) & (t > 0) & (t < 1), 0, c)
    return b.done()
ALL12 = dict(mug=mug, thimble=thimble, copper=copper, coin=coin, lens=lens, slippers=slippers, shell=shell, matchbox=matchbox, cube=cube, thread=thread, thistle=thistle, candle=candle)
if __name__ == '__main__':
    from lift import show; K = {k: f() for k, f in ALL12.items()}; print({k: v.shape[:2] for k, v in K.items()}); show(list(K.values()), '/tmp/mon_k65.png', 8, (60, 64, 80), 6)

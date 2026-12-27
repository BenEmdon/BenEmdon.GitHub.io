"""The hand pass: what comes off the sheet too small to read is drawn on the dots. Everything is placed from the middle of the head (x) and the chin (y), in dots of the 90 size; `s` makes it the near size. Colours are only ever the shared ones."""
import json, os
import numpy as np
from PIL import Image, ImageDraw
from lift import hexc
from scipy import ndimage as nd
STEEL = 'f8f0e8 dcd4d0 b6afb2 8f8a90 65616a'; WOOD = '9c7050 74503a 503428 38241e'; SILVER = 'fff8ee dcd4d0 a8a2a8 746e78'; SKIN = {'tan': 'fcd4a0 e8b080 c88050 984c30', 'fair': 'fff0dc f8d8b8 e8b08c c47c60'}; CLOTH = 'fff8ee f0dcc8 d0b09c a07c70'; LEATHER = 'a8602c 80421e 5a2c18 3a1c14'; TEAL = '58a89c 3a8c84 28706e 1c545a 143c48'; LINE = '1c1820'
class Pen:
    def __init__(self, o, up, half, s, cols): self.o, self.up, self.half, self.s = np.pad(o, ((6, 6), (16, 16), (0, 0))), up + 6, half + 16, s; H, W = self.o.shape[:2]; Y, X = np.mgrid[:H, :W]; self.x, self.y = (X - self.half) / s, (Y - self.up) / s; self.cols = None if cols is None else np.array(cols, float); self.done = np.zeros((H, W), bool); self.memo = {}
    def c(self, h):
        if h not in self.memo:
            from charsys import cie
            p = np.array(hexc(h)[:3], float); self.memo[h] = p if self.cols is None else self.cols[((cie(self.cols) - cie(p[None])) ** 2).sum(-1).argmin()]
        return self.memo[h]
    def ink(self, k, h):
        self.o[k, :3] = self.c(h); self.o[k, 3] = 255; self.done |= k
    def rub(self, k): self.o[k] = 0
    def area(self, *p):
        z = 8; H, W = self.o.shape[:2]; i = Image.new('1', (W * z, H * z)); ImageDraw.Draw(i).polygon([((self.half + a * self.s + .5) * z, (self.up + b * self.s + .5) * z) for a, b in p], fill=1); return np.array(i).reshape(H, z, W, z).mean((1, 3)) >= .5
    def has(self): return self.o[..., 3] > 0
    def edge(self, k, h=LINE, where=None):
        """One dark dot round a shape."""
        r = nd.binary_dilation(k, [[0, 1, 0], [1, 1, 1], [0, 1, 0]]) & ~k; self.ink(r if where is None else r & where, h)
    def tone(self, k, v, ramp):
        r = ramp.split(); i = np.clip(((.5 - v * .5) * len(r)).astype(int), 0, len(r) - 1)
        for j, h in enumerate(r): self.ink(k & (i == j), h)
    def stroke(self, pts, r, ramp, line=LINE, where=None, ends=True, r1=None):
        """A round bar along a path, lit from the upper left."""
        best = np.full(self.x.shape, 99.); v = np.zeros(self.x.shape); r1 = r if r1 is None else r1; L = [np.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(pts, pts[1:])]; tot = sum(L); at = 0
        for (a, b), l in zip(zip(pts, pts[1:]), L):
            dx, dy = b[0] - a[0], b[1] - a[1]; t = np.clip(((self.x - a[0]) * dx + (self.y - a[1]) * dy) / max(l * l, 1e-6), 0, 1); ex, ey = self.x - a[0] - t * dx, self.y - a[1] - t * dy; rr = r + (r1 - r) * (at + t * l) / max(tot, 1e-6); d = np.hypot(ex, ey) / rr; q = d < best; best = np.where(q, d, best); v = np.where(q, (-ex * .78 - ey * .62) / rr, v); at += l
        k = best <= 1.02; k = k if where is None else k & where
        if line: self.edge(k, line, where)
        self.tone(k, v, ramp); return k
    def fill(self, pts, ramp, v=None, line=LINE, where=None):
        k = self.area(*pts); k = k if where is None else k & where
        if line: self.edge(k, line, where)
        self.tone(k, np.zeros(k.shape) if v is None else v, ramp); return k
    def art(self, x, y, rows, ink):
        """Dots by hand; x and y in the figure's measure, the drawing itself dot for dot."""
        x0, y0 = int(round(self.half + x * self.s)), int(round(self.up + y * self.s))
        for j, r in enumerate(rows):
            for i, ch in enumerate(r):
                if ch in ink: self.o[y0 + j, x0 + i, :3] = self.c(ink[ch]); self.o[y0 + j, x0 + i, 3] = 255; self.done[y0 + j, x0 + i] = True
                elif ch == '-': self.o[y0 + j, x0 + i] = 0
def book(w, h, star):
    """An open book seen from the back: dark blue covers with a gold rim and a star on each, the cream pages fanned above, a gold chain below."""
    W = 2 * w + 3; a = [['.'] * W for _ in range(h + 13)]; mid = w + 1; t = 3 if w < 10 else 4
    def p(x, y, c):
        if 0 <= x < W and 0 <= y < len(a): a[y][x] = c
    for x in range(1, w + 1):                      # pages: two soft hills falling to the spine
        top = 1 + (0 if 2 <= x <= w - 3 else 1 if x < 2 else x - (w - 3)); top = min(top, t)
        for y in range(top, t + 1): p(x, y, 'q' if (x % 3 == 0 and y > top) else 'p'); p(W - 1 - x, y, 'q' if (x % 3 == 0 and y > top) or x == w else 'p')
        p(x, top - 1, 'k'); p(W - 1 - x, top - 1, 'k')
    for y in range(t, t + h):                      # covers
        for x in range(1, w + 1):
            rim = y in (t, t + h - 1) or x == 1; c = 'g' if rim else 'u' if (y - t) + x < (w + h) * .55 else 'v'; p(x, y, c); p(W - 1 - x, y, 'o' if rim else 'v' if (y - t) - x < h * .2 else 'n')
        p(0, y, 'k'); p(W - 1, y, 'k')
    p(0, t - 1, 'k'); p(W - 1, t - 1, 'k')
    for x in range(1, W - 1): p(x, t + h, 'k')
    for y in range(t - 1, t + h): p(mid, y, 'g' if (y - t) % 3 == 1 else 'k')
    for y in range(t, t + h): p(mid - 1, y, 'n') if y not in (t, t + h - 1) else 0
    for j, r in enumerate(star):
        for i, ch in enumerate(r):
            if ch != '.': n = len(r); y = t + (h - len(star) + 1) // 2 + j; p(1 + (w - n + 1) // 2 + i, y, ch); p(mid + 1 + (w - n) // 2 + i, y, 'g' if ch == 'G' else ch)
    n = 3 if w < 10 else 5                         # the chain
    for x in range(3, W - 3): y = t + h + 1 + int(round(n * (1 - ((x - mid) / (mid - 3.)) ** 2))); p(x, y, 'g' if x % 2 else 'o')
    b = [['.'] * W for _ in range(len(a) + 3)]     # it lies open: the outer corners stand higher than the spine
    for x in range(W):
        d = 2 - int(round(abs(x - mid) / w * 2.4)) if x != mid else 2
        for y in range(len(a)): b[max(0, y + d)][x] = a[y][x] if a[y][x] != '.' else b[max(0, y + d)][x]
    return [''.join(r) for r in b]
BOOKINK = dict(k='14121e', p='fff0d4', q='d8b488', g='e0a83c', o='a86c24', u='3c4c84', v='28346a', n='1c2448', G='ffd45c')
HEART = ['.kkk.kkk.', 'kabbkaaak', 'kabaaaaak', 'kaaaaaadk', '.kaaaadk.', '..kaadk..', '...kdk...', '....k....']; HEARTINK = dict(k='6c1430', a='e8587c', b='ffc0cc', d='b83c5c')
LANTERN = ['...kkk...', '..k...k..', '..k...k..', '...kgk...', '..kGggk..', '.kGGggok.', 'kkkkkkkkk', '.kYkYkok.', '.kWkWkYk.', '.kWkWkYk.', '.kYkYkok.', 'kkkkkkkkk', 'kGGggggok', '.kkkkkkk.']; HERS = dict(k='3a2010', g='b06a24', G='e8a03c', o='7a4418', Y='ffb83c', W='fff4c0', O='e07c24'); LAMPINK = dict(k='3a281c', g='a8803c', G='e0b860', o='74502a', Y='ffd45c', W='fffaf0')
def staff(p, head, tilt, path, more=()):
    """Dark wood with a silver fork that closes round a blue stone."""
    for q, w in [(path, None)] + list(more): p.stroke(q, 1.05, WOOD, where=w)
    x, y = head; ring = [(x + 1.2 * tilt, y + 6), (x - 3.6, y + 3.2), (x - 4.6, y - .8), (x - 3, y - 4.2), (x, y - 6), (x + 3.2, y - 4), (x + 4.4, y - .4), (x + 3, y + 3), (x + 1.2 * tilt, y + 6)]
    p.rub(p.area(*ring)); p.stroke(ring, .95, SILVER); r = p.s
    d = np.abs(p.x - x) / 2.3 + np.abs(p.y - y) / 3.2; k = d <= 1.05; v = np.where(p.x - x < -.3, .8 - (p.y - y) * .16, -.3 - (p.y - y) * .16); p.edge(k, '14183c'); p.tone(k, v, '5c7cc8 2c58c4 1440a8 142c78')
    p.ink((np.abs(p.x - x + 1) < .55) & (np.abs(p.y - y + 1.2) < .55), 'ffffff')
FIST = ['.ooo.', 'oMMmo', 'ottto', 'oMMmo', 'ottto', 'oMmto', '.ooo.']; FIST2 = ['.ooooo.', 'oMMMMmo', 'ottttto', 'oMMMMmo', 'ottttto', 'oMMMMmo', 'ottttto', 'oMMmmto', '.ooooo.']
def ink_of(t): r = SKIN[t].split(); return dict(o='4c241c', M=r[0], m=r[1], t=r[2], d=r[3])
def wizard(p, kind):
    big = p.s > 1.2; F = ink_of('fair')
    if kind == 'side':
        p.rub(p.area((-23, -25), (-9, -25), (-6.6, -17), (-6.6, -14.4), (-16, -12.4), (-16, -11), (-9, -10.6), (-7.4, -8), (-7.4, 2), (-12.6, 2.4), (-14, 1)))
        body = p.has(); ln = p.y > 33; line_ = lambda y: -10 - (y - 3) * .118
        staff(p, (-13.6, -18), 1, [(-12.4, -11.6), (-10.4, -5), (-9.9, 3), (line_(13), 13)], [([(line_(30), 30), (line_(78.4), 78.4)], p.y > 33.5)])
        p.fill([(-15.4, -12.2), (-5, -15.6), (-3, -12), (-3, -10.4), (-12, -10.6)], '3c5490 243c78 1c2c5c', v=(-(p.y + 12.6)) * .8, line='14141e'); p.ink(p.area((-15, -12.7), (-4, -15.6), (-4, -14.5), (-15, -11.7)), 'b6afb2')
        p.ink(p.area((-7.6, -10.4), (-3.4, -10.6), (-3.6, -4), (-5.6, 1.6), (-7.4, 1)) & (p.x < -3.4), '14141e'); p.ink(p.area((-6.6, -10), (-5.6, -10), (-6, -1), (-7, 0)), '2c3c54')
        p.ink(p.area((-7, 0), (-3, 0), (-3, 5), (-6, 6)) & ~body, '1c2c5c')
        X = -13.4 if not big else -13.2; p.art(X, 9.6, FIST if not big else FIST2, F)
        p.art(2.4, 8.7, ['....oooo.', '..ooMMmmo', '.oMMttMmo', 'oMMmMMtmo', 'omtttmmto', '.ootMmtoo', '...oooo..'] if not big else ['.....ooooo.', '...ooMMMmmo', '..oMMttMMmo', '.oMMmMMttmo', 'oMMttmMMmmo', 'omtMMtttmto', '.ootmMMmtdo', '...oottoo..', '.....oo....'], F)
        p.ink(p.area((3.6, -3.4), (8.6, -3.8), (8.2, .4), (4.2, .8)) & (p.x > 4.4 - p.y * .0) & (p.y > -3.4), '1c2c5c'); p.ink(p.area((5.6, -3.8), (9.2, -4.2), (9.2, -3), (5.6, -2.8)), 'a8a2a8')
    else:
        p.rub(p.area((24, -25), (42, -25), (42, -7), (30, -7), (25.4, 0), (21, 0)) | p.area((25, 0), (36, 0), (36, 12), (28, 12), (27, 7)))
        sleeve = p.has(); staff(p, (32.4, -16), -1, [(30.4, -9.6), (27, -3.4), (24, 2)], [([(24, 6), (6.6, 41)], ~p.area((-40, -40), (18, -4), (18, 8), (14.4, 31), (-40, 31)))])
        p.art(18.6, -1.6, ['..oooo.......', '.oMMMmo......', 'oMMMMMmoooooo', 'oMMmMMMMMMMmo', 'omtttttttooo.', 'oMMMmmto.....', 'otttttto.....', '.oMMmmto.....', '.oottoo......'], F)
def witch(p, kind):
    big = p.s > 1.2
    if kind == 'side':
        p.rub((p.x > 10.6) & (p.y > 14.2) & (p.y < 40) & ~p.area((8, 10), (14.6, 10), (14.6, 14.8), (8, 14.8)) & (p.x > 11.4)); l_, n_ = nd.label(p.has(), np.ones((3, 3))); z = nd.sum(p.has(), l_, range(1, n_ + 1)); p.rub(np.isin(l_, [j + 1 for j in range(n_) if z[j] < 30]) & (p.y > 0)); b = book(8, 9, ['.G.', 'GGG', '.G.']) if not big else book(10, 12, ['..G..', '..G..', 'GGGGG', '.GGG.', '.G.G.']); p.art(12.4, 16, b, BOOKINK)
        if big: p.rub((p.x > 8.6) & (p.y < -2.9) & (p.y > -12) & (p.x < 20)); p.art(9.6, -10.4, ['..kkk.kkk..', '.kabbkaaak.', 'kabbaaaaadk', 'kabaaaaaadk', 'kaaaaaaaddk', '.kaaaaaddk.', '..kaaaddk..', '...kaddk...', '....kkk....'], HEARTINK)
    else: p.art(14, 11, book(8, 9, ['.G.', 'GGG', '.G.']), BOOKINK); [p.art(x, y, r, dict(a='e8a02c', b='ffd45c', c='fffaf0')) for x, y, r in ((21, 4, ['..b..', '..b..', 'bbcbb', '..b..', '..b..']), (18, 9, ['a']), (28, 7, ['a']), (17, 6, ['b']))]
def helm(p, side):
    """His helmet everywhere: a round bowl with a raised comb, the slotted visor pushed up over the brow."""
    if not side:
        L = p.area((-7.4, -9), (-7.4, -12.4), (-5.4, -16), (-1, -21), (5, -21.4), (10, -18), (11.6, -13), (11.6, -7.4), (8.4, -7.4), (8, -9)); hair = p.area((-9, -22), (13, -22), (13, -9.4), (-9, -9.4)); p.rub(hair)
        bowl = [(-5, -12), (-3.4, -16.4), (.4, -19), (4.6, -19.2), (8.6, -17), (10.6, -13), (10.6, -7), (8, -6.6), (7.4, -10), (-5, -10)]; v = .75 - np.hypot(p.x - 1, p.y + 17) / 7.4; p.fill(bowl, 'dcd4d0 b6afb2 8f8a90 65616a', v=v); p.ink(p.area((9.4, -12), (10.8, -12), (10.8, -7), (8.8, -7)), '65616a')
        p.stroke([(-2.6, -15.4), (-.4, -18.4), (3.2, -20.4)], 1.0, 'f8f0e8 dcd4d0 8f8a90'); vis = [(-6.4, -12.6), (-3.4, -15.2), (8.8, -12.2), (8.8, -9.6), (-6.4, -8.8)]; k = p.fill(vis, 'f8f0e8 dcd4d0 b6afb2 8f8a90', v=.62 - (p.x + 5) / 9)
        for x in (-4, -2, 0, 2, 4, 6): p.ink(k & (np.abs(p.x - x) < (.5 / p.s if p.s < 2 else .43)) & (p.y > -13.2 + (x + 4) * .2) & (p.y < -10.3), '2c2a34')
        p.ink(k & (p.y > -9.9) & (p.y <= -9.0), 'dcd4d0'); p.ink(k & (p.y > -9.9) & (p.x > 4), '8f8a90')
        if p.s > 2:                                 # big enough for what a helmet is made of: a bright rim, rivets, a worn crest
            p.ink(k & (np.abs(p.y + 9.7) < .3) & (p.x < 7), 'c4bcbc'); top = k & (np.abs(p.y - (-14.2 + (p.x + 3.4) * .246)) < .32) & (p.x > -3.4); p.ink(top, 'fffaf2')
            for x in (-5, -3, -1, 1, 3, 5, 7): p.ink(k & (np.abs(p.x - x) < .22) & (np.abs(p.y + 9.6) < .25), '4c4852')
            p.stroke([(8.4, -15.4), (10, -12), (10.2, -8)], .3, '4c4852', line=None); p.stroke([(9.4, -14.6), (10.7, -11)], .25, 'b6afb2', line=None)
            for q in (((-5.8, -11.8), (-5.8, -9.9)), ((-4.9, -12.4), (-4.9, -11))): p.stroke(q, .25, 'c4bcbc', line=None, where=k)
    else:
        p.rub(p.area((-16, -23), (8, -23), (8, -9.6), (-4, -9.6), (-6, -8), (-14.6, -8)))
        p.fill([(-12.6, -8), (-12.8, -13), (-10.4, -17.4), (-6, -19.6), (-1, -18.6), (2.4, -15.4), (2.4, -10), (-4, -9.4), (-6.4, -7)], 'f8f0e8 dcd4d0 b6afb2 8f8a90 65616a', v=.8 - np.hypot(p.x + 7, p.y + 16) / 6.4)
        p.stroke([(-6.4, -19.8), (-2.2, -19.4), (1.4, -16.8)], .95, 'f8f0e8 dcd4d0 8f8a90'); k = p.fill([(-4.4, -11.4), (3.6, -15.4), (5, -13), (5, -9.6), (-3.4, -9.2)], 'f8f0e8 dcd4d0 b6afb2', v=.5 + p.x / 9)
        for x in (-1, 1, 3): p.ink(k & (np.abs(p.x - x) < .5) & (p.y > -12.6 - (x + 1) * .5) & (p.y < -10.2), '2c2a34')
def beard(p, k):
    from charsys import cie
    L = cie(p.o[..., :3]); c = np.hypot(L[..., 1], L[..., 2]); k = k & p.has() & (c < 17) & (L[..., 0] > 24); r = '564c48 7c7068 a09086 beaea2 d8cabe'.split(); i = np.clip(((L[..., 0] - 26) / 12).astype(int), 0, 4)
    for j, h in enumerate(r): p.ink(k & (i == j), h)
def plates(p, not_):
    """Steel in clear plates: light, middle, shade, dark, and a glint; no pepper."""
    from charsys import cie
    L = cie(p.o[..., :3]); c = np.hypot(L[..., 1], L[..., 2]); m = p.has(); g = m & (c < 11.5) & (L[..., 0] > 27) & ~not_ & nd.binary_erosion(m); w = nd.gaussian_filter(g.astype(float), .85 * p.s); l = nd.gaussian_filter(np.where(g, L[..., 0], 0), .85 * p.s) / np.maximum(w, 1e-6); l = (l - 55) * 1.35 + 58; r = '4c4852 65616a 8f8a90 b6afb2 dcd4d0'.split(); i = np.digitize(l, (38, 50, 63, 78)); i = np.where(g, i, 0)
    for j, h in enumerate(r): p.ink(g & (i == j), h)
def knight(p, kind):
    big = p.s > 1.2
    if kind == 'side':
        face = p.area((-9, -24), (13, -24), (13, 1), (8, 9), (-1, 10), (-8, 2)); plates(p, face); helm(p, False); beard(p, p.area((-6, -4.4), (6.4, -4.4), (6.8, 1), (3, 8.4), (-1, 8.6), (-6, 1))); [p.stroke([(a, 1.4), (b, 5.6)], .4, '7c7068', line=None, where=p.done) for a, b in ((-3, -1.6), (.4, .8), (3.6, 2.6))]
    else:
        plates(p, p.area((-14, -24), (8, -24), (8, 5), (-4, 5), (-7, -6), (-14, -7))); helm(p, True); beard(p, p.area((-5, -5), (7, -4), (8, 5), (-1, 5)))
        out = ~p.has() | p.area((5, 5), (9, 5), (9, 26), (5, 26)); p.stroke([(3, 8), (8.6, 17), (8.4, 28)], 2.5, 'cfc8c8 b6afb2 8f8a90 6c6a78', where=out, r1=2.0); p.ink(p.area((5.4, 15.6), (12, 15.2), (12, 16.6), (5.4, 17)) & p.done & out, '65616a')
        p.stroke([(7, 27.4), (10, 35)], .8, WOOD); p.stroke([(6.6, 36.8), (13.6, 33)], .85, 'dcd4d0 a8803c 74502a'); p.art(5.4, 28.4, ['.kkkkk.', 'kLlllmk', 'kllmmsk', 'kLllmmk', 'klmmssk', '.kkkkk.'], dict(k='2c2a34', L='dcd4d0', l='b6afb2', m='8f8a90', s='6c6a78'))
def becalyn(p, kind):
    if kind != 'fight': return
    from charsys import cie, hue
    L = cie(p.o[..., :3]); h = hue(L); p.rub((p.x > 8.4) & (p.y > 9.5) & (p.y < 31) & (p.x < 24)); strap = p.area((-7.6, 11), (0, 11), (9, 20), (9, 31), (7, 31), (-7.6, 17)) & p.has() & (h > -60) & (h < 80) & (p.x < 8.6); p.ink(strap, '1c545a'); p.ink(strap & (p.x > 5) & (p.y > 23), '28706e')
    arm = [(-5, 7), (3, 7.4), (10, 10.4), (15.2, 12.6), (15.8, 17), (13.8, 27.6), (10.4, 26.4), (5.6, 21), (-1, 15.4), (-6, 12.4)]; v = .75 - (p.y - 8 - p.x * .42) / 6.6; k = p.fill(arm, TEAL, v=v, line='10303a')
    for a, b in (((2, 10), (11, 16)), ((3, 14), (12, 23))): p.stroke([a, b], .5, '28706e 1c545a', line=None, where=k)
    p.stroke([(1, 8.6), (11, 12.4)], .5, '78c4b4 58a89c', line=None, where=k)
    p.stroke([(15.4, 12.6), (16, 17), (14, 27.8)], .8, 'ffe89c e8b03c b87820', line='4c3014'); p.stroke([(-6.6, 8), (-4.6, 12.6)], .8, 'ffe89c e8b03c b87820', line=None)
    p.stroke([(17.4, 18), (21.4, 16.6)], 1.7, SKIN['fair'], line='5c3024'); p.art(20, 11.6, ['.....oo.', '..o.omo.', '.omomMo.', '.omMmMo.', 'oMMMMmo.', 'oMMMmto.', '.omttoo.', '..ooo...'], ink_of('fair'))
def lamp(p, kind):
    if kind != 'fight': return
    p.ink(p.area((-4, 1), (3.4, 1), (2.6, 2.6), (-3, 2.6)), '1c545a'); p.art(-1, 1, ['gg', 'og'], dict(g='e8b03c', o='a86c24')); p.rub((p.x > 18.4) & (p.y > -4.4) & (p.y < 14)); p.art(19.4, -6.6, LANTERN, LAMPINK); p.art(18.4, -10.4, ['...oooo.', '.ooMMMmo', 'oMMMMmto', '.oMmttdo', '..oodmo.', '....oo..'], ink_of('fair')); [p.art(x, y, ['.a.', 'aba', '.a.'], dict(a='9ce0d4', b='fffaf0')) for x, y in ((32, -8), (31, 6), (15, 11))]
def smith(p, kind):
    if kind != 'fight': return
    p.rub(p.area((-34, -16), (-13, -16), (-13, -1), (-9.6, 1), (-9.6, 24), (-10, 30), (-34, 30))); T = ink_of('tan')
    p.stroke([(-13, 5.5), (-21.6, -7.4)], 1.15, WOOD); d = np.array([-8.6, -12.9]) / 15.5; q = np.array([-d[1], d[0]]); c = np.array([-22, -8.]); sq = lambda a, b: [tuple(c + q * i * a + d * j * b) for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    u = (p.x - c[0]) * q[0] + (p.y - c[1]) * q[1]; w = (p.x - c[0]) * d[0] + (p.y - c[1]) * d[1]; p.fill(sq(6, 3.2), 'b6afb2 8f8a90 65616a 4c4852', v=w / 3.4 * .9 + .1); p.ink(p.area(*sq(6, 3.2)) & (np.abs(np.abs(u) - 4) < .5), '3c3a44'); p.art(-24.6, -11.6, ['WW', 'W.'], dict(W='f8f0e8'))
    p.stroke([(-11.6, 9.4), (-19.6, 17.4)], 4.7, CLOTH, line='4c3430', r1=4.4); 
    for a, b in (((-14, 8), (-10.6, 13.4)), ((-18, 11.6), (-13.6, 17.4))): p.stroke([a, b], .5, 'd0b09c a07c70', line=None, where=p.done)
    p.stroke([(-21.4, 16.4), (-17.8, 5)], 3.5, SKIN['tan'], line='4c241c', r1=2.9); p.stroke([(-23.4, 20.4), (-18.6, 20.8), (-16, 18.8)], 1.1, CLOTH, line='4c3430'); wrist = p.stroke([(-19.4, 10.4), (-18.5, 7.2)], 3.5, LEATHER, line='2c1410', r1=3.3); t = p.y + (p.x + 19) * .28; p.ink(wrist & (np.abs(t - 8.9) < .5), '3a1c14')
    p.art(-21.6, -.6, ['..oooooo..', '.oMMMMmmo.', 'oMMtMtmtmo', 'oMmtMtmtto', 'oMmtmtttdo', '.ommmtddo.', '..oooooo..'], T)
def hero(p, kind):
    if kind != 'side': return
    from charsys import cie; L = cie(p.o[..., :3])
    low = p.y > 49; p.rub(low & (p.x < .2) & (p.y < 76) & (p.x > -9)); back = p.x < 1.2
    p.stroke([(-2, 49.5), (-1.4, 55), (-1, 66.6)], 1.5, '80421e 5a2c18 3a1c14', line='2c1410', where=back); p.stroke([(-1.6, 68.6), (-5.4, 70.2)], 1.3, '80421e 5a2c18', line='2c1410', where=p.x < .4); p.fill([(-3.8, 48.6), (.6, 49.4), (.6, 53.6), (-3.2, 52.8)], 'a8602c 80421e 5a2c18', v=-(p.x + 1.4) / 2, line='2c1410', where=back)
    seam = p.has() & (np.abs(p.x - .2 - (p.y - 50) * .02) < .52) & (p.y > 48.6) & (p.y < 71); p.ink(seam, '2c1410'); p.ink(p.has() & (np.abs(p.x + .2 - (p.y - 37) * .08) < .5) & (p.y > 36.6) & (p.y < 48.6), 'b0643c')
    p.art(3.6, 19.4, ['..ooooo', 'oomMMmm', 'oMMmMMm', 'omtmtMm', '.oootoo'] if p.s == 1 else ['...oooooo', '.oomMMMmm', 'oMMmMMMMm', 'oMmMmMmmm', 'omtmtmtto', '.oootooo.'], dict(o='6c3424', M='ffe4c0', m='f4c498', t='dc9868'))
    if p.s == 1:
        p.rub((p.x < -7) & (p.y > 35.4) & (p.y < 50)); p.art(-15.4, 33.4, ['...kk...', '..k..k..', '..kGgk..', '.kGggok.', '.kkkkkk.', 'gkYWYYkg', 'gkWWWYkg', 'gkYWYOkg', '.kkkkkk.', 'kGGgggok', '.kkkkkk.'], HERS)
    else: p.rub((p.x < -7) & (p.y > 34.6) & (p.y < 50)); p.art(-15.6, 34, ['....kk....', '...k..k...', '...k..k...', '..kGGgok..', '.kGGgggok.', '.kkkkkkkk.', 'gk.YYYY.kg', 'gkYWWWYYkg', 'gkYWWWWYkg', 'gkYYWWYOkg', 'gk.YYOO.kg', '.kkkkkkkk.', '.kGGggook.', 'kGGgggoook', '.kkkkkkkk.'], HERS)
DO = {'wizard': wizard, 'cook': witch, 'knight': knight, 'becalyn': becalyn, 'lamp': lamp, 'smith': smith, 'her': hero}
def hand(o, up, half, kind, who, s, cols):
    """Returns the drawing with the hand pass on it, and which dots that touched."""
    if who not in DO: return o, up, half, np.zeros(o.shape[:2], bool)
    p = Pen(o, up, half, s, cols); DO[who](p, kind); return p.o, p.up, p.half, p.done

"""The land round Dawnspire by day: hills rolling away in layers, forest on all of them, open grass in front. Trees are small sprites in flat tones (crowns of leaf clumps lit from the upper left, pines in drooping tiers), set in rows from far to near; what is farther is smaller and paler. No dot is ever scaled or turned."""
from functools import lru_cache
from dither import *
import pictures as Q
SKY = hx('a9cdea')[0]
LEAF = hx('0d2b36 14463f 226a40 4a9640 8cc046 d0dc62')          # Mochi's forest: teal in the shade, yellow green in the sun
WARM = hx('16303a 25503a 47752f 7fa036 bcc648 ecdc70')          # one crown in six has turned a little
PINE = hx('0b2434 11393f 1b5548 2f7850 62a45c')
BARK = hx('2c1c28 5c3c34 8a5c40')
WOOD = np.zeros((H, W), bool)          # where trees already stand, so the next one can keep apart from them
def haze(c, q): return np.round(c * (1 - q) + SKY * q)
# ---------------------------------------------------------------- the trees, as sprites of tone numbers: -1 nothing, 0 darkest, 10 and up bark
@lru_cache(None)
def crown(h, seed):
    """A leafy tree h dots tall. Clumps of leaves are laid from the bottom up, each with its shade on the one below."""
    r = np.random.default_rng(seed); w = int(round(h * r.uniform(.86, 1.02))) | 1; trunk = max(1, int(round(h * .23))) if h > 9 else 1; ch = h - trunk; g = np.full((h + 1, w + 4), -1); hh, ww = g.shape; y, x = np.mgrid[:hh, :ww]; mx = ww // 2
    if h > 9:
        t = max(1, int(round(h * .09))); a = mx - t // 2; g[ch - 3:h, a:a + t] = 11; g[ch - 3:h, a] = 12 if t > 1 else 11; g[ch - 3:h, a + t - 1] = 10
        if t > 2: g[h - 1, a - 1] = 11; g[h - 1, a + t] = 10
    core = ((x - mx) / (w * .42)) ** 2 + ((y - ch * .52) / (ch * .44)) ** 2 < 1; g[core] = 1; up = (.27, .55, .80); many = (2, 3, 2) if h < 15 else (2, 4, 3) if h < 24 else (3, 5, 4); L = [(mx + r.uniform(-1, 1), ch * .22, h * .22)]
    if h < 10: many, L = (2, 2), [(mx, ch * .35, h * .3)]
    for a, m in zip(up, many):         # three tiers of clumps, each sitting before the one above it
        for i in range(m): u = (i + .5) / m * 2 - 1; L.append((mx + u * w * .40 * (1.12 if a == .55 else .9) + r.uniform(-.6, .6), ch * (a + .05 * abs(u)) + r.uniform(-.03, .03) * h, h * (.155 if len(many) == 3 and h >= 24 else .185 if h >= 15 else .2) * r.uniform(.9, 1.15) + .4))
    for cx, cy, q in sorted(L, key=lambda c: c[1]):
        ang = np.arctan2(y - cy, x - cx); d = np.hypot((x - cx) / 1.22, y - cy) / q + .09 * np.cos(ang * 6 + cx) * (q > 2.6); k = d < 1
        lit = np.clip(-(x - cx) / (q * 1.22) * .55 - (y - cy) / q * .85, -1, 1); sun = 1 - cy / ch - (cx - mx) / w * .55; v = 1.35 + 1.75 * sun + 1.75 * lit; g[k] = np.clip(np.round(v), 0, 5)[k]
    return g
@lru_cache(None)
def fir(h, seed):
    """A pine h dots tall: tiers of boughs with ragged hems, each throwing its shade on the tier below."""
    r = np.random.default_rng(seed); half = h * r.uniform(.24, .29); ww = int(half) * 2 + 5; g = np.full((h + 1, ww), -1); y, x = np.mgrid[:h + 1, :ww]; mx = ww // 2; tr = max(1, h // 9); g[h - tr - 1:h, mx] = 11
    if h > 20: g[h - tr - 1:h, mx + 1] = 10
    n = max(2, int(round(h / 5.5))); body = h - tr
    for i in range(n)[::-1]:
        a, b = body * max(0, i - .55) / n, body * (i + 1) / n; q = np.clip((y - a) / (b - a), 0, 1); wide = half * ((i + 1) / n) ** .85 * (.18 + .82 * q ** 1.15) if i else half * 1.15 / n ** .85 * q; hem = b - ((x + i) % 3 == 1) * 1. - (np.abs(x - mx) < wide * .3) * .6; k = (np.abs(x - mx) <= np.round(wide)) & (y >= a) & (y < hem); low = np.pad(k, ((1, 0), (0, 0)))[:-1] & ~k & (g >= 0) & (g < 10); g[low] = 0
        s = -(x - mx) / np.maximum(wide, 1.); v = 1.6 + 1.5 * s + .9 * (q - .4) - (s < -.35) * .5; g[k] = np.clip(np.round(v), 0, 4)[k]
    g[0, mx] = 2; return g
def stand(o, x, foot, h, seed, q, kind='leaf', sway=0, see=None):
    """Sets a tree down with its foot at (x, foot). sway: its upper part goes that many dots over. see: only where this is true."""
    g = (fir if kind == 'fir' else crown)(h, seed); C = haze(PINE if kind == 'fir' else WARM if kind == 'warm' else LEAF, q); B = haze(BARK, q); hh, ww = g.shape; x0, y0 = int(x) - ww // 2, int(foot) - hh + 2; pal_ = np.concatenate([C, np.zeros((10 - len(C), 3)), B]); top = int(hh * .45)
    if q > .4: g = np.where((g >= 0) & (g < 10), np.array([1, 1, 2, 3, 4, 4])[g.clip(0, 5)], g)          # air takes the darkest and the brightest
    yy, xx = np.nonzero(g >= 0); v = g[yy, xx]; xx = xx + x0 + np.where(yy < top, sway, 0); yy = yy + y0; k = (yy >= 0) & (yy < H) & (xx >= 0) & (xx < W); yy, xx, v = yy[k], xx[k], v[k]
    if see is not None: k = see[yy, xx]; yy, xx, v = yy[k], xx[k], v[k]
    if h > 9:                                        # one dark dot where its crown passes before another tree
        z = np.zeros((H, W), bool); z[yy, xx] = v < 10; s = np.s_[max(0, y0 - 2):y0 + hh + 2, max(0, x0 - 3):x0 + ww + 3]; e = nd.binary_dilation(z[s]) & ~z[s] & WOOD[s]; o[s][e] = C[1]
    o[yy, xx] = pal_[v]; WOOD[yy, xx] = v < 10
def shade(o, x, foot, h, m, cols):
    """The shadow at a tree's foot, falling to the right: grass one tone down."""
    k = (((X - x - h * .16) / (h * .46)) ** 2 + ((Y - foot) / max(1.2, h * .085)) ** 2 < 1) & m; f = o[k]; g = f.copy()
    for a, b in zip(cols[1:], cols[:-1]): g[(f == a).all(-1)] = b
    o[k] = g
# ---------------------------------------------------------------- the land
def rows(seed, y0, y1, step, gap, x0=0, x1=W):
    """Places for trees: rows from far to near, each tree a little off its place."""
    r = np.random.default_rng(seed); y = y0
    while y <= y1:
        for x in np.arange(x0 - gap * r.uniform(0, 1), x1 + gap, gap): yield int(x + r.uniform(-.3, .3) * gap), int(round(y + r.uniform(-.5, .5) * step)), int(r.integers(0, 6)), r.uniform()
        y += step
def slope(c, s=9):
    """How the ground faces the light: a hill's left side is bright, its right side dark."""
    return -np.gradient(nd.gaussian_filter1d(c, s))[None] * -1
def ridge(o, c, cols, base, gain, drop, n=8):
    hh = Y - c[None]; return land(o, c, cols, base + gain * np.clip(-slope(c) * 5, -1, 1) - hh / drop, n=n, soft=3, least=6)
def forest(o, c, seed, h, q, deep, open_=None, firs=.4, gap=.62, step=.30, x0=0, x1=W, sway=None):
    """Trees h dots tall in rows on the ground under the line c, from its crest down to `deep` rows below. open_(x, y) true: nothing grows there."""
    for x, y, s, u in rows(seed, 0, deep, h * step, h * gap, x0, x1):
        if not 0 <= x < W: continue
        f = c[x] + y + 1
        if open_ is not None and open_(x, f): continue
        k = int(round(h * (.82 + .36 * ((u * 7.3) % 1)))); stand(o, x, f, k, s, q, 'fir' if u < firs else 'warm' if u > .9 else 'leaf', 0 if sway is None else sway(x))
def day(o, P, t):
    WOOD[:] = 0
    G, N, RD, K = P['grass'], P['hill'], P['road'], P['rock']; blow = lambda x: int(np.round(.75 * np.sin(6.283 * t - x / 34.)))
    # 1: hills so far off they're nearly sky   2: wooded hills, blue with air   3: nearer ones, with meadows between the woods
    c = crest((0, 291), (55, 280), (130, 293), (205, 279), (240, 290), (302, 277), (362, 291), (430, 290), (503, 277), (570, 293), (639, 281)); ridge(o, c, hx('8fb6dc a3c6e6 b9d7ee'), 1.2, .9, 30)
    c = crest((0, 304), (80, 289), (165, 306), (248, 290), (290, 299), (318, 291), (356, 305), (386, 296), (470, 298), (500, 291), (590, 304), (639, 293)); C = haze(N, .55); ridge(o, c, C, 2.6, 1.2, 14); forest(o, c, 3, 7, .52, 20, lambda x, y: any(((x - a) / r) ** 2 + ((y - b) / 4.) ** 2 < 1 for a, b, r in ((311, 297, 9), (492, 297, 9), (70, 296, 16), (240, 297, 14), (540, 299, 14), (628, 299, 12), (150, 309, 12))))
    c = crest((0, 317), (70, 304), (150, 319), (228, 303), (290, 318), (322, 309), (362, 321), (420, 312), (500, 305), (560, 318), (639, 304)); C = haze(N, .28); ridge(o, c, C, 3.3, 1.2, 14); forest(o, c, 5, 11, .27, 26, lambda x, y: (326 < x < 384 and y > 322) or any(((x - a) / r) ** 2 + ((y - b) / 5.) ** 2 < 1 for a, b, r in ((322, 315, 12), (58, 313, 18), (218, 312, 18), (560, 325, 14), (628, 313, 16), (352, 324, 14))))
def castle_hill(o, P, t, boulder, walls):
    """walls: where the castle is. Trees go behind it, never over it."""
    N, K = P['hill'], P['rock']; blow = lambda x: int(np.round(.75 * np.sin(6.283 * t - x / 34.)))
    c = crest((0, 352), (300, 345), (334, 334), (356, 325), (374, 312), (385, 303), (392, 300), (470, 300), (479, 304), (492, 314), (512, 326), (548, 338), (639, 352)); hh = Y - c[None]; side = np.clip((X - 430) / 52., -1, 1) * np.exp(-((X - 430) / 90.) ** 2)
    m = land(o, c, N, 3.2 - side * .9 - hh / 30. + (hh < 2) * .8 + .5 * np.sin(X / 17. + hh / 7.), n=8, soft=3, least=6); road(o, [(470, 341, 5.4), (475, 335, 4.6), (472, 328, 3.6), (456, 321, 3.), (424, 315, 2.6), (408, 309, 2.2), (418, 304, 2.2), (428, 300, 3.4)], m, P['road'], 2.9, edge=False)
    T_ = [(383, 304, 17, 1), (377, 308, 25, 0), (384, 309, 13, 2), (369, 313, 22, 0), (375, 315, 15, 2), (380, 316, 19, 1), (390, 316, 15, 0), (373, 322, 20, 2), (386, 324, 20, 0), (398, 322, 14, 2), (396, 330, 19, 2), (381, 331, 22, 1), (409, 327, 16, 0), (410, 335, 20, 2), (423, 331, 15, 2), (425, 338, 19, 0), (438, 336, 17, 1),
          (487, 306, 17, 2), (481, 304, 21, 0), (474, 311, 13, 2), (493, 312, 27, 0), (483, 314, 16, 2), (500, 318, 22, 0), (506, 323, 18, 2), (514, 330, 23, 2), (508, 335, 25, 0), (522, 334, 24, 1), (495, 338, 25, 2)]
    for x, y, a in ((400, 306, 5), (464, 308, 5), (440, 326, 4), (450, 311, 3)): boulder(o, x, y, a, K, -1, m)
    for x, y, h, k in sorted(T_, key=lambda q: q[1]): shade(o, x, y, h, m, N); stand(o, x, y, h, (x * 7 + y) % 6, .06, ('fir', 'leaf', 'leaf')[k] if (x + y) % 9 else 'warm', blow(x), ~walls | (Y >= 300))
def front(o, P, t):
    G, RD = P['grass'], P['road']; blow = lambda x: int(np.round(.75 * np.sin(6.283 * t - x / 34.)))
    c = crest((0, 334), (120, 327), (240, 336), (330, 337), (400, 340), (470, 336), (540, 331), (639, 335)) + wob(6, (1.2, 80)); hh = Y - c[None]
    # the wood's near edge, left and right of the open grass; its feet are hidden by the grass in front
    m2 = land(o, c, G, 2.9 + .8 * np.sin((X + 40) / 52.) - hh / 22., n=8, least=6); road(o, [(400, 352, 13), (440, 347, 9.5), (466, 342, 6.6), (475, 337, 5.), (475, 334, 4.4)], m2, RD, lambda f: 2.2 + f * .1)
    E_ = []
    for x, y, s, u in rows(11, 0, 14, 5, 15):
        big = .5 + .5 * np.sin(x / 31. + 2.1)          # the wood is tall in places and opens in others, so the hills show over it
        if 0 <= x < W and not (292 < x < 512) and not (big < .22 and u > .3): E_.append((x, int(c[x] + y - 1), int(15 + 21 * big + 8 * ((u * 5.1) % 1) + y * .4), s, u))
    for x, y, h, s, u in [(298, 334, 33, 1, .5), (324, 335, 14, 3, .6), (307, 337, 30, 0, .2), (314, 342, 25, 2, .6), (296, 345, 30, 4, .6), (486, 338, 17, 0, .2), (510, 341, 36, 0, .2), (496, 343, 26, 2, .7), (520, 345, 34, 5, .6)] + E_: 
        shade(o, x, y, h, m2, G); stand(o, x, y, h, s, 0., 'fir' if u < .34 else 'warm' if u > .9 else 'leaf', blow(x))
    return m2

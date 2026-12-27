"""Title pictures D (late afternoon, a storm turning round the tower), E (dusk) and F (moonlight). `python3 pictures.py d` writes pic-d.png, 640 by 422 dots. t: the moment, 0 to 1, for the moving one."""
import sys
from dither import *
from PIL import Image
OUT = os.environ.get('OUT', '/home/claude/work/title'); TX, FOOT = 430, 286
PAL = dict(
    d=dict(sky='2c5fa5 5e8ec6 9cc0e4 dcebf0', storm='1a1f45 2a3363 46548a 7487b4 b4c4dc f4f4ec', cloud='7f9fcb adc6e2 dde9f0 fffdf2', stone='11122c 1d2045 2f3560 4a5180 7078a0 a2a7bc', slate='0c0e28 161b42 25306a 3c4c8c 6474ac', far='7ba4c4 5f8cae 4a7694', moor='1b2a3c 2a3f4c 41585a 63766a 8c9878', grass='17443f 21623f 3a8440 6aa83e a0c850 d2e070', leaf='10323a 17503f 2a7540 58a03e 98c450', road='4c4a60 746c74 a39482 cdb590 ecd8a8', bark='2c1c28 5c3c34', lamp='2f7a68 7fdc9c d8ffd0', mist='c6d8e4', veil='6f8fb0 a4bdd2 d4e2ea f4f8f4', dead='16182e', deadl='4a5180', crow='11122c'),
    e=dict(sky='251a4e 4a2a72 85407e c4587a ee8a5c fcc468 fff0b0', storm='1d1440 38235c 6a3570 b04e70 ee8858 fdca78', cloud='38235c 6a3570 b04e70 ee8858 fdca78', stone='0b0718 150d28 23163c 3c2450 6a3a5c b0605c', slate='080514 100a22 1c1236 34204c 643a5c', far='a84e74 74386c 4c2a60', moor='120c26 20163a 34244c 54385a 865458', grass='141c38 1e3444 335048 5a6c40 98903c e0b850', leaf='101430 182a40 2a4444 526038 a08c3c', road='2c2044 50365a 865468 c0806c f0b47c', bark='140c20 402840', lamp='3c8c80 a0f4c0 f0ffe4', mist='c86c74', veil='4c2a60 84406c c4607c f0a080', dead='0b0718', deadl='3c2450', crow='0b0718'),
    f=dict(sky='0b0f30 141d4c 22346e 3c5c94 7c9cc0', storm='0e1336 1a2450 304276 5a76a8 a4bcd4 f0f4ec', cloud='141d4c 22346e 42609a 8caaca e8f0ec', stone='070920 0e1230 181e46 28325e 44547e 8098b4', slate='050718 0a0e28 121a3e 202c58 4c6490', far='22346e 1a2858 141f48', moor='0b1030 131c40 203050 34485e 587078', grass='0c1c36 122c3e 1d4248 30604e 56865a 94b074', leaf='0a1430 102440 1a3a48 2c584e 5c8c64', road='181c40 2c3258 4a5074 767c94 b0b4b4', bark='0c0e24 283048', lamp='44b0b0 b8fce8 f8ffff', mist='5a7ca8', veil='1e2c5c 34508a 6488b4 a8c4dc', dead='070920', deadl='28325e', crow='070920'))
def pal(v): return {k: hx(s) for k, s in PAL[v].items()}
def tower(P, lx, glow=1., v=(.4, 2.6)):
    """Dawnspire gone wrong: one thin shaft that leans, catches itself and leans back, spires hung on it at odd heights, far too many black windows."""
    o, m = np.zeros((H, W, 3)), np.zeros((H, W), bool); S, R, T = P['stone'], P['slate'], TX; LT = P['lamp']
    mid = lambda y: T + np.interp(y, (168, 184, 198, 214, 236, 258, 286), (8, 8, 7, 2, -3, -2, 0)); rad = lambda y: np.interp(y, (184, 200, 230, 255, 275, 292), (4, 4, 5, 6, 7.4, 9.5)); at = lambda y: float(mid(y))
    def spire(x, r, y0, y1, tip, dx, foot=0, bend=0.):
        """A lesser tower from row y1 up to y0, its roof ending dx off to the side."""
        x = int(round(x))
        for i in range(foot): h = max(0, int(r * (1 - (i + 1) / foot))); o[y1 + i, x - h:x + h + 1] = S[1 if i % 2 else 0]; m[y1 + i, x - h:x + h + 1] = 1
        drum(o, m, x, r, y0, y1, S, v, lx, seed=x); o[y0, x - r - 1:x + r + 2] = S[3]; m[y0, x - r - 1:x + r + 2] = 1; o[y0 + 1, x - r:x + r + 1] = S[0]; cone(o, m, x, y0 - 1, r + 1.4, x + dx, tip, R, (.1, 2.7), lx, bend, flare=1.4)
    spire(T + 25, 2, 270, 294, 247, 4, bend=-1); spire(T - 24, 2, 264, 294, 236, -4, bend=1)
    spire(T + 12, 3, 246, 294, 213, 5, bend=-2); spire(T - 13, 3, 255, 294, 224, -3, bend=2)
    drum(o, m, mid, rad, 184, 294, S, v, lx, seed=3)
    spire(at(210) + 6, 2, 206, 213, 189, 3, foot=4, bend=-1); spire(at(232) - 7, 2, 228, 235, 209, -4, foot=4, bend=1); spire(T + 18, 2, 263, 294, 238, -2, bend=1)
    for a, b, y in ((T - 30, T - 7, 281), (T + 8, T + 31, 283)):
        k = (X >= a) & (X < b) & (Y >= y + (X // 3 % 2 == 0) * 2 + np.round(2.4 * np.sin(X / 4.1)).clip(0, 2)) & (Y <= 295); g = dots(np.full((H, W), v[0] + v[1] * .42), n=4); j = ((Y - y) % 5 == 4) | (((X + ((Y - y) // 5) * 4) % 8) == 0); g = np.where(j, g - 1, g).clip(0, 5); o[k] = S[g][k]; m |= k
    k = (np.abs(X - T) <= np.minimum(4, (Y - 271) * .7)) & (Y >= 272) & (Y <= 294); e = nd.binary_dilation(k, iterations=1) & (Y <= 294); o[e] = S[3]; o[k] = S[0]; m |= e          # the gate, like a mouth
    # the lamp room: a crown of claws round a light nobody lit
    x = int(at(180)); drum(o, m, x, 7, 181, 183, S, (v[0] + .6, v[1]), lx, line=0); drum(o, m, x, 5, 184, 186, S, (v[0] - .4, v[1]), lx, line=0)
    k = (np.abs(X - x) <= 5) & (Y >= 169) & (Y <= 180); d = np.sqrt(((X - x) / 5.5) ** 2 + ((Y - 175) / 6.5) ** 2); m |= k; j = dots(np.clip(2.75 * glow - d * 1.7, 0, 2.99), n=4); o[k] = LT[j.clip(0, 2)][k]
    for dx in (-5, -2, 2, 5): o[168:181, x + dx] = S[1]
    for s_ in (-1, 1):
        for y0, y1, dx in ((177, 182, 7), (172, 177, 8), (170, 172, 7)): o[y0:y1, x + s_ * dx] = S[2 if s_ * lx > 0 else 1]; m[y0:y1, x + s_ * dx] = 1
    cone(o, m, x, 168, 8, x + 8, 144, R, (.1, 2.7), lx, bend=-3., flare=1.35)
    # windows: rows and rows, none where they should be
    for i, y in enumerate((190, 197, 205, 213, 221, 229, 246, 254, 262)):
        for dx in ((-2, 1) if i % 3 == 0 else (0,) if i % 3 == 1 else (-1, 3)): slit(o, at(y) + dx, y, 1, 3, S[0])
    for x_, y in ((T + 12, 251), (T + 11, 259), (T + 13, 267), (T - 13, 260), (T - 14, 268), (T - 12, 276), (T + 25, 275), (T - 24, 269), (T + 18, 268), (at(208) + 6, 208), (at(230) - 7, 230), (T - 4, 270), (T + 4, 269)): slit(o, x_, y, 1, 3, S[0])
    y = 237; w = int(at(y)) - 1; o[y - 1:y + 5, w - 1:w + 3] = S[0]; o[y:y + 4, w:w + 2] = LT[1]; o[y, w] = LT[2]
    return o, m, (x, 175)
def her(o, x, y, P, warm=None, dark=0., rim=None, tint=(.5, .52, .85)):
    z = np.load('/home/claude/work/title/hero.npz' if not os.path.exists(OUT + '/hero.npz') else OUT + '/hero.npz'); s = z['her1'].astype(float); c = int(z['her1@'][0]); h, w = s.shape[:2]; m = s[..., 3] > 0; q = s[..., :3].copy(); ly, lx = 62, 33
    if dark:
        d = np.hypot(np.arange(h)[:, None] - ly, np.arange(w)[None] - lx); near = np.round(np.clip(1.3 - d / 34, 0, 1) * 4) / 4; k = (dark * (1 - near))[..., None]; q = np.round(q * (1 - k) + q * np.array(tint) * k)
        if rim is not None: e = m & ~np.pad(m, 1)[1:-1, 2:] & (np.arange(h)[:, None] < h * .5); q[e] = rim
    o[y - h + 1:y + 1, x - c:x - c + w][m] = q[m]; return x - c + lx, y - h + 1 + ly
def flowers(o, m, L, P, seed, cols):
    r = np.random.default_rng(seed)
    for cx, cy, w, h, n in L:
        for _ in range(n):
            x, y = int(cx + r.uniform(-1, 1) * w), int(cy + r.uniform(-1, 1) * h)
            if not (3 < x < W - 4 and 3 < y < H - 4) or not m[y - 1:y + 2, x - 1:x + 2].all(): continue
            c = cols[r.integers(len(cols))]; o[y, x - 1:x + 2] = c; o[y - 1:y + 2, x] = c; o[y, x] = cols[-1]; m[y - 2:y + 3, x - 2:x + 3] = 0
TUFT = [np.array([[c == '#' for c in r] for r in q.split()]) for q in ('..#.. ..#.# #.#.# #.#.# .###.', '.#.. .#.# .#.# .##.', '...#... .#.#..# .#.#.#. #.#.#.# .#####.')]
def grass(o, m, P, n, y0, seed, t=0.):
    """Tufts that bend together: their upper half goes one dot over."""
    r = np.random.default_rng(seed); a = np.argwhere(m & (Y > y0)); G = P['grass']
    for y, x in a[r.integers(0, len(a), n)]:
        q = TUFT[r.integers(3)]; h, w = q.shape; s = int(np.round(.8 * np.sin(6.283 * t + x / 40.)))
        if x < 6 or x > W - 14 or y < 8 or not m[y - 6:y + 2, x - 3:x + w + 3].all(): continue
        for i in range(h): dx = s if i < h // 2 else 0; o[y - h + 1 + i, x + dx:x + dx + w][q[i]] = G[1 if y > 390 else 2]
        m[y - 9:y + 4, x - 8:x + 14] = 0
def ground(o, P, v, t=0.):
    """The land from far to near: pale hills, the bad ground round the tower, then her green side with the road through it."""
    G, M, RD, LF = P['grass'], P['moor'], P['road'], P['leaf']; L = dict(d=(-.7, -.6, .5), e=(.5, -.5, .4), f=(.4, -.7, .35))[v]
    # the thorn of rock it stands on, and nothing alive near it
    c = crest((0, 340), (250, 334), (330, 326), (372, 318), (386, 313), (393, 304), (399, 301), (403, 293), (412, 291), (450, 291), (456, 296), (460, 304), (468, 307), (474, 315), (492, 319), (540, 326), (639, 338)); hh = Y - c[None]; q = (X - 428) * (1 + .010 * np.maximum(hh, 0)) * .5; fold = np.abs((q / 8. + .35 * np.sin(Y / 5.)) % 2 - 1); side = np.clip((X - 428) / 40., -1, 1) * np.exp(-((X - 428) / 60.) ** 2)
    m1 = land(o, c, M, (2.5 if v != 'd' else 2.7) + side * (-1. if v == 'd' else -.5) - hh / 24. + (fold - .5) * .8 * np.exp(-((X - 428) / 46.) ** 2) + (hh < 1.5) * .8, n=4, wide=.7, soft=3, least=6)
    k, far = road(o, [(462, 332, 3.6), (470, 324, 3.), (452, 316, 2.4), (420, 310, 2.), (412, 303, 1.6), (424, 297, 1.6), (430, 294, 2.2)], m1, RD, 2.4, edge=False)
    for x, y, h, s, q in ((386, 317, 40, 5, -.25), (478, 318, 34, 8, .25), (364, 322, 24, 11, -.1), (500, 322, 44, 14, .2), (536, 327, 26, 21, .1), (330, 330, 28, 5, .1), (250, 336, 24, 9, .1)): dead(o, x, y, h, s, P['dead'][0], P['deadl'][0], q)
    veil(o, P, dict(d=(-.5, -.7, .4), e=(0, -.8, .3), f=(.2, -.9, .2))[v])
    # the turn: where the green begins
    c = crest((0, 338), (120, 326), (240, 336), (330, 338), (400, 334), (470, 330), (540, 326), (639, 334)) + wob(6, (1.2, 80)); hh = Y - c[None]; m2 = land(o, c, G, 2.9 + .8 * np.sin((X + 40) / 52.) - hh / 22., n=8, least=6)
    road(o, [(400, 352, 13), (440, 346, 9), (474, 340, 6.4), (474, 334, 4.8), (462, 330, 3.8)], m2, RD, lambda f: 2.2 + f * .1)
    for x, y, h, s in ((322, 344, 26, 1), (308, 347, 34, 2), (290, 346, 26, 3), (500, 338, 24, 4), (514, 341, 34, 5), (530, 338, 26, 6), (120, 332, 20, 7), (136, 336, 28, 8), (24, 342, 32, 9), (4, 344, 40, 10), (600, 336, 26, 11), (622, 340, 36, 12), (210, 338, 24, 13)): tree(o, x, y, h, s, LF, P['bark'], L)
    # her meadow
    c = crest((0, 334), (90, 338), (200, 346), (300, 350), (400, 351), (470, 347), (560, 344), (639, 348)) + wob(8, (1., 60)); hh = Y - c[None]; m3 = land(o, c, G, 4.35 + .5 * np.sin(X / 47. + 2.2) - np.maximum(hh, 0) ** .85 / 15., n=8, least=6)
    rd, far = road(o, [(-20, 344, 12), (60, 347, 15), (150, 354, 18), (240, 358, 20), (310, 358, 19), (360, 355, 16), (400, 351, 13), (420, 348, 11)], m3 | m2, RD, lambda f: 2.4 + f * .075)
    lawn = m3 & ~nd.binary_dilation(rd, iterations=3); lip = m3 & ~np.roll(m3, 1, 0) & ~rd; o[lip] = G[5]; grass(o, lawn, P, 70, 362, 5, t); flowers(o, lawn.copy(), [(486, 366, 26, 9, 26), (560, 372, 40, 14, 40), (314, 376, 14, 12, 10), (130, 392, 60, 16, 20), (20, 380, 30, 20, 16)], P, 4, hx(dict(d='fffdf2 f8d060 f49a90 fff0a0', e='f8b0a0 f8d070 c07898 fff0b0', f='c8dcec 8cb0dc a0a0dc f4f8ec')[v]))
    return rd
def D(t=0.):
    P = pal('d'); o = np.zeros((H, W, 3)); S = P['sky']; tx, ty = TX + 6, 172
    paint(o, Y >= 0, S, np.interp(Y, (0, 40, 92, 110, 158, 176, 226, 300), (.0, .1, 1., 1., 2., 2., 2.95, 2.99)), n=16)
    lt = (-.55, -.78, .3)
    streak(o, 40, 300, 176, 7, P['cloud'][1:], 5, lit=-1)
    for a in ((292, 312, 150, 104, 3), (112, 318, 190, 84, 7), (604, 316, 170, 92, 9)): cloud(o, heap(*a), P['cloud'], lt, belly=(a[1] - a[3] * .5, a[1], 1.5), base=1.4, gain=2.2)
    whirl(o, tx, ty - 4, 30, 214, .35, P['storm'], turn=t, base=.8, gain=3.1, torn=.52, see=Y < 219 + np.round(6 * np.abs(np.sin(X / 11.)) + 3 * np.abs(np.sin(X / 4.3 + 1))))
    c = crest((0, 306), (120, 296), (260, 308), (380, 300), (520, 306), (639, 294)); o[Y >= np.round(c)] = P['far'][0]; land(o, c + 8 + wob(3, (3, 90)), P['far'], np.clip((Y - 304) / 10., 0, 1.9), n=8)
    pulse = np.round(1.5 + 1.5 * np.sin(6.283 * 2 * t)); a, m, L = tower(P, -.9, .85 + .1 * pulse); halo(o, *L, 26 + 4 * pulse, P['lamp'][2]); o[m] = a[m]; e = m & ~np.roll(m, 1, 1) & (Y > 184); o[e] = P['stone'][4]
    ground(o, P, 'd', t); crows(o, P, t); her(o, 350, 356, P); return o
def veil(o, P, light):
    """Mist lying round the rock's foot: a low bank with round tops, and thin strips of it higher up that only cover every other dot."""
    r = np.random.default_rng(6); L = [(x, 336 - 3 * np.sin(x / 19.) + r.uniform(-1.5, 1.5) - 5 * np.exp(-((abs(x - 430) - 62) / 26.) ** 2), r.uniform(6, 10), r.uniform(-2, 2)) for x in np.arange(300, 580, 7)]; cloud(o, L, P['veil'], light, base=1.0, gain=1.5, belly=(325, 341, .8), bud=.7)
def crows(o, P, t):
    for i, (x, y, big) in enumerate(((398, 203, 1), (386, 216, 0), (470, 224, 1), (482, 211, 0), (374, 238, 1), (412, 190, 0), (494, 240, 0))): f = ('up', 'mid', 'dn', 'mid')[int((t * 6 + i * .37) * 4) % 4]; crow(o, x + 3 * np.sin(6.283 * t + i), y + 2 * np.cos(6.283 * t + i), ('' if big else 's_') + f, P['crow'][0])
def E(t=0.):
    P = pal('e'); o = np.zeros((H, W, 3)); S = P['sky']; tx, ty = TX + 8, 170; d = np.sqrt(((X - TX) / 1.7) ** 2 + (Y - 306) ** 2)
    paint(o, Y >= 0, S, np.interp(d, (14, 34, 60, 76, 110, 124, 168, 182, 232, 244, 300), (5.95, 5., 4.4, 4., 3.1, 3., 2.05, 2., 1.05, 1., .0)), n=16)
    whirl(o, tx, ty - 2, 26, 250, .34, P['storm'], arms=5, wind=5., turn=t, base=.4, gain=4.2, light=(0, 1.), side=.9, fill=.62, torn=.45)
    for a in ((20, 290, 282, 9, 3), (520, 650, 272, 7, 6), (60, 240, 262, 7, 9)): streak(o, *a[:4], P['storm'][1:5], a[4], lit=1)
    c = crest((0, 306), (120, 298), (260, 310), (380, 304), (520, 308), (639, 296)); land(o, c, P['far'], np.clip((Y - 300) / 12., 0, 1.9), n=8)
    a, m, L = tower(P, .9, v=(-.3, 2.6)); halo(o, *L, 30, hx('86648c')[0]); halo(o, *L, 19, hx('9cb4a8')[0]); o[m] = a[m]; rim(o, m, P['stone'][5], P['stone'][4]); ground(o, P, 'e', t); lamplit(o, P, 60, 18)
    crows(o, P, t); her(o, 350, 356, P, dark=.7, rim=P['storm'][5], tint=(.72, .52, .66)); return o
def lamplit(o, P, rx, ry):
    """Her lantern's pool: warm close in, half warm round that."""
    G, R, a, b = P['grass'], P['road'], hx('2a2a30 4a4428 6c6c34 9c9040 d0b84c f4dc78'), hx('5a3c44 865a4c b8845c e8b878 fce0a0'); h = lambda u, v: np.round(u * .5 + v * .5)
    warm(o, 370, 356, rx * 1.5, ry * 1.4, ((G, h(G, a)), (R, h(R, b)))); warm(o, 370, 356, rx * .8, ry * .8, ((G, a), (h(G, a), a), (R, b), (h(R, b), b)))
def rim(o, m, hot, dim):
    """The light behind it catches its edges, low down where the glow is."""
    e = m & ~np.roll(m, -1, 1) & (Y > 200); o[e] = dim
def F(t=0.):
    P = pal('f'); o = np.zeros((H, W, 3)); S = P['sky']; tx, ty = TX + 8, 170; mx, my, mr = TX + 14, 200, 50; d = np.hypot(X - mx, Y - my)
    paint(o, Y >= 0, S, np.interp(d, (50, 70, 92, 108, 150, 170, 230, 250, 330), (3.95, 3.3, 3., 2.5, 2., 1.7, 1., .9, .0)), n=16)
    r = np.random.default_rng(3)
    for y, x in r.integers((4, 4), (230, W - 4), (90, 2)):
        if 300 < x < 510 and (28 < y < 84 or 92 < y < 146): continue
        if d[y, x] > 118: o[y, x] = S[4] if r.random() < .6 else hx('e8f0f8')[0]; 
        if d[y, x] > 130 and r.random() < .12: o[y, x - 1:x + 2] = S[4]; o[y - 1:y + 2, x] = S[4]; o[y, x] = hx('ffffff')[0]
    M_ = hx('8ca4c0 b8cad4 dce4dc f6f6e6'); k = d <= mr; g = lambda x, y, a: np.exp(-(((X - mx - x) / a) ** 2 + ((Y - my - y) / a) ** 2) ** 2); v = 3.1 - .9 * np.clip((X - mx + Y - my) / 60., 0, 1) - 1.1 * (g(-18, -16, 13) + g(16, 6, 16) + g(-6, 24, 11) + g(24, -24, 9) + g(-32, 8, 8)); paint(o, k, M_, np.clip(v, 0, 2.99), n=4, wide=.8, least=6)
    whirl(o, tx, ty + 2, 34, 230, .36, P['storm'], arms=4, wind=5., turn=t, base=.3, gain=4., light=(0, .6), side=.5, fill=.40, torn=.4)
    for a in ((292, 328, 170, 46, 3), (90, 326, 230, 60, 7), (604, 322, 180, 66, 9)): cloud(o, heap(*a, n=12), P['cloud'], (.5 if a[0] < 430 else -.5, -.7, .3), belly=(a[1] - a[3] * .7, a[1] - 8, 1.2), base=.3, gain=1.6, silver=2.2)
    c = crest((0, 306), (120, 298), (260, 310), (380, 304), (520, 308), (639, 296)); land(o, c, P['far'], np.clip((Y - 300) / 12., 0, 1.9), n=8)
    a, m, L = tower(P, .9, v=(-.2, 2.2)); halo(o, *L, 30, hx('9ccce0')[0]); o[m] = a[m]; rim(o, m, P['stone'][5], P['stone'][4]); ground(o, P, 'f', t); lamplit(o, P, 66, 21)
    crows(o, P, t); her(o, 350, 356, P, dark=.75, rim=hx('c8dcec')[0]); return o
def save(v, o): Image.fromarray(o.round().clip(0, 255).astype(np.uint8)).save(f'{OUT}/pic-{v}.png')
if __name__ == '__main__':
    for v in sys.argv[1]: o = globals()[v.upper()](); save(v, o); print(v, 'colours', len(np.unique(o.round().reshape(-1, 3), axis=0)))

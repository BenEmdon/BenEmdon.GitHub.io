"""Title pictures G (day) and H (dusk): Dawnspire as it was first drawn, one straight tower of grey stone with royal blue roofs and banners, clouds in round puffs on one flat foot, a sky that fades in clean dots.
`python3 round3.py gh` writes pic-g.png and pic-h.png, 640 by 422 dots. t: the moment, 0 to 1, for the moving one."""
import sys
import pictures as Q
import woods
from dither import *
T, FT = 430, 300
Q.PAL.update(
    g=dict(sky='2450a4 3f74c4 6ea2e0 a6cdf0 dcf0f6', puff='7c9cd0 a8c4e8 d4e4f4 fffef6', pale='94bae6 b2d2f0 cfe5f6 e6f3f8', stone='262a40 474d64 6c738a 9299ac bcc1cc e8e8e4', roof='131c56 1c338e 284fc2 3f76e6 86b4fa', flag='16226c 2142b4 3566e4', gold='8a5c24 e8b83c fff0a0', door='2a1a20 6a4428 9c6c3c', lamp='5cc0b8 b0f4e0 f4fffa',
           far='88b0d8 6e98c0 5a84a4', hill='1f4a44 2f6648 4b8450 78a65c a8c670', rock='2c3448 4c566a 707c8c 98a2ac c4cacc', pine='12313c 1d4a48 2c6850 4a8a58', crow='1a1c34',
           grass=Q.PAL['d']['grass'], leaf=Q.PAL['d']['leaf'], road='5c5468 84787a b09c84 d8be96 f0dcae', bark='2c1c28 5c3c34'),
    h=dict(sky='2a2060 5a3486 a0508c e47c74 fcb068 ffe2a0', puff='6a4488 a85c94 e88c8c ffd0a4', pale='b45c8c d87884 f09c80 fcc08c', stone='1e1a32 3a364e 5a566e 807b90 aca4ae ecccb4', roof='100e40 1b2076 2a3aaa 4a5fd4 a8a0ec', flag='14165a 2430a0 3f58d8', gold='7a4430 e8a848 ffe8a0', door='1c1020 5a3030 a06038', lamp='58b0b4 a8f0e4 f4fffa',
           far='b86480 8c4c78 643a68', hill='26304a 3a4a5a 566860 807e58 c0a464', rock='221e3a 3e3854 605870 8c8088 c8a89c', pine='141434 20264a 323c58 565c60', crow='140e2c',
           grass=Q.PAL['e']['grass'], leaf=Q.PAL['e']['leaf'], road=Q.PAL['e']['road'], bark=Q.PAL['e']['bark'], storm=Q.PAL['e']['storm']))
pal = Q.pal
# ---------------------------------------------------------------- clouds: (across, up, how round), each a bump; the foot is one level line
SHAPES = dict(
    great=[(-80, 5, 9), (-67, 11, 14), (-53, 23, 19), (-38, 46, 23), (-22, 74, 22), (-6, 97, 20), (14, 105, 17), (31, 86, 20), (-15, 88, 12), (24, 98, 12), (42, 72, 14), (-34, 62, 13), (-46, 58, 9), (-22, 92, 9), (54, 54, 9), (-62, 32, 9), (-28, 80, 10), (46, 58, 23), (64, 34, 23), (82, 18, 19), (100, 9, 13), (114, 4, 8), (-10, 62, 27), (22, 48, 27), (-42, 20, 17), (54, 10, 18), (-16, 26, 24), (12, 14, 20), (36, 24, 17), (-28, 6, 12), (74, 6, 12)],
    broad=[(-78, 4, 8), (-66, 11, 13), (-50, 24, 17), (-30, 40, 20), (-10, 60, 20), (8, 52, 18), (24, 34, 18), (42, 24, 17), (58, 12, 14), (72, 4, 8), (-4, 34, 24), (-38, 14, 18), (26, 12, 19), (-14, 10, 16), (6, 8, 14), (48, 6, 11)],
    wide=[(-46, 4, 7), (-35, 9, 11), (-20, 18, 15), (-1, 25, 17), (17, 17, 14), (31, 9, 11), (43, 4, 7), (-8, 8, 15), (12, 7, 14)],
    tall=[(-30, 4, 7), (-20, 11, 11), (-7, 23, 14), (9, 29, 13), (20, 15, 12), (32, 6, 8), (2, 9, 15)],
    small=[(-19, 3, 5), (-11, 8, 8), (1, 12, 9), (11, 7, 7), (19, 3, 5)],
    bit=[(-9, 2, 4), (-2, 5, 6), (7, 3, 5)])
def puff(o, name, x, foot, cols, lt=(-.62, -.70, .34), flip=False, deep=0., see=None, grow=1., over=False):
    """Round bumps piled up behind each other, cut off level. Each bump is lit on its crown and falls to shade at its foot; one row of darkest tone lies along the bottom."""
    L = [(x + (-a if flip else a) * grow, foot - b * grow, r * grow, -b * grow * 1.0) for a, b, r in SHAPES[name]]; I, S = lobes(L, lt); k = (I > 0) & (Y <= foot); 
    if see is not None: k &= see
    if not k.any(): return k
    if over:                 # it passes before another cloud: a thin shade on that one keeps the two apart
        q = np.any([np.abs(o - c).sum(-1) < 1 for c in cols], 0); a, b_ = nd.binary_dilation(k, iterations=1) & ~k & q, nd.binary_dilation(k, iterations=3) & ~k & q; b_ &= ((X + Y) % 2 == 0) | nd.binary_dilation(k, iterations=2); o[b_] = np.where((o[b_] == cols[0]).all(-1)[:, None], cols[0], cols[2]); o[a] = cols[1]
    h = max(b + r for _, b, r in SHAPES[name]) * grow; up = np.clip((foot - Y) / h, 0, 1); v = .95 + 2. * S + .7 * up ** .7 - 1.5 * np.clip(1 - (foot - Y) / max(4., h * .26), 0, 1) - deep
    paint(o, k, cols, np.clip(v, 0, len(cols) - 1.01), n=4, wide=.7, soft=3, least=6)
    e = k & ~np.pad(k, 1)[:-2, 1:-1]; lit = e & ~(np.pad(k, 1)[1:-1, 2:] == 0) & (S > .35); o[lit] = cols[-1]; o[k & (Y == foot)] = cols[0]; return k
# ---------------------------------------------------------------- the tower
def tower(P, lx=-1., v=(.35, 3.3), glow=1., sway=0):
    o, m = np.zeros((H, W, 3)), np.zeros((H, W), bool); S, R, F, G, D, LT = (P[k] for k in ('stone', 'roof', 'flag', 'gold', 'door', 'lamp'))
    def wall(x, r, y0, y1, **k): return drum(o, m, x, r, y0, y1, S, k.pop('v', v), lx, seed=int(x), brick=k.pop('brick', (4, 7)), line=k.pop('line', .8), **k)
    def band(x, r, y, a=4, b=1):
        """A stone ring: a lit edge over a dark one."""
        for d, t in ((0, a), (1, a - 1), (2, b)): q = (np.abs(X - x) <= r) & (Y == y + d); o[q] = S[t]; sh = q & (X - x > r * .45) if lx < 0 else q & (X - x < -r * .45); o[sh] = S[max(0, t - 1)]; m[q] = 1
    def roof(x, r, y0, tip, ball=True):
        cone(o, m, x, y0, r, x, tip, R, (.25, 3.4), lx, flare=1.3, rows=4); q = (np.abs(X - x) <= r) & (Y == y0 + 1); o[q] = R[0]; m[q] = 1
        if ball: o[tip - 5:tip + 1, x] = G[1]; m[tip - 5:tip + 1, x] = 1; o[tip - 2:tip, x - 1:x + 2] = G[1]; m[tip - 2:tip, x - 1:x + 2] = 1; o[tip - 2, x - 1] = G[2]; o[tip - 1, x + 1] = G[0]
    def corbel(x, r, y, n):
        """Where a turret hangs on the wall: it narrows to a point in rings."""
        for i in range(n): w = max(0, int(round(r * (1 - (i + 1) / n) ** .8))); q = (np.abs(X - x) <= w) & (Y == y + i); o[q] = S[3 if i % 3 == 0 else 2 if i % 3 == 1 else 1]; o[q & ((X - x) * -lx > w * .3)] = S[1]; m[q] = 1
    def arch(x, y, w, h, c=None, frame=3):
        """A window with a round head: a pale frame, a dark or lit inside, a sill."""
        q = (np.abs(X + .5 - x - w / 2) <= w / 2) & (Y >= y) & (Y < y + h); q &= ~((Y == y) & ((X == x) | (X == x + w - 1))) if w > 2 else True; f = nd.binary_dilation(q, np.ones((3, 3))) & ~q & (Y < y + h); o[f] = S[frame]; o[q] = S[0] if c is None else c; o[y + h, x - 1:x + w + 1] = S[4]; m[f | q] = 1; return q
    def banner(x, w, y, h, k=0):
        """Royal blue cloth on a gold rod: a lit fold, a shaded one, a gold hem and two points. It swings by whole dots, more the lower down."""
        o[y - 1, x - 1:x + w + 1] = G[1]; o[y - 1, x - 1] = G[2]
        for i in range(h):
            dx = int(np.round((i / h) ** 1.4 * 1.6 * np.sin(6.283 * (sway + k) - i / 11.))); q = i / h
            for j in range(w):
                cut_ = h - 1 - i < (w // 2 - abs(j - w // 2)) * 1.0
                if cut_: continue
                c = F[2] if j == 1 else F[0] if j == w - 1 else F[1]; rim_ = h - 2 - i < (w // 2 - abs(j - w // 2)); c = G[1] if rim_ else c; o[y + i, x + j + dx] = c; m[y + i, x + j + dx] = 1
            if w >= 7 and 7 <= i <= 13: 
                d = abs(i - 10); 
                for j in range(w // 2 - (3 - d), w // 2 + (3 - d) + 1): 0 < j < w - 1 and o[y + i, x + j + dx].__setitem__(slice(None), G[1] if (d + abs(j - w // 2)) != 0 else G[2])
    def teeth(x0, x1, y, foot, t=0):
        """A wall between towers with teeth on it."""
        q = (X >= x0) & (X <= x1) & (Y >= y + (((X - x0) // 3) % 2 == 1) * 3) & (Y <= foot); row = (Y - y) // 4; j = ((Y - y) % 4 == 3) | ((X + row * 3) % 7 == 0); g = np.where(j, 1 + t, 2 + t); g = np.where((Y - y) == 3, 3 + t, g); o[q] = S[g.clip(0, 5)][q]; e = q & ~np.roll(q, 1, 0); o[e] = S[4]; m[q] = 1
    # behind: two back towers and the walls
    wall(T - 26, 6, 250, FT); band(T - 26, 7, 250); roof(T - 26, 9, 249, 228); wall(T + 32, 5, 262, FT); band(T + 32, 6, 262); roof(T + 32, 8, 261, 242)
    teeth(T - 40, T - 8, 276, FT); teeth(T + 8, T + 42, 278, FT, -1)
    # the great shaft, wider at its foot
    rad = lambda y: np.interp(y, (188, 256, 274, 300), (11, 11, 12, 16)); wall(T, rad, 190, FT, brick=(5, 8), v=(v[0] - .1, v[1]), wide=.6)
    # ribs, rings
    for y in (238,): q = m & (np.abs(X - T) <= 11) & (Y == y); o[q] = S[4]; o[np.roll(q, 1, 0) & m] = S[1]
    # a turret on its side, half way up
    corbel(T + 14, 5, 265, 9); wall(T + 14, 5, 242, 264); band(T + 14, 6, 242); band(T + 14, 5, 262); roof(T + 14, 8, 241, 217)
    # head: arches that carry a wider room, its light, a rail
    for i in range(6): r = 11 + (i + 1) * .75; q = (np.abs(X - T) <= int(r)) & (Y == 192 - i); o[q] = S[1]; tooth = q & (((X - T) % 5) < 3); o[tooth] = S[3]; o[tooth & ((X - T) % 5 == 0)] = S[4]; o[q & (X - T > 9)] = np.where(((X - T) % 5 < 3)[..., None], S[2], S[0])[q & (X - T > 9)]; m[q] = 1
    wall(T, 15, 172, 186, line=.4); band(T, 17, 184, 4, 1)
    for i, dx in enumerate((-12, -5, 2, 9)):
        q = arch(T + dx - (0 if i < 3 else 0), 174, 4 if i in (1, 2) else 3, 9, LT[1], 4 if i < 3 else 3); d = np.abs(Y - 179) / 5. + np.abs(X - T) / 26.; o[q] = LT[np.where(d < .55 * glow + .1, 2, np.where(d < .95 * glow + .1, 1, 0))][q]
    band(T, 16, 171, 5, 2); roof(T, 18, 170, 134); q = (np.abs(X - T) <= 18) & (Y == 172); o[q] = S[1]
    # windows, all dark
    for y, h in ((203, 6), (221, 6), (246, 6)): arch(T - 1, y, 3, h)
    arch(T + 13, 249, 2, 6); arch(T - 27, 259, 2, 5); arch(T + 31, 270, 2, 5); arch(T + 25, 286, 2, 5); arch(T - 26, 286, 2, 5)
    banner(T - 10, 6, 197, 30); banner(T + 4, 6, 197, 30, .15); banner(T - 36, 5, 281, 14, .3); banner(T + 36, 5, 283, 13, .5)
    # the gatehouse in front
    gx = T - 2; q = (np.abs(X - gx) <= 12) & (Y >= 274) & (Y <= FT); row = (Y - 274) // 4; g = np.where(((Y - 274) % 4 == 3) | ((X + row * 4) % 7 == 0), 2, 3); o[q] = S[g][q]; o[q & (X - gx > 9)] = S[2]; o[q & (X - gx < -10)] = S[4]; m[q] = 1
    for i in range(16): w = int(i * .95) + 1; q = (np.abs(X - gx) <= w) & (Y == 261 + i); inner = q & (np.abs(X - gx) <= w - 4) & (i > 5); o[q] = R[3]; o[q & ((X - gx) * -lx > 0)] = R[1]; o[q & (np.abs(X - gx) == w - 3)] = R[0]; o[inner] = S[3]; m[q] = 1
    o[257:261, gx] = G[1]; m[257:261, gx] = 1; o[269:273, gx - 0:gx + 1] = S[0]
    a = ((X - gx) / 5.5) ** 2 + ((Y - 289) / 7.) ** 2 <= 1; k = (a & (Y < 289)) | ((np.abs(X - gx) <= 5) & (Y >= 289) & (Y <= FT)); f = nd.binary_dilation(k, np.ones((3, 3)), iterations=1) & ~k & (Y <= FT); o[f] = S[5 if lx < 0 else 4]; o[k] = D[1]; o[k & ((X - gx) % 3 == 0)] = D[0]; o[k & (Y % 6 == 2)] = D[0]; o[293, gx + 2] = G[1]
    for s_ in (-1, 1): x = gx + 15 * s_; wall(x, 3, 276, FT, brick=(4, 5)); band(x, 4, 276); roof(x, 6, 275, 260, False); 
    return o, m, (T, 178)
# ---------------------------------------------------------------- land
def pine(o, x, foot, h, P, lt=-1):
    C = P['pine']; o[foot - 2:foot + 1, x] = P['bark'][0]
    for i in range(h):
        y = foot - 2 - i; q = i / h; step = (i % 5) / 5.; w = max(0, int(round((1 - q) * h * .27 * (1.15 - .5 * step)))); a = np.arange(x - w, x + w + 1); s = (a - x) / max(1, w) * lt; o[y, a] = C[np.where(s > .25, 3 if i % 5 > 1 else 2, np.where(s > -.3, 2 if i % 5 > 0 else 1, 1 if i % 5 > 1 else 0))]
def hill(o, P, v):
    """The hill it stands on: grey rock breaking through green, pines, and the road going up to the door."""
    K, N = P['rock'], P['hill']; L = dict(g=(-.6, -.6, .5), h=(.6, -.5, .4))[v]; s = -1 if v == 'g' else 1
    c = crest((0, 338), (230, 334), (310, 328), (352, 319), (372, 311), (384, 303), (392, 300), (470, 300), (478, 304), (488, 312), (508, 320), (560, 326), (639, 336)); hh = Y - c[None]; side = np.clip((X - 430) / 52., -1, 1) * np.exp(-((X - 430) / 90.) ** 2)
    m1 = land(o, c, N, 2.7 + side * s * .9 - hh / 26. + (hh < 2) * .8 + .5 * np.sin(X / 17. + hh / 7.), n=8, soft=3, least=6)
    k, far = road(o, [(462, 338, 4.4), (474, 329, 3.6), (458, 321, 3.), (424, 315, 2.6), (408, 309, 2.2), (418, 304, 2.2), (428, 300, 3.4)], m1, P['road'], 2.9, edge=False)
    for x, y, h in ((366, 317, 17), (374, 314, 22), (383, 309, 18), (390, 304, 13), (478, 308, 15), (486, 314, 23), (495, 319, 19), (504, 322, 25), (516, 325, 18), (354, 322, 13), (344, 325, 18), (396, 318, 12), (446, 315, 11), (490, 325, 15)): pine(o, x, y, h, P, s)
    for x, y, a in ((394, 306, 7), (386, 310, 6), (402, 308, 5), (470, 307, 8), (480, 312, 6), (486, 319, 8), (464, 310, 5), (377, 321, 5), (440, 326, 4), (496, 324, 5)): boulder(o, x, y, a, K, s, m1)
def boulder(o, x, foot, a, K, lt, m):
    """A grey rock sitting in the hill: a pale top, a mid face to the light, a dark one away from it."""
    r = np.random.default_rng(x); k = (np.abs(X - x) <= a * (1 - .5 * np.clip((foot - Y) / a, 0, 1) ** 2)) & (Y <= foot) & (Y > foot - a * 1.05); cut_ = X - x - (foot - Y) * .3 * lt - r.integers(-1, 2); g = np.where(cut_ * lt > 0, 3, 1); g = np.where((foot - Y) > a * .72, 4, g); g = np.where((Y == foot) | (k & ~np.roll(k, 1 if lt > 0 else -1, 1)), 0, g); o[k] = K[g][k]
def near(o, P, v, t):
    G, RD, LF = P['grass'], P['road'], P['leaf']; L = dict(g=(-.7, -.6, .5), h=(.5, -.5, .4))[v]
    if v == 'g': m2 = woods.front(o, P, t)
    else:
        c = crest((0, 338), (120, 326), (240, 336), (330, 338), (400, 336), (470, 332), (540, 328), (639, 334)) + wob(6, (1.2, 80)); hh = Y - c[None]; m2 = land(o, c, G, 2.9 + .8 * np.sin((X + 40) / 52.) - hh / 22., n=8, least=6)
        road(o, [(400, 352, 13), (440, 346, 9), (474, 341, 6.4), (472, 336, 5.), (460, 333, 4.2)], m2, RD, lambda f: 2.2 + f * .1)
        for x, y, h, s in ((322, 344, 26, 1), (308, 347, 34, 2), (290, 346, 26, 3), (500, 338, 24, 4), (514, 341, 34, 5), (530, 338, 26, 6), (120, 332, 20, 7), (136, 336, 28, 8), (24, 342, 32, 9), (4, 344, 40, 10), (600, 336, 26, 11), (622, 340, 36, 12), (210, 338, 24, 13)): tree(o, x, y, h, s, LF, P['bark'], L)
    c = crest((0, 334), (90, 338), (200, 346), (300, 350), (400, 351), (470, 347), (560, 344), (639, 348)) + wob(8, (1., 60)); hh = Y - c[None]; m3 = land(o, c, G, 4.35 + .5 * np.sin(X / 47. + 2.2) - np.maximum(hh, 0) ** .85 / 15., n=8, least=6)
    rd, far = road(o, [(-20, 344, 12), (60, 347, 15), (150, 354, 18), (240, 358, 20), (310, 358, 19), (360, 355, 16), (400, 351, 13), (420, 348, 11)], m3 | m2, RD, lambda f: 2.4 + f * .075)
    lawn = m3 & ~nd.binary_dilation(rd, iterations=3); lip = m3 & ~np.roll(m3, 1, 0) & ~rd; o[lip] = G[5]; Q.grass(o, lawn, P, 70, 362, 5, t); Q.flowers(o, lawn.copy(), [(486, 366, 26, 9, 26), (560, 372, 40, 14, 40), (314, 376, 14, 12, 10), (130, 392, 60, 16, 20), (20, 380, 30, 20, 16)], P, 4, hx(dict(g='fffdf2 f8d060 f49a90 fff0a0', h='f8b0a0 f8d070 c07898 fff0b0')[v]))
# ---------------------------------------------------------------- the sky
SPAN = 216          # how far a cloud drifts before the next like it stands in its place
def clouds(o, P, v, t):
    lt = dict(g=(-.62, -.70, .34), h=(-.45, -.75, .4))[v]; far, mid = int(round(SPAN / 2 * t)), int(round(SPAN * t))
    for n, x, y, f in (('bit', 14, 292, 0), ('small', 64, 286, 1), ('bit', 40, 270, 1)):
        for i in range(-1, 6): puff(o, n, x + i * SPAN // 2 + far , y, P['pale'], lt, bool(f))
    puff(o, 'great', T + 2, 272, P['puff'], lt)
    for n, x, y, f in (('small', 326, 130, 0), ('wide', 338, 204, 0), ('bit', 490, 124, 1), ('tall', 80, 250, 1), ('broad', 196, 268, 0), ('wide', 60, 190, 0), ('small', 250, 200, 1), ('wide', 590, 210, 1), ('tall', 620, 286, 0)): puff(o, n, x, y, P['puff'], lt, bool(f)) if not t else [puff(o, n, x + mid - i * SPAN, y, P['puff'], lt, bool(f)) for i in (0, 1) if 300 < x < 510]
def scene(v, t=0.):
    P = pal(v); o = np.zeros((H, W, 3)); S = P['sky']; n = len(S) - 1
    paint(o, Y >= 0, S, np.interp(Y, dict(g=(0, 96, 176, 246, 306), h=(0, 80, 150, 206, 256, 306))[v], np.arange(n + 1) * .9999), n=16)
    clouds(o, P, v, t)
    if v == 'g': woods.day(o, P, t * 6)
    else: c = crest((0, 306), (120, 296), (260, 308), (380, 303), (520, 308), (639, 296)); land(o, c + wob(3, (2, 90)), P['far'], np.clip((Y - 300) / 12., 0, 1.9), n=8)
    pulse = np.round(1.5 + 1.5 * np.sin(6.283 * 4 * t)); halo(o, T, 178, 21 + 2 * pulse, P['lamp'][1]); a, m, L = tower(P, -1. if v == 'g' else -.9, glow=.75 + .15 * pulse, sway=t * 8); o[m] = a[m]
    woods.castle_hill(o, P, t * 6, boulder, m) if v == 'g' else hill(o, P, v)
    near(o, P, v, t * 6)
    for i, (x, y, big) in enumerate(((398, 150, 1), (385, 163, 0), (459, 144, 1), (473, 157, 0), (402, 176, 1), (468, 186, 0), (392, 214, 0))): f = ('up', 'mid', 'dn', 'mid')[int(np.floor((t * 54 + i * .37) * 4 + 1e-6)) % 4]; crow(o, x + 5 * np.sin(6.283 * 5 * t + i), y + 3 * np.cos(6.283 * 5 * t + i), ('' if big else 's_') + f, P['crow'][0])
    if v == 'h': Q.lamplit(o, P, 60, 18); Q.her(o, 350, 356, P, dark=.6, rim=hx('fcb878')[0], tint=(.76, .56, .68))
    else: Q.her(o, 350, 356, P)
    return o
if __name__ == '__main__':
    for v in sys.argv[1]: o = scene(v); Q.save(v, o); print(v, 'colours', len(np.unique(o.round().reshape(-1, 3), axis=0)))

"""Home again, drawn from nothing: dusk, the castle on its rise, the gate open and lit, and everybody out along the road. Layers for comic.js. `python3 castlecrowd.py` draws it, `python3 castlecrowd.py js` puts it in the game."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scenekit import *
W, H = 480, 440
CX, HZ = 240, 190                                                       # the middle of the road, and the height of our eyes
SKY = '161c42 222a5c 34346e 4e4280 70508a 9a5f8c c87a80 eaa072 f8c884'; AT = [0, 34, 66, 92, 114, 134, 152, 168, 186]
COOL = ramp('1b1b36 2b2c50 40416a 5a5a86 7a759e a08ea4 d0a898 f2cca0'); WARM = ramp('2a1c34 4c3048 784a50 a86a54 d4965e f0c076 fcdf9c fff4cc')
ROOF = ramp('141a40 1e2a60 2c4288 4060ac 6484c4 a49cc0 e0b4a8'); RW = ramp('241c44 34305c 54487c 80648c b88888 e0ac88 f4d0a0')
RED = ramp('4c1428 7a1e30 aa2e38 d44c44 ee7c5c'); GOLD = ramp('8a5424 c48a34 ecbc50 fce08c fff4c8')
GRASS = ramp('141f36 1c2f40 28444a 3a5c50 587a54 8a9858 c8b468'); LEAFS = ramp('121a34 1a2c40 26444c 3a6050 5c8056 94a05c')
def road_half(y): return 9 + .245 * (y - HZ)
def warmth(o, x=CX, y=262, rx=150, ry=120): Y, X = grid(o); return np.clip(1.1 - np.hypot((X - x) / rx, (Y - y) / ry), 0, 1)
def lit(w, up=0): return (w, WARM, up)
def heavens(o):
    sky(o, SKY, AT, soft=.6)
    for x, y, b in ((152, 24, 1), (171, 41, 0), (206, 22, 0), (226, 47, 1), (302, 34, 0), (321, 66, 1), (334, 20, 0), (158, 84, 0), (284, 10, 1), (129, 47, 0), (96, 18, 1), (64, 52, 0), (28, 26, 0), (372, 15, 0), (398, 58, 0), (436, 24, 1), (462, 70, 0), (110, 80, 0), (12, 74, 0), (250, 14, 0), (144, 96, 0), (356, 40, 0)): star(o, x, y, big=bool(b), dim='5a64a4')
    crescent(o, 190, 62, 8)
    C = '2c2c62 443c78 6a4c88 a0688e d88c88 f4b890'
    cloud(o, [(24, 98, 26), (112, 100, 20), (58, 88, 28), (88, 90, 26), (0, 104, 22), (128, 106, 15), (40, 102, 24), (76, 102, 26), (104, 106, 16)], C, (.8, -.6), 112)
    cloud(o, [(478, 74, 26), (388, 82, 20), (446, 64, 30), (414, 70, 26), (366, 88, 14), (430, 82, 26), (462, 86, 24), (398, 88, 18)], C, (-.8, -.6), 93)
    cloud(o, [(150, 132, 12), (166, 128, 14), (134, 135, 9), (182, 134, 10), (158, 135, 12)], C[7:], (.7, -.7), 138); cloud(o, [(344, 132, 13), (360, 128, 13), (328, 136, 9), (376, 135, 9), (352, 136, 12)], C[7:], (-.7, -.7), 139)
def far(o):
    """Hills behind, two rows, the nearer one darker, with firs on it."""
    Y, X = grid(o)
    for base, c, e, w in ((166, '6a5488', 'a4748e', (31., 9, 1.)), (180, '40406e', '6a5886', (23., 7, 2.4))):
        t = base - w[1] * np.sin(X / w[0] + w[2]) - 4 * np.sin(X / 11. + w[2] * 2) - np.abs(X - 240) * .06; m = Y >= t; fill(o, m, c); fill(o, m & (Y < t + 1.5), e)
    for x in list(range(4, 112, 9)) + list(range(372, 480, 9)):
        h = 13 + int(rnd(x) * 9); b = 196 - int(6 * np.sin(x / 23. + 2.4))
        for i in range(h): k = int((i % 5) * .5 + i * .28); fill(o, box(o, x - k, b - h + i, x + k + 1, b - h + i + 1), '28305a')
def poles(o, x, y0, y1): fill(o, box(o, x, y0, x + 1, y1), '2a1c34'); fill(o, box(o, x, y0 - 1, x + 1, y0), 'fce08c')
def keep(o):
    """The old castle, up behind the wall: five towers, no two the same height."""
    w = warmth(o, CX, 250, 170, 95) * .7
    # the rise it stands on
    Y, X = grid(o); t = 172 + ((X - 240) / 74.) ** 2 * 9; m = (Y > t) & (np.abs(X - 240) < 150); fill(o, m, GRASS[1]); fill(o, m & (Y < t + 2), GRASS[3])
    R = COOL; F = lit(w)
    T = lambda x, y0, y1, r, **k: tower(o, x, y0, y1, r, R, lit=.85, hi=5.6, lo=.7, fire=F, **k)
    T(170, 128, 196, 11, seed=3, sw=7, sh=5); crown(o, 170, 126, 13, R, .85, n=4, h=4, hi=5.6)
    T(312, 118, 196, 12, seed=4, sw=7, sh=5); crown(o, 312, 116, 14, R, .85, n=4, h=4, hi=5.6)
    T(262, 88, 170, 16, seed=1); crown(o, 262, 88, 19, R, .85, n=5, hi=5.8)
    wall(o, 184, 138, 298, 196, 2.2 + (X - 184) / 114 * .9 - (np.abs(X - 262) < 22) * (Y < 175) * .4, R, 8, 5, seed=7, odd=.12, fire=F); teeth(o, 184, 298, 138, R, t=3)
    T(214, 104, 178, 13, seed=2); crown(o, 214, 104, 16, R, .85, n=4, hi=5.7)
    def roofs(o, R):
        cone(o, 170, 100, 122, 13, R, hi=5, seed=1); cone(o, 312, 86, 112, 14, R, hi=5, seed=2); cone(o, 262, 48, 84, 19, R, hi=5.2, seed=3, rows=7); cone(o, 214, 70, 100, 16, R, hi=5.2, seed=4, rows=6)
    roofs(o, ROOF)
    # the great hall, its gable to us
    m = area(o, [(222, 196), (222, 156), (240, 134), (258, 156), (258, 196)]); laid(o, m, (X - 222) / 8, (Y - 134) / 5, np.full(m.shape, 3.4), COOL, 9, odd=.1, fire=lit(w + .1))
    for s in (1, -1):
        for k, c in ((0, ROOF[1]), (1, ROOF[3]), (2, ROOF[2]), (3, ROOF[4 if s > 0 else 3])): fill(o, line_(o, [(240, 131 + k), (240 + s * 21, 157 + k)]), c)
    window(o, 237, 147, 7, 15, frame='2b2c50')
    for x, y, a, b in ((263, 106, 5, 10), (268, 128, 4, 8), (213, 120, 5, 9), (218, 126 + 12, 4, 7), (171, 142, 4, 7), (313, 132, 5, 8), (276, 150, 5, 9), (290, 150, 5, 9), (195, 152, 5, 9), (258, 156 - 12, 4, 7)): window(o, x, y, a, b, frame='1b1b36', bar=a > 4)
def ivy(o, x, y, w, h, seed):
    """Ivy down a wall: strands of small clumps, lit at their tops, thinner towards the end of each strand."""
    g = np.random.default_rng(seed); P = []; n_ = max(2, w // 3); mid = (n_ - 1) / 2
    for i in range(n_):
        a = x + (i - mid) * 3; tall = h * (1 - .55 * (abs(i - mid) / max(1, mid)) ** 1.3) * (.72 + .28 * g.random()); n = int(tall / 2.6)
        for j in range(n): a += g.random() * 1.6 - .8; P.append((y + h - j * 2.6, a, j / n))
    for b, a, u in sorted(P, key=lambda q: -q[0])[::-1]:
        t = 2 + (g.random() > .62) + (g.random() > .9); st = LEAF[g.integers(4)]
        for r, row in enumerate(st):
            for q, ch in enumerate(row):
                X_, Y_ = int(a + q - 2), int(b + r)
                if ch == '#' and 0 <= X_ < W and 0 <= Y_ < 268: o[Y_, X_] = LEAFS[t if r == 0 else t - 1 if r < len(st) - 1 else 1]
GOOSE = ('....www.......', '...wwwww......', '..owkwww......', 'ooowwwww......', '..o.wwww......', '....wwws......', '....www.......', '....www....w..', '....wwwwwwwww.', '...wwwwwwwwws.', '...wwwsswwwss.', '...wwwwssssss.', '....wwwwwsss..', '.....sssss....', '......o.o.....', '.....oo.oo....')
def goose(o, x, y, flip=False): p = stamp(GOOSE, dict(w='fff4dc', s='b4a8c4', k='241828', o='e8903c')); p = p[:, ::-1] if flip else p; over(o, outline(p, '34284c', sides=((1, 0), (-1, 0), (0, -1), (0, 1))), x, y - len(GOOSE))
def gate(o):
    """The wall and the gate, wide open, with the light of the whole yard behind it."""
    Y, X = grid(o); w = warmth(o, CX, 262, 130, 88)
    R = COOL; F = lit(w)
    for q, s in ((((-6, 188), (100, 184), (100, 270), (-6, 250)), 1), (((380, 184), (486, 188), (486, 250), (380, 270)), 2)): slant(o, q, 1.6 + np.abs(X - 240) / 240 * .5, R, 13, 13, seed=s, odd=.14)
    for i in range(9): x = 90 - i * 12; h_ = 7 - i // 4; yy = 185 + i // 3; teeth(o, x, x + 8 - i // 4, yy, R, t=2, h=h_, w=9, side=1); teeth(o, 472 - x + 0, 472 - x + 8 - i // 4, yy, R, t=2, h=h_, w=9, side=-1)
    wall(o, 118, 184, 362, 268, 2.4 - (Y - 180) / 90 * .4, R, 9, 6, seed=11, odd=.12, fire=F); teeth(o, 122, 360, 184, R, t=2, w=8, gap=6, h=7)
    for c in (118, 362): tower(o, c, 158, 270, 18, R, .85, 5.2, .7, seed=12 + c, sw=10, sh=6, fire=F); crown(o, c, 156, 21, R, .85, n=6, hi=5.4)
    wall(o, 198, 170, 282, 268, 3. + 0 * X, R, 8, 6, seed=14, odd=.14, fire=F); teeth(o, 200, 282, 170, R, t=3, w=8, gap=6, h=7)
    for c in (194, 286): tower(o, c, 160, 270, 14, R, .85, 5.4, 1.1, seed=15 + c, sw=9, sh=6, fire=F); crown(o, c, 160, 17, R, .85, n=5, hi=5.6, lo=1.2)
    for c, y0, y1, r in ((118, 116, 152, 21), (362, 116, 152, 21), (194, 126, 156, 17), (286, 126, 156, 17)): cone(o, c, y0, y1, r, ROOF, hi=5.2, seed=c, rows=7)
    for i, x in enumerate((141, 155, 168, 176, 306, 318, 331, 343)):
        p, cx, b = one(500 + i, 27, 1 if x < 240 else -1, .1, child=False, hat=(None, 'cap', None, 'brim')[i % 4], arms=(('up', 'down'), ('high', 'high'), ('wave', 'up'), ('down', 'high'))[i % 4], hold=(None, 'flag', None, 'kerchief')[i % 4]); q = pane(W, H); over(q, p, x - cx, 196 - b); q[183:] = 0; over(o, q)
    for a, b in ((136, 178), (302, 344)): teeth(o, a, b, 184, COOL, t=2, w=7, gap=8, h=5)
    ivy(o, 100, 200, 22, 70, 3); ivy(o, 136, 222, 9, 46, 5); ivy(o, 372, 214, 14, 56, 7); ivy(o, 40, 196, 30, 60, 9); ivy(o, 440, 200, 30, 60, 11); ivy(o, 176, 186, 6, 30, 13); ivy(o, 303, 226, 7, 40, 15)
    # through the arch: the yard, all light
    m = archm(o, CX, 268, 50, 70); v = (Y - 198) / 70.; k = step(np.clip(1.2 + v * 4.4 - np.abs(X - CX) / 25 * .9, 0, 5), 6, bayer(o), .7); o[m] = ramp('a8543c d47c40 f0a44c fcc868 ffe494 fff6d0')[k][m]
    yard = [(218, 262), (218, 236), (224, 230), (230, 236), (230, 262)]; fill(o, area(o, yard) & m, 'c87440'); yard = [(250, 262), (250, 232), (257, 225), (264, 232), (264, 262)]; fill(o, area(o, yard) & m, 'c87440'); window(o, 222, 242, 4, 7, 'fff6d0', 'ffe494', 'a8543c', bar=False); window(o, 255, 240, 4, 7, 'fff6d0', 'ffe494', 'a8543c', bar=False)
    arch(o, CX, 268, 50, 70, 7, np.full(w.shape, 5.) - np.abs(X - CX) / 40 - (198 - Y > 0) * .6, WARM, n=11, sh=7, seed=5)
    # the doors, folded back
    for s in (-1, 1):
        a = CX + s * 25; q = [(a, 214), (a - s * 9, 222), (a - s * 9, 264), (a, 268)]; d = area(o, q) & m; t = np.where(((X - a) * s) % 3 == 0, 0, 1); o[d] = ramp('4c2c30 7c4838')[t][d]
        for y in (228, 250): fill(o, d & (np.abs(Y - y) < 1), '2a1c34')
        fill(o, edge(d, -s, 0) & (np.abs(X - a) > 7), 'f0a44c')
    for x in (207, 272): fill(o, box(o, x - 1, 208, x + 2, 209), '2a1c34'); fill(o, box(o, x - 2, 209, x + 3, 211), '4c2c30'); fill(o, box(o, x - 2, 211, x + 3, 217), 'fcc868'); fill(o, box(o, x - 1, 212, x + 2, 216), 'fff6d0'); fill(o, box(o, x - 2, 217, x + 3, 218), '4c2c30')
    # slits
    for x, y in ((192, 184), (285, 184)): window(o, x, y, 5, 10, frame='2a1c34')
    for x, y in ((115, 180), (360, 180)): window(o, x, y, 6, 11, frame='1b1b36')
def ground(o):
    Y, X = grid(o); hf = road_half(Y); near = np.clip((Y - 262) / 178., 0, 1); u = np.abs(X - CX) - hf; glow = np.clip(1.25 - near * 1.15 - np.clip(u, 0, 99) / 90, 0, 1.2)
    g = Y >= 264 + np.minimum(3, np.abs(X - CX) * .01); T = 1.02 + glow * 2.9 ; k = step(T, len(GRASS), bayer(o), .3); o[g] = GRASS[k][g]
    r = np.random.default_rng(4)
    for i in range(420): y = 268 + int(r.random() ** .8 * 170); x = int(r.random() * 480); n = (y - 262) / 178; abs(x - CX) > road_half(y) + 3 and tuft(o, x, y, GRASS[max(0, k[y, x] - 1):k[y, x] + 3], 3 if n > .3 else 2, 3 + int(n * 5), i)
    rag = np.round((rnd(Y // np.maximum(2, 2 + ((Y - 262) / 40).astype(int)), X > CX) - .3) * (1 + near * 5)); m = (Y >= 262) & (u < rag); T = 1.9 + np.clip(1.3 - near * 1.3, 0, 2) * 3.6 - (np.abs(X - CX) / np.maximum(hf, 1)) ** 2 * .8; w = np.clip(1.3 - near * 1.12 - (np.abs(X - CX) / np.maximum(hf, 1)) ** 2 * .3, 0, 1); cobbles(o, m, HZ, CX, T, COOL, sw=5.4, rows=1.75, seed=2, fire=(w, WARM, 0), jit=.12)
    e = m & ~(np.roll(m, 1, 1) & np.roll(m, -1, 1)); fill(o, e & (near > .1), COOL[0])
    for i in range(150):                                              # grass that leans over the edge of the road
        n = rnd(i, 1) ** .8; y = 272 + n * 166; s = 1 if i % 2 else -1; x = CX + s * (road_half(y) + 1 + rnd(i, 2) * 2); tuft(o, int(x), int(y), GRASS[1 + (y < 330):5 + (y < 330)], 3, 3 + int(n * 6), i)
def cloth(o):
    for x, wv in ((150, 0.), (314, 1.3)): banner(o, x, 196, 16, 50, RED, GOLD, wave=wv)
    for x, wv in ((189, .4), (281, 2.)): banner(o, x, 200, 11, 38, RED, GOLD, wave=wv, tail=5)
STR = [((214, 98), (170, 120), 7), ((262, 80), (214, 98), 5), ((262, 80), (312, 110), 7), ((170, 122), (118, 150), 8), ((312, 112), (362, 150), 9), ((194, 158), (286, 158), 9)]
def strings(f, n=6):
    """What's strung from tower to tower, and the flags on top: all of it moves a little."""
    o = pane(W, H); sw = np.sin(f / n * 2 * np.pi)
    for k, (p, q, d) in enumerate(STR):
        L = sagline(p, q, d + sw * (1 if k % 2 else -1) * .6); fill(o, line_(o, L), '241c44'); n_ = int(np.hypot(p[0] - q[0], p[1] - q[1]) / 7)
        for i in range(1, n_):
            x, y = L[int(i / n_ * 59)]; x, y = int(round(x)), int(round(y))
            if i % 3 == 2: lantern(o, x, y + 1); continue
            R = RED if i % 3 == 0 else GOLD; dx = int(round(sw * .6 * (1 if (i + k) % 2 else -1))); c = R[2]; o[y + 1, x - 2:x + 3] = R[1]; o[y + 2, x - 1:x + 2] = c; o[y + 3, x - 1 + max(dx, 0):x + 2 + min(dx, 0)] = c; o[y + 4, x + dx] = R[3]
    for x, y, w, h, R in ((262, 38, 15, 7, RED), (214, 60, 13, 6, GOLD), (170, 91, 11, 5, RED), (312, 77, 11, 5, GOLD), (118, 107, 12, 6, GOLD), (362, 107, 12, 6, RED), (194, 117, 10, 5, RED), (286, 117, 10, 5, RED)): poles(o, x, y, y + 12); pennant(o, x, y, w, h, R, f, n)
    return o
def scene():
    o = pane(W, H); heavens(o); far(o); keep(o); gate(o); ground(o); cloth(o); return o
# ---- people
SHEET = dict(witch_plum=('14', (444, 89, 671, 462)), witch_red=('17', (167, 45, 341, 392)), witch_white=('15', (530, 33, 781, 405)), witch_green=('16', (1143, 59, 1438, 392)), baker=('18', (23, 485, 366, 1310)), baker_up=('18', (1288, 19, 1548, 473)), inn=('19', (741, 377, 1048, 1041)), inn_up=('19', (1382, 27, 1651, 531)),
             lamp=('20', (355, 433, 804, 1051)), lamp_go=('20', (272, 17, 482, 391)), smith=('12', (9, 347, 355, 1043)), bard=('12', (480, 327, 776, 1042)), pedlar=('12', (1361, 345, 1640, 1045)), knight=('12', (932, 319, 1226, 1045)), noble=('67', (945, 905, 1241, 1219)), toast=('67', (624, 157, 1028, 771)), maid=('70', (586, 885, 801, 1226)), turnip=('71', (1237, 63, 1649, 738)), turnips=('71', (546, 878, 869, 1271)), garden=('73', (1097, 225, 1456, 783)), herbs=('73', (640, 876, 837, 1185)), guard=('69', (717, 742, 894, 1104)), king=('74', (360, 766, 569, 1080)), queen=('75', (200, 859, 472, 1267)), bec=('09', (1572, 165, 1767, 680)), her=('01', (1411, 63, 1601, 548)), him=('08', (1272, 74, 1507, 619)))
def face_(k, tall, o):
    """Eyes and mouths put in by hand where the sheet's were too faint for this light."""
    if (k, tall) == ('herbs', 62): fill(o, box(o, 11, 16, 13, 20) | box(o, 18, 16, 20, 20), '241828'); fill(o, box(o, 14, 21, 17, 22), '8c3838')
    return o
def his(k, tall):
    """Somebody off a character sheet, at the sheet's own dots or a whole face's worth of them; nothing smaller than reads."""
    f = f'/tmp/castle-{k}-{tall}.npy'
    if os.path.exists(f): return face_(k, tall, np.load(f))
    from biglift import figure
    n, b = SHEET[k]; o = figure(n, b, tall, k=44, face=(.1, .34)); h, w = o.shape[:2]
    if k in ('bard', 'pedlar', 'knight', 'smith'): o[:int(h * .42), int(w * (.86 if k == 'smith' else .82)):] = 0
    if k == 'smith': o[:int(h * .24), int(w * .74):] = 0
    l, c = nd.label(o[..., 3] > 0, np.ones((3, 3))); z = nd.sum(o[..., 3] > 0, l, range(1, c + 1)); big = z.max(); o[np.isin(l, [i + 1 for i in range(c) if z[i] < (.004 if k == 'witch_green' else .05) * big])] = 0
    ys, xs = np.where(o[..., 3] > 0); o = o[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; np.save(f, o); return face_(k, tall, o)
def set_(o, p, x, y, flip=False): p = p[:, ::-1] if flip else p; return over(o, p, x - p.shape[1] // 2, y - p.shape[0] + 1)
def shade(o, x, y, w, c='1b1b36'): fill(o, oval(o, x, y, w, max(1.5, w * .17)), c)
TOPS = 'red teal cream blue gold green rose brown plum slate'.split(); POSE = [('up', 'down'), ('wave', 'hip'), ('high', 'down'), ('clap', 'clap'), ('up', 'up'), ('mouth', 'up'), ('down', 'wave'), ('hip', 'high'), ('wave', 'wave'), ('high', 'high')]; UP = {'up': 'high', 'wave': 'up', 'high': 'up', 'clap': 'clap', 'mouth': 'mouth', 'down': 'down', 'hip': 'hip'}
def one(i, h, side, near, f=0, **k):
    """The i-th of the crowd: nobody's quite like their neighbours. f: 1 is the other half of a wave."""
    g = np.random.default_rng(900 + i); t = TOPS[(i * 3 + i // 7) % 10]; kid = g.random() < .16; st = ['short', 'long', 'curly', 'tails', 'short', 'bun', 'braid', 'bald', 'long', 'short'][g.integers(10)]; hr = ['brown', 'dark', 'fair', 'red', 'grey', 'brown', 'dark', 'white', 'fair', 'plum'][g.integers(10)]; hat = [None, None, None, 'brim', 'cap', 'scarf', None, 'point', 'brim' if i % 3 else 'toque', None][g.integers(10)]; hold = [None, 'flag', None, 'hat', 'lantern', None, 'kerchief', None, 'mug', None][(i * 7) % 10]
    d = dict(skin=[0, 2, 1, 0, 3, 2][g.integers(6)], hair=hr, style=st, top=t, low=['blue', 'brown', 'slate', 'plum', 'green', 'brown'][g.integers(6)] if st not in ('long', 'bun', 'braid', 'tails') else ['blue', 'red', 'green', 'rose', 'teal'][g.integers(5)], arms=POSE[(i * 3 + 1) % 10], hat=None if hold == 'hat' or kid else hat, hatc=['gold', 'red', 'brown', 'teal', 'plum', 'cream'][g.integers(6)] if hat != 'toque' else 'cream', beard=st in ('bald',) or (st == 'short' and g.random() < .3 and not kid), apron=g.random() < .25, child=kid, hold=hold, mouth='grin'); d.update(k)
    if kid and 'child' not in k: h = int(h * .72)
    if f: d['arms'] = tuple(UP[a] for a in d['arms'])
    p, cx, b = person(h, look=side, **d); return evening(p, side, near), cx, b
ROWS = [(270, 32, 13, 0.), (281, 37, 15, .5), (296, 44, 18, .0), (317, 54, 23, .5)]
def far_crowd(o):
    """The rows nearest the gate: everybody a hat, a face and a hand."""
    i = 0
    for y, h, dx, off in ROWS[:2]:
        for s in (-1, 1):
            x = road_half(y) + dx * (.55 + off)
            L = []
            while x < 252: L.append((x, i)); x += dx * (.92 + rnd(i, 3) * .22); i += 1
            for x, j in reversed(L): yy = y - int(rnd(j, 5) * 3); p, cx, b = one(j, h, -s, .05); over(o, p, CX + s * x - cx, yy - b)
    for x, k, t, fl in ((203, 'guard', 42, True), (277, 'guard', 42, False), (224, 'king', 46, True), (255, 'queen', 45, False)):
        p = his(k, t); p = p[:, ::-1] if fl else p; y = 282 if t > 42 else 276; shade(o, x, y + 1, 12 if t > 42 else 9, 'a86a54'); set_(o, evening(p, 1 if x < 240 else -1, 0, cool=(.78, .74, .92)), x, y)
MID = {(2, -1, 0): dict(top='cream', hat='toque', hatc='cream', apron=True, hair='brown', style='short', arms=('up', 'high'), hold='mug', child=False)}
def rows(f):
    """Three lots that hop one after another, each in two poses."""
    A, B, C = pane(W, H), pane(W, H), pane(W, H); i = 60
    for n, (y, h, dx, off) in enumerate(ROWS[2:]):
        for s in (-1, 1):
            x = road_half(y) + dx * (.6 + off); L = []
            while x < 255: L.append((x, i)); x += dx * (.95 + rnd(i, 3) * .2); i += 1
            for x, j in reversed(L): yy = y - int(rnd(j, 5) * 4) - (2 if f and j % 2 else 0); p, cx, b = one(j, h, -s, .2 + .15 * n, f if j % 3 else 0, **MID.get((n + 2, s, len(L)), {})); over(A, p, CX + s * x - cx, yy - b)
    # the third row back: people from the road, among neighbours
    y = 352
    for x, k, t, fl, dy in ((-96, 'maid', 62, True, -6), (98, 'herbs', 62, False, -6), (-160, 'pedlar', 70, False, -4), (164, 'toast', 68, False, -4), (-222, 'noble', 62, False, -4), (226, 'knight', 78, True, -4), (-126, 'turnip', 78, False, 2), (-62, 'smith', 74, False, 0), (62, 'lamp_go', 68, True, 0), (130, 'witch_white', 72, True, 2), (-190, 'witch_plum', 72, False, 2), (196, 'garden', 64, False, 2)):
        p = his(k, t); q = p[:, ::-1] if fl else p; set_(B, evening(q, -1 if x > 0 else 1, .45), CX + x, y + dy - (2 if f and k in ('lamp_go', 'witch_plum', 'turnip', 'toast', 'maid') else 0))
        if k == 'smith': c, cx, b = one(300, 34, 1, .3, f, hair='fair', style='short', top='green', low='brown', arms=('up', 'up'), hat=None, hold='flag', hatc='gold', child=True, beard=False, apron=False, skin=0); c = c.copy(); c[b - 9:] = 0; over(B, c, CX + x + 5 - cx, y - 74 + 17 - b)
    goose(B, 188 + f, 384 - 2 * f, True)
    # and the ones right by us
    y = 424
    for x, k, t, fl, dy in ((-114, 'inn', 98, False, -12), (112, 'witch_green', 96, True, -12), (-172, 'witch_red', 96, False, -4), (170, 'lamp', 98, True, -4), (-76, 'baker', 100, False, 2), (78, 'bard', 100, True, 2)):
        raw = his(k, t); p = raw[:, ::-1] if fl else raw; q = evening(p, -1 if x > 0 else 1, .85)
        if k == 'lamp': m = np.zeros(q.shape[:2], bool); n_ = int(q.shape[1] * .3); m[:int(t * .5), -n_:] = True; m &= (p[..., 3] > 0) & (p[..., :3].sum(-1) > 330); q[m] = p[m]
        set_(C, q, CX + x, y + dy - (2 if f and k in ('inn', 'bard', 'witch_green') else 0))
    return A, B, C
def ahead(p):
    """Somebody between us and the gate: the light's in front of them, so they're cool this side and bright all round the edge."""
    o = p.copy(); m = o[..., 3] > 0; c = o[..., :3].astype(float) * np.array((.84, .82, .90)); l, r, u = [m & ~np.roll(m, d, a) for d, a in ((1, 1), (-1, 1), (1, 0))]; e = l | r | u; e[int(len(e) * .94):] = False; rim = np.array(hx('ffd088')[:3], float)
    for s, q in ((-1, l), (1, r)): inn = np.roll(o[..., :3].astype(float), s, 1); c[q] = inn[q] * .38 + rim * .62; z = np.roll(q, -s, 1) & m & ~e; c[z] = c[z] * .8 + rim * .2
    c[u & ~l & ~r] = c[u & ~l & ~r] * .45 + rim * .55; o[..., :3] = np.clip(c, 0, 255); return o
def swing(p, f, y0):
    """Hair and skirts go over by a dot as they walk."""
    q = np.zeros((p.shape[0], p.shape[1] + 4, 4), np.uint8); d = (0, 1, 0, -1)[f]
    for y in range(p.shape[0]): k = 0 if y < y0 else int(round(d * min(1, (y - y0) / 16))); q[y, 2 + k:2 + k + p.shape[1]] = p[y]
    return q
def pair(k):
    out = []
    for f in range(4):
        o = pane(W, H); a, b = ahead(his(k, 84)), ahead(his('bec', 82)); shade(o, 223, 386, 14, '2b2c50'); shade(o, 256, 386, 15, '2b2c50')
        set_(o, swing(a, f, 24 if k == 'her' else 40), 223, 386 - f % 2); set_(o, swing(b, f, 34), 256, 385 + f % 2 - 1); out.append(o)
    return out
def few(L, n):
    """The same pictures in n colours of their own."""
    from skimage.color import rgb2lab
    q = np.concatenate([f[f[..., 3] > 0][:, :3] for f in L]); u, inv, c = np.unique(q, axis=0, return_inverse=True, return_counts=True); inv = inv.ravel()
    if len(u) <= n: return L
    lab = rgb2lab(u[None] / 255.)[0]; w = c ** .5; i = [int(c.argmax()), int(np.where(c > 40, lab[:, 0], 99).argmin())]; d = np.minimum(((lab - lab[i[0]]) ** 2).sum(1), ((lab - lab[i[1]]) ** 2).sum(1))
    while len(i) < n: j = int((d * w).argmax()); i.append(j); d = np.minimum(d, ((lab - lab[j]) ** 2).sum(1))
    k = lab[i]
    for _ in range(6): r = np.concatenate([((lab[a:a + 2048, None] - k[None]) ** 2).sum(-1).argmin(1) for a in range(0, len(lab), 2048)]); k = np.array([(lab[r == j] * c[r == j, None]).sum(0) / c[r == j].sum() if (r == j).any() else k[j] for j in range(n)])
    rep = np.array([u[r == j][c[r == j].argmax()] if (r == j).any() else u[0] for j in range(n)]); q = rep[r][inv]; at = 0; out = []
    for f in L: f = f.copy(); m = f[..., 3] > 0; f[m, :3] = q[at:at + m.sum()]; at += m.sum(); out.append(f)
    return out
def layers():
    b = scene(); p = pane(W, H); far_crowd(p); p = few([p], 56)[0]; over(b, p); b = few([b], 100)[0]; d, u = rows(0), rows(1); P = few([d[0], u[0], d[1], u[1], d[2], u[2]] + pair('her') + pair('him') + hats(), 146)
    return dict(back=[b], flags=[strings(f) for f in range(6)], crowd=P[:6], her=P[6:10], him=P[10:14], hats=P[14:])
def hats():
    out = []
    for k in ('red', 'gold', 'green', 'blue'): o = pane(W, H); R = ramp(CLOTH[k]); m = oval(o, 240, 300, 8, 2.4) | oval(o, 240, 299, 5, 5) & (grid(o)[0] < 300); fill(o, nd.binary_dilation(m), '241828'); fill(o, m, R[2]); fill(o, edge(m, 0, 1), R[1]); fill(o, edge(m, 0, -1), R[3]); fill(o, box(o, 235, 298, 246, 299), R[0]); out.append(o)
    return out
def pack():
    """Into the game's sheet, exactly as drawn, and into comic.js for this one picture."""
    import moments, json, re
    moments.paint_ = lambda o, n: o; moments.own_ = lambda *a: None; A = moments.sheet_('home-1', layers()); f = moments.OUT.split('assets/')[0] + 'assets/js/game/comic.js'; s = open(f).read(); a, b = s.index('/*ART*/') + 7, s.index('/*END*/'); art = json.loads(s[a:b]); was = art['home'][0]; art['home'][0] = {**{k: v for k, v in was.items() if k not in A}, **A}; open(f, 'w').write(s[:a] + json.dumps(art, separators=(',', ':')) + s[b:]); print({k: len(v) for k, v in A.items()}, [k for k in was if k not in A])
def seen(L, who='her', t=14):
    o = L['back'][0].copy(); over(o, L['flags'][0])
    for i in (0, 3, 4): over(o, L['crowd'][i])
    return over(o, L[who][0], 0, t)
if __name__ == '__main__':
    if sys.argv[1:] == ['js']: pack(); sys.exit()
    L = layers(); b = seen(L, t=0); Image.fromarray(b[..., :3]).save('/tmp/castle.png'); c = b[40:440, 120:361]; Image.fromarray(c[..., :3]).resize((c.shape[1] * 4, c.shape[0] * 4), 0).save('/tmp/castle-phone.png'); Image.fromarray(b[..., :3]).resize((960, 880), 0).save('/tmp/castle-2x.png')
    print(len(np.unique(scene()[..., :3].reshape(-1, 3), axis=0)), 'colours in the place')

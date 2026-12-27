"""The two of you in a fight, about 90 dots tall: his sheets 01 and 08, mirrored to face right, then gone over by hand:
eyes, mouths, a blouse that comes up higher, a foot the sheet hid, a shin behind the lantern. The lantern's a layer of its own,
since you haven't got it till you find it in the cave."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from move import *; from lift import *; from foelift import sheetgrid; from people import PINK; from clay import Clay
import lift as LL
from numpy import sin as _s, cos as _c, pi
sin = lambda t: _s(2 * pi * t); cos = lambda t: _c(2 * pi * t)
HB = dict(a=(176, 62, 384, 548), up=(818, 25, 1043, 547), swing=(138, 536, 570, 955), hurt=(631, 548, 959, 938), kneel=(994, 557, 1265, 902), sit=(1284, 574, 1632, 902))
BB = dict(a=(102, 72, 343, 621), up=(676, 59, 963, 621), swing=(43, 645, 462, 1027), hurt=(498, 636, 833, 1020), kneel=(867, 654, 1150, 1032), sit=(1176, 682, 1510, 1020))
SKIN5 = ('8c3c28', 'c86844', 'f09c68', 'fcbe86', 'ffd8a4'); BLOUSE = ('8c6440', 'c89c64', 'ecd09a', 'fdeec4'); SKIRT = ('34080f', '580c18', '7c121c', 'a01c22'); JEANS = ('1c2028', '30363e', '4a5056', '62666a'); LEATHER = ('1e0a08', '40180c', '6c2e14', '94461a', 'b86420')
INK = {'k': '241010', 'w': 'fff6e4', 'i': 'b05c10', 'j': '5c280c', 's': 'fcbe86', 'd': 'f09c68', 'b': 'a86420', 'r': 'b8384c', 'R': '7c1c2c', 't': 'fff6e4', 'p': 'f0887c', 'h': 'c86844'}
def px(o, x, y, *rows, ink=INK):
    x, y = R(x), R(y)
    for j, r in enumerate(rows):
        for i, c in enumerate(r):
            if c in ink: o[y + j, x + i] = hexc(ink[c])
    return o
FACE = dict(her=('ssssssssss', 'skkksskkks', 'swjisswjis', 'ssiisssiis', 'ssssssssss', 'gssssssssg', 'gdssrrssdg', 'ggdssssdgg', '.ggddddgg.'), him=('sbbbssbbb', 'skkksskkk', 'swjisswji', 'sssssssss', 'sssssssss', 'sssssssss', 'ssshhhsss', '.sssssss.'))
FINK = {'k': '241010', 'w': 'f6ecd0', 'i': '855a3a', 'j': '452b22', 'g': 'b57c34', 's': 'f0c09c', 'd': 'dc9a74', 'b': '855a3a', 'r': 'b44a40', 'R': '64202a', 'h': 'b87050'}
def face(o, who, x, y): return px(o, x, y, *FACE[who], ink=FINK)
def unpink(o):
    """The sheet's pink, wherever it got into them: each dot takes after its neighbours."""
    o = o.copy(); r, g, b = (o[..., i].astype(int) for i in range(3)); m = (o[..., 3] > 0) & (b > g + 14) & (r > 100) & (b > 52) & (b > r * .36)
    for _ in range(6):
        if not m.any(): break
        ys, xs = np.nonzero(m)
        for y, x in zip(ys, xs):
            n = [o[j, i] for j in range(max(0, y - 1), min(o.shape[0], y + 2)) for i in range(max(0, x - 1), min(o.shape[1], x + 2)) if (j, i) != (y, x) and not m[j, i]]
            if len(n) < 2: continue
            f = [q for q in n if q[3]]
            if len(f) < len(n) * .45: o[y, x] = 0
            else: v = np.array(f)[:, :3].astype(float); o[y, x, :3] = v[((v - np.median(v, 0)) ** 2).sum(1).argmin()]
            m[y, x] = False
    return tidy(o)
def limb(o, pts, ink, behind=False, seed=2):
    H, W = o.shape[:2]; c = Clay(W, H, seed); c.limb(pts, ink); l = c.done(line=ink[0], check=.18, rough=.02); return over(l, o) if behind else over(o, l)
def fillwith(o, m, ink, check=.35):
    """Cloth: folds that run down it, a little check where one shade meets the next, darker toward the bottom edge."""
    H, W = o.shape[:2]; y, x = np.mgrid[0:H, 0:W]; b = np.tile(BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W] / 16 - .5; ys, xs = np.nonzero(m)
    if not len(ys): return o
    n = len(ink); v = .74 + .2 * np.sin((x - xs.min()) * .9 + (y - ys.min()) * .18) - .34 * ((y - ys.min()) / max(1, np.ptp(ys))) ** 3; t = np.clip(np.floor((v + b * check) * n), 0, n - 1).astype(int)
    for i, c in enumerate(ink): o[m & (t == i)] = hexc(c)
    return o
def blouse(o, m):
    return o   # as he drew it
def blouse_(o, m):
    """Up a bit."""
    r, g, b = (o[..., i].astype(int) for i in range(3)); s = m & (o[..., 3] > 0) & (r > 150) & (r - g > 38) & (b < 175); fillwith(o, s, BLOUSE[1:]); return o
def split(o, m):
    """Them, and what's in their hand."""
    l = o.copy(); l[~m] = 0; q = o.copy(); q[m] = 0; return q, l
LAMP = ('...ooooo...', '..o.....o..', '..o..k..o..', '....kgk....', '...kgGgk...', '..kkkkkkk..', '..gk...kg..', '.gkyYYYykg.', '.gkYWWWYkg.', '.gkYWWWYkg.', '.gkyYWYykg.', '.gkoyYyokg.', '..kkooookk.', '..kkkkkkk..', '.kgGGGGGgk.', '.kkkkkkkkk.')
LI = {'k': '2a120c', 'g': '94561c', 'G': 'dc9c38', 'o': 'c87020', 'y': 'f49c34', 'Y': 'ffd05c', 'W': 'fff8d0'}
def lamp(H, W, x, y, deg=0, flick=0):
    """The lantern, hanging from x, y (the middle of its handle)."""
    o = np.zeros((H, W, 4), np.uint8); q = np.zeros((40, 40, 4), np.uint8); px(q, 14, 8, *LAMP, ink=LI)
    if flick: px(q, 17, 8 + 8, '.WWW.' if flick == 1 else '.YWY.', ink=LI)
    if deg: q = turn(q, deg, 19, 8)
    x0, y0 = R(x) - 19, R(y) - 8; yy, xx = np.nonzero(q[..., 3]); ok = (yy + y0 >= 0) & (yy + y0 < H) & (xx + x0 >= 0) & (xx + x0 < W); o[yy[ok] + y0, xx[ok] + x0] = q[yy[ok], xx[ok]]; return o
def cut(o, *pts): o = o.copy(); o[poly(o.shape, *pts)] = 0; return o
def her():
    P = {k: unpink(rimfix(redot('01', b, size=5.33, k=44), PINK)) for k, b in HB.items()}
    a = P['a']; a = cut(a, (-1, 51), (8, 51), (9, 55), (10, 70), (-1, 70)); a[86:, 32:] = 0; blouse(a, box(a.shape, 17, 21, 14, 8)); px(a, 17, 9, '.........bb', 'kkk...kkkk', 'jiw...wij.', 'ddsss.ssdd'); px(a, 20, 14, '.d.', '...', '.rr', '..h'); P['a'] = face(trim(a), 'her', 17, 9)
    u = P['up']; u = cut(u, (-1, 5), (7, 5), (9, 8), (8, 21), (-1, 21)); u = limb(u, [(6.5, 4, 2.4), (8.5, 11, 2.6), (12, 19, 3)], SKIN5, behind=True); blouse(u, box(u.shape, 16, 29, 15, 8)); px(u, 17, 18, 'kkk....kkkk', 'jiw....wij.', 'dd.....ssdd'); px(u, 20, 22, '.d..', '....', '.rRr', '..r.'); face(u, 'her', 17, 16); P['up'] = u
    w = P['swing']; H, W = w.shape[:2]; yy, xx = np.mgrid[0:H, 0:W]; w = cut(w, (-1, -1), (14, -1), (14, 13), (18, 16), (18, 24), (26, 40), (26, 66), (-1, 66)); w[:3, :38] = 0; w[(xx < 42) & (yy >= 69)] = 0; f = P['up'][84:98, 2:14]; q = np.zeros_like(w); q[H - 14:H, 25:37] = f; w = over(q, w); w[(xx > 36) & (xx < 42) & (yy > 68)] = 0; blouse(w, box(w.shape, 40, 21, 14, 9)); px(w, 41, 11, 'kkk....kkkk', 'jiw....wij.', 'ddd....ssdd'); px(w, 44, 15, '.d..', '....', '.rr.', '..h.'); face(w, 'her', 42, 10); P['swing'] = w
    h = P['hurt']; h = cut(h, (-1, 38), (12, 39), (14, 60), (-1, 60)); h[63:, :30] = 0; blouse(h, box(h.shape, 21, 19, 16, 8)); px(h, 14, 11, '..k', 'kk.', '...'); px(h, 21, 7, '.kkkk', 'k....', '.....'); px(h, 18, 11, '.d..', '.RR.', '.Rr.', '..h.'); P['hurt'] = h
    k = P['kneel']; m = poly(k.shape, (7, 48), (15, 48), (17, 56), (16, 66), (7, 66)); k = k.copy(); k[m] = 0; m2 = poly(k.shape, (7, 48), (16, 48), (19, 60), (8, 58)); fillwith(k, m2 & (k[..., 3] == 0), SKIRT[:3]); blouse(k, box(k.shape, 15, 25, 16, 8)); px(k, 16, 14, 'ssssssssss', 'kkk....kkk', 'dkd....dkd'); px(k, 20, 18, '.d.', '...', '.rr', '.h.'); P['kneel'] = tidy(k)
    s = P['sit']; s = cut(s, (53, 38), (66, 38), (66, 64), (57, 64), (54, 54)); blouse(s, box(s.shape, 25, 24, 16, 9)); px(s, 30, 11, '.bb.....bb.', 'kkkk...kkkk', 'kwjj...jjwk', '.wii...iiw.', '.dd.....dd.'); px(s, 34, 16, '.d.', '...', '.RR', '.rr'); P['sit'] = s
    return P
def him():
    P = {}
    for k, b in BB.items():
        o = rimfix(redot('08', b, size=6.0, k=44), PINK); r, g, bl = (o[..., i].astype(int) for i in range(3)); m = (o[..., 3] > 0) & (r > 205) & (g < 62) & (bl < 70) & (k == 'hurt'); b_ = ~m & (o[..., 3] > 0); o = o.copy(); o[m & (nd.uniform_filter(b_.astype(float), 5) < .4)] = 0; m &= o[..., 3] > 0; o[m, 0] = 200; o[m, 1] = 40; o[m, 2] = 110; P[k] = unpink(o)
    a = P['a']; a = cut(a, (-1, 56), (8, 56), (10, 60), (11, 72), (-1, 72)); px(a, 16, 10, '......bbbb', '..........', '.kk...kkk.', '.jw...wij.', '..........'); px(a, 19, 15, 'd...', '....', '.hhh', '....'); P['a'] = face(trim(a), 'him', 14, 10)
    u = P['up']; u = cut(u, (-1, 6), (8, 6), (9, 23), (-1, 23)); u = limb(u, [(8, 4, 2.2), (11, 12, 2.4), (14, 18, 3)], SKIN5, behind=True); px(u, 22, 13, '......bbbb', '..........', 'kkk...kkkk', '.jw...wij.'); px(u, 24, 18, 'd...', '....', '.hhh', '..tt'[:0] + '....'); face(u, 'him', 23, 14); P['up'] = u
    w = P['swing']; H, W = w.shape[:2]; yy, xx = np.mgrid[0:H, 0:W]; w = w.copy(); w[(yy < 40) & (xx < 12)] = 0; w[(yy > 19) & (yy < 45) & (xx < 22)] = 0; w[(yy > 17) & (yy < 40) & (xx < 14)] = 0; w[(yy < 9) & (xx < 25)] = 0; w[(yy < 45) & (xx < 27) & (yy > 36) & (light_(w) > 48)] = 0; w = fill(w, (light_(w) > 60) & (yy > 35) & (yy < 45) & (xx < 32), '4a5056'); px(w, 31, 11, '......bbbb', '.kk...kkk.', '.jw...wij.'); px(w, 34, 16, '.hhh'); face(w, 'him', 32, 11); P['swing'] = tidy(w)
    h = P['hurt']; h = cut(h, (-1, 31), (14, 31), (15, 48), (-1, 48)); px(h, 15, 9, 'kk..', '..kk', 'kk..'); px(h, 11, 12, '.kk', 'k..'); px(h, 14, 15, 'RRR', '.pp'); P['hurt'] = h
    k = P['kneel']; k = cut(k, (-1, 43), (9, 43), (10, 50), (9, 62), (-1, 62)); px(k, 17, 12, '......kkkk', '.kkk..djwd', '.dwd......'); px(k, 20, 17, '.hh.'); k[48:56, 9:13][light_(k[48:56, 9:13]) > 62] = hexc('4a5056'); P['kneel'] = k
    s = P['sit']; m = poly(s.shape, (10, 31), (18, 31), (20, 40), (19, 49), (9, 49)); s = s.copy(); s[m] = 0; s = limb(s, [(19, 36, 4), (14, 44, 3.6)], JEANS, behind=True); s = limb(s, [(14, 44, 3.6), (9, 51, 3.2), (4, 53, 2)], LEATHER, behind=True); px(s, 31, 10, '..bb..bbb', '.........', '.wkk..kkw', '.wii..iiw', '.........'); px(s, 34, 17, 'hhh', '.p.'); s[33:38, :11] = 0; P['sit'] = s
    return P
def light_(o): return lab(o[..., :3])[..., 0]
def fill(o, m, c): o = o.copy(); o[m & (o[..., 3] > 0)] = hexc(c); return o
NECK = ((217, 89, 76), (168, 58, 66))
# where things are, on each pose as it is on the sheet: head (middle of the hair's top, and how far it's tipped), lamp (its handle, and its swing),
# scarf, hands and feet (x, y, w, h), the two shoulders, and how a cape hangs from them; foot: the middle between the feet
AT = dict(her=dict(
    a=dict(head=(20.5, 0, 0), face=(21.5, 14), lamp=(5, 50, 0), scarf=(16, 17, 12, 10), hands=((1, 43, 8, 9), (28, 34, 8, 8)), feet=((14, 81, 18, 10),), cape=((9, 20), (32, 20), (37, 40), (45, 74), (40, 82), (26, 79), (8, 82), (1, 74), (5, 40)), foot=22),
    up=dict(head=(21, 8, 0), face=(21.5, 21), lamp=(4.5, 4, 0), scarf=(17, 25, 12, 10), hands=((0, -1, 9, 7), (27, 43, 8, 8)), feet=((2, 87, 12, 11), (21, 87, 11, 11)), cape=((12, 28), (32, 28), (40, 48), (49, 80), (43, 88), (28, 85), (14, 88), (8, 60), (11, 40)), foot=17),
    swing=dict(head=(48.5, 0, 0), face=(46.5, 14), lamp=(17, 14, 38), scarf=(42, 18, 13, 10), hands=((14, 8, 9, 9), (72, 32, 9, 8)), feet=((25, 68, 14, 11), (66, 68, 13, 11)), cape=((38, 20), (56, 18), (74, 24), (92, 38), (95, 52), (84, 56), (76, 62), (62, 52), (46, 44)), foot=50),
    hurt=dict(head=(16, 0, -16), face=(19, 12), lamp=(9, 39, -8), scarf=(20, 14, 12, 9), hands=((5, 33, 10, 7), (41, 19, 8, 9)), feet=((38, 62, 14, 11), (52, 52, 12, 12)), cape=((14, 20), (38, 15), (54, 14), (68, 22), (70, 36), (60, 42), (44, 38), (24, 40)), foot=32),
    kneel=dict(head=(23.5, 0, 0), face=(21.5, 15), lamp=(12, 47, 0), scarf=(16, 20, 12, 10), hands=((7, 42, 12, 8),), feet=((38, 54, 14, 10),), cape=((10, 24), (35, 22), (44, 36), (56, 58), (54, 64), (30, 64), (4, 64), (6, 44)), foot=25),
    sit=dict(head=(38.5, 0, 0), face=(35, 14), lamp=(60, 43, 0), scarf=(29, 20, 13, 10), hands=((48, 53, 9, 8),), feet=((22, 53, 17, 9),), cape=((24, 24), (49, 22), (58, 36), (68, 56), (66, 61), (40, 61), (18, 61), (20, 44)), foot=32)),
  him=dict(
    a=dict(head=(18.5, 1, 0), face=(18.5, 14), lamp=(3, 54, 0), scarf=(11, 19, 13, 15), hands=((-1, 48, 7, 8), (29, 49, 8, 9)), feet=((2, 80, 16, 12), (24, 80, 11, 12)), cape=((9, 23), (28, 22), (37, 40), (45, 76), (40, 84), (24, 81), (6, 84), (-1, 76), (3, 44)), foot=19),
    up=dict(head=(27.5, 4, 0), face=(27, 17), lamp=(5.5, 4, 0), scarf=(20, 22, 13, 15), hands=((0, -1, 11, 8), (38, 52, 8, 10)), feet=((10, 82, 16, 13), (33, 82, 12, 13)), cape=((15, 26), (37, 25), (45, 44), (54, 80), (48, 88), (32, 85), (15, 88), (12, 60), (13, 40)), foot=27),
    swing=dict(head=(36, 0, 0), face=(36, 14), lamp=(14, 19, 34), scarf=(32, 19, 11, 11), hands=((11, 14, 7, 7), (61, 27, 9, 9)), feet=((13, 53, 15, 11), (57, 53, 12, 11)), cape=((30, 20), (48, 16), (66, 20), (84, 34), (88, 48), (78, 52), (68, 58), (56, 46), (40, 38)), foot=40),
    hurt=dict(head=(13, 0, -14), face=(16, 12), lamp=(8, 31, 6), scarf=(16, 18, 12, 11), hands=((2, 22, 9, 10), (46, 17, 9, 10)), feet=((30, 50, 9, 14), (46, 48, 11, 12)), cape=((12, 20), (30, 13), (48, 10), (62, 18), (66, 32), (56, 40), (42, 36), (22, 38)), foot=28),
    kneel=dict(head=(21.5, 0, 0), face=(22, 14), lamp=(5.5, 42, 0), scarf=(18, 19, 12, 14), hands=((1, 36, 9, 8), (24, 36, 8, 8)), feet=((30, 52, 11, 12),), cape=((14, 22), (39, 19), (46, 34), (54, 56), (50, 62), (30, 60), (12, 60), (12, 40)), foot=22),
    sit=dict(head=(35.5, 1, 0), face=(36, 14), lamp=(14, 31, 0), scarf=(29, 21, 12, 12), hands=((9, 24, 9, 9), (31, 41, 7, 6)), feet=((-1, 47, 12, 10),), cape=((26, 22), (50, 20), (57, 36), (64, 50), (62, 57), (44, 57), (24, 56), (24, 40)), foot=30)))
HAT = ('1e100c', '3e2418', '5e3a26', '80543a', 'a07450'); NAVY = ('0e101c', '1c2034', '2c3450', '445070', '64749a'); PAPER = ('6c6460', 'b8ac98', 'e8dcc0', 'fff8e4')
CLOAK = ('2a1420', 'a83a42', 'd9594c'); BRAM = ('12261c', '1f4426', '356a30', '5c943c', '94c050'); MOTH = ('4a3428', 'a08a68', 'd8c49c', 'f4e8c8', 'fffaf0'); GLOVE = ('24120c', '4a2a18', '74462a', '9c6a40'); BLUE = ('16284c', '2c5090', '4c84cc', '88bcf0'); YELL = ('5c3a10', 'a87420', 'e0b03c', 'fce088'); SLIP = ('5c2838', 'a85870', 'e090a0', 'fcc8c8')
def ring(o, c):
    m = o[..., 3] > 0; e = nd.binary_dilation(m) & ~m; o = o.copy(); o[e] = hexc(c); return o
def onhead(H, W, at, art, up):
    """A thing for the head, drawn upright 44 dots square with the top of the hair at its middle, 26 down."""
    x, y, deg = at
    if deg: art = turn(art, deg, 22, 38)
    o = np.zeros((H, W, 4), np.uint8); yy, xx = np.nonzero(art[..., 3]); Y = yy + R(y) - 26 + up; X = xx + R(x) - 22; ok = (Y >= 0) & (Y < H) & (X >= 0) & (X < W); o[Y[ok], X[ok]] = art[yy[ok], xx[ok]]; return o
def hat():
    """His old top hat from the side and a little above: the brim's an oval with its far edge showing, the crown's round, with light down its left and the band going round it."""
    o = np.zeros((60, 44, 4), np.uint8); y, x = np.mgrid[0:60, 0:44]; T = ('2b1a18', '452b22', '63402c', '855a3a', 'a67a50'); el = lambda cx, cy, rx, ry: ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1
    put = lambda m, c: o.__setitem__(m, hexc(c)); brim = el(22, 28, 13.4, 4.3); put(brim, T[2]); put(el(21, 27, 12, 3.1), T[3]); put(el(17, 26.3, 6, 1.7), T[4]); put(brim & (y > 29.4 + ((x - 22) / 13.) ** 2 * -1.2), T[1]); put(brim & ~nd.binary_erosion(brim, border_value=1), '17131c')
    bend = ((x - 22) / 8.) ** 2 * 1.7; wide = 7.6 + np.clip((24 - y) / 12., 0, 1) * 1.1; body_ = (np.abs(x - 22) <= wide) & (y >= 11.5) & (y <= 28 - bend); u = (x - 22) / wide; put(body_, T[2]); put(body_ & (u < -.2), T[3]); put(body_ & (u < -.45) & (u > -.75), T[4]); put(body_ & (u > .3), T[1]); put(body_ & (u > .72), T[0])
    band = body_ & (y >= 23.4 - bend) & (y <= 26.2 - bend); put(band, '8e2f32'); put(band & (u < -.35), 'b44a40'); put(band & (u > .35), '64202a'); top = el(22, 11.5, 8.7, 2.5); put(top, T[2]); put(el(20.6, 11.3, 5.6, 1.3), T[1]); all_ = body_ | top; put(all_ & ~nd.binary_erosion(all_, border_value=1) & (y < 27), '17131c')
    return px(o, 15, 21, 'g.', 'gG', '.g', ink={'g': 'd4a24c', 'G': 'e8c878'})
def crown():
    o = np.zeros((60, 44, 4), np.uint8); return px(o, 14, 21, 'k......k......k.'[:15], 'wk....kwk....kw', 'wwk..kwwwk..kww', 'wwwkkwwpwwkkwww', 'wpwwwwwpwwwwwpw', 'wpwwwwppwwwwwpg', 'ggpwwwwwwwwwpgg', 'kkggggggggggkkk'[:15], ink={'k': '6c6460', 'w': 'fff8e4', 'p': 'e8dcc0', 'g': 'b8ac98'})
def veil(face, side=False):
    o = np.zeros((60, 44, 4), np.uint8); y, x = np.mgrid[0:60, 0:44]; b = np.tile(BAYER, (15, 11)) / 16; u = np.hypot((x - 22) / 12.2, (y - 38) / 14.); body_ = (u < 1) & (y < 40) | (y >= 38) & (y < 57 - 2 * np.abs(np.sin(x * .9))) & (np.abs(x - 22) < 12 + (y - 38) * .16); fx, fy = face; hole = np.hypot((x - 22 - fx) / 6.6, (y - 26 - fy) / 7.4) < 1; hole |= (np.abs(x - 22 - fx) < 6) & (y > 26 + fy)
    if side: hole |= (x - 22 - fx < 3) & (y > 25 + fy - 6)
    m = body_ & ~hole; v = .62 - .5 * u.clip(0, 1) ** 2 + .16 * np.sin(x * .8 + y * .1) - (x - 22) * .012 + (y < 34) * .12; t = np.clip(np.floor((v + (b - .5) * .3) * 5), 0, 4).astype(int)
    for i, c in enumerate(NAVY): o[m & (t == i)] = hexc(c)
    o = ring(o, NAVY[0]) if False else o; e = m & ~nd.binary_erosion(m); o[e] = hexc(NAVY[0]); sheer = (not side) & hole & (y < 26 + fy - 3) & ((x + y) % 2 == 0); o[sheer] = hexc(NAVY[1]); return o
def cape(H, W, pts, kind, ph=0., drag=1.):
    """What hangs behind you, with the wind in its hem."""
    P0 = [(x, y) if j < 2 or j == len(pts) - 1 else (x + 1.8 * drag * sin(ph + j * .17), y + 1.2 * drag * cos(ph + j * .23)) for j, (x, y) in enumerate(pts)]; m = poly((H, W), *[(R(x), R(y)) for x, y in P0]); y, x = np.mgrid[0:H, 0:W]; b = np.tile(BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W] / 16 - .5; ink = {'cloak': CLOAK, 'bramble-cape': BRAM, 'moth-cape': MOTH}[kind]
    cx, cy = (pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2 - 12; far = np.hypot(x - cx, y - cy); an = np.degrees(np.arctan2(x - cx, y - cy)); edge_ = nd.distance_transform_edt(m)
    if kind == 'bramble-cape': m &= ~((edge_ < 4) & (np.sin(an * .55 + far * .2 + 2) > .25) & (far > 30))
    if kind == 'moth-cape': m &= ~((edge_ < 2.4) & (np.sin(an * .8) > .5) & (far > 34))
    m = nd.binary_opening(m, np.ones((3, 3))); lb, nn = nd.label(m); m = lb == (1 + np.argmax([(lb == q + 1).sum() for q in range(nn)])) if nn else m   # nothing hanging loose
    v = .6 + .3 * np.sin(an * (.33 if kind != 'moth-cape' else .24) + 1.4 * sin(ph) + far * .02) - .1 * (edge_ < 3); n = len(ink); o = np.zeros((H, W, 4), np.uint8)
    if kind == 'cloak': ink = ('3c141c', '64202a', '8e2f32', 'b44a40', 'cf7460'); fold = np.sin(an * .42 + 1.2 * sin(ph) + far * .035); t = np.clip(np.floor(2.35 + fold * 1.25 - (an - np.median(an[m])) * .018 + b * .5 - (far > far[m].max() - 5) * .8), 1, 4).astype(int)
    else: t = np.clip(np.floor((v + b * .34) * n), 1, n - 1).astype(int)
    for i, c in enumerate(ink): o[m & (t == i)] = hexc(c)
    if kind == 'bramble-cape':
        for q in range(-60, 61, 13):
            w = m & (np.abs(an - q - 5 * np.sin(far * .16 + q)) < 1.6 * 40 / np.maximum(far, 12)); o[w] = hexc('6c4a2c'); th = m & (np.abs(an - q - 5 * np.sin(far * .16 + q) - 4 * 40 / np.maximum(far, 20)) < 40 / np.maximum(far, 12)) & (np.floor(far) % 7 == 3); o[th] = hexc('d8c49c')
        rng = np.random.default_rng(5); ys, xs = np.nonzero(m)
        for i in rng.choice(len(ys), min(16, len(ys)), replace=False):
            yy, xx = ys[i], xs[i]; c = hexc('94c050' if i % 3 else 'd84c58'); o[yy, xx] = c
            if yy + 1 < H and xx + 1 < W and m[yy + 1, xx]: o[yy + 1, xx] = c
    if kind == 'moth-cape':
        for q in (-24, 24):
            d = np.hypot((an - q) * far / 57, far - far[m].max() * .62); o[m & (d < 7)] = hexc('a08a68'); o[m & (d < 5)] = hexc('5a3c30'); o[m & (d < 3)] = hexc('e0903c'); o[m & (d < 1.5)] = hexc('fffaf0')
        rim_ = m & (np.abs(far - far[m].max() * .86) < 1.2); o[rim_] = hexc('a08a68')
    e = m & ~nd.binary_erosion(m, border_value=1); o[e] = hexc(ink[0]); return o
def collar(H, W, pts, kind):
    """The bit of it that comes over your shoulders."""
    (x0, y0), (x1, y1) = pts[0], pts[1]; ink = {'cloak': ('3c141c', '8e2f32', 'b44a40', 'cf7460'), 'bramble-cape': BRAM[1:], 'moth-cape': MOTH[1:]}[kind]; k = .3; o = np.zeros((H, W, 4), np.uint8); mx, my = x0 + (x1 - x0) * .48, (y0 + y1) / 2 + 5
    o = limb(o, [(x0 + 1, y0 + 2, 2.6), (x0 + (mx - x0) * .55, y0 + 3, 2.2), (mx - 1, my, 1.6)], ink); o = limb(o, [(x1 - 1, y1 + 2, 2.6), (x1 - (x1 - mx) * .55, y1 + 3, 2.2), (mx + 1, my, 1.6)], ink)
    if kind == 'moth-cape':
        yy, xx = np.nonzero(o[..., 3] > 0); f = (yy + xx) % 3 == 0; o[yy[f], xx[f]] = hexc('fffaf0')
    return px(o, R(mx) - 1, R(my) - 1, 'GGg', 'GWg', 'ggk', ink={'G': 'f8d870', 'W': 'fffbe0', 'g': 'c08830', 'k': '6c4018'})
def dyed(o, boxes, ink, skin=True, seam=None):
    """Just the hands (or the boots' feet), in another colour."""
    q = np.zeros_like(o); L = light_(o); r, g, b = (o[..., i].astype(int) for i in range(3))
    for j, (x, y, w, h) in enumerate(boxes):
        k = ink[j % len(ink)]; m = box(o.shape, x, y, w, h) & (o[..., 3] > 0)
        if skin: m &= (r - b > 40) & (r > 120) & (r - g > 18) | (nd.binary_dilation((r - b > 40) & (r > 190) & (r - g > 30) & m) & m)
        else: m &= g >= b
        if not m.any(): continue
        a, z = np.percentile(L[m], [8, 88]); t = np.clip((L - a) / max(6, z - a) * len(k), 0, len(k) - 1).astype(int); e = m & nd.binary_dilation(o[..., 3] == 0)
        for i, c in enumerate(k): q[m & (np.where(e, np.minimum(t, 1), t) == i)] = hexc(c)
    return q
def neck(o, b, lo=78):
    """The scarf in the two reds the game knows how to change."""
    r, g, bl = (o[..., i].astype(int) for i in range(3)); m = box(o.shape, *b) & (o[..., 3] > 0) & (r > g * 1.75) & (r > bl * 1.55) & (r > lo) & (g < 130) & (bl < 100); L = light_(o); o = o.copy()
    if m.any(): o[m & (L >= np.percentile(L[m], 52)), :3] = NECK[0]; o[m & (L < np.percentile(L[m], 52)), :3] = NECK[1]
    return o
GEAR = ('hat', 'crown', 'veil', 'cloak', 'bramble-cape', 'moth-cape', 'gloves', 'odd-gloves', 'slippers', 'torch'); BACK = ('cloak-back', 'bramble-cape-back', 'moth-cape-back')
def over_(o, at):
    W = o.shape[1]; f = lambda x: W - 1 - x; bx = lambda b: tuple((W - x - w, y, w, h) for x, y, w, h in b); (a, b), c = (at['cape'][0], at['cape'][1]), at['cape'][2:]
    return o[:, ::-1].copy(), dict(head=(f(at['head'][0]), at['head'][1], -at['head'][2]), face=(f(at['face'][0]), at['face'][1]), lamp=(f(at['lamp'][0]), at['lamp'][1], -at['lamp'][2]), scarf=bx([at['scarf']])[0], hands=bx(at['hands']), feet=bx(at['feet']), cape=tuple((f(x), y) for x, y in (b, a) + c[::-1]), foot=f(at['foot']))
PL, PT, PR = 40, 34, 48
def side_(who):
    import stance as S_
    b = (1128, 62, 1294, 548) if who == 'her' else (1040, 72, 1222, 621); f_ = f'/tmp/lift-side-{who}.npy'
    try: return np.load(f_)
    except Exception: o = unpink(rimfix(redot('01' if who == 'her' else '08', b, size=5.33 if who == 'her' else 6.0, k=44), PINK)); o = o if who == 'her' else o[:, ::-1].copy(); np.save(f_, o); return o
def stack(who):
    """Every pose with everything it could have on, each on a layer, all the same size with the feet on one line."""
    import stance as S_
    P = her() if who == 'her' else him(); S = {}; Hh = 100; sd = side_(who); P['swing'] = S_.strike(who, sd, P['swing'])[:, ::-1].copy(); N = {}
    for k, (o, at) in S_.poses(who, sd).items(): P[k], N[k] = over_(o, at)
    sw_ = AT[who]['swing']; AT[who]['swing'] = dict(sw_, head=(sw_['head'][0] + 4, *sw_['head'][1:]))
    for k, o in P.items():
        at = N.get(k) or AT[who][k]; H0, W0 = o.shape[:2]
        if k == 'hurt': o, at = over_(o, at) # knocked back, with their feet toward whoever did it
        o = neck(o, at['scarf'], 78 if who == 'her' else 122); T = PT + Hh - H0; L = PL + 25 - at['foot']; W = PL + 60 + PR; H = PT + Hh; big = np.zeros((H, W, 4), np.uint8); big[T:T + H0, L:L + W0] = o; mv = lambda b: (b[0] + L, b[1] + T, *b[2:]); x, y, d = at['head']; hd = (x + L, y + T, d); pts = [(a + L, b + T) for a, b in at['cape']]; lx, ly, ld = at['lamp']
        l = {'body': big, 'hat': onhead(H, W, hd, hat(), 0), 'crown': onhead(H, W, hd, crown(), 3), 'veil': onhead(H, W, hd, veil((at['face'][0] - x, at['face'][1] - y), k in N or k == 'swing'), 0), 'gloves': dyed(big, [mv(b) for b in at['hands']], [GLOVE]), 'odd-gloves': dyed(big, [mv(b) for b in at['hands']], [BLUE, YELL]), 'slippers': dyed(big, [mv(b) for b in at['feet']], [SLIP], skin=False), 'torch': lamp(H, W, lx + L, ly + T, ld)}
        for c in ('cloak', 'bramble-cape', 'moth-cape'): l[c] = collar(H, W, pts, c)
        S[k] = dict(l, pts=pts, lamp=(lx + L, ly + T, ld), H=H, W=W, head=hd)
    return S
EYES = dict(her=[(18, 10, 3, 3), (23, 10, 3, 3)], him=[(15, 11, 3, 2), (20, 11, 3, 2)])
G_ = PT + 100
def arc(H, W, x, y, r, a0, a1, wide=7):
    """The light a lantern leaves behind it when it's swung, from his sheets: thick in the middle, broken up at the ends."""
    o = np.zeros((H, W, 4), np.uint8); yy, xx = np.mgrid[0:H, 0:W]; d = np.hypot(xx - x, yy - y); an = np.degrees(np.arctan2(yy - y, xx - x)) % 360; u = ((an - a0) % 360) / ((a1 - a0) % 360); b = (np.tile(BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W] + .5) / 16; w = wide * np.sin(np.clip(u, 0, 1) * pi) ** .8; m = (u <= 1) & (np.abs(d - r) < w / 2); v = 1 - np.abs(d - r) / np.maximum(w / 2, .5); on_ = m & (v + np.sin(u.clip(0, 1) * pi) * .8 > b * 1.1)
    o[on_] = hexc('ffd884'); o[on_ & (v > .35)] = hexc('fff2c0'); o[on_ & (v > .8)] = hexc('fffdf0'); return o
def made(who):
    """Every frame, on every layer. Each step is done to all of them alike, so a hat stays on."""
    S = stack(who); F = {k: [] for k in ('body',) + GEAR + BACK}; A = {}
    def add(k, *ops, ph=0., blink=False, lampdeg=0, drag=1., touch=None, extra=None):
        s = S[k]; H, W = s['H'], s['W']; L = {g: s[g] for g in ('body',) + GEAR}; x, y, d = s['lamp']; L['torch'] = lamp(H, W, x, y, d + lampdeg, flick=(0, 1, 2, 1)[len(F['body']) % 4])
        if extra is not None: L['torch'] = over(extra(s), L['torch'])
        for c in BACK: L[c] = cape(H, W, s['pts'], c[:-5], ph, drag)
        b = L['body'].copy()
        if blink and k == 'a': b = shut(b, *[(ex + PL + 25 - AT[who]['a']['foot'], ey + G_ - (91 if who == 'her' else 91), w, h) for ex, ey, w, h in EYES[who]])
        if touch: b = touch(b, s)
        if who == 'her' and k in ('ready', 'shut', 'coil', 'guard', 'cast', 'up'):
            hy = s['head'][1]; hx = s['head'][0]; r, g, bl = (b[..., i].astype(int) for i in range(3)); yy, xx = np.mgrid[0:H, 0:W]; hair = (r > 130) & (g > 70) & (bl < 120) & (g > bl * 1.35) & (yy > hy + 18) & (yy < hy + 40) & ((np.abs(xx - hx) > 9) if k == 'up' else (xx - hx > 3))
            b = wave(b, hair, 1.3, 26, -ph, hy + 16, hy + 36)
        L['body'] = b
        for g, o in L.items():
            for f in ops: o = f(o)
            F[g].append(o[:, ::-1])
    foot = G_ - 1; low = lambda n: (lambda o: drop(o, n, G_ - 48, G_ - 38)); knees = lambda n: (lambda o: drop(o, n, G_ - 34, G_ - 12)); sl = lambda x, y=0: (lambda o: slide(o, x, y)); ln = lambda n: (lambda o: lean(o, n, foot=foot, top=foot - 90))
    def act(name, *fr, fps=None):
        A[name] = [len(F['body']), len(fr)] + ([fps] if fps else [])
        for k, ops, kw in fr: add(k, *ops, **kw)
    smile = lambda b, s: px(b, s['head'][0] - R(AT[who]['up']['head'][0]) + (17 if who == 'her' else 23), s['head'][1] - AT[who]['up']['head'][1] + (16 if who == 'her' else 14), *(('ssssssssss', 'sskssssksS', 'skskssksks', 'ssssssssss', 'gssssssssg', 'gdsRRRRsdg', 'ggdsrrsdgg') if who == 'her' else ('sbbsssbbs', 'sssssssss', 'skkssskks', 'sssssssss', 'sssssssss', 'ssRRRRsss', 'sssrrssss')), ink=FINK)
    E = lambda *o, **k: (o, k)
    # everything here is still turned round, so nought and up is toward whoever they're fighting when it's less than nought
    act('idle', *[('shut' if i == 6 else 'ready', *E(low(R(.5 - .5 * cos(i / 8))), ph=i / 8, lampdeg=5 * sin(i / 8 + .1))) for i in range(8)], fps=6)
    # the game-over page asks for frame 18: the last of the fall
    act('rise', ('kneel', *E(sl(3), lambda o: drop(o, 3, G_ - 24, G_ - 14), ph=.3)), ('kneel', *E(sl(3), ph=.4)), ('guard', *E(knees(7), ln(5), sl(2), ph=.6)), ('coil', *E(knees(1), sl(1), ph=.8)), ('ready', *E(ph=.95)))
    act('fall', ('hurt', *E(sl(6, -8), ph=.1, drag=2.)), ('hurt', *E(sl(8, 0), ph=.4, drag=1.6)), ('sit', *E(sl(4, 0), lambda o: drop(o, 3, G_ - 26, G_ - 16), ph=.6)), ('sit', *E(sl(4), ph=.8)), ('kneel', *E(sl(3), ph=.1)), ('kneel', *E(sl(3), lambda o: drop(o, 3, G_ - 24, G_ - 14), ph=.3, drag=.4)))
    act('wind', ('ready', *E(knees(2), ln(1), ph=.2, lampdeg=-10)), ('coil', *E(sl(3), ph=.45, lampdeg=14, drag=1.6)))
    sw = lambda s: arc(s['H'], s['W'], s['lamp'][0] + 34, s['lamp'][1] + 2, 38, 120, 262)
    act('swing', ('coil', *E(sl(3), knees(1), ph=.4, lampdeg=20, drag=1.6)), ('swing', *E(knees(1), sl(-6), ph=.1, lampdeg=24, drag=2., extra=sw)), ('swing', *E(sl(-8), ph=.3, lampdeg=10, drag=2.)), ('swing', *E(knees(2), sl(-5), ph=.5, lampdeg=-8, drag=1.5)), ('ready', *E(knees(3), ln(-2), ph=.7, lampdeg=8)))
    act('cast', ('coil', *E(sl(1), ph=.1, lampdeg=8)), ('cast', *E(sl(-2), ln(-2), ph=.3, lampdeg=-12, drag=1.8)), ('cast', *E(sl(-3), knees(1), ph=.5, lampdeg=8, drag=1.6)), ('cast', *E(knees(1), ph=.6, lampdeg=4)), ('ready', *E(knees(1), ph=.8)))
    act('guard', ('guard', *E(knees(3), ln(3), ph=.1, lampdeg=-8)), ('guard', *E(knees(1), ph=.3, lampdeg=4)), ('guard', *E(ph=.5)), ('ready', *E(knees(1), ph=.7)))
    act('hurt', ('hurt', *E(sl(5, -7), ph=.1, drag=2.)), ('hurt', *E(sl(8, -2), ph=.3, drag=1.6)), ('shut', *E(knees(4), ln(6), sl(3), ph=.6, lampdeg=-14)))
    act('win', ('up', *E(knees(4), ph=0, touch=smile)), ('up', *E(sl(0, -7), ph=.2, lampdeg=8, touch=smile, drag=1.6)), ('up', *E(sl(0, -11), ph=.4, lampdeg=-6, touch=smile, drag=1.6)), ('up', *E(sl(0, -7), ph=.6, lampdeg=-10, touch=smile, drag=1.6)), ('up', *E(knees(3), ph=.8, touch=smile)), ('up', *E(ph=.9, touch=smile)), fps=8)
    W = F['body'][0].shape[1]; return F, A, W - 1 - (PL + 25), foot
if __name__ == '__main__':
    if sys.argv[1:] == ['look']: A = her(); C = him(); sheetgrid([(k, A[k]) for k in A], '/tmp/h1.png', 7, 3); sheetgrid([(k, C[k]) for k in C], '/tmp/h3.png', 7, 3)
    elif sys.argv[1:]:
        for who in ('her', 'him'):
            F, A, ax, ay = made(who); out = []; wear = sys.argv[1].split(',') if sys.argv[1] != '-' else []
            for i in range(len(F['body'])):
                f = np.zeros_like(F['body'][0])
                for g in wear:
                    if g + '-back' in F: f = over(f, F[g + '-back'][i])
                f = over(f, F['body'][i])
                for g in wear: f = over(f, F[g][i])
                out.append(f)
            show(out, f'/tmp/h_{who}.png', 3, cols=8, gap=2)
    else:
        I = {}
        for who in ('her', 'him'):
            F, A, ax, ay = made(who); b = AT[who]['a']; I['wee/hero-' + who] = (F['body'], ax, ay, A, {'b': [20, 22, 88]})
            for g in GEAR + BACK: I[f'wee-gear/{who}-{g}'] = (F[g], ax, ay, A, None)
        sheets('n-fighters', I, own=('wee/', 'wee-gear/'))

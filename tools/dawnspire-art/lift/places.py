"""Everything that stands about on the map, at 24 dots to a square. Off his rooms where he drew it (the pictures' numbers are beside each), and drawn here his way where he didn't: seen straight on, the top as a strip, lit from the top left."""
from props import *
P = []; SRC = {}
def prop(name, frames, ax=None, up=1, src=(), acts=None, top='prop/'):
    """frames all the same size, stood on their bottom row (up: how many dots of it are in front of the foot)."""
    fr = [f if isinstance(f, D) else dd(f) for f in (frames if isinstance(frames, list) else [frames])]; h = max(f.h for f in fr); w = max(f.w for f in fr); out = []
    for f in fr: b = D(w, h); b.on(f, (w - f.w) // 2, h - f.h); out.append(b.rgba())
    P.append((top + name, out, w // 2 if ax is None else ax, h - 1 - up, acts)); SRC[top + name] = src
C5 = dict(red=['red:1', 'red:3', 'red:4', 'red:5', 'red:7'], blue=['blue:1', 'blue:3', 'blue:4', 'blue:5', 'blue:7'], green=['mead:1', 'mead:3', 'mead:4', 'mead:6', 'mead:8'], gold=['gold:2', 'gold:5', 'gold:6', 'gold:7', 'gold:9'], plum=['plum:1', 'plum:3', 'plum:4', 'plum:5', 'plum:7'], teal=['sea:0', 'tile:4', 'sea:3', 'tile:7', 'sea:7'], rose=['rose:1', 'rose:3', 'rose:4', 'rose:5', 'rose:7'], straw=['gold:1', 'sand:2', 'sand:4', 'sand:6', 'sand:8'], sand=['clay:4', 'clay:7', 'clay:8', 'clay:10', 'clay:12'], white=['stone:4', 'stone:7', 'stone:9', 'stone:11', 'stone:12'], wood=['wood:1', 'wood:3', 'wood:5', 'wood:6', 'wood:8'], stone=['tile:2', 'tile:5', 'tile:7', 'tile:9', 'tile:12'], iron=['ink:2', 'slate:3', 'slate:5', 'slate:6', 'slate:9'], grey=['ink:3', 'stone:3', 'stone:5', 'stone:6', 'stone:9'], bark=['wood:0', 'wood:2', 'wood:3', 'wood:5', 'wood:6'], putty=['putty:1', 'putty:4', 'putty:6', 'putty:8', 'putty:11'])
def panel(d, x, y, w, h, c, sunk=False):
    """A flat board with a lit edge and a shaded one."""
    k = C5[c] if isinstance(c, str) else c; d.r(x, y, w, h, k[2]).r(x, y, w, 1, k[1 if sunk else 4]).r(x, y, 1, h, k[1 if sunk else 3]).r(x, y + h - 1, w, 1, k[3 if sunk else 1]).r(x + w - 1, y, 1, h, k[3 if sunk else 1]); return d
def tube(d, x, y, w, h, c):
    """An upright round thing: legs, posts, trunks, pots' necks."""
    k = C5[c] if isinstance(c, str) else c
    for i in range(w): u = (i + .5) / w; d.r(x + i, y, 1, h, k[3 if u < .14 else 4 if u < .34 else 3 if u < .55 else 2 if u < .8 else 1])
    return d
def blob(w, h, T, n=9, seed=1, line='wood:0'):
    """A heap: sand, hay."""
    g = np.random.default_rng(seed); d = D(w, h); T = [q(t) for t in T]
    for i in range(w):
        u = (i + .5) / w * 2 - 1; top = h * (1 - (1 - abs(u) ** 1.9) * (.94 + .06 * np.sin(u * 7 + seed)))
        for j in range(int(top), h): v = (j - top) / max(1, h - top); t = 3.9 - v * 2 - (u + .2) * 1.3 + (g.random() - .5) * .7; d.k[j, i] = T[int(np.clip(round(t), 0, len(T) - 1))]
    return d.line(line)

def hay(w=46, h=40, seed=4):
    """A stack of it: straw combed down from the top, loose ends all round, and a string to keep it there."""
    g = np.random.default_rng(seed); d = D(w, h); T = [q(f'gold:{n}') for n in (3, 5, 6, 7, 8, 9, 10)]; cx = (w - 1) / 2
    ends = g.integers(0, 4, 64); tone = (g.random(64) - .5) * 2.2; lean = g.random(64)
    for j in range(h):
        for i in range(w):
            v = (j + 1) / h; u = (i - cx) / (w / 2 - 1.5); half = (1 - (1 - min(1, v * 1.02)) ** 2.1) ** .62 * (.86 + .14 * np.sin(min(1, v) * 2.5)); a = u / max(half, .01)
            n = int((a * 1.02 + 1) * 13 + 4) % 64; m = int((a + 1) * 24 + v * 3 + 9) % 64
            if abs(a) > 1 - (ends[(j * 2 + (i > cx) * 31) % 64] - 1) * .025 or j < 1 + ends[n] * .5: continue
            if j > h - 3 - ends[m] * .7 + abs(a) * 1.5 and ends[m] > 1 and j == h - 1: continue
            t = 4.3 - (a + .35) * 1.5 - v * 1.6 + tone[m] * .95 + tone[n] * .6 + (1 if j % 9 == int(lean[m] * 9) else 0) * .8 - (1.6 if j > h - 4 else 0)
            d.k[j, i] = T[int(np.clip(round(t), 0, 6))]
    y = int(h * .52)
    for i in range(w):
        j = y + int(round(3 - 3 * ((i - cx) / (w / 2)) ** 2)); 
        if j + 1 < h and d.k[j, i] >= 0: d.k[j, i] = q('red:5' if i < cx + 6 else 'red:3'); d.k[j + 1, i] = q('gold:3')
    return d.line('wood:1')

def well():
    """The one from his cellar, small enough for a square of road: a ring of stones, two posts, a winch and a rope."""
    d = D(44, 48); cx, cy = 21.5, 27; S_ = [q(f'tile:{n}') for n in (2, 5, 7, 9, 11, 12)]
    for j in range(16, 48): # the ring, from the front: courses that go round
        for i in range(44):
            u = (i - cx) / 19.5
            if abs(u) > 1: continue
            lip = cy + 8.5 * np.sqrt(1 - u * u); foot = lip + 13
            if lip - 1 <= j < foot:
                a = np.arcsin(np.clip(u, -1, 1)); v = int((j - lip + 1) // 5); w = (a * 5.2 + v * .5 + 20); e = w - int(w); edge = (j - lip + 1) % 5
                t = 3.1 - u * 1.5 - v * .55 + ((int(w) * 7 + v * 3) % 5 - 2) * .22 + (1 if edge < 1 else 0)
                d.k[j, i] = S_[0] if edge >= 4 or e < .11 else S_[int(np.clip(round(t), 1, 5))]
    for j in range(16, 38): # its top: a ring of flat stones, and down in it, water
        for i in range(44):
            r = np.hypot((i - cx) / 19.5, (j - cy) / 8.8)
            if r > 1: continue
            a = np.arctan2((j - cy) / 8.8, (i - cx) / 19.5); w = (a / (2 * np.pi) + .5) * 14; e = w - int(w)
            if r > .66: d.k[j, i] = S_[1] if e < .14 or r < .7 else S_[int(np.clip(round(3.9 - (i - cx) / 19.5 * .8 - (j - cy) / 8.8 * .6 + (int(w) * 5 % 3 - 1) * .5), 2, 5))]
            else: d.k[j, i] = q('ink:1') if (j - cy) / 8.8 < .05 + abs(i - cx) / 60 else q('sea:2') if (i * 3 + j * 5) % 11 > 1 else q('sea:5')
    for x in (3, 37): # posts and the winch
        for j in range(6, 30): d.r(x, j, 4, 1, 'wood:5').r(x, j, 1, 1, 'wood:7').r(x + 3, j, 1, 1, 'wood:3')
    d.r(1, 7, 42, 4, 'wood:5').r(1, 7, 42, 1, 'wood:8').r(1, 10, 42, 1, 'wood:3'); d.r(17, 6, 10, 6, 'clay:9')
    for i in range(17, 27, 2): d.r(i, 6, 1, 6, 'clay:6')
    for j in range(12, 27): d.r(22, j, 1, 1, 'clay:10' if j % 3 else 'clay:7')
    d.r(41, 9, 2, 6, 'slate:6').r(41, 14, 3, 2, 'wood:6')
    for i, n in ((5, 2), (6, 1), (12, 1), (30, 1), (31, 2), (36, 1)): d.r(i, 44 - (1 if 9 < i < 34 else 6) - n, 2, n, 'leaf:7')
    return d.line('ink:1')

# ---------- the great hall (47)
prop('throne', cut(47, 199, 55, 233, 106, [(202, 60), (209, 61), (214, 55), (218, 55), (223, 61), (231, 60), (231, 78), (232, 79), (232, 92), (231, 93), (231, 105), (200, 105), (200, 78), (202, 77)], only=('red', 'gold', 'clay', 'wood'), skip=('tile', 'putty', 'slate', 'stone', 'moss', 'sea'), line='wood:0'), src=(47,))
th2 = cut(47, 199, 55, 233, 106, [(202, 60), (209, 61), (214, 55), (218, 55), (223, 61), (231, 60), (231, 78), (232, 79), (232, 92), (231, 93), (231, 105), (200, 105), (200, 78), (202, 77)], only=('red', 'gold', 'clay', 'wood'), skip=('tile', 'putty', 'slate', 'stone', 'moss', 'sea'), line='wood:0'); th2.map(13, 14, "..g...g.. .ghg.ghg. .ghhhhhg. ..ghhhg.. ...ghg... ....g....", g='gold:6', h='gold:9'); prop('throne-blue', th2, src=(47,))
def column(T, h=62, w=26, broken=0, seed=1):
    """His hall's posts, stood up tall: a square foot, a round shaft with grooves, a cap with its top showing."""
    d = D(w, h); m = w // 2; L_ = [T[1], T[2], T[3], T[4]]
    d.r(0, h - 11, w, 10, T[2]).r(0, h - 11, w, 3, T[4]).r(0, h - 8, w, 1, T[3]).r(0, h - 2, w, 1, T[1]).r(w - 5, h - 8, 5, 6, T[1]).r(2, h - 14, w - 4, 4, T[3]).r(2, h - 14, w - 4, 1, T[4]).r(w - 7, h - 13, 5, 2, T[1])
    top = 12 if not broken else 12 + broken
    for i in range(4, w - 4):
        u = (i - 4 + .5) / (w - 8); t = 3.7 - u * 3.1 - (1.2 if (i - 4) % 4 == 3 else 0); c = T[int(np.clip(round(t), 0, 4))]; y0 = top + (int(3 + 3 * np.sin(i * .9 + seed) + (i % 3)) if broken else 0); d.r(i, y0, 1, h - 14 - y0, c)
        if broken: d.r(i, y0, 1, 2, T[4])
    for y in range(top + 14, h - 18, 15): d.r(4, y, w - 8, 1, T[1]).r(4, y + 1, w - 12, 1, T[4])
    if not broken:
        d.r(2, 9, w - 4, 3, T[2]).r(2, 9, w - 4, 1, T[1]).r(w - 7, 10, 5, 2, T[1]).r(0, 0, w, 9, T[3]).r(0, 0, w, 6, T[4]).r(0, 6, w, 1, T[2]).r(w - 4, 7, 4, 2, T[2]); d.ball(m, 3, 7, 2.4, [T[2], T[3]])
        d.r(m - 6, 2, 12, 1, T[4])
    return d.line(T[0])
HALL = ['tile:2', 'tile:5', 'tile:7', 'tile:9', 'putty:11']; prop('pillar', column(HALL), src=(47,))
def mossy(d, seed, much=.3):
    """Leaves settled on whatever's flat, and hanging a little."""
    g = np.random.default_rng(seed); k = d.k; T = [q(t) for t in ('leaf:5', 'leaf:7', 'turf:8', 'leaf:10', 'turf:11')]; on = k >= 0
    for y in range(1, d.h - 1):
        for x in range(1, d.w - 1):
            if on[y, x] and not on[y - 1, x] and g.random() < much: # a clump, downwards from an edge
                for j in range(int(g.integers(2, 7))):
                    for i in range(int(g.integers(1, 4))):
                        if x + i < d.w - 1 and y + j < d.h and on[y + j, x + i]: k[y + j, x + i] = T[int(np.clip(4 - j + g.integers(-1, 1), 0, 4))]
    return d
KINDS_ = {'forest': ['moss:0', 'putty:3', 'putty:5', 'putty:7', 'putty:9'], 'desert': ['wood:3', 'clay:6', 'clay:8', 'clay:10', 'clay:12'], 'seaside': ['sea:0', 'tile:6', 'tile:8', 'tile:10', 'tile:13'], 'field': ['wood:4', 'sand:3', 'sand:5', 'sand:7', 'sand:9'], 'wardens': ['ink:0', 'slate:2', 'slate:4', 'slate:6', 'slate:9']}
for land, T in KINDS_.items():
    for n in range(3):
        c = column(T, 78 if n < 2 else 58, 30, broken=0 if n < 2 else 6, seed=n)
        if land == 'forest': mossy(c, n + 3, .34)
        if land == 'wardens': [c.r(10, y, 10, 3, 'blue:4').r(10, y, 10, 1, 'frost:0') for y in ((26, 42) if n < 2 else (30,))]
        if land == 'seaside' and n: c.on(coral('rose', n).crop(), 1, c.h - 22)
        prop(f'column-{land}-{n}', c, src=(46,) if land == 'forest' else (44, 46) if land == 'desert' else (45, 46) if land == 'seaside' else (46,))
prop('banner', hung(None, 24, 46, ('red:2', 'red:3', 'red:4', 'gold:4', 'gold:7'), LILY), src=(47, 48)); prop('banner-blue', hung(None, 24, 46, ('blue:1', 'blue:2', 'blue:3', 'blue:5', 'frost:0'), TOWER), src=(37, 39))
prop('door', cut(47, 192, 571, 240, 617, [(192, 616), (192, 584), (197, 578), (206, 573), (226, 573), (234, 578), (239, 584), (239, 616)], line='tile:1'), src=(47,))
fern = cut(47, 170, 47, 194, 84, [(182, 47), (188, 49), (193, 57), (193, 66), (190, 72), (190, 80), (186, 83), (178, 83), (174, 80), (174, 72), (171, 66), (171, 57), (176, 49)], only=('mead', 'leaf', 'turf', 'moss', 'red', 'clay', 'wood')); prop('fern', fern.rim('moss:0'), src=(47,))
def table(n):
    """n squares of it, laid for as many as there's room for."""
    w = n * 24 - 2; d = D(w + 2, 34); plank(d, 1, 6, w, 15, ('wood:5', 'clay:6', 'clay:7', 'clay:8', 'clay:9'), 3, up=False, seed=n); d.r(1, 6, w, 1, 'clay:9').r(1, 21, w, 4, 'wood:5').r(1, 21, w, 1, 'clay:8').r(1, 24, w, 1, 'wood:3')
    for x in [2, w - 5] + ([w // 2 - 1] if n > 2 else []): tube(d, x, 25, 5, 8, 'wood')
    for i in range(n):
        x = i * 24 + 4
        if i % 2 == 0: d.ball(x + 6, 14, 5.4, 3.6, ['stone:6', 'stone:9', 'stone:11', 'stone:12'], sq=2.2).ball(x + 6, 13, 3, 2, ['clay:5', 'clay:7', 'gold:7']).map(x + 13, 6, "gGg gGg .g. .g. gGg", g='gold:5', G='gold:9')
        else: d.map(x + 1, 4, "...f... ...F... ...w... ...w... .g.w.g. .ggwgg. ...g... ..ggg..", f='gold:9', F='clay:8', w='stone:12', g='gold:6').r(x + 10, 9, 7, 5, 'stone:11').r(x + 13, 9, 1, 5, 'stone:7').r(x + 10, 13, 7, 1, 'blue:4')
    return d.line('wood:0')
prop('table', table(1), src=(47,)); [prop(f'table-{n}', table(n), src=(47,)) for n in range(2, 8)]
def longtable(n, seed=0):
    """His hall's tables (47): the long way up the room, laid all along, with chairs pushed in down both sides."""
    H = n * 24; w = 50; d = D(w, H + 14); g = np.random.default_rng(seed)
    def chair(y, right):
        x = 36 if right else 1; d.r(x, y + 5, 13, 11, 'clay:7').r(x, y + 5, 13, 1, 'clay:9').r(x, y + 15, 13, 4, 'wood:5').r(x, y + 16, 2, 5, 'wood:4').r(x + 11, y + 16, 2, 5, 'wood:4'); b = x + 9 if right else x; d.r(b, y - 3, 4, 19, 'clay:6').r(b, y - 3, 4, 2, 'clay:9').r(b, y - 1, 1, 15, 'clay:8').r(b + 3, y, 1, 16, 'wood:4'); e = D(w, H + 14); e.k[:, x:x + 13] = d.k[:, x:x + 13]; m = np.zeros(d.k.shape, bool); m[max(0, y - 4):y + 22, max(0, x - 1):x + 14] = 1; e.k[~m] = -1; d.on(e.copy().line('wood:0').k[1:-1, 1:-1], 0, 0)
    for i in range(n * 2 - 1): [chair(8 + i * 12 * 2 * (n / (n * 1.0)) if False else 7 + i * (H - 22) // max(1, n * 2 - 2), s) for s in (0, 1)]
    t = D(w, H + 14); t.r(12, 1, 26, H + 1, 'clay:8')
    for x in range(12, 38): b_ = (x - 12) // 5; t.r(x, 1, 1, H + 1, ['clay:9', 'clay:8', 'clay:9', 'clay:8', 'clay:8', 'clay:7'][b_] if (x - 12) % 5 < 4 else 'clay:6')
    for i in range(H // 7): x, y = int(g.integers(13, 33)), int(g.integers(3, H)); t.r(x, y, 1, int(g.integers(3, 9)), 'clay:7')
    t.r(12, 1, 26, 1, 'clay:11').r(12, 1, 1, H + 1, 'clay:10').r(37, 1, 1, H + 1, 'clay:5').r(12, H + 2, 26, 6, 'wood:5').r(12, H + 2, 26, 1, 'clay:10').r(12, H + 7, 26, 1, 'wood:3')
    for x in (13, 33): t.r(x, H + 8, 4, 5, 'wood:5').r(x, H + 8, 1, 5, 'wood:7')
    t.line('wood:0'); d.on(t.k[1:-1, 1:-1], 0, 0)
    for i in range(n * 2 - 1):
        y = 8 + i * (H - 22) // max(1, n * 2 - 2)
        for x in (17.5, 32.5): d.ball(x, y + 6, 4.4, 3.8, ['stone:6', 'stone:9', 'stone:11', 'stone:12'], sq=2.2).ball(x, y + 5.6, 2.4, 2, [['clay:5', 'clay:7', 'gold:7'], ['mead:3', 'mead:5', 'turf:9'], ['red:3', 'red:5', 'gold:7']][(i + int(x)) % 3])
        c = i % 3
        if c == 0: d.map(22, y, "gGg gGg .g. .g. gGg", g='gold:5', G='gold:9').map(26, y + 5, "gGg gGg .g. gGg", g='gold:5', G='gold:9')
        elif c == 1: d.map(20, y - 4, "...f... ...F... ...w... .f.w.f. .F.w.F. .w.w.w. .ggwgg. ...g... ..ggg..", f='gold:9', F='clay:8', w='stone:12', g='gold:6')
        else: d.ball(25, y + 5, 4.6, 3.2, ['clay:4', 'clay:6', 'clay:8', 'gold:8']).p('gold:9', (23, y + 3), (25, y + 2), (27, y + 4))
    return d
def bollard():
    """The round-topped posts along his carpet."""
    T = ['tile:2', 'tile:5', 'tile:7', 'tile:9', 'tile:11', 'tile:13']; d = D(20, 34); d.r(1, 24, 18, 8, T[2]).r(1, 24, 18, 3, T[4]).r(1, 24, 18, 1, T[5]).r(15, 27, 4, 5, T[1]).r(3, 12, 14, 12, T[3]).r(3, 12, 4, 12, T[4]).r(13, 12, 4, 12, T[2]).r(16, 12, 1, 12, T[1]).r(2, 10, 16, 3, T[4]).r(2, 12, 16, 1, T[1]).ball(10, 6.5, 6.5, 5.5, T[1:]); return d.line('tile:1')
[prop(f'table-long-{n}', longtable(n, n), src=(47,)) for n in (3, 4)]; prop('bollard', bollard(), src=(47,))
def knight(plinth, cloth, big=True):
    """A suit of armour stood to attention, both hands on its sword (47's hall asked for them; his 48 has the helmets)."""
    d = D(34, 64); S_ = ['ink:2', 'slate:3', 'slate:5', 'slate:7', 'slate:9', 'slate:11', 'slate:12']; c = C5[cloth]
    for x in (11, 18): tube(d, x, 46, 5, 15, ['slate:2', 'slate:4', 'slate:6', 'slate:8', 'slate:11']); d.r(x, 52, 5, 1, 'slate:3')
    for x in (10, 18): d.r(x, 60, 6, 3, 'slate:5').r(x, 60, 6, 1, 'slate:9')
    d.f(9, 26, 16, 22, lambda u, v: (S_, .95 - u * .55 - v * .12) if abs(u - .5) < .5 - .1 * (1 - abs(v - .4)) else None, dither=False)
    d.f(11, 36, 12, 14, lambda u, v: ([c[1], c[2], c[3], c[4]], .9 - u * .7) if v < .82 or abs(u - .5) < .3 else None, dither=False); d.r(11, 35, 12, 2, 'gold:6').r(11, 35, 12, 1, 'gold:9')
    for x, s in ((4, 0), (22, 1)): d.ball(x + 4.5, 27, 5, 4.6, S_).f(x + 1 + s, 30, 6, 12, lambda u, v: (S_, .85 - u * .55 - s * .16), dither=False)
    d.r(6, 40, 22, 4, 'slate:7').r(6, 40, 22, 1, 'slate:11').r(6, 43, 22, 1, 'slate:4')
    d.f(10, 9, 14, 17, lambda u, v: (S_, .98 - u * .6) if (v > .25 or abs(u - .5) < .28 + v * .9) else None, dither=False); d.r(11, 16, 12, 3, 'ink:0').r(16, 15, 2, 10, 'slate:11').r(16, 16, 1, 3, 'slate:12')
    for i in (12, 14, 19, 21): d.r(i, 21, 1, 2, 'slate:3')
    d.f(15, 0, 9, 11, lambda u, v: ([c[1], c[2], c[3], c[4]], .95 - v * .6 - u * .2) if (u - .35) ** 2 + (v - .45) ** 2 < .2 + (u > .4) * v * .16 else None, dither=False)
    d.r(16, 42, 3, 20, 'slate:9').r(16, 42, 1, 20, 'slate:12').r(18, 42, 1, 20, 'slate:5').r(13, 38, 9, 2, 'gold:6').r(13, 38, 9, 1, 'gold:9').r(16, 34, 3, 4, 'wood:5').r(16, 33, 3, 2, 'gold:8')
    d.line('ink:1')
    if not plinth: return d
    b = D(40, 86); b.on(d, 2, 0); b.r(5, 62, 30, 6, 'tile:10').r(5, 62, 30, 1, 'tile:13').r(5, 67, 30, 1, 'tile:4'); b.r(7, 68, 26, 11, 'tile:7').r(7, 68, 2, 11, 'tile:9').r(29, 68, 4, 11, 'tile:5').r(11, 70, 16, 7, 'tile:5').r(12, 71, 15, 6, 'tile:8'); b.r(3, 79, 34, 6, 'tile:8').r(3, 79, 34, 1, 'tile:12').r(3, 84, 34, 1, 'tile:4').r(33, 80, 4, 4, 'tile:5')
    b.on(d, 2, -1); return b.line('tile:1')
prop('knight', knight(1, 'red'), src=(47, 48)); prop('armour', knight(0, 'red'), src=(47, 48))
def barrel(w, h, full=True):
    """Staves and two iron bands, and the lid (or the dark inside) seen from over it."""
    d = D(w, h); m = w / 2; ry = 4.2 if w > 18 else 3.2; top = ry
    for i in range(w):
        for j in range(int(ry), h):
            u = (i + .5 - m) / m; v = (j - ry) / (h - ry); bulge = .84 + .16 * np.sin(v * np.pi); 
            if abs(u) > bulge or v > 1 - (abs(u) ** 2) * .22: continue
            t = 3.4 - (u / bulge + .35) * 1.7 - (.9 if int((u / bulge + 1) * 4.5) != int((u / bulge + 1) * 4.5 + .28) else 0); band = .16 < v < .3 or .66 < v < .8; T = ['slate:1', 'slate:3', 'slate:4', 'slate:6', 'slate:8'] if band else ['wood:2', 'wood:4', 'wood:6', 'clay:6', 'clay:7']; d.k[j, i] = q(T[int(np.clip(round(t), 0, 4))])
    d.ball(m, ry + .5, m * .88, ry, ['clay:4', 'clay:6', 'clay:8']); d.ball(m, ry + .7, m * .72, ry - 1, ['clay:5', 'clay:7', 'clay:8', 'clay:9'] if full else ['ink:1', 'wood:1'])
    if full: [d.p('clay:4', (int(m) - 5 + n, int(ry) + (n > 4))) for n in range(1, 10)]
    return d.line('ink:1')
prop('barrel', barrel(21, 27), src=(41,)); prop('crate', cut(41, 216, 129, 238, 161, lambda u, v: 1, only=('wood', 'clay')).rim('wood:1'), src=(41,)); bu = D(18, 26); [bu.p('slate:7', (x, int(6 - np.sqrt(max(0, 1 - ((x - 8.5) / 8) ** 2)) * 6))) for x in range(1, 17)]; bu.on(barrel(14, 15, False), 1, 5); prop('bucket', bu.crop(), src=(41,))
bk = [cut(37, 26, 37, 62, 47, lambda u, v: 1), cut(37, 26, 49, 62, 58, lambda u, v: 1), cut(37, 26, 61, 62, 70, lambda u, v: 1)]
def bookcase():
    d = D(32, 58); plank(d, 0, 0, 32, 9, ('wood:3', 'wood:5', 'wood:6', 'wood:7', 'clay:7'), 1, up=False); d.r(0, 8, 32, 2, 'wood:2').r(0, 10, 32, 46, 'wood:3')
    g = np.random.default_rng(4); BK = ['red:4', 'mead:3', 'blue:4', 'red:3', 'gold:5', 'plum:4', 'sea:3', 'wood:6', 'mead:2', 'rose:4', 'blue:3']
    for s in range(3):
        y = 12 + s * 14; d.r(3, y, 26, 11, 'ink:1'); x = 4
        while x < 28:
            w = int(g.integers(2, 4)); h = int(g.integers(7, 11)); c = BK[int(g.integers(len(BK)))]; w = min(w, 28 - x); d.r(x, y + 11 - h, w, h, c); 
            if w > 1: d.k[y + 11 - h:y + 11, x] = st(q(c), 2)
            d.r(x, y + 13 - h, w, 1, 'gold:7' if g.random() < .5 else st(q(c), 2)); x += w + (g.random() < .15)
        d.r(1, y + 11, 30, 2, 'wood:6').r(1, y + 12, 30, 1, 'wood:4')
    d.r(0, 10, 2, 46, 'wood:5').r(0, 10, 1, 46, 'wood:7').r(30, 10, 2, 46, 'wood:2').r(2, 54, 28, 2, 'wood:4').r(0, 56, 4, 2, 'wood:3').r(28, 56, 4, 2, 'wood:2'); return d.line('wood:0')
prop('bookcase', bookcase(), src=(37, 39))
bed = D(46, 58); panel(bed, 1, 0, 44, 13, 'wood'); bed.r(4, 3, 38, 7, 'wood:4').r(4, 3, 38, 1, 'wood:3'); bed.r(3, 13, 40, 37, 'stone:11').r(3, 13, 1, 37, 'stone:12').r(41, 13, 2, 37, 'stone:8').f(8, 13, 30, 11, lambda u, v: (['stone:8', 'stone:10', 'stone:12'], 1.1 - v * .5 - u * .3), dither=False)
bed.f(3, 25, 40, 25, lambda u, v: (['red:2', 'red:3', 'red:4', 'red:5', 'red:6'], .82 - v * .34 - u * .3 + .1 * np.sin(u * 14))).r(3, 25, 40, 5, 'stone:12').r(3, 29, 40, 1, 'stone:8').r(3, 33, 40, 2, 'gold:7').r(3, 35, 40, 1, 'gold:4')
for x in (10, 22, 34): bed.map(x - 2, 39, "..g.. .ghg. ghwhg .ghg. ..g..", g='gold:5', h='gold:7', w='gold:10')
panel(bed, 1, 50, 44, 7, 'wood'); prop('bed', bed.line('wood:0'), src=(47,))
def chest(o, c='wood', m='gold', gap=0):
    k = C5[c]; g = C5[m]; d = D(28, 26)
    if o: d.r(3, 0, 22, 9, k[2]).r(3, 0, 22, 2, k[3]).r(4, 3, 20, 6, 'ink:1').r(3, 0, 2, 9, g[2]).r(23, 0, 2, 9, g[2]).f(4, 8, 20, 5, lambda u, v: (['gold:5', 'gold:7', 'gold:9', 'gold:12'], .5 + .5 * np.sin(u * 19 + v * 9)), dither=False)
    else:
        for j in range(10): e = max(0, 3 - j); d.r(3 + e, 3 + j, 22 - e * 2, 1, k[4] if j < 1 else k[3] if j < 4 else k[2] if j < 8 else k[1])
        for x in (5, 21): d.r(x, 3, 3, 10, g[2]).r(x, 3, 1, 10, g[4])
        if gap: d.r(3, 12, 22, 2, 'gold:9')
    y = 13; d.r(3, y, 22, 11, k[2]).r(3, y, 22, 2, g[3]).r(3, y, 22, 1, g[4]).r(3, y + 10, 22, 1, k[1]).r(3, y + 6, 22, 1, k[1]).r(24, y + 2, 1, 9, k[1])
    for x in (5, 21): d.r(x, y, 3, 11, g[2]).r(x, y, 1, 11, g[4])
    if not o: d.r(12, y - 1, 5, 6, g[3]).r(12, y - 1, 5, 1, g[4]).r(14, y + 1, 1, 3, 'ink:1')
    return d.line('wood:0')
prop('chest', [chest(0), chest(0, gap=1), chest(1)], src=(44, 50)); prop('hum-chest', [chest(0, 'plum'), chest(1, 'plum')], src=(38,))
for n, on in (('candle', 0),): pass
def candle(on, f=0):
    d = D(17, 24); d.ball(8.5, 19, 7.6, 4, ['clay:3', 'clay:5', 'clay:7', 'clay:9']).ball(8.5, 18, 4.6, 2, ['clay:2', 'clay:4']).r(6, 11, 5, 8, 'stone:12').r(9, 11, 2, 8, 'gold:8').r(8, 9, 1, 2, 'ink:2'); d.line('wood:0')
    if on: d.map(5, 2, "...a... ...b... ..abb.. ..bcb.. .abcba. .bcdcb. .bcdcb. ..bcb..", a='clay:7', b='gold:7', c='gold:9', d='gold:12')
    return d
prop('candle', [candle(0), candle(1)], src=(41, 37))
def bowl(s, lit):
    """An iron bowl on legs, cold or with coals in it. The flame's drawn live (flame.js)."""
    w = 26 if s else 18; d = D(w, 22 if s else 16); k = ['ink:1', 'slate:2', 'slate:4', 'slate:6', 'slate:9']; m = w / 2; y = 6 if s else 5
    for x in (3, w - 5): d.r(x, y + 4, 2, d.h - y - 5, k[2])
    d.r(int(m) - 1, y + 5, 2, d.h - y - 5, k[1]); d.ball(m, y, m - 1, 4, [k[1], k[2], k[3], k[4]]).ball(m, y + 3, m - 3, 5, [k[1], k[2], k[3]]).ball(m, y - .5, m - 3, 2.4, ['red:3', 'red:5', 'gold:7', 'gold:9'] if lit else ['ink:0', 'ink:2'], dither=lit); return d.line('ink:0')
prop('fire-bowl', [bowl(1, 0), bowl(1, 1)], src=(47,)); FL = ["....a.... ...ab.... ...ab.a.. ..abb.... ..abcb... .abccb... .abcdcba. abbcddcba abcddddcb abcdeedcb .bcdeedb. ..bcddb..", ".....a... ..a..a... ....ba... ....bba.. ...bcba.. ...bccba. .abcdcba. abccddcb. bcdddddcb bcdeeddcb .bdeeedb. ..bcddb..", "...a..... ...a..... ...ba..a. ..abba... ..abcb... .abbccb.. .abcddcb. abcdddcba bcddeddcb bcdeeedcb .bcdeedb. ..bcddb..", "....a.... ....a.... ...aba... a..abb... ...bccb.. ..abccba. .abcddcb. .bcdddcba abcdedddb bcddeeedb .bcdeecb. ..bcddb.."]
FK = dict(a='red:5', b='clay:7', c='gold:7', d='gold:9', e='gold:12')
def lit_(d, x, y, n): return d.map(x - 4, y - 11, FL[n % 4], **FK)
def stand(f):
    d = D(17, 34); tube(d, 7, 16, 3, 13, 'iron'); d.r(3, 29, 11, 3, 'slate:4').r(3, 29, 11, 1, 'slate:8').r(4, 12, 9, 4, 'slate:4').r(4, 12, 9, 1, 'slate:8').line('ink:0')
    return lit_(d, 9, 13, f) if f >= 0 else d
def found(n):
    """What you find in the cave: a round brass lantern (57, 61) somebody stood on a flat stone."""
    d = D(28, 38); B = ['wood:2', 'gold:3', 'gold:5', 'gold:7', 'gold:9']; k = q('wood:1')
    for y in range(24, 37):
        for x in range(1, 27):
            u, v = (x - 13.5) / 12.6, (y - 29) / 4.6
            if u * u + v * v < 1: d.k[y, x] = q('slate:9' if v < -.55 else 'slate:8' if (x * 5 + y * 3) % 11 else 'slate:6')
            elif abs(u) < 1 and y >= 29 and u * u + ((y - 33) / 3.6) ** 2 < 1: d.k[y, x] = q(['slate:5', 'slate:4', 'slate:3'][min(2, int((u + 1) * 1.5))])
    d.line('ink:1'); e = D(28, 38)
    for a in np.linspace(0, np.pi, 40): e.k[int(round(8 - np.sin(a) * 6.4)), int(round(13.5 + np.cos(a) * 6))] = q('gold:6' if a > 1.4 else 'gold:4')
    e.r(11, 6, 6, 3, B[2]).r(11, 6, 6, 1, B[4]).r(9, 9, 10, 2, B[1]).r(9, 9, 9, 1, B[3]).ball(14, 17, 7.6, 7.6, [('clay:7', 'gold:7', 'gold:9'), ('clay:7', 'gold:8', 'gold:10')][n & 1] + ('gold:12',), lx=0, ly=0).ball(14, 17 - (n > 1), 3.6, 4.4, ['gold:9', 'gold:11', 'gold:12'])
    for x in (8, 14, 20): e.r(x, 11 if x == 14 else 13, 1, 12 if x == 14 else 8, B[2 if x < 20 else 1])
    e.r(9, 23, 10, 2, B[3]).r(9, 23, 4, 1, B[4]).r(8, 25, 12, 3, B[2]).r(8, 25, 12, 1, B[4]).r(17, 26, 3, 2, B[0]).line('wood:0'); return d.on(e, 0, 2)
prop('torch', [found(n) for n in range(4)], src=(57, 61)); prop('torch-stand', [stand(-1), stand(0)], src=(47,))
b0, b1 = bowl(0, 0), bowl(0, 1); b1 = D(20, 28).on(b1, 0, 10); lit_(b1, 10, 13, 0); prop('brazier', [b0, b1], src=(47,))
lamp = cut(50, 123, 307, 137, 341, [(130, 307), (135, 312), (135, 316), (133, 318), (133, 322), (131, 323), (131, 332), (133, 334), (133, 340), (127, 340), (127, 334), (129, 332), (129, 323), (127, 322), (127, 318), (125, 316), (125, 312)], only=('wood', 'ink', 'slate', 'clay', 'gold')).rim('ink:1')
def lamp_(n):
    d = lamp.copy(); d.r(4, 11, 7, 5, ('ink:2', 'clay:4', 'gold:7', 'gold:9')[n]); d.r(5, 12, 5, 3, ('slate:3', 'clay:6', 'gold:9', 'gold:12')[n]).r(4, 11, 1, 5, 'wood:3').r(10, 11, 1, 5, 'wood:2'); return d
prop('lamp', [lamp_(n) for n in range(4)], src=(50, 11))
def armed(k, w, h, T, seed, band=None):
    """Pots and jars: a round belly with a neck."""
    d = D(w, h); m = w / 2; d.ball(m, h * .62, m - 1, h * .37, T); tube(d, int(m) - 3, 2, 6, int(h * .3), T if len(T) == 5 else 'clay'); d.r(int(m) - 4, 1, 8, 2, T[3]).r(int(m) - 4, 1, 8, 1, T[4]).r(int(m) - 2, 2, 4, 1, T[0])
    if band: d.f(2, int(h * .52), w - 4, 3, lambda u, v: ([band[0], band[1]], 1 - u) if d.k[int(h * .52), int(2 + u * (w - 4))] >= 0 else None, dither=False)
    return d.line('wood:0')
prop('pot', armed(0, 17, 18, C5['sand'], 1, ('red:3', 'red:5')), src=(44,))
u_ = D(28, 48); u_.on(armed(0, 24, 30, C5['blue'], 1, ('gold:5', 'gold:9')), 1, 16); g = np.random.default_rng(3)
for x, y, c in ((8, 12, 'red:5'), (14, 8, 'stone:12'), (19, 12, 'red:5'), (11, 6, 'gold:8'), (17, 5, 'red:6'), (5, 9, 'stone:11'), (22, 8, 'gold:8')): u_.r(x, y + 3, 1, 9, 'mead:3'); u_.ball(x + .5, y + 1, 3, 3, [st(q(c), -2), c, st(q(c), 2)])
prop('urn', u_.line('ink:1'), src=(47, 50))
cur = D(24, 26); cur.f(1, 3, 22, 21, lambda u, v: (['red:2', 'red:3', 'red:4', 'red:5'], .5 + .5 * np.cos(u * 25) - v * .15), dither=False).r(0, 1, 24, 2, 'gold:6').r(0, 1, 24, 1, 'gold:9').r(1, 21, 22, 2, 'gold:6'); prop('curtain', cur.line('wood:0'), src=(47,))
prop('window', D(28, 28).r(0, 0, 28, 26, 'wood:5').r(0, 0, 28, 1, 'wood:8').f(3, 3, 22, 19, lambda u, v: (['blue:6', 'blue:7', 'blue:8', 'frost:1'], 1 - v * .8 - u * .2)).r(13, 3, 2, 19, 'wood:5').r(3, 12, 22, 2, 'wood:5').r(0, 23, 28, 3, 'wood:7').line('wood:0'), src=(37, 50))
def mirror_(face): d = D(24, 34); tube(d, 10, 22, 4, 8, 'gold'); d.r(4, 29, 16, 3, 'gold:5').r(4, 29, 16, 1, 'gold:8').ball(12, 12, 11, 11, GOLD).ball(12, 12, 8, 8, face); return d.line('wood:0')
m_ = mirror_(['blue:5', 'blue:6', 'blue:8', 'frost:1', 'stone:12']); [m_.p('stone:12', (8 + i, 13 - i), (9 + i, 13 - i)) for i in range(6)]; prop('mirror', m_, src=(37,))
e_ = D(26, 36); e_.f(1, 1, 24, 33, lambda u, v: (['clay:5', 'clay:7', 'clay:9', 'clay:10', 'clay:12'], .85 - u * .5 - v * .2) if v > .35 or (u - .5) ** 2 * 1.4 + (v - .36) ** 2 * 2.6 < .34 else None, dither=False); e_.ball(13, 15, 8, 6, ['stone:9', 'stone:12']).ball(13, 15, 4, 5, ['red:3', 'red:5', 'clay:8']).ball(13, 15, 1.6, 2.6, ['ink:0']); prop('eye', e_.line('wood:0'), src=(44,))
def hearth(f):
    d = D(70, 66); stones(d, 1, 12, 68, 52, ('tile:2', 'tile:5', 'tile:7', 'tile:8', 'tile:10'), 7, 13); d.r(0, 6, 70, 7, 'tile:10').r(0, 6, 70, 1, 'tile:13').r(0, 12, 70, 1, 'tile:3'); d.f(17, 24, 36, 40, lambda u, v: (['ink:0', 'ink:1', 'wood:2'], v * .8) if v > .4 or (u - .5) ** 2 * 1.2 + (v - .4) ** 2 * 1.9 < .3 else None); d.r(20, 58, 30, 4, 'wood:4').r(20, 58, 30, 1, 'wood:7').r(20, 61, 30, 1, 'wood:1')
    for i, x in enumerate((26, 34, 42)): lit_(d, x, 58, f + i)
    return d.line('ink:1')
prop('hearth', [hearth(n) for n in range(4)], src=(47,), acts=dict(lit=[0, 4, 7]))
def statue(on):
    """Somebody in a long hood, holding a lamp up (his 46's stone)."""
    G = ['stone:2', 'stone:4', 'stone:6', 'stone:7', 'stone:9', 'stone:11']; d = D(46, 82); d.f(9, 16, 24, 44, lambda u, v: (G, .92 - u * .75 - v * .1 + .12 * np.sin(u * 16)) if abs(u - .5) < .3 + v * .2 else None, dither=False).ball(21, 13, 9, 11, G).ball(20, 15, 5, 7, ['ink:1', 'ink:2']).p('stone:9', (18, 15), (22, 15)); d.f(28, 12, 9, 24, lambda u, v: (G, .8 - u * .5) if abs((1 - u) - v) < .34 else None, dither=False)
    d.r(33, 0, 9, 13, 'ink:2').r(34, 3, 7, 8, 'gold:9' if on else 'slate:3').r(36, 4, 3, 5, 'gold:12' if on else 'slate:5').r(33, 0, 9, 2, 'slate:6').r(33, 11, 9, 2, 'slate:4')
    d.r(6, 59, 32, 5, 'stone:8').r(6, 59, 32, 1, 'stone:11').r(8, 64, 28, 10, 'stone:6').r(8, 64, 2, 10, 'stone:8').r(31, 64, 5, 10, 'stone:4').r(4, 74, 36, 6, 'stone:7').r(4, 74, 36, 1, 'stone:10').r(4, 79, 36, 1, 'stone:3'); return d.line('ink:1')
prop('statue', [statue(0), statue(1)], src=(46, 48), acts=dict(dark=[0, 1], lit=[1, 1]), ax=22)
def lever(on):
    d = D(22, 20); d.r(3, 13, 16, 5, 'slate:5').r(3, 13, 16, 1, 'slate:9').r(3, 17, 16, 1, 'slate:2'); s = 1 if on else -1
    for i in range(10): d.r(10 + int(s * i * .55), 12 - i, 3, 1, 'slate:7')
    d.ball(11.5 + s * 5.5, 2.6, 2.6, 2.6, ['red:3', 'red:5', 'red:7'] if not on else ['mead:3', 'mead:5', 'turf:10']); return d.line('ink:0')
prop('lever', [lever(0), lever(1)], src=(38, 40))
def gate(o):
    d = D(26, 40); k = ['ink:2', 'slate:3', 'slate:6', 'slate:9']
    for x in range(1, 25, 6):
        if o and 3 < x < 19: continue
        d.r(x, 2, 4, 34, k[1]).r(x, 2, 2, 34, k[2]).r(x, 2, 1, 34, k[3]).r(x + 1, 0, 2, 2, k[3]).r(x + 1, 36, 2, 2, k[2])
    if not o: [d.r(0, y, 26, 4, k[1]).r(0, y, 26, 3, k[2]).r(0, y, 26, 1, k[3]) for y in (7, 25)]
    return d.line('ink:0')
prop('gate', [gate(0), gate(1)], src=(50,))
prop('plate', D(18, 10).ball(9, 5, 8, 4, ['stone:7', 'stone:10', 'stone:12']).ball(9, 5, 5, 2.4, ['stone:8', 'stone:11']).line('stone:3'), src=(47,)); prop('roll', D(16, 11).ball(8, 6, 7, 4.4, ['clay:5', 'clay:7', 'gold:7', 'clay:11']).p('clay:6', (5, 5), (6, 4), (9, 5), (10, 4)).line('wood:1'), src=(47,))
ld = D(17, 34); [ld.r(x, 0, 3, 32, 'wood:6').r(x, 0, 1, 32, 'wood:8') for x in (1, 13)]; [ld.r(3, y, 11, 3, 'wood:7').r(3, y + 2, 11, 1, 'wood:3') for y in range(3, 30, 6)]; prop('ladder', ld.line('wood:0'), src=(41,))
h_ = D(24, 22); panel(h_, 0, 0, 24, 20, 'grey'); h_.r(3, 3, 18, 14, 'ink:0'); [h_.r(x, 3, 2, 14, 'wood:5') for x in (7, 15)]; [h_.r(7, y, 10, 2, 'wood:6') for y in (5, 10, 14)]; prop('ladder-down', h_.line('ink:0'), src=(41,))
prop('fire', [lit_(D(20, 18).on(D(20, 7).ball(10, 4, 9, 2.6, ['wood:1', 'wood:3', 'wood:5']).line('wood:0'), -1, 10), 10, 13, n) for n in range(3)], src=(41, 47))

# ---------- trees, stones and what grows on its own (45, 46, 48, 49, 50)
def big(kind, w=62, h=88, seed=1, fruit=None, r=5.2):
    """A tree on its own in the open: his crowns, more of them."""
    c = crown(w, h - 18, kind, r, seed); W = c.shape[1]; o = D(W, h + 4); t = dd(TALL[0][0].k[34:].copy()); tr = trunk(11, 22, flare=4, seed=seed); o.on(tr, (W - tr.shape[1]) / 2, h - 20); o.on(c, 0, 0); void = t
    if fruit:
        g = np.random.default_rng(seed)
        for i in range(9): x, y = int(W * (.2 + .6 * g.random())), int((h - 20) * (.2 + .6 * g.random())); o.ball(x, y, 2.6, 2.6, [st(q(fruit), -2), fruit, st(q(fruit), 2)])
    return o.crop()
for n, k, s, f in (('tree', 'green', 3, None), ('tree-deep', 'deep', 4, None), ('tree-autumn', 'autumn', 5, None), ('tree-pink', 'pink', 6, None), ('fruit', 'light', 7, 'red:5')): prop(n, big(k, seed=s, fruit=f), src=T48)
prop('tree2', big('light', 48, 68, 9, r=4.8), src=T48); prop('bush', leafed(BUSH[0], 'green'), src=(50,)); [prop(f'bush-olive-{n}', leafed(BUSH[n], k_), src=(50,)) for n, k_ in ((0, 'olive'), (1, 'autumn'), (2, 'olive'))]; prop('bush-dry', leafed(BUSH[1], 'dry'), src=(44, 50)); b2 = D(44, 26).on(leafed(BUSH[1], 'light'), 0, 5).on(leafed(BUSH[2], 'green'), 25, 4).on(leafed(BUSH[0], 'light'), 11, 6); prop('bush2', b2, src=(50,)); prop('palm', PALMS[1], src=(44,))
rs = [cut(48, 120, 119, 144, 141, [(131, 121), (136, 123), (141, 131), (143, 139), (121, 139), (122, 131), (126, 126)], only=('stone', 'plum', 'putty', 'ink')).rim('ink:1'), cut(48, 290, 118, 316, 141, [(302, 119), (306, 120), (311, 129), (315, 139), (291, 139), (292, 131), (297, 123)], only=('stone', 'plum', 'putty', 'ink')).rim('ink:1')]
prop('rock-grey', rs[0], src=(48,)); prop('bigrock', D(52, 34).on(rs[1], 4, 10).on(rs[0], 24, 11).on(less(rs[0], 15, 12).rim('ink:1'), 18, 21), src=(48,)); prop('rock', stone_of(boulders[6], 'brown'), src=(44, 45)); prop('rock-pink', stone_of(2, 'red'), src=(44,))
prop('well', well(), src=(41,)); prop('pebble', D(13, 9).ball(6.5, 5, 5.5, 3.6, ['stone:3', 'stone:5', 'stone:7', 'putty:8']).line('ink:2'), src=(41, 48)); prop('sandheap', blob(46, 20, ['clay:7', 'clay:9', 'clay:10', 'clay:11', 'clay:12'], line='clay:6'), src=(44,)); prop('haystack', hay(), src=(50,))
sp_ = cut(49, 178, 492, 202, 513, [(184, 493), (193, 493), (197, 500), (201, 505), (200, 510), (179, 510), (180, 504), (182, 498)], only=('mead', 'leaf', 'turf', 'moss', 'wood', 'clay')).rim('wood:0')
stm = D(26, 22); tube(stm, 3, 6, 20, 12, ['wood:1', 'wood:3', 'wood:4', 'wood:6', 'wood:7']); stm.ball(13, 6, 10, 5, ['clay:6', 'clay:8', 'clay:10', 'gold:9']).ball(13, 6, 5.6, 2.6, ['clay:6', 'clay:7']).ball(13, 6, 3, 1.3, ['clay:9']); [stm.r(x, 17, 4, 3, 'wood:3') for x in (0, 9, 21)]; prop('stump', stm.line('wood:0'), src=(49,))
FB = "..ww.... .wyyw.w. ..ww.wyw .w.g.wg. wyw.gg.. .wg.g... ..ggg..."
for n, w in (('white', 'stone:12'), ('red', 'red:5'), ('gold', 'gold:8'), ('blue', 'blue:6')): prop(f'flower-{n}', D(12, 9).map(1, 1, FB, w=w, y='gold:9' if n != 'gold' else 'clay:6', g='mead:4'), src=(48, 49, 50))
prop('mushroom', D(12, 11).ball(6, 4, 5, 3.6, ['red:3', 'red:5', 'red:6']).p('rose:9', (4, 3), (7, 2), (8, 5)).r(4, 6, 4, 4, 'stone:11').r(7, 7, 1, 3, 'stone:8').line('wood:0'), src=(46,))
def glowcap(f):
    d = D(36, 32); c = ['tile:3', 'sea:5', 'sea:7', 'frost:0', 'frost:1'] if not f else ['sea:3', 'sea:6', 'sea:8', 'frost:1', 'stone:12']
    for x, y, r in ((12, 10, 10), (26, 17, 7), (6, 22, 4)): d.r(int(x) - 2, y, 4, 30 - y, 'stone:9').r(int(x) + 1, y, 1, 30 - y, 'stone:6'); d.ball(x, y, r, r * .62, c, sq=2.4).r(int(x - r + 2), int(y + r * .4), int(r * 2 - 4), 1, 'tile:3')
    return d.line('ink:1')
prop('glowcap', [glowcap(0), glowcap(1)], src=(46,), acts=dict(idle=[0, 2, 2]))
def dead_tree():
    d = D(74, 84); T = ['wood:0', 'putty:0', 'putty:2', 'putty:4', 'putty:7']; g = np.random.default_rng(5)
    def limb(x, y, a, n, w):
        while n > 0:
            half = max(1, w / 2)
            for i in np.arange(-half, half + .1, 1.): X, Y = int(round(x + i)), int(round(y)); X < 74 and X >= 0 and 0 <= Y < 84 and d.k.__setitem__((Y, X), q(T[int(np.clip(3.2 - (i / half) * 1.6, 0, 4))]))
            x += np.sin(a); y -= np.cos(a); n -= 1; w *= .982; a += (g.random() - .5) * .13
            if w < 5.4 and g.random() < .075 and n > 5: limb(x, y, a + (.7 if g.random() < .5 else -.7), n * .72, w * .66)
    limb(37, 80, 0, 26, 12); limb(35, 56, -.55, 34, 6.5); limb(39, 56, .6, 32, 6.5); limb(37, 56, .05, 40, 5.5)
    for x0, x1, y1, w in ((33, 21, 81, 5), (41, 55, 81, 5), (35, 28, 83, 4), (39, 46, 83, 4)): # roots, going out over the ground and into it
        for i in range(24): t = i / 23; x, y, h = x0 + (x1 - x0) * t, 74 + (y1 - 74) * t ** .6, max(1, w * (1 - t)); [d.r(int(x), int(y - h / 2 + j), 2, 1, T[int(np.clip(4 - j / h * 3 - (x1 > x0) * .8, 0, 4))]) for j in range(int(np.ceil(h)))]
    return d.line('wood:0').crop()
prop('tree-dead', dead_tree(), src=(48, 49)); hs = D(28, 34); hs.f(1, 1, 26, 31, lambda u, v: (['stone:3', 'stone:5', 'stone:7', 'stone:9', 'stone:10'], .9 - u * .6 - v * .15) if v > .4 or (u - .5) ** 2 + (v - .4) ** 2 * 1.5 < .25 else None, dither=False); [hs.r(8, y, w, 1, 'stone:3').r(8, y + 1, w, 1, 'stone:10') for y, w in ((11, 12), (15, 9), (19, 11))]; prop('headstone', mossy(hs, 3, .22).line('ink:1'), src=(46,))
# ---------- wood: fences, boxes, boats (45, 48, 50)
prop('fence', cut(50, 136, 393, 186, 408, lambda u, v: 1, only=('wood', 'clay')).rim('wood:0') if 0 else (lambda d: ([tube(d, x, 0, 5, 18, 'wood') for x in (1, 18)], [d.r(0, y, 24, 4, 'wood:6').r(0, y, 24, 1, 'wood:8').r(0, y + 3, 24, 1, 'wood:3') for y in (4, 10)], [d.r(x, 0, 5, 1, 'clay:8') for x in (1, 18)], d.line('wood:0'))[-1])(D(24, 18)), src=(50,))
pst = D(9, 22); tube(pst, 0, 1, 9, 21, 'wood'); pst.ball(4.5, 2, 4.5, 2, ['clay:7', 'clay:9']); prop('post', pst.line('wood:0'), src=(45,))
prop('bench', cut(50, 88, 271, 121, 289, lambda u, v: 1, only=('wood', 'clay', 'ink', 'slate'), skip=('mead', 'turf', 'leaf', 'moss')).rim('ink:1'), src=(50,))
prop('sign', cut(48, 162, 410, 190, 449, [(177, 411), (180, 414), (184, 419), (184, 424), (182, 426), (189, 428), (189, 432), (181, 435), (181, 448), (175, 448), (175, 434), (167, 432), (167, 427), (173, 425), (163, 423), (162, 420), (166, 418), (174, 417)], only=('wood', 'clay'), skip=('mead', 'turf', 'leaf', 'moss', 'sea')).rim('wood:0'), src=(48,))
lg = D(46, 20); lg.f(1, 3, 40, 14, lambda u, v: (['wood:1', 'wood:3', 'wood:4', 'wood:6', 'wood:7'], .95 - v * .85 - (.12 if int(u * 40 + v * 30) % 9 == 0 else 0)), dither=False).ball(40, 10, 5, 7, ['clay:6', 'clay:8', 'clay:10']).ball(40, 10, 2.4, 3.6, ['clay:6']).ball(40, 10, 1.2, 1.6, ['clay:9']); prop('log', lg.line('wood:0'), src=(46,))
lp = D(22, 16); lp.f(0, 1, 22, 14, lambda u, v: (['wood:2', 'wood:4', 'wood:6'], .9 - u * .4) if (u - .5) ** 2 * 1.1 + max(0, .75 - v) ** 2 * .9 < .27 else None, dither=False); [lp.r(x, 2, 1, 13, 'ink:1') for x in range(3, 20, 4)]; [lp.r(1, y, 20, 1, 'gold:5') for y in (6, 10)]; prop('lobster-pot', lp.line('wood:0'), src=(45,))
def hull(w, h, bow=9):
    """A boat from the side: planks, a rim, and the inside in shade."""
    d = D(w, h)
    for i in range(w):
        u = abs((i + .5) / w * 2 - 1); top = 5 - (u ** 3) * 5; bot = h - 1 - u ** 4 * (h - 8)
        for j in range(int(top), int(bot) + 1): v = j - top; d.k[j, i] = q('wood:8' if v < 1 else 'wood:6' if v < 2 else ('wood:2' if v < 5 and u < .84 else ('wood:1' if (j - 4) % 5 == 0 else ('wood:6', 'wood:5', 'wood:4', 'wood:3', 'wood:3')[min(4, int((v - 5) / 3) + (i > w * .6))])))
    return d
bt = hull(52, 24); bt.r(12, 5, 5, 6, 'wood:6').r(32, 5, 5, 6, 'wood:6'); prop('boat', bt.line('wood:0'), up=5, src=(45,))
bs = D(56, 66); tube(bs, 26, 2, 3, 46, 'wood'); bs.f(30, 5, 21, 36, lambda u, v: (['stone:8', 'stone:10', 'stone:11', 'stone:12'], .95 - u * .5 - (.25 if int(v * 36) % 12 == 11 else 0)) if u < v else None, dither=False).f(10, 14, 15, 27, lambda u, v: (['stone:8', 'stone:10', 'stone:12'], .3 + u * .6) if 1 - u < v else None, dither=False).r(29, 2, 8, 4, 'red:5'); bs.on(hull(54, 24), 1, 41); prop('boat-sail', bs.line('wood:0'), up=5, src=(45,))
rf = D(50, 46); [tube(rf, x, 1, 7, 43, 'wood') for x in range(1, 49, 7)]; [rf.r(0, y, 50, 4, 'wood:7').r(0, y, 50, 1, 'clay:9').r(0, y + 3, 50, 1, 'wood:2') for y in (6, 35)]; [rf.r(x + 2, y - 1, 2, 6, 'sand:7') for y in (6, 35) for x in range(1, 49, 14)]; prop('raft', rf.line('wood:0'), src=(45, 49))
nst = D(22, 16).ball(11, 10, 10, 5, ['wood:2', 'wood:4', 'gold:4', 'gold:6']); [nst.ball(x, 7, 3, 3.6, ['stone:8', 'stone:10', 'stone:12']) for x in (7, 14)]; nst.r(2, 10, 18, 1, 'gold:7').r(4, 13, 14, 1, 'wood:3'); prop('nest', nst.line('wood:0'), src=(45,))
pc = D(22, 18); panel(pc, 0, 2, 22, 15, 'sand'); pc.r(0, 2, 22, 5, 'clay:11').r(0, 7, 22, 1, 'clay:7').r(9, 2, 3, 15, 'red:4').r(9, 2, 1, 15, 'red:6').map(6, 0, "rr...rr. r.rrr.r. .rrRrr..", r='red:5', R='red:3'); prop('parcel', pc.line('wood:0'), src=(50,))
prop('float', [D(12, 12).ball(6, 6, 5, 5, ['red:3', 'red:5', 'red:7']).r(1, 6, 10, 2, 'stone:12').p('ink:1', (6, 0)).line('ink:1'), D(12, 14).ball(6, 6, 5, 5, ['red:3', 'red:5', 'red:7']).r(1, 6, 10, 2, 'stone:12').line('ink:1')], src=(45,))
prop('shell', D(19, 16).f(0, 0, 19, 15, lambda u, v: (['rose:3', 'rose:5', 'rose:7', 'rose:9'], .85 - v * .35 - (.35 if int(u * 19) % 4 == 3 else 0)) if (u - .5) ** 2 * 1.05 + max(0, .62 - v) ** 2 * .7 < .26 and abs(u - .5) < .62 - max(0, v - .62) * 1.1 else None, dither=False).line('rose:0'), src=(45,))
btl = D(26, 14).ball(17, 7, 7.6, 5.4, ['mead:3', 'mead:5', 'sea:7', 'sea:10']).r(4, 5, 9, 5, 'mead:5').r(4, 5, 9, 1, 'sea:9').r(1, 5, 4, 5, 'clay:7').r(1, 5, 4, 1, 'clay:9').r(13, 6, 8, 4, 'stone:11'); prop('bottle', btl.line('mead:0'), src=(45,))
def chime(f):
    d = D(20, 26); d.r(0, 0, 20, 3, 'wood:6').r(0, 0, 20, 1, 'wood:8')
    for i, x in enumerate((3, 9, 15)): s = (1 if i % 2 else -1) * f; d.r(x + 1, 3, 1, 3, 'ink:2').r(x + s, 6, 3, 14 - i * 2 + (4 if i == 1 else 0), 'gold:6').r(x + s, 6, 1, 14 - i * 2 + (4 if i == 1 else 0), 'gold:9')
    return d.line('wood:0')
prop('chime', [chime(0), chime(1)], src=(42,))

# ---------- houses (50): his gabled cottage and his long one, with the roof in other colours
GABLE = [(68, 82), (74, 82), (107, 99), (107, 157), (102, 157), (102, 175), (83, 176), (83, 181), (62, 181), (62, 176), (41, 175), (41, 157), (32, 157), (32, 100)]
LONG_ = [(125, 97), (186, 97), (186, 86), (196, 86), (196, 97), (204, 97), (204, 142), (201, 142), (201, 162), (128, 162), (128, 142), (125, 142)]
cot = cut(50, 30, 80, 110, 184, GABLE, skip=('mead', 'turf', 'leaf', 'moss')).rim('ink:1'); long_ = cut(50, 123, 84, 208, 165, LONG_, skip=('mead', 'turf', 'leaf', 'moss')).rim('ink:1')
def roofed(d, to, y1):
    """The blue slates in another colour, dot for dot by how light they are."""
    k = d.k.copy(); T = [q(t) for t in to]; blue = np.isin(k, [i for i in range(NC) if WHERE[i][0] in ('blue', 'sea', 'frost')]) | ((k >= NC)); blue[y1:] = 0; L = LX[np.maximum(k, 0)][..., 0]; v = np.sort(L[blue]); f = np.searchsorted(v, L) / len(v); k[blue] = np.array(T)[np.clip((f ** 1.1 * len(T)).astype(int), 0, len(T) - 1)][blue]; return dd(k)
ROOF = dict(red=['red:1', 'red:2', 'red:3', 'red:4', 'red:5', 'clay:7'], straw=['gold:2', 'sand:2', 'gold:5', 'sand:4', 'gold:7', 'sand:7'], teal=['sea:0', 'tile:3', 'tile:4', 'tile:5', 'tile:7', 'sea:7'], rose=['rose:0', 'rose:1', 'rose:2', 'rose:3', 'rose:4', 'rose:6'], sand=['clay:4', 'clay:6', 'clay:7', 'clay:8', 'clay:10', 'clay:11'])
def night_windows(d): return d
prop('house-blue', cot, src=(50,)); [prop(f'house-{n}', roofed(cot, ROOF[n], 80), src=(50,)) for n in ('red', 'straw', 'teal', 'rose')]
bake = roofed(cot, ROOF['straw'], 80); aw = D(26, 10); [aw.r(x, 0, 4, 8 if x % 8 else 9, 'red:5' if (x // 4) % 2 else 'stone:12') for x in range(0, 26, 4)]; aw.r(0, 0, 26, 1, 'red:3').line('wood:0'); sgn = D(20, 16).r(0, 0, 20, 14, 'sand:7').r(0, 0, 20, 1, 'sand:10').ball(10, 7, 7, 4.4, ['clay:5', 'clay:7', 'gold:7', 'clay:11']).p('clay:5', (7, 6), (8, 5), (11, 6), (12, 5)).line('wood:0'); bk_ = D(bake.w + 12, bake.h).on(bake, 6, 0).on(aw, 7, 70).on(sgn, bake.w - 9, 62); prop('bakery', bk_, src=(50,))
inn = roofed(long_, ROOF['rose'], 58); ih = D(110, 104)
def inn_():
    """Two floors under the long roof: his (50) with a storey put in."""
    d = D(96, 114); W_ = 90; roof_ = dd(inn.k[:57]); up = np.array([[roof_.k[y, min(roof_.w - 1, int(x * roof_.w / 94))] for x in range(94)] for y in range(57)]); body = dd(long_.k[58:].copy())
    for y, h_ in ((57, 26), (83, 28)):
        d.r(4, y, 86, h_, 'sand:7').f(4, y, 86, h_, lambda u, v: (['sand:4', 'sand:6', 'sand:7', 'sand:8'], .78 - u * .22 - (.45 if v < .16 else 0)), dither=True); [d.r(x, y, 3, h_, 'wood:4').r(x, y, 1, h_, 'wood:6') for x in (4, 87)]; d.r(4, y + h_ - 3, 86, 3, 'wood:4').r(4, y + h_ - 3, 86, 1, 'wood:6')
    for y, xs in ((63, (12, 34, 50, 72)), (90, (12, 72))):
        for x in xs: d.r(x, y, 13, 13, 'wood:3').r(x + 1, y + 1, 11, 11, 'gold:8').r(x + 1, y + 1, 11, 4, 'gold:10').r(x + 6, y + 1, 1, 11, 'wood:3').r(x + 1, y + 6, 11, 1, 'wood:3').r(x - 1, y + 13, 15, 2, 'wood:6')
    plank(d, 38, 86, 20, 26, n=4); d.r(36, 84, 2, 28, 'wood:2').r(58, 84, 2, 28, 'wood:2').r(36, 83, 24, 2, 'wood:7').r(53, 98, 2, 3, 'gold:8').r(33, 111, 30, 3, 'tile:9').r(4, 108, 32, 4, 'tile:6').r(60, 108, 30, 4, 'tile:6'); d.on(up, 0, 0); return d.line('ink:1')
prop('inn', inn_(), src=(50,))
stl = D(90, 100); hs_ = roofed(long_, ROOF['teal'], 58); [tube(stl, x, 70, 5, 28, 'bark') for x in (6, 24, 58, 76)]; stl.r(2, 74, 84, 4, 'wood:5').r(2, 74, 84, 1, 'wood:7').r(2, 77, 84, 1, 'wood:2').on(hs_, 3, 0); plank(stl, 38, 60, 14, 17, n=3); stl.r(37, 58, 16, 2, 'wood:7').r(48, 68, 2, 2, 'gold:8'); prop('house-stilt', stl.line('ink:1'), src=(50, 45))
def sandhouse():
    d = D(84, 78); S_ = ['clay:6', 'clay:8', 'clay:10', 'clay:11', 'clay:12']; d.f(2, 22, 80, 54, lambda u, v: (S_, .86 - u * .42 - v * .16), dither=True).f(0, 6, 84, 17, lambda u, v: (S_, 1 - u * .16 - v * .1), dither=False).r(0, 20, 84, 3, 'clay:7').r(4, 9, 76, 9, 'clay:10').f(4, 9, 76, 9, lambda u, v: (['clay:8', 'clay:9', 'clay:10'], .3 + v * .8)); [d.r(x, 3, 10, 6, 'clay:12').r(x + 8, 3, 2, 6, 'clay:9') for x in (0, 18, 37, 56, 74)]
    for x in range(8, 80, 11): d.r(x, 25, 5, 4, 'wood:4').r(x, 25, 5, 1, 'wood:7').r(x + 1, 29, 5, 2, 'clay:7')
    for x in (12, 60): d.r(x, 40, 12, 14, 'clay:6').r(x + 1, 41, 10, 13, 'ink:2').r(x + 5, 41, 2, 13, 'wood:5').r(x - 1, 54, 14, 2, 'clay:12')
    d.f(33, 40, 18, 36, lambda u, v: (['wood:2', 'wood:4', 'wood:5', 'wood:6'], .8 - u * .4 - (.4 if int(u * 18) % 5 == 4 else 0)) if v > .22 or (u - .5) ** 2 + (v - .25) ** 2 * 3.4 < .25 else None, dither=False).r(46, 58, 2, 3, 'gold:8'); aw_ = D(28, 9); [aw_.r(x, 0, 4, 8, 'red:5' if (x // 4) % 2 else 'clay:12') for x in range(0, 28, 4)]; d.on(aw_.line('wood:1'), 27, 33); return d.line('wood:0')
prop('house-sand', sandhouse(), src=(44, 50))
shd = D(60, 76); shd.f(5, 40, 50, 34, lambda u, v: (['tile:3', 'tile:5', 'tile:7', 'tile:9'], .8 - u * .4)); stones(shd, 5, 40, 50, 34, tall=7, long=12); plank(shd, 21, 46, 18, 28, n=4); shd.r(19, 44, 22, 3, 'wood:7').r(34, 60, 2, 3, 'gold:7'); rf_ = dd(long_.k[11:57, 0:58].copy()); shd.on(rf_, 1, 0); prop('shed', shd.line('ink:1'), src=(50,))
# ---------- the gate house and the great door (48)
GATE = [(142, 145), (142, 20), (144, 16), (160, 14), (161, 1), (164, 1), (182, 11), (165, 14), (182, 20), (184, 34), (252, 34), (250, 24), (254, 16), (267, 14), (268, 1), (271, 1), (289, 11), (272, 14), (288, 17), (291, 26), (290, 145), (250, 145), (250, 136), (186, 136), (178, 145)]
gh = cut(48, 138, 0, 294, 147, GATE, skip=('mead', 'turf', 'leaf', 'moss', 'sand')).rim('ink:1'); prop('gatehouse', gh, src=(48,)); 
# the great tent of the desert's party
def cone(d, cx, top, foot, w0, w1, cols, seam=9):
    """Cloth in stripes from a point to the ground."""
    for y in range(top, foot):
        v = (y - top) / (foot - top); half = w0 + (w1 - w0) * v ** 1.25
        for x in range(int(cx - half), int(cx + half) + 1):
            u = (x + .5 - cx) / half
            if abs(u) > 1 or not 0 <= x < d.w: continue
            s = int((np.arcsin(np.clip(u, -1, 1)) / np.pi + .5) * seam); T = C5[cols[s % len(cols)]]; d.k[y, x] = q(T[int(np.clip(round(3.6 - (u + .4) * 1.7 - (v < .06)), 0, 4))])
def flag(d, x, y, c): d.r(x, y, 2, 12, 'wood:5').r(x, y - 1, 2, 1, 'gold:8'); [d.r(x + 2 + i, y + 1 + i // 4, 1, 7 - i // 2, C5[c][3 if i % 4 < 2 else 2]) for i in range(11)]
def bigtent():
    d = D(144, 142); flag(d, 71, 2, 'red'); flag(d, 15, 52, 'red'); flag(d, 123, 52, 'red')
    for cx in (20, 122): cone(d, cx, 64, 90, 1, 21, ('red', 'white'), 8)
    for x0 in (2, 104):
        for x in range(x0, x0 + 38): u = (x - x0) / 38; T = C5['red' if (x // 6) % 2 else 'white']; d.r(x, 90, 1, 49, T[int(np.clip(round(3.5 - u * 2), 0, 4))])
    cone(d, 72, 13, 74, 2, 52, ('red', 'white'), 12)
    for x in range(22, 123): u = (x - 22) / 100; T = C5['red' if (x // 8) % 2 else 'white']; d.r(x, 74, 1, 66, T[int(np.clip(round(3.7 - u * 2.1), 0, 4))])
    for x0, x1, y in ((20, 124, 74), (0, 42, 90), (102, 144, 90)):
        for x in range(x0, x1): h_ = 5 + int(2.6 * abs(np.sin((x - x0) * np.pi / 13))); d.r(x, y, 1, h_, 'gold:7' if (x - x0) // 13 % 2 else 'stone:12').r(x, y, 1, 2, 'gold:9').r(x, y + h_ - 1, 1, 1, 'gold:4')
    d.f(52, 92, 40, 48, lambda u, v: (['plum:1', 'plum:2', 'red:2'], v * .5) if abs(u - .5) < .1 + .4 * min(1, v * 1.7) ** .8 else None, dither=True)
    for s in (0, 1): d.f(46 if not s else 80, 90, 18, 50, lambda u, v: (['gold:4', 'gold:6', 'gold:7', 'gold:9'], .9 - u * .5) if (abs((u if not s else 1 - u) - (.86 - v * .75)) < .16 + v * .05) else None, dither=False)
    d.ball(72, 92, 4, 4, GOLD); return d.line('wood:0')
prop('palace', bigtent(), up=2, src=(50, 44))
def tent(c):
    d = D(68, 58); flag(d, 33, 1, c); cone(d, 33, 12, 56, 1, 31, (c, 'white', c), 7); d.f(21, 22, 25, 34, lambda u, v: (['ink:1', 'plum:1', 'plum:2'], v * .7) if abs(u - .5) < .03 + v * .47 else None, dither=True)
    for i in range(34): d.r(int(33 - i * .37) - 2, 22 + i, 2, 1, C5[c][4]).r(int(33 + i * .37) + 1, 22 + i, 2, 1, C5[c][1])
    return d.line('wood:0')
def wheel_(d, cx, cy, r):
    for y in range(int(cy - r), int(cy + r) + 1):
        for x in range(int(cx - r), int(cx + r) + 1):
            e = np.hypot(x + .5 - cx, y + .5 - cy); a = np.arctan2(y + .5 - cy, x + .5 - cx)
            if e <= r and 0 <= y < d.h and 0 <= x < d.w:
                rim = e > r - 2.6; hub = e < 2.4; arm = abs(((a / (np.pi / 4)) % 1) - .5) > .5 - 1.0 / max(1, e * .78)
                if rim or hub or arm: d.k[y, x] = q('ink:1' if e > r - .9 else ('wood:7' if (x + y) < cx + cy - 2 else 'wood:5') if not hub else 'gold:7')
def wagon(c, kind=None):
    """A house on wheels: a rounded roof with a scalloped edge, a door in the middle and a window each side, or a counter."""
    d = D(96, 92); T = C5[c]
    for y in range(6, 34):
        v = (y - 6) / 28; half = 46 * min(1, np.sqrt(1 - (1 - v) ** 2.4) * 1.02 + .02) if v < 1 else 46
        for x in range(int(48 - half), int(48 + half)): u = (x - 48) / 46; t = 3.9 - v * 1.9 - max(0, u) * 1.2 - (.8 if int((u + 1) * 5) != int((u + 1) * 5 + .12) else 0); d.k[y, x] = q(T[int(np.clip(round(t), 0, 4))])
    d.r(68, 0, 8, 12, 'slate:5').r(68, 0, 2, 12, 'slate:8').r(66, 0, 12, 3, 'slate:7')
    d.f(9, 36, 78, 32, lambda u, v: (['sand:4', 'sand:6', 'sand:8', 'sand:9'], .85 - u * .4 - (.5 if v < .14 else 0)), dither=True); [d.r(x, 36, 3, 32, 'wood:5').r(x, 36, 1, 32, 'wood:7') for x in (9, 84)]
    for i, x in enumerate(range(2, 94, 8)): c_ = T[3] if i % 2 else 'stone:12'; d.r(x, 33, 8, 5, c_).r(x + 1, 38, 6, 2, c_).r(x + 2, 40, 4, 1, c_).r(x, 33, 8, 1, T[1])
    if kind:
        d.r(14, 43, 68, 15, 'ink:2').r(14, 43, 68, 1, 'wood:3').r(11, 57, 74, 4, 'wood:6').r(11, 57, 74, 1, 'clay:9').r(11, 60, 74, 1, 'wood:2')
        g = np.random.default_rng(len(kind))
        for x in range(18, 78, 9):
            if kind == 'shop': d.ball(x + 2, 53, 3, 3.6, [('red:3', 'red:5', 'red:7'), ('blue:3', 'blue:5', 'blue:7'), ('mead:3', 'mead:5', 'turf:10')][(x // 9) % 3]).r(x + 1, 48, 2, 2, 'clay:9')
            elif kind == 'bakes': d.ball(x + 3, 54, 4, 2.6, ['clay:5', 'clay:7', 'gold:7', 'clay:11'])
            else: d.map(x, 47, "..g.. .ghg. ghwhg .ghg. ..g..", g=('plum:4', 'sea:5', 'rose:4')[(x // 9) % 3], h=('plum:6', 'sea:7', 'rose:6')[(x // 9) % 3], w='stone:12').r(x + 2, 44, 1, 3, 'gold:6')
    else:
        d.r(39, 42, 18, 26, 'wood:2'); panel(d, 40, 43, 16, 25, c); d.r(43, 46, 10, 7, 'gold:8').r(43, 46, 10, 2, 'gold:10').r(48, 46, 1, 7, 'wood:3').r(52, 57, 2, 2, 'gold:9')
        for x in (16, 64): d.r(x, 44, 16, 14, 'wood:3').r(x + 1, 45, 14, 12, 'gold:8').r(x + 1, 45, 14, 4, 'gold:10').r(x + 7, 45, 2, 12, 'wood:3').r(x + 1, 50, 14, 1, 'wood:3').r(x - 1, 58, 18, 2, 'wood:7')
    d.r(6, 68, 84, 5, 'wood:5').r(6, 68, 84, 1, 'wood:8').r(6, 72, 84, 1, 'wood:2').r(0, 71, 9, 2, 'wood:6').r(36, 73, 24, 3, 'wood:4').r(36, 78, 24, 3, 'wood:6').r(36, 78, 24, 1, 'wood:8')
    wheel_(d, 21, 79, 12); wheel_(d, 75, 79, 12); return d.line('wood:0')
for c in ('red', 'blue', 'green', 'gold', 'plum'): prop(f'wagon-{c}', wagon(c), src=(50,)); prop(f'tent-{c}', tent(c), src=(50,))
for n, c in (('shop', 'red'), ('bakes', 'gold'), ('charms', 'plum')): prop(f'wagon-{n}', wagon(c, n), src=(50,))
st_ = cut(50, 252, 88, 296, 134, [(254, 90), (293, 90), (295, 112), (293, 114), (293, 133), (254, 133), (254, 114), (252, 112)], skip=('mead', 'turf', 'leaf', 'moss')); st_ = dd(np.where(np.isin(np.arange(st_.h)[:, None], range(0, 25)) & np.isin(st_.k, [i for i in range(NC) if WHERE[i][0] in ('mead', 'turf', 'leaf', 'moss')]), -1, st_.k)).rim('wood:0'); prop('stall', st_, src=(50,))
prop('stall-blue', dd(np.where((np.arange(st_.h)[:, None] < 25) & np.isin(st_.k, [i for i in range(NC) if WHERE[i][0] in ('red', 'clay', 'rose')]), np.vectorize(lambda c: q(['blue:3', 'blue:4', 'blue:5', 'blue:6'][min(3, max(0, int((LX[max(0, c)][0] - 30) / 9)))]))(st_.k), st_.k)), src=(50,))
crt = D(58, 54); plank(crt, 3, 20, 50, 15, n=3, up=False); crt.r(3, 20, 50, 1, 'clay:8').r(0, 24, 4, 3, 'wood:6'); [crt.r(x, 18, 3, 18, 'wood:6').r(x, 18, 1, 18, 'wood:8') for x in (3, 27, 50)]
for x, y, w, h_, c in ((6, 8, 14, 12, 'red'), (21, 5, 12, 15, 'blue'), (34, 9, 14, 11, 'plum'), (12, 2, 12, 7, 'gold')): panel(crt, x, y, w, h_, c); crt.r(x + w // 2, y, 2, h_, 'gold:7')
wheel_(crt, 14, 42, 10); wheel_(crt, 42, 42, 10); prop('cart', crt.line('wood:0'), src=(50,))
def millwheel(f):
    d = D(58, 58); cx = cy = 28.5
    for y in range(58):
        for x in range(58):
            e = np.hypot(x - cx, y - cy); a = np.arctan2(y - cy, x - cx) + f * np.pi / 32
            if e > 28: continue
            z = (a / (np.pi / 4)) % 1; paddle = e > 24 and abs(((a / (np.pi / 8)) % 1) - .5) < .22
            if 19 < e < 24 or paddle or e < 4 or (abs(z - .5) * e * .785 < 1.6): t = 3 - ((x + y) - 57) / 30 - (1 if 22.8 < e < 24 or 19 < e < 20 else 0); d.k[y, x] = q(['wood:1', 'wood:3', 'wood:5', 'wood:6', 'wood:8'][int(np.clip(round(t), 0, 4))])
    return d.ball(cx + .5, cy + .5, 3, 3, IRON).line('wood:0')
prop('wheel', [millwheel(n) for n in range(4)], src=(49, 50))

# ---------- big pieces of their own
FJET = [[(0, 0), (-1, 1), (1, 2)], [(0, 1), (1, 0), (-1, 3)], [(0, 0), (1, 1), (-1, 2)], [(0, 1), (-1, 0), (1, 3)]]
fbase = cut(50, 173, 264, 260, 345, lambda u, v: abs(u) ** 2.05 + abs((v + .02) * 1.0) ** 2.1 < 1.0).rim('ink:1')
def fountain(n):
    d = fbase.copy(); g = np.random.default_rng(n + 5); W_ = np.isin(d.k, [i for i in range(NC) if WHERE[i][0] in ('sea', 'blue', 'frost')]); W_ |= d.k >= NC
    ys, xs = np.nonzero(nd.binary_erosion(W_, np.ones((3, 3))))
    for _ in range(26): i = g.integers(len(ys)); d.k[ys[i], xs[i]:xs[i] + int(g.integers(1, 3))] = q('stone:12' if _ % 2 else 'frost:1')
    out = D(d.w, d.h + 8).on(d, 0, 8); m = 43
    for j in range(20): out.r(m, 2 + j, 1, 1, 'frost:1' if (j + n) % 4 else 'stone:12').r(m - 1 + 2 * ((j + n) % 2), 4 + j, 1, 1, 'blue:7')
    for s in (-1, 1): # over the lip of each bowl and down
        for t in range(16): x = m + s * (9 + t * .45); y = 24 + t * 1.5 + (t * .12) ** 2; (t + n) % 4 != 3 and out.r(int(x), int(y), 1, 2, 'frost:1' if (t + n) % 4 == 0 else 'blue:7')
    return out
prop('fountain', [fountain(n) for n in range(4)], src=(50,), acts=dict(run=[0, 4, 7]))
def cliffhole(T, line, seed, fall=False):
    """A hump of rock with a way in: his cliffs (44, 49) with the opening he gave them."""
    d = D(82, 72); g = np.random.default_rng(seed); B = [boulders[i] for i in (0, 2, 3, 5, 6, 7)]; kind = T
    spots = [(41, 13), (24, 17), (58, 17), (12, 29), (70, 29), (41, 24), (26, 30), (56, 30), (8, 44), (74, 44), (20, 44), (62, 44), (8, 58), (74, 58), (19, 58), (63, 58)]
    for n, (x, y) in enumerate(spots): b = stone_of(B[n % 6], kind); d.on(b, x - b.w // 2, y - b.h // 2)
    void = lambda u, v: v > .42 or (u * 2 - 1) ** 2 + ((.42 - v) / .42) ** 2 < 1
    d.f(23, 24, 36, 48, lambda u, v: ([line], 0) if void(u, v) else None, dither=False)
    if not fall: d.f(25, 26, 32, 46, lambda u, v: (['ink:0', 'ink:0', 'ink:1', 'wood:1' if kind == 'red' else 'slate:1'], max(0, v - .55) * 1.6 + abs(u - .5) * .3) if void(u, v) else None)
    else:
        d.f(25, 0, 32, 70, lambda u, v: (['sea:5', 'sea:7', 'sea:8', 'sea:10', 'sea:12'], .5 + .32 * np.sin(u * 31) + .22 * np.sin(u * 13 + v * 9) - (.25 if abs(u - .5) > .44 else 0)), dither=True); d.f(18, 62, 46, 9, lambda u, v: (['sea:8', 'sea:11', 'stone:12'], .55 + .4 * np.sin(u * 40 + v * 5)) if (u - .5) ** 2 + (v - .6) ** 2 * .6 < .24 else None)
    return d.line('ink:1' if kind != 'red' else 'wood:0')
prop('cave', cliffhole('brown', 'ink:1', 1), src=(44, 49)); prop('cave-sand', cliffhole('red', 'wood:0', 2), src=(44,)); prop('waterfall', cliffhole('brown', 'ink:1', 3, True), src=(49, 44))
def steps(T=('tile:2', 'tile:5', 'tile:7', 'tile:9', 'tile:12'), w=76, n=5):
    d = D(w, n * 10); 
    for i in range(n): y = i * 10; d.r(0, y, w, 6, T[3]).r(0, y, w, 1, T[4]).r(0, y + 6, w, 4, T[1]).r(0, y + 9, w, 1, T[0]).f(0, y + 1, w, 5, lambda u, v: ([T[2], T[3], T[4]], .62 - u * .3)); [d.r(x, y + 1, 1, 5, T[1]) for x in range(11 + (i % 2) * 9, w, 19)]
    for x in (0, w - 6): d.r(x, 0, 6, n * 10, T[2]).r(x, 0, 6, 1, T[4]).r(x, 0, 1, n * 10, T[3]).r(x + 5, 0, 1, n * 10, T[0])
    return d.line(T[0])
prop('steps', steps(), src=(46, 48))
br_ = D(80, 52); br_.on(blob(80, 22, ['clay:7', 'clay:9', 'clay:10', 'clay:11', 'clay:12'], line='clay:7').k, 0, 29); br2 = D(56, 42); br2.f(0, 0, 56, 42, lambda u, v: (['clay:5', 'clay:7', 'clay:9', 'clay:10', 'clay:12'], .9 - u * .4 - v * .2 - (.3 if int(v * 42) % 7 == 6 else 0)) if abs(u - .5) < .34 + v * .16 else None, dither=True).r(8, 0, 40, 4, 'clay:12').r(8, 4, 40, 1, 'clay:6'); br2.r(19, 14, 18, 26, 'wood:2').r(20, 15, 16, 25, 'ink:0'); [br2.r(x, 15, 2, 25, 'wood:6') for x in (22, 32)]; [br2.r(22, y, 12, 2, 'wood:7') for y in (18, 24, 30, 36)]; bb = D(82, 54).on(br2.line('wood:1'), 12, 1).on(blob(30, 14, ['clay:8', 'clay:10', 'clay:11', 'clay:12'], line='clay:7'), 0, 38).on(blob(34, 16, ['clay:8', 'clay:10', 'clay:11', 'clay:12'], seed=3, line='clay:7'), 47, 36); prop('buried-roof', bb, src=(44,))
def wreck():
    d = D(146, 126); tube(d, 52, 4, 7, 74, 'wood'); d.r(30, 12, 52, 3, 'wood:5').r(30, 12, 52, 1, 'wood:7')
    d.f(60, 15, 34, 46, lambda u, v: (['stone:7', 'stone:9', 'stone:11', 'stone:12'], .9 - u * .5 - .16 * np.sin(v * 9)) if u < .95 - v * .5 + .1 * np.sin(v * 26) and v < .9 + .1 * np.sin(u * 30) and (u - .4) ** 2 + (v - .55) ** 2 > .008 else None, dither=True)
    for i in range(146):
        u = i / 145 * 2 - 1; top = 78 - abs(u) ** 2.6 * 40 + (3 if i % 13 < 6 else 0) * (abs(u) < .6); bot = 121 - abs(u) ** 3.4 * 46
        for j in range(int(top), int(bot)): v = j - top; r = int(v) % 8; lit = 3.1 - (v / 52) * 1.9 - max(0, u) * .9 + (.6 if r == 0 else 0) - (1.3 if r == 7 else 0) - (.8 if (i + int(v) // 8 * 17) % 34 == 0 else 0); d.k[j, i] = q(['wood:0', 'wood:3', 'wood:4', 'wood:5', 'wood:7'][int(np.clip(round(lit), 0, 4))])
        for j in range(2): d.k[int(top) + j, i] = q('wood:8' if j == 0 else 'wood:6')
    d.f(64, 72, 44, 40, lambda u, v: (['ink:0', 'ink:1', 'wood:1'], v * .6) if (u - .5) ** 2 + (v - .35) ** 2 * .9 < .16 + .05 * np.sin(u * 40) * (v < .7) else None)
    for x in (24, 40, 118): d.ball(x, 90, 6, 6, ['wood:2', 'wood:5', 'wood:7']).ball(x, 90, 4, 4, ['gold:6', 'gold:8', 'gold:10']).r(x - 4, 90, 8, 1, 'wood:3').r(x, 86, 1, 8, 'wood:3')
    d.line('wood:0'); s_ = blob(148, 16, ['clay:8', 'clay:10', 'clay:11', 'clay:12'], line='clay:8'); return D(150, 132).on(d, 1, 0).on(s_, 0, 114)
prop('wreck', wreck(), up=2, src=(45,))
fl = D(100, 30)
for x in range(100): y = 2 + int(15 * (1 - ((x - 50) / 50) ** 2)); fl.r(x, y, 1, 1, 'wood:3')
for i, x in enumerate(range(5, 96, 11)):
    y = 3 + int(15 * (1 - ((x + 3 - 50) / 50) ** 2)); c = C5[('red', 'gold', 'white', 'blue', 'green')[i % 5]]
    for j in range(9): fl.r(x + j // 2, y + j, 8 - j if j < 8 else 1, 1, c[3 if j < 4 else 2]).r(x + j // 2, y + j, 1, 1, c[4])
prop('flags', fl.line('ink:1'), up=26, src=(50,))
ws = D(78, 40); tube(ws, 0, 0, 4, 38, 'wood'); tube(ws, 73, 0, 4, 38, 'wood'); ws.r(3, 4, 71, 1, 'sand:8')
for x, w, h_, c in ((7, 16, 22, 'white'), (26, 13, 15, 'blue'), (42, 14, 20, 'rose'), (59, 12, 17, 'red')): k = C5[c]; ws.f(x, 5, w, h_, lambda u, v: ([k[1], k[2], k[3], k[4]], .85 - u * .4 + .2 * np.sin(u * 14)), dither=False).r(x + 1, 3, 2, 3, 'wood:8').r(x + w - 3, 3, 2, 3, 'wood:8')
prop('washing', ws.line('wood:0'), src=(50,))
def bonfire(state, f=0):
    d = D(66, 72)
    for x, y in ((8, 58), (58, 58), (14, 52), (52, 52), (24, 49), (42, 49)): d.ball(x, y, 7, 5.4, ['ink:2', 'stone:2', 'stone:4', 'stone:6', 'putty:6'], line='ink:1')
    for s in (-1, 1):
        for i in range(24): x = 33 + s * (i - 12); y = 40 + i * .82; d.r(int(x) - 2, int(y), 5, 4, 'wood:4').r(int(x) - 2, int(y), 5, 1, 'wood:7').r(int(x) - 2, int(y) + 3, 5, 1, 'wood:1')
    tube(d, 30, 36, 6, 24, 'bark')
    if state:
        top = 18 if state == 1 else 46; T = ['red:4', 'red:6', 'clay:7', 'gold:7', 'gold:9', 'gold:12']; g = np.random.default_rng(f * 7 + state)
        tongues = [(33, top, 13, 0), (24, top * .66, 8, 1), (43, top * .7, 8, 2)] if state == 2 else [(33, top, 8, 0), (27, top * .6, 5, 1)]
        for k_, (cx, h_, w_, n) in enumerate(tongues):
            sway = np.sin(f * 1.05 + n * 2.1) * 3.2; h_ *= 1 + .1 * np.sin(f * 2.1 + n)
            for j in range(int(h_)):
                v = j / h_; half = w_ * (1 - v) ** .75 * (.82 + .18 * np.sin(v * 9 + f * 1.05 + n)); x0 = cx + sway * v ** 1.4 * 1.6
                for i in range(int(np.floor(x0 - half)), int(np.ceil(x0 + half)) + 1):
                    u = abs(i + .5 - x0) / max(1, half)
                    if u > 1: continue
                    z = (1 - u) * 1.05 + (1 - v) * .62 - .22; y = 60 - j; 0 <= y < 72 and 0 <= i < 66 and d.k.__setitem__((y, i), max(d.k[y, i] if d.k[y, i] in [q(t) for t in T] else -1, q(T[int(np.clip(z * 4.2, 0, 5))])) if False else q(T[int(np.clip(z * 4.2, 0, 5))]))
        for _ in range(5 if state == 2 else 2): d.r(int(33 + (g.random() - .5) * 30), int(58 - top - g.random() * 10), 1, 1, 'gold:9')
    for x, y in ((18, 63), (32, 66), (47, 63)): d.ball(x, y, 8, 5.4, ['ink:2', 'stone:3', 'stone:5', 'stone:7', 'putty:7'] if not state else ['ink:2', 'stone:3', 'putty:4', 'putty:6', 'gold:7'], line='ink:1')
    return d.line('ink:0') if not state else d
prop('bonfire', [bonfire(0)] + [bonfire(1, n) for n in range(3)] + [bonfire(2, n) for n in range(6)], up=5, src=(41, 47), acts=dict(dead=[0, 1], catching=[1, 3, 8], lit=[4, 6, 8]))
prop('bird', [D(18, 12).ball(9, 7, 7, 4, ['stone:7', 'stone:10', 'stone:12']).r(15, 6, 3, 1, 'gold:7').p('ink:0', (13, 6)).f(3, 0, 8, 7, lambda u, v: (['stone:8', 'stone:12'], u) if u > .8 - v else None).line('ink:1'), D(18, 12).ball(9, 5, 7, 3.6, ['stone:7', 'stone:10', 'stone:12']).r(15, 4, 3, 1, 'gold:7').p('ink:0', (13, 4)).f(4, 6, 8, 6, lambda u, v: (['stone:6', 'stone:9'], u) if u > v else None).line('ink:1')], src=(45,))
def leafy(shape, w, h, seed, kind='green'): return crop(crown(w, h, kind, 3.6, seed, shape))
def plinth(): d = D(42, 20); d.r(0, 0, 42, 5, 'tile:10').r(0, 0, 42, 1, 'tile:13').r(2, 5, 38, 10, 'tile:7').r(2, 5, 2, 10, 'tile:9').r(34, 5, 6, 10, 'tile:5').r(8, 7, 24, 6, 'tile:6').r(0, 15, 42, 5, 'tile:8').r(0, 15, 42, 1, 'tile:12').r(18, 8, 6, 4, 'gold:7'); return d.line('tile:1')
def onplinth(k): b = dd(k); d = D(44, b.h + 19); d.on(plinth(), 0, b.h - 3); d.on(b, (44 - b.w) // 2, 0); return d
def balls(u, v): x, y = u * 14, v * 36; return x * x + (y - 20) ** 2 < 180 or x * x + (y + 5) ** 2 < 100 or x * x + (y + 24) ** 2 < 56
prop('topiary', onplinth(leafy(balls, 32, 74, 3)), src=(48, 50)); prop('topiary-balls', onplinth(leafy(balls, 32, 74, 4)), src=(48, 50))
def kn(u, v): x, y = u * 18, v * 36; return x * x + ((y + 23) * 1.0) ** 2 < 74 or (abs(x) < 3 and -36 < y < -28) or (x / 11) ** 2 + ((y + 2) / 14) ** 2 < 1 or (abs(abs(x) - 11) < 5 and -13 < y < 8) or (abs(abs(x) - 5.5) < 5.4 and 6 < y < 36)
tk = dd(leafy(kn, 38, 74, 5)); tk.r(tk.w // 2 - 6, 15, 12, 2, 'moss:0').r(tk.w // 2 + 13, 18, 2, 50, 'mead:3'); prop('topiary-knight', onplinth(tk.k), src=(47, 48))
def rosearch():
    out_ = lambda u, v: (abs(u) < .95 and v > -.36) or (u / .95) ** 2 + ((v + .36) / .62) ** 2 < 1
    in_ = lambda u, v: (abs(u) < .62 and v > -.36) or (u / .62) ** 2 + ((v + .36) / .38) ** 2 < 1
    k = crown(114, 112, 'green', 4.6, 9, lambda u, v: out_(u, v) and not in_(u, v)); d = dd(k); H, W = k.shape; g = np.random.default_rng(2)
    for y in range(H):
        for x in range(W):
            if in_((x + .5) / W * 2 - 1, (y + .5) / H * 2 - 1) and not (d.k[y, x] >= 0 and in_((x + .5) / W * 2.1 - 1.05, (y + .5) / H * 2.04 - 1) is False): d.k[y, x] = -1
    ys, xs = np.nonzero(d.k >= 0)
    for i in g.choice(len(ys), 60, False):
        x, y = xs[i], ys[i]; c = 'red' if i % 3 else 'white'
        if 3 < x < W - 4 and 3 < y < H - 4 and (d.k[y - 2:y + 3, x - 2:x + 3] >= 0).all(): d.ball(x + .5, y + .5, 2.4, 2.4, [C5[c][1], C5[c][3], C5[c][4]])
    return d.crop()
prop('arch', rosearch(), up=2, src=(50,))
def briar(w, h, seed, tall=True):
    g = np.random.default_rng(seed); d = D(w, h)
    for n in range(15 if tall else 8):
        x = g.random() * w; y = h - 1; a = (g.random() - .5) * 1.4; 
        for i in range(int(h * (1.5 if tall else 1.2))):
            c = 'mead:3' if n % 3 else 'wood:4'; 0 <= int(x) < w and 0 <= int(y) < h and (d.r(int(x), int(y), 2, 2, c), d.r(int(x), int(y), 1, 1, 'mead:6' if n % 3 else 'wood:6')); 
            if i % 5 == 2: d.r(int(x) + (2 if i % 2 else -1), int(y), 1, 1, 'gold:9')
            x += np.sin(a); y -= np.cos(a) * .9; a += .11 * (1 if n % 2 else -1)
            if y < 1 or x < 1 or x > w - 2: a += 1.6
    for n in range(9 if tall else 4): x, y = 3 + g.random() * (w - 7), 3 + g.random() * (h - 6); d.ball(x, y, 2.6, 2.6, ['rose:3', 'rose:5', 'rose:8'] if n % 2 else ['mead:4', 'turf:9'])
    return d.line('moss:0')
prop('bramble', briar(28, 32, 3), src=(46, 49)); prop('thorns', briar(24, 16, 8, False), src=(46, 49))
prop('peek', D(13, 7).r(0, 0, 13, 7, 'ink:0').r(3, 2, 2, 3, 'stone:12').r(8, 2, 2, 3, 'stone:12'), src=(50,)); rg = D(17, 30); [rg.r(x, 0, 3, 30, 'wood:6').r(x, 0, 1, 30, 'wood:8') for x in (0, 14)]; [rg.r(3, y, 11, 2, 'wood:7') for y in range(2, 30, 6)]; prop('rungs', rg.line('wood:0'), src=(41,))
tr_ = D(27, 18).ball(13.5, 13, 12, 4, ['slate:5', 'slate:8', 'slate:11']); [tr_.r(x, 4, 4, 8, 'gold:6').r(x, 4, 1, 8, 'gold:9').r(x, 3, 4, 2, 'gold:9') for x in (5, 12, 19)]; prop('tray', tr_.line('ink:1'), src=(47,))
def watcher(f, shut):
    d = D(38, 44); d.ball(19, 18, 17, 16, ['plum:1', 'plum:3', 'plum:4', 'plum:5', 'plum:7'])
    if shut: d.r(8, 18, 22, 3, 'plum:1')
    else: d.ball(19, 18, 11, 8, ['stone:8', 'stone:11', 'stone:12']).ball(19 + (0, 3, 0, -3)[f], 18, 5, 5, ['red:3', 'red:5', 'eye:0']).ball(19 + (0, 3, 0, -3)[f], 18, 2, 4, ['ink:0'])
    [d.r(11 + i * 6, 33, 3, 5 + (i + f) % 3 * 2, 'plum:3') for i in range(3)]; return d.line('ink:0')
prop('watcher', [watcher(n, 0) for n in range(4)] + [watcher(0, 1)], src=(75,), acts=dict(idle=[0, 4, 4], stand=[0, 4, 4], shut=[4, 1], sleep=[4, 1], spot=[0, 1], walk=[0, 4, 6]))
# ---------- what grows in corners (understory.js)
nook = lambda n, d, src=(): prop(n, d, src=src, top='nook/')
fr_ = D(26, 20); g = np.random.default_rng(1)
for a in (-1.25, -.85, -.45, 0, .45, .85, 1.25):
    for i in range(17): x = 13 + np.sin(a) * i * .8; y = 18 - np.cos(a) * i * 1.05 + (i / 13) ** 3 * 5 * abs(a); w = max(0, int(3 - abs(i - 8) / 3.2)); fr_.r(int(x) - w, int(y), w * 2 + 1, 1, 'mead:3' if i % 2 else ('turf:9' if a < .3 else 'mead:6'))
nook('fern', fr_.line('moss:0'), (46, 49)); 
def caps(cols):
    d = D(24, 16)
    for x, y, r in ((7, 6, 5.4), (17, 9, 4.2), (12, 12, 2.6)): d.r(int(x) - 1, int(y), 3, 15 - int(y), 'stone:11').r(int(x) + 1, int(y), 1, 15 - int(y), 'stone:8').ball(x, y, r, r * .62, cols).p('stone:12', (int(x) - 2, int(y) - 1), (int(x) + 1, int(y) - 2))
    return d.line('wood:0')
nook('caps', caps(['red:3', 'red:5', 'red:6']), (46,)); nook('lit', caps(['sea:5', 'frost:0', 'frost:1']), (46,)); nook('stone', mossy(rs[0].copy(), 2, .5), (46, 48)); nook('sprig', PIC['tuft-forest-1'], (49,)); nook('root', D(18, 9).map(0, 0, "kk................ wwkk........kkkk.. owwwkkk..kkwwwwk. bbwwwwkkwwwwwbbk. kkbbwwwwwwbbbkk.. ..kkbbbbbbkkk.... ....kkkkkk.......", k='wood:0', w='wood:6', o='wood:8', b='wood:4'), (46, 49))
lgm = lg.copy(); nook('log', mossy(lgm, 5, .5), (46,)); nook('cactus', PIC['cactus-tall-1'], (44,)); nook('pads', PIC['cactus-low-0'], (44,)); nook('brush', PIC['bush-dry-1'], (44,))
bns = cut(44, 254, 166, 364, 262, lambda u, v: 1); 
def bones():
    """The great ribs and the skull (44), a size that fits a corner."""
    d = D(58, 32); T = ['stone:6', 'stone:8', 'stone:10', 'stone:11', 'stone:12']; d.f(16, 25, 40, 5, lambda u, v: (T, .95 - v * .8), dither=False)
    for n in range(5):
        for i in range(24 - abs(n - 1) * 3): x = 22 + n * 7 + np.sin(i / 24 * 2.7) * 6; d.r(int(x), 25 - i, 3, 1, T[2]).r(int(x), 25 - i, 1, 1, T[4]).r(int(x) + 2, 25 - i, 1, 1, T[0])
    d.ball(9, 20, 8.6, 7, T).f(2, 22, 12, 9, lambda u, v: (T, .8 - u * .4), dither=False).ball(6, 19, 2.4, 2.6, ['ink:1', 'wood:2']).ball(12, 19, 2.2, 2.6, ['ink:1', 'wood:2']).r(8, 23, 2, 2, 'wood:2'); [d.r(x, 28, 1, 3, 'wood:3') for x in (4, 7, 10)]; return d.line('wood:1')
nook('bones', bones(), (44,))
GEM = dict(blue=('blue:2', 'blue:4', 'blue:6', 'frost:0', 'frost:1'), rose=('plum:1', 'rose:3', 'rose:5', 'rose:7', 'rose:9'), green=('sea:0', 'mead:4', 'sea:6', 'sea:8', 'sea:11'))
def shard(d, a, b, w, h, lean, T):
    for j in range(h):
        u = j / h; half = (w / 2) * (u / .3) if u < .3 else w / 2 - (u - .3) * .9; m = a + lean * (1 - u)
        for i in range(int(np.floor(-half)), int(np.ceil(half)) + 1): e = abs(i) > half - .7; 0 <= int(round(m + i)) < d.w and 0 <= b - h + j < d.h and d.k.__setitem__((b - h + j, int(round(m + i))), q(T[0] if e else T[4] if i < -half * .35 else T[3] if i < 0 else T[2] if i < half * .45 else T[1]))
for n, T in GEM.items(): d = D(38, 36); d.ball(19, 33, 17, 3, ['slate:2', 'slate:4', 'slate:6']); [shard(d, *v, T) for v in ((9, 33, 9, 17, -4), (29, 33, 11, 20, 6), (19, 35, 13, 32, -1), (34, 34, 6, 10, 2), (14, 35, 6, 12, -2))]; nook(f'gem-{n}', d.line('ink:1'), (11, 37))
sk = D(26, 34)
for m, h_, w in ((9, 33, 6), (19, 20, 5)):
    for j in range(h_):
        half = max(.6, j / h_ * w + (.9 if j % 7 == 6 else 0))
        for i in range(int(-half), int(half) + 1): sk.k[33 - h_ + j + 1, m + i] = q(['slate:2', 'slate:3', 'slate:5', 'slate:7', 'slate:9'][int(np.clip(round(2.6 - i / half * 1.7), 0, 4))])
nook('spike', sk.line('ink:1'), (41,))
def end(d, x, y): d.ball(x, y, 11, 11, ['slate:2', 'slate:4', 'slate:6', 'slate:8']).ball(x, y, 9, 9, ['wood:3', 'wood:5', 'clay:6', 'clay:7']); [d.r(x + i, y - 8, 1, 16, 'wood:3') for i in (-4, 1, 5)]; d.r(x - 1, y + 4, 3, 3, 'wood:1').r(x - 1, y + 4, 1, 1, 'gold:8')
def casks(spots, w, h): d = D(w, h); d.r(0, h - 5, w, 4, 'wood:4').r(0, h - 5, w, 1, 'wood:7'); [end(d, *s) for s in spots]; return d.line('ink:1')
nook('casks', casks([(12, 33), (36, 33), (60, 33), (24, 13), (48, 13)], 73, 49), (41,)); nook('row', casks([(12, 12), (36, 12), (60, 12)], 73, 28), (41,)); nook('cask', casks([(12, 12)], 25, 28), (41,))
wr = cut(41, 105, 17, 151, 65, lambda u, v: 1); nook('bottles', wr.rim('wood:0'), (41,))
gr = D(28, 38); gr.r(2, 0, 24, 24, 'ink:0').r(0, 0, 28, 3, 'slate:7').r(0, 0, 28, 1, 'slate:10').r(0, 3, 2, 21, 'slate:5').r(26, 3, 2, 21, 'slate:4'); [gr.r(x, 3, 3, 20, 'slate:4').r(x, 3, 1, 20, 'slate:7') for x in (5, 12, 19)]; gr.f(9, 20, 10, 16, lambda u, v: (['sea:3', 'sea:5', 'sea:7', 'sea:10'], .5 + .4 * np.sin(u * 11 + v * 4)), dither=False).ball(14, 35, 11, 2.6, ['sea:4', 'sea:6', 'sea:9']); nook('grate', gr.line('ink:1'), (41, 38))
def mesa():
    d = D(88, 60); top = lambda x, y: abs((x - 44) / 43) ** 4 + abs((y - 19) / 18) ** 4 < 1 + np.sin(x / 7) * .1
    for y in range(60):
        for x in range(88):
            if top(x, y): rim = not top(x, y - 2) or not top(x - 2, y); d.k[y, x] = q('clay:12' if rim else 'clay:11' if not top(x, y + 3) or DITH[y & 3, x & 3] > .35 + y / 70 else 'clay:10'); continue
            n = next((n for n in range(1, 24) if top(x, y - n)), 0)
            if n: o = x + (y // 9 % 2) * 9; d.k[y, x] = q('wood:3' if n == 1 or y % 9 == 8 or o % 18 == 0 else ['clay:8', 'clay:7', 'clay:6', 'clay:5'][min(3, n // 7 + (hash((o // 18, y // 9)) % 3 == 0))])
    return d.line('wood:1')
nook('mesa', mesa(), (44, 49)); ct = D(66, 21); [ct.r(a + i, y + int(2 * np.sin((i + a * 3) / 9)), 1, 1, 'clay:8').r(a + i, y + 1 + int(2 * np.sin((i + a * 3) / 9)), 1, 1, 'clay:12') for a, y, w in ((6, 3, 36), (0, 10, 60), (21, 16, 38)) for i in range(w) if (i // 6 + a) % 7]; nook('cuts', ct, (44,))
def idol(land, awake):
    """Somebody large made of stone, sitting down a very long time ago. Near to, its eyes are open."""
    T = KINDS_[land]; T6 = [T[1], T[2], T[2], T[3], T[4]]; d = D(56, 74)
    d.ball(28, 66, 25, 7, T6, line=T[0], sq=3).ball(28, 45, 18, 18, T6, line=T[0], sq=2.7).ball(9, 48, 8, 15, T6, line=T[0], sq=2.6).ball(46, 48, 8, 15, T6, line=T[0], sq=2.6).ball(13, 61, 10, 6, T6, line=T[0], sq=2.6).ball(42, 61, 10, 6, T6, line=T[0], sq=2.6).ball(28, 20, 17, 15, T6, line=T[0], sq=2.8)
    for x in (14, 31): d.r(x, 13, 11, 3, T[0]).r(x, 12, 11, 1, T[4]).r(x + 1, 19, 9, 2, T[0])
    d.r(25, 20, 6, 6, T[1]).r(25, 20, 2, 5, T[4]).r(25, 25, 6, 1, T[0]).r(21, 30, 14, 2, T[0]).r(22, 32, 12, 1, T[4])
    mark = dict(forest=("..c.. .ccc. c.c.c c.c.c ..c..", 'leaf:9'), desert=("c.c.c .ccc. ccccc .ccc. c.c.c", 'red:5'), seaside=(".ccc. c.c.c c.c.c .c.c. ..c..", 'rose:6'), field=("..c.. .c.c. ..c.. .c.c. ..c..", 'red:5'), wardens=("ccccc c...c c.c.c c...c ccccc", 'frost:0'))[land]
    for j, r in enumerate(mark[0].split()):
        for i, k in enumerate(r):
            if k == 'c': d.r(18 + i * 4, 38 + j * 3, 4, 3, mark[1]).r(18 + i * 4, 40 + j * 3, 4, 1, T[1])
    if awake: e = dict(forest='turf:12', desert='gold:9', seaside='frost:1', field='gold:9', wardens='eye:0')[land]; [d.r(x, 17, 7, 5, e).r(x + 1, 18, 4, 2, 'stone:12') for x in (16, 33)]
    if land == 'forest': mossy(d, 5, .4)
    if land == 'desert': d.on(blob(54, 7, ['clay:9', 'clay:11', 'clay:12'], line='clay:8'), 0, 66); d.r(17, 5, 22, 2, 'gold:7')
    if land == 'seaside': d.on(coral('rose', 3).crop(), 34, 55); [d.ball(x, y, 2.6, 2.6, ['rose:3', 'rose:6', 'rose:9']) for x, y in ((14, 9), (20, 6), (38, 8))]
    if land == 'field': d.r(12, 1, 32, 7, 'wood:3'); [d.r(13 + i, 3 - (i % 5 == 2) * 2, 1, 4 + (i % 5 == 2) * 2, 'gold:8' if i % 3 else 'gold:5') for i in range(30)]
    return d.line(T[0]) if land != 'forest' else d
for land in KINDS_: prop(f'idol-{land}', [idol(land, 0), idol(land, 1)], src=(46,))
if __name__ == '__main__':
    pk = Pack('n-props'); [pk.add(n, fr, ax, ay, 's', acts) for n, fr, ax, ay, acts in P]; pk.write(); json.dump({**{k: list(v) for k, v in SRC.items()}, **{k: list(v) for k, v in F.items()}}, open('/mnt/project-files/game-plan/new-style/places-from.json', 'w')); print(ship(A))
if __name__ == '__main__':
    import sys
    a = sys.argv[1:]; print(sheet({f'{n[5:]}{i or ""}': f for n, fr, *_ in P if not a or any(x in n for x in a) for i, f in enumerate(fr) if i < 2}, '/tmp/map_q.png', up=4, cols=1800))

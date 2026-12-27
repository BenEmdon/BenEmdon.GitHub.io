"""The people he only drew from the side, and a few he didn't draw, facing forward: each built up by hand on portrait.py."""
from portrait import *
GREY = 'stone:1:7'; SILVER = 'stone:2:7'; BROWN = 'wood:0:6'; BLACK = '17131c 241f2b 35323f 4b4a58 656674'; GOLD = 'gold'
def mirror(p): return [(100 - x, y) for x, y in p]
def both(f, pts, *a, **k):
    f(pts, *a, **k); f(mirror(pts), *a, **k)
def crown(o, y=17, w=15, jewel='red', tall=9, lean=0):
    pts = [(50 - w, y - 1), (50 - w - 2, y - tall), (50 - w * .62, y - 4), (50 - w * .45, y - tall - 2), (50 - w * .2, y - 4), (50, y - tall - 4), (50 + w * .2, y - 4), (50 + w * .45, y - tall - 2), (50 + w * .62, y - 4), (50 + w + 2, y - tall), (50 + w, y - 1), (50 + w - 1, y + 4), (50, y + 6), (50 - w + 1, y + 4)]
    m = area(pts, False); blob(o, m, GOLD, .62, k=1.2); g = m & (Y > y - 1); put(o, g & (Y == y), .9, GOLD); o[..., :3][m & (Y >= y + 3) & (Y < y + 4)] = hexc('8a5424')[:3]
    for x, yy in ((50, y - tall - 4), (50 - w * .45, y - tall - 2), (50 + w * .45, y - tall - 2), (50 - w - 2, y - tall), (50 + w + 2, y - tall)): dots(o, ('e8c878', int(round(x)), int(yy) - 1, 2, 2), ('8a5424', int(round(x)) + 1, int(yy), 1, 1))
    for x, c in ((50, 3), (41, 3), (59, 3)): dots(o, (RAMPS[jewel].split()[c], x - 1, y + 1, 3, 2), (RAMPS[jewel].split()[c + 1], x - 1, y + 1, 1, 1))

def plait(o, at, to):
    """A braid: fat halves crossing left over right."""
    for i, (x, y) in enumerate(at):
        a, b = (-1, 1) if i % 2 else (1, -1); strand(o, [(x + b * 3.4, y - 2.6), (x + b * 1.2, y + 1), (x - b * 1, y + 3.4)], (1.4, 3, 1.4), to, .42); strand(o, [(x + a * 3.8, y - 3), (x + a * 1.6, y), (x - a * 2, y + 3.4)], (1.6, 3.4, 1.4), to, .62)
def king():
    o = blank(); G = GREY
    for p in ([(38, 26), (30, 42), (28, 58), (31, 68)], [(36, 24), (27, 40), (30, 56), (25, 66)]): both(lambda q: strand(o, q, (5, 6, 3), G, .42, (34, 7)), p)
    torso(o, 'blue:0:5', top=70, wide=41); m = area([(42, 68), (58, 68), (62, 92), (38, 92)], False); blob(o, m, 'gold:0:5', .5, line='5c3418', extra=.18 * (((X + Y) % 6 == 0) | ((X - Y) % 6 == 0)) * (Y > 74)); dots(o, ('5c3418', 50, 74, 1, 16))
    head(o, 'man', 'fair', neck=9, ears=False)
    fur(o, [(41, 66), (31, 68), (22, 74), (19, 84), (22, 96), (35, 96), (36, 84), (41, 75), (47, 71)], '86485e d8a0a0 f0ccc0 e4e0d2 f6ecd0', seed=2); fur(o, mirror([(41, 66), (31, 68), (22, 74), (19, 84), (22, 96), (35, 96), (36, 84), (41, 75), (47, 71)]), '86485e d8a0a0 f0ccc0 e4e0d2 f6ecd0', seed=3, base=.55)
    # beard, in locks
    for x0, x1, y1, w in ((36, 37, 66, 3.6), (64, 63, 66, 3.6), (39, 40, 71, 3.8), (61, 60, 71, 3.8), (43, 44, 75, 3.8), (57, 56, 75, 3.8), (50, 50, 78, 4.2), (47, 47, 76, 3), (53, 53, 76, 3)): strand(o, [(x0, 53 if abs(x0 - 50) > 10 else 60), ((x0 + x1) / 2 + (x0 - 50) * .05, (y1 + 56) / 2), (x1, y1)], (w * .8, w, .8), G, .66)
    both(lambda q: strand(o, q, (1.2, 2.6, 1), G, .74), [(50, 56), (45, 56.5), (39, 61)])
    both(lambda q: strand(o, q, (2, 4, 2), G, .6, (30, 5)), [(50, 25), (43, 28), (36, 36)])
    for p in ([(48, 24), (38, 26), (33, 36), (33, 50)], [(50, 22), (40, 22), (32, 32), (30, 46)]): both(lambda q: strand(o, q, (3, 4.4, 1.6), G, .6, (30, 5)), p)
    crown(o, 19, 17); o = finish(o)
    return o, Face('old', '26345c 3a5282 587aa8', '35323f', '84868f', cx=50, y=44, thick=True, mouth=(50, 60), rest='small', nose=(49, 48, ['..b', '..b', '..b', '.eb', 'eeab', '.aa.']), lip='64202a b44a40', near=37, far=54, mouths=dict(smile='small', laugh='open'), cheek=True)
def queen():
    o = blank(); S = SILVER
    for p in ([(42, 20), (28, 34), (24, 56), (30, 74), (22, 92)], [(38, 22), (24, 40), (22, 62), (16, 80), (20, 92)], [(40, 24), (31, 44), (32, 62), (26, 80), (30, 94)]): both(lambda q: strand(o, q, (5, 7, 6, 4, 2), S, .42, (32, 8)), p)
    torso(o, 'red:0:5', top=72, wide=36, neck=11); head(o, 'lady', 'fair', neck=6)
    m = area([(41, 71), (50, 80), (59, 71), (63, 72), (50, 88), (37, 72)], False); blob(o, m, GOLD, .6)
    v = area([(43, 70), (57, 70), (50, 79)], False); put(o, v, .5, 'fbe0c4 fbe0c4'); dots(o, ('f0c09c', 49, 72, 1, 6), ('d4a24c', 43, 70, 14, 1), ('d4a24c', 49, 71, 3, 2), ('b44a40', 49, 73, 3, 3), ('e2a48c', 49, 73, 1, 1)); dots(o, ('d4a24c', 50, 88, 1, 2))
    for p in ([(34, 48), (29, 60), (34, 72), (28, 86), (31, 94)], [(33, 40), (26, 54), (27, 70), (22, 86)]): both(lambda q: strand(o, q, (2.5, 3.6, 3.4, 2.6, 1), S, .56), p)
    for p in ([(51, 21), (44, 26), (36, 36), (33, 50)], [(50, 18), (38, 22), (31, 34), (30, 52)], [(50, 18), (36, 18), (28, 32), (27, 48)]): both(lambda q: strand(o, q, (2, 4.6, 1.4), S, .62, (29, 5)), p)
    crown(o, 17, 14, 'red', 8); dots(o, ('e8c878', 31, 53, 2, 2), ('b44a40', 31, 55, 2, 3), ('e8c878', 67, 53, 2, 2), ('b44a40', 67, 55, 2, 3)); o = finish(o)
    return o, Face('lady', '2c504c 44746a 6c9a8a', '241f2b', '656674', cx=50, mouth=(50, 57), lip='8e2f32 cf7460', eyes=dict())
def pip():
    o = blank(); B = 'wood:0:6'.replace('wood', 'wood')
    B = '3c141c 63402c 855a3a a67a50 c49c70'
    B = '452b22 63402c 855a3a a67a50'
    torso(o, 'slate:1:7', top=73, wide=32, neck=8); head(o, 'kid', 'fair', neck=5)
    ap = area([(38, 80), (62, 80), (64, 94), (36, 94)], False); blob(o, ap, 'sand:1:6', .75, line='8f7a5e', extra=-.12 * (np.abs(X - 45) < 1) - .12 * (np.abs(X - 56) < 1)); both(lambda q: strand(o, q, (2, 2.2, 2.2), 'sand:1:6', .72), [(39, 82), (35, 78), (34, 72)])
    c = area([(37, 71), (50, 76), (63, 71), (64, 77), (56, 81), (50, 77), (44, 81), (36, 77)], False); blob(o, c, 'a0b0c0 cad6dc e4e0d2 f6ecd0', .8, line='7789a0')
    back = area([(30, 40), (32, 24), (42, 14), (52, 12), (62, 15), (69, 26), (70, 42), (66, 50), (64, 34), (50, 24), (36, 36), (34, 50)]); blob(o, back, B, .5, line=True)
    for p in ([(55, 13), (44, 20), (36, 32), (34, 46)], [(55, 13), (40, 15), (31, 28), (31, 42)]): strand(o, p, (2, 5, 1.6), B, .56, (25, 5))
    for p in ([(55, 13), (60, 20), (65, 32), (66, 47)], [(55, 13), (64, 16), (70, 28), (69, 42)]): strand(o, p, (2, 5, 1.6), B, .5, (25, 5))
    for p in ([(55, 14), (50, 24), (44, 34)], [(56, 14), (56, 24), (52, 35)], [(56, 14), (61, 24), (60, 35)]): strand(o, p, (2, 4.6, 1), B, .56, (25, 4))
    plait(o, [(66, 50), (69, 57), (71, 64), (72, 71), (72, 78)], B); dots(o, ('b44a40', 69, 82, 7, 2), ('8e2f32', 69, 84, 7, 1)); strand(o, [(72, 85), (73, 89), (71, 94)], (2.6, 3.2, 1), B, .5); o = finish(o)
    return o, Face('kid', '2b1a18 63402c a67a50', '2b1a18', '63402c', cx=50, near=38, far=54, y=43, mouth=(50, 57), rest='smile', lip='8a4a38 dc9a74', nose=(51, 52, ['aa']), mouths=dict(sad='sad'))
def gardener():
    o = blank(); B = BLACK; B = '17131c 2b1a18 452b22 63402c 855a3a'
    m = area([(30, 40), (30, 24), (40, 13), (54, 12), (67, 20), (71, 36), (68, 52), (32, 52)]); blob(o, m, B, .35)
    for x, y, r in ((27, 21, 8), (74, 24, 7), (23, 30, 5)):
        blob(o, (X - x) ** 2 + (Y - y) ** 2 <= r * r, B, .4)
        for a in (0, 1.6, 3.4, 5): strand(o, [(x + np.cos(a) * r * .8, y + np.sin(a) * r * .8), (x + np.cos(a + 1) * r * .5, y + np.sin(a + 1) * r * .5), (x + np.cos(a + 2.2) * r * .7, y + np.sin(a + 2.2) * r * .7)], (1.5, 2, .8), B, .55)
    torso(o, 'leaf:1:6', top=72, wide=37); head(o, 'round_', 'warm', neck=7); c = area([(40, 69), (50, 75), (60, 69), (65, 74), (55, 82), (50, 77), (45, 82), (35, 74)], False); blob(o, c, 'leaf:2:7', .7)
    ap = area([(38, 84), (62, 84), (64, 95), (36, 95)], False); blob(o, ap, 'wood:2:7', .75); both(lambda q: strand(o, q, (2, 2, 2), 'wood:2:7', .7), [(39, 86), (34, 80), (32, 73)])
    for p in ([(56, 14), (44, 20), (36, 32), (32, 47)], [(56, 14), (42, 14), (31, 26), (29, 42)]): strand(o, p, (2, 5, 1.4), B, .5, (25, 4))
    for p in ([(57, 14), (64, 22), (69, 34), (69, 47)], [(57, 14), (52, 26), (45, 35)], [(58, 14), (60, 26), (57, 36)], [(58, 14), (66, 24), (66, 37)]): strand(o, p, (2, 4.8, 1.2), B, .5, (25, 4))
    both(lambda q: strand(o, q, (1.4, 1.4, .6), B, .5), [(32, 46), (30, 54), (33, 63)])
    leaf = ['..g..', '.gGg.', 'gGGGd', '.gGd.', '..d..']
    big = ['...g...', '.g.G.g.', 'gGgGgGd', '.gGGGd.', 'gGGGGGd', '.dgGgd.', '...d...']
    for x, y, g in ((37, 13, big), (56, 9, big), (27, 25, leaf), (67, 21, big), (47, 17, leaf), (75, 31, leaf), (21, 15, leaf), (63, 32, leaf)): stamp(o, x, y, g, dict(g='567a48', G='7c9c5c', d='263d2c'))
    for x, y in ((41, 21), (64, 16), (31, 34)): dots(o, ('3a5a38', x, y, 2, 1), ('3a5a38', x + 1, y + 1, 1, 2))
    o = finish(o); return o, Face('lady', '452b22 63402c a67a50', '17131c', '2b1a18', 'warm', cx=50, near=37, far=54, mouth=(50, 58), rest='smile', lip='64202a b44a40', nose=(50, 51, ['..a', '.aa', 'aa.']), thick=True)
def band(o, cx, cy, rx, ry, to, y1=99, **k): return blob(o, (((X - cx) / rx) ** 2 + ((Y - cy) / ry) ** 2 <= 1) & (Y <= y1), to, **k)
def old_lord():
    o = blank(); T = '2a3548 3d4b60 566680 7789a0'; G = '35323f 656674 84868f a5a6a6'
    torso(o, T, top=70, wide=42, folds=((-30, 8, 2), (-20, 5, 2), (-6, 1, 2), (9, -2, 2), (21, -5, 2), (31, -8, 2)))
    for p, w in (([(34, 38), (31, 44), (33, 53)], (2, 3, 1)), ([(35, 34), (31, 38), (30, 47)], (2, 3, 1)), ([(64, 34), (72, 34), (82, 29)], (2.6, 3.4, .8)), ([(65, 39), (74, 40), (86, 37)], (2.6, 3.4, .8)), ([(65, 45), (73, 47), (83, 46)], (2.6, 3, .8)), ([(65, 50), (71, 53), (78, 54)], (2, 2.4, .8))): strand(o, p, w, G, .56)
    head(o, 'long_', 'pale', neck=6, fringe=20); 
    for p in ([(42, 29), (48, 22), (58, 20)], [(47, 27), (55, 21), (67, 21)], [(53, 27), (61, 24), (73, 25)], [(39, 32), (42, 25), (50, 21)]): strand(o, p, (2, 2, .6), G, .56)
    S = '566680 7789a0 a0b0c0 cad6dc e4e0d2'
    for pts, w in (([(24, 72), (36, 78), (50, 80), (64, 78), (76, 71)], 7), ([(28, 66), (38, 72), (50, 74), (62, 72), (72, 65)], 5.6), ([(33, 61), (41, 67), (50, 69), (59, 67), (67, 61)], 4)): strand(o, pts, (w * .7, w, w, w, w * .7), S, .58)
    strand(o, [(68, 70), (78, 66), (88, 69), (95, 65)], (4, 4.4, 3.4, 1), S, .56); strand(o, [(68, 74), (78, 74), (87, 78), (95, 76)], (3, 4, 3, 1), S, .5); o = finish(o)
    nose = ['.bccb.', '.bccb.', '.bccb.', 'bcccb.', 'bccccb', 'bccccb', 'bcccab', 'bcccab', '.bccab', '.bccab', '..bcab', '..baab', '...bb.']
    return o, Face('old', '3a5282 587aa8 86a6c8', '35323f', '656674', 'pale', cx=50, near=39, far=53, y=42, mouth=(50, 61), rest='line', lip='4b4a58 84868f', nose=(47, 45, nose), thick=True, cheek=False, mouths=dict(smile='smirk', laugh='open'))
def guard():
    o = blank(); torso(o, '1b2433 3d4b60 566680 7789a0 a0b0c0', top=71, wide=38)
    dots(o, ('d4a24c', 50, 74, 1, 18), ('8a5424', 51, 74, 1, 18)); 
    c = area([(37, 67), (50, 77), (63, 67), (67, 73), (53, 84), (50, 80), (47, 84), (33, 73)], False); blob(o, c, 'slate:2:7', .72, line='2a3548'); 
    m = area([(35, 38), (65, 38), (64, 54), (57, 64), (50, 67), (43, 64), (36, 54)]); put(o, m, .5, '17131c 17131c'); o[..., :3][m & (Y > 58)] = hexc('241f2b')[:3]
    for sx in (-1, 1): strand(o, [(50 + sx * 16, 42), (50 + sx * 16.5, 54), (50 + sx * 10, 65)], (1.8, 2.2, 1.4), 'slate:1:6', .5)
    band(o, 50, 34, 18, 22, 'slate:1:7', 36, base=.52); band(o, 50, 37, 26, 5.6, 'slate:1:7', base=.55); dots(o, ('1b2433', 30, 39, 41, 1)); strand(o, [(50, 12), (50, 22), (50, 32)], (1.6, 1.6, 1.6), 'slate:2:7', .7)
    for x in (30, 38, 46, 54, 62, 69): dots(o, ('cad6dc', x, 36, 1, 1), ('2a3548', x + 1, 37, 1, 1))
    m = (X >= 82) & (X <= 85) & (Y >= 17); put(o, m, 1 - (X - 82) / 4, '452b22 63402c 855a3a a67a50'); sp = area([(83.5, 0), (88, 11), (83.5, 17), (79, 11)], False); blob(o, sp, 'slate:2:7', .6); dots(o, ('d4a24c', 81, 17, 6, 2), ('8a5424', 81, 19, 6, 1))
    h = area([(78, 74), (88, 73), (90, 84), (86, 92), (77, 90)]); blob(o, h, 'wood:0:5', .55); dots(o, ('2b1a18', 79, 79, 9, 1), ('2b1a18', 79, 84, 9, 1)); o = finish(o); dark = '17131c'
    def eyes(q, mood):
        q = q.copy(); L, D = 'cad6dc', '86a6c8'
        g = dict(idle=['LLLL', 'LLLL', '.DD.'], talk=['LLLL', 'LLLL', '.DD.'], talk2=['....', 'LLLL', '.DD.'], blink=['....', '....', 'DDDD'], glad=['.LL.', 'L..L', '....'], laugh=['.LL.', 'L..L', '....'], sad=['....', 'LLLL', 'DDDD'], shock=['LLLL', 'LLLL', 'LLLL', 'DDDD'], cross=['L...', 'LLL.', '.DDD']).get(mood, ['LLLL', 'LLLL', '.DD.'])
        for x, f in ((40, False), (54, True)): stamp(q, x, 46, g, dict(L=L, D=D), f)
        return q
    return o, eyes
def fisher():
    o = blank(); T = '5c3418 8a5424 b57c34 d4a24c e8c878'; G = 'stone:2:7'
    torso(o, T, top=70, wide=41); dots(o, ('5c3418', 50, 80, 1, 12)); 
    for y in (82, 88): dots(o, ('63402c', 53, y, 3, 2), ('c49c70', 53, y, 1, 1))
    head(o, 'broad', 'warm', neck=10, ears=False)
    c = area([(30, 66), (42, 78), (50, 81), (58, 78), (70, 66), (76, 73), (60, 87), (50, 84), (40, 87), (24, 73)], False); blob(o, c, T, .7)
    for x0, x1, y1, w in ((33, 33, 62, 3.4), (67, 67, 62, 3.4), (36, 36, 68, 3.8), (64, 64, 68, 3.8), (41, 40, 73, 4), (59, 60, 73, 4), (46, 45, 76, 4), (54, 55, 76, 4), (50, 50, 77, 3.6)): strand(o, [(x0, 50 if abs(x0 - 50) > 12 else 59), (x0 + (x0 - 50) * .06, (y1 + 56) / 2), (x1, y1)], (w * .8, w, 1), G, .68)
    both(lambda q: strand(o, q, (1.6, 2.8, 1), G, .8), [(50, 56), (44, 57), (37, 61)])
    band(o, 50, 34, 19, 26, T, 34, base=.55); br = area([(50, 28), (70, 31), (84, 41), (86, 47), (74, 42), (50, 38), (26, 42), (14, 47), (16, 41), (30, 31)]); blob(o, br, T, .6); strand(o, [(31, 31), (50, 28), (69, 31)], (1.2, 1.4, 1.2), T, .3); strand(o, [(43, 12), (39, 20), (37, 28)], (.8, .9, .8), T, .85, line=False); o = finish(o)
    return o, Face('old', '26345c 587aa8 86a6c8', '2b1a18', 'e4e0d2', 'warm', cx=50, near=37, far=54, y=43, mouth=(50, 60), rest='small', lip='64202a b44a40', nose=(47, 48, ['.dcd.', '.ccda', 'eccea', 'eceea', '.aaa.']), thick=True, mouths=dict(smile='small', laugh='open'))
def harbourmaster():
    o = blank(); N = '17131c 18203c 26345c 3a5282 587aa8'; G = 'stone:1:7'
    torso(o, N, top=70, wide=43, neck=13); lap = area([(38, 68), (50, 86), (62, 68), (70, 74), (54, 98), (46, 98), (30, 74)], False); blob(o, lap, N, .66); sh = area([(41, 68), (59, 68), (50, 84)], False); blob(o, sh, 'stone:3:7', .8); tie = area([(46, 71), (54, 71), (52, 76), (54, 86), (50, 90), (46, 86), (48, 76)], False); blob(o, tie, 'red:0:5', .6)
    for x, y in ((37, 86), (63, 86)): dots(o, ('8a5424', x - 1, y - 1, 4, 4), ('d4a24c', x - 1, y - 1, 3, 3), ('f4e2ae', x - 1, y - 1, 1, 1))
    for sx in (-1, 1): e = area([(50 + sx * 27, 72), (50 + sx * 41, 74), (50 + sx * 43, 80), (50 + sx * 28, 78)], False); blob(o, e, GOLD, .6); [dots(o, ('d4a24c', 50 + sx * 30 + sx * i * 3, 79, 2, 4), ('8a5424', 50 + sx * 30 + sx * i * 3, 83, 2, 1)) for i in range(5)]
    head(o, 'broad', 'fair', neck=11); blob(o, area([(36, 69), (64, 69), (62, 78), (50, 90), (38, 78)], False), 'stone:3:7', .75); both(lambda q: blob(o, area(q, False), 'stone:3:7', .8), [(38, 65), (49, 73), (43, 79), (35, 70)]); blob(o, area([(46, 72), (54, 72), (52, 77), (54, 88), (50, 91), (46, 88), (48, 77)], False), 'red:0:5', .6)
    both(lambda q: strand(o, q, (3, 3.6, 3, 1), G, .56), [(32, 36), (31, 46), (33, 55), (38, 60)]); both(lambda q: strand(o, q, (2, 2.6, 1), G, .5), [(34, 36), (34, 44), (36, 51)])
    both(lambda q: strand(o, q, (1.8, 3.4, 2.4, .8), G, .7), [(50, 55), (44, 56), (37, 58), (33, 53)])
    cr = area([(28, 26), (27, 17), (38, 10), (50, 9), (63, 10), (74, 17), (72, 26), (50, 28)]); blob(o, cr, N, .6); bd = area([(31, 25), (50, 28), (69, 25), (69, 32), (50, 35), (31, 32)], False); blob(o, bd, '17131c 18203c 26345c', .5); dots(o, ('d4a24c', 33, 31, 35, 1)); pk = area([(32, 32), (50, 34), (68, 32), (66, 38), (50, 41), (34, 38)]); blob(o, pk, '17131c 241f2b 35323f 656674', .5)
    b = (X - 50) ** 2 + (Y - 21) ** 2 <= 18; blob(o, b, GOLD, .7); stamp(o, 48, 18, ['..a..', '.aaa.', '..a..', 'a.a.a', '.aaa.'], dict(a='26345c')); o = finish(o)
    return o, Face('old', '26345c 3a5282 587aa8', '241f2b', '84868f', cx=50, y=43, browy=41, mouth=(50, 60), rest='line', lip='64202a dc9a74', nose=(47, 47, ['..ccb', '..ccb', '.cccb', 'eccceb', 'ecceeb', '.aaab.']), thick=True, mouths=dict(smile='line', laugh='open'), brows=False)
def sweeper():
    o = blank(); C = 'wood:0:6'; G = '35323f 656674 84868f a5a6a6 c7c5bb'; T = '1b2433 2a3548 3d4b60 566680 7789a0'
    for p in ([(38, 30), (33, 44), (34, 58)], [(37, 30), (31, 42), (30, 53)]): both(lambda q: strand(o, q, (3, 3.6, 1), G, .45), p)
    torso(o, C, top=71, wide=36); head(o, 'long_', 'warm', neck=6)
    F = 'leaf:1:6'
    for pts, w in (([(31, 72), (40, 78), (50, 80), (60, 78), (69, 72)], 5.4), ([(36, 66), (43, 71), (50, 73), (57, 71), (64, 66)], 4.4)): strand(o, pts, (w * .7, w, w, w, w * .7), F, .56)
    strand(o, [(44, 78), (41, 86), (43, 96)], (3, 4, 3.6), F, .56); [dots(o, ('263d2c', x, 82 + (x - 39) // 3, 1, 9)) for x in ()]
    both(lambda q: strand(o, q, (2, 2.8, .8), G, .56), [(36, 34), (35, 44), (36, 52)]); both(lambda q: strand(o, q, (1.2, 2.2, .7), G, .66), [(50, 56), (45, 57), (41, 60)])
    st = (Y > 57) & (Y < 62) & (np.abs(X - 50) < 10) & ((X + Y) % 2 == 0) & (o[..., 3] > 0) & (np.abs(X - 50) + (Y - 57) * 1.1 < 12); o[..., :3][st & (np.abs(o[..., :3].astype(int) - hexc('f0c09c')[:3]).sum(-1) < 4)] = hexc('dc9a74')[:3]
    cp = area([(31, 30), (30, 22), (39, 14), (52, 12), (66, 16), (71, 25), (68, 31), (50, 32)]); blob(o, cp, T, .56); [strand(o, [(50, 12), (x, 20), (x2, 30)], (.6, .7, .6), T, .3, line=False) for x, x2 in ((42, 37), (58, 64))]
    pk = area([(32, 29), (50, 31), (68, 29), (69, 34), (52, 38), (33, 34)]); blob(o, pk, T, .45); dots(o, ('7789a0', 50, 12, 3, 1)); o = finish(o)
    return o, Face('old', '3a5a38 567a48 7c9c5c', '2b1a18', '84868f', 'warm', cx=50, near=38, far=53, y=43, browy=39, mouth=(50, 60), rest='small', lip='64202a b44a40', nose=(48, 47, ['..cb', '..cb', '.ccb', '.cceb', '.eeb.', '..aa.']), mouths=dict(smile='smirk', laugh='open'))
def net_mender():
    o = blank(); G = 'stone:2:7'; S = 'red:1:6'; T = 'moss'
    both(lambda q: strand(o, q, (3, 5, 4, 1.4), G, .5, (40, 6)), [(38, 32), (31, 46), (30, 62), (33, 74)])
    torso(o, T, top=71, wide=39); sh = area([(38, 68), (50, 84), (62, 68), (76, 72), (82, 84), (66, 90), (50, 98), (34, 90), (18, 84), (24, 72)]); blob(o, sh, 'wood:2:7', .6, extra=-.12 * ((X + Y) % 7 == 0) - .12 * ((X - Y) % 7 == 0)); head(o, 'round_', 'fair', neck=7)
    c = area([(40, 68), (50, 73), (60, 68), (62, 73), (50, 82), (38, 73)], False); blob(o, c, T, .6)
    both(lambda q: strand(o, q, (2, 4.4, 1.4), G, .62, (33, 4)), [(50, 27), (40, 31), (33, 43)])
    k = area([(29, 40), (28, 26), (36, 14), (50, 10), (64, 14), (72, 26), (71, 40), (64, 30), (50, 25), (36, 30)]); blob(o, k, S, .55)
    for x, y in ((37, 20), (45, 14), (55, 16), (63, 20), (50, 21), (32, 29), (68, 29), (42, 25), (59, 25), (30, 36)): dots(o, ('f0ccc0', x, y, 2, 2))
    kn = area([(66, 38), (76, 34), (82, 40), (74, 44)]); blob(o, kn, S, .5); strand(o, [(73, 42), (79, 50), (77, 58)], (2, 3, 1), S, .5); strand(o, [(72, 42), (73, 51), (70, 58)], (2, 2.6, 1), S, .45); o = finish(o)
    nose = ['..a', '.ca', '.caa', 'aaa.']
    def lines(q, mood): return dots(q, ('dc9a74', 40, 57, 1, 3), ('dc9a74', 60, 57, 1, 3), ('dc9a74', 39, 55, 1, 2), ('dc9a74', 61, 55, 1, 2), ('dc9a74', 36, 51, 2, 1), ('dc9a74', 62, 51, 2, 1))
    return o, Face('old', '3a5282 587aa8 86a6c8', '241f2b', 'a5a6a6', cx=50, y=43, mouth=(50, 58), rest='smile', lip='8e2f32 cf7460', nose=(49, 50, nose), after=lines, mouths=dict(sad='sad'))
def nobleman():
    o = blank(); G = 'stone:1:7'; P = '201830 38284c 57406e 7c6290'
    torso(o, P, top=72, wide=43, neck=14); dots(o, ('d4a24c', 49, 84, 2, 8)); head(o, 'broad', 'fair', neck=13, fringe=14)
    dome = ((X - 50) / 18.5) ** 2 + ((Y - 32) / 17) ** 2 <= 1; dome &= Y < 34; blob(o, dome, 'dc9a74 f0c09c fbe0c4', .8, line='8a4a38', k=1); dots(o, ('fbf4e4', 42, 20, 5, 2), ('fbf4e4', 40, 22, 3, 2)); o[..., :3][(Y >= 33) & (Y <= 36) & (np.abs(X - 50) < 17) & (o[..., 3] > 0)] = hexc('fbe0c4')[:3]
    both(lambda q: strand(o, q, (2.4, 4, 3, 1), G, .5), [(33, 31), (30, 39), (31, 48), (34, 55)]); both(lambda q: strand(o, q, (2, 3, .8), G, .56), [(32, 34), (28, 40), (26, 47)])
    both(lambda q: strand(o, q, (1.8, 3.6, 2.6, .8), G, .68), [(50, 55), (44, 57), (37, 59), (32, 54)])
    ch = area([(32, 66), (50, 73), (68, 66), (69, 70), (50, 78), (31, 70)], False)
    ruff = blank()
    for i, a in enumerate(np.linspace(-1.35, 1.35, 13)): x, y = 50 + 34 * np.sin(a), 66 + 12 * np.cos(a); strand(o, [(50 + 18 * np.sin(a), 64 + 5 * np.cos(a)), (x, y)], (2.4, 4), 'a5a6a6 c7c5bb e4e0d2 f6ecd0', .72 - .02 * i)
    blob(o, ch, GOLD, .62, extra=-.15 * (X % 4 == 0)); o = finish(o)
    return o, Face('old', '452b22 63402c a67a50', '2b1a18', '656674', cx=50, y=43, mouth=(50, 61), rest='line', lip='64202a dc9a74', nose=(47, 47, ['..ccb', '..ccb', '.cccb', 'eccceb', 'ecceeb', '.aaab.']), thick=True, mouths=dict(smile='line', laugh='open'))
def farmer():
    o = blank(); T = 'leaf:1:6'; G = 'a5a6a6 c7c5bb e4e0d2 f6ecd0'; S = 'gold:1:6'; S = '5c3418 8a5424 b57c34 d4a24c e8c878'
    torso(o, 'sand:0:6', top=71, wide=38); both(lambda q: strand(o, q, (3, 3, 3), T, .55), [(32, 72), (34, 82), (34, 95)]); bib = area([(32, 84), (68, 84), (70, 98), (30, 98)], False); blob(o, bib, T, .56); both(lambda q: blob(o, area(q), GOLD, .6), [(33, 83), (37, 83), (37, 87), (33, 87)]); head(o, 'round_', 'warm', neck=8)
    for x0, x1, y1, w in ((33, 32, 62, 3.4), (67, 68, 62, 3.4), (36, 35, 70, 4), (64, 65, 70, 4), (41, 40, 77, 4.4), (59, 60, 77, 4.4), (46, 46, 82, 4.4), (54, 54, 82, 4.4), (50, 50, 84, 4)): strand(o, [(x0, 51 if abs(x0 - 50) > 12 else 59), (x0 + (x0 - 50) * .08, (y1 + 56) / 2), (x1, y1)], (w * .8, w, 1), G, .66, line='84868f' and 0)
    both(lambda q: strand(o, q, (1.8, 3, 1), G, .8), [(50, 56), (44, 57), (38, 62)])
    wv = .1 * (((X + 2 * Y) % 6) < 2) - .1 * (((X - 2 * Y) % 6) < 2)
    br = ((X - 50) / 36) ** 2 + ((Y - 34) / 7.6) ** 2 <= 1; blob(o, br, S, .5, extra=wv); band(o, 50, 31, 20, 21, S, 32, base=.58, extra=wv); hb = area([(30.5, 25), (50, 28.5), (69.5, 25), (70, 31), (50, 35), (30, 31)], False); blob(o, hb, T, .5); un = (Y > 36) & br & (np.abs(X - 50) < 20); o[..., :3][un & (o[..., 0] > 0) & (Y > 39)] = hexc('8a5424')[:3]; strand(o, [(68, 28), (74, 20), (80, 17)], (1.2, 2.4, 1), T, .7); strand(o, [(68, 29), (77, 26), (82, 27)], (1.2, 2, .8), T, .6); o = finish(o)
    return o, Face('old', '263d2c 567a48 7c9c5c', '2b1a18', 'e4e0d2', 'warm', cx=50, near=37, far=54, y=44, mouth=(50, 61), rest='small', lip='64202a b44a40', nose=(47, 49, ['.dcd.', 'eccea', 'eceea', '.aaa.']), brows=False, mouths=dict(smile='small', laugh='open'))
def barrel():
    o = blank(); C = 'wood:0:6'; w = 33 + 7 * np.sin(np.clip((Y - 6) / 84 * 3.1416, 0, 3.1416) * .9 + .15); m = (Y >= 8) & (np.abs(X - 50) <= w); u = (X - 50) / w; st = np.abs((np.arcsin(np.clip(u, -1, 1)) * 5.2 + .5) % 1 - .5); v = .8 - .36 * np.clip(u + .35, -1, 1) ** 2 - .16 * (u > .3) + .04 * np.sin(Y * .35 + np.floor(np.arcsin(np.clip(u, -1, 1)) * 5.2 + .5) * 2); put(o, m, v, C, .5); o[..., :3][m & (st > .44)] = hexc('452b22')[:3]
    for y in (15, 31, 74): q = m & (Y >= y + 3 * u ** 2 * -1) & (Y < y + 6 - 3 * u ** 2); put(o, q, .7 - .5 * np.clip(u + .35, -1, 1) ** 2 - .15 * (u > .3), 'stone:0:4'); o[..., :3][q & ~(nd.binary_erosion(q))] = hexc('241f2b')[:3]; [dots(o, ('84868f', int(50 + 33 * np.sin(a)), int(y + 2 - 3 * np.sin(a) ** 2), 1, 1)) for a in (-.9, -.45, 0, .45, .9)]
    lid = ((X - 50) / 32) ** 2 + ((Y - 9) / 6.4) ** 2 <= 1; blob(o, lid, C, .75, extra=-.2 * (X % 9 == 0)); inn = ((X - 50) / 28) ** 2 + ((Y - 9) / 4.4) ** 2 <= 1; blob(o, inn, C, .5, extra=-.25 * (X % 9 == 0)); o = finish(o)
    return o, Face('kid', '2b1a18 63402c a67a50', '2b1a18', '452b22', 'warm', cx=50, near=37, far=55, y=43, mouth=(50, 58), rest='smile', lip='2b1a18 855a3a', nose=(50, 52, []), white='e4e0d2', cheek=True)
def maid():
    o = blank(); B = '17131c 18203c 26345c 3a5282 587aa8'; N = '18203c 26345c 3a5282 587aa8'; WH = 'a0b0c0 cad6dc e4e0d2 f6ecd0'
    m = area([(29, 58), (27, 36), (34, 18), (50, 12), (66, 18), (73, 36), (71, 58), (62, 62), (38, 62)]); blob(o, m, B, .3); torso(o, N, top=71, wide=33); head(o, 'round_', 'fair', neck=6)
    ap = area([(39, 80), (61, 80), (63, 98), (37, 98)], False); blob(o, ap, WH, .8); both(lambda q: strand(o, q, (2, 3.4, 2), WH, .7), [(39, 84), (32, 78), (30, 72)]); c = area([(37, 69), (50, 74), (63, 69), (66, 74), (56, 81), (50, 77), (44, 81), (34, 74)], False); blob(o, c, WH, .85); dots(o, ('8e2f32', 47, 76, 3, 3), ('8e2f32', 52, 76, 3, 3), ('b44a40', 50, 76, 2, 3))
    both(lambda q: strand(o, q, (3, 5, 4, 1.4), B, .46, (30, 5)), [(42, 20), (32, 32), (30, 48), (35, 60)])
    for p in ([(40, 18), (36, 28), (36, 37)], [(48, 17), (44, 28), (43, 38)], [(54, 17), (54, 28), (51, 38)], [(60, 18), (62, 28), (59, 38)], [(62, 19), (67, 29), (66, 38)]): strand(o, p, (2.6, 4.6, 1.6), B, .5, (28, 4))
    hb = area([(29, 30), (32, 18), (42, 11), (50, 10), (58, 11), (68, 18), (71, 30), (66, 24), (58, 18), (50, 17), (42, 18), (34, 24)]); 
    for a in np.linspace(-1.25, 1.25, 9): band(o, 50 + 22 * np.sin(a), 32 - 21 * np.cos(a), 3.6, 3.6, WH, base=.72)
    blob(o, hb, WH, .8); o = finish(o)
    return o, Face('lady', '38284c 57406e 7c6290', '17131c', '26345c', cx=50, mouth=(50, 58), rest='small', lip='8e2f32 e2a48c')
def beekeeper():
    o = blank(); B = 'gold:0:5'; S = '6b5a48 8f7a5e b59c78 d3bd94 ead9b4'; 
    m = area([(30, 60), (29, 34), (50, 24), (71, 34), (70, 60), (50, 64)]); blob(o, m, B, .3); torso(o, 'sand:1:6', top=71, wide=37); head(o, 'round_', 'warm', neck=6)
    c = area([(38, 68), (50, 78), (62, 68), (68, 74), (55, 88), (50, 82), (45, 88), (32, 74)], False); blob(o, c, 'sand:1:6', .75); dots(o, ('8f7a5e', 50, 84, 1, 8), ('b57c34', 53, 88, 2, 2))
    plait(o, [(31, 60), (28, 67), (28, 74), (28, 80)], B)
    dots(o, ('8e2f32', 25, 83, 7, 2)); strand(o, [(28, 85), (27, 89), (29, 94)], (2.4, 3, 1), B, .55)
    for p in ([(48, 28), (40, 33), (34, 44), (33, 54)], [(52, 28), (60, 33), (66, 44), (68, 58)], [(50, 28), (46, 34), (40, 40)], [(51, 28), (54, 35), (59, 40)]): strand(o, p, (2, 4, 1.4), B, .55, (36, 4))
    wv = .1 * (((X + 2 * Y) % 6) < 2) - .1 * (((X - 2 * Y) % 6) < 2); br = ((X - 50) / 41) ** 2 + ((Y - 30) / 8.6) ** 2 <= 1; blob(o, br, S, .52, extra=wv); band(o, 50, 27, 19, 19, S, 28, base=.6, extra=wv); hb = area([(31, 22), (50, 25), (69, 22), (69, 28), (50, 31), (31, 28)], False); blob(o, hb, 'leaf:1:5', .5)
    vl = br & (Y > 31); o[..., :3][vl & ((X + Y) % 3 == 0)] = hexc('6b5a48')[:3]
    for x, y in ((77, 16), (20, 14)): dots(o, ('2b1a18', x, y, 4, 3), ('d4a24c', x, y, 1, 3), ('d4a24c', x + 2, y, 1, 3), ('cad6dc', x + 1, y - 2, 2, 2))
    def fr(q, mood): return dots(q, ('b87050', 38, 53, 1, 1), ('b87050', 41, 55, 1, 1), ('b87050', 43, 53, 1, 1), ('b87050', 57, 53, 1, 1), ('b87050', 60, 55, 1, 1), ('b87050', 62, 53, 1, 1))
    o = finish(o); return o, Face('lady', '5c3418 8a5424 d4a24c', '2b1a18', '8a5424', 'warm', cx=50, mouth=(50, 58), rest='smile', lip='8a4a38 cf7460', after=fr, cheek=False)
def bait_seller():
    o = blank(); B = '17131c 1c3434 2c504c 44746a 6c9a8a'; O = '64202a 8a5424 b57c34 d4a24c'; O = '63402c 8a4a38 b87050 dc9a74'
    both(lambda q: strand(o, q, (3, 4, 1), B, .4), [(36, 32), (30, 44), (31, 56)]); torso(o, 'sand:0:6', top=71, wide=38); head(o, 'man', 'warm', neck=8)
    v = area([(38, 68), (47, 86), (46, 98), (20, 98), (22, 80), (30, 72)], False); blob(o, v, 'moss', .5); v = area([(62, 68), (53, 86), (54, 98), (80, 98), (78, 80), (70, 72)], False); blob(o, v, 'moss', .42)
    strand(o, [(37, 67), (50, 75), (63, 67)], (2.4, 3.6, 2.4), O, .6); kn = area([(45, 74), (55, 74), (57, 84), (51, 80), (44, 86)], False); blob(o, kn, O, .55)
    for p in ([(38, 24), (33, 33), (32, 44)], [(62, 24), (68, 33), (69, 45)], [(44, 26), (38, 32), (37, 40)], [(50, 26), (48, 33), (43, 39)], [(55, 26), (56, 34), (52, 40)], [(60, 26), (64, 33), (61, 40)]): strand(o, p, (2.4, 4.2, 1), B, .52, (33, 4))
    k = area([(30, 30), (31, 19), (40, 12), (50, 10), (60, 12), (69, 19), (70, 30), (60, 26), (50, 25), (40, 26)]); blob(o, k, O, .56); strand(o, [(31, 27), (50, 22), (69, 27)], (1, 1.2, 1), O, .25); strand(o, [(69, 28), (77, 32), (81, 39)], (2, 3, 1), O, .5); strand(o, [(69, 29), (73, 37), (74, 44)], (2, 2.4, 1), O, .45)
    dots(o, ('e4e0d2', 30, 52, 2, 1), ('e4e0d2', 29, 53, 1, 3), ('e4e0d2', 30, 56, 2, 1)); o = finish(o)
    return o, Face('man', '263d2c 567a48 a4ba7a', '17131c', '1c3434', 'warm', cx=50, near=37, far=54, y=43, mouth=(50, 58), rest='smirk', lip='64202a b87050', nose=(49, 49, ['..a', '..a', '..a', '.aa']), thick=True)
def carpenter():
    o = blank(); B = 'wood:1:7'; T = 'blue:1:6'
    torso(o, T, top=70, wide=43, neck=13); [blob(o, area(p, False), 'wood:0:5', .5) for p in ([(26, 72), (32, 71), (37, 98), (30, 98)], mirror([(26, 72), (32, 71), (37, 98), (30, 98)]))]; head(o, 'broad', 'warm', neck=11)
    c = area([(37, 67), (50, 80), (63, 67), (69, 73), (56, 87), (50, 82), (44, 87), (31, 73)], False); blob(o, c, T, .72)
    blob(o, area([(33, 46), (37, 54), (44, 56), (50, 55), (56, 56), (63, 54), (67, 46), (67, 58), (60, 68), (50, 72), (40, 68), (33, 58)]), B, .3)
    for x0, x1, y1, w in ((32, 32, 60, 3), (68, 68, 60, 3), (35, 36, 65, 3.6), (65, 64, 65, 3.6), (40, 41, 68, 3.8), (60, 59, 68, 3.8), (45, 46, 70, 3.8), (55, 54, 70, 3.8), (50, 50, 71, 3.6)): strand(o, [(x0, 49 if abs(x0 - 50) > 12 else 60), (x0, (y1 + 56) / 2), (x1, y1)], (w * .8, w, 1.2), B, .5)
    both(lambda q: strand(o, q, (1.4, 2.6, 1), B, .62), [(50, 56), (44, 57), (38, 60)])
    m = area([(31, 36), (30, 24), (38, 14), (52, 11), (65, 15), (70, 26), (69, 37), (62, 28), (48, 26), (36, 30)]); blob(o, m, B, .4)
    for p in ([(56, 13), (44, 16), (35, 25), (32, 38)], [(56, 13), (64, 18), (69, 27), (69, 38)], [(56, 13), (48, 20), (38, 30)], [(57, 13), (54, 22), (46, 31)], [(58, 13), (60, 22), (56, 31)], [(58, 13), (66, 22), (64, 31)], [(50, 15), (43, 11), (36, 13)], [(60, 14), (66, 11), (71, 15)]): strand(o, p, (2.4, 4, .8), B, .56, (22, 4))
    strand(o, [(70, 47), (74, 40), (80, 30)], (1.2, 1.2, 1.2), GOLD, .62); dots(o, ('17131c', 80, 28, 2, 2), ('d8a0a0', 69, 47, 2, 2)); o = finish(o)
    return o, Face('man', '452b22 63402c a67a50', '2b1a18', '63402c', 'warm', cx=50, near=37, far=54, y=43, mouth=(50, 60), rest='small', lip='64202a b44a40', nose=(48, 48, ['..cb', '..cb', '.ccb', 'cceb', '.aab']), thick=True, mouths=dict(smile='small', laugh='open'))
def sand_merchant():
    o = blank(); T = 'gold:0:6'; T = '64202a 8a4a38 b87050 dc9a74'; S = 'sand:1:6'
    torso(o, T, top=70, wide=41); head(o, 'long_', 'dark', neck=7)
    for pts, w in (([(28, 70), (39, 77), (50, 79), (61, 77), (72, 70)], 5), ([(35, 66), (42, 71), (50, 73), (58, 71), (65, 66)], 3.6)): strand(o, pts, (w * .7, w, w, w, w * .7), S, .6)
    d = area([(50, 80), (53, 84), (50, 90), (47, 84)], False); blob(o, d, 'moss', .7)
    K = '17131c 241f2b 35323f'
    for p in ([(50, 63), (50, 67), (50, 71)], [(46, 61), (47, 66), (49, 70)], [(54, 61), (53, 66), (51, 70)]): strand(o, p, (2.4, 2.4, .8), K, .6)
    both(lambda q: strand(o, q, (.8, 1.2, .6), K, .6), [(49, 56), (45, 57), (42, 60)]); both(lambda q: strand(o, q, (1.4, 2, .6), K, .5), [(35, 36), (35, 44), (36, 50)])
    m = area([(29, 34), (28, 22), (38, 10), (51, 7), (64, 10), (73, 22), (71, 34), (50, 32)]); blob(o, m, S, .5)
    for p in ([(30, 30), (44, 17), (66, 11)], [(30, 34), (48, 24), (70, 17)], [(33, 24), (42, 13), (55, 9)], [(70, 33), (56, 25), (38, 29)], [(71, 28), (62, 21), (50, 20)]): strand(o, p, (3, 4.4, 2.4), S, .6)
    tail = [(70, 32), (76, 44), (75, 62), (70, 74)]; strand(o, tail, (3, 4.6, 4.4, 2.4), S, .5); j = (X - 50) ** 2 + (Y - 24) ** 2 <= 12; blob(o, j, GOLD, .7); dots(o, ('2c504c', 49, 23, 3, 3), ('6c9a8a', 49, 23, 2, 2), ('9ec0ac', 49, 23, 1, 1)); dots(o, ('d4a24c', 34, 53, 2, 3), ('f4e2ae', 34, 53, 1, 1)); o = finish(o)
    return o, Face('man', '1c3434 44746a 9ec0ac', '17131c', '17131c', 'dark', cx=50, near=39, far=53, y=42, mouth=(50, 59), rest='smirk', lip='3c141c 8a4a38', nose=(49, 47, ['..ab', '..ab', '..ab', '.cab', '.bb.']), thick=True, cheek=False, white='ead9b4')
ALL_ = {'king': king, 'queen': queen, 'pip': pip, 'gardener': gardener, 'old-lord': old_lord, 'guard': guard, 'fisher': fisher, 'harbourmaster': harbourmaster, 'sweeper': sweeper, 'net-mender': net_mender, 'nobleman': nobleman, 'farmer': farmer, 'barrel': barrel, 'maid': maid, 'beekeeper': beekeeper, 'bait-seller': bait_seller, 'carpenter': carpenter, 'sand-merchant': sand_merchant}
def faces(f, o, moods): return [calm(f.on(o, m)) if isinstance(f, Face) else calm(f(o, m)) for m in moods]
if __name__ == '__main__':
    who = sys.argv[1:] or list(ALL_); ps = []; md = ('idle',) if len(who) > 6 else ('idle', 'talk', 'blink', 'glad', 'sad')
    for n in who: o, f = ALL_[n](); ps += faces(f, o, md)
    show(ps, '/tmp/scenes_n.png', up=3 if len(who) <= 6 or 1 else 2, cols=5 if len(md) > 1 else 6, bg=(70, 80, 100))

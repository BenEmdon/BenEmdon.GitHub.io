"""The desert's ground: sand, road, paving, drifts, worn earth, wet shore, litter. All take the picture g (h, w, 3) and give it back changed."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from groundkit import *
import groundkit as K
SAND = ramp('c48a4e dca25c ebb469 f5c077 fac981 fdd590')     # deep, shade, soft, low, base, lit
ROAD = ramp('94602f b67c44 d1964f e0a65b e9b166 f3c07a')     # lip, joint, rut, packed, worn, lit
STONE = ramp('80532f b07c4a d0995c e6b679 f6d29a'); PINK = ramp('7a4a34 a86a4a c98c62 e0aa80 f2caa0'); BONE = ramp('8a6a4c c0a07a e6cfa2 f6e8c4 fffae4')
SLAB = ramp('94663c c08c54 dba768 ebbd7c f6d294 fde4ae'); GRASS = ramp('6a5a24 8f7d2c b89c3a d8bc50 f2e08a'); GREEN = ramp('55501f 77762c a2983a c8b44c ecdc80'); WET = ramp('8a5c34 b07c46 cb9656')
def sand(w, h, seed=0, amount=0.):
    """Open sand: long ripples that rise to the right, broad swells, wind streaks, a few grains in groups."""
    n = ripples(h, w, seed, 25, 34, 130, amount); n2 = ripples(h, w, seed + 40, 31, 15, 70, amount - .42, .3); sw, u, v = slant(h, w, 150, 80, seed + 7, 20); t = np.full((h, w), 4); s = n + n2 * .6 + sw * .10
    t[s < -.12] = 3; t[s < -.46] = 2; t[s < -.95] = 1; t[s > .20] = 5; t = tidy(t, 7); t = np.where((t == 4) & (slant(h, w, 60, 17, seed + 21, 24)[0] > .38), 5, t); t = tidy(t, 6); b = check(h, w)
    for lo, hi in ((3, 4), (2, 3)): turn = (t == lo) & (nd.uniform_filter((t == hi).astype(float), 3) > .2) & (hills(h, w, 24, seed + 9) > .25) & (np.indices((h, w))[0] % 2 == 0) & b; t[turn] = hi
    g = SAND[grain(t, seed + 30, .055)]; r = np.random.default_rng(seed + 11)
    for x, y in spots(np.ones((h, w), bool), int(h * w / 2300), seed + 12, 26):                          # wind streaks and grain, small, by twos and threes
        if r.random() < .45: q = line(h, w, [(x, y), (x + r.integers(6, 15), y - r.integers(2, 6))]); g[q & (t >= 3)] = SAND[3 if r.random() < .6 else 5]
        else:
            for _ in range(int(r.integers(2, 6))):
                a, c = int(x + r.integers(-7, 8)), int(y + r.integers(-4, 5)); l = int(r.integers(1, 3))
                if 0 <= c < h - 1 and 0 <= a < w - 3: g[c, a:a + l] = SAND[r.choice([1, 2, 2, 3])]
    return g
def road(g, pts, width=50, seed=0, prints=True):
    """A trodden way through the points (x, y), with a dark notched lip, ruts, stones and footmarks. Gives (g, where the road is)."""
    h, w = g.shape[:2]; was = g.copy(); d, k, side = way(h, w, pts, width, seed); D = nd.gaussian_filter(d + hills(h, w, 15, seed + 1) * 3.4 + hills(h, w, 6, seed + 2) * 1.9, .8); m = D > 0; l, n = nd.label(m); m = l == 1 + int(np.argmax(nd.sum(m, l, range(1, n + 1)))); m = nd.binary_opening(nd.binary_closing(nd.binary_fill_holes(np.pad(m, 6, mode='edge')), np.ones((4, 4))), np.ones((4, 4)))[6:-6, 6:-6]; r = np.random.default_rng(seed + 3)
    out = nd.binary_dilation(m, iterations=3) & ~m; e = hills(h, w, 9, seed + 4); g[out & (e > .1)] = SAND[3]                                                             # sand slumping towards it
    t = np.full((h, w), 4); a = hills(h, w, 17, seed + 5) + .6 * hills(h, w, 7, seed + 6); t[a < -.45] = 3; t[a > 1.1] = 5; rut = (np.abs(np.abs(side) - .42) < .05) & (hills(h, w, 14, seed + 8) > .15); t[rut] = np.minimum(t[rut], 3); t[(d < 7) & (a < .1)] = 3; t = tidy(t, 6); t = grain(t, seed + 31, .10); g[m] = ROAD[t[m]]
    # its edge: a broken dark step on the shaded side, a faint one on the sunny side, and tongues of sand that spill over both
    bank = hills(h, w, 21, seed + 40) + .5 * hills(h, w, 8, seed + 41); up = m & (~np.roll(m, 1, 0) | ~np.roll(m, 1, 1)); dn = m & (~np.roll(m, -1, 0) | ~np.roll(m, -1, 1)) & ~up; up[0] = dn[-1] = False; up[:, 0] = dn[:, -1] = False
    g[np.roll(up, 1, 0) & m] = ROAD[2]; g[up] = ROAD[1]; g[up & (bank > .2)] = ROAD[0]; g[np.roll(up & (bank > .5), 1, 0) & m] = ROAD[1]; g[up & (bank < -.25)] = ROAD[2]; g[dn] = ROAD[2]; g[dn & (bank > .1)] = ROAD[1]; g[dn & (bank < -.5)] = ROAD[3]
    far = np.clip((hills(h, w, 24, seed + 50) + .45 * hills(h, w, 9, seed + 51) - .5) * 17, 0, 10); fan = nd.gaussian_filter((D < far + 1).astype(float), 1.1) > .5; fan &= m & (far > 1.5); fan = nd.binary_opening(np.roll(fan, 0), np.ones((3, 3))); g[fan] = was[fan]; e_ = nd.binary_dilation(fan) & m & ~fan; g[e_] = ROAD[3]; g[e_ & (np.roll(fan, 1, 0) | np.roll(fan, 1, 1)) & (bank > -.2)] = ROAD[2]; thin = nd.binary_dilation(fan, iterations=5) & m & ~fan & (hills(h, w, 5, seed + 52) > .45); g[thin] = SAND[3]
    edge = nd.binary_dilation(m, iterations=1) & ~nd.binary_erosion(m, iterations=1)
    for x, y in spots(edge, int(m.sum() / 900), seed + 10, 13):                                          # notches and crumbs of the edge
        z = int(r.integers(2, 5)); g[max(0, y - 1):y + 1, x:x + z] = ROAD[1]; g[y + 1:y + 2, x:x + z] = ROAD[3] if m[min(h - 1, y + 1), x] else SAND[3]
    ring = nd.binary_dilation(m, iterations=9) & ~nd.binary_dilation(m, iterations=3); litter(g, 'pebbles', ring, seed + 21, max(2, int(m.sum() / 3800)), 50); inn = d > 7; litter(g, 'stones', inn, seed + 11, max(3, int(m.sum() / 1700)), on='road')
    for x, y in spots(inn, int(m.sum() / 520), seed + 12, 11):
        for _ in range(int(r.integers(1, 4))): a_, c_ = x + int(r.integers(-4, 5)), y + int(r.integers(-3, 4)); z = int(r.integers(1, 4)); q = slice(max(0, a_), a_ + z); 0 <= c_ < h and g[c_:c_ + 1, q].size and g.__setitem__((c_, q), ROAD[r.choice([1, 2, 3, 5])])
    if prints: footmarks(g, pts, seed + 13, m)
    return g, m
def footmarks(g, pts, seed=0, inside=None, start=.1, stop=.5):
    """A pair of feet that went this way, one after the other."""
    h, w = g.shape[:2]; C = curve(pts); r = np.random.default_rng(seed); i = int(len(C) * start); j = 0
    while i < len(C) * stop and i < len(C) - 2:
        t = C[min(i + 2, len(C) - 1)] - C[i]; t = t / (np.hypot(*t) + 1e-6); s = 1 if j % 2 else -1; x, y = C[i] + np.array([-t[1], t[0]]) * s * 4 + (np.sin(i / 47.) * 6, 0); x, y = int(x), int(y)
        if 1 <= y < h - 4 and 1 <= x < w - 4 and (inside is None or inside[y, x]): g[y:y + 3, x:x + 2] = ROAD[2]; g[y + 3, x:x + 2] = ROAD[5]
        i += int(r.integers(11, 14)); j += 1
    return g
def paving(g, box, seed=0, sunk=.42, tones=None):
    """Worn slabs inside box (x0, y0, x1, y1), half under the sand: some whole, some broken, sand blown over the lower left of them. Gives (g, where a slab shows)."""
    P = SLAB if tones is None else tones; h, w = g.shape[:2]; x0, y0, x1, y1 = box; r = np.random.default_rng(seed); Y, X = np.mgrid[:h, :w]; wo = hills(h, w, 11, seed + 1) * 1.1; cov = hills(h, w, 26, seed + 2) + .45 * hills(h, w, 9, seed + 3); ed = np.minimum(np.minimum(X - x0, x1 - X), np.minimum(Y - y0, y1 - Y)); show = (cov > -1 + sunk * 2 - np.clip(ed / 26., 0, 1) * .55) & (ed + hills(h, w, 10, seed + 5) * 5 + hills(h, w, 4, seed + 6) * 1.5 > 6); show = nd.binary_opening(show, np.ones((5, 5))); all_ = np.zeros((h, w), bool); y = y0; j = 0
    while y < y1:
        hh = int(r.integers(12, 17)); x = x0 - int(r.integers(0, 16))
        while x < x1:
            ww = int(r.integers(15, 27)); q = (X + wo >= x + 1) & (X + wo < x + ww) & (Y + wo >= y + 1) & (Y + wo < y + hh) & show; q = nd.binary_opening(q, np.ones((5, 5)))
            if q.sum() > 45 and r.random() > .1:
                t = int(r.choice([3, 3, 4, 2])); g[(np.roll(q, 1, 0) | np.roll(q, 1, 1)) & ~q & ~all_] = P[0]; g[q] = P[t]; a = hills(h, w, 6, seed + j + 9); g[q & (a > .5)] = P[min(5, t + 1)]; up = q & ~np.roll(q, 1, 0); lf = q & ~np.roll(q, 1, 1); g[up | lf] = P[min(5, t + 1)]; g[(q & ~np.roll(q, -1, 0)) | (q & ~np.roll(q, -1, 1))] = P[1]; all_ |= q
                if r.random() < .3: c = line(h, w, [(x + ww * r.uniform(.3, .7), y), (x + ww * r.uniform(.2, .8), y + hh * .55), (x + ww * r.uniform(.1, .9), y + hh)]) & q; g[np.roll(c, 1, 1) & q] = P[5]; g[c] = P[1]
            x += ww; j += 1
        y += hh
    return g, all_
def drift(g, box, seed=0, tall=9, side=-1):
    """Sand heaped against the foot of a thing. box: x0, x1 of its foot and y of its front edge. side: -1 heaps to the left, 1 to the right. Lay it over the thing's foot and it stands in the sand. Gives (g, where the heap is)."""
    x0, x1, y = box; h, w = g.shape[:2]; Y, X = np.mgrid[:h, :w]; W = x1 - x0; r = np.random.default_rng(seed); u = (X - x0) / W; pk = .22 if side < 0 else .78; top = np.where(u < pk, np.clip(1 + (u - pk) / (pk + .22), 0, 1), np.clip(1 - (u - pk) / (1.18 - pk), 0, 1)); top = top * top * (3 - 2 * top) * tall * (1 + .22 * hills(h, w, 15, seed)); low = y + 2.5 + hills(h, w, 9, seed + 2, 14) * 1.7 + 4.5 * np.sqrt(np.clip(1 - ((u - .5) / .72) ** 2, 0, 1)); m = (Y >= y - top) & (Y < low) & (u > -.22) & (u < 1.18)
    t = np.full((h, w), 4); f = (Y - (y - top)); t[f < 2] = 5; sl = u * W * .22 + f + hills(h, w, 10, seed + 1) * 1.6; t[(f >= 2) & (sl % 11 < 3)] = 3; t[(f >= 3) & (sl % 11 < 1.2)] = 2; t[(low - Y) < 2.2] = 3; t[((low - Y) < 1.1) & (hills(h, w, 8, seed + 3) > .1)] = 2; t = tidy(t, 5); g[m] = SAND[t[m]]; return g, m
def worn(g, cx, cy, rx, ry, seed=0):
    """Earth trodden down round a well or a camp: ragged, darker, rings of wear inside. Gives (g, where)."""
    h, w = g.shape[:2]; Y, X = np.mgrid[:h, :w]; R = np.hypot((X - cx) / rx, (Y - cy) / ry); m = rag((1 - R) * min(rx, ry), seed, 4.2, 1.8) > 0; t = np.full((h, w), 4); a = hills(h, w, 13, seed + 3, 24); t[a < -.1] = 3; t[a > .8] = 5; z = (R * min(rx, ry) + hills(h, w, 12, seed + 4) * 2.2) % 13; t[(z < 1.1) & (hills(h, w, 12, seed + 5) > .3)] = 3; t = grain(tidy(t, 5), seed + 8, .09); g[m] = ROAD[t[m]]; lip(g, m, (ROAD[1], ROAD[2], SAND[5]), seed + 6); return g, m
def shore(g, water, seed=0, wide=5):
    """Damp sand round water (a mask), narrow and ragged: a dark line at the very edge, wet sand, then a pale crust. The water is left alone. Gives (g, where it's damp)."""
    h, w = water.shape; d = nd.distance_transform_edt(~water); e = rag(np.zeros((h, w)), seed, 1.6, 1.1); o = ~water; b = hills(h, w, 8, seed + 3); g[o & (d < wide + 2.5 + e)] = SAND[5]; g[o & (d < wide + e)] = SAND[2]; g[o & (d < 2.4 + e * .4) & (b > -.3)] = WET[2]; g[o & (d < 1.1)] = WET[1]; g[o & (d < 1.1) & (b > .5)] = WET[0]; return g, o & (d < wide + e)
CHIP = [['.dee.', 'cdddb', '.abb.'], ['.eed..', 'dddcc.', 'bccbba', '.aaa..'], ['de.', 'cdb', '.a.'], ['..ed.', '.ddcb', 'ccbba', '.aa..']]
BONES = [['ed......', 'dddeeed.', '.dcccdde', '......cd'], ['.eed.', 'e..cd', 'd...c', 'c....'], ['..ed.', '.edcd', 'dcaac', 'dddcb', '.c.b.'], ['e...', '.dd.', '..ce', '...d']]
def litter(g, kind, area, seed=0, n=6, apart=30, on='sand'):
    """kind: pebbles, stones, chips, tufts, bones, cracks, dents. n little groups inside the mask, two or three in each, no two alike beside each other."""
    r = np.random.default_rng(seed); h, w = g.shape[:2]; last = -1; low = SAND[1] if on == 'sand' else ROAD[2]; let = lambda k: dict(zip('abcde', k))
    for i, (x, y) in enumerate(spots(area, n, seed + 1, apart)):
        m = int(r.integers(2, 5)) if kind in ('pebbles', 'chips') else (1 if kind in ('cracks', 'bones', 'dents') else int(r.integers(1, 3)) if kind == 'tufts' else int(r.integers(1, 4))); put = []
        for j in range(m):
            for _ in range(12):
                a, c = (x, y) if j == 0 else (int(x + r.integers(-13, 14) * (1.5 if kind == 'tufts' else 1)), int(y + r.integers(-8, 9) * (1.4 if kind == 'tufts' else 1)))
                if all(abs(a - p) > 7 or abs(c - q) > 5 for p, q in put) and 0 <= a < w and 0 <= c < h and area[c, a]: put.append((a, c)); break
        for j, (a, c) in enumerate(sorted(put, key=lambda p: p[1])):
            if kind in ('pebbles', 'stones'): pebble(g, a, c, int(r.integers(4, 7) if kind == 'pebbles' or j else r.integers(8, 15)), STONE if r.random() < .7 else PINK, seed + i * 7 + j, low)
            elif kind == 'cracks': crack(g, a, c, (SAND[1], SAND[5]), seed + i)
            elif kind == 'dents': dent(g, a, c, int(r.integers(12, 24)), (SAND[1], SAND[3], SAND[5]), seed + i)
            elif kind == 'tufts': tuft(g, a, c, int(r.integers(10, 17)) if j else int(r.integers(18, 34)), GREEN if r.random() < .14 else GRASS, seed + i * 5 + j, SAND[2])
            else:
                S = dict(chips=CHIP, bones=BONES)[kind]; k = int(r.integers(len(S))); k = (k + 1) % len(S) if k == last else k; last = k; W = len(S[k][0])
                if 0 <= c + 1 < h: g[c + 1, max(0, a + 1):a + W + 1] = low; g[c, max(0, a + W - 1):a + W + 2] = g[c, max(0, a + W - 1):a + W + 2]
                stamp(g, S[k], a, c, let(dict(chips=PINK if r.random() < .5 else STONE, bones=BONE)[kind]), r.random() < .5)
    return g
def demo(w=336, h=1056, seed=5):
    """The test ground: one road from the bottom to the top right."""
    P = [(150, 1080), (142, 1000), (196, 905), (206, 800), (120, 690), (96, 590), (150, 470), (236, 400), (262, 300), (214, 200), (262, 90), (292, -20)]; g = sand(w, h, seed); g, m = road(g, P, 50, seed); free = ~nd.binary_dilation(m, iterations=9)
    Y, X = np.mgrid[:h, :w]; g, q = worn(g, 268, 560, 58, 40, 3); free &= ~nd.binary_dilation(q, iterations=6); g, s = paving(g, (20, 60, 176, 176), 4); free &= ~nd.binary_dilation(s, iterations=2); wa = rag((1 - np.hypot((X - 70) / 62, (Y - 380) / 44)) * 44, 9, 5, 2) > 0; g[wa] = rgb('3f86cc'); g, _ = shore(g, wa, 2); free &= nd.distance_transform_edt(~wa) > 14
    free[:, :6] = free[:, -12:] = False
    for k, n, sd in (('dents', 9, 7), ('cracks', 7, 1), ('bones', 4, 2), ('pebbles', 13, 3), ('chips', 6, 4), ('stones', 5, 5), ('tufts', 13, 6)): litter(g, k, free, seed + sd * 13, n, 46)
    return g, m
if __name__ == '__main__':
    g, m = demo(); Image.fromarray(g).resize((g.shape[1] * 3, g.shape[0] * 3), 0).save(sys.argv[1]); np.save(sys.argv[1] + '.npy', g)

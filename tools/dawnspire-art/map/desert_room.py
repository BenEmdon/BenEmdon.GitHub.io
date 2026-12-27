"""The desert as a room: python3 desert_room.py OUT.png [scale] [y0 y1 of the view]. Room(): ground and standing things once; at(t): the room at a moment."""
from roomkit import *
import desert_ground as G, minifig, minicast
W, H, D = 336, 1190, 134
VIEW = (392, 1024, 22, 314)
WAY = [(x, y + D) for x, y in [(272, 1080), (262, 990), (240, 905), (178, 838), (144, 776), (138, 690), (152, 610), (214, 545), (262, 470), (272, 380), (252, 300), (230, 240), (244, 178), (244, 100)]]
def tuft(g, x, y, w, k, seed): y0, x0 = max(0, y - 30), max(0, x - 34); v = g[y0:y + 5, x0:x + 34]; v.size and K.tuft(v, x - x0, y - y0, w, k, seed, None)
def blades(g, area, n, seed, T, tall=(2, 5)):
    """Single short blades of grass, each a tone apart from what it stands on."""
    r = np.random.default_rng(seed); ys, xs = np.where(area)
    for i in r.integers(0, len(ys), n):
        y, x, l = ys[i], xs[i], int(r.integers(*tall)); c = T[int(r.integers(len(T)))]; g[max(0, y - l):y, x] = c
        if r.random() < .5 and 0 < x < W - 1: g[max(0, y - l):max(0, y - l + 2), x + int(r.choice([-1, 1]))] = c
def passage(g, x0, x1, y0, y1):
    """What one sees through the gate: a dim hall, two torches, and at its far end a small bright doorway with green beyond."""
    c = lambda s: K.rgb(s); X = np.arange(W); g[y0:y1, x0:x1] = c('2a1a26'); m = (x0 + x1) / 2; dk = K.ramp('1e1220 33202a 4a2e30 6a4438 8c6044 b4824e'); Y = np.arange(H)
    for y in range(y0, y1):
        f = np.clip((y - (y0 + 22)) / (y1 - y0 - 22.), 0, 1); half = 9 + 24 * f ** .85
        for x in range(x0, x1):
            u = abs(x + .5 - m)
            if y >= y0 + 22 and u <= half:                                            # the floor: slabs that get larger towards us, light lying in from the far door and from here
                row = int(np.log(1.12 + f * 3.4) * 7); t = 3 if f > .72 else 2 if f > .4 else 3 if f < .16 and u < 7 else 2; t += (row + int((x - m) / max(5, half * .42) + 9)) % 2 == 0 and f > .3; r_ = np.log(1.12 + f * 3.4) * 7; t = 1 if r_ - int(r_) < .14 else t; g[y, x] = dk[int(np.clip(t, 0, 5))]
            else:                                                                     # the walls, in courses
                t = 1 + (y % 7 != 0) * (u < half + 13); t += ((y // 7 + x // 9) % 3 == 0) * (y % 7 != 0) * (u < half + 9) * .0; g[y, x] = dk[int(t)] if y > y0 + 5 else dk[0]
    dx0, dx1, dy0, dy1 = int(m - 8), int(m + 8), y0 + 5, y0 + 24; g[dy0 - 2:dy1, dx0 - 2:dx1 + 2] = dk[3]; g[dy0 - 2, dx0 - 2:dx1 + 2] = dk[5]; g[dy0:dy1, dx0:dx1] = c('bfe0d8'); g[dy0 + 6:dy1, dx0:dx1] = c('8cc06c'); r = np.random.default_rng(3)
    for x in range(dx0, dx1): h_ = int(4 + 3 * np.sin(x * .9) + r.integers(0, 3)); g[dy0 + 9 - h_:dy0 + 12, x] = c('3c8448') if (x + h_) % 3 else c('6cb054')
    g[dy1 - 6:dy1, dx0:dx1] = c('a4cc68'); g[dy1 - 6:dy1, int(m - 3):int(m + 3)] = c('f0d490'); g[dy1 - 3:dy1, int(m - 5):int(m + 5)] = c('f8e4a8')
    for y in range(dy1, dy1 + 16): h_ = 7 + (y - dy1) * .4; q = np.abs(X + .5 - m) <= h_; g[y, q] = dk[5] if y - dy1 < 5 else dk[4]
    for s in (-1, 1):
        x, y = int(m + s * 19), y0 + 24; Yy, Xx = np.mgrid[y0:y1, x0:x1]; R = np.hypot(Xx - x, (Yy - y + 5) * .9); v = g[y0:y1, x0:x1]; dim = v.sum(-1) < 250; wv = R + K.hills(y1 - y0, x1 - x0, 5, 40 + s) * 2.5; v[dim & (wv < 10)] = c('5a3630'); v[dim & (wv < 5.5)] = c('7c4a34'); g[y - 1:y + 5, x] = c('4a2a20'); g[y - 1:y + 5, x + 1] = c('a06a3c'); g[y - 6:y - 1, x:x + 2] = c('f08a34'); g[y - 4:y - 1, x:x + 2] = c('fcd868'); g[y - 7, x + (s > 0)] = c('f08a34'); g[y - 3, x - 1] = g[y - 3, x + 2] = c('f0a040')
class Desert:
    def __init__(s):
        P = s.P = pieces('desert-places', 'desert-pieces', 'desert-walkers', 'desert-more'); Y, X = np.mgrid[:H, :W]
        for i in range(6): o, c = P['whirl-%d' % i]; P['whirl-%d' % i] = (np.dstack([np.clip(o[..., :3] * (.93, .89, .84), 0, 255).astype(np.uint8), o[..., 3]]), c)
        o, c = P['stairs_up']; o = o.copy(); d = (o[..., :3].sum(-1) < 150) & (o[..., 3] > 0); o[d, :3] = (88, 48, 36); P['stairs_up'] = (o, c)      # its line no heavier than anybody else's
        g = G.sand(W, H, 5); hx, hy = 64, 806 + D; o, c = P['head-drift']; lay(g, o, int(hx - c['ax']), int(hy - c['ay']) + 0)
        g, road = G.road(g, WAY, 46, 5); s.road = road; free = ~nd.binary_dilation(road, iterations=8); free[:310, :] = False
        def no(m, n=3): nonlocal free; free &= ~nd.binary_dilation(m, iterations=n)
        q = np.zeros((H, W), bool); spot(q, o[..., 3] > 0, int(hx - c['ax']), int(hy - c['ay'])); no(q, 0); passage(g, 204, 286, 108, 182)
        g, q = G.paving(g, (18, 92 + D, 178, 190 + D), 4); no(q, 1); g, q = G.worn(g, 252, 748 + D, 88, 50, 3); no(q, 2)
        # the oasis, set as it lies in the picture: grass that thins out into the sand, water with no rim but what grows there
        ox, oy = s.ox, s.oy = -52, 218 + D; R = np.hypot((X - (170 + ox)) / 126, (Y - (190 + oy)) / 96); lush = nd.gaussian_filter((1 - R) * 97 + K.hills(H, W, 19, 21) * 10 + K.hills(H, W, 7, 22) * 5, 1) > 0; no(lush, 5); T = K.ramp('9c8238 b49a44 aaa448 9a9c46 86903e 74843a')
        n = K.hills(H, W, 11, 33) * .8 + .6 * K.hills(H, W, 5, 34) - R * 2.1 + 2.7; k = K.tidy(np.clip(np.round(n), 0, 4).astype(int), 7); edge = nd.distance_transform_edt(lush); out = nd.distance_transform_edt(~lush); g[lush] = T[k[lush]]; g[lush & (edge < 3)] = K.rgb('c8a850')
        r = np.random.default_rng(4); blades(g, lush, 1500, 5, K.ramp('6a7a34 7c8a3a c0b44c b4a848 5c7034')); blades(g, (out > 0) & (out < 6), 150, 6, K.ramp('8f8a3a b09a40 c4ac4c'))
        c = P['pond-0'][1]; po = P['pond-0'][0]; wet = (po[..., 3] > 0) & (po[..., 2].astype(int) > po[..., 0].astype(int) + 40) | ((po[..., 1].astype(int) > po[..., 0].astype(int) + 30) & (po[..., 3] > 0)); wet = nd.binary_fill_holes(nd.binary_closing(np.pad(wet, 4), iterations=2))[4:-4, 4:-4]; px, py = c['home'][0] + ox, c['home'][1] + oy
        full = np.zeros((H, W), bool); spot(full, wet, px, py); far = nd.distance_transform_edt(~full); near = nd.distance_transform_edt(full); a, b = K.hills(H, W, 10, 71), K.hills(H, W, 6, 72)
        g[(far > 0) & (far < 3.5 + 3 * a + b)] = K.rgb('d8aa62'); g[(far > 0) & (far < 1.6 + 1.6 * a)] = K.rgb('a87c4a'); g[(far > 0) & (far < 1.1) & (b > -.2)] = K.rgb('7a6038')
        base = np.zeros((H, W, 4), np.uint8); lay4 = base[max(0, py):py + po.shape[0], max(0, px):]; src = po[:, max(0, -px):]; lay4[:src.shape[0], :src.shape[1]] = src; g[full] = base[full][:, :3]
        lily = (g[..., 1].astype(int) > g[..., 2].astype(int) + 20) & full; wt = full & ~nd.binary_dilation(lily)
        for lo, col in ((9, '4490ce'), (5, '58a4da'), (2.4, '7cbce4')): g[wt & (near < lo * (.9 + .9 * a)) & (b + a > .15) & (X + Y > px + py + 40)] = K.rgb(col)
        up = full & ~np.roll(full, 1, 0); g[(up | np.roll(up, 1, 0)) & full & ~lily] = K.rgb('1f4c80'); g[np.roll(up, 2, 0) & full & (b > 0) & ~lily] = K.rgb('28609c')
        s.water = wt; s.near = near; i = 0
        for x, y in K.spots((far > 0) & (far < 7) & lush, 46, 12, 9):                                      # plants and small stones over the edge
            i += 1
            if i % 5 == 0: K.pebble(g, int(x), int(y), int(r.integers(6, 11)), K.ramp('2c3650 4a5878 6c7e9c 94a4bc c0ccd8') if i % 2 else G.STONE, i, K.rgb('8a6a40'))
            else: tuft(g, int(x), int(y) + 2, int(r.integers(11, 20)), G.GREEN if i % 3 else K.ramp('2a4a2c 3c6c38 5a8c40 84ac4c b4cc68'), i)
        for x, y in K.spots(lush & (far > 8), 60, 13, 14) + K.spots((out > 0) & (out < 9), 26, 14, 16): tuft(g, int(x), int(y), int(r.integers(9, 17)), G.GREEN if r.random() < .6 else G.GRASS, int(x * 7 + y))
        s.water &= (g == np.where(full[..., None], g, 0)).all(-1) & (g[..., 2] > g[..., 0].astype(int) + 40)
        # litter and marks in the open sand
        for k, n, sd in (('dents', 12, 7), ('cracks', 9, 1), ('bones', 5, 2), ('pebbles', 16, 3), ('chips', 7, 4), ('tufts', 7, 6)): G.litter(g, k, free, 5 + sd * 13, n, 40)
        for pts in ([(300, 1004 + D), (286, 1020 + D), (292, 1042 + D), (280, 1056 + D)], [(46, 596 + D), (60, 584 + D), (90, 588 + D), (112, 572 + D)]):   # a lizard went by: two rows of dots and a tail's line
            C = K.curve(pts)
            for j in range(0, len(C) - 2, 1):
                x, y = C[j].astype(int); n_ = C[j + 1] - C[j]; n_ = np.array([-n_[1], n_[0]]) / (np.hypot(*n_) + 1e-6)
                if (j // 5) % 2 == 0 and 0 <= x < W: g[y, x] = G.SAND[2]
                if j % 7 in (0, 1): q = (C[j] + n_ * (4 if j % 14 < 7 else -4)).astype(int); 0 <= q[0] < W - 1 and g[q[1], q[0]:q[0] + 2].__setitem__(slice(None), G.SAND[1])
        s.g = g; s.still = Room(g, P); s.stand(); s.C, s.F = s.still.shadows()
        her = minifig.away('her'); s.her = [person(q, minifig.FOOT) for q in her]; m = minicast.make('sand'); s.man = person(m, np.where((m[..., 3] > 0).any(1))[0].max() + 1)
    def stand(s):
        r, P = s.still, s.P; ox, oy = s.ox, s.oy; at = r.put; put = lambda n, x, y, **k: r.put(n, x, y + D, **{**k, **({'z': k['z'] + D} if 'z' in k else {})}); home = lambda n, **k: (lambda c: at(n, c['home'][0] + ox + c['ax'], c['home'][1] + oy + c['ay'], **k))(P[n][1])
        for n in 'palm-tall palm-lean palm-wide palm-young palm-small bush-big bush-left bush-reedy bush-small stone-blue-1 stone-blue-2 stone-blue-3 stone-blue-4 stone-blue-5 stone-blue-6 log'.split(): home(n)
        for n, x, y in (('reeds-1', 128 + ox, 256 + oy), ('reeds-3', 140 + ox, 262 + oy), ('reeds-2', 222 + ox, 255 + oy), ('reeds-3', 148 + ox, 160 + oy), ('reeds-2', 186 + ox, 156 + oy), ('reeds-1', 170 + ox, 152 + oy), ('reeds-3', 243 + ox, 166 + oy), ('agave', 206 + ox, 280 + oy)): at(n, x, y, cast=0, foot=False)
        # the ruined court
        for i, x in enumerate(range(24, 192, 24)):
            if i != 3: put('wall-run-%d' % (i % 3 + 1) if i else 'wall-end-left', x + 12, 118, cast=.5)
        for i, x in enumerate((24, 48, 72, 144, 168)): put(('wall-end-left', 'wall-run-2', 'wall-end-right', 'wall-end-left', 'wall-end-right')[i], x + 12, 214, cast=.5)
        [put('wall-down', 182, y, cast=0, foot=False, z=y - 1) for y in (142, 166, 190)]; put('column-1', 38, 124); put('column-broken', 104, 122); put('column-2', 182, 124); put('column-stump', 140, 158); put('column-fallen-1', 24, 240); put('column-fallen-2', 134, 240)
        for n, x, y in (('rubble-1', 60, 150), ('rubble-3', 84, 160), ('rubble-7', 156, 190), ('rubble-4', 50, 186), ('rubble-6', 170, 148), ('tuft-6', 38, 158), ('tuft-4', 124, 138), ('tuft-5', 66, 234), ('tuft-3', 178, 240), ('rubble-1', 10, 196)): put(n, x, y, cast=.4)
        put('jar_tall', 66, 132); put('bowl', 146, 178, cast=.3)
        # the way on: a wall, a gate and the sandstone stairs up to it
        for x in (0, 72, 144): at('wall_3', x + 14, 172, foot=False, cast=0)
        at('gate', 244, 176, cast=.5, foot=False); at('stairs_up', 244, 306, z=180, cast=.5, foot=False, kind='strip'); at('pillar', 180, 200); at('pillar', 308, 200); at('jar_round', 158, 196); at('palm2', 40, 214); at('bush', 100, 196)
        # rocks that close the sides
        for n, x, y in (('cliff-foot', 328, 92), ('rock_stack', 320, 152), ('boulder-10', 130, 68), ('boulder-3', 330, 262), ('boulder-2', 298, 232), ('boulder-1', 332, 470), ('boulder-5', 336, 512), ('boulder-4', 330, 902), ('boulder-10', 284, 892), ('boulder-3', 10, 884), ('boulder-5', 18, 1050), ('boulder-2', 58, 1052), ('boulder-6', 330, 1044)): put(n, x, y)
        put('head', 64, 806, cast=0, foot=False)
        # the camp
        put('rug', 252, 768, flat=True); put('tent', 254, 716, cast=.7, foot=False)
        for n, x, y in (('crate', 172, 716), ('crate-low', 182, 740), ('barrel-1', 334, 738), ('barrel-2', 312, 752), ('jar-teal', 208, 744), ('sack-plum', 290, 738), ('basket', 294, 768), ('sack-teal', 330, 772)): put(n, x, y, cast=.6)
        # bones of something large
        bx, by = -120, 352 + D
        for n in 'rib-5 rib-4 rib-3 rib-2 rib-1 rib-stub bone-bent bone-hook bone-long skull bone-bit-1 bone-bit-2 bone-bit-3 bone-bit-4 bone-bit-6 bone-bit-8'.split(): c = P[n][1]; at(n, c['home'][0] + bx + c['ax'], c['home'][1] + by + c['ay'], foot=n == 'skull')
        for n, x, y in (('cactus-2', 310, 1018), ('cactus-flower-1', 330, 858), ('cactus-1', 306, 414), ('cow_skull', 158, 548), ('tuft-7', 208, 592), ('tuft-8', 178, 630), ('tuft-1', 254, 886), ('tuft-7', 310, 340), ('tuft-5', 200, 270), ('tuft-7', 276, 1040), ('tuft-1', 150, 1042), ('pebbles-3', 46, 522), ('pebbles-6', 206, 890), ('pebbles-1', 306, 302), ('pebbles-2', 176, 60)): put(n, x, y, cast=.5, kind='low' if n == 'cow_skull' else None)
    def moving(s, t, her=None):
        """Who and what moves, at moment t (a tenth of a second each). her: (x, y, which step)."""
        r = Room(s.g, s.P); put = lambda n, x, y, **k: r.put(n, x, y + D, **k); b = 10 if her else 1
        put('fire-%d' % (t // 2 % 4), 296, 822, cast=0); put('whirl-%d' % (t % 6), 74, 650, cast=0, foot=False)
        x, y, i = her or (138, 742 + D, 2); r.put('her', x, y, **s.her[i % 8]); put('merchant', 234, 838, **s.man)
        u = t % 56; w = u if u < 28 else 56 - u; mx = 64 + w * 2.6; put('mummy-%s-%d' % ('right' if u < 28 else 'left', t % 8), mx, 206)
        put('scorpion-left-%d' % (t % 6 if t % 30 < 12 else 0), 290, 562); put('snake-right-%d' % (t % 8), 106, 862); put('lizard-down-%d' % (t % 8 if t % 40 < 16 else 0), 290, 932); put('vulture-left-%d' % (t % 6 if t % 34 < 6 else 0), 324, 236, foot=False, cast=0)
        for q in r.L: q['z'] = q['z'] + (60 if q['n'].startswith('vulture') else 0)
        return r
    def glints(s, g, t):
        r = np.random.default_rng(77); k = 0
        for x, y in K.spots(s.water & (s.near > 4), 13, 78, 17):                                     # sparkles in loose groups that come and go
            k += 1
            if (k + t // 3) % 4 == 0: r.integers(0, 9, 12); continue
            for _ in range(4):
                a, b, l = int(x + r.integers(-7, 8)), int(y + r.integers(-3, 4)), int(r.integers(1, 5))
                if 0 <= b < H and 0 <= a and a + l < W and s.water[b, a:a + l].all(): g[b, a:a + l] = K.rgb('eef8fc') if l < 3 else K.rgb('9cd0ec')
    def at(s, t=0, her=None):
        r = s.moving(t, her); g = s.g.copy(); s.glints(g, t); C, F = r.shadows(); L = s.still.L + r.L
        for q in L:
            if q['flat']: lay(g, q['o'], q['x'], q['y'])
        g = K.shade(g, C | s.C, F | s.F)
        for q in sorted((q for q in L if not q['flat']), key=lambda q: q['z']): lay(g, q['o'], q['x'], q['y'])
        return g
if __name__ == '__main__':
    o = Desert().at(); k = int(sys.argv[2]) if len(sys.argv) > 2 else 2; y0, y1 = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (0, H); big(o[y0:y1], k).save(sys.argv[1])

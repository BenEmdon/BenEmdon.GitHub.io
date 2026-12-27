"""The desert as a room: python3 desert_room.py OUT.png [scale] [y0 y1 of the view]"""
from roomkit import *
import desert_ground as G, minifig, minicast
W, H, D = 336, 1190, 134
def build(t=0):
    P = pieces('desert-places', 'desert-pieces', 'desert-walkers'); P.update({'whirl-%d' % i: (np.dstack([np.clip(P['whirl-%d' % i][0][..., :3] * (.93, .89, .84), 0, 255).astype(np.uint8), P['whirl-%d' % i][0][..., 3]]), P['whirl-%d' % i][1]) for i in range(6)}); P['head'] = pieces('desert-places')['statue']; g = G.sand(W, H, 5); Y, X = np.mgrid[:H, :W]
    way = [(x, y + D) for x, y in [(272, 1080), (262, 990), (240, 905), (178, 838), (144, 776), (138, 690), (152, 610), (214, 545), (262, 470), (272, 380), (252, 300), (228, 230), (244, 150), (244, 60)]]
    g, road = G.road(g, way, 46, 5); free = ~nd.binary_dilation(road, iterations=8); free[:310, :] = False
    def no(m, n=3): nonlocal free; free &= ~nd.binary_dilation(m, iterations=n)
    g, q = G.paving(g, (18, 92 + D, 178, 190 + D), 4); no(q, 1)
    g, q = G.worn(g, 252, 742 + D, 88, 46, 3); no(q, 2)
    r = Room(g, P); put = lambda n, x, y, **k: r.put(n, x, y + D, **{**k, **({'z': k['z'] + D} if 'z' in k else {})}); at = r.put
    # the oasis, set as it lies in the picture
    ox, oy = -52, 218 + D; home = lambda n, dx=0, dy=0, **k: (lambda c: at(n, c['home'][0] + ox + dx + c['ax'], c['home'][1] + oy + dy + c['ay'], **k))(P[n][1])
    pond = np.zeros((H, W), bool); c = P['pond-0'][1]; spot(pond, P['pond-0'][0][..., 3] > 0, c['home'][0] + ox, c['home'][1] + oy)
    lush = K.rag((1 - np.hypot((X - (170 + ox)) / 128, (Y - (190 + oy)) / 98)) * 98, 21, 9, 4) > 0; no(lush, 2); n = K.hills(H, W, 16, 33) + .5 * K.hills(H, W, 7, 34); T = K.ramp('8a7430 a4863a c4a24a b0a048 9c9a44 84903f'); k = np.clip(2 + np.digitize(n - np.hypot((X - (170 + ox)) / 128, (Y - (190 + oy)) / 98) * 1.6 + 1.1, [-.5, 0, .5]), 2, 5); g[lush] = T[k[lush]]; K.lip(g, lush, (T[0], T[1], G.SAND[5]), 8)
    rr = np.random.default_rng(4)
    for x, y in K.spots(lush & ~nd.binary_dilation(pond, iterations=5), 150, 12, 7): K.tuft(g, x, y, int(rr.integers(8, 17)), G.GREEN if rr.random() < .7 else G.GRASS, int(x * 7 + y), None)
    home('pond-%d' % (t // 8 % 4), flat=True); po = r.L[-1]; o_ = po['o'].copy(); in_ = nd.distance_transform_edt(np.pad(o_[..., 3] > 0, 1))[1:-1, 1:-1]; r2 = np.random.default_rng(77)
    for i in range(70):                                              # glints, most of them near the edge; a third of them out at any one time
        x, y, l = int(r2.integers(8, 142)), int(r2.integers(8, 128)), int(r2.integers(1, 5))
        if in_[y, x] > 8 and (in_[y, x] < 30 or i % 4 == 0) and (i + t // 8) % 3: o_[y, x:x + l, :3] = (210, 236, 248) if i % 3 else (122, 184, 226)
    po['o'] = o_
    for n in 'palm-tall palm-lean palm-wide palm-young palm-small bush-big bush-left bush-reedy bush-small stone-blue-1 stone-blue-2 stone-blue-3 stone-blue-4 stone-blue-5 stone-blue-6 log'.split(): home(n)
    for n, x, y in (('reeds-1', 128 + ox, 256 + oy), ('reeds-2', 222 + ox, 255 + oy), ('reeds-3', 148 + ox, 160 + oy), ('reeds-2', 186 + ox, 156 + oy), ('reeds-1', 170 + ox, 152 + oy)): at(n, x, y)
    # the ruined court
    for i, x in enumerate(range(24, 192, 24)):
        if i not in (3,): put('wall-run-%d' % (i % 3 + 1) if i else 'wall-end-left', x + 12, 118, cast=.5)
    for i, x in enumerate((24, 48, 72, 144, 168)): put(('wall-end-left', 'wall-run-2', 'wall-end-right', 'wall-end-left', 'wall-end-right')[i], x + 12, 214, cast=.5)
    [put('wall-down', 182, y, cast=0, foot=False, z=y - 1) for y in (142, 166, 190)]; put('column-1', 38, 124); put('column-broken', 104, 122); put('column-2', 182, 124); put('column-stump', 140, 158); put('column-fallen-1', 24, 236); put('column-fallen-2', 122, 238)
    for n, x, y in (('rubble-1', 60, 150), ('rubble-3', 84, 168), ('rubble-5', 118, 178), ('rubble-7', 158, 184), ('rubble-2', 100, 146), ('rubble-4', 66, 186), ('rubble-6', 170, 148), ('tuft-6', 52, 172), ('tuft-4', 124, 138), ('tuft-5', 92, 222), ('tuft-3', 160, 234), ('rubble-1', 12, 200)): put(n, x, y, cast=.4)
    put('jar_tall', 60, 134); put('bowl', 146, 178, cast=.3)
    # the way on: a wall, a gate and the sandstone stairs up to it
    for x in (0, 72, 144): at('wall_3', x + 14, 172, foot=False, cast=.5)
    at('gate', 244, 176, cast=.5); at('stairs_up', 244, 306, z=180, cast=.35, foot=False); at('pillar', 180, 200); at('pillar', 308, 200); at('jar_round', 158, 196); at('palm2', 40, 214); at('bush', 100, 196)
    # rocks that close the sides
    for n, x, y in (('cliff-foot', 326, 92), ('boulder-6', 326, 204), ('rock_stack', 318, 150), ('boulder-10', 128, 68), ('boulder-3', 330, 262), ('boulder-2', 296, 236), ('boulder-9', 300, 176), ('boulder-1', 330, 470), ('boulder-5', 328, 520), ('boulder-10', 292, 520), ('boulder-4', 330, 902), ('boulder-10', 288, 896), ('boulder-3', 10, 876), ('boulder-5', 18, 1052), ('boulder-2', 56, 1052), ('boulder-6', 330, 1040)): put(n, x, y)
    # the old head in the sand
    q_ = put('head', 68, 806, cast=0, foot=False); o_ = q_['o'].copy(); yy, xx = np.where(o_[..., 3] > 0); w_ = [(0 <= x + q_['x'] < W) and road[y + q_['y'], x + q_['x']] for y, x in zip(yy, xx)]; o_[yy[w_], xx[w_], 3] = 0; q_['o'] = o_
    # the camp
    put('rug', 252, 768, flat=True); put('tent', 254, 716); put('wagon', 318, 838, cast=.8) if 0 else None
    for n, x, y in (('crate', 176, 722), ('crate-low', 184, 744), ('barrel-1', 334, 736), ('barrel-2', 316, 752), ('jar-teal', 206, 742), ('jar-brown', 194, 760), ('sack-plum', 296, 744), ('basket', 304, 762), ('pouch-plum', 216, 752), ('sack-teal', 330, 768)): put(n, x, y, cast=.6)
    put('fire-%d' % (t // 4 % 4), 284, 812, cast=0)
    # bones of something large
    bx, by = -120, 352 + D; bone = lambda n: (lambda c: at(n, c['home'][0] + bx + c['ax'], c['home'][1] + by + c['ay'], cast=.35, foot=False))(P[n][1]); q = K.rag((1 - np.hypot((X - 118) / 116, (Y - 962 - D) / 74)) * 74, 5, 5, 3) > 0; no(q, 0)
    for n in 'rib-5 rib-4 rib-3 rib-2 rib-1 rib-stub bone-bent bone-hook bone-long skull bone-bit-1 bone-bit-2 bone-bit-3 bone-bit-4 bone-bit-6 bone-bit-8'.split(): bone(n)
    put('whirl-%d' % (t // 3 % 6), 74, 656, cast=0, foot=False)
    for n, x, y in (('cactus-2', 306, 1010), ('cactus-flower-1', 330, 860), ('cactus-1', 316, 640), ('cactus-flower-2', 292, 650), ('cow_skull', 112, 548), ('tuft-7', 206, 590), ('tuft-8', 174, 626), ('tuft-2', 104, 846), ('tuft-1', 214, 850), ('tuft-7', 312, 420), ('tuft-5', 196, 268), ('tuft-2', 280, 610), ('tuft-7', 288, 1020), ('tuft-1', 150, 1040), ('pebbles-3', 64, 572), ('pebbles-5', 226, 616), ('pebbles-6', 196, 880), ('pebbles-1', 304, 330), ('pebbles-2', 176, 60)): put(n, x, y, cast=.5)
    for k, n, sd in (('dents', 7, 7), ('cracks', 7, 1), ('bones', 3, 2), ('pebbles', 13, 3), ('chips', 6, 4), ('tufts', 8, 6)): G.litter(g, k, free, 5 + sd * 13, n, 44)
    # who's there
    her = person(minifig.away('her')[(t // 2) % 8], minifig.FOOT); put('her', 138, 742 - t, **her)
    m = minicast.make('sand'); put('merchant', 212, 806, **person(m, np.where((m[..., 3] > 0).any(1))[0].max() + 1))
    put('mummy-down-%d' % (t // 3 % 8), 92, 206, z=230); put('scorpion-left-%d' % (t // 2 % 6), 262, 520); put('snake-right-%d' % (t // 3 % 8), 258, 372); put('vulture-left-0', 322, 236, z=300); put('lizard-down-%d' % (t // 3 % 8), 292, 936)
    for t_ in r.L:                                                # the stairs' line no heavier than anybody else's
        if t_['n'] == 'stairs_up': o_ = t_['o'].copy(); d_ = (o_[..., :3].sum(-1) < 150) & (o_[..., 3] > 0); o_[d_, :3] = (88, 48, 36); t_['o'] = o_
    return r
if __name__ == '__main__':
    r = build(); o = r.draw(); k = int(sys.argv[2]) if len(sys.argv) > 2 else 2; y0, y1 = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (0, H); big(o[y0:y1], k).save(sys.argv[1]); np.save('/tmp/desert.npy', o)

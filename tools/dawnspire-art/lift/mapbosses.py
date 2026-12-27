"""Bosses on the map, by hand after the lift: the artist's small ones (32) in the colours and with the faces they have in a fight (36), and the drawn ones gone over at this size."""
from bosses import *
def rim_(o, c='241f2b'): o = o.copy(); o[edge(o[..., 3] > 0)] = hexc(c); return o
def kings_m():
    o = his('twokings'); r, g, b = ch(o); on = o[..., 3] > 0; H, W = on.shape; Y, X = np.mgrid[0:H, 0:W]
    blue = on & (b > r + 30); blue = nd.binary_closing(np.pad(blue, 3), iterations=2)[3:-3, 3:-3] & on; left = np.where(blue, X, 999).min(1); blue |= on & (X >= np.minimum(left - 1, 999)[:, None]); dark = on & (light(o) < 16)
    o = inkby(o, blue & ~dark, '2a3548', '3d4b60', '566680', '566680', '7789a0', 'a0b0c0', 'cad6dc', lo=2, hi=99.5); o = inkby(o, on & ~blue & ~dark, '5c3418', '8a5424', '8a5424', 'b57c34', 'b57c34', 'd4a24c', 'd4a24c', 'e8c878', lo=2, hi=99.9); o[dark] = hexc('241f2b')
    e = edge(np.pad(on, 1))[1:-1, 1:-1] | (blue & nd.binary_dilation(on & ~blue)); o[e] = hexc('241f2b')
    for x, d, m, l, w in ((13, '5c3418', '8a5424', 'e8c878', 'fff4b0'), (44, '1b2433', '3d4b60', 'a0b0c0', 'e4e0d2')): # their faces from the fight, carved in the block under the crown
        rows(o, x, 13, ['dd            dd', ' ddd   ll   ddd ', ' mdddd ll dddd m', ' lwwwd ll dwwwl ', '  mddm lm mddm  ', '  l   mllm   l  ', '  lm  dddd  ml  ', '   ldddddddd l  ', '   dd  ll  dd   ', '    m      m    '], d=d, m=m, l=l, w=w)
    return o
def straw_m():
    o = his('strawking'); L = light(o); r, g, b = ch(o); on = o[..., 3] > 0; H, W = on.shape; Y, X = np.mgrid[0:H, 0:W]; straw = on & (g > 105) & (r > b + 50) & (L > 50); dark = on & (L < 17); cloth = on & ~straw & ~dark
    o = inkby(o, straw, '63402c', '8f7a5e', 'b59c78', 'b59c78', 'd3bd94', lo=2, hi=98); o = inkby(o, cloth, '2b1a18', '452b22', '452b22', '63402c', '6b5a48', lo=3, hi=98); o[dark] = hexc('17131c')
    f = np.hypot((X - 50.5) / 9.6, (Y - 30) / 8.8) < 1; o[f] = hexc('8f7a5e'); o[f & (X + Y * .4 < 60)] = hexc('b59c78'); o[f & (np.hypot((X - 49.5) / 9.6, (Y - 29) / 8.8) > 1)] = hexc('63402c')
    rows(o, 41, 25, ['  kkkk    kkkk  ', ' kkkkkk  kkkkkk ', ' kkoykk  kkoykk ', ' kkyokk  kkyokk ', '  kkkk dd kkkk  ', '       dd       ', '                ', '  k  k     k  k ', '  kkkkk k kkkk  ', '  k  kkkkkk  k  ', '     k  k  k    '], k='17131c', d='63402c'); return o
def mill_m():
    """The one from the fight, taken down: sails that cross at a hub, twice as high as a hut. The hub, the teeth and the spars by hand."""
    o = front('mill', 104); H, W = o.shape[:2]; on = o[..., 3] > 0; Y, X = np.mgrid[0:H, 0:W]; k = 104 / 202.; cx, cy = R(91.5 * k) + 1, R(88 * k) + 1
    for d in (1, -1):   # the four spars, two dots of wood with a dark side
        for t in range(-44, 45):
            x, y = cx + t, cy + R(d * t * .93)
            if 0 <= x < W and 0 <= y < H - 14 and on[y, x] and abs(t) > 4: o[y, x] = hexc('855a3a'); o[min(H - 1, y + 1), x] = hexc('2b1a18')
    rows(o, cx - 4, cy - 4, ['  kkkkk  ', ' kjiihhk ', 'kjkkkkkhk', 'kikmmmkhk', 'kikmnmkhk', 'kikmmmkhk', 'khkkkkkgk', ' khhhggk ', '  kkkkk  '], g='35323f', h='4b4a58', i='656674', j='a5a6a6', m='a67a50', n='452b22')
    mx, my = cx, R(146 * k); e = np.hypot((X - mx) / 14.2, (Y - my) / 12.6); mouth = (e < 1) & on & (Y < H - 8); o[mouth] = hexc('17131c'); ring = (e >= 1) & (e < 1.17) & on & (Y > my - 4); o[ring] = hexc('6b5a48'); o[ring & (X < mx)] = hexc('8f7a5e')
    for x, y, h in ((-9, -7, 4), (-4, -10, 5), (2, -10, 5), (7, -7, 4), (-8, 3, 4), (-3, 5, 5), (2, 5, 5), (7, 3, 4)): o[my + y:my + y + h, mx + x:mx + x + 3] = hexc('d3bd94'); o[my + y:my + y + h, mx + x + 2] = hexc('8f7a5e')
    return trim(tidy(o))
def umber_m():
    """On a dark floor: his coat a tone up, the light of his own flame down his front, and a pale line along his hair and back so he stands off it."""
    o = front('umber', 64); H, W = o.shape[:2]; on = o[..., 3] > 0; Y, X = np.mgrid[0:H, 0:W]; L = light(o); coat = on & (Y > 20) & (chroma(o) < 16) & (L > 8) & (L < 40)
    v = o[..., :3].astype(float); o[coat, :3] = np.clip(v[coat] * 1.34 + 9, 0, 255).astype(np.uint8); inner = nd.binary_erosion(on); up = inner & ~np.roll(inner, 1, 0) | inner & ~np.roll(inner, -1, 1); rim = up & (Y > 1); o[rim & (Y < 24) & (X > 17)] = hexc('e4e0d2'); o[rim & (Y >= 24) & (X > 24)] = hexc('84868f')
    fr = inner & ~np.roll(inner, 1, 1) & (Y > 32); o[fr] = hexc('cf7460'); return o
def tangle_m():
    o = his('tangle'); L = light(o); on = o[..., 3] > 0; dark = on & (L < 15); o = inkby(o, on & ~dark, '18261f', '18261f', '263d2c', '3a5a38', '567a48', '7c9c5c', lo=3, hi=99); o[dark] = hexc('17131c'); return map_eyes('tangle', o)

def asker_m():
    """Taken down from the fight, then the stone gone over: its specks out, three real cracks and chipped edges in."""
    from sculpt import bez
    o = front('asker', 72); H, W = o.shape[:2]; on = o[..., 3] > 0; Y, X = np.mgrid[0:H, 0:W]; dark = on & (light(o) < 26) & ~edge(on) & (X > 50); l, n = nd.label(dark, np.ones((3, 3))); z = np.bincount(l.ravel()); lone = dark & (z[l] < 7)
    if lone.any(): i = nd.distance_transform_edt(~(on & ~dark), return_distances=False, return_indices=True); o[lone] = o[i[0], i[1]][lone]
    for pts in (((62, 30), (60, 36), (63, 41), (61, 47)), ((63, 41), (67, 43)), ((82, 32), (85, 38), (83, 44), (87, 50)), ((85, 38), (89, 37)), ((96, 40), (93, 46), (95, 53)), ((44, 52), (41, 56), (42, 61))):
        P = [(R(x), R(y)) for (x0, y0), (x1, y1) in zip(pts, pts[1:]) for t in np.linspace(0, 1, 12) for x, y in ((x0 + (x1 - x0) * t, y0 + (y1 - y0) * t),)]
        for x, y in P:
            if 0 < x < W - 1 and on[y, x] and on[y, x + 1]: o[y, x + 1] = hexc('dcc096')
        for x, y in P:
            if 0 < x < W and on[y, x]: o[y, x] = hexc('452b22')
    return o

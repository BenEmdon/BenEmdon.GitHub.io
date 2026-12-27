"""His own close-ups, lifted at one head size and stood on the same guide lines."""
import busts, pickle, os
from portrait import *
from busts import BOX, TALL, clean, hue
#          sheet, i, how much bigger or smaller than before, eye row, chin row and middle of the face in the old drawing, turned over
SPOT = {'hero-her': ('01', 1.0, 31, 47, 0), 'hero-him': ('07', .89, 36, 35, 0), 'becalyn': ('09', 1.0, 34, 42, 0), 'baker': ('18', .87, 48, 48, 0), 'innkeeper': ('19', .87, 43, 27, 1), 'lampsister': ('20', .87, 42, 29, 1),
    'smith': ('12.0', .86, 39, 42, 0), 'osk': ('12.1', .93, 42, 23, 1), 'old-knight': ('12.2', .86, 37, 25, 1), 'peddler': ('12.3', .86, 43, 30, 1), 'hat-seller': ('14', 1.1, 43, 32, 1), 'moth-seller': ('15', 1.13, 46, 35, 1), 'witch': ('16', 1.05, 46, 40, 1), 'cook': ('17', 1.1, 46, 35, 1),
    'wizard': ('51', .88, 47, 38, 1), 'guard-sword': ('21', .95, 44, 37, 0), 'guard-halberd': ('22', 1.0, 48, 32, 0), 'guard-archer': ('23', .92, 38, 40, 0), 'guard-torch': ('24', .92, 45, 30, 0)}
def one(n, i, f):
    bad = clean(n, 23 if n == '12' else 19.5) if n in ('12', '14') else None; o = redot(n, BOX[n][i], tall=TALL.get(n, 88) * f, solo=True, k=44); o = rimfix(o, **({'bad': bad} if bad else {}))
    if n != '14':
        L = lab(o[..., :3]); q = (o[..., 3] > 0) & (np.abs((hue(L) + 28 + 180) % 360 - 180) < 13) & (np.hypot(L[..., 1], L[..., 2]) > (17 if n == '12' else 12))
        for y, x in zip(*np.where(q)):
            a = o[max(0, y - 1):y + 2, max(0, x - 1):x + 2].reshape(-1, 4); k = q[max(0, y - 1):y + 2, max(0, x - 1):x + 2].reshape(-1); a = a[(a[:, 3] > 0) & ~k]
            if len(a): o[y, x, :3] = a[a[:, :3].sum(1).argmin(), :3]
            else: o[y, x] = 0
    return trim(tidy(o))
def place(k):
    f = f'/tmp/scenes_pl_{k}_{abs(hash(str(SPOT[k]))) if 0 else "".join(c for c in str(SPOT[k]) if c.isalnum())}.pkl'
    if os.path.exists(f): return pickle.load(open(f, 'rb'))
    n, z, e, cx, fl = SPOT[k]; n, i = (n.split('.') + ['0'])[:2]; o = one(n, int(i), z); q = np.zeros((H + 20, W, 4), np.uint8); x0 = int(round(50 - cx * z)); y0 = int(round(46 + 20 - e * z))
    if n == '01': o = busts.trim(o)
    for y in range(o.shape[0]):
        for x in range(o.shape[1]):
            if o[y, x, 3] and 0 <= y + y0 < H + 20 and 0 <= x + x0 < W: q[y + y0, x + x0] = o[y, x]
    if fl: q = q[:, ::-1]; q = np.roll(q, 0, 1)
    pickle.dump(q, open(f, 'wb')); return q

# ---- the hand's pass: flat skin, new eyes and mouths, clothes that go on to the bottom edge
BL = '5c3418 8a5424 b57c34 d4a24c e8c878'; BLF = '8a5424 b57c34 d4a24c e8c878 f4e2ae'; CREAM = 'sand:1:6'
def tint(o, m, to, spread=(3, 97), li=None):
    """Whatever is under the mask, on a ramp by how light it was."""
    m = m & (o[..., 3] > 0); L = lab(o[..., :3])[..., 0]
    if li: m &= (L >= li[0]) & (L <= li[1])
    if not m.any(): return o
    lo, hi = np.percentile(L[m], spread); put(o, m, np.clip((L - lo) / max(hi - lo, 1), 0, .999), to); return o
def skinof(o, poly, skin, neck=None):
    """The face, flat, with a shade down its far side and under the fringe."""
    k = SKINS[skin]; m = area(poly) & (o[..., 3] > 0) | (area(poly) & (Y > 40)); o[..., 3][m] = 255; o[..., :3][m] = hexc(k[4])[:3]; e = nd.distance_transform_edt(np.pad(m, 1))[1:-1, 1:-1]; cx = X[m].mean()
    o[..., :3][m & (X > cx + 5) & (e < 3.2) & (Y > 40)] = hexc(k[3])[:3]; o[..., :3][m & (Y > 58) & (e < 2.4)] = hexc(k[3])[:3]; up = np.zeros_like(m); up[2:] = m[2:] & ~m[:-2]; o[..., :3][up & (Y < 46)] = hexc(k[3])[:3]; return m
def wipe(o, x0, x1, y0=40, y1=51, dark=34):
    """What's left of the old lashes beside the new face goes to whatever is next to it."""
    for _ in range(6):
        L = lab(o[..., :3])[..., 0]; b = (L < dark) & (o[..., 3] > 0) & (X >= x0) & (X < x1) & (Y >= y0) & (Y < y1); q = o.copy()
        for y, x in zip(*np.where(b)):
            r = o[y - 1:y + 2, x - 1:x + 2].reshape(-1, 4); k = (r[:, 3] > 0) & ~b[y - 1:y + 2, x - 1:x + 2].ravel()
            if k.sum() > 1: u, c = np.unique(r[k][:, :3], axis=0, return_counts=True); q[y, x, :3] = u[c.argmax()]
        o[...] = q
    return o
def neckof(o, skin, x0, x1, y0=61, y1=74, cx=50):
    k = SKINS[skin]; m = (X >= x0) & (X <= x1) & (Y >= y0) & (Y < y1); o[..., 3][m] = 255; o[..., :3][m] = hexc(k[3])[:3]; o[..., :3][m & ((Y < y0 + 5 + (cx - X) * .12) | (X > x1 - 2))] = hexc(k[2])[:3]; o[..., :3][m & ((X == x0) | (X == x1))] = hexc(k[1])[:3]; return o
def scarf(o, cx, y, to, w=11, tails=1):
    strand(o, [(cx - w, y - 4), (cx - w * .5, y + 1), (cx + 1, y + 3), (cx + w * .6, y + 1), (cx + w, y - 4)], (2, 3, 3.4, 3, 2), to, .56)
    if tails: strand(o, [(cx + 1, y + 4), (cx + 7, y + 10), (cx + 9, y + 17)], (1.6, 3.6, 1), to, .5); strand(o, [(cx + 1, y + 4), (cx - 3, y + 11), (cx - 2, y + 19)], (1.6, 3.8, 1), to, .6)
    blob(o, ((X - cx - 1) / 3.6) ** 2 + ((Y - y - 4) / 3.2) ** 2 <= 1, to, .7)
def locks(o, ls, to, **k):
    for p, w in ls: strand(o, p, w, to, k.get('base', .56), k.get('band'))
def lower(o, n, top, bot):
    """A hat a few rows shorter: rows taken out evenly between top and bot, everything above comes down."""
    r = np.linspace(top, bot, n + 2)[1:-1].round().astype(int); q = np.delete(o, r, 0); return np.vstack([np.zeros((n, W, 4), np.uint8), q])
def narrow(o, cols, y1):
    """The near end of a brim a few columns shorter."""
    q = o.copy(); t = np.delete(o[:y1], cols, 1); q[:y1] = np.concatenate([np.zeros((y1, len(cols), 4), np.uint8), t], 1); return q
def base(k, hat=None, brim=None):
    o = place(k).copy()
    if hat: o = lower(o, *hat)
    o = o[20:]
    if brim: o = narrow(o, *brim)
    return o
def whole(o):
    l, n = nd.label(o[..., 3] > 0, np.ones((3, 3))); z = nd.sum(o[..., 3] > 0, l, range(n + 1)); o[z[l] < 16] = 0; return o
def done(o, F, keep=None): return quiet(settle(calm(finish(whole(o))))), F

def hero_her():
    o = base('hero-her'); o[:20, 53:68][lab(o[:20, 53:68, :3])[..., 0] < 42] = 0; o = tidy(o); m = (Y < 92); L = lab(o[..., :3]); hair = (o[..., 3] > 0) & (hue(L) > 62) & (L[..., 0] > 30); hair |= (o[..., 3] > 0) & (Y > 62) & ((X < 36) | (X > 66)); tint(o, hair, '5c3418 8a5424 b57c34 d4a24c e8c878 f4e2ae', (2, 99))
    ear = area([(16, 37), (25, 40), (31, 47), (30, 53), (24, 50)], False) | area([(66, 44), (73, 40), (72, 47), (67, 53)], False); tint(o, ear & ~hair, '8a4a38 b87050 dc9a74 f0c09c'); neckof(o, 'warm', 43, 58)
    f = skinof(o, [(37, 42), (44, 42), (47, 39), (50, 37), (54, 32), (57, 30), (60, 32), (63, 38), (65, 45), (65, 50), (62, 56), (57, 62), (53, 64), (49, 63), (43, 58), (39, 53), (37, 48)], 'warm')
    torso(o, CREAM, top=73, wide=33, cx=51, base=.68); neckv = area([(43, 68), (59, 68), (62, 74), (51, 84), (40, 74)], False); put(o, neckv, .5, 'f0c09c f0c09c'); o[..., :3][neckv & (Y < 73)] = hexc('dc9a74')[:3]
    strand(o, [(40, 73), (45, 79), (52, 84), (58, 79), (62, 73)], (1.4, 1.6, 1.6, 1.6, 1.4), CREAM, .85)
    for sx in (-1, 1): strand(o, [(51 + sx * 14, 72), (51 + sx * 16, 82), (51 + sx * 15, 95)], (2, 2.4, 2.4), 'wood:0:5', .5)
    scarf(o, 51, 71, 'red:0:5')
    locks(o, [([(37, 52), (33, 64), (35, 76), (30, 92)], (2.6, 4.6, 4, 2)), ([(35, 58), (28, 70), (30, 82), (24, 94)], (2, 4, 3.6, 2)), ([(39, 60), (39, 70), (36, 82), (38, 94)], (1.4, 3, 2.6, 1.4)), ([(66, 52), (68, 64), (66, 76), (71, 92)], (2.4, 4.4, 4, 2)), ([(69, 60), (75, 70), (73, 82), (79, 94)], (2, 4, 3.4, 2))], BLF, base=.5)
    wipe(o, 34, 47); wipe(o, 54, 66)
    return done(o, Face('lady', '8a5424 b57c34 d4a24c', '2b1a18', '8a5424', 'warm', near=37, far=55, y=43, mouth=(52, 57), nose=(53, 51, ['.a', 'aa']), lip='8e2f32 cf7460', mouths=dict(flat='flat')))
def hero_him():
    o = base('hero-him'); L = lab(o[..., :3]); hair = (o[..., 3] > 0) & (Y < 63) & ((hue(L) > 66) | (L[..., 0] < 52)) & ~((X > 38) & (X < 60) & (Y > 44)); tint(o, hair, BL + ' f4e2ae', (2, 99)); o[62:] = 0
    ears = area([(31, 44), (37, 44), (38, 54), (33, 54)], False) | area([(61, 43), (67, 41), (67, 50), (62, 54)], False); tint(o, ears & ~hair, '8a4a38 b87050 dc9a74 f0c09c'); neckof(o, 'warm', 42, 57)
    skinof(o, [(37, 42), (44, 42), (47, 37), (49, 32), (53, 30), (57, 32), (60, 38), (62, 44), (62, 50), (60, 55), (56, 60), (52, 63), (47, 63), (43, 60), (39, 55), (37, 50)], 'warm'); bot = o[62:].copy()
    b = blank(); torso(b, CREAM, top=71, wide=40, base=.66); 
    for sg in (0, 1): p = [(39, 68), (47, 84), (46, 98), (20, 98), (21, 82), (29, 71)]; blob(b, area(p if not sg else mirror_(p), False), 'wood:0:5', .52 - .08 * sg)
    b[:62] = 0; m = b[..., 3] > 0; o[m] = b[m]; neckof(o, 'warm', 42, 57, 61, 72)
    for sg in (0, 1): p = [(40, 66), (47, 77), (39, 81), (32, 70)]; blob(o, area(p if not sg else mirror_(p), False), CREAM, .8 - .1 * sg)
    scarf(o, 50, 72, 'red:0:5', 8)
    return done(o, Face('man', '64202a 8a5424 d4a24c', '2b1a18', '8a5424', 'warm', near=37, far=54, y=43, mouth=(49, 58), rest='line', nose=(48, 50, ['..a', '.aa', 'aa.']), thick=True, lip='8a4a38 dc9a74', mouths=dict(line='line')))
def mirror_(p): return [(100 - x, y) for x, y in p]
def becalyn():
    o = base('becalyn'); L = lab(o[..., :3]); hh = hue(L); c = np.hypot(L[..., 1], L[..., 2]); hair = (o[..., 3] > 0) & (hh > 10) & (hh < 72) & (c > 5) & ((L[..., 0] < 66) & ((Y < 64) | (X < 36) | (X > 64)) | (np.abs(X - 50) > 20)) & ~((c > 11) & (hh > 66)); hair |= (o[..., 3] > 0) & (L[..., 0] < 33) & (hh > -20) & (hh < 80)
    tint(o, hair, '2b1a18 452b22 63402c 855a3a a67a50 c49c70', (4, 98)); neckof(o, 'fair', 43, 57, 62, 72)
    skinof(o, [(37, 44), (41, 41), (45, 37), (48, 31), (50, 29), (52, 31), (56, 38), (60, 41), (63, 45), (63, 50), (61, 56), (57, 61), (52, 64), (48, 64), (43, 61), (39, 56), (37, 50)], 'fair')
    torso(o, 'moss:0:4', top=74, wide=34); v = area([(42, 68), (58, 68), (62, 75), (50, 85), (38, 75)], False); put(o, v, .5, 'fbe0c4 fbe0c4'); o[..., :3][v & (Y < 72)] = hexc('f0c09c')[:3]; strand(o, [(37, 74), (44, 81), (50, 86), (56, 81), (63, 74)], (1.6,) * 5, GOLDR, .7); strand(o, [(50, 86), (50, 95)], (1.2, 1.2), GOLDR, .6)
    strand(o, [(43, 67), (47, 73), (50, 75), (53, 73), (57, 67)], (.6,) * 5, GOLDR, .7, line=False); stamp(o, 47, 75, ['..a..', '.aAa.', 'aAAAb', '.aAb.', '.a.b.'], dict(a='d4a24c', A='f4e2ae', b='8a5424'))
    q = [([(35, 50), (31, 62), (34, 74), (29, 92)], (2.6, 4.4, 4, 2)), ([(33, 58), (26, 70), (27, 82), (22, 94)], (2, 4, 3.8, 2)), ([(37, 62), (38, 72), (35, 83), (36, 95)], (1.4, 2.8, 2.6, 1.4))]
    locks(o, q + [(mirror_(p), w) for p, w in q], '2b1a18 63402c 855a3a a67a50 c49c70', band=(60, 9)); 
    for x in (33, 65): dots(o, ('d4a24c', x, 54, 2, 2), ('f4e2ae', x, 54, 1, 1), ('d4a24c', x, 57, 2, 3), ('8a5424', x + 1, 58, 1, 2))
    return done(o, Face('lady', '263d2c 567a48 7c9c5c', '2b1a18', '855a3a', 'fair', near=37, far=54, y=44, mouth=(50, 58), nose=(50, 53, ['a']), lip='8e2f32 e2a48c'))
GOLDR = 'gold:0:5'
def baker():
    o = base('baker'); L = lab(o[..., :3]); hh = hue(L); c = np.hypot(L[..., 1], L[..., 2]); hair = (o[..., 3] > 0) & (hh > 34) & (hh < 76) & (c > 6) & (L[..., 0] < 74) & (Y < 68); red = (o[..., 3] > 0) & (hh < 34) & (c > 9) & (X < 36); tint(o, hair & ~red, '2b1a18 452b22 63402c 855a3a a67a50 c49c70', (4, 98)); tint(o, red & (Y > 28), 'red:1:5'); o[66:, 36:] = 0; o[66:] = 0; o[60:, :26] = 0
    neckof(o, 'fair', 42, 55, 61, 74); torso(o, CREAM, top=72, wide=36, base=.7); ap = area([(37, 82), (63, 82), (66, 98), (34, 98)], False); blob(o, ap, 'wood:2:7', .72); c_ = area([(38, 69), (50, 76), (62, 69), (65, 74), (50, 82), (35, 74)], False); blob(o, c_, CREAM, .85, line='8f7a5e'); strand(o, [(36, 74), (43, 80), (50, 82), (57, 80), (64, 74)], (1, 1, 1.2, 1, 1), 'wood:1:5', .55)
    for x in (47, 53): strand(o, [(50, 82), (x, 85), (x + (x - 50) * .4, 89)], (.8, 1.2, .7), 'wood:1:5', .5)
    skinof(o, [(37, 45), (44, 44), (48, 41), (56, 40), (60, 43), (61, 48), (60, 53), (58, 58), (54, 61), (50, 62), (45, 61), (40, 57), (37, 52)], 'fair'); locks(o, [([(62, 46), (65, 54), (63, 63)], (2, 3, .8)), ([(35, 48), (36, 56), (38, 63)], (1.6, 2.4, .8))], '2b1a18 63402c 855a3a a67a50')
    ear = area([(26, 45), (32, 44), (33, 54), (28, 53)], False); tint(o, ear, '8a4a38 dc9a74 f0c09c')
    wipe(o, 34, 46); wipe(o, 54, 66)
    return done(o, Face('lady', '452b22 63402c a67a50', '2b1a18', '63402c', 'fair', near=37, far=53, y=43, mouth=(50, 57), rest='small', nose=(50, 52, ['a']), lip='8e2f32 cf7460'))
def innkeeper():
    o = base('innkeeper'); L = lab(o[..., :3]); hh = hue(L); c = np.hypot(L[..., 1], L[..., 2]); hair = (o[..., 3] > 0) & (hh > 0) & (hh < 66) & (c > 6) & (L[..., 0] < 70) & ((Y < 66) | (X < 25)); tint(o, hair, '3c141c 63402c 8a4a38 b87050 dc9a74', (4, 98)); grn = (hh > 95) & (hh < 170) & (c > 4) & (Y < 42); tint(o, grn, 'leaf:1:6'); o[68:, 26:] = 0; o[64:, 24:36] = 0
    neckof(o, 'fair', 41, 55, 60, 74); torso(o, CREAM, top=71, wide=38, base=.72)
    for sx in (-1, 1): strand(o, [(49 + sx * 13, 70), (49 + sx * 15, 80), (49 + sx * 13, 95)], (2.6, 3, 3), 'leaf:1:6', .5)
    bod = area([(36, 88), (62, 88), (62, 98), (36, 98)], False); blob(o, bod, 'leaf:1:6', .5); strand(o, [(37, 70), (43, 76), (50, 78), (57, 76), (62, 70)], (1.6, 2, 2, 2, 1.6), CREAM, .85)
    ear = area([(26, 43), (33, 42), (34, 53), (29, 53)], False); tint(o, ear, '8a4a38 dc9a74 f0c09c'); skinof(o, [(38, 45), (45, 43), (50, 41), (56, 41), (61, 43), (62, 49), (61, 54), (57, 59), (52, 62), (49, 62), (44, 60), (39, 55), (38, 50)], 'fair'); locks(o, [([(36, 48), (36, 57), (39, 65)], (1.6, 2.4, .8)), ([(63, 46), (66, 55), (63, 65)], (2, 3, .8))], '3c141c 8a4a38 b87050 dc9a74')
    g_ = lab(o[..., :3]); o[..., :3][(g_[..., 1] < -2) & (X > 33) & (X < 47) & (Y > 38) & (Y < 52)] = hexc('2b1a18')[:3]
    wipe(o, 34, 46); wipe(o, 54, 66)
    return done(o, Face('lady', '263d2c 567a48 a4ba7a', '18261f', '8a4a38', 'fair', near=37, far=54, y=43, mouth=(50, 57), rest='smile', nose=(50, 52, ['a']), lip='8e2f32 cf7460'))
def lampsister():
    o = base('lampsister'); L = lab(o[..., :3]); hh = hue(L); c = np.hypot(L[..., 1], L[..., 2]); fl = area([(17, 18), (30, 16), (38, 24), (35, 38), (22, 42), (16, 36)]); hair = (o[..., 3] > 0) & (c < 7) & ~fl; tint(o, hair, '57406e 7c6290 a68cb0 ccb8cc cad6dc e4e0d2', (4, 94)); o[(o[..., 3] > 0) & (Y > 56) & ~hair & ((X < 40) | (X > 60))] = 0; o[66:, 30:66] = 0; neckof(o, 'fair', 43, 56, 61, 74)
    torso(o, 'a5a6a6 c7c5bb e4e0d2 f6ecd0', top=72, wide=34, base=.7); hi = area([(41, 66), (58, 66), (62, 74), (50, 79), (37, 74)], False); blob(o, hi, 'moss:0:5', .6); strand(o, [(37, 74), (44, 78), (50, 79.5), (56, 78), (63, 74)], (1.2,) * 5, GOLDR, .65); strand(o, [(41, 67), (50, 70), (58, 67)], (1, 1, 1), GOLDR, .65); blob(o, ((X - 50) / 3) ** 2 + ((Y - 75) / 3.4) ** 2 <= 1, 'moss:1:5', .7)
    for sx in (-1, 1): blob(o, area([(50, 80), (50 + sx * 11, 77), (50 + sx * 12, 86), (50, 83)]), 'moss:1:5', .6); strand(o, [(50 + sx, 83), (50 + sx * 5, 89), (50 + sx * 4, 96)], (1.6, 2.6, 2), 'moss:1:5', .5)
    skinof(o, [(38, 45), (44, 43), (50, 41), (58, 40), (62, 43), (63, 49), (61, 55), (57, 60), (52, 62), (48, 62), (43, 60), (39, 55), (37, 50)], 'fair'); ear = area([(27, 44), (32, 43), (32, 53), (28, 52)], False); tint(o, ear, '8a4a38 dc9a74 f0c09c')
    q = [([(35, 48), (33, 60), (35, 74), (31, 92)], (2, 3.8, 3.8, 1.8)), ([(32, 56), (25, 68), (26, 80), (20, 94)], (2, 4, 3.6, 1.8)), ([(64, 48), (66, 60), (65, 74), (69, 92)], (2, 3.8, 3.8, 1.8)), ([(67, 58), (72, 70), (71, 82), (75, 94)], (2, 3.6, 3, 1.4))]; locks(o, q, '7c6290 a68cb0 ccb8cc e4e0d2', band=(62, 8))
    wipe(o, 34, 47); wipe(o, 54, 66)
    return done(o, Face('lady', '2c504c 44746a 6c9a8a', '201830', 'a68cb0', 'fair', near=37, far=55, y=43, mouth=(50, 57), rest='small', nose=(50, 52, ['a']), lip='86485e d8a0a0'))
def smith():
    o = base('smith'); L = lab(o[..., :3]); hair = (o[..., 3] > 0) & (L[..., 0] < 46) & (Y < 62) & ~((X > 38) & (X < 58) & (Y > 46)); tint(o, hair, '2b1a18 3c141c 64202a 8e2f32', (4, 99)); o[61:] = 0; ear = area([(27, 41), (35, 41), (36, 53), (30, 53)], False); tint(o, ear, '8a4a38 b87050 dc9a74 f0c09c'); b = o.copy(); o = blank(); neckof(o, 'warm', 38, 61, 55, 84); torso(o, CREAM, top=70, wide=43, neck=12, base=.6)
    v = area([(39, 66), (61, 66), (52, 90), (48, 90)], False); put(o, v, .5, 'f0c09c f0c09c'); o[..., :3][v & (Y < 72)] = hexc('dc9a74')[:3]; dots(o, ('dc9a74', 49, 80, 1, 8), ('dc9a74', 43, 74, 5, 1), ('dc9a74', 52, 74, 5, 1))
    for sg in (0, 1): p = [(39, 65), (47, 88), (39, 84), (31, 72)]; blob(o, area(p if not sg else mirror_(p), False), CREAM, .82 - .1 * sg); p = [(29, 71), (36, 73), (38, 98), (29, 98)]; blob(o, area(p if not sg else mirror_(p), False), 'wood:0:5', .5); dots(o, ('d4a24c', 32 if not sg else 65, 85, 3, 3), ('f4e2ae', 32 if not sg else 65, 85, 1, 1))
    m = b[..., 3] > 0; o[m] = b[m]; tint(o, area([(44, 30), (60, 30), (60, 42), (42, 42)], False) & (lab(o[..., :3])[..., 0] >= 46), 'b87050 dc9a74 f0c09c'); skinof(o, [(36, 44), (41, 44), (45, 42), (50, 40), (55, 38), (58, 40), (60, 45), (61, 51), (60, 56), (57, 60), (52, 63), (47, 63), (42, 60), (37, 55), (35, 50)], 'warm')
    tint(o, (Y > 50) & (Y < 64) & (X < 42) & (X > 28) & (o[..., 0] > 100) & (o[..., 1] < 150), 'b87050 dc9a74')
    dots(o, ('dc9a74', 41, 53, 4, 1), ('dc9a74', 42, 54, 2, 1)); return done(o, Face('man', '2b1a18 63402c 855a3a', '2b1a18', '3c141c', 'warm', near=36, far=52, y=43, mouth=(50, 57), rest='smirk', nose=(50, 49, ['..a', '..a', '.ca', '.aa']), thick=True, lip='64202a b87050'))
def osk():
    o = base('osk'); L = lab(o[..., :3]); hh = hue(L); c = np.hypot(L[..., 1], L[..., 2]); hair = (o[..., 3] > 0) & (hh > 0) & (hh < 72) & (Y > 22) & (Y < 64) & (X > 18); hair &= ~((X > 40) & (X < 60) & (Y > 44)); tint(o, hair, '64202a 8a4a38 b87050 dc9a74 e2a48c', (4, 98)); tint(o, (hh > 130) & (hh < 230) & (Y < 42) & (c > 4) & (X > 30), 'moss:0:5'); o[63:] = 0; b = o.copy(); o = blank(); neckof(o, 'fair', 42, 57, 58, 78); torso(o, 'moss:0:5', top=71, wide=38, base=.52)
    for sx in (-1, 1): blob(o, ((X - 50 - sx * 33) / 9) ** 2 + ((Y - 84) / 11) ** 2 <= 1, CREAM, .7); strand(o, [(50 + sx * 25, 74), (50 + sx * 26, 84), (50 + sx * 25, 95)], (1, 1.2, 1), GOLDR, .6)
    for y in (84, 89): dots(o, ('d4a24c', 49, y, 3, 2), ('f4e2ae', 49, y, 1, 1))
    m = b[..., 3] > 0; o[m] = b[m]; skinof(o, [(38, 42), (43, 42), (46, 36), (48, 33), (54, 33), (58, 38), (61, 44), (61, 50), (59, 56), (56, 61), (52, 64), (48, 64), (44, 61), (40, 55), (38, 49)], 'fair'); locks(o, [([(37, 46), (35, 55), (38, 65), (34, 72)], (1.6, 3, 2.6, .8)), ([(33, 50), (29, 58), (31, 66), (26, 70)], (1.6, 3, 2.6, .8)), ([(62, 46), (65, 55), (62, 65), (67, 71)], (1.6, 3, 2.6, .8))], '64202a 8a4a38 b87050 dc9a74'); scarf(o, 50, 71, 'red:0:5', 12)
    wipe(o, 35, 47); wipe(o, 54, 66)
    return done(o, Face('lady', '1c3434 44746a 6c9a8a', '2b1a18', '8a4a38', 'fair', near=38, far=53, y=43, mouth=(50, 58), rest='smile', nose=(50, 51, ['.a', 'aa']), lip='64202a cf7460', thick=False))
def old_knight():
    o = base('old-knight'); L = lab(o[..., :3]); hair = (o[..., 3] > 0) & (Y < 61) & (L[..., 0] < 46) & ~((X > 41) & (X < 61) & (Y > 44)); tint(o, hair, '35323f 656674 84868f a5a6a6 c7c5bb', (4, 99)); ear = area([(31, 41), (37, 41), (38, 52), (33, 52)], False); tint(o, ear & ~hair, '8a4a38 b87050 dc9a74 f0c09c'); o[60:] = 0; b = o.copy(); o = blank(); torso(o, 'blue:0:5', top=72, wide=36)
    for sx in (-1, 1):
        for j, y in enumerate((90, 84, 78)): blob(o, (((X - 50 - sx * 31) / (13 - j)) ** 2 + ((Y - y) / 9) ** 2 <= 1), 'slate:1:7', .56 - .08 * (sx > 0))
    g = area([(38, 62), (62, 62), (66, 74), (50, 82), (34, 74)]); blob(o, g, 'slate:1:7', .6); strand(o, [(37, 64), (50, 68), (63, 64)], (1.4, 1.6, 1.4), 'slate:2:7', .7); dots(o, ('d4a24c', 48, 75, 4, 4), ('f4e2ae', 48, 75, 2, 1), ('8a5424', 51, 78, 1, 1))
    m = b[..., 3] > 0; o[m] = b[m]; tint(o, area([(40, 32), (62, 32), (64, 46), (40, 46)], False) & (lab(o[..., :3])[..., 0] >= 46) & (np.hypot(*np.moveaxis(lab(o[..., :3])[..., 1:], -1, 0)) > 5), 'dc9a74 f0c09c'); tint(o, (Y > 50) & (Y < 62) & (X < 42) & (X > 34) & (np.hypot(*np.moveaxis(lab(o[..., :3])[..., 1:], -1, 0)) > 6), 'b87050 dc9a74'); skinof(o, [(39, 43), (50, 42), (55, 39), (60, 37), (62, 42), (63, 50), (61, 56), (57, 61), (54, 63), (50, 63), (44, 60), (40, 55), (38, 50)], 'warm'); G = 'stone:1:7'
    for x0, x1, y1, w in ((40, 41, 62, 2.8), (62, 61, 62, 2.6), (43, 44, 68, 3.4), (59, 58, 68, 3.4), (47, 48, 71, 3.4), (55, 54, 71, 3.4), (51, 51, 72, 3.4)): strand(o, [(x0, 52 if abs(x0 - 51) > 9 else 60), (x0, (y1 + 57) / 2), (x1, y1)], (w * .8, w, 1), G, .62)
    for sx in (-1, 1): strand(o, [(51, 56), (51 + sx * 5, 57), (51 + sx * 9, 60)], (1.2, 2.2, 1), G, .74)
    return done(o, Face('old', '26345c 3a5282 587aa8', '241f2b', '656674', 'warm', near=39, far=54, y=43, mouth=(51, 60), rest='small', nose=(50, 48, ['..a', '..a', '..a', '.ca', 'aaa']), thick=True, lip='64202a b44a40', mouths=dict(smile='small', laugh='open')))
def peddler():
    o = base('peddler'); L = lab(o[..., :3]); hair = (o[..., 3] > 0) & (Y < 62) & (L[..., 0] < 44) & ~((X > 40) & (X < 60) & (Y > 46)); tint(o, hair, '17131c 201830 38284c 57406e', (4, 99)); ear = area([(27, 40), (34, 40), (35, 52), (29, 52)], False); tint(o, ear & ~hair, '8a4a38 b87050 dc9a74 f0c09c'); o[61:] = 0; o[48:, :24] = 0; o[50:, 74:] = 0; b = o.copy(); o = blank()
    pk = area([(8, 60), (30, 56), (36, 98), (8, 98)]); blob(o, pk, 'wood:0:6', .5); strand(o, [(8, 60), (16, 54), (28, 55)], (4, 5, 4), 'wood:1:7', .6); dots(o, ('d4a24c', 16, 74, 5, 4), ('452b22', 17, 75, 3, 2)); torso(o, 'wood:0:6', top=71, wide=36, base=.5); strand(o, [(28, 73), (32, 84), (31, 96)], (2.4, 2.6, 2.4), 'wood:0:4', .6); strand(o, [(72, 73), (69, 84), (70, 96)], (2.4, 2.6, 2.4), 'wood:0:4', .5)
    m = b[..., 3] > 0; o[m] = b[m]; skinof(o, [(39, 44), (46, 43), (49, 36), (52, 42), (56, 43), (60, 43), (62, 48), (61, 54), (58, 60), (52, 63), (48, 63), (43, 61), (39, 57), (37, 51)], 'warm'); S = 'plum:0:5'
    for pts, w in (([(27, 70), (38, 77), (50, 80), (62, 77), (72, 69)], 6), ([(34, 63), (42, 70), (50, 72), (58, 70), (66, 63)], 5)): strand(o, pts, (w * .7, w, w, w, w * .7), S, .56)
    strand(o, [(57, 78), (62, 86), (60, 96)], (3, 4.4, 3.4), S, .56)
    tint(o, (Y > 50) & (Y < 64) & (X < 42) & (X > 32) & (o[..., 0] > 100) & (o[..., 1] < 120), 'b87050 dc9a74')
    return done(o, Face('man', '452b22 8a5424 d4a24c', '17131c', '201830', 'warm', near=38, far=53, y=43, mouth=(50, 57), rest='smirk', nose=(50, 50, ['..a', '.ca', '.aa']), thick=True, lip='64202a b87050'))
def witch_(k, hat, brim, hairr, dress, face, F, lk, hatr=None, trim_=None):
    o = base(k, hat, brim); L = lab(o[..., :3]); body = (Y > 66) & (o[..., 3] > 0); f = area(face)
    hr = (o[..., 3] > 0) & ~f & ((Y > 47) | ((X > 36) & (X < 72) & (Y > 30))) ; hr &= hairpick(k, L)
    side = (o[..., 3] > 0) & (Y > 64) & ~hr & ((X < 40) | (X > 62)); tint(o, hr, hairr, (3, 98)); o[side & (lab(o[..., :3])[..., 0] > 0)] = 0; o[...] = tidy(o); mid = area([(38, 66), (64, 66), (74, 74), (76, 98), (24, 98), (28, 74)], False); o[mid] = 0; neckof(o, F.skin, 44, 57, 58, 74); torso(o, dress, top=73, wide=30, base=.56); c = area([(42, 67), (50, 70), (59, 67), (61, 73), (51, 77), (40, 73)], False); blob(o, c, dress, .72); strand(o, [(40, 73), (46, 76), (51, 77), (56, 76), (62, 73)], (1.1,) * 5, trim_ or GOLDR, .62)
    skinof(o, face, F.skin); locks(o, lk, hairr if isinstance(hairr, str) else hairr[0]); return o, F
def hairpick(k, L):
    h = hue(L); c = np.hypot(L[..., 1], L[..., 2])
    return dict([('hat-seller', (h > -75) & (h < 10) & (c > 4)), ('moth-seller', (h > -60) & (h < 45) & (c > 1.5) & (L[..., 0] > 38)), ('witch', (h > 0) & (h < 60) & (L[..., 0] < 58)), ('cook', (h > 0) & (h < 60) & (L[..., 0] < 64))])[k]
LK = [([(38, 52), (33, 62), (35, 74), (29, 92)], (2.2, 4, 4, 2)), ([(35, 58), (26, 68), (27, 80), (20, 94)], (2, 4, 3.8, 2)), ([(63, 52), (68, 62), (66, 74), (72, 92)], (2.2, 4, 4, 2)), ([(66, 58), (74, 68), (73, 80), (80, 94)], (2, 4, 3.6, 2))]
FW = [(41, 43), (46, 40), (50, 35), (54, 34), (58, 36), (61, 42), (62, 48), (61, 54), (57, 60), (53, 63), (50, 63), (45, 59), (41, 54), (40, 48)]
def shift(p, d): return [(x + d, y) for x, y in p]
def hat_seller(): o, F = witch_('hat-seller', (3, 19, 44), ([6, 12], 52), '38284c 57406e 7c6290 a68cb0 ccb8cc', 'rose:0:4', FW, Face('lady', '64202a 8a5424 d4a24c', '201830', '57406e', 'warm', near=39, far=54, y=43, mouth=(52, 58), rest='smile', nose=(52, 52, ['.a', 'aa']), lip='64202a b47080'), LK); return done(o, F)
def moth_seller(): o, F = witch_('moth-seller', (8, 14, 44), ([2, 5, 9, 14, 18], 56), '5a2c44 86485e b47080 d8a0a0 f0ccc0', '17131c 241f2b 35323f 4b4a58 656674', shift(FW, -1), Face('lady', '38284c 57406e 7c6290', '17131c', '86485e', 'fair', near=38, far=53, y=43, mouth=(51, 58), rest='small', nose=(51, 52, ['.a', 'aa']), lip='86485e b47080', eyes=dict(open='half')), LK, trim_='stone:2:7'); return done(o, F)
def witch(): o, F = witch_('witch', (4, 18, 42), ([6, 12], 58), '2b1a18 3c141c 64202a 8e2f32 b44a40', 'leaf:0:5', shift(FW, -1), Face('lady', '263d2c 567a48 a4ba7a', '17131c', '3c141c', 'warm', near=38, far=53, y=43, mouth=(51, 58), rest='smile', nose=(51, 52, ['.a', 'aa']), lip='64202a b44a40'), LK); return done(o, F)
def cook(): o, F = witch_('cook', (7, 14, 42), ([1, 3, 5, 9, 14, 17, 20], 50), '3c141c 64202a 8e2f32 b44a40 cf7460', '3c141c 64202a 8e2f32 b44a40', shift(FW, -2), Face('lady', '452b22 8a5424 d4a24c', '2b1a18', '64202a', 'warm', near=37, far=52, y=43, mouth=(50, 58), rest='smile', nose=(50, 52, ['.a', 'aa']), lip='8e2f32 cf7460'), LK); return done(o, F)
def wizard():
    o = base('wizard'); L = lab(o[..., :3]); o[78:] = 0; b = o.copy(); o = blank(); torso(o, '17131c 18203c 26345c 3a5282', top=73, wide=42, base=.55)
    for sx in (-1, 1): strand(o, [(50 + sx * 10, 74), (50 + sx * 26, 78), (50 + sx * 36, 88), (50 + sx * 38, 96)], (.9,) * 4, 'stone:3:7', .6)
    m = b[..., 3] > 0; o[m] = b[m]; put(o, area([(43, 74), (57, 74), (60, 98), (40, 98)], False), .3, '17131c 18203c'); [dots(o, ('a5a6a6', 49, y, 3, 1)) for y in (78, 83, 88)]
    skinof(o, [(41, 43), (45, 40), (50, 39), (57, 39), (60, 43), (61, 49), (61, 54), (58, 59), (54, 63), (50, 64), (46, 62), (42, 57), (40, 50)], 'fair'); return done(o, Face('man', '3c141c 8e2f32 b44a40', '17131c', '17131c', 'fair', near=40, far=54, y=43, mouth=(51, 59), rest='line', nose=(51, 50, ['..a', '..a', '.ca', '.aa']), thick=True, cheek=False, lip='64202a b87050'))
def guardian(k, glow, body):
    o = base(k); o = body(o)
    def eyes(q, mood):
        q = q.copy(); m = area([(38, 43), (63, 43), (63, 51), (38, 51)], False) & (lab(q[..., :3])[..., 0] > 40); q[..., :3][m] = hexc('17131c')[:3]; A, B = glow
        g = dict(talk2=['....', 'AAAA', '.BB.'], blink=['....', '....', 'BBBB'], glad=['.AA.', 'A..A', '....'], sad=['....', 'AAAA', 'BBBB'], shock=['AAAA', 'AAAA', 'AAAA', 'BBBB'], cross=['A...', 'AAA.', '.BBB']).get(mood, ['BAAB', 'AAAA', '.BB.'])
        for x, f in ((41, False), (55, True)): stamp(q, x, 45, g, dict(A=A, B=B), f)
        return q
    return quiet(settle(calm(finish(o), lights=False))), eyes
def under(o, f, cut):
    o = o.copy(); o[cut:] = 0; b = blank(); f(b); m = o[..., 3] > 0; b[m] = o[m]; return b
def gsword():
    def f(b):
        torso(b, 'moss:0:4', top=70, wide=36)
        for sx in (-1, 1):
            for j, y in enumerate((92, 85, 78)): blob(b, ((X - 50 - sx * 32) / (13.5 - j)) ** 2 + ((Y - y) / 9.5) ** 2 <= 1, 'slate:1:7', .56 - .08 * (sx > 0))
        g = area([(34, 60), (66, 60), (68, 74), (50, 84), (32, 74)]); blob(b, g, 'moss:0:4', .5); strand(b, [(30, 73), (40, 82), (50, 85), (60, 82), (70, 73)], (2, 2.6, 2.6, 2.6, 2), 'red:0:5', .56); blob(b, (X - 50) ** 2 + (Y - 84) ** 2 <= 13, GOLDR, .7); strand(b, [(35, 62), (50, 69), (65, 62)], (1.2,) * 3, GOLDR, .6)
    return guardian('guard-sword', ('cad6dc', '86a6c8'), lambda o: under(o, f, 60))
def ghalberd():
    def f(b):
        torso(b, 'blue:0:4', top=70, wide=36)
        for sx in (-1, 1):
            for j, y in enumerate((91, 83)): blob(b, ((X - 50 - sx * 31) / (13 - j)) ** 2 + ((Y - y) / 10.5) ** 2 <= 1, 'slate:0:6', .56 - .08 * (sx > 0))
        g = area([(36, 60), (64, 60), (68, 74), (50, 83), (32, 74)]); blob(b, g, 'slate:0:6', .55); strand(b, [(33, 70), (50, 78), (67, 70)], (1.2,) * 3, 'slate:2:7', .7)
    return guardian('guard-halberd', ('cad6dc', '86a6c8'), lambda o: under(o, f, 62))
def garcher(): return guardian('guard-archer', ('cad6dc', '587aa8'), lambda o: under(o, lambda b: torso(b, '17131c 1b2433 2a3548 3d4b60', top=72, wide=42), 99))
def gtorch():
    def f(b):
        torso(b, 'red:0:4', top=71, wide=40); strand(b, [(36, 72), (46, 82), (58, 96)], (2.4, 2.6, 2.6), 'wood:0:4', .6); put(b, area([(38, 50), (62, 50), (64, 72), (36, 72)], False), .2, '17131c 241f2b')
        for p, w in (([(28, 68), (39, 76), (50, 78), (61, 76), (72, 68)], 5.4), ([(35, 61), (42, 68), (50, 70), (58, 68), (65, 61)], 4.4)): strand(b, p, (w * .7, w, w, w, w * .7), 'red:0:5', .52)
    return guardian('guard-torch', ('ff9a30', 'b44a40'), lambda o: under(o, f, 60))
def owl():
    from busts import owl as ow
    return ow()
ALL_ = {'hero-her': hero_her, 'hero-him': hero_him, 'becalyn': becalyn, 'baker': baker, 'innkeeper': innkeeper, 'lampsister': lampsister, 'smith': smith, 'osk': osk, 'old-knight': old_knight, 'peddler': peddler, 'hat-seller': hat_seller, 'moth-seller': moth_seller, 'witch': witch, 'cook': cook, 'wizard': wizard, 'guard-sword': gsword, 'guard-halberd': ghalberd, 'guard-archer': garcher, 'guard-torch': gtorch}
def _map():
    ks = list(SPOT); U = 4; IM = Image.new('RGB', (5 * 420, -(-len(ks) // 5) * 460), (90, 110, 104)); d = ImageDraw.Draw(IM)
    for j, k in enumerate(ks):
        o = place(k); x, y = j % 5 * 420 + 16, j // 5 * 460; p = Image.fromarray(o).resize((W * U, (H + 20) * U), 0); IM.paste(p, (x, y), p)
        for r in range(-20, 91, 10): d.line([(x, y + (r + 20) * U), (x + 400, y + (r + 20) * U)], fill=(255, 255, 255) if r in (0, 90) else (150, 160, 170)); d.text((x - 16, y + (r + 20) * U), str(r), fill='yellow')
        for r in range(0, 101, 10): d.line([(x + r * U, y), (x + r * U, y + 440)], fill=(255, 255, 255) if r == 50 else (150, 160, 170))
    IM.save('/tmp/scenes_d.png')

if __name__ == '__main__':
    from cast import faces
    who = sys.argv[1:] or list(ALL_); ps = []; md = ('idle',) if len(who) > 6 else ('idle', 'talk', 'blink', 'glad', 'sad')
    for n in who: o, f = ALL_[n](); ps += faces(f, o, md)
    show(ps, '/tmp/scenes_n.png', up=3, cols=5 if len(md) > 1 else 6, bg=(70, 80, 100))

"""Everybody the artist only drew small, or not at all: built on his own close-ups, so the light, the folds and the skin are his, with their own hair, clothes, build and face. Colours from his figures 67 to 76."""
from artist import *
import portrait as p
from portrait import area, blob, strand, fur, put
def full(k, mood='idle', bare=True):
    """The artist's drawing before anybody's eyes go on."""
    j = 0; o = hatcut(crisp(moods(k), k=26)[j]); o = shoulders(k, frame(o)); return specks(o, keep=(X > 34) & (X < 69) & (Y > 38) & (Y < 64))
def fl(o): return np.roll(o[:, ::-1], 1, 1).copy()
def LCH(o): L = lab(o[..., :3]); return L[..., 0], np.hypot(L[..., 1], L[..., 2]), hue(L) % 360, o[..., 3] > 0
def warmhair(o, lo=0, hi=62, y1=90): L, c, h, m = LCH(o); return m & (L < hi) & (L > lo) & ((h < 100) | (h > 350)) & (Y < y1)
def polys(*q): a = np.zeros((H, W), bool); [a.__ior__(area(x, False)) for x in q]; return a
def mi(q, cx=50): return [(2 * cx - x, y) for x, y in q]
def two(o, f, q, *a, **k): f(o, q, *a, **k); f(o, mi(q), *a, **k)
def locks(o, L, to, base=.55, **k):
    for q, w in L: strand(o, q, w, to, base, **k)
def rimline(o, k=.42):
    """The dark line round whatever was added, in its own colour."""
    m = o[..., 3] > 0; e = m & ~nd.binary_erosion(np.pad(m, ((0, 1), (0, 0)), mode='edge'), border_value=0)[:-1]; L = lab(o[..., :3])[..., 0]; b = e & (L > 34); o[..., :3][b] = np.round(o[..., :3][b] * k); return o
def widen(o, n=2, y0=44, x=(41, 59)):
    """A broader face and jaw: a column of cheek more on either side, from the eyes down."""
    q = o.copy()
    for c, d in ((x[0], -1), (x[1], 1)):
        for _ in range(n):
            r = q.copy()
            for y in range(y0, 76):
                if d < 0: r[y, :c] = np.vstack([q[y, 1:c], q[y, c:c + 1]])
                else: r[y, c + 1:] = np.vstack([q[y, c:c + 1], q[y, c + 1:-1]])
            q = r
    return q
def shadeface(o, m, dark, by=1):
    """A shade the artist would put there: under a brow, beside a nose, below a cheek."""
    o[..., :3][m & (o[..., 3] > 0)] = hexc(dark)[:3]; return o
def ivy(o, x, y, big=1, c=('1c3418', '3c6428', '6c9840', 'a4c464')):
    r = ['..b.b..', '.bcbcb.', 'bcdcdcb', '.bcdcb.', '..bcb..', '...b...'] if big else ['.b.b.', 'bcbcb', '.bdb.', '..b..']; return p.stamp(o, x - len(r[0]) // 2, y - 2, r, dict(b=c[0], c=c[1], d=c[2]))
SKIN6 = '6a2c20 a8583c d88858 f0b07c fccc98 ffe0b8'
class P:
    """A person: the drawing, eyes, mouth, inks; what goes on top of the face again once the mouth has moved."""
    def __init__(s, o, eyes, ink, at, rest=None, over=None, fur=None, clear=None): s.clear = clear; s.o, s.eyes, s.ink, s.at, s.rest, s.over, s.fur = o, eyes, ink, at, rest, over, fur
def play(k, q):
    if k == 'guard': GLOW['guard'] = ('d8f0ec', '0c0c18'); e = eyesof(q) & (X > 37) & (X < 62) & (Y > 43); a = q.copy(); a[..., :3][e] = hexc('0c0c18')[:3]; b = a.copy(); r = np.where((e & (LCH(q)[0] > 45)).any(1))[0]; b[r[-1]] = q[r[-1]]; w = q.copy(); g = nd.binary_dilation(e & (LCH(q)[0] > 55) & (X > 38) & (X < 61) & (Y > 44) & (Y < 52), np.ones((3, 3))); g |= nd.binary_dilation(g, np.ones((1, 3))) & nd.binary_erosion(np.pad(g, 1), np.ones((3, 1)))[1:-1, 1:-1] | False; core = nd.binary_erosion(g); cor = g & ~nd.binary_opening(g, nd.generate_binary_structure(2, 1)); w[..., :3][g] = hexc('6cb4c8')[:3]; w[..., :3][core] = hexc('d8f8f4')[:3]; w[..., :3][cor] = hexc('0c0c18')[:3]; return {'idle': q, 'talk': b, 'talk2': q, 'blink': a, 'shock': w, 'sad': b}
    FACE[k] = dict(S=q.ink.split('|')[0], ink=q.ink.split('|')[1], eyes=q.eyes, mouth=q.rest); SAYS[k] = q.at; o = q.o; ink = ink_(k, o); F = {}
    if q.clear: a = area(q.clear, False) & (o[..., 3] > 0); o[..., :3][a] = hexc(ink['s'])[:3]
    for e in q.eyes: put_(o, e, ink)
    base = o.copy(); mouth_ = lambda *a: globals()['mouth_'](*a, fill=q.fur); idle = put_(o.copy(), q.rest, ink); F['idle'] = idle; F['talk'] = mouth_(k, base, 'a'); F['talk2'] = mouth_(k, base, 'b'); F['blink'] = eyes_(k, idle, lambda s, i: shut_(s))
    F['glad'] = eyes_(k, mouth_(k, base, 'smile'), lambda s, i: shape(s, ARCH)); F['sad'] = eyes_(k, mouth_(k, base, 'frown'), lambda s, i: half_(s)); F['shock'] = eyes_(k, mouth_(k, base, 'oh'), lambda s, i: wide(s)); F['cross'] = mouth_(k, base, 'flat')
    if q.over: F = {m: q.over(v, m) for m, v in F.items()}
    return {m: tidy(v) for m, v in F.items()}

def queen():
    o = full('becalyn'); L, c, h, m = LCH(o); star = (Y > 74) & (X > 42) & (X < 58) & (h > 66) & (c > 9); face = area([(38, 43), (46, 40), (50, 33), (54, 40), (62, 43), (62, 55), (55, 64), (45, 64), (38, 55)], False); neck = (np.abs(X - 50) < np.where(Y < 74, 8, 14)) & (Y > 62) & (Y < 86) & (L > 64)
    teal = m & (h > 130) & (h < 250) & (Y > 60); trim_ = m & (h > 62) & (c > 9) & (Y > 60); hair = m & ~face & ~teal & ~trim_ & ~neck & ~((np.abs(X - 50) < np.where(Y < 74, 8, 14)) & (Y > 60) & (L > 60)); hair &= ~((h > 66) & (c > 11) & (Y > 52) & (Y < 64)); o = recolour(o, hair, '34303a 544e58 76707a 989298 b4aeb0 ccc6c6 e4dedc', (1, 99.5)); o = recolour(o, teal, '28060e 3c0c16 54121c 6a1420 881c28 a62c32')
    for sx in (35, 65): S_ = '544e58 76707a 989298 b4aeb0 ccc6c6'; x = sx - 1 if sx > 50 else sx; d = 1 if sx > 50 else -1; [strand(o, [(x + a, 20), (x + a + d * 2, 27), (x + a + d * 3, 34)], (2.4, 3, 2), S_, b, amp=0) for a, b in ((0, .5), (-d * 3, .62))]
    q_ = (LCH(o)[0] > 80) & ((X < 34) | (X > 66)) & (Y < 42); o[..., :3][q_ & (o[..., 3] > 0)] = hexc('989298')[:3]
    G = '5c3010 8c5418 bc8428 e0b04c f4d488 fff0c0'; RD = '28060e 48101a 6a1420 881c28 a62c32 c4483e'          # her gown closes at the throat: a stood-up collar, gold edges, a gold clasp
    front = area([(41, 65), (59, 65), (63, 72), (72, 80), (74, 99), (26, 99), (28, 80), (37, 72)], False) & (~hair | (np.abs(X - 50) < 10 + (Y > 84) * 2) & (Y > 67) | (np.abs(X - 50) < 14) & (Y > 72) & (LCH(o)[0] > 72)); b = np.zeros_like(o); blob(b, area([(40, 65), (60, 65), (64, 72), (80, 80), (82, 99), (18, 99), (20, 80), (36, 72)], False), RD, .56, puff=7, line=None); o[front] = b[front]
    for q, v in (([(44, 74), (40, 82), (38, 92)], .3), ([(56, 74), (60, 82), (62, 92)], .24), ([(41, 74), (36, 83), (34, 92)], .74), ([(47, 80), (45, 86), (45, 92)], .7)): t = np.zeros_like(o); strand(t, q, (.8, 1.5, .8), RD, v, line=False, amp=0); k = (t[..., 3] > 0) & front; o[k] = t[k]
    for q in ([(41, 66), (46, 68.6), (50, 69.4), (54, 68.6), (59, 66)], [(37.5, 73), (43, 76.4), (50, 78), (57, 76.4), (62.5, 73)], [(50, 69), (50, 80), (50, 92)]): t = np.zeros_like(o); strand(t, q, (1.1, 1.3, 1.1) if len(q) < 4 else (1, 1.3, 1.3, 1.3, 1), G, .64, amp=0); k = (t[..., 3] > 0) & front; o[k] = t[k]
    blob(o, ((X - 50) / 3.4) ** 2 + ((Y - 78) / 3.4) ** 2 <= 1, G, .66); dots(o, ('881c28', 49, 77, 3, 3), ('e07060', 49, 77, 1, 1))
    cr(o, 18, 15, G, '962a2c e07060'); 
    sh = 'e8a888'; [shadeface(o, a, sh) for a in (((X == 40) | (X == 41)) & (Y == 55), ((X == 59) | (X == 60)) & (Y == 55))]
    E1 = E(37, 44, 'ssSSSSSSSss', '.KKKKKKKKKs', 'KKwi*PiwwKs', 'ssWIPPIwwss', 'sssSjjSssss', 'ssssssSSsss', 'sssssssssss'); E2 = E(54, 44, 'ssSSSSSSSss', 'sKKKKKKKKK.', 'sKwwi*PiwKK', 'sswwIPPIWss', 'sssssSjjSss', 'sssSSssssss', 'sssssssssss')
    return P(o, [E1, E2], 'e0a084|K241c24 w fbf6f0 W d8ccd0 i 34506c I 6888a4 j 9cb8c8 P 18202c * ffffff d 902c38 m b84850 l dc7c78', (50, 58), E(46, 56, 'sssssssss', 'ssmmsmmss', 'sddddddds', 'ssmlllmss', 'sssmmmsss'))
def cr(o, y, w, G, gem):
    """A crown with a band, five points and stones."""
    pts = [(50 - w, y), (50 - w - 2, y - 8), (50 - w * .62, y - 3), (50 - w * .42, y - 11), (50 - w * .2, y - 4), (50, y - 14), (50 + w * .2, y - 4), (50 + w * .42, y - 11), (50 + w * .62, y - 3), (50 + w + 2, y - 8), (50 + w, y), (50 + w - 1, y + 5), (50, y + 7), (50 - w + 1, y + 5)]
    m = area(pts, False); v = .66 - .012 * (X - 50) - .02 * (Y - y); put(o, m, np.clip(v, .2, .95), G); L = m & (Y >= y); put(o, L & (Y == y + (np.abs(X - 50) < 9)), .95, G); put(o, L & (Y >= y + 4), .32, G); e = p.rim(m); o[..., :3][e] = hexc(G.split()[0])[:3]; a, b = gem.split()
    for x in (50, int(50 - w * .55), int(50 + w * .55)): dots(o, (a, x - 1, y + 2, 3, 3), (b, x - 1, y + 2, 1, 1))
    for x, yy in ((50, y - 14), (50 - w * .42, y - 11), (50 + w * .42, y - 11), (50 - w - 2, y - 8), (50 + w + 2, y - 8)): x = int(round(x)); dots(o, (G.split()[4], x - 1, max(0, yy - 1), 2, 2), (G.split()[1], x + 1, max(0, yy), 1, 2))
    return o
def fluff(o, pts, to, seed=1, base=.66):
    """Fur: tufts, each one light on top and dark under, thick along the edge."""
    m = area(pts); blob(o, m, to, base, puff=4, line=None); rng = np.random.default_rng(seed); ys, xs = np.where(m); q = rng.permutation(len(ys)); done = []
    for i in q:
        x, y = xs[i], ys[i]
        if any((x - a) ** 2 + ((y - b) * 1.2) ** 2 < 17 for a, b in done): continue
        done.append((x, y))
    for x, y in sorted(done, key=lambda a: a[1]):
        d = -1 if x < 50 else 1; strand(o, [(x, y - 1.6), (x + d * .8, y + 1), (x + d * 1.8, y + 3)], (1.5, 1.7, .5), to, base + rng.random() * .2 - .1 - .10 * (x > 50), line=1)
    return o
def beardy(o, y0, y1, half, to, chin=62, seed=2, gap=None, base=.58):
    """A full beard: long locks from the cheeks round the chin, the back ones first."""
    rng = np.random.default_rng(seed)
    for r, (d, w, b) in enumerate(((0, 3.4, base - .16), (2.4, 3.2, base), (1.2, 2.6, base + .1))):
        xs = np.linspace(-half, half, 7 - r) if r else np.linspace(-half - .5, half + .5, 8)
        for x in sorted(xs, key=lambda v: -abs(v)):
            t = 1 - (abs(x) / (half + 1)) ** 2; a = y0 + 9 * t ** .5 + (r == 2) * 2; e = chin + (y1 - chin) * t ** .6 - r * 1.6; k = 50 + x; strand(o, [(k, a), (k + x * .06 + rng.random() - .5, (a + e) / 2), (50 + x * (.72 if r else .85) + rng.random() - .5, e)], (w * .7, w, .6), to, b - .006 * x, amp=0)
    return o
def tash(o, x, y, w, to, drop=4, thick=2.2, base=.62): 
    for s in (-1, 1): strand(o, [(x, y), (x + s * w * .5, y + .6), (x + s * w, y + drop)], (thick * .7, thick, .5), to, base - .05 * s, amp=0)
def king():
    G = '2a262c 443e46 605860 7c747a 989094 b2aaac cac2c2'
    o = full('hero-him'); o = widen(o, 1); L, c, h, m = LCH(o); hair = m & (Y < 64) & ~polys([(38, 42), (47, 40), (50, 32), (56, 32), (62, 42), (62, 54), (54, 64), (44, 64), (37, 54)]) & ~((L > 40) & (h < 58) & (Y > 44) & (c > 9)); hair |= m & (Y > 38) & (Y < 62) & ((X < 36) | (X > 64)); o = recolour(o, hair, G, (1, 99)); o[64:] = 0; q = polys([(39, 38), (50, 30), (62, 38), (62, 44), (39, 44)]) & ~hair & m & (h > 20) & (L < 74); o[..., :3][q] = hexc('fccc90')[:3]
    b = np.zeros_like(o); p.torso(b, '0c1430 14224c 1c3468 284884 3c62a0 5880b8', top=69, wide=42, base=.5); g = area([(41, 66), (59, 66), (62, 92), (38, 92)], False); blob(b, g, '4c2a10 7c4c18 a87024 c8942c e4bc50', .5); 
    rng = np.random.default_rng(9)                                      # gold brocade: little curls of light and dark thread
    for j in range(68, 90, 3):
        for i in range(39 + (j // 3 % 2) * 2, 62, 4): x = i + int(rng.integers(0, 2)); c_ = g[min(89, j), min(99, x)]; dots(b, *((('f0cc6c', x, j, 2, 1), ('e4bc50', x + 1, j + 1, 1, 1), ('6c4014', x - 1, j + 1, 1, 1), ('7c4c18', x, j + 2, 2, 1)) if c_ else ()))
    b[(Y > 66) & g & p.rim(g), :3] = hexc('4c2a10')[:3]
    F = '6a5054 947478 b4989a ccb4b4 dfccca f0e4e0'; q = [(43, 64), (33, 65), (23, 71), (17, 80), (15, 96), (34, 96), (37, 84), (41, 74), (47, 69)]; fluff(b, q, F, 3); fluff(b, mi(q), F, 4, .56); k = b[..., 3] > 0; mm = o[..., 3] > 0; o[k & ~mm] = b[k & ~mm]
    two(o, lambda o, q, *a, **k: strand(o, q, *a, **k), [(37, 34), (33, 46), (34, 58), (30, 68)], (3, 4.4, 4, 1.4), G, .5, amp=0); two(o, strand, [(38, 40), (36, 50), (37, 60)], (2, 2.6, 1), G, .62, amp=0)
    beardy(o, 52, 74, 13.5, G, 63); cr(o, 21, 16, '5c3010 8c5418 bc8428 e0b04c f4d488 fff0c0', 'a01c28 f07860')
    def over(o, mood): tash(o, 50, 55, 11, G, 5, 2.6, .7); [dots(o, ('d88860', x, 51, 3, 1)) for x in (38, 58)]; dots(o, ('d08050', 47, 53, 6, 1), ('b86840', 47, 54, 2, 1), ('b86840', 51, 54, 2, 1)); [strand(o, q, (1, 1.7, .8), G, .5, amp=0) for q in ([(36, 43), (41, 40.5), (46, 42)], [(63, 43), (58, 40.5), (53, 42)])]; return o
    E1 = E(36, 43, 'ssSSSSSSss', '.KKKKKKKKs', 'sKwi*PiwKs', 'ssWIPPIwss', 'sssSSSSsss', 'ssSssssSss'); E2 = E(52, 43, 'ssSSSSSSss', 'sKKKKKKKK.', 'sKwi*PiwKs', 'sswIPPIWss', 'sssSSSSsss', 'ssSssssSss')
    return P(o, [E1, E2], 'dc9060|K2c1c1c w fff4e8 W dcc8bc i 24406c I 4c74a4 j 84a8cc P 101a2c * ffffff d 7c2c28 m b05040 l d87860', (50, 60), E(46, 58, '.........', '..ddddd..', '..mmmmm..'), over, fur='7c747a')
def bakerparts(o):
    """Masks on the baker's drawing: hair, headband, bow, dress."""
    L, c, h, m = LCH(o); facep = area([(39, 45), (44, 43), (50, 41), (60, 43), (61, 50), (58, 58), (51, 64), (44, 61), (38, 54)], False); neck = area([(39, 60), (56, 60), (57, 72), (59, 77), (41, 78), (40, 70)], False)
    bow = m & ((h < 38) | (h > 340)) & (c > 9.5) & (X < 36) & (Y > 18) & (Y < 48) & (L < 66); band = m & (Y > 3) & (Y < 36) & (L > 78) & (X > 14) & (Y < 33 - .0 * X) & ~area([(44, 26), (66, 24), (66, 44), (40, 44)], False); band = nd.binary_closing(band, iterations=1) & m; dress = m & (Y > 65) & ~neck & (X < 80); ear = area([(28, 46), (33, 45), (33, 56), (30, 56)], False)
    hair = m & ~facep & ~neck & ~bow & ~band & ~dress & ~ear | (m & (Y > 38) & (L < 60) & (h > 30) & (Y < 66) & ((X < 39) | (X > 58)) & ~ear & ~bow); return hair, band, bow, dress, facep, neck, ear
EYE_B = lambda big=0: None
def maid():
    o = full('baker'); hair, band, bow, dress, f, n, ear = bakerparts(o); o = recolour(o, hair, '121222 20223c 323860 4a5484 6876a8 94a4cc'); bow |= (o[..., 3] > 0) & (X < 45) & (Y < 34) & (Y > 14) & ((LCH(o)[2] < 48) | (LCH(o)[2] > 340)) & (LCH(o)[1] > 8); o = recolour(o, bow, '16264c 28447c 4470ac 78a0cc'); L, c, h, m = LCH(o); cloth = dress & ~((X > 41) & (X < 59) & (Y > 77)); o = recolour(o, cloth, '141a30 222e50 344670 4a6090 6880ac'); 
    L, c, h, m = LCH(o); o = recolour(o, m & (Y < 40) & (h > 20) & (h < 75) & (c > 9.5) & (X < 60), '323860 4a5484 6876a8')
    ap = area([(41, 78), (58, 78), (62, 99), (37, 99)], False); blob(o, ap, 'a09890 c8c0b4 e4dcd0 f6f0e4 fffaf0', .72); two(o, strand, [(41, 80), (36, 73), (36, 68)], (1.6, 2, 1.4), 'a09890 c8c0b4 e4dcd0 f6f0e4 fffaf0', .7) if 0 else [strand(o, q, (1.6, 2, 1.4), 'a09890 c8c0b4 e4dcd0 f6f0e4 fffaf0', .7) for q in ([(42, 80), (37, 74), (36, 68)], [(57, 80), (61, 76), (59, 71)])]
    for x in range(40, 60, 4): dots(o, ('c8c0b4', x, 81, 1, 1), ('fffaf0', x + 1, 80, 2, 1))
    return P(o, FACE['baker']['eyes'], 'f4c090|K14121e w fff8f0 W e0d4cc i 20284c I 40508c j 7488b8 P 0c0c18 * ffffff d a85048 m d07c70 l e89c88', (50, 58), E(47, 57, 'sssssssss', 'sssdddsss', 'ssssmssss'))
def strawhat(o, y, cx=50, w=38, crownw=19, band='2c5430 4c7c3c 78a850', to='6a4416 946420 bc8a34 d8ae54 ecca7c f8e4a8', tilt=0, h=17):
    """A straw hat from the front: the brim's far edge, the crown, a ribbon, and the brim in front with its weave."""
    yy = Y - y - (X - cx) * tilt; u = (X - cx) / w; b = (u ** 2 + (yy / 7.5) ** 2 <= 1); put(o, b, .62 - .32 * u - .03 * yy, to); cr_ = (((X - cx) / crownw) ** 4 + ((yy + 1) / h) ** 2 <= 1) & (yy <= 1); v = .74 - .36 * (X - cx) / crownw * .9 - .012 * (yy + h); put(o, cr_, v, to)
    wv = ((X + np.floor(yy)) % 4 < 1) & (np.floor(yy) % 2 == 0) & (b | cr_); q = o[..., :3][wv].astype(int); o[..., :3][wv] = np.round(q * [.86, .84, .78]); ar = np.abs(((X - cx) / w) ** 2 + (yy / 7.5) ** 2 - .55) < .05; o[..., :3][ar & b & ~cr_] = hexc(to.split()[1])[:3]
    rb = cr_ & (yy > -5); put(o, rb, .72 - .4 * (X - cx) / crownw, band); e = p.rim(b | cr_) | (p.rim(cr_) & cr_ & (yy > -h) & (yy < 0)); o[..., :3][e] = hexc(to.split()[0])[:3]; o[..., 3][b | cr_] = 255; un = nd.binary_dilation(b, iterations=1) & ~b & (yy > 0) & ~cr_ & (o[..., 3] > 0); lo = np.zeros_like(un); lo[3:] = b[:-3]; lo &= ~b & (o[..., 3] > 0) & (yy > 0); o[..., :3][lo] = np.round(o[..., :3][lo] * [.72, .62, .6]); return o
def beekeeper():
    o = full('baker'); hair, band, bow, dress, f, n, ear = bakerparts(o); o = recolour(o, hair | band, '5a3210 8a5618 b8802a dca848 f2cc74 fae8a8'); o[..., 3][(bow | (X < 31) & (Y < 48)) & (Y < 66)] = 0; o[:28] = 0; o[40:66, :30] = 0; o = main(o)
    locks(o, [([(35, 40), (33, 52), (36, 64), (33, 78)], (2.4, 4, 3.6, 1.6)), ([(62, 40), (65, 52), (63, 66)], (2, 3.4, 1.4))], '5a3210 8a5618 b8802a dca848 f2cc74', .56, amp=0); two(o, strand, [(38, 70), (41, 80), (40, 92)], (1.8, 2.2, 2.2), '2c3c1c 4c6828 7c9c3c a8c464', .6)
    strawhat(o, 30, 50, 40, 20, '7a4410 b87420 e8b040'); o = fl(o)
    e = [tuple([99 - st[0] - max(map(len, st[2])) + 1, st[1], [r.ljust(max(map(len, st[2])), '.')[::-1] for r in st[2]]]) for st in FACE['baker']['eyes']][::-1]
    for x, y in ((41, 53), (44, 54), (57, 53), (60, 54)): dots(o, ('dc9058', x, y, 1, 1))
    return P(o, e, 'f4c090|K3a2010 w fff8ec W ecd8c0 i 3c5c24 I 688c30 j 9cb84c P 1c2c10 * fffdf4 d b05838 m dc8058 l f09c78', (50, 58), E(46, 57, 'sdsssssds', 'ssdddddss', 'sssmmmsss'))
def gardener():
    o = full('baker'); hair, band, bow, dress, f, n, ear = bakerparts(o); o = recolour(o, hair, '0c080a 181012 261a1c 38282a 50383a 6c5050'); o = recolour(o, band, '181012 261a1c 38282a 50383a'); o = recolour(o, bow, '1c3418 3c6428 6c9840 a4c464')
    o = recolour(o, dress, '101e12 1c3420 2c4c2c 40683a 588048 78a05c'); cl = area([(39, 71), (45, 74), (51, 75), (57, 74), (60, 71), (64, 78), (64, 86), (34, 86), (35, 77)], False) & (o[..., 3] > 0); blob(o, cl, '101e12 1c3420 2c4c2c 40683a 588048 78a05c', .56, line=None); strand(o, [(40, 71), (45, 74), (51, 75), (57, 74), (60, 71)], (1, 1.3, 1.4, 1.3, 1), '1c3420 40683a 588048 78a05c', .7, amp=0); ap = area([(40, 80), (59, 80), (63, 99), (36, 99)], False); blob(o, ap, '6c5448 947868 b89c88 d4bca8 e8d4c0', .66); [strand(o, q, (1.6, 1.8, 1.4), '6c5448 947868 b89c88 d4bca8 e8d4c0', .62) for q in ([(41, 82), (37, 76), (36, 69)], [(58, 82), (61, 77), (59, 71)])]
    for x, y, b in ((24, 27, 1), (30, 20, 1), (38, 15, 1), (47, 13, 1), (55, 16, 1), (62, 21, 0), (22, 35, 1), (27, 40, 0), (34, 24, 0), (43, 19, 0)): ivy(o, x, y, b)
    e = [E(38, 44, '..KKKKKKs..', '.KKKKKKKKKs', 'sKwPPPPPwKs', 'sswP**PPwss', 'sswP*PPPwss', 'sswIPPPIwss', 'sssSjjjSsss'), E(54, 45, '.KKKKKs.', 'KKKKKKKK', 'KP**PPwK', '.P*PPPw.', '.IPPPIw.', 'ssSjjSs.')]
    for x, y in ((42, 53), (45, 54), (56, 54), (59, 53)): dots(o, ('d88c5c', x, y, 1, 1))
    return P(o, e, 'f0b080|K1a1014 w fff8ec W ecd8c0 I 40281c j 7c5438 P 1c1210 * fffdf4 d b05040 m dc8060 l f0a080', (50, 58), E(47, 57, 'sssssssss', 'sdddddds.', 'ssmmmmsss'))
def pip():
    """The bucket girl: a child, a plain blue dress buttoned to the neck, a white pinafore, one brown braid."""
    o = full('baker'); hair, band, bow, dress, f, n, ear = bakerparts(o); B = '3c1c10 5c3018 80461f a4622e c4844a dca870'; o = recolour(o, hair, B); o[66:] = 0; o[:, :26] = 0; o[:31] = 0; o[:60, :31] = 0
    b = np.zeros_like(o); p.torso(b, '1c2a40 2e4460 466486 6486a8 88a8c4 b0c8d8', top=72, wide=30, base=.56); m = (b[..., 3] > 0) & ~((o[..., 3] > 0) & (Y < 66)); o[m] = b[m]; W_ = '98a0ac bcc4cc dce0e0 f2f0e8 fffcf4'
    put(o, area([(44, 60), (56, 60), (57, 72), (43, 72)], False) & (Y > 62), .5, 'f0b07c f0b07c'); o[..., :3][(Y > 62) & (Y < 66) & (X > 43) & (X < 57) & (o[..., 3] > 0)] = hexc('d88858')[:3]
    for q in ([(42, 68), (50, 73), (45, 79), (36, 73)], [(58, 68), (50, 73), (55, 79), (64, 73)]): blob(o, area(q, False), W_, .7)
    dots(o, ('466486', 49, 74, 3, 3), ('88a8c4', 49, 74, 1, 1)); ap = area([(38, 82), (62, 82), (65, 99), (35, 99)], False); blob(o, ap, W_, .66); two(o, strand, [(39, 84), (35, 78), (34, 73)], (1.8, 2, 1.6), W_, .66)
    back = area([(32, 52), (30, 34), (36, 20), (48, 14), (60, 16), (67, 28), (68, 46), (64, 54), (62, 40), (52, 34), (42, 38), (38, 52)]); blob(o, back & (Y < 46), B, .5, line=True)
    locks(o, [([(52, 15), (42, 20), (34, 32), (33, 50)], (2, 5, 4.4, 1.4)), ([(52, 15), (62, 20), (66, 32), (65, 50)], (2, 5, 4, 1.4)), ([(52, 16), (46, 26), (40, 41)], (2, 4.6, 1)), ([(53, 16), (52, 28), (47, 43)], (2, 4.4, 1)), ([(53, 16), (57, 28), (55, 43)], (2, 4.4, 1)), ([(53, 16), (62, 28), (62, 44)], (2, 4.4, 1))], B, .58, band=(26, 3.5), amp=.24)
    for i, (x, y) in enumerate(((67, 53), (69, 60), (70, 67), (71, 74), (71, 81))): d = 1 if i % 2 else -1; strand(o, [(x + d * 3.4, y - 3), (x + d, y + 1), (x - d * 1.4, y + 4)], (1.4, 3, 1.4), B, .46, amp=0); strand(o, [(x - d * 3.8, y - 3), (x - d * 1.4, y), (x + d * 2, y + 4)], (1.6, 3.4, 1.4), B, .64, amp=0)
    dots(o, ('7c2028', 68, 85, 7, 3), ('c04838', 68, 85, 6, 2)); strand(o, [(71, 88), (72, 93)], (2.4, 2), B, .5, amp=0)
    e = [E(38, 44, '..KKKKKss..', '.KKKKKKKs..', 'KK*PPPwKs..', 's.**PPwss..', 's.PPPPwss..', 's.IIPIwss..', 'ssSjjSssss.'), E(53, 44, 'sKKKKKs.', 'KKKKKKKs', 'Kw*PPPKs', 'sw**PPss', 'swPPPPss', 'swIIPIss', 'sssjjSs.')]
    dots(o, ('f4a888', 39, 53, 4, 2), ('f4a888', 57, 53, 4, 2)); return P(o, e, 'f4bc90|K2c1610 w fff8ec W ecd8c0 I 7c4824 j b47c44 P 2c160c * fffdf4 d a85038 m dc8468 l f0a080', (50, 58), E(46, 57, 'sdsssssds', 'ssdddddss', 'sssssssss'))
def bait_seller():
    o = full('hero-him'); L, c, h, m = LCH(o); f = polys([(38, 43), (47, 40), (50, 32), (57, 34), (61, 43), (61, 54), (54, 63), (44, 63), (38, 54)]); hair = m & (Y < 63) & ~f & ~((L > 46) & (h < 58) & (Y > 44) & (c > 9)) ; o = recolour(o, hair, '101c28 1c3444 2c5264 447488 689cac 9cc4cc'); red = m & (Y > 66) & ((h < 46) | (h > 340)) & (c > 7) & (L < 60) & (np.abs(X - 48) < 12 + (Y < 80) * 2) & (Y > 70); o = recolour(o, red, '5a240c 8c4414 c06c20 e49c3c'); vest = m & (Y > 66) & ~red & (L < 48) & ((X < 42) | (X > 56)); o = recolour(o, vest, '122424 1e3c3c 305c58 48807a 6ca49a')
    o = fl(o); [strand(o, q, w, '4c1c10 7c3418 ac5020 d47c34', b, amp=0) for q, w, b in (([(34, 33), (42, 29), (52, 28), (62, 31), (66, 35)], (1.6, 2, 2, 2, 1.6), .6), ([(66, 34), (72, 38), (74, 45)], (1.6, 2, .7), .5), ([(66, 35), (69, 41), (69, 48)], (1.4, 1.8, .7), .6))]
    e = [E(39, 44, 'sKKKKKKKK', 'KKKKKKKKK', 'Kwi*PIwws', 'sswIPPIws', 'ssSjjjSss'), E(54, 44, 'KKKKKKKKKs', 'KKKKKKKKK.', 'Kwi*PIwsss', 'swIPPIwsss', 'ssSjjjSsss')]
    dots(o, ('f0d060', 32, 54, 2, 3)); return P(o, e, 'f09860|K14202c w fff4e8 W dccfc4 i 1c5048 I 388878 j 70b8a0 P 0c2824 * ffffff d a04c34 m d47c54 l f09868', (50, 57), E(46, 56, 'dssssssss', 'sdddddddd', 'sssssssss', 'sssSSSsss'))
def scruff(o, m, dark, k=.8):
    L = lab(o[..., :3])[..., 0]; o[..., :3][m & (o[..., 3] > 0) & (L > 55)] = hexc(dark)[:3]; return o
def carpenter():
    o = full('smith'); L, c, h, m = LCH(o); f = polys([(39, 42), (50, 40), (58, 41), (59, 52), (56, 62), (48, 64), (41, 60), (36, 52)]); hair = m & (Y < 60) & ~f & (L < 50); o = recolour(o, hair, '3c2410 60401a 8c6428 b88c40 d8b468 f0d898'); shirt = m & (Y > 60) & (L > 52) & (c < 11.5); o = recolour(o, shirt, '22344e 34507a 5478a4 80a0c4 aec4dc'); [scruff(o, a, '7a5020') for a in ()]
    BR = '4c2c10 74481c a0702c c89848 e4c074'; beardy(o, 51, 70, 11, BR, chin=62, seed=5, base=.5); dots(o, ('6a3c14', 34, 42, 12, 2)) if 0 else None; strand(o, [(17, 44), (22, 42), (28, 40)], (1, 1, 1), 'a07010 e0b030 f8e070', .7, amp=0); dots(o, ('f4d8b0', 14, 45, 2, 2), ('30283c', 13, 46, 1, 1))
    def over(o, mood): tash(o, 50, 55, 7, BR, 3, 2, .62); dots(o, ('b86038', 48, 52, 5, 1), ('dc8850', 49, 50, 3, 2)); [strand(o, q, (1, 1.6, .7), BR, .4, amp=0) for q in ([(39, 40), (44, 39), (49, 41)], [(60, 41), (57, 40), (54, 41)])]; return o
    return P(o, FACE['smith']['eyes'], 'e88858|K2c1810 w fff0d8 W e8c8a0 i 3c5c30 I 6c8c3c P 142010 * fffaf0 d 8c4028 m c86848 l e08c60', (50, 59), E(46, 58, '.........', '..ddddd..', '...mmm...'), over, fur='a0702c')
def turban(o, to, gem):
    m = area([(31, 38), (29, 26), (33, 15), (43, 8), (56, 8), (66, 14), (70, 25), (68, 37), (60, 34), (50, 32), (40, 34)]); blob(o, m, to, .56, puff=4)
    for q, w, b in (([(30, 34), (40, 28), (52, 20), (62, 11)], (2.6, 4, 4, 2), .62), ([(69, 34), (60, 28), (48, 20), (38, 12)], (2.6, 4, 4, 2), .52), ([(30, 27), (40, 21), (50, 13), (55, 9)], (2, 3.4, 3.4, 1.4), .66), ([(70, 26), (61, 20), (54, 14)], (2, 3.4, 1.6), .48), ([(31, 38), (41, 33), (50, 31), (59, 33), (68, 37)], (2.4, 3.4, 3.6, 3.4, 2.4), .62)): strand(o, q, w, to, b, amp=0)
    blob(o, ((X - 50) / 3.4) ** 2 + ((Y - 29) / 4) ** 2 <= 1, '5c3010 bc8428 f4d488', .7); blob(o, ((X - 50) / 2) ** 2 + ((Y - 29) / 2.6) ** 2 <= 1, gem, .7); return o
def sand_merchant():
    o = full('peddler'); L, c, h, m = LCH(o); sk = m & (h > 20) & (h < 85) & (c > 8) & (L > 45) & (Y > 38) & (Y < 72) & (X > 28) & (X < 62); hair = m & (Y < 66) & ~sk & (X > 24); sc = m & (Y > 58) & (h > 290) & (h < 345) & (c > 7); o = recolour(o, sk, '3c1a14 5e2c1e 84442a a8623c c4824e dca068'); o = recolour(o, hair, '14101a 241c28 382c38 50404c'); o = recolour(o, sc, '4c1810 7c2c18 b04c24 d47838 eca85c'); o[:36] = 0; o[36:52, :28] = 0; o[:60][:, 68:] = 0; o[34:52, 64:] = 0
    turban(o, '7c6440 a88c5c ccb07c e4cc9c f4e4bc fff6dc', '1c5c58 3c9c90 9ce4d0'); strand(o, [(68, 34), (74, 46), (72, 60), (75, 74)], (3, 4, 4, 1.6), 'a88c5c ccb07c e4cc9c f4e4bc', .5, amp=0); o = main(o)
    e = [E(41, 45, '.KKKKKKK.', 'KKKKKKKKs', 'swi*Pwwss', 'swIPPwsss', 'ssSSSssss'), E(55, 45, '.KKKKK.', 'KKKKKKK', 'wi*Pws.', 'wIPPws.', 'ssSSs..')]
    def over(o, mood): tash(o, 52, 55, 6, '100c12 201820 382a30 50403c', 2, 1.6, .5); [strand(o, q, w, '100c12 201820 382a30 50403c', .5, amp=0) for q, w in (([(48, 61), (50, 66), (52, 70)], (2, 2.6, .8)), ([(55, 61), (54, 66), (52, 70)], (2, 2.4, .8)))]; [dots(o, ('1c141a', x, 42, 6, 1), ('1c141a', x + d, 41, 5, 1)) for x, d in ((42, -1), (55, 2))]; return o
    return P(o, e, '94502f|K180c12 w fff0d8 W d8bc98 i 1c4c44 I 3c8c7c P 0c1c1c * fffaf0 d 5c2018 m 9c4c34 l b86848', (52, 58), E(47, 57, 'ssssssssd', 'sddddddds', 'ssssssss.'), over)
def bodyof(to, wide=40, top=70, folds=((-26, 6, 2), (-15, -3, 2), (13, 3, 2), (26, -5, 2)), base=.55):
    b = np.zeros((H, W, 4), np.uint8); p.torso(b, to, top=top, wide=wide, folds=folds, base=base); return b
def under(o, b, y=62):
    """A new body under the artist's head."""
    q = b.copy(); m = (o[..., 3] > 0) & ((Y < y) | (b[..., 3] == 0) & (Y < y + 4)); q[m] = o[m]; return q
def cap(o, to, peak, band=None, y=30):
    m = area([(30, y), (27, y - 8), (32, y - 16), (45, y - 20), (60, y - 19), (71, y - 13), (74, y - 6), (70, y)]); blob(o, m, to, .56, puff=4)
    for q, b in (([(50, y - 19), (42, y - 12), (38, y - 3)], .66), ([(50, y - 19), (59, y - 12), (62, y - 3)], .46), ([(50, y - 19), (50, y - 12), (50, y - 4)], .6)): strand(o, q, (.6, 1.2, .6), to, b - .2, line=False, amp=0)
    blob(o, area([(31, y - 2), (50, y - 5), (69, y - 2), (72, y + 4), (60, y + 3), (50, y + 1), (40, y + 3), (28, y + 4)]), peak, .6); blob(o, ((X - 50) / 2.4) ** 2 + ((Y - y + 20) / 1.8) ** 2 <= 1, to, .7); return o
def sweeper():
    o = fl(full('smith')); L, c, h, m = LCH(o); f = polys([(40, 44), (50, 40), (60, 42), (62, 52), (58, 60), (51, 64), (43, 62), (39, 52)]); hair = m & (Y < 60) & ~f & (L < 50); o = recolour(o, hair, GREY); o[62:, 0:] = np.where((Y[62:] > 66)[..., None], 0, o[62:]); o[58:, 64:] = 0
    L, c, h, m = LCH(o); dk = m & (Y > 34) & (Y < 70) & ((h > 300) | (h < 40)) & (c > 6) & (L <= 26); o[dk, :3] = hexc('3c2620')[:3]; o[m & (Y > 32) & (Y < 41) & ((h < 48) | (h > 340)) & (c > 12), :3] = hexc('d08858')[:3]; red = m & (Y > 38) & (Y < 68) & (X > 32) & (X < 74) & (h < 52) & (c > 8) & (L > 26) & (L < 72); flesh = m & (Y > 38) & (Y < 68) & (c > 8) & (h < 80); shade = nd.uniform_filter(red.astype(float), 5) / np.maximum(nd.uniform_filter(flesh.astype(float), 5), .05); o[flesh & (shade >= .5) & (L < 78), :3] = hexc('d08858')[:3]; o[red & (shade < .5), :3] = hexc('e8a068')[:3]; o[flesh & (shade > .9) & (L < 46), :3] = hexc('a8603c')[:3]   # one shaded side to his face, not patches
    o = under(o, bodyof('201812 3a2a1e 58402c 78583c 987450 b89468'), 66); cap(o, '202c3a 34485c 4c667e 6c88a0 94acbe b8ccd8', '141c28 2a3a4c 445a70 647e94', y=33)
    G = '1c3020 2c4c2c 48703c 6c9450 94b46c bcd090'; [strand(o, q, w, G, b, amp=0) for q, w, b in (([(33, 66), (42, 73), (52, 75), (62, 72), (68, 65)], (3, 4.4, 5, 4.4, 3), .5), ([(35, 71), (44, 77), (54, 78), (64, 74)], (3, 4, 4, 2), .62), ([(57, 78), (62, 84), (62, 94)], (3, 4.6, 4.4), .5))]; [dots(o, (G.split()[1], x, 88, 1, 3)) for x in (60, 64)]
    for sx in (30, 70): d = 1 if sx < 50 else -1; blob(o, area([(sx, 74), (sx + 8 * d, 72), (sx + 12 * d, 92), (sx + 4 * d, 96)], False), '3a2a1e 58402c 78583c 987450', .56) if 0 else None
    def over(o, mood):
        tash(o, 50, 55, 8, GREY, 4, 2.4, .56); dots(o, ('c86c4c', 48, 51, 5, 2), ('ec9c74', 48, 51, 2, 1), ('a04c38', 49, 53, 4, 1)); [dots(o, ('d08058', *q)) for q in ((38, 50, 3, 1), (39, 52, 2, 1), (59, 50, 3, 1), (40, 57, 1, 3), (60, 57, 1, 3))]; [strand(o, q, (1, 1.7, .8), GREY, .5, amp=0) for q in ([(36, 42), (40, 40), (44, 41.5)], [(51, 41), (56, 39.6), (61, 42)])]; return o
    e = [E(38, 43, 'SSSSSSS', 'KKKKKKK', 'wi*Piws', 'wiPPiws', 'sSSSSSs'), E(50, 42, '.SSSSSSSS.', 'KKKKKKKKKs', 'swwi*Piwws', 'sswiPPiwss', 'ssSSSSSSss')]
    return P(o, e, 'e88c60|K281a1c w fcecd4 W dcc0a4 i 4c4030 I 84745c P 1c1414 * fffaf0 d 7c3428 m b8604c l d88464', (50, 60), E(46, 59, 'sssssssss', 'ssddddds.', 'sssmmmsss'), over)
def net_mender():
    o = full('becalyn'); L, c, h, m = LCH(o); face = area([(38, 43), (46, 40), (50, 33), (54, 40), (62, 43), (62, 55), (55, 64), (45, 64), (38, 55)], False); hair = m & ~face & ~((np.abs(X - 50) < 9) & (Y > 60)) & ~((h > 130) & (h < 250) & (Y > 60)); hair[(Y > 66)] = False; o = recolour(o, hair, GREY); o[(np.abs(X - 50) > 21 - np.maximum(0, Y - 50) * .3) & (Y > 44) | (Y > 58) & (np.abs(X - 50) > 13)] = 0; o = widen(o, 1, 46); b = bodyof('102c2c 1c4844 306c64 4c9084 74b0a0', 37, 71); o = under(o, b, 65); neck = area([(43, 62), (57, 62), (58, 74), (50, 80), (42, 74)], False); put(o, neck & (Y > 63), .5, 'f0b48c f0b48c'); o[..., :3][neck & (Y > 63) & (Y < 69)] = hexc('dc9068')[:3]
    K_ = '4c1820 7c2830 ac4444 cc6c5c e49880 f4c0a4'; o[(Y < 35) & (np.abs(X - 50) > 16)] = 0; k = area([(33, 38), (31, 27), (36, 15), (46, 9), (57, 9), (66, 16), (70, 28), (68, 39), (62, 30), (50, 25), (38, 30)]); blob(o, k, K_, .56, puff=4)
    for q in ([(34, 34), (42, 27), (50, 25), (58, 27), (67, 34)],): strand(o, q, (1.4, 1.6, 1.6, 1.6, 1.4), K_, .66, amp=0)
    for x, y in ((40, 18), (48, 13), (57, 14), (64, 21), (45, 22), (54, 21), (36, 26), (66, 30), (60, 26), (50, 18)): dots(o, ('fbe8cc', x, y, 2, 2), ('e8b8a0', x + 1, y + 1, 1, 1))
    strand(o, [(67, 38), (74, 42), (79, 40)], (2.4, 3, .8), K_, .56, amp=0); strand(o, [(67, 39), (73, 47), (74, 54)], (2.4, 3, .8), K_, .5, amp=0)
    for sx in (-1, 1):
        for i, y in enumerate((60, 66, 72, 78)): x = 50 + sx * (15.5 + i * .5); d = sx * (1 if i % 2 else -1); strand(o, [(x + d * 2.6, y - 3), (x, y), (x - d * 1.8, y + 3)], (1.2, 2.6, 1), GREY, .5, amp=0); strand(o, [(x - d * 2.8, y - 2), (x - d, y + 1), (x + d * 1.6, y + 4)], (1.2, 2.6, 1), GREY, .66, amp=0)
        dots(o, ('ac4444', int(50 + sx * 17) - 2, 82, 5, 2)); strand(o, [(50 + sx * 17, 84), (50 + sx * 17, 89)], (2, 1), GREY, .55, amp=0)
    S_ = '5c4428 8c6c40 b8945c d8b880 f0dcac'; sh = area([(41, 67), (50, 81), (59, 67), (70, 71), (82, 79), (87, 90), (88, 99), (72, 99), (62, 92), (50, 86), (38, 92), (28, 99), (12, 99), (13, 90), (18, 79), (30, 71)], False) & ~neck; blob(o, sh, S_, .58); kn = sh & (((X + Y) % 6 == 0) | ((X - Y) % 6 == 0)) & ~p.rim(sh); o[..., :3][kn] = np.round(o[..., :3][kn] * [.84, .8, .74]); [strand(o, q, (.8, 1.4, .8), S_, .8, amp=0) for q in ([(41, 68), (46, 76), (50, 81)], [(59, 68), (54, 76), (50, 81)])]; blob(o, ((X - 50) / 2.6) ** 2 + ((Y - 83) / 2.6) ** 2 <= 1, '4c1820 ac4444 e49880', .7)
    for sx in (-1, 1):
        for i, y in enumerate((60, 66, 72, 78)): x = 50 + sx * (15.5 + i * .5); d = sx * (1 if i % 2 else -1); strand(o, [(x + d * 2.6, y - 3), (x, y), (x - d * 1.8, y + 3)], (1.2, 2.6, 1), GREY, .5, amp=0); strand(o, [(x - d * 2.8, y - 2), (x - d, y + 1), (x + d * 1.6, y + 4)], (1.2, 2.6, 1), GREY, .66, amp=0)
        dots(o, ('ac4444', int(50 + sx * 17) - 2, 82, 5, 2)); strand(o, [(50 + sx * 17, 84), (50 + sx * 17, 89)], (2, 1), GREY, .55, amp=0)
    S_ = '5c4428 8c6c40 b8945c d8b880 f0dcac'; two(o, strand, [(38, 71), (30, 76), (22, 84), (18, 94)], (3, 6, 7, 6), S_, .56, amp=0) if 0 else None
    sh = area([(40, 69), (50, 82), (60, 69), (74, 74), (84, 86), (86, 99), (62, 99), (50, 88), (38, 99), (14, 99), (16, 86), (26, 74)], False) & ~neck; sh &= (np.abs(X - 50) > 20) | (Y < 84); mm = sh & ~((np.abs(np.abs(X - 50) - 17) < 4.4) & (Y > 58)); blob(o, mm, S_, .58); kn = mm & (((X + Y) % 6 == 0) | ((X - Y) % 6 == 0)) & (Y > 72); o[..., :3][kn] = np.round(o[..., :3][kn] * [.84, .8, .74])
    for q in ((39, 52, 3, 1), (40, 54, 1, 3), (59, 52, 3, 1), (59, 54, 1, 3)): dots(o, ('e8a480', *q))
    e = [E(37, 44, '...SSSS....', '.SSSSSSSSs.', 'sKKKKKKKKKs', 'ssWi*PIwKss', 'sssIPPIwsss', 'sssSSSSssss', 'ssSssssSsss'), E(54, 44, '...SSSS....', '.SSSSSSSSs.', 'sKKKKKKKKKs', 'ssKwi*PIWss', 'ssswIPPIsss', 'ssssSSSSsss', 'sssSssssSss')]
    return P(o, e, 'e4a07c|K3c2828 w fcf0e4 W dccac0 i 3c4c50 I 6c8480 P 201c20 * ffffff d a04838 m c87058 l e09078', (50, 58), E(46, 57, 'sdsssssds', 'ssdddddss', 'sssmmmsss'))
def broad(k, n=3): return widen(full(k), n, 43)
def baldskin(o, y0=16, half=17, cy=36):
    """A bare head: the scalp in the same light as the face."""
    m = ((X - 50) / half) ** 2 + ((Y - cy) / (cy - y0)) ** 2 <= 1; m &= Y < cy + 4; v = .84 - .016 * (X - 44) - .0016 * (X - 44) ** 2 + .010 * (Y - 26) * (Y < 26); put(o, m, np.clip(v, .12, .98), 'a8583c d88858 f0b07c fccc98 fcd8a8 ffe8c8'); gl = ((X - 43) / 4) ** 2 + ((Y - 23) / 2) ** 2 <= 1; o[..., :3][gl] = hexc('fff4dc')[:3]; e = p.rim(m) & (Y < cy - 2); o[..., :3][e] = hexc('7a3424')[:3]; return o
MEN = dict(clean=lambda o: o)
def manbase(n=3, skin=None):
    """A heavy, older face on the boy's drawing: broader, no hair, new body to come."""
    o = full('hero-him'); L, c, h, m = LCH(o); f = polys([(37, 44), (62, 44), (61, 54), (54, 64), (44, 64), (38, 54)]) & (Y >= 44); sk = np.array(hexc('ffcb84')[:3]); g = f & ((h > 62) & (c > 8.5) & (L < 78) | (L < 40)); o[..., :3][g] = sk; o[(Y < 44) | ((X < 36) | (X > 63)) & (Y < 66)] = 0; o[66:] = 0; o[(Y > 55) & (np.abs(X - 49.5) > 13.5 - np.maximum(0, Y - 57) * .9) & (Y < 64)] = 0; o[(Y > 62) & (np.abs(X - 49.5) > 8)] = 0; o[..., :3][(o[..., 3] > 0) & (np.abs(X - 49.5) > 10) & (Y > 46) & (LCH(o)[0] < 72)] = hexc('f0a468')[:3]; return widen(o, n, 40)
def ears(o, xs=(32, 68), y=48):
    for x in xs: m = ((X - x) / 3.4) ** 2 + ((Y - y) / 5.4) ** 2 <= 1; blob(o, m & (o[..., 3] == 0), 'a04c34 d88058 f4b07c fccc98', .62); dots(o, ('d88058', x - 1, y - 2, 1, 5))
    return o
def oldface(o, sk='ffcb84'):
    A_ = area([(33, 40), (67, 40), (67, 50), (65, 58), (58, 66), (42, 66), (35, 58), (33, 50)], False); fill = A_ & ((o[..., 3] == 0) | (Y > 57)); o[fill] = hexc(sk); d = nd.distance_transform_edt(np.pad(A_, 1))[1:-1, 1:-1]; o[..., :3][A_ & (d < 3.4) & (X > 50) & (Y > 44)] = hexc('f0a468')[:3]; o[..., :3][A_ & (Y > 62)] = hexc('f0a468')[:3]; e = p.rim(A_) & (Y > 42); o[..., :3][e] = hexc('9c4c2c')[:3]; nk = (np.abs(X - 50) < 9) & (Y > 65) & (Y < 74); o[nk] = hexc('d88650'); return o
def harbourmaster():
    o = oldface(manbase(4)); o = under(o, bodyof('0c1428 16223e 243658 385078 547098 7c98b8', 42, 69), 66); wh = area([(42, 66), (50, 72), (58, 66), (60, 74), (50, 84), (40, 74)], False); blob(o, wh, 'a0a4ac c8ccd0 e8e8e4 fffcf4', .7); strand(o, [(50, 72), (50, 80), (51, 90)], (2, 3, 3.4), '4c1018 8c2028 bc3c38 dc6c58', .56, amp=0)
    for sx in (-1, 1):
        q = [(50 + sx * 8, 66), (50 + sx * 17, 71), (50 + sx * 15, 80), (50 + sx * 4, 94), (50 + sx * 2, 84)]; blob(o, area(q, False), '0c1428 16223e 243658 385078 547098', .62 - .06 * sx); ep = area([(50 + sx * 27, 72), (50 + sx * 41, 74), (50 + sx * 43, 79), (50 + sx * 27, 77)], False); blob(o, ep, '5c3010 8c5418 bc8428 e0b04c f4d488', .66); [dots(o, ('8c5418' if i % 2 else 'e0b04c', int(50 + sx * (29 + i * 1.7)), 78, 1, 4)) for i in range(8)]; dots(o, ('e0b04c', 50 + sx * 14 - 1, 84, 3, 3), ('fff0c0', 50 + sx * 14 - 1, 84, 1, 1))
    ears(o, (31, 69)); two(o, strand, [(35, 36), (32, 44), (34, 54), (38, 60)], (2.4, 3, 2.8, 1.4), GREY, .54, amp=0)
    N = '0c1428 1a2a4c 2a4470 44649c 6c8cbc'; blob(o, area([(28, 26), (25, 17), (34, 9), (50, 6), (66, 9), (75, 17), (72, 26), (50, 23)]), N, .6, puff=5); blob(o, area([(29, 25), (50, 22), (71, 25), (70, 34), (50, 31), (30, 34)]), '080c18 121c34 1e2e50 2c4068', .5); [strand(o, q, (.8,) * 3, '8c5418 bc8428 e0b04c f4d488', .7, line=False, amp=0) for q in ([(30, 33), (50, 30), (70, 33)], [(30, 26), (50, 23), (70, 26)])]; blob(o, area([(30, 33), (50, 30), (70, 33), (73, 39), (60, 37), (50, 36), (40, 37), (27, 39)]), '05070c 10141f 20283a 3c4860 7484a0', .66); blob(o, ((X - 50) / 4) ** 2 + ((Y - 23) / 4.4) ** 2 <= 1, '5c3010 8c5418 bc8428 e0b04c f4d488', .7); dots(o, ('1a2a4c', 50, 21, 1, 5), ('1a2a4c', 48, 23, 5, 1), ('1a2a4c', 48, 25, 1, 1), ('1a2a4c', 52, 25, 1, 1))
    def over(o, mood):
        blob(o, area([(46, 47), (54, 47), (56, 53), (50, 56), (44, 53)]), '8c3c30 c0604c e08868 f4ac84 fccca4', .66, line=None); dots(o, ('fff0d8', 47, 49, 2, 1)); tash(o, 50, 57, 13, GREY, 5, 3.6, .62); tash(o, 50, 56, 8, GREY, 3, 2.4, .74); [strand(o, q, (1.2, 2.2, 1), GREY, .56, amp=0) for q in ([(35, 43), (40, 40.5), (46, 43)], [(65, 43), (60, 40.5), (54, 43)])]; dots(o, ('e88c68', 36, 52, 5, 2), ('e88c68', 59, 52, 5, 2)); return o
    e = [E(36, 44, '.KKKKKKKs', 'swi*PIwss', 'ssIPPIsss', 'sSSSSSSss', 'ssSSSSsss'), E(54, 44, 'sKKKKKKK.', 'sswi*PIws', 'sssIPPIss', 'ssSSSSSSs', 'sssSSSSss')]
    return P(o, e, 'e89868|K241a1c w fff4e4 W dcc8b8 i 24405c I 4c7898 P 101824 * ffffff d 7c2c28 m b45848 l d88468', (50, 62), E(46, 61, '.........', '..ddddd..', '...mmm...'), over)
def nobleman():
    HG = '1c181c 343034 504a4c 6c6464 8a8080 a89e9c'
    o = oldface(manbase(4)); baldskin(o, 15, 18, 40); o = under(o, bodyof('120a14 22121f 34202e 482e40 5e4054 78566a', 42, 71), 67); [strand(o, q, (1.4, 1.6, 1.6), '5c3010 8c5418 bc8428 e0b04c f4d488', .64, amp=0) for q in ([(50, 80), (50, 86), (50, 94)], [(28, 76), (34, 84), (36, 95)], [(72, 76), (66, 84), (64, 95)])]
    for q, sd, v in (([(24, 72), (34, 67), (50, 70), (50, 83), (38, 84), (26, 80)], 5, .7), ([(76, 72), (66, 67), (50, 70), (50, 83), (62, 84), (74, 80)], 6, .56)): fluff(o, q, '8c7c74 b8a89c dccfc0 f0e8d8 fcf8ec', sd, v)       # a thick white fur collar, and the gold chain lying on it
    GD = '5c3010 8c5418 bc8428 e0b04c f4d488 fff0c0'; strand(o, [(33, 66), (40, 71), (50, 73), (60, 71), (67, 66)], (2, 2.8, 3, 2.8, 2), GD, .56, amp=0)
    for x in range(35, 67, 4): y = int(round(73 - ((x - 50) / 17) ** 2 * 6)); dots(o, ('fff0c0', x, y - 1, 2, 1), ('8c5418', x + 2, y - 1, 1, 3))
    ears(o, (30, 70), 47); [strand(o, q, w, HG, b, amp=0) for sx in (0, 1) for q, w, b in (((lambda q: mi(q) if sx else q)([(33, 30), (29, 38), (30, 48), (34, 56)]), (1.6, 3.4, 3.4, 1.4), .56 - sx * .1), ((lambda q: mi(q) if sx else q)([(32, 34), (27, 42), (27, 50)]), (1.4, 2.8, 1), .66 - sx * .1))]
    def over(o, mood):
        blob(o, area([(47, 46), (53, 46), (55, 53), (50, 55), (45, 53)]), 'a85040 d4805c f0a87c fccca0', .66, line=None); tash(o, 50, 57, 11, HG, 1, 2.6, .66); [strand(o, q, (.8, 1.6, .7), HG, .66, amp=0) for q in ([(40, 58), (37, 57), (36, 54)], [(60, 58), (63, 57), (64, 54)])]; [strand(o, q, (.8, 1.4, .8), HG, .46, amp=0) for q in ([(36, 41), (41, 38.5), (46, 40)], [(64, 41), (59, 38.5), (54, 40)])]; dots(o, ('f0a07c', 36, 51, 5, 2), ('f0a07c', 60, 51, 5, 2), ('e8a47c', 42, 33, 7, 1), ('e8a47c', 52, 33, 7, 1), ('e8a47c', 44, 30, 12, 1)); return o
    e = [E(36, 43, 'ssSSSSSss', '.KKKKKKKs', 'sKi*PiwKs', 'sssIPIsss', 'sSSSSSSss'), E(54, 43, 'ssSSSSSss', 'sKKKKKKK.', 'sKwi*PiKs', 'sssIPIsss', 'ssSSSSSSs')]
    return P(o, e, 'e8a070|K2c1c20 w fff4e8 W dcc8b8 i 4c3020 I 805838 P 1c1210 * fffaf0 d 8c3430 m c06050 l e09078', (50, 61), E(46, 59, 'sssssssss', 'sssdddsss', 'ssmmmmmss', 'ssssmssss'), over)
def farmer():
    o = fl(full('osk')); L, c, h, m = LCH(o); f = polys([(38, 43), (46, 38), (58, 42), (62, 50), (57, 60), (50, 65), (42, 61), (38, 53)]); hair = m & (Y < 64) & ~f & (Y > 30); o = recolour(o, hair, '5a5c68 84889a acb0ba ced0d2 e8e8e4 fcfaf4'); o[66:] = 0; o[:32] = 0; L, c, h, m = LCH(o); o[(X > 61) & (Y > 50) & ((c > 9) | (c > 4) & ((h < 40) | (h > 330)))] = 0; o = under(o, bodyof('1c3424 2c5034 447048 60905c 84b078 a8cc98', 40, 71), 64); G = '101c14 1a3020 284630 3a5c3e 507850'
    blob(o, area([(38, 82), (62, 82), (66, 99), (34, 99)], False), G, .56); [strand(o, q, (2.4, 2.6, 2.6), G, .58, amp=0) for q in ([(33, 69), (36, 77), (40, 85)], [(67, 69), (64, 77), (60, 85)])]; dots(o, ('e0b04c', 39, 84, 3, 3), ('fff0c0', 39, 84, 1, 1), ('e0b04c', 58, 84, 3, 3), ('fff0c0', 58, 84, 1, 1)); Wh = '6c7080 989cac c0c4cc dcdee0 f0f0ec fffefa'
    beardy(o, 53, 84, 12.5, Wh, chin=62, seed=9, base=.62); strawhat(o, 32, 50, 40, 20, '1c3018 34582c 5c8440'); strand(o, [(66, 28), (71, 24), (76, 25)], (1, 1.6, .6), G, .6, amp=0)
    def over(o, mood): tash(o, 50, 56, 11, Wh, 5, 2.8, .72); blob(o, area([(47, 48), (52, 48), (54, 53), (50, 55), (46, 53)]), 'a84c38 d47c58 eca078 f8c498', .66, line=None); [strand(o, q, (1, 2, .8), Wh, .6, amp=0) for q in ([(37, 43), (41, 40.6), (46, 42)], [(63, 43), (59, 40.6), (53, 42)])]; dots(o, ('ec9468', 38, 52, 4, 2), ('ec9468', 58, 52, 4, 2)); return o
    e = [E(37, 44, '.sKKKKss', 'sKKKKKKs', 'Kwi*PiwK', 'sswIIwss', 'SsssssSs'), E(53, 44, 'ssKKKKs.', 'sKKKKKKs', 'Kwi*PiwK', 'sswIIwss', 'sSsssssS')]
    return P(o, e, 'e8985c|K2c1a18 w fff4e0 W e0c8a8 i 2c4c5c I 5c8ca0 P 141c20 * ffffff d 8c3828 m c0604c l e09070', (50, 61), E(46, 60, '.........', '..ddddd..', '...mmm...'), over, fur='c0c4cc', clear=[(37, 41), (62, 41), (62, 57), (37, 57)])
def fisher():
    o = full('old-knight'); L, c, h, m = LCH(o); f = polys([(38, 42), (47, 40), (57, 41), (59, 52), (54, 63), (45, 65), (38, 58), (35, 50)]); hair = m & (Y < 62) & ~f & (L < 52); o = recolour(o, hair, GREY); sk = m & f & (L > 40) & (h < 90); o = recolour(o, sk, '7c3420 b05c38 d08450 e4a064 eeb478', (1, 90)); o[64:] = 0; o[:36, :34] = 0; o[:36, 64:] = 0; o[60:, :36] = 0; o = under(o, bodyof('4c3008 7c5410 b07c18 d8a42c ecc450 f8e084', 42, 70), 64)
    Yl = '4c3008 7c5410 b07c18 d8a42c ecc450 f8e084'; [blob(o, area(q, False), Yl, b) for q, b in (([(40, 65), (50, 78), (46, 88), (28, 74)], .7), ([(60, 65), (50, 78), (54, 88), (72, 74)], .56))]; dots(o, ('7c5410', 50, 80, 1, 10), ('3c2408', 52, 84, 3, 3), ('b07c18', 52, 84, 1, 1))
    beardy(o, 52, 78, 12, GREY, chin=63, seed=12, base=.6)
    blob(o, area([(33, 32), (33, 20), (41, 11), (51, 8), (61, 12), (67, 21), (67, 32), (50, 28)]), Yl, .62, puff=5); [strand(o, q, (.5, 1, .5), Yl, .3, line=False, amp=0) for q in ([(50, 9), (44, 18), (42, 28)], [(51, 9), (57, 18), (59, 28)])]; b = area([(20, 37), (30, 29), (50, 25), (70, 29), (80, 37), (72, 40), (60, 35), (50, 34), (40, 35), (28, 40)]); blob(o, b, Yl, .64, puff=3); lo = np.zeros_like(b); lo[3:] = b[:-3]; lo &= ~b & (o[..., 3] > 0) & (Y > 30) & (Y < 45); o[..., :3][lo] = np.round(o[..., :3][lo] * [.7, .6, .58])
    def over(o, mood): tash(o, 49, 56, 10, GREY, 5, 2.8, .72); blob(o, area([(46, 48), (51, 48), (53, 53), (49, 55), (45, 53)]), '8c3424 bc5c3c d88454 ecac74', .66, line=None); [strand(o, q, (1, 2, .9), GREY, .66, amp=0) for q in ([(36, 44), (40, 42), (45, 43.6)], [(60, 44), (56, 42), (51, 43.6)])]; [dots(o, ('b8643c', *q)) for q in ((35, 49, 2, 1), (36, 51, 2, 1), (58, 49, 2, 1), (57, 51, 2, 1), (39, 53, 3, 1), (54, 53, 3, 1))]; return o
    e = [E(37, 45, '.KKKKKKKs', 'sKwi*Piss', 'sssSSSSss'), E(51, 45, 'sKKKKKK.', 'swi*PiKs', 'ssSSSSs.')]
    return P(o, e, 'c07848|K2c1814 w fcecd4 W dcc0a0 i 24485c I 4c84a0 P 101c28 * ffffff d 7c2c24 m b05440 l d08060', (49, 61), E(45, 60, '.........', '..ddddd..', '...mmm...'), over, fur='b8bcc2', clear=[(37, 44), (60, 44), (59, 53), (38, 53)])
def old_lord():
    """The windblown one: a very long nose, a pale scarf, a ragged blue cloak, and always the wind."""
    o = np.zeros((H, W, 4), np.uint8); w = full('wizard'); L, c, h, m = LCH(w); f = area([(38, 44), (50, 38), (60, 43), (61, 53), (57, 62), (51, 66), (45, 62), (40, 55)], False); keep = w.copy(); keep[~(f | area([(40, 36), (60, 36), (61, 46), (39, 46)], False))] = 0; Lk = LCH(keep); keep[(Lk[0] < 45) & (Y < 48) & Lk[3]] = hexc('e8b498'); keep = recolour(keep, keep[..., 3] > 0, '5a4e4c 7c6c66 a0907e bcae98 d0c4ae e2d8c4', (4, 96))
    C = '141c2c 24324a 384c68 506888 7088a4 98acc0'; b = bodyof(C, 42, 70, ((-31, 9, 2), (-22, 6, 2), (-10, 2, 2), (9, -3, 2), (20, -6, 2), (30, -9, 2)), .5); o = b; G = '34363e 545862 787c86 9c9ea2 bcbeba dadad0'
    for q, wd, bb in (([(59, 27), (67, 28), (75, 24)], (2.4, 3, .7), .46), ([(61, 32), (71, 33), (80, 29)], (3.2, 3.6, .7), .5), ([(62, 38), (73, 40), (83, 37)], (3.4, 3.6, .7), .42), ([(62, 45), (71, 48), (79, 47)], (3, 2.8, .7), .38)): strand(o, q, wd, '26262e 3a3c46 545862 787c86 9c9ea2', bb, amp=0)   # what hair he has is at the back, and it's leaving
    k = keep[..., 3] > 0; o[k] = keep[k]; hd = area([(38, 46), (37, 32), (42, 23), (52, 20), (61, 25), (63, 36), (61, 46), (56, 36), (46, 35)]); put(o, area([(39, 44), (39, 30), (46, 24), (56, 24), (61, 32), (61, 44)]) & (Y < 42), np.clip(.8 - .016 * (X - 42) - .006 * (30 - Y), .3, .95), '7c6c66 a0907e bcae98 d0c4ae e2d8c4')
    for q, wd, bb in (([(38, 47), (36.4, 41), (37.4, 35)], (1.6, 2.4, 1), .4), ([(38, 40), (36, 37), (37, 32)], (1.2, 1.6, .5), .5), ([(46, 27), (54, 21.6), (64, 21)], (.5, 1, .4), .7), ([(51, 25), (59, 21.4), (69, 23)], (.5, 1, .4), .6)): strand(o, q, wd, '26262e 3a3c46 545862 787c86 9c9ea2', bb, amp=0)
    [dots(o, ('bcae98', x, y, w_, 1)) for x, y, w_ in ((45, 32, 9), (47, 35, 8), (46, 38, 5))]
    S_ = '5c7078 8098a0 a4b8bc c4d2d0 dfe8e2 f6faf2'
    for q, wd, bb in (([(22, 74), (35, 80), (50, 82), (65, 79), (77, 72)], (4, 6, 6.4, 6, 4), .46), ([(28, 69), (38, 75), (50, 77), (62, 74), (72, 67)], (3.4, 5, 5.4, 5, 3.4), .56), ([(34, 64), (41, 70), (50, 72), (59, 69), (66, 63)], (2.4, 3.8, 4.2, 3.8, 2.4), .66), ([(68, 69), (78, 64), (88, 67), (96, 62)], (4, 5, 4, .8), .56), ([(70, 74), (80, 74), (88, 79), (96, 76)], (3.4, 4.4, 3.4, .8), .48)): strand(o, q, wd, S_, bb, amp=0)
    def over(o, mood):
        n = area([(47, 44), (52, 44), (54, 52), (56, 62), (57, 69), (53, 73), (49, 70), (47, 62), (46, 52)]); blob(o, n, '5a4e4c 8c7c70 b0a08c ccc0a8 e0d6c0 f2ecd8', .62, puff=2.4); dots(o, ('fbf6e6', 49, 50, 1, 9), ('fbf6e6', 51, 62, 2, 5), ('7c6c66', 55, 68, 1, 2), ('b07c74', 53, 69, 3, 2)); [strand(o, q, (1, 1.8, .8), G, .34, amp=0) for q in ([(38, 45), (42, 42.4), (47, 45)], [(62, 45), (58, 42.4), (53, 45)])]; [dots(o, ('a0907e', *q)) for q in ((41, 54, 1, 4), (59, 54, 1, 4), (42, 58, 2, 1), (58, 58, 1, 1))]; return o
    e = [E(37, 46, 'KKKKKKKKKs', 'sKwi*PiwKs', 'ssWIPPIwss', 'sssSSSSsss', 'ssSssssSss'), E(54, 46, 'KKKKKKKK', 'swi*PiwK', 'swIPPIWs', 'ssSSSSss', 'sSssssSs')]
    return P(o, e, 'b0a08c|K24262e w f4f4ec W ccd0cc i 34586c I 6c9cb0 P 141c24 * ffffff d 4c4044 m 807474 l 9c9490', (45, 62), None, over)
def guard():
    """The spear guard of the kingdom: round steel hat, nothing but eyes under it, the light blue coat."""
    o = full('guard-archer'); L, c, h, m = LCH(o); coat = m & (Y > 58) & ~((h > 20) & (h < 100) & (c > 5)) & (L > 17); dark = m & area([(38, 46), (62, 46), (62, 62), (50, 66), (39, 62)]); coat &= ~dark; o = recolour(o, coat, '18263c 2a4262 40628a 5c84ac 82a8c8 b0cce0 d4e4ec', (1, 99)); L, c, h, m = LCH(o); o[(X < 26) & (Y < 72) & (Y > 45)] = 0; o = main(o); ar = area([(4, 90), (8, 80), (16, 72), (26, 68), (34, 90)], False); new = ar & (o[..., 3] == 0); b = np.zeros_like(o); p.blob(b, area([(6, 99), (8, 82), (15, 73), (27, 67), (38, 72), (36, 99)], False), '18263c 2a4262 40628a 5c84ac 82a8c8 b0cce0', .56); q = b[..., 3] > 0; n = q & ((o[..., 3] == 0) | ((Y > 66) & (X < 31 - (Y - 70) * .35))); o[n] = b[n]
    [dots(o, ('5c3010', 84, y, 1, 1)) for y in ()]; strand(o, [(31, 69), (29, 79), (25, 92)], (.8, 1.4, 1), '18263c 2a4262', .3, amp=0); wd = '2c1a14 4c2c1c 74482c 9c6840 c08c5c'; s = (np.abs(X - 86) < 2) & (Y > 16); put(o, s, .8 - .2 * (X - 85), wd); [dots(o, ('4c2c1c', 86, y, 1, 3)) for y in (24, 37, 52, 66)]; blob(o, area([(86, 0), (91, 8), (88, 16), (84, 16), (81, 8)], False), '2c3440 5c6c7c 8ca0b0 bccad4 eef4f6', .66); dots(o, ('8c5418', 84, 16, 5, 3), ('e0b04c', 84, 16, 3, 1)); gl = '2a1a16 503224 784c34 a06c4c c49070'; blob(o, area([(80, 74), (90, 73), (93, 79), (91, 86), (81, 86), (78, 80)]), gl, .62); [dots(o, ('2a1a16', x, 78, 1, 6)) for x in (83, 87)]; blob(o, area([(79, 85), (92, 85), (94, 99), (72, 99)], False), '18263c 2a4262 40628a 5c84ac 82a8c8 b0cce0', .56); return o
def umber():
    """Lord Umber, looking at you: a long pale face, amber eyes, ears like knives, silver hair swept back off it, and his fire lighting him from below."""
    w = full('hero-him'); L, c, h, m = LCH(w); f = area([(38, 42), (44, 34), (56, 34), (62, 42), (62, 53), (56, 63), (50, 67), (44, 63), (38, 53)], False); keep = w.copy(); keep[~f] = 0; k = keep[..., 3] > 0; Lk = LCH(keep); keep[k & ((Lk[0] < 52) | (Lk[2] > 62) & (Lk[1] > 12)) & (Y < 53)] = hexc('dcc0b8'); keep = recolour(keep, k, '6a4a64 94708a bc98a0 dcbcb4 f0d8cc fbece0', (3, 90))
    o = np.zeros((H, W, 4), np.uint8); G = '26242e 3e3c48 5a5a66 7c7e88 a2a4a8 c8c8c0 e8e4d4'; CO = '14121a 201e28 302e3a 44424e 5a5866'
    for sx, b in ((-1, .56), (1, .44)):                                            # the hair behind him
        for q, wd, v in (([(50 + sx * 8, 22), (50 + sx * 20, 32), (50 + sx * 24, 56), (50 + sx * 30, 86)], (5, 7, 8, 5), 0), ([(50 + sx * 8, 20), (50 + sx * 23, 34), (50 + sx * 31, 56), (50 + sx * 40, 78)], (3, 4.6, 5, .8), .08), ([(50 + sx * 10, 24), (50 + sx * 17, 40), (50 + sx * 18, 60), (50 + sx * 20, 88)], (4, 5, 5, 4), -.12)): strand(o, q, wd, G, b + v, amp=0)
    o[area([(34, 26), (66, 26), (68, 74), (32, 74)], False)] = hexc('302e3a')
    b = bodyof(CO, 38, 72, ((-28, 8, 2), (-18, 5, 2), (18, -5, 2), (28, -8, 2)), .5); k = b[..., 3] > 0; o[k] = b[k]
    blob(o, area([(41, 68), (59, 68), (62, 92), (38, 92)], False), '3a0e14 641a20 8e2a2c b4463c d06a50', .5); [dots(o, ('d8a040', 49, y, 2, 2), ('8a5418', 50, y + 1, 1, 1)) for y in (77, 83)]
    N = np.zeros_like(o); blob(N, area([(44, 58), (56, 58), (57, 74), (50, 79), (43, 74)], False), '4c3450 5a3c58 74546c 94708a', .4, line=None); k = N[..., 3] > 0; o[k] = N[k]
    for sx, v in ((-1, .6), (1, .46)): blob(o, area([(50 + sx * 9, 60), (50 + sx * 15, 57), (50 + sx * 19, 72), (50 + sx * 12, 84), (50 + sx * 5, 77), (50 + sx * 9, 70)], False), '241610 402618 623e22 8a5c30 b07c40', v)
    for sx, v in ((-1, .62), (1, .46)): blob(o, area([(50 + sx * 11, 44), (50 + sx * 20, 41), (50 + sx * 36, 32), (50 + sx * 26, 46), (50 + sx * 17, 53), (50 + sx * 11, 54)], False), '6a4a64 94708a bc98a0 dcbcb4 f0d8cc', v); strand(o, [(50 + sx * 14, 48), (50 + sx * 21, 45), (50 + sx * 30, 37)], (1, 1.6, .5), '4c3450 6a4a64 94708a', .4, amp=0, line=False)
    ch = np.zeros_like(o); blob(ch, area([(39, 50), (61, 50), (58.6, 61), (53, 69), (47, 69), (41.4, 61)], False), 'bc98a0 dcbcb4 f0d8cc fbece0', .7, line=None); k = ch[..., 3] > 0; o[k] = ch[k]; o[area([(39, 40), (61, 40), (61, 60), (39, 60)], False) & (keep[..., 3] == 0) & (Y < 50), :3] = hexc('f0d8cc')[:3]; k = (keep[..., 3] > 0) & (Y < 59); o[k] = keep[k]
    for q, wd, v in (([(50, 32), (46, 22), (36, 22), (29, 36)], (2, 5, 5, 1.6), .62), ([(50, 32), (55, 22), (64, 23), (71, 36)], (2, 5, 5, 1.6), .5), ([(50, 27), (43, 17), (30, 21), (24, 38)], (2.4, 4.6, 4, 1), .7), ([(51, 27), (58, 17), (70, 22), (76, 38)], (2.4, 4.6, 4, 1), .54), ([(50, 33), (43, 29), (38, 35), (36, 47)], (1.4, 3.6, 3.4, .8), .72), ([(51, 33), (57, 29), (62, 35), (64, 47)], (1.4, 3.6, 3.4, .8), .56), ([(36, 44), (32, 58), (30, 74), (33, 90)], (2.4, 3.6, 4, 2.6), .7), ([(64, 44), (68, 58), (70, 74), (67, 90)], (2.4, 3.6, 4, 2.6), .5), ([(33, 50), (27, 64), (22, 80)], (1.4, 2.6, .8), .8), ([(67, 50), (73, 64), (78, 80)], (1.4, 2.6, .8), .6)): strand(o, q, wd, G, v, amp=0)
    LQ = LCH(o); low = (Y > 60) & LQ[3] & ~((LQ[1] > 14) & (LQ[0] > 45))
    def over(o, mood):
        fo = area([(42, 36), (46, 34), (54, 34), (58, 36), (58, 41), (42, 41)], False) & (LCH(o)[0] > 60) & (LCH(o)[2] % 360 < 90) & (LCH(o)[1] > 2.5); o[fo, :3] = hexc('fbece0')[:3]; o[fo & (X > 55), :3] = hexc('dcbcb4')[:3]; n = area([(48, 42), (52, 42), (53, 50), (55, 55), (52, 57.6), (48, 57.6), (46, 55), (47.4, 50)]); o[n, :3] = hexc('f0d8cc')[:3]; o[n & (X > 51), :3] = hexc('bc98a0')[:3]; o[n & (np.abs(X - 49) < .6), :3] = hexc('fff4e8')[:3]; dots(o, ('6a4a64', 47, 57, 2, 1), ('6a4a64', 52, 57, 2, 1), ('94708a', 49, 58, 3, 1))
        [strand(o, q, (1.1, 1.8, .6), '26242e 3e3c48 5a5a66 7c7e88', .4, amp=0) for q in ([(47.4, 44.6), (43, 41.6), (36.5, 40)], [(52.6, 44.6), (57, 41.6), (63.5, 40)])]
        [dots(o, ('bc98a0', *q)) for q in ((40, 54, 1, 3), (41, 57, 1, 2), (59, 54, 1, 3), (58, 57, 1, 2))]; La = LCH(o); u = (La[0] > 66) & (La[1] < 14) & (Y > 67) & (Y < 70) & (np.abs(X - 50) < 6); o[u, :3] = hexc('f0bc90')[:3]; return o
    e = [E(37, 45, 'KKKKKKKKKs', 'KKKKKKKKKK', 'sKwi*PiwKs', 'ssWIPPIwss', 'sssSjjSsss', 'sssssSSsss'), E(53, 45, 'sKKKKKKKKK', 'KKKKKKKKKK', 'sKwi*PiwKs', 'sswIPPIWss', 'sssSjjSsss', 'sssSSsssss')]
    return P(o, e, 'bc98a0|K1c141c w f8e8c8 W d8b890 i c06818 I f0a028 j ffd860 P 2a0e08 * fffbe0 d 5a2430 m a85c60 l d08c84', (50, 62), E(45, 60, 'ssssssssss', 'sddddddddd', 'ssmmmmmmss', 'sssSSSSsss'), over)
ALLB = {'queen': queen, 'king': king, 'maid': maid, 'beekeeper': beekeeper, 'gardener': gardener, 'pip': pip, 'bait-seller': bait_seller, 'carpenter': carpenter, 'sand-merchant': sand_merchant, 'sweeper': sweeper, 'net-mender': net_mender, 'harbourmaster': harbourmaster, 'nobleman': nobleman, 'farmer': farmer, 'fisher': fisher, 'old-lord': old_lord, 'guard': guard}
def one(k): return play(k, ALLB[k]())
if __name__ == '__main__':
    import sys
    K = sys.argv[1:] or list(ALLB); D = {k: play(k, ALLB[k]()) for k in K}; show([D[k].get(m, D[k]['idle']) for k in K for m in (('idle', 'talk', 'glad', 'shock') if len(K) < 6 else ('idle',))], '/tmp/scenes_bo.png', up=4 if len(K) < 6 else 3, cols=4 if len(K) < 6 else 5, bg=(61, 75, 96))

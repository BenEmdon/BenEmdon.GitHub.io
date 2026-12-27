"""New close-ups for the talking size: off the newest sheets, by the guide lines (canvas 100 by 90, eyes on row 46, chin near 62), put on dots once. `python3 charbust.py OUT.png` shows them; get(who, mood) gives one."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import charsys as C
from charsys import cie, hue
from lift import *
W, H, N = 100, 90, 5
#            sheet, boxes of the moods, eye row and middle of the face (in the box's own pixels), pixels to a dot, eye row and middle column on the canvas, where the drawing ends
SRC = {
    'her': ('110', [(0, 862, 340, 1250), (326, 862, 672, 1250), (655, 862, 990, 1250), (978, 862, 1330, 1250)], 142, 205, 5.5, 46, 51, 387),
    'him': ('109', [(40, 1022, 430, 1512)], 199, 190, 6.4, 46, 50, 484),
    'becalyn': ('111', [(42, 642, 300, 945)], 127, 118, 3.72, 46, 50, 301),
    'knight': ('93', [(622, 52, 906, 376)], 137, 118, 3.9, 46, 48, 321),
    'queen': ('91', [(772, 24, 1003, 372)], 187, 92, 5.05, 46, 46, 345),
    'maid': ('100', [(712, 142, 938, 446)], 155, 92, 4.6, 46, 47, 292),
    'pip': ('99', [(182, 280, 458, 612)], 150, 112, 4.3, 50, 48, 326)}
MOODS = {'her': 'calm, smiling, crying, shocked', 'him': 'calm, smiling, sad, shocked', 'becalyn': 'calm, smiling, happy, shocked', 'knight': 'calm, smiling, worried, eyes shut', 'queen': 'calm, smiling, stern, eyes shut', 'maid': 'happy, startled, winking, worried', 'pip': 'happy, eyes shut, laughing, shocked'}
def source(who, i=0):
    n, B, ey, cx, d, row, col, end = SRC[who]; b = B[i]; a = sheet(n)[b[1]:b[3], b[0]:b[2]].astype(float); m = ~bare_of(n)[b[1]:b[3], b[0]:b[2]]; l0 = cie(np.array(ground(sheet(n)), float)[None])[0]; e = np.sqrt(((cie(a) - l0) ** 2).sum(-1)); m &= ~nd.binary_opening(e < (5 if n != '93' else 3), iterations=3)
    l_, k = nd.label(m); s = nd.sum(m, l_, range(1, k + 1)); m &= np.isin(l_, [j + 1 for j in range(k) if s[j] > 1500]); m[end:] = False
    if n == '100': m &= ~((np.arange(m.shape[1])[None] > 212) & (np.arange(m.shape[0])[:, None] > 60))
    if who in ('queen', 'maid'):                                                             # his shoulders for these two are a child's: a little broader, like everybody's
        Y, X = np.mgrid[:m.shape[0], :m.shape[1] + 60]; a = np.pad(a, ((0, 0), (30, 30), (0, 0))); m = np.pad(m, ((0, 0), (30, 30))); cx += 30; y0, y1 = (268, 318) if who == 'queen' else (232, 268); t = np.clip((Y - y0) / (y1 - y0), 0, 1); mid = np.where(m[y1])[0].mean()
        sx = np.round(mid + (X - mid) / (1 + .34 * t * t * (3 - 2 * t))).astype(int); ok = (sx >= 0) & (sx < m.shape[1]); q = m[Y, sx.clip(0, m.shape[1] - 1)] & ok; b = a[Y, sx.clip(0, m.shape[1] - 1)]; low = Y > y0; a = np.where((low & q)[..., None], b, a); m = np.where(low, q, m)
    foot = int((90 - row + 1.5) * d + ey); h, w = m.shape                                    # the sheet's busts end in a curve: the clothes and hair go on straight down to the canvas's foot
    if foot > h: a = np.pad(a, ((0, foot - h), (0, 0), (0, 0))); m = np.pad(m, ((0, foot - h), (0, 0)))
    b = m.copy(); was = a.copy(); t = int(2.4 * d)
    for x in range(w):
        ys = np.where(b[:, x])[0]
        if not len(ys) or ys.max() < ey + 28 * d: continue
        yl = min(ys.max(), end - 1) - t; y = np.arange(yl + 1, m.shape[0]); sy = yl - ((y - yl) * .22).astype(int); ok = b[sy, x]; a[y[ok], x] = was[sy[ok], x]; m[y, x] = ok
    m[int(ey + 25 * d):] = nd.binary_closing(np.pad(m[int(ey + 25 * d):], 12, mode='edge'), iterations=8)[12:-12, 12:-12]; f = nd.distance_transform_edt(~(a.sum(-1) > 0), return_indices=True)[1]; z = m & (a.sum(-1) == 0); a[z] = a[f[0], f[1]][z]
    return a, m, ey, cx, d, row, col
def vote(a, m, x, y, cols, near, soft=.42, dark=1.16):
    K = len(cols); L = cie(cols)[:, 0]; iy, ix = np.round(y).astype(int), np.round(x).astype(int); ok = (iy >= 0) & (iy < a.shape[0]); okx = (ix >= 0) & (ix < a.shape[1]); ids = np.where(ok[:, None] & okx[None], near[np.ix_(iy.clip(0, a.shape[0] - 1), ix.clip(0, a.shape[1] - 1))], K)
    n = 3 * N; g = np.exp(-((np.arange(n) + .5) / N - 1.5) ** 2 / soft ** 2); h, w = len(y) // N, len(x) // N; V = np.zeros((h, w, K + 1))
    for c in np.unique(ids): q = nd.convolve1d(nd.convolve1d((ids == c).astype(float), g, 0, mode='nearest'), g, 1, mode='nearest'); V[..., c] = q[N // 2::N, N // 2::N][:h, :w]
    V /= g.sum() ** 2; V[..., :K] *= np.where(L < 34, dark, 1.); return V
def raw(who, i=0, k=60):
    a, m, ey, cx, d, row, col = source(who, i); cols, nn = few(a[m], k); near = np.full(m.shape, len(cols)); near[m] = nn; best = None
    for sy in range(5):
        for sx in range(5):
            y = ey + ((np.arange(H * N) + .5) / N - row + sy / 5) * d; x = cx + ((np.arange(W * N) + .5) / N - col + sx / 5) * d; r = slice((row - 5) * N, (row + 14) * N); c = slice((col - 18) * N, (col + 18) * N); V = vote(a, m, x[c], y[r], cols, near); s = V[..., :-1].max(-1).mean()
            if best is None or s > best[0]: best = (s, x, y)
    V = vote(a, m, best[1], best[2], cols, near); e = V[..., -1]; p = V[..., :-1].argmax(-1); o = np.zeros((H, W, 4), np.uint8); q = e < .5; o[q, :3] = np.round(cols[p[q]]); o[q, 3] = 255; return tidy(o)
EYES = {'her': [(40, 44, 'KKKKKKKK KWDDWDWK KWDIIDWm mWDIIDWm mmtIItmm'), (54, 44, 'mKKKKKKK KDWDDWKm WDIIDWKm WDIIDWmm mtIItmmm')], 'knight': [(39, 41, 'gggggg tmmmmm mmmmmm KKKKKK KWDDWK mWDIWm mttttm'), (51, 41, 'mggggg.. mmmmmmtt mmmmmmmm mKKKKKKm mWDDWKmm mWDIWmmm mttttmmm')], 'him': [(39, 44, 'KKKKKKKm mWDDDWmm mWDDDWmm mmIIIWmm mmtttmmm'), (53, 44, 'KKKKKKKK mWDDDWKm mWDDDWmm mWIIImmm mmtttmmm'), (44, 55, 'mmmmmmmmm mddddddmm mmmmmmmmm mmmttmmmm'), (53, 53, 'mmm mmm mmm')], 'queen': [(41, 53, 'mmmmmm mmmmmm mdLLdm mmcrmm')]}
GREEN = dict(D='1e5420', G='2c8a2a', L='4aa63c', w='fbf6e4', k='301c18', K='201418', m='fcd4a4')
LAST = {'becalyn': [(36, 42, 'wGDDDDk wGDwwDk wGGwDGm wGGDDGm wwGLLGm mmLLLLm', GREEN), (50, 42, 'mGDDDDKK mGDwwDwK mGGwDGwm mGGDDGwm mGLLGwwm mLLLLmmm', GREEN), (43, 53, 'r.....r .rrrrr.', dict(r='dc7c60'))],       # his green, not a brighter one; a small smile
    'him': [(43, 53, '...........  .........u. .......uu.. .uuuuuu.... ...........'.replace('.', 'm'), dict(u='a8603c', m='fcc890')), (56, 49, 'm', dict(m='fcc890')), (49, 58, 'm', dict(m='fcc890'))]}        # his confident half smile
def pen(o):
    from charhand import Pen; return Pen(o, 0, 0, 1., None)
def Pen_at(p, x, y, s):
    """The same canvas in the full figure's measure, so his helmet is one helmet."""
    import copy; q = copy.copy(p); q.x, q.y, q.s, q.half, q.up = (p.x - x) / s, (p.y - y) / s, s, p.half + x, p.up + y; return q
def back(p): return p.o[6:-6, 16:-16]
RED = 'cc4a3c ac3432 882830 5e1c28'; BLUE = '94b0cc 6c8cb0 506c94 38506e'; LACE = dict(w='fff8ee', s='dcc8c0', g='a89498')
def sleeve(p, pts, x0, x1, ramp, folds, line):
    """A rounded sleeve gathered at the shoulder: light on its left, folds that fall from the gather."""
    k = p.area(*pts); y0 = min(q[1] for q in pts); t = (p.x - x0) / (x1 - x0); v = .95 - 1.75 * np.clip(t, 0, 1) ** 1.25 - .25 * np.clip((p.y - y0) / 24, 0, 1); p.edge(k, line, where=p.y < 90); p.tone(k, v, ramp); r = ramp.split()
    for a, b in folds: p.stroke([a, ((a[0] + b[0]) / 2 + (b[0] - a[0]) * .18, (a[1] + b[1]) / 2), b], .45, r[-1] if a[0] > (x0 + x1) / 2 else r[-2], line=None, where=k); p.stroke([(a[0] + 1.2, a[1] + 1), (b[0] + 1.2, b[1])], .4, r[0] if a[0] < (x0 + x1) / 2 else r[-3], line=None, where=k)
def dress(o, who):
    """Below the sheet's cut the cloth only runs straight down: what belongs there, by hand, after the full figure."""
    p = pen(o); L = cie(p.o[..., :3]); h = hue(L); c = np.hypot(L[..., 1], L[..., 2]); x, y = p.x, p.y; HAIR = {'her': 'ffe89c f0b440 cc7c28 8c4c1c', 'becalyn': 'dc8450 b8643c 8c4632 5e2c28'}.get(who)
    def lace(x0, y0, rows, ink): p.art(x0, y0, rows, ink)
    if who == 'queen':
        p.ink(p.has() & (h > 38) & (y > 66) & (c > 10), 'ac3432'); chest = p.has() & (y > 65) & (x > 33) & (x < 66); p.ink(chest & (x > 56), '882830'); p.ink(chest & (x < 37), '882830')
        for x0, k in ((37, -1), (54, 1)): z = x0 + k * np.round(2.6 * np.sin((y - 70) / 20 * np.pi)); p.ink((x == z) & (y > 71) & (y < 90), '5e1c28'); p.ink((x == z + 1) & (y > 72) & (y < 90), 'cc4a3c' if k < 0 else 'ac3432')
        sleeve(p, [(20, 91), (21, 76), (24, 70.6), (29, 67.4), (34, 68), (36, 73), (35, 82), (34, 91)], 20, 36, RED, [((28, 69), (24, 78)), ((31, 69), (29, 84)), ((33.6, 72), (32, 90))], '3a1018')
        sleeve(p, [(65, 91), (64, 80), (62.6, 72), (65, 67.6), (70, 67), (75, 70), (78, 76), (79, 91)], 60, 79, RED, [((66, 69), (67, 82)), ((69.4, 69), (72, 86)), ((72.6, 70.6), (76, 80))], '3a1018')
        p.ink(p.has() & (x >= 45) & (x <= 45) & (y > 74) & (y < 90), '5e1c28')
        for b in (76, 81, 86): p.art(45, b, ['LG', 'Gd'], dict(L='fff0b0', G='e0a83c', d='905820'))
        lace(38, 65, ['.wwwwwwwwwwww.', 'wwswwwswwwswww', 'wwswwwswwwswws', '.wswwwswwwsws.', '.wwswwswwswws.', '..wswwswwsws..', '..wwgwwwwgws..', '...wwswwsws...', '....wwswws....', '.....gwwg.....'], LACE)
    if who == 'maid':
        gap = p.has() & (x > 36) & (x < 58) & (y > 70); p.ink(gap, '6c8cb0'); p.ink(gap & (x > 50), '506c94'); p.ink(gap & (y == 71), '38506e'); p.ink((x == 47) & (y > 70) & (y < 78), '38506e'); p.art(48, 73, ['w'], LACE)
        sleeve(p, [(26, 91), (25.6, 78), (27, 72), (30, 68), (34, 67), (36, 72), (35, 91)], 25, 36, BLUE, [((31, 69), (28, 78)), ((33.4, 70), (31.6, 88))], '26384e')
        sleeve(p, [(63, 91), (62, 74), (64, 68), (69, 66.6), (75, 68.6), (79, 74), (80, 82), (79, 91)], 60, 80, BLUE, [((66.6, 69), (67.6, 82)), ((70.6, 68.6), (73.6, 86)), ((74.6, 71), (77.4, 80))], '26384e')
        bib = p.has() & (x > 35) & (x < 62) & (y > 77) & (y < 90); p.ink(bib, 'fff0e0'); p.ink(bib & (x > 56), 'e0ccc4'); [p.stroke([(a, 80), (b, 90)], .45, 'dcc8c0', line=None, where=bib) for a, b in ((41, 39.6), (47.4, 47), (53.4, 54.6))]; p.ink(bib & (y == 79), 'dcc8c0')
        for a in range(35, 61, 4): p.art(a, 76, ['.ww.', 'wwws', 'ssss'], LACE)
        for (x0, k) in ((33, 0), (59, 1)):
            for b in range(68 if k else 69, 90, 4): p.art(x0, b, ['.www', 'wwws', 'wwss', '.ssg'] if not k else ['www.', 'swww', 'ssww', 'gss.'], LACE)
    if who == 'her':
        lim = np.interp(y, [62, 68, 72, 76, 80, 83, 86, 90], [75, 75, 73.6, 71.4, 69.4, 71.6, 73.4, 74.4]); cut = p.has() & (x > lim) & (y > 63); p.rub(cut); p.fill([(62, 91), (61, 85), (64, 81), (69, 81.6), (72.6, 85.6), (73.6, 91)], 'fbeccc f0d0a0 d0a068', v=.5 - (x - 61) / 8, line='5c3818'); [p.stroke(s, .45, i, line=None, where=p.has() & (y > 81)) for s, i in (([(65, 82), (64, 91)], 'd0a068'), ([(66.2, 82), (65.4, 91)], 'fff4dc'), ([(69, 83), (69.6, 91)], 'b88450'))]
        p.stroke([(67, 60), (71.4, 69), (71.4, 76), (68, 81.6)], 2.3, HAIR, line='4c2c10', r1=.6, where=y > 66 + (70 - x) * .6); p.stroke([(72, 60), (76.4, 68), (76, 74), (78.6, 78.6)], 1.2, HAIR, line='4c2c10', r1=.4, where=(y > 65) & (x > 72))
    if who == 'becalyn':
        lim = np.interp(y, [62, 70, 76, 82, 90], [86, 85, 82, 82.6, 80]); lo = np.interp(y, [70, 76, 82, 90], [20, 22.6, 22, 24.6]); p.rub(p.has() & (y > 66) & ((x > lim) | (x < lo))); r = p.has() & (y > 70) & (y < 90) & ((x > lim - 1) | (x < lo + 1)); p.ink(r, '3c1c1c')
        p.stroke([(82, 62), (87, 70), (85.6, 78), (88.6, 86)], 1.7, HAIR, line='3c1c1c', r1=.5, where=(y > 67) & (x > 83)); p.stroke([(80, 74), (83, 82), (81.6, 91)], 1.5, HAIR, line='3c1c1c', where=(y > 78) & (x > 79.4)); p.stroke([(24, 66), (19.6, 74), (21, 81), (17.6, 88)], 1.6, HAIR, line='3c1c1c', r1=.5, where=(y > 70) & (x < 23))
        p.rub((y < 13) & (x > 38) & (x < 64)); p.fill([(38, 15), (42, 12.6), (48, 11.4), (54, 11.6), (60, 13.4), (63, 15.4)], 'dc8450 b8643c', v=.5 - (x - 46) / 12, line='3c1c1c', where=y < 14)
    if who == 'knight':
        from charhand import plates, beard, helm
        q = Pen_at(p, 48, 62.4, 2.34); helm(q, False)
        plates(p, (y < 44) | p.area((36, 38), (64, 38), (66, 60), (58, 74), (44, 74), (36, 60)) | ((x > 34) & (x < 68) & (y > 74))); beard(p, p.area((33, 51), (68, 48), (68, 62), (56, 76), (44, 76), (36, 62)) & ~p.area((36, 38), (63, 38), (63, 50.6), (37, 50.6)))
    return back(p)
def loved(o, who):
    """The close-ups that stay as they are in the game: not a dot of the faces changes, only edges and cloth that weren't finished."""
    if who not in ('cook', 'wizard', 'bard'): return o
    p = pen(o); L = cie(p.o[..., :3]); m = p.has(); x, y = p.x, p.y; blk = m & (L[..., 0] < 9)
    if who == 'cook':
        z = ((x < 34) & (y < 18)) | ((x > 73) & (y > 24) & (y < 44)); four = [[0, 1, 0], [1, 1, 1], [0, 1, 0]]; rim = blk & z & nd.binary_dilation(~m, four); deep = blk & z & ~nd.binary_dilation(~m, four); two = rim & nd.binary_dilation(deep, four); p.rub(two); p.ink(blk & z & ~two, '2c1018')
        for _ in range(3): n = nd.convolve(p.has().astype(int), np.array([[1, 1, 1], [1, 0, 1], [1, 1, 1]])); p.rub(z & p.has() & (n < 3))
        e = z & p.has() & nd.binary_dilation(~p.has(), four); p.ink(e, '3c1420')
    if who == 'wizard':
        k = m & p.area((72, 74), (84, 78), (86, 91), (72, 91)) & (L[..., 0] < 12); inner = k & nd.binary_erosion(m, [[0, 1, 0], [1, 1, 1], [0, 1, 0]], border_value=1); p.ink(inner, '14204a'); p.stroke([(79, 77), (80, 84), (83, 91)], .7, '243c78', line=None, where=inner); p.stroke([(76, 80), (77, 91)], .6, '1c2c5c', line=None, where=inner)
    if who == 'bard':
        a = m & p.area((12, 70), (28, 70), (28, 78), (22, 91), (10, 91)) & (L[..., 0] > 80); b = m & p.area((60, 70), (72, 76), (74, 91), (64, 91), (59, 76)) & (L[..., 0] > 60)
        for q in ([(23, 73), (20.4, 80), (20, 91)], [(26.6, 77), (23.6, 84), (23.4, 91)], [(16.4, 78), (14.6, 91)]): p.stroke(q, .55, 'dcb888', line=None, where=a)
        p.ink(a & (x > 24 - (y - 74) * .28), 'ecc898')
        for q in ([(62.4, 75), (66.4, 83), (67.6, 91)], [(65.6, 76), (69.6, 84), (70.6, 91)]): p.stroke(q, .55, 'a87850', line=None, where=b)
    return back(p)
def get(who, i=0):
    o = raw(who, i); o = C.grade(o, who, 'bust'); o = dress(o, who)
    for x, y, rows in EYES.get(who, []) if i == 0 else []: o = C.write(o, rows, x, y, who)
    o = np.pad(o, ((0, 1), (0, 0), (0, 0)), mode='edge'); o, q = C.line(o, lit=22., dark=12.); o = o[1:-2, 1:-1]; q = q[1:-2, 1:-1]; row = SRC[who][5]; f = np.zeros(o.shape[:2], bool); f[row - 5:row + 17, 30:70] = True; f[62:] |= who in ('queen', 'maid', 'knight'); o = C.specks(o, f | q); m = o[..., 3] > 0; cols, nn = few(o[m][:, :3].astype(float), 96); o[..., :3][m] = np.round(cols[nn]); o = C.specks(o, f | q)
    for x, y, rows, ink in LAST.get(who, []) if i == 0 else []: C.stamp(o, rows.split(), x, y, ink)
    return o
if __name__ == '__main__': show([get(w) for w in SRC], sys.argv[1], up=5, cols=4, bg=(91, 112, 118))

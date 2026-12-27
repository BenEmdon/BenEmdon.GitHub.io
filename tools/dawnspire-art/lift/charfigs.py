"""The rest of the cast standing: side-scroll figures by the same rules as charsys.py, which does the work. `python3 charfigs.py OUT.png [who ...]`"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import charsys as C, charcast as K
from charsys import *
#      sheet, box, crown, chin, sole, middle of the head, turned ; tall, head ; skin on the sheet, skin here ; eyes ; brow
P = {
    'king': ('92', (780, 500, 1480, 1510), 110, 275, 985, 262, 0, 98, 19, 'fair', '1c1412 443c3c 8c8480', '7c7478'),
    'owl': ('94', (1250, 780, 1610, 1290), 20, 215, 465, 165, 0, 48, 21, None, '1c100c 1c100c 3c2418', '6c3c1c'),
    'fisher': ('95', (800, 730, 1345, 1590), 75, 232, 842, 258, 0, 93, 19, 'warm', '20120c 54341c 8c5c2c', '5c3418'),
    'farmer': ('96', (985, 390, 1560, 1330), 62, 250, 912, 258, 0, 95, 19, 'warm', '20120c 4c5c1c 8c9c3c', '6c3c14'),
    'nobleman': ('97', (1010, 365, 1630, 1335), 12, 175, 955, 215, 0, 98, 18.6, 'fair', '14101a 2c2430 6c5c64', '1c1620'),
    'captain': ('98', (1060, 475, 1525, 1300), 62, 183, 798, 190, 0, 101, 18.8, 'tan', '181218 34303c 6c6874', '221c22'),
    'priestess': ('102', (1045, 405, 1590, 1315), 128, 253, 893, 205, 0, 90, 17.8, 'fair', '24140e 4c3018 94683c', 'c8a878'),
    'sand-merchant': ('103', (890, 410, 1545, 1320), 72, 240, 892, 345, 0, 94, 18.8, 'tan', '1c100c 3c2010 7c4820', '3c2010'),
    'carpenter': ('104', (1040, 430, 1425, 1310), 25, 222, 860, 172, 0, 94, 19.2, 'warm', '20120c 4c2c14 8c5c2c', '94581c'),
    'witch': ('105', (840, 505, 1570, 1585), 130, 262, 1045, 272, 0, 92, 17.4, 'warm', '20100c 3c4c1c 84a03c', '5c1c14'),
    'hat-seller': ('106', (115, 730, 640, 1590), 92, 202, 832, 222, 0, 90, 17.6, 'warm', '2c1028 5c2c74 b47ccc', '6c2c5c'),
    'moth-seller': ('107', (865, 555, 1480, 1585), 125, 236, 1012, 215, 0, 92, 17.4, 'fair', '181420 3c4c6c 8ca4c4', '847c90'),
    'net-mender': ('116', (165, 540, 900, 1590), 45, 215, 1025, 262, 0, 97, 19, 'warm', '1c100c 4c2c10 84501c', '3c2010'),
    'beekeeper': ('117', (740, 70, 1590, 1520), 72, 325, 1415, 412, 0, 95, 19, 'warm', '20120c 542c0c 94581c', '6c3c14'),
    'sweeper': ('118', (140, 670, 860, 1590), 20, 210, 885, 350, 0, 92, 19.4, 'warm', '1c1410 4c3424 84644c', '5c4838'),
    'windblown-lord': ('119', (985, 720, 1595, 1590), 58, 195, 850, 190, 0, 98, 18.6, 'fair', '10181c 1c4c74 3c8cb0', '9c8c8c'),
    'umber': ('120', (865, 385, 1600, 1590), 38, 235, 1165, 355, 0, 104, 19.2, 'fair', '140c0c 8c4c14 d08c2c', '1c1210'),
    'asker': ('121', (720, 690, 1540, 1595), 40, 240, 880, 262, 0, 104, 23, None, '080808 080808 080808', '080808')}
CUT = {'umber': [((0, 0), (196, 0), (196, 120), (208, 215), (200, 390), (0, 390))], 'windblown-lord': [((0, 0), (190, 0), (190, 22), (178, 40), (0, 40)), ((0, 40), (26, 40), (26, 420), (0, 420))],
    'asker': [((395, 0), (820, 0), (820, 372), (395, 372)), ((0, 0), (178, 0), (178, 70), (0, 70))], 'beekeeper': [((0, 1040), (250, 1040), (318, 1140), (318, 1240), (336, 1290), (336, 1450), (0, 1450))]}      # the neighbours, in the box's own pixels
def cut(kind, who):
    n, b = C.SRC[kind, who][:2]; a = sheet(n)[b[1]:b[3], b[0]:b[2]].astype(float); m = ~K.bg(n)[b[1]:b[3], b[0]:b[2]]
    for q in CUT.get(who, ()): m &= ~area(m.shape, *q)
    m = nd.binary_opening(m, iterations=1); l_, k_ = nd.label(nd.binary_dilation(m, iterations=3)); s = nd.sum(m, l_, range(1, k_ + 1)); m &= np.isin(l_, [j + 1 for j in range(k_) if s[j] > .06 * s.max()])
    if who in EDIT: a, m = EDIT[who](a, m)
    return pad(a, m)
def more(o, shared):
    """Cloth nobody else wears: this person's own colours, where the shared list has nothing near."""
    c, _ = few(o[o[..., 3] > 0][:, :3].astype(float), 40); d = np.sqrt(((cie(c)[:, None] - cie(np.array(shared, float))[None]) ** 2).sum(-1)).min(1); return [[int(round(v)) for v in q] for q, e in zip(c, d) if e > 5]
EDIT = {}
def own(who):
    """The light tone of the sheet's own face."""
    a, m = cut('side', who); n, b, cr, ch, so, cx, _ = C.SRC['side', who]; q = a[PAD + (cr + ch) // 2:PAD + ch, PAD + cx - (ch - cr) // 3:PAD + cx + (ch - cr) // 3].reshape(-1, 3); L = cie(q); h = hue(L); c = np.hypot(L[:, 1], L[:, 2]); k = (L[:, 0] > 70) & (L[:, 0] < 93) & (h > 40) & (h < 82) & (c > 14); return tuple(np.median(L[k], 0)) if k.sum() > 50 else SKIN['fair']
FACES = {   # set dot by dot, as in charsys.py: first column from the middle of the head, first row up from the chin
    'king': (-3, -11, 'mmbmmmbmmm bbmmmmmbbm mmmmmmmmmm mKKmmmKKKm mWDmmmDDWm mmImmmmImm cmmmtmmmcm mmmmtmmmmm vmmmmmmmvv gvmdddmvvg ngvvvvvvgn .ngvvvvgn.'),
    'fisher': (-4, -9, 'KKKmmKKKm WDDmmDDWm mIImmIImm mmmmmmmmm cmmtmmmcm mmmmmmmmm mmdddmmmm'),
    'farmer': (-4, -10, 'bbbmmmbbb mKKKmmKKK mWDDmmDDW mmIImmIIm mmmmmmmmm cmmmmtmmc mmmmmmmmt mmdmmmdm. .mmdddm..'),
    'nobleman': (-5, -11, 'mmmmmmmm mmmmmmmm KKKmmKKK WDDmmDDW mmmmmmmm mmmtmmmm mmmtmmmt mmmmmmdt .mmdddmt'),
    'captain': (-3, -12, 'bbmmmmmbbb mbbmmbbbmm KKKmmKKKmm WDDmmDDWmm mmmmmmmmmm mmmtmmmmmm mmmttmmmm. mmmmmmmmm. mmddddmmm. ..mmmmmmm.'),
    'priestess': (-4, -9, 'KKKmmmKKK KDDmmmDDK mIImmmIIm mmmmmmmmm cmmmtmmmc mmmmmmmmm mmmrrmmmm .mmmmmmm. ..mmmmm..'),
    'sand-merchant': (-4, -12, 'mmmmmbbbm bbbmmmmbm mmmmmmmmm KKKmmKKKK WDDmmDDWm mIImmIImm mmmmmmmmm mmmtmmmcm cmmmmmdmm .mddddmm.'),
    'carpenter': (-4, -9, 'KKKmmKKKm WDDmmDDWm mIImmIImm mmmmmmmmm cmmtmmmcm mmmmmmmmm .mWWWWmm. ..mrrmm..'),
    'witch': (-7, -11, 'bbmmmmbbbm mmmmmmmmmm KKKmmmKKKK WDDmmmDDWm mIImmmIImm mmmmmmmmmm cmmtmmmmmc .mmmmmmmmm ..mLLmmmm. ..mLLmmm..'),
    'moth-seller': (-5, -11, 'bbbmmmbbb mmmmmmmmm KKKmmmKKK WDDmmmDDW mIImmmIIm mmmmmmmmm cmmmtmmmc mmmmmmmmm mmmLLmmm. .mmLLmm..'),
    'net-mender': (-5, -10, 'bbbmmbbbb mmmmmmmmm KKKmmKKKm WDDmmDDWm mIImmIImm mmmmmmmmm mmmtmmmmm mmmmmmdmm .mmdddmm.'),
    'beekeeper': (-5, -10, 'bbbmmmbbb KKKmmmKKK WDDmmmDDW mIImmmIIm mmmmmmmmm cmmtmmmmc mmmmmmmmm mmdddmmm.'),
    'umber': (-6, -11, 'bmmmmmmbb mbbmmbbmm KKKmmKKKK mDImmIDWm mmmmmmmmt mmmtmmmt. mmmtmmmt. .mmmmmt.. .mdddmt..'),
    'hat-seller': (-3, -11, 'bbbmmmmm.. KKKmmmbbbm KDDmmmmmmm WDImmmKKmm mIImmKmmKm mmmmmmmmm. cmmtmmmmc. mmmmmmmmm. .mmrrrmm.. ..mLLmm...'),
    'sweeper': (-3, -11, 'bbbmmbbb mmmmmmmm KKKmmKKK mDDmmDDm mIImmIIm mmmtmmmm cmmtmmmc mmmmmmmm'),
    'windblown-lord': (-2, -10, 'mmmKKKm mmKmmmm mmmmmmm mtmmmmc mmmmmmm dWWWWdm mrrrrmm mmddmm.')}
for w, v in P.items():
    if w in FACES: C.PATCH['side', w] = FACES[w]
    C.SRC['side', w] = v[:7]; C.TALL[w], C.HEAD[w] = v[7:9]; C.WEARS[w] = v[9] or 'fair'; C.EYES[w] = v[10]; C.BROW[w] = v[11]; C.OWN[w] = cut; C.HUES[w] = more
def one(who):
    C.CHEEK[who] = own(who) if P[who][9] else SKIN['fair']; o, up, half, q = C.final('side', who); return touch(o, up, half, who), up, half, q
def path(o, pts, ink, at, only=None):
    """A line one dot wide through these places."""
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = int(max(abs(x1 - x0), abs(y1 - y0), 1))
        for t in range(n + 1):
            x, y = int(round(at[1] + x0 + (x1 - x0) * t / n)), int(round(at[0] + y0 + (y1 - y0) * t / n))
            if 0 <= y < o.shape[0] and 0 <= x < o.shape[1] and (only is None or only[y, x]): o[y, x] = hexc(ink)
def lone(o, over=62):
    """Pale dots on their own in dark cloth go: a trim is a line or it isn't there."""
    L = cie(o[..., :3])[..., 0]; m = o[..., 3] > 0; p = m & (L > over); n = nd.convolve(p.astype(int), np.ones((3, 3), int), mode='constant') - p; q = p & (n < 2); near = nd.distance_transform_edt(~(m & ~p), return_indices=True)[1]; o[q] = o[near[0], near[1]][q]
def fisher(o, at, X, Y, m):
    o[(X > 24) & (Y > -17) & (Y < 9) | (X > 26) & (Y > -21) & (Y < 0)] = 0; path(o, [(30, -26), (28, -12), (27, 0)], 'b8a48c', at); stamp(o, ['.k.', 'kwk', 'krk', 'krk', '.k.'], at[1] + 26, at[0] + 1, dict(k='381410', w='f0e4d4', r='c83c2c'))
def merchant(o, at, X, Y, m):
    o[(X < -15) & (Y > 5) & (X < -21) & (Y < 24)] = 0; g, d = 'e0ac44', '6c4414'
    stamp(o, ['.kkkkk.', 'kmmmmtk', 'kmmmmtk', 'kmtmmtk', '.kmmtk.', '..kkk..'], at[1] - 28, at[0], dict(k='4c2814', m='e8b080', t='c88050')); path(o, [(-25, 5), (-25, 9)], g, at)
    for q, c in (([(-36, 10), (-14, 10)], d), ([(-36, 9), (-26, 8), (-24, 8), (-14, 9)], g)): path(o, q, c, at)
    for x in (-35, -15): path(o, [(x, 10), (x - 3, 18)], 'b8842c', at); path(o, [(x, 10), (x + 3, 18)], 'b8842c', at); stamp(o, ['kGGGGGGGk', '.kgggggk.', '..kkkkk..'], at[1] + x - 4, at[0] + 19, dict(k='4c2c10', G='f4d070', g='b8842c'))
def netman(o, at, X, Y, m):
    """The net drawn: the mesh in lines, the dark of the folds behind it."""
    L = cie(o[..., :3])[..., 0]; q = m & area(m.shape, *[(at[1] + x, at[0] + y) for x, y in ((12, -5), (18, -2), (26, 5), (34, 14), (42, 28), (46, 44), (44, 56), (36, 66), (26, 66), (16, 54), (12, 44), (16, 32), (21, 23), (20, 14), (17, 4))])
    q &= ~((X < 20) & (Y > 2) & (Y < 24)) & ~((X > 17) & (X < 27) & (Y > 39) & (Y < 47)); ring = q & ~nd.binary_erosion(m, iterations=1); a, b = X * .9 + Y * .55, X * .9 - Y * .55; mesh = (np.floor(a / 5.4) != np.floor((a - .9) / 5.4)) | (np.floor(b / 5.4) != np.floor((b - .9) / 5.4)); far = X * .7 + Y * .5
    o[q] = hexc('3c3630'); o[q & (far < 26)] = hexc('544a3e'); o[q & mesh] = hexc('a48660'); o[q & mesh & (far < 34)] = hexc('d0b084'); o[ring] = hexc('6c5034'); path(o, [(12, -3), (15, 6), (16, 14)], 'd0b084', at, m); path(o, [(13, -3), (16, 6), (17, 14)], '6c5034', at, m)
def purple(o, at, X, Y, m):
    """Plain stockings: no bands, no straps."""
    L = cie(o[..., :3])[..., 0]; q = m & (Y > 36) & (Y < 42) & (X > -5) & (X < 18) & nd.binary_erosion(m, iterations=1); skin = L > 60; o[q & ~skin] = hexc('7c5048'); o[q & ~skin & ((X > 13) | ((X > 0) & (X < 6)))] = hexc('5c3838'); o[q & ~skin & (Y == 37)] = hexc('4c2c30')
def sweeper(o, at, X, Y, m):
    stamp(o, ['a.......b', 'aahhhhabb', 'ahkdddkab', 'aahhhaabb', '.aahaabb.', '..abbbk..', '...kkk...'], at[1] - 4, at[0] - 5, dict(h='b09474', a='8c7054', b='644c38', k='44301f', d='9c5438'))
def lordwind(o, at, X, Y, m):
    lone(o); s, d = 'bcb2ac', '7c9094'
    path(o, [(3, 20), (6, 34), (10, 46), (16, 57), (22, 64)], s, at, m); path(o, [(22, 64), (30, 58), (37, 50), (44, 41)], s, at, m); path(o, [(-13, 27), (-17, 40), (-21, 56), (-19, 61)], s, at, m); path(o, [(8, 6), (10, 14), (12, 22)], d, at, m); path(o, [(9, 24), (16, 24)], s, at, m); path(o, [(-20, -10), (-14, -8)], s, at, m)
def lordumber(o, at, X, Y, m):
    L = cie(o[..., :3]); w = m & (L[..., 0] < 45) & (Y > -1); L[..., 0][w] = L[..., 0][w] * 1.18 + 2.5; o[..., :3][w] = np.round(unlab(L))[w]; h = hue(L); g = m & (L[..., 0] > 40) & (h > 45) & (Y > 5) & (Y < 66) & ~((X > 1) & (X < 10) & (Y < 15)); near = nd.distance_transform_edt(~(m & ~g), return_indices=True)[1]; o[g] = o[near[0], near[1]][g]
    a, b, c = 'e8a848', 'a86c24', '6c4014'
    for q in ([(-12, 5), (-13, 22), (-15, 40), (-19, 58), (-24, 76)], [(0, 14), (1, 28), (3, 46), (6, 62), (9, 80)]): path(o, q, a, at, m); path(o, [(x + 1, y) for x, y in q], c, at, m)
    path(o, [(14, 14), (15, 24), (12, 32)], b, at, m); stamp(o, ['kkkkkkkkkkk', 'bbbbgGgbbbb', 'kkkkgkgkkkk', '....ggg....'], at[1] - 11, at[0] + 22, dict(k='1c100c', b='5c3420', g=b, G=a)); path(o, [(-5, 27), (-3, 34), (-3, 40)], b, at, m); stamp(o, ['.g.', 'gpg', '.g.'], at[1] - 4, at[0] + 40, dict(g=a, p='b48cc4'))
    stamp(o, ['gGGGGg', '.gkkg.'], at[1] - 6, at[0] - 1, dict(G=a, g=b, k='6c4014'))
def asker(o, at, X, Y, m):
    e = '100c10'; w = 'f8ecd0'; stamp(o, ['.wwwwwww.', '.kkwwwkk.', '.kkwwwkk.', '.kkwwwkk.', '.kkwwwkk.', '.kkwwwkk.', '.wwwwwww.'], at[1] - 7, at[0] - 14, dict(k=e, w=w))
def priest(o, at, X, Y, m):
    stamp(o, ['hhhhsmmmmsh', '.hhhhssssh.', '..hhsttts..', '..hhssss...'], at[1] - 6, at[0] - 1, dict(h='ecd0a4', m='f8d8b8', t='e0a884', s='b8845c', G='e0ac44', g='a87424')); path(o, [(-6, -9), (-6, -2)], 'c4a070', at); path(o, [(-7, -9), (-7, -1)], 'ecd0a4', at); path(o, [(5, -8), (5, -2)], 'c4a070', at)
TOUCH = {'fisher': fisher, 'sand-merchant': merchant, 'net-mender': netman, 'hat-seller': purple, 'sweeper': sweeper, 'windblown-lord': lordwind, 'umber': lordumber, 'asker': asker, 'priestess': priest, 'moth-seller': lambda o, at, X, Y, m: lone(o[at[0] + 34:], 60)}
def touch(o, up, half, who):
    """What the size broke, drawn again: x from the middle of the head, y from the chin."""
    if who in TOUCH: Y, X = np.mgrid[:o.shape[0], :o.shape[1]]; TOUCH[who](o, (up, half), X - half, Y - up, o[..., 3] > 0)
    return o
def get(who): return trim(one(who)[0])
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor as E
    w = sys.argv[2:] or list(P)
    with E(4) as ex: r = list(ex.map(get, w))
    print([(k, o.shape[:2]) for k, o in zip(w, r)]); show(r, sys.argv[1], up=6, cols=6, bg=(91, 112, 118))

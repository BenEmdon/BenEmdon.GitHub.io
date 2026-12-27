"""The map's people, so that each one is plainly the same person as in their large picture: pose, body, clothes and hair brought to the map's dots, a head kept a little larger, then faces, hands and small things set by hand.
python3 figures.py PICTURES_DIR sheet|place OUT     (the pictures stay where they are; only numbers here)"""
import sys, os, glob; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [HERE, os.path.join(HERE, '..', 'lift')]
from repixel import *
hx = lambda s: tuple(int(s[i:i + 2], 16) for i in (0, 2, 4))
INK = '2a1418'
#      dark to light. Every person has these few and no others
SKIN = 'a85040>a85848 e17a64>d8907c fbb088>f0b090 fec7a0>fcd8b8'; SKINM = '9c4c30>9c5434 d08040>c8845c faac59>e4a878 fec979>f8cca0'; SKINP = 'a85040>a85848 d89068>d8987c f0bc84>f0bc98 fddaa7>fcdcbc'
BLOND = '6c3818 aa612b>a46428 d8943c f4bc58 fbd275>f8cc68 fcdc88>fce49c'; GOLDY = '64340c a4601c d8902c fcbf30>f4b438 fcd850>fcd460'; BROWN = '3c2014 5c301c 84482a ac6838'; RED = '4c1020 7c1c2c a83038 cc4840'
CREAM = 'a07c58 d8bc90 f8ecc8'; CREAMM = 'a07c48>a08058 e0b870>d8bc90 fde69d>f8ecc8'; LAMP = '7c4418 d88c28 fcd860 fffce0'; JEAN = '28303c 3c4c60 58708c 7890a8'; AUB = '44201c 70382c 9c5438 b96640>bc7048 dca070>d89464'; TEAL = '10303c 185460 24807c 48a89c'; TRIM = '94601c e0a830 fcdc6c'
PAL = {'her': [SKIN, BLOND, BROWN, RED, CREAM, LAMP], 'him': [SKINM, GOLDY, BROWN, 'a02828 d04034', CREAMM, LAMP, JEAN], 'becalyn': [SKINP, AUB, TEAL, TRIM, 'b08c60 e5bc82>dcc090 f4e0b0>f4e8c4']}
#      sheet, box, row of the chin, middle of the face, crown
SRC = {('her', 'front'): ('110', (1368, 262, 1761, 1256), 462, 1548, 271), ('him', 'front'): ('109', (1048, 70, 1443, 968), 270, 1262, 84), ('becalyn', 'front'): ('111', (1366, 160, 1760, 1174), 356, 1556, 168),
       ('her', 'side'): ('110', (1096, 244, 1312, 856), 372, 1180, 250), ('him', 'side'): ('109', (101, 384, 462, 1022), 560, 290, 392), ('becalyn', 'side'): ('111', (1060, 390, 1362, 1162), 548, 1190, 397)}
def sheet_of(n, box, where):
    a = np.asarray(Image.open(glob.glob(os.path.join(where, n + '-*'))[0]).convert('RGB')); x0, y0, x1, y1 = box; bg = np.median(a.reshape(-1, 3), 0); c = a[y0:y1, x0:x1]; d = np.abs(c.astype(int) - bg).max(-1); m = d > 20; m = nd.binary_closing(np.pad(m, 4), iterations=2)[4:-4, 4:-4]; m = nd.binary_opening(m, iterations=1)
    sat = c.max(-1).astype(int) - c.min(-1); m &= ~((sat < 16) & (c.mean(-1) < 74) & (np.arange(c.shape[0])[:, None] > c.shape[0] * .9)); h = nd.binary_fill_holes(m) & ~m; l, k = nd.label(h)
    if k: s = nd.sum(h, l, range(1, k + 1)); m |= np.isin(l, 1 + np.where(s < 160)[0])       # tiny gaps close, real ones stay open
    l, k = nd.label(m); s = nd.sum(m, l, range(1, k + 1)); return c, np.isin(l, 1 + np.where(s > s.max() * .02)[0])
def warp(c, m, chin, cx, crown, tall, head, ease, Q=4, body=None):
    """To a canvas of Q small squares a dot: head rows from crown to chin, then the body; the width follows the height and eases into the body's own over a stretch below the chin."""
    ys = np.where(m.any(1))[0]; top, foot = ys[0], ys[-1] + 1; k1 = (chin - crown) / head; low = tall - head - (crown - top) / k1; k2 = (foot - chin) / (tall - head); up = (crown - top) / k1
    H = int(round((tall + up) * Q)) + 1; W = 64 * Q; v = (np.arange(H) + .5) / Q; hd = up + head
    # rows: source rows a dot goes from k1 to k2 over the stretch; the rest makes up for it
    rate = np.where(v < hd, k1, np.where(v < hd + ease, k1 + (k2 - k1) * (v - hd) / ease, k2)); y = np.cumsum(rate) / Q; b = v >= hd; need = foot - chin; y0 = y[~b][-1]; y[b] = y0 + (y[b] - y0) * need / (y[b][-1] - y0); y += top
    kb = k2 if body is None else body; w = np.where(v < hd, k1, np.where(v < hd + ease, k1 + (kb - k1) * (v - hd) / ease, kb)); X = (np.arange(W) + .5) / Q - 32; mx = cx + X[None] * w[:, None]; my = np.repeat(y[:, None], W, 1)
    idx = nd.distance_transform_edt(~m, return_distances=False, return_indices=True); f = c[idx[0], idx[1]].astype(np.float32); f = cv2.GaussianBlur(f, (0, 0), k2 / Q * .55); M = cv2.GaussianBlur(m.astype(np.float32), (0, 0), k2 / Q * .6)
    return cv2.remap(f, mx.astype(np.float32), my.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE).astype(np.uint8), cv2.remap(M, mx.astype(np.float32), my.astype(np.float32), cv2.INTER_LINEAR) > .5, up + head
def raw(who, view, tall, head, ease, where, stout=None):
    n, box, chin, cx, crown = SRC[who, view]; c, m = sheet_of(n, box, where); a, q, ch = warp(c, m, chin - box[1], cx - box[0], crown - box[1], tall, head, ease, body=stout); S = [t.split('>') for r in PAL[who] for t in r.split()] + [[INK]]; o = repixel(a, q, 4, pal=[hx(t[0]) for t in S], flatten=(3, 10), sharp=1.1, line=False); r = o.copy()
    for t in S:
        if len(t) > 1: r[(o[..., :3] == hx(t[0])).all(-1) & (o[..., 3] > 0), :3] = hx(t[1])
    return r, ch
def outline(o, dark=INK):
    """One dot of line on the outermost dots, the colour of what it closes: dark below and on the shaded side, softer towards the light."""
    q = o[..., 3] > 0; p = np.pad(q, 1); up, lf, dn, rt = ~p[:-2, 1:-1], ~p[1:-1, :-2], ~p[2:, 1:-1], ~p[1:-1, 2:]; e = q & (up | lf | dn | rt); sun = e & (up | lf) & ~dn & ~rt; r = o.copy(); D = np.array(hx(dark)); c = o[..., :3].astype(int)
    r[e, :3] = np.round((c[e] * .26 + D * .74) / 12) * 12; r[sun, :3] = np.round((c[sun] * .42 + D * .58) / 12) * 12; return r
def gridded(o, k=12, y0=0, y1=None, x0=0, x1=None):
    """For the hand: enlarged, with rows and columns numbered."""
    from PIL import ImageDraw
    a = o[y0:y1, x0:x1]; h, w = a.shape[:2]; c = np.zeros((h, w, 3), np.uint8) + np.array([91, 112, 118], np.uint8); q = a[..., 3] > 0; c[q] = a[q][:, :3]; i = Image.fromarray(np.repeat(np.repeat(c, k, 0), k, 1)); b = Image.new('RGB', (w * k + 26, h * k + 14), (20, 20, 30)); b.paste(i, (26, 14)); d = ImageDraw.Draw(b)
    for y in range(h):
        if (y + y0) % 5 == 0: d.text((2, 14 + y * k), str(y + y0), fill=(255, 255, 255)); d.line([(26, 14 + y * k), (26 + w * k, 14 + y * k)], fill=(130, 150, 150))
    for x in range(w):
        if (x + x0) % 5 == 0: d.text((27 + x * k, 1), str(x + x0), fill=(255, 255, 255)); d.line([(26 + x * k, 14), (26 + x * k, 14 + h * k)], fill=(130, 150, 150))
    return b
SIZE = {'B': (64, 19, 7, 14.4), 'C': (74, 19, 7, 12.6)}         # dots tall, head from crown to chin, how fast the shoulders come in, picture squares to a dot across the body
# ---- by hand. A letter is one dot; '.' clears it, '_' leaves it as it is.
LET = {'her': dict(K=INK, S='fcd8b8', s='f0b090', q='d8907c', Q='a85848', L='3c1c14', W='fff8ec', A='d08828', a='7c4414', e='f0b850', m='c0585c', p='f4a894', x='4c1020', r='7c1c2c', R='a83038', N='cc4840', C='f8ecc8', c='d8bc90', d='a07c58', b='3c2014', B='5c301c', n='84482a', o='ac6838', G='7c4418', Y='fcd860', F='fffce0', O='d88c28', **{'1': '6c3818', '2': 'a46428', '3': 'd8943c', '4': 'f4bc58', '5': 'f8cc68', '6': 'fce49c'})}
LET['him'] = {**LET['her'], **dict(S='f8cca0', s='e4a878', q='c8845c', Q='9c5434', L='3c1c10', A='c07820', a='6c3c14', e='e0a040', m='a85444', r='7c1c20', R='a02828', N='d04034', J='58708c', j='3c4c60', k='28303c', i='7890a8', **{'1': '64340c', '2': 'a4601c', '3': 'd8902c', '4': 'f4b438', '5': 'fcd460', '6': 'ffe890'})}
LET['becalyn'] = {**LET['her'], **dict(S='fcdcbc', s='f0bc98', q='d8987c', L='38181c', A='48a858', a='1c5c38', g='94601c', G='e0a830', Y='fcdc6c', T='24807c', t='185460', u='10303c', U='48a89c', C='f4e8c4', c='dcc090', d='b08c60', **{'1': '44201c', '2': '70382c', '3': '9c5438', '4': 'bc7048', '5': 'd89464'})}
def put(o, who, x, y, rows):
    I = LET[who]
    for j, r in enumerate(rows):
        for i, c in enumerate(r):
            if c == '_' or not (0 <= y + j < o.shape[0] and 0 <= x + i < o.shape[1]): continue
            o[y + j, x + i] = (0, 0, 0, 0) if c == '.' else (*hx(I[c]), 255)
HEAD = {'her': (20, """..........KKKKKKK.............
.......KKK5544555KKK..........
......K5556542655555K.........
.....K556654265655544K........
....K45566543266555443K.......
....K4566543s326655443K.......
....K456543sSs326655443K......
....K45543sSSSs32665443K.....K
KK..K4543ssSSSnnsS265443KKKKqK
KqKKK453SnSSSSSSSS265443KqsSqK
.KqsK354LLLSSSLLLL265433KsSqK.
..KqK354WaASSSLaAW26543KQsqK..
...KK354sAeSSSsAeS26543KQqK...
....K354pSSSSSSSSp26543KKK....
....K354SSSqSSSSSs265433K.....
...K4354sSSSSSSSSs2654332K....
...K43542SSmmSSSs226543443K...
..K4354432SSSSSs22655433443K..
..K354543r22sSs2R26554443343K.
.K3454433rRRqqqRRR2665443443K.
.K354433KrRNRRRNRr26655444354K
.K35432KsrRRrRRrS26554434444K.
.K34533SSSrRNrSSS2655nKSqs43K.
.K3454sSSSRNrSSSS255nKSSSs54K.
.K24533CSSrRrSSSC255nBCSSs4K..""".split('\n')),
        'him': (18, """.............KKKK...........
.....KK...KKK5543KK.........
.....K4KKK555543K554KK......
......K4455555432455543KK...
....KKK455555434245555443K..
...K4455545543s32455543443K.
....K4455455432s3245544433K.
...KK345545542sSs324554434KK
..K4455425542sSSSs324454KK..
...KK34544432SSSSSs3245443K.
...K3454433s2SS2222s234344KK
....KK3432222SSSSSSSs2q443K.
.....K32KLLLLSSLLLLLSqsq2K..
.....KK3sWaAsSSsaAWsSQsqK...
......K2sSAssSSSsAsSSQqK....
......KQSSSSSqSSSSSSsqK.....
.......KsSSSSqqSSSSSs2K.....
.......KsSSSSSSSSSmSq2K.....
........KsSSmmmmmmSs22K.....
.........KsSSSSSSSsq2K......
..........KqsSSSsqqQK.......
........KKCCKqqqqsQCCK......
.....KKKbCCRRsSSsRRCCbKKK...
....KCCbBnKRRRRRRRRKnBbCCK..""".split('\n')),
        'becalyn': (18, [r + r[:-1][::-1].replace('5', '4') for r in """..........KKKKK
........KK44555
......KK4445554
.....K344GGYGYG
....K34GYYG4455
....K3GYG445554
...K3GYG4455543
...K34G44555442
...K2344455442s
...K234455442sS
...K2344542sSSS
...K2344s444sSS
...K23432LLLLSS
...K23432WaAsSS
..K234432sAAsSS
..K234G32pSSSSS
..K234Y33SSSSSq
..K2344332sSSSS
.K23454432sSSmm
.K234544332sSSS
.K2345443332sss
.K2345444322qqq
.K23454443KsYSS
.K23454433SsYSS
.K2345443SSSSYG""".split('\n')])}
LANT = """..KKK..
.K...K.
.KKKKK.
KoOYOoK
.KGGGK.
.GYFYG.
.GFFFG.
.GYFYG.
.KGOGK.
KoOOOoK
.KKKKK.""".split('\n')
BODY = {'her': (16, """.....K2443cCCSSxrSSCCK254nCCCc4K..
.....K1343CCCCSSSSCCCcK24nCCCCc3K.
......K233CCcCCSSCCCccbK2nCCcCc3K.
......K23KcCccCCCCCccbBoKKcCcccK3K
.......K3KcdKnonnnnnnBbK..KccCcK3K
.......K3KSsKnnonnonnBbK..KsSSSK3K
........KKSsKBnnonnnnBbK.KsSSSK3K.
........KSsKKBnnnnnnnBK..KsSSSKK..
........KSsK.KBnnYonnBK.KsSSSK....
.......KSsK..KBnnnnnnBKKsSSSK.....
.......KSsK.KxBBnnnnBBKSSSSK......
......KSsK.KxRRBBBBBBrSSSqKK......
......KSsK.KrRRRRRRRRrSqSKnoooK...
.....KSsK.KxrRRNRRRRrrxKKnooooonK.
.....KSsKKxrRRNNRRRRrrxKnoooooonK.
....KSSqKKrRRRNNrRRNrrxKnnnnnnnnK.
....KSqSKxrRRNNRrRRNRrxKBoooooonK.
....KKSKKrrRRNNRrRNNRrrKBoooooonK.
........KxrRRNNRrRRNRrrxKBBBBBK...
........KxrrRRNRrRRNRrrrxKKKKKK...
........KxxrrRRrrrRRrrrrxxrxK.....
.........KKxxrrrxxrrrxxxxxKK......
...........KKKKxxKKxxxKKKK........
............KqsSSQSSSSsK..........
............KqsSSQSSSSsK..........
............KqsSSQSSSSqK..........
............KqsSsQSSSSqK..........
.............KqsSQSSSsK...........
.............KqSSQSSSsK...........
.............KqSsQSSSqK...........
.............KqSsQSSsqK...........
............KKKKKKKKKKKK..........
............KnooBooo3oKK..........
............KnonBoo3oonK..........
............KBnnBnnnnnBK..........
.............KBBKBBBBBK...........
.............KnoKnooonK...........
.............KnoKnoonBK...........
.............KBoKnoonBK...........
.............KBnKnoonBK...........
.............KBnKBoonBK...........
.............KBnKBoonK............
.............KBnKBonBK............
.............KBnKBonBK............
............KBnnKnonBK............
...........KBnoKnoonBK............
..........KnnoKKooonBK............
..........KBBBKBnnnBBK............
...........KKK.KKKKKK.............""".split('\n')),
 'him': (15, """......KCCcbnnKrRRNRRrKnnbBCCcK..
......KCCcbnBnKRrNrRKnnBbbCCcK..
......KCCcbBnnKNrKRNKnnBBbCCCcK.
.....KCCCdbBnnBRNKrRKnnnBbCCCcK.
.....KCCcdbBBnnRNKKRnnnBBbcCCcK.
.....KCCcdbBBnnnNYnnnnnBBbcCCCK.
.....KCCcKbBBnnnKnnnnnBBbKcCCCK.
.....KCCdKbBBnnnnnnnnBBBbKdCCcK.
.....KcCdKbBBnnnnnnnnBBBbKdCCcK.
.....KCcCKbBBnnnKnnnnBBBbKCCcCK.
.....KcCdKbbBnnnnnnnnBBbbKccCcK.
.....KKKKKbbBBnnnnnnBBBbK.KKKKK.
.....KSsqKbbBBnnKnnnBBBbK.KSSsK.
.....KSsqKbbBBBnnnnBBBBbK.KSSsK.
....KSSsKKKBBBnnnnnBBBBKK.KSSsK.
....KSsqKbKKKKKKKKKKKKKbK.KSSqK.
....KSsK.KbBBoYYYoBBBBKnnK.KSSqK
...KSSsK.KKKKKYkYKKKKKnoooKKSSqK
...KSsqK.KjiJJjkJJJJKnooooonKSSK
...KSSqK.KjiJJJkJJJJKnoYYonnKSqK
..KSSSqK.KjiJJJjJJJJKnooooonKSqK
..KSqSqK.KjiJJJjJJJJKBnnnnnBKSSK
..KKSSK..KjiJJJKkJJJjKBBBBBKSSqK
...KKK...KjiJJJKKjJJJjKKKKKKSqSK
.........KjiJJJKKjJJJJK....KKSKK
.........KjiJJjK.KjJJJK.....KKK.
.........KjiJJjK.KjJJJJK........
.........KjiJJjK.KjiJJJK........
.........KjJJJjK..KjiJJK........
.........KjJJJjK..KjiJJK........
.........KjJJJkK..KjiJJK........
.........KjJJJkK..KjiJJjK.......
.........KjJJjkK...KjJJjK.......
.........KjJJjkK...KjJJjK.......
.........KkjjjkK...KjJJjK.......
........KKKKKKKKK.KKKKKKKK......
........Ko3ooonBK.Ko33oonK......
.......Ko33oonnBK.Ko3oonnBK.....
.......KnooonnBK..KnoonnBBK.....
........KBKBBKK....KBBnKKK......
.........KBnnBK....KnonBK.......
.........KnonBK....KnonBK.......
.........KnonBK....KnonBK.......
.........KBnnBK....KnonBK.......
........KBnonBK....KBonBK.......
........KnonnBK....KBonBK.......
.......KnonnBBK....KBoonBK......
......KnoonnBK.....KnooonBK.....
.....KnooonBBK.....KnooonBK.....
.....KnnnnBBKK.....KnnnnBBK.....
.....KBBBBBK.......KBBBBBBK.....
......KKKKK.........KKKKKK......""".split('\n')),
 'becalyn': (16, [r + r[:-1][::-1].replace('U', 'T').replace('5', '4') for r in """...K23454TUGGSSSY
...K23454TUTGGCCG
...K23454TUUTGGCC
...K2344KTUUTTTGc
...K2344KtTUTTTTG
...K2344KtTTTTTTG
...K2334KuttttttG
...K233KUKutTTTTG
...K234KUTKutTTTg
...K234KUTKutTTTG
...K233KUTKutTTTg
...K23KUUTKuGgTTG
...K23KUTTKutTGgG
....K2KUTTKutTTGY
....KKKUTtKutTTTG
....KKUUTtKutTTGC
...KGYUTTtKutTTGC
...KKGGYGtKutTTGC
..KtuKsSSKKutTTGC
..KtuKSSsKKutTGCC
..KttKSsSKKuTTGCC
..KTtuKSsKuTTTGcC
..KGTtKKKKuTTTGcC
...KGGTtKKuTTTGcC
....KKGGKKutTTGcC
......KKKKutTTGCC
.........KutTGcCC
.........KutTGcCC
........KutTTGcCC
........KutTTGcCC
........KutTTGcCC
........KutUTGCCC
........KutUTGCCC
.......KutTUGcCCC
.......KutTUGcCCC
.......KutTUGcCCC
.......KutTTGcCCC
......KutTUTGCCCC
......KutTUTGCCCC
......KutTUTGcCCC
......KutTUGcCCCG
.....KutTTUGcCCGT
.....KutTUTGcCGTt
.....KutTUTGcCCGT
.....KutTUTTGcCCG
....KutTTTTTGcCCC
....KGuTTTTTTGcCC
....KYGGtTTTTTGGG
.....KKYGGGGGGGYY
.......KKKKKnnKKK""".split('\n')])}
LACE = [(31, 29, 'Y_Y'), (32, 30, 'Y'), (31, 31, 'Y_Y'), (32, 32, 'Y'), (31, 33, 'Y_Y'), (32, 34, 'Y')]; STRAP = [(27 + i, 25 + i, 'BB') for i in range(11)]
DROP = {'her': (31, 33, 39, 48, 50, 53, 62, 64, 66, 67), 'him': (31, 34, 43, 50, 52, 54, 56, 65, 66, 68), 'becalyn': (30, 33, 35, 51, 54, 56, 59, 61, 63, 65)}      # rows of the taller figure that the shorter one does without
LAMPAT = {'her': (17, 42), 'him': (15, 46)}
def soften(o):
    """The outermost dark dots take on some of what they close: more where the light comes from."""
    q = o[..., 3] > 0; p = np.pad(q, 1); up, lf, dn, rt = ~p[:-2, 1:-1], ~p[1:-1, :-2], ~p[2:, 1:-1], ~p[1:-1, 2:]; K_ = np.array(hx(INK)); isk = q & (o[..., :3] == K_).all(-1); e = isk & (up | lf | dn | rt); r = o.copy(); inn = q & ~isk
    for y, x in zip(*np.where(e)):
        a = [o[j, i, :3].astype(int) for j in range(max(0, y - 1), min(o.shape[0], y + 2)) for i in range(max(0, x - 1), min(o.shape[1], x + 2)) if inn[j, i]]
        if a: k = .42 if (up[y, x] or lf[y, x]) and not (dn[y, x] or rt[y, x]) else .2; c = min(a, key=lambda c: c.sum()) if k < .3 else np.median(a, 0); r[y, x, :3] = np.round((c * k + K_ * (1 - k)) / 10) * 10
    return r
def front(who, z='C'):
    """The finished figure from the front: z B (short) or C (tall)."""
    hx_, hr = HEAD[who]; bx, br = BODY[who]; n = len(hr); o = np.zeros((n + len(br), 64, 4), np.uint8); put(o, who, hx_, 0, hr); put(o, who, bx, n, br)
    if who == 'her': [put(o, who, x, y, [r]) for x, y, r in LACE + STRAP]
    at = LAMPAT.get(who)
    if z == 'B': keep_ = [y for y in range(len(o)) if y not in DROP[who]]; o = o[keep_]; at = at and (at[0], at[1] - sum(d < at[1] for d in DROP[who]))
    if at: put(o, who, *at, [r.replace('.', '_') for r in LANT])
    return soften(o)

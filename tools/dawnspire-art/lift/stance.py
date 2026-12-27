"""The two of you ready for a fight, turned to whoever's across from you (right). Head, hair, bodice or waistcoat, skirt or trousers and boots are his side views (sheet 01's
fourth figure, 08's fourth, turned round), dot for dot. By hand: the legs apart with the knees soft, the arms up in front, what the old arm and the lantern hid."""
import numpy as np
from scipy import ndimage as nd
from lift import *
from move import *
from clay import Clay
SK = ('8a4a38', 'b87050', 'dc9a74', 'f0c09c', 'f0c09c', 'f0c09c'); LN = ('855a3a', 'b59c78', 'ead9b4', 'f6ecd0'); LT = ('2b1a18', '452b22', '63402c', '855a3a'); RD = ('3c141c', '64202a', '8e2f32', 'b44a40'); JN = ('241f2b', '35323f', '4b4a58', '656674'); LINE = '3c1c18'
I = {'.': None, 'k': '2b1a18', 'K': '17131c', 'w': 'f6ecd0', 'i': '855a3a', 's': 'f0c09c', 'd': 'dc9a74', 'h': 'b87050', 'S': 'fbe0c4', 'r': 'b44a40', 'R': '64202a', 'g': 'b57c34', 'G': 'd4a24c', 'y': 'e8c878', 'B': '8a5424', 'L': 'ead9b4', 'n': '8a4a38', 'l': '63402c', 'm': '452b22', 'p': '855a3a', 'c': 'b59c78'}
def px(o, x, y, *rows):
    for j, r in enumerate(rows):
        for i, c in enumerate(r):
            if c != ' ' and I.get(c) and 0 <= y + j < o.shape[0] and 0 <= x + i < o.shape[1]: o[y + j, x + i] = hexc(I[c])
    return o
def tube(o, pts, ink, line=LINE, seed=2, z=2.2):
    H, W = o.shape[:2]; c = Clay(W, H, seed); c.limb(pts, ink); return over(o, c.done(line=line, check=.12, rough=.02))
def shear(o, f):
    """Each row by its own amount."""
    q = np.zeros_like(o); W = o.shape[1]
    for y in range(o.shape[0]):
        s = R(f(y)); q[y, max(0, s):W + min(0, s)] = o[y, max(0, -s):W + min(0, -s)]
    return q
def far(o, f=.74):
    q = o.copy(); m = q[..., 3] > 0; q[m, :3] = (q[m, :3] * np.array([f, f * .96, f])).astype(np.uint8); return q
FIST = ('.kkkk.', 'kdsssk', 'dsSssk', 'ksskdk', 'khdhhk', '.kkkk.')
PALM = ('...kk..', '.kkssk.', 'kdssdsk', 'kdsSssk', 'khdssk.', '.khdk..', '..kk...')
def arm(o, sleeve, fore, hand, cuff=None, shade=False, linen=LN):
    """Sleeve, forearm, hand: each a run of (x, y, r)."""
    q = np.zeros_like(o); sk = SK if not shade else ('5c3418', '8a4a38', 'b87050', 'dc9a74'); ln = linen if not shade else ('63402c', '8f7a5e', 'b59c78', 'd3bd94')
    if hand: hx, hy, kind = hand; hh = px(np.zeros_like(o), R(hx) - 3, R(hy) - 3, *(FIST if kind == 'fist' else PALM)); hh = far(hh, .84) if shade else hh
    q = tube(q, fore, sk); 
    if hand: q = over(q, hh)
    q = tube(q, sleeve, ln)
    if cuff:
        x0, y0, x1, y1 = cuff
        for t in np.linspace(0, 1, 9): q[R(y0 + (y1 - y0) * t), R(x0 + (x1 - x0) * t)] = hexc('8f7a5e')
    return over(o, q)
X0, Y0, W, H = 36, 12, 110, 104   # where his side view stands on the page; the soles are on row Y0 + 89
FOOT = Y0 + 89
def page(o):
    q = np.zeros((H, W, 4), np.uint8); q[Y0:Y0 + o.shape[0], X0:X0 + o.shape[1]] = o; return q
def bx(x, y, w, h): return box((H, W), X0 + x, Y0 + y, w, h)
def P_(*p): return [(X0 + x, Y0 + y, *r) for x, y, *r in p]
def cloth(o, m, ink, k=.62):
    """Flat cloth: darker to the left where it turns away, a fold now and then."""
    ys, xs = np.nonzero(m)
    if not len(ys): return o
    o = o.copy(); n = len(ink); b = np.tile(BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W] / 16 - .5; y, x = np.mgrid[0:H, 0:W]; v = k + .22 * np.sin((x - xs.min()) * 1.05 + (y - ys.min()) * .12) + b * .14; t = np.clip(np.floor(v * n), 0, n - 1).astype(int)
    for i, c in enumerate(ink): o[m & (t == i)] = hexc(c)
    return o
HERFACE = ('  BGGGB', '  BdssB', '  Bkkks', '  dswks', '  dsiks', '  ssssss', '  dsssss', '  dssssh', '  hdssrr', '   hddsh', '    hhh')
HERSCARF = (' RRRrR', 'RrrrrR', ' RRrrR', '   RrR', '   RrrR', '    RR')
def her_parts(side):
    a = page(side); L = {}
    t = a.copy(); t[Y0 + 56:] = 0; t[bx(8, 55, 11, 2)] = 0
    t = cloth(t, bx(11, 36, 6, 5) , LT[:3], .6); t[bx(11, 36, 1, 5)] = hexc('2b1a18')
    m = bx(9, 41, 8, 14); t = cloth(t, m & ~bx(9, 41, 2, 3) & ~bx(9, 53, 8, 2), RD[:3], .62); px(t, X0 + 11, Y0 + 41, 'kkkkkk'); t[bx(9, 53, 9, 1)] = hexc('3c141c')
    # the satchel's strap comes down behind the elbow to the bag on her hip
    L['torso'] = t
    # his boot, the cuff put back where the lantern stood
    b = a.copy(); b[:Y0 + 70] = 0; q = np.zeros_like(b); q = tube(q, P_((14.2, 69.8, 1.9), (18, 70.4, 2.2), (21.6, 69.8, 1.9)), ('63402c', '855a3a', '8a5424', 'b57c34')); L['boot'] = over(b, q)
    return L
def legs(boot, front, back, ink, r=(4.6, 3.3), lift=0):
    """front, back: ((hip x, y), (knee x, y), foot dx) in his side view's own places."""
    q = np.zeros((H, W, 4), np.uint8); out = []
    for (hip, knee, dx, tilt), dark in ((back, True), (front, False)):
        l = np.zeros_like(q); s = slide(boot, dx, 0)
        if tilt: s = shear(s, lambda y: -tilt * max(0, min(1, (y - Y0 - 68) / 15)))
        l = tube(l, P_((*hip, r[0]), ((hip[0] + knee[0]) / 2, (hip[1] + knee[1]) / 2, r[0] - .3), (*knee, r[1])), ink); l = over(l, s); out.append(far(l) if dark else l)
    return over(out[0], out[1])
def her_ready(side, down=3, near=((13, 34), (16, 37.5), (28, 28)), fararm=((26, 27), (30, 30), (38, 22)), hands=('fist', 'fist'), front=((20, 55), (26, 66), 8, 0), back=((13, 55), (9, 66), -9, 3), lean_=2, close=False, sleeve=True):
    L = her_parts(side); g = legs(L['boot'], front, back, SK[:4] if False else SK)
    t = L['torso']; q = np.zeros_like(t); (sx, sy), (ex, ey), (fx, fy) = fararm
    q = arm(q, P_((sx - 2, sy - 3, 2.6), (sx + 1, sy, 2.4)), P_((sx, sy, 2.2), (ex, ey, 2.3), (fx - 2, fy + 2, 1.7)), (X0 + fx, Y0 + fy, hands[1]), shade=True)
    t = over(q, t); (sx, sy), (ex, ey), (fx, fy) = near
    q = np.zeros_like(t); q = arm(q, P_((13.5, 28, 3.6), (13.5, 33, 3.5)), P_((sx, sy, 2.2), (ex, ey, 2.4), (fx - 3, fy + .8, 1.7)), (X0 + fx, Y0 + fy, hands[0])); keep = bx(9, 24, 10, 12) & (t[..., 3] > 0); q[keep & (np.mgrid[0:H, 0:W][0] < Y0 + 35)] = t[keep & (np.mgrid[0:H, 0:W][0] < Y0 + 35)]
    t = over(t, q); px(t, X0 + 18, Y0 + 7, *HERFACE); px(t, X0 + 19, Y0 + 18, *HERSCARF); t = lean(t, lean_, foot=Y0 + 55, top=Y0)
    return over(g, slide(t, 0, down))
SHUTHER = ('  BGGGB', '  BdssB', '  Bssss', '  dkkks', '  dsdss')
SHUTHIM = ('GGgBB', 'GgBssB', ' ppsspp', ' skkkss', ' ssdsss')
HISFACE = ('GGgBB', 'GgBssB', ' ppsspp', ' sswkss', ' ssikss', ' ssssssd', ' sssssss', ' sssssd', ' dsshhs', '  dsssd', '   hhd')
HISSCARF = (' RRrrR', 'RrrrrrR', ' RRrrRr', '    RrrR', '    RrR', '     RR')
def his_parts(side):
    a = page(side); L = {}; t = a.copy(); t[Y0 + 57:] = 0; t[bx(9, 55, 8, 3)] = 0
    t = cloth(t, bx(11, 41, 8, 3), LT[1:], .5); t = cloth(t, bx(13, 46, 8, 11), JN, .7); px(t, X0 + 11, Y0 + 43, 'kllmllmlkk', 'kpBpmBpmpk', 'kkkkkkkkkk')
    L['torso'] = t; b = a.copy(); b[:Y0 + 71] = 0; f = b.copy(); f[:, :X0 + 14] = 0; f[Y0 + 71:Y0 + 77, :X0 + 13] = 0; f = tube(f, P_((15.5, 71, 2.2), (19, 71.8, 2.6), (22.6, 71, 2.2)), ('63402c', '855a3a', '8a5424', 'b57c34')); L['boot'] = f
    r = b.copy(); r[:, X0 + 14:] = 0; r = tube(r, P_((6.4, 71.5, 2.), (9.5, 72.5, 2.3), (12, 73, 2.)), ('63402c', '855a3a', '8a5424', 'b57c34')); L['rear'] = r; return L
def ready(who, side, down=3, near=None, fararm=None, hands=('fist', 'fist'), front=None, back=None, lean_=2, face=None, over_face=None):
    """near, fararm: ((where it leaves the sleeve), (elbow), (hand)). front, back: (hip, knee, how far the boot goes, how much the shin slopes)."""
    her_ = who == 'her'; L = (her_parts if her_ else his_parts)(side)
    near = near or (((13, 34), (16, 37.5), (28, 28)) if her_ else ((14, 38), (17, 41), (28, 30))); fararm = fararm or (((26, 27), (30, 30), (38, 22)) if her_ else ((25, 29), (30, 33), (38, 25)))
    front = front or (((20, 55), (26, 66), 8, 0) if her_ else ((20, 54), (27, 67), 8, 0)); back = back or (((13, 55), (9, 66), -9, 3) if her_ else ((15, 54), (8, 68), -3, 0)); ink = SK if her_ else ('1b2433', '2a3548', '3d4b60', '566680', '566680')
    q = np.zeros((H, W, 4), np.uint8); out = []
    for (hip, knee, dx, tilt), dark in ((back, True), (front, False)):
        b = L['rear'] if dark and not her_ else L['boot']; s_ = slide(b, dx, 0)
        if tilt: s_ = shear(s_, lambda y: -tilt * max(0, min(1, (y - Y0 - 68) / 15)))
        r0, r1 = (4.6, 3.3) if her_ else (5.0, 3.7); l = tube(q, P_((*hip, r0), ((hip[0] + knee[0]) / 2, (hip[1] + knee[1]) / 2, r0 - .3), (*knee, r1)), ink); l = over(l, s_); out.append(far(l) if dark else l)
    g = over(*out); t = L['torso']; (sx, sy), (ex, ey), (fx, fy) = fararm
    a = arm(q, P_((sx - 2, sy - 3, 2.6), (sx + 1, sy, 2.4)) if her_ else P_((sx - 3, sy - 5, 2.8), ((sx + ex) / 2, (sy + ey) / 2, 2.8), (ex, ey, 2.6)), P_((sx, sy, 2.2), (ex, ey, 2.3), (fx - 2, fy + 2, 1.7)), (X0 + fx, Y0 + fy, hands[1]), shade=True); t = over(a, t); (sx, sy), (ex, ey), (fx, fy) = near; yy, xx = np.mgrid[0:H, 0:W]
    a = arm(q, P_((13.5, 28, 3.6), (13.5, 33, 3.5)) if her_ else P_((14.5, 30, 3.6), (14.5, 36, 3.6), ((sx + ex) / 2 + .5, (sy + ey) / 2, 3.2)), P_((sx, sy, 2.2), (ex, ey, 2.4), ((ex + fx) / 2, (ey + fy) / 2 + .6, 2.1), (fx - 3, fy + .8, 1.7)), (X0 + fx, Y0 + fy, hands[0])); m = (bx(9, 24, 10, 12) & (yy < Y0 + 35) if her_ else bx(9, 23, 11, 17) & (yy < Y0 + 38)) & (t[..., 3] > 0); a[m] = t[m]
    t = over(t, a); px(t, X0 + 18, Y0 + 7, *(HERFACE if her_ else HISFACE)); face and px(t, X0 + 18, Y0 + 7, *face); px(t, X0 + 19, Y0 + (18 if her_ else 20), *(HERSCARF if her_ else HISSCARF)); t = lean(t, lean_, foot=Y0 + 55, top=Y0)
    return over(g, slide(t, 0, down))
def headon(o, who, side, dx, dy, erase):
    """His own drawing with their head turned to look at who they're hitting. o: facing right. erase: the head that was there."""
    q = o.copy(); q[erase & ~box(o.shape, 0, 0, 1, 1)] = 0; h = page(side); px(h, X0 + 18, Y0 + 7, *(HERFACE if who == 'her' else HISFACE)); h[Y0 + (19 if who == 'her' else 20):] = 0; h[:, :X0 + (8 if who == 'her' else 7)] = 0; ys, xs = np.nonzero(h[..., 3]); Y, X = ys - Y0 + dy, xs - X0 + dx; ok = (Y >= 0) & (Y < o.shape[0]) & (X >= 0) & (X < o.shape[1]); q[Y[ok], X[ok]] = h[ys[ok], xs[ok]]; return q
# the ways they stand: (what ready() is given, how far they lean, how low they are)
WAYS = dict(her=dict(ready=dict(), shut=dict(face=SHUTHER), coil=dict(down=6, lean_=-3, near=((13, 34), (9, 38.5), (18, 36)), fararm=((26, 27), (31, 30), (32, 20))),
                     guard=dict(down=5, lean_=-1, near=((13, 34), (18, 35), (30, 22)), fararm=((26, 27), (33, 29), (34, 15)), front=((20, 55), (27, 66), 9, 0), back=((13, 55), (7, 66), -11, 4)),
                     cast=dict(down=2, lean_=3, near=((13, 34), (18, 37), (36, 30)), fararm=((26, 27), (34, 26), (44, 19)), hands=('palm', 'palm'))),
            him=dict(ready=dict(), shut=dict(face=SHUTHIM), coil=dict(down=6, lean_=-3, near=((14, 38), (10, 42), (19, 38)), fararm=((25, 29), (31, 33), (32, 22))),
                     guard=dict(down=5, lean_=-1, near=((14, 38), (19, 39), (30, 25)), fararm=((25, 29), (33, 32), (34, 17)), front=((20, 54), (28, 67), 9, 0), back=((15, 54), (6, 68), -5, 0)),
                     cast=dict(down=2, lean_=3, near=((14, 38), (19, 41), (36, 33)), fararm=((25, 29), (34, 29), (44, 22)), hands=('palm', 'palm'))))
def places(who, kw):
    """Where everything on them is, for hats, capes, gloves and the lantern (fighters.py), facing right."""
    her_ = who == 'her'; dn = kw.get('down', 3); ln = kw.get('lean_', 2); fa = kw.get('fararm', ((0, 0), (0, 0), (38, 22) if her_ else (38, 25)))[2]; ne = kw.get('near', ((0, 0), (0, 0), (28, 28) if her_ else (28, 30)))[2]; fr = kw.get('front', (0, 0, 8, 0))[2]; ba = kw.get('back', (0, 0, -9 if her_ else -3, 0))[2]
    l = lambda y: R(ln * max(0, min(1.3, (55 - y) / 55)) ** 1.15); at = lambda x, y: (X0 + x + l(y), Y0 + y + dn)
    hand = lambda p: (*[int(v) - 4 for v in at(*p)], 9, 9); hx, hy = at(15 if her_ else 16, 0); fx, fy = at(24.5, 14); lx, ly = at(fa[0] + 1, fa[1] + 2)
    cape = [at(9, 23) if not her_ else at(3, 19), at(21, 21), at(17, 44), (X0 + 14, Y0 + 68), (X0 + 6, Y0 + 79), (X0 - 3, Y0 + 77), (X0 - 13, Y0 + 80), (X0 - 13 - 4 * her_, Y0 + 62), at(-1, 40) if not her_ else at(-7, 36)]
    return dict(head=(hx, hy, ln * 1.5), face=(fx, fy), lamp=(lx, ly, 0), scarf=(int(at(17, 18)[0]), int(at(17, 18)[1]), 12, 12), hands=(hand(ne), hand(fa)), feet=((X0 + 11 + fr, Y0 + 80, 20, 11), (X0 + (11 if her_ else -1) + ba, Y0 + 80, 17, 11)), cape=tuple(cape), foot=X0 + 18)
def poses(who, side):
    return {k: (ready(who, side, **kw)[:FOOT + 1], places(who, kw)) for k, kw in WAYS[who].items()}
def strike(who, side, his):
    f = his[:, ::-1]; return headon(f, who, side, 11, 1, box(f.shape, 20, 0, 22, 19)) if who == 'her' else headon(f, who, side, 13, 0, box(f.shape, 22, 0, 23, 20) & ~box(f.shape, 39, 9, 9, 12))

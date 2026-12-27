"""Who they are and how they walk. Eight frames to two squares of road, so a foot on the ground stays where it's put."""
import sys, numpy as np
from doll import *
# One leg through a walk: how far the foot is ahead, how high the ankle's lifted, how the sole's tipped (toe up is +).
AHEAD = [6, 0, -6, -9, -8, -2, 4.5, 8]; LIFT = [0, 0, 0, 1, 2, 3.6, 2.4, .8]; TIP = [.3, 0, 0, -.6, -.85, -.4, .1, .4]
BOB = [0, -1, -1, 0] * 2; SWING = [1, .6, -.3, -.9, -1, -.6, .3, .9]
class Pose:
    """f None: standing still (b: a breath in). Otherwise a frame of the walk."""
    def __init__(p, f=None, b=0, blink=False, sit=False):
        p.sit = sit
        p.f, p.blink, p.walk = f, blink, f is not None; p.bob = BOB[f] if p.walk else 0; p.in_ = b
        g = (lambda k: (f + k) % 8) if p.walk else None
        p.leg = [(AHEAD[g(k)], LIFT[g(k)], TIP[g(k)]) for k in (0, 4)] if p.walk else [(1.3, 0, 0), (-1.3, 0, 0)]
        p.arm = [-SWING[g(k)] for k in (0, 4)] if p.walk else [0, 0]           # against the leg on the same side
        p.sway = SWING[(f - 1) % 8] if p.walk else 0; p.late = SWING[(f - 2) % 8] if p.walk else 0      # hems a frame behind, hair and lantern two
        p.hop = BOB[(f - 1) % 8] if p.walk else 0; p.hy = p.bob - p.in_
def bent(a, c, l1, l2, way=1):
    """Hip a, ankle c: where the knee goes."""
    a, c = np.array(a, float), np.array(c, float); d = c - a; L = min(np.hypot(*d), l1 + l2 - .01); u = d / max(1e-6, np.hypot(*d)); k = (l1 * l1 - l2 * l2 + L * L) / (2 * L); h = np.sqrt(max(0, l1 * l1 - k * k)); return a + u * k + np.array([-u[1], u[0]]) * -h * way
def sidelegs(d, p, i, upper, lower, foot, hip=(-.5, -11), w=(4.6, 4.2), dark=0, top=7.2, cuff=None):
    """A leg from the side, walking right. upper and lower are ramps; the boot starts `top` above the sole."""
    x, up, tip = p.leg[i]; x *= .9; hx = hip[0] + (.8 if p.walk and x > 0 else 0); hy = hip[1] + p.bob * .5; ank = np.array([x - .4, -2.6 - up]); kn = bent((hx, hy), ank, 5.4, 5.4, 1)
    sh = dict(base=.5 - dark, amp=.34)
    d.put(limb([(hx, hy), kn], [w[0], w[0] - .2]), upper, **sh)
    lk = kn + (ank - kn) * .1; d.put(limb([lk, ank], [w[1], w[1] - .4]), lower, **sh)
    if cuff: q = kn + (ank - kn) * .22; d.put(limb([q - [1.2, 0], q + [1.2, 0]], 2.4), cuff, base=.62 - dark, amp=.3)
    c, s = np.cos(-tip), np.sin(-tip); F = np.array([[-2.2, -1.8], [1.4, -1.9], [3.9, .2], [4.3, 1.5], [4.2, 2.6], [-2.4, 2.6]]); F = F @ np.array([[c, s], [-s, c]]) + ank; F[:, 1] -= max(0, F[:, 1].max() - .05); d.put(inside(F), foot, **sh)
def frontlegs(d, p, i, side, upper, lower, foot, x=3, hip=-11, w=4.4, back=False, cuff=None, high=4.8):
    """A leg from the front or the back: the foot ahead is lower and bigger, the one behind is up and short."""
    a, up, tip = p.leg[i]; a = -a if back else a; k = a / 9; ground = round(k * 1.6); y = ground - round(up * .85); b = side * (x - .25 * abs(k)); hy = hip + p.bob * .5; dark = .1 * (1 if k < -.2 else 0)
    sh = dict(base=.52 - dark, amp=.34); kn = (b + side * .1, (hy + y - 4) / 2 - .4 + (.6 if up > 2 else 0))
    d.put(limb([(side * (x - .4), hy), kn], [w + .3, w]), upper, **sh); d.put(limb([(b, y - high), (b, y - 2)], [w, w - .2]), lower, **sh)
    if cuff: d.put(limb([(b - 1.3, y - high - 1.2), (b + 1.3, y - high - 1.2)], 2.3), cuff, base=.62 - dark, amp=.3)
    f = w / 2 + (.5 if k > .2 else .1); h = 3.4 if k > .2 else 2.8
    d.put(inside([(b - f + .3, y - h), (b + f - .3, y - h), (b + f + .1, y - 1), (b + f - .2, y), (b - f + .2, y), (b - f - .1, y - 1)]), foot, **sh)
def bend(pts, amt, y0, y1):
    """Hair and cloth: held at y0, swinging by y1."""
    return [(x + amt * min(1, max(0, (y - y0) / (y1 - y0))) ** 1.4, y) for x, y in pts]
def up(pts, dy): return [(x, y + dy) for x, y in pts]
def face(d, x, y, skin, w=6, eye='ink:0', blink=False, view='front', cheek=None, h=1):
    """y: the row of the eyes."""
    if view == 'front':
        d.put(inside(smooth([(x - w, y - 4), (x - w + .1, y + 1.4), (x - w + 1.6, y + 4.1), (x - 1.8, y + 5.6), (x + 1.8, y + 5.6), (x + w - 1.6, y + 4.1), (x + w - .1, y + 1.4), (x + w, y - 4), (x, y - 7)])), skin, base=.86, amp=.16, line=2, dith=.1)
        for e in (-3, 2): d.dots((eye, x + e, y + (1 if blink else 0), 1, 1 if blink else 2)) if not blink else d.dots((eye, x + e - (1 if e < 0 else 0), y + 1, 2, 1))
        if cheek:
            for e in (-5, 4): d.dots((cheek, x + e, y + 2, 1, 1))

SK = 'skin:0-4'; BLOND = 'gold:0-5'; BLOUSE = 'sand:0-5'; BROWN = 'wood:0-4'; BOOT = 'wood:0-4'; SKIRT = 'red:0-4'
GREY = 'stone:0-6'; SILVER = 'stone:1-6'; DARK = 'ink stone:0-3'; WHITE = 'stone:3 slate:5-6 stone:6'; STRAW = 'gold:0-5'; METAL = 'slate:0-6'
class Kit:
    """Defaults for a person; everything can be said otherwise."""
    skin = SK; hair = 'wood:0-5'; style = 'short'; hat = None; hatc = None; band = None; beard = None; beardc = None; brow = None; cheek = 'skin:2'; eye = 'ink:0'; dark = False
    top = BLOUSE; vest = None; vneck = None; sleeve = None; arms = 'long'; glove = None; legs = 'wood:0-3'; boots = BOOT; cuff = None; skirt = None; hem = -10.4; flare = 8.8; folds = 2; panel = None; trim = None; split = None
    apron = None; bib = True; belt = 'wood:0-3'; buckle = 'gold:3'; scarf = None; collar = None; cape = None; capehem = -6; bag = None; pack = None; strap = None; bow = None; tie = None; frill = None
    leg = 11; bodice = None; foot = None; lamp = False; torso = 1; head = 1; wide = 1; prop = None; far = None; extra = None; ears = True; chest = 0; nose = False; pin = None; sweat = None; pencil = False
    def __init__(k, **o): [setattr(k, a, b) for a, b in o.items()]
def person(k):
    def draw(p, view):
        d = Doll(); t = p.hy; sw, lt = p.sway, p.late; back = view == 'up'; side = view == 'side'; F = -1 if back else 1; L, q, hs, wx = k.leg * (.62 if p.sit else 1), k.torso, k.head, k.wide; neck = -L - 14 * q
        def M(pts):
            o = []
            for x, y in pts:
                if y >= -11: o.append((x * wx, y * L / 11 + t * min(1, -y / 8 + .2)))
                elif y >= -25: o.append((x * wx, -L - (-11 - y) * q + t))
                else: o.append((x * hs, neck + (y + 25) * hs + t))
            return o
        S = lambda pts: inside(M(smooth(pts))); T = lambda pts: inside(M(pts)); at = lambda x, y: M([(x, y)])[0]
        hang = lambda pts, y0=-30, y1=-15, a=1.6: bend(pts, lt * a, y0, y1); HS = lambda pts, a=1.6: inside(M(hang(smooth(pts), a=a))); HL = lambda pts, c, a=1.6: d.line(M(hang(pts, a=a)), c)
        dot = lambda c, x, y, w=1, h=1: d.dots((c, *at(x, y), w, h)); hr = k.hair; hue = hr.split()[-1].split(':')[0]; hi = lambda n: ramp(hr)[min(n, len(ramp(hr)) - 1)]
        sl = k.sleeve or k.top; ha = k.hatc
        long_ = k.style in ('long', 'waves', 'pony', 'old')
        later = []
        def pole(x, y0, y1, c, w=1.8): d.put(limb([(x, y0), (x, y1)], w), c, base=.6, amp=.3)
        def hold(h, front=True, near=True):
            pr = k.prop
            if pr: pr(d, h, p, view, k)
        # ---- behind everything
        def cape(where):
            if not k.cape: return
            c, y = k.cape, k.capehem
            if side: d.put(inside(M(bend(smooth([(-1.6, -24), (-4.6, -22), (-6.6, -14), (-8.8 - abs(lt) * .6, y), (-3.4, y + .6), (1, -14), (1.6, -22)]), -abs(p.walk) * (1.6 + lt * .8), -22, y))), c, base=.5, amp=.4)
            elif back: d.put(inside(M(bend([(-4.4, -24.4), (4.4, -24.4), (7, -20), (8.6, y), (3, y + .8), (0, y), (-3, y + .8), (-8.6, y), (-7, -20)], lt * .9, -20, y))), c, base=.54, amp=.36); [d.line(M(bend([(x * .6, -20), (x, y - .6)], lt * .9, -20, y)), ramp(c)[1]) for x in (-4.6, 0, 4.6)]
            else: d.put(inside(M(bend([(-6, -23), (6, -23), (8.4, -16), (9.2, y), (-9.2, y), (-8.4, -16)], lt * .9, -20, y))), c, base=.36, amp=.36)
        def robe():
            f = getattr(k, 'fur', None)
            if not f or back: return
            for s in ((-1, 1) if not side else (1,)):
                if side: d.put(T([(-4.6, -23), (.6, -23), (.4, -14), (-.6 + sw * .4, -3), (-7, -3)]), k.cape, base=.54, amp=.36); d.put(T([(.2, -23.6), (2.2, -23.6), (1.8, -14), (1 + sw * .4, -2.4), (-1.4 + sw * .4, -2.4), (.2, -14)]), f, base=.8, amp=.3)
                else: d.put(T([(s * 3.6, -23), (s * 7, -22), (s * 8, -12), (s * 9 + sw * .5, -2.4), (s * 4.4 + sw * .5, -2.4), (s * 4, -14)]), k.cape, base=.56 - .06 * (s > 0), amp=.36); d.put(T([(s * 2.6, -24), (s * 4.8, -24), (s * 5, -14), (s * 6 + sw * .5, -2), (s * 3.6 + sw * .5, -2), (s * 3, -14)]), f, base=.8, amp=.3)
        def furhem():
            f = getattr(k, 'fur', None)
            if f and back: m = d.a & (GY > at(0, k.capehem)[1] - 1.8) & (abs(GX) < 10) & (GY < at(0, k.capehem)[1] + 1.2); d.put(m, f, base=.8, amp=.2)
        def clasp():
            if not getattr(k, 'capehem', None) or not k.cape: return
            c = k.cape
            if side: d.put(S([(-4.6, -23), (0, -25), (3.4, -23.6), (3, -21.2), (-3, -20)]), c, base=.6, amp=.36)
            elif not back and not k.collar: [d.put(S([(s * .6, -23.6), (s * 3, -25), (s * 6.8, -22.6), (s * 7.2, -19.6), (s * 4, -20.6)]), c, base=.62 - .08 * (s > 0), amp=.36) for s in (-1, 1)]; dot(getattr(k, 'clasp', None) or 'gold:4', -1, -23, 2, 2)
            if getattr(k, 'spots', None) and not (view == 'down'):
                for x, y in ([(-4.6, -14), (4, -14)] if back else [(-6, -13)]): x += lt * .6; dot('gold:2', x - 1, y - 1, 3, 3); dot('wood:1', x, y)
        def legs():
            if k.hem > -4 and k.skirt:   # a gown: only a shoe shows
                for i in (0, 1):
                    a, u, tip = p.leg[i]
                    if side: x = a * .8 * wx; d.put(inside([(x - 2, -2.2 - u * .6), (x + 1.4, -2.4 - u * .6), (x + 4.2, -.8 - u * .6), (x + 4, .1 - u * .6), (x - 2, .1 - u * .6)]), k.boots, base=.5)
                    elif p.walk and a * F > 2: x = (-1, 1)[i] * 3; d.put(inside([(x - 2, -3), (x + 2, -3), (x + 2, .4), (x + 1, 1.1), (x - 1, 1.1), (x - 2, .4)]), k.boots, base=.6)
                    elif not p.walk: x = (-1, 1)[i] * 2.6; d.put(inside([(x - 1.8, -2), (x + 1.8, -2), (x + 1.8, .1), (x - 1.8, .1)]), k.boots, base=.5)
                return
            if side:
                for i in (1, 0): sidelegs(d, p, i, k.legs, k.boots, k.foot or k.boots, hip=(-.4, -L), dark=.14 if i else 0, cuff=k.cuff)
            else:
                for i in sorted((0, 1), key=lambda i: p.leg[i][0] * F): frontlegs(d, p, i, (-1, 1)[i], k.legs, k.boots, k.foot or k.boots, x=3.1 * wx ** .7, hip=-L, back=back, cuff=k.cuff, w=4.4 + (wx - 1) * 2, high=4.8 * L / 11)
        def skirt():
            if not k.skirt: 
                if side: d.put(S([(-3.6, -15), (3.4, -15), (3.4, -10.6), (0, -9.4), (-3.8, -10.4)]), k.legs, base=.5)
                else: d.put(T([(-4.6, -15), (4.6, -15), (5.2, -10), (1, -9.4), (0, -10.6), (-1, -9.4), (-5.2, -10)]), k.legs, base=.5)
                return
            y, f = k.hem, k.flare; g = y > -4; a = .7 * (1 - y / -30); lo = max(p.leg[0][0], p.leg[1][0]) if p.walk else 0; r = ramp(k.skirt); n = max(3, int(f / 2.6))
            if side:
                fr = f * .84 + (max(0, lo - 4) * .5 if g else 0) + sw * .5; ba = -f * .84 + sw * .5 - (1.2 if g and p.walk else 0); P = [(-4, -16.4), (3.6, -16.4), ((fr + 4) / 2 + .2, (y - 16) / 2), (fr, y - .4), (fr * .5, y + .4), (0, y + .4), (ba * .5, y + .4), (ba, y - .2), ((ba - 4) / 2, (y - 16) / 2)]; xs = np.linspace(ba * .7, fr * .7, k.folds + 1)
            else:
                P = [(-4.6, -16.4), (4.6, -16.4), ((f + 4) / 2, (y - 16) / 2), (f + sw * .8, y - .5 - .4 * max(0, sw)), (f * .5 + sw * .5, y + .4), (0, y + .4), (-f * .5 + sw * .5, y + .4), (-f + sw * .8, y - .5 + .4 * min(0, sw)), (-(f + 4) / 2, (y - 16) / 2)]; xs = np.linspace(-f * .62, f * .62, k.folds + 1) + sw * .6
            m = d.put(T(P), k.skirt, base=.54, amp=.36)
            if k.panel and not back:
                w = f * (.42 if side else .4); x0 = f * .5 if side else 0; d.put(T([(x0 * .5 - 1.6, -16), (x0 * .5 + 1.6, -16), (x0 + w + sw * .6, y), (x0 - w + sw * .6, y)]) & m, k.panel, base=.74, amp=.3); 
                for s in (-1, 1): d.line(M([(x0 * .5 + s * 1.9, -15.6), (x0 + s * w + sw * .6, y - .6)]), ramp(k.trim)[-2] if k.trim else r[1], clip=m)
            for x in xs:
                if not (k.panel and not back and abs(x) < f * .4): d.line(M([(x * .45, -14.4), (x * .8, (y - 15) / 2), (x, y - .8)]), r[1], clip=m)
            if k.split and not back and not side: d.put(T([(-.6, -13), (.6, -13), (2 + sw * .4, y + .6), (-2 + sw * .4, y + .6)]) & m, k.split, base=.4)
            if k.trim:
                b = m & (GY > at(0, y)[1] - 1.7) & (GY < at(0, y)[1] + .8); d.put(b, k.trim, base=.6, amp=.2, line=None)
            if k.frill: b = m & (GY > at(0, y)[1] - 1.2); d.put(b, k.frill, base=.8, amp=.2, line=None); d.edge[b] = ramp(k.frill)[1]
        def torso():
            c = k.chest; ch = [(-3.8, -23.6), (2.4, -23.8), (4.4 + c, -20.6), (3.6, -17.4), (3.4, -14.6), (-3.8, -14.6), (-4.4, -20)] if side else [(-4, -24), (4, -24), (6.2, -22), (5.2, -18), (5, -14.6), (-5, -14.6), (-5.2, -18), (-6.2, -22)]
            m = d.put(S(ch), k.top, base=.62, amp=.36)
            if k.vneck and not back:
                if side: d.put(T([(1, -25), (4.4, -25), (5 + c, -21.4), (2, -22.4)]) & (m | (GY < at(0, -23)[1])), k.vneck, base=.8, amp=.15, line=2)
                else: d.put(T([(-3.6, -25), (3.6, -25), (3.4, -22.4), (0, -20.6), (-3.4, -22.4)]), k.vneck, base=.8, amp=.15, line=2)
            if k.vest:
                if side: d.put(m & T([(-6, -24), (3, -24), (2.6, -14), (-6, -14)]), k.vest, base=.52, amp=.36)
                elif back: d.put(m & T([(-5, -24), (5, -24), (5, -14), (-5, -14)]), k.vest, base=.52, amp=.36)
                else: 
                    for s in (-1, 1): d.put(m & T([(s * 1, -20.6), (s * 3, -24.4), (s * 5.6, -23.4), (s * 5.4, -14), (s * .5, -14)]), k.vest, base=.54 - .05 * (s > 0), amp=.36)
                    d.line(M([(0, -19.6), (0, -15)]), ramp(k.vest)[0]); 
            if k.bodice: d.put(m & (GY > at(0, -18.2)[1]), k.bodice, base=.54, amp=.36); (dot('gold:3', -1, -17, 2, 1) if not side and not back else 0)
            if k.tie and not side and not back: [dot(k.tie, x, y) for x, y in ((-1, -21), (0, -20), (-1, -19), (0, -18), (-1, -17))]
        def waist():
            if k.apron:
                y = min(-2.6, k.hem - 1.6) if k.skirt else -7.4
                if side: d.put(T([(1, -16.4), (4, -16.4), (k.flare * .74 + sw * .5 if k.skirt else 5, y), (-.4 + sw * .4, y)]), k.apron, base=.76, amp=.26)
                elif not back: d.put(T([(-3.2, -16.4), (3.2, -16.4), (5 + sw * .5, y - .6), (3.4 + sw * .5, y + .3), (-3.4 + sw * .5, y + .3), (-5 + sw * .5, y - .6)]), k.apron, base=.76, amp=.26)
                if k.bib and not back: d.put(T([(0, -21.6), (4.6 + k.chest * .7, -21.6), (4.4, -15.6), (0, -15.6)]) if side else T([(-3, -22), (3, -22), (3.4, -15.6), (-3.4, -15.6)]), k.apron, base=.76, amp=.24)
                if back: d.put(limb(M([(-4.6, -16), (4.6, -16)]), 1.7), k.apron, base=.76); [d.put(limb(M([(s * .6, -16), (s * 2.6, -17.4)]), 1.9), k.apron, base=.7) for s in (-1, 1)]; [d.put(limb(M([(s * .6, -15.6), (s * 2 + sw * .4, -11.6)]), 1.7), k.apron, base=.66) for s in (-1, 1)]
            elif k.belt: d.put(limb(M([(-4.2, -15.8), (3.8, -15.8)] if side else [(-4.8, -15.8), (4.8, -15.8)]), 1.9), k.belt, base=.5); (dot(k.buckle, 2 if side else -1, -16, 1 if side else 2, 1) if k.buckle and not back else 0)
            if k.strap: d.line(M([(-3, -23), (3.4, -16)] if side else [(-4.6 * F, -23.4), (4.4 * F, -15.6)]), ramp(k.strap)[1]); d.line(M([(-2, -23), (4.4, -16)] if side else [(-3.6 * F, -23.4), (5.4 * F, -15.6)]), ramp(k.strap)[2], clip=d.a)
            if k.bag:
                x, y = (-1.6, -11.6) if side else (5.6 * F, -13)
                if not (side and False): d.put(S([(x - 2.8, y - 2.6), (x + 2.8, y - 2.6), (x + 3, y + 1.6), (x, y + 2.4), (x - 3, y + 1.6)]), k.bag, base=.56, amp=.36); d.line(M([(x - 2, y - .4), (x + 2, y - .4)]), ramp(k.bag)[1]); dot('gold:3', x - .5, y)
        def neckwear():
            d.put(T([(-2.4, -26), (2.4, -26), (2.4, -23), (-2.4, -23)]), k.skin, base=.5, line=None) if not back or not (k.scarf or k.collar) else d.put(T([(-3, -26), (3, -26), (3, -22.6), (-3, -22.6)]), k.scarf or k.collar, base=.45, line=None)
            if k.collar:
                m = S([(-5, -23), (3, -24.6), (5, -22), (1, -20), (-5, -20.4)]) if side else S([(-7, -22.4), (-3, -25), (3, -25), (7, -22.4), (4.6, -20.4), (0, -21), (-4.6, -20.4)]); d.put(m, k.collar, base=.72, amp=.3)
            if k.scarf:
                if side: d.put(limb(M([(-2.4, -25), (2.6, -24)]), 2.9), k.scarf, base=.56)
                else: d.put(limb(M([(-3, -24.6), (0, -23.8), (3, -24.6)]), 2.8), k.scarf, base=.56)
                if not back: x = 2.4 if side else .4; d.put(limb(M([(x, -23.4), (x + .8 + lt * .5, -20.2)]), 2.2), k.scarf, base=.5)
        def arm(i, near=True):
            s = (-1, 1)[i]; a = p.arm[i] * F if not side else p.arm[i]; carry = (k.prop if (i == (0 if side else (1 if not back else 0))) else None); dim = 0 if near else -.2
            if side:
                if carry: a = .55 + .12 * p.arm[i]
                x0 = -1 if near else 1; sh = at(x0, -21.4); e = (sh[0] + a * 2.6 - .3, sh[1] + 4 * q); h = (sh[0] + a * 6.2 + .3, sh[1] + 8.2 * q - abs(a) * 1)
                if carry: h = (sh[0] + 5.4, sh[1] + 5.6 * q + t * 0 + p.arm[i] * .5)
            else:
                if carry: a = .3 * a
                sh = at(s * 5.4, -21.6); e = (sh[0] + s * 1.8, sh[1] + 3.8 * q); h = (sh[0] + s * (2.3 - .9 * max(0, a)), sh[1] + 8.4 * q + 1.3 * a); dim = -.08 if a < -.4 else 0
                if carry: h = (sh[0] + s * 1.6, sh[1] + 6.8 * q + a)
            sh, e, h = map(np.array, (sh, e, h)); sk = k.skin if not k.dark else k.glove; gl = k.glove[i] if isinstance(k.glove, tuple) else k.glove; hand = gl or sk; w = 3.8 * (1 + (wx - 1) * .5)
            if k.arms == 'long': d.put(limb([sh, e, h + (e - h) * .22], [w + .4, w - .1, w - .5]), sl, base=.6 + dim); d.put(limb([h, h + (h - e) * .12], 2.9), hand, base=.74 + dim)
            elif k.arms == 'bell': d.put(limb([h, h + (h - e) * .2], 2.6), hand, base=.74 + dim); d.put(limb([sh, e, h + (e - h) * .1], [w, w, w + 1.4]), sl, base=.58 + dim); (d.put(limb([h + (e - h) * .1 + (-1.8, .6), h + (e - h) * .1 + (1.8, .6)], 1.4), k.trim, base=.66 + dim, line=None) if k.trim else 0)
            else:
                d.put(limb([sh, e], [w, w - .6]), sk, base=.68 + dim); d.put(limb([e, h], [3.2, 2.9]), hand if gl else sk, base=.74 + dim); n = {'puff': .9, 'roll': 1.25, 'cap': .7}.get(k.arms)
                if n: d.put(limb([sh, sh + (e - sh) * min(1, n)], [w + .9, w + (.8 if k.arms == 'puff' else .3)]), sl, base=.66 + dim)
            if k.lamp and i == (0 if side or not back else 1): lamp(d, h, p, view, k)
            if carry:
                def last(h=h, hand=hand, dim=dim): hold((h[0] + (2.6 if side else 0), h[1])); d.put(limb([h, h + (0, .3)], 2.8), hand, base=.74 + dim)
                later.append(last) if view == 'down' else last()
        def pack():
            if not k.pack: return
            if side: d.put(S([(-4, -23), (-8.6, -22), (-9.4, -16), (-8.4, -12.6), (-3.8, -13)]), k.pack, base=.54); d.put(limb(M([(-8.6, -23.6), (-4, -24)]), 3), 'plum:1-4', base=.56)
            elif back: d.put(S([(-5.4, -23), (5.4, -23), (6, -17), (5.4, -12.4), (-5.4, -12.4), (-6, -17)]), k.pack, base=.56); d.put(limb(M([(-5.6, -23.6), (5.6, -23.6)]), 3.4), 'plum:1-4', base=.56); d.line(M([(-4.6, -18.6), (4.6, -18.6)]), ramp(k.pack)[1]); dot('gold:3', -1, -18, 2, 1)
            else: [d.put(S([(s * 5, -23), (s * 8.6, -22), (s * 8.8, -15), (s * 5, -14)]), k.pack, base=.44) for s in (-1, 1)]
        # ---- the head
        def hairback():
            st = k.style
            if st == 'waves':
                if side: d.put(HS([(-3, -41), (-8.4, -37), (-9, -31), (-11.4, -28), (-11.6, -25), (-13.6, -22), (-12.4, -19), (-12.8, -16), (-9.6, -14.6), (-8, -15.8), (-5.4, -14.8), (-3, -18), (-1, -24), (0, -34)]), hr, base=.44, amp=.44)
                else: d.put(HS([(0, -42), (-8, -38), (-9, -31), (-11.6, -28), (-11, -25), (-13, -22), (-11.4, -19), (-11.6, -16.6), (-8.6, -15), (-6, -18), (0, -22), (6, -18), (8.6, -15), (11.6, -16.6), (11.4, -19), (13, -22), (11, -25), (11.6, -28), (9, -31), (8, -38)]), hr, base=.36, amp=.4)
            elif st == 'long':
                if side: d.put(HS([(-3, -41), (-8.4, -37), (-8.8, -31), (-9.6, -24), (-10.4, -18), (-10.4, -13), (-6, -12.6), (-3, -16), (-1, -24), (0, -34)]), hr, base=.46, amp=.42)
                else: d.put(HS([(0, -42), (-8, -38), (-9, -31), (-9.8, -24), (-10.4, -18), (-10, -13.6), (-6, -14), (0, -20), (6, -14), (10, -13.6), (10.4, -18), (9.8, -24), (9, -31), (8, -38)]), hr, base=.4, amp=.4)
            elif st == 'old':
                if side: d.put(HS([(-3, -41), (-8, -37), (-8.4, -30), (-8.4, -25), (-7, -22.6), (-3, -23), (0, -30)], a=.6), hr, base=.44, amp=.4)
                else: d.put(HS([(0, -42), (-8, -38), (-8.6, -31), (-8.6, -26), (-7, -22.8), (0, -25), (7, -22.8), (8.6, -26), (8.6, -31), (8, -38)], a=.6), hr, base=.4, amp=.4)
            elif st == 'pony':
                if side: d.put(HS([(-6, -39), (-10, -40), (-12.6, -35), (-12.4, -29), (-13.4, -24), (-11.4, -18.6), (-9.4, -20), (-8.4, -27), (-7, -33)], a=2.2), hr, base=.5, amp=.44)
                elif not back: d.put(HS([(6, -39), (10, -38), (12, -33), (11.4, -28), (12.8, -23), (10.6, -18.6), (8.6, -21), (8, -29)], a=2), hr, base=.46, amp=.44)
            elif st == 'bun':
                if side: d.put(S([(-6, -40.6), (-9.6, -41.4), (-11, -38), (-9.6, -34.8), (-6, -35)]), hr, base=.56, amp=.42)
                elif not back: d.put(S([(3, -42), (6, -45.6), (9.4, -44), (9.6, -40), (6, -38)]), hr, base=.5, amp=.42)
            elif st == 'braid':
                if side: [d.put(limb(M(hang([(-6.6 - i * .5, -28.6 + i * 3.1), (-7 - i * .5, -27 + i * 3.1)], a=2.4)), 4 - .35 * i), hr, base=.52, amp=.4) for i in range(4)]
                elif not back: [d.put(limb(M(hang([(6.6 + i * .5, -27.6 + i * 3), (7 + i * .4, -26 + i * 3)], a=2)), 4 - .35 * i), hr, base=.48, amp=.4) for i in range(4)]
        def headfront():
            sk = k.skin; eb = p.blink
            if k.ears == 'elf': [d.put(T([(s * 6, -28.6), (s * 11.6, -34.6), (s * 10.6, -30), (s * 6.6, -27)]), sk, base=.74, amp=.22) for s in (-1, 1)]
            elif k.ears and k.style not in ('long', 'waves', 'old') and not k.dark: [d.put(S([(s * 6, -31.6), (s * 8.4, -31.4), (s * 8.2, -28.6), (s * 6, -28)]), sk, base=.7, amp=.2) for s in (-1, 1)]
            w = 6.6; d.put(S([(-w, -35), (-w + .1, -29.6), (-w + 1.6, -26.9), (-1.8, -25.4), (1.8, -25.4), (w - 1.6, -26.9), (w - .1, -29.6), (w, -35), (0, -38)]), sk, base=.86 if not k.dark else .3, amp=.16, line=2 if not k.dark else 0, dith=.1)
            x, y = at(0, -31); y = round(y)
            for e in (-3, 2):
                if eb: d.dots((k.eye, e - (e < 0), y + 1, 2, 1))
                else: d.dots((k.eye, e, y, 1, 2))
                if k.brow: d.dots((k.brow, e - (e < 0), y - 2, 2, 1))
            if k.cheek and not k.dark: [d.dots((k.cheek, e, y + 2, 1, 1)) for e in (-5, 4)]
            if k.nose: d.put(limb([(0, y + 1), (0, y + 4 + (k.nose > 1) * 2)], 1.9), sk, base=.7, line=None); d.dots(('skin:1' if not isinstance(k.nose, float) else 'stone:2', 0, y + 4, 1, 1))
        def headside():
            sk = k.skin; n = 1.4 if k.nose else 0; n = 4.6 if k.nose and k.nose > 1 else n
            d.put(S([(-4, -39), (4, -39), (6.9, -35), (7.2, -31.4), (8.3 + n * .6, -29.8 + n * .2), (6.9 + n, -28.2 + n * .3), (6.3, -27.6), (6.2, -26.2), (3.4, -24.8), (-1.6, -25.4), (-4.6, -28)]), sk, base=.86 if not k.dark else .3, amp=.16, line=2 if not k.dark else 0, dith=.1)
            x, y = at(4, -31); y = round(y); x = round(x)
            if p.blink: d.dots((k.eye, x - 1, y + 1, 2, 1))
            else: d.dots((k.eye, x, y, 1, 2))
            if k.brow: d.dots((k.brow, x - 1, y - 2, 3, 1))
            if k.cheek and not k.dark: d.dots((k.cheek, x - 2, y + 3, 2, 1))
        def ear():
            if k.ears and k.style not in ('long',) and not k.dark: d.put(S([(-2.4, -31.6), (.2, -31.6), (.2, -28.4), (-2, -28)]), k.skin, base=.74, amp=.2)
        def beard():
            if not k.beard: return
            c = k.beardc or hr; b = k.beard
            if side:
                P = dict(full=[(-2, -31), (1.4, -29), (7, -28.4), (7.4, -25), (5, -22), (1.4, -22.4), (-1.6, -26)], long=[(-2, -31), (1.4, -29), (7.2, -28.4), (7.8, -23), (6, -17.4), (2.6, -18.4), (-1.6, -25)], short=[(-2, -30), (1, -28.4), (6.8, -28), (6.8, -25), (3.6, -23.8), (-1.6, -25.4)], tache=[(3, -28.6), (7.6, -28.4), (8.6, -26.4), (5, -25.8), (2.4, -26.6)], goatee=[(4, -27.4), (7, -27.4), (6.6, -22), (4.4, -22.8)])[b]; d.put(S(P), c, base=.62, amp=.36)
            elif not back:
                P = dict(full=[(-7, -31), (-4, -28.4), (0, -28.6), (4, -28.4), (7, -31), (6, -25), (2.6, -21.8), (-2.6, -21.8), (-6, -25)], long=[(-7, -31), (-4, -28.4), (0, -28.6), (4, -28.4), (7, -31), (6.6, -23.6), (3, -17), (0, -15.8), (-3, -17), (-6.6, -23.6)], short=[(-6.6, -30), (-4, -28), (0, -28.4), (4, -28), (6.6, -30), (5, -25.6), (2, -23.8), (-2, -23.8), (-5, -25.6)], tache=[(0, -28.6), (4, -28.4), (6.6, -26.4), (3, -25.8), (0, -26.8), (-3, -25.8), (-6.6, -26.4), (-4, -28.4)], goatee=[(-3, -27.6), (3, -27.6), (2.2, -23), (0, -21.6), (-2.2, -23)])[b]; m = d.put(S(P), c, base=.62, amp=.36)
                if b in ('full', 'long'): d.line(M([(-2, -27), (0, -27.4), (2, -27)]), ramp(c)[1]); [d.line(M([(x, -24.6), (x * .7, -20.6)]), ramp(c)[1], clip=m) for x in (-3, 1.6)]
        def hairtop():
            st = k.style; lo, mid, li = hi(1), hi(2), hi(5)
            if st == 'bald':
                g = k.beardc or GREY
                if side: d.put(S([(-3, -35), (-7, -35), (-7.4, -30), (-4.6, -27), (-1.8, -29)]), g, base=.6)
                elif back: d.put(S([(-8.4, -33.6), (-4, -31), (0, -30.4), (4, -31), (8.4, -33.6), (7.6, -27.6), (3, -25.4), (-3, -25.4), (-7.6, -27.6)]), g, base=.56)
                else: [d.put(S([(s * 5.6, -35), (s * 8.4, -34), (s * 8.4, -29.6), (s * 6.4, -28)]), g, base=.6) for s in (-1, 1)]
                return
            if back:
                P = dict(short=[(-1, -43.6), (-5, -42.6), (-8.8, -39), (-9.6, -35), (-8.6, -30), (-7, -27.4), (-4.6, -28.6), (-2.6, -25.6), (0, -27.4), (3, -25.6), (4.8, -28.4), (7.2, -27.2), (8.8, -30.4), (9.8, -34.6), (8.4, -39.6), (4, -42.8)],
                    neat=[(0, -42.8), (-6, -41), (-8.6, -36), (-8.2, -30), (-6, -26.6), (0, -26), (6, -26.6), (8.2, -30), (8.6, -36), (6, -41)],
                    waves=[(0, -43), (-6.4, -40.8), (-9, -36), (-8.2, -30.6), (-8.4, -28), (-11.4, -25), (-10.4, -22), (-12.4, -19), (-9.6, -16.8), (-6.4, -18.4), (-5, -15.4), (-1.6, -14.4), (-.2, -16.6), (3.4, -14.8), (5.4, -17.8), (9, -16.6), (11.8, -19.4), (10, -22), (11.4, -25), (8.4, -28), (8.2, -30.6), (9, -36), (6.4, -40.8)],
                    long=[(0, -43), (-6.4, -40.8), (-9, -36), (-8.8, -29), (-9.6, -22), (-9.8, -14), (-6, -12.6), (-3, -13.6), (0, -12.2), (3, -13.6), (6, -12.6), (9.8, -14), (9.6, -22), (8.8, -29), (9, -36), (6.4, -40.8)],
                    old=[(0, -43), (-6.4, -40.8), (-9, -36), (-8.8, -28), (-8, -22.6), (-3, -22), (0, -23), (3, -22), (8, -22.6), (8.8, -28), (9, -36), (6.4, -40.8)])
                P['bun'] = P['pony'] = P['braid'] = P['neat']; m = d.put(HS(P[st], a=1.5 if long_ else .4), hr, base=.6, amp=.42)
                if st in ('waves', 'long'): [HL([(x * .55, -39.4), (x * .9, -33), (x * .95, -28), (x * 1.2 - .6 * (st == 'waves'), -23.6), (x * 1.05, -20), (x * 1.2, -16)], hi(c), 1.5) for x, c in ((-6.8, 2), (-4.4, 4), (-1.8, 2), (1.6, 3), (4, 2), (6.4, 1))]
                elif st == 'short': [d.line(M(q_), hi(c)) for q_, c in (([(0, -41), (-3.6, -37), (-4.4, -31)], 2), ([(1, -41), (.6, -36), (0, -30)], 4), ([(2, -40), (4.6, -36), (4.4, -30)], 2), ([(-1, -41), (-6, -38), (-7, -33)], 4))]
                else: [d.line(M([(x * .5, -40), (x, -34), (x * .9, -28.4)]), hi(c)) for x, c in ((-5, 4), (-2, 2), (1.6, 4), (4.6, 2))]
                if st == 'bun': d.put(S([(-4, -44), (0, -46.8), (4, -44), (3.6, -39.6), (0, -38.4), (-3.6, -39.6)]), hr, base=.6, amp=.44); d.line(M([(-2, -43.4), (1, -41.4), (2.4, -43)]), lo)
                if st == 'pony': d.put(HS([(-2.4, -39), (2.4, -39), (4, -33), (3.6, -26), (4.4, -21), (1, -16.6), (-2.6, -18), (-3.6, -25), (-3.8, -33)], a=2.2), hr, base=.62, amp=.44); HL([(0, -37), (.8, -30), (0, -22)], lo, 2.2); HL([(-1.6, -36), (-1.8, -29), (-1.4, -21)], hi(4), 2.2)
                if st == 'braid': [d.put(limb(M(hang([(0, -27.6 + i * 3), (.2, -26 + i * 3)], a=2)), 4.4 - .4 * i), hr, base=.56, amp=.4) for i in range(4)]
            elif side:
                if st in ('waves', 'long', 'old'): d.put(HS([(-3, -35), (.4, -33), (0, -28), (-1.4, -23), (-1, -19.4), (-3.4, -16.4), (-6, -19), (-6.4, -26)] if st == 'waves' else [(-4, -35), (.4, -33), (.2, -28), (-1, -22), (-1.4, -17), (-4.6, -15.4), (-6.6, -19), (-6.4, -26)] if st == 'long' else [(-4, -35), (0, -33), (-.4, -28), (-1.6, -25), (-5, -24), (-6.4, -27)], a=1), hr, base=.58, amp=.4)
                P = dict(short=[(-7.4, -30), (-8.8, -29), (-9.6, -34), (-8.4, -39), (-4, -42.6), (0, -44), (3.4, -42.4), (6.8, -41.4), (9.4, -37), (7.6, -34.4), (6, -36.4), (4, -33.4), (2.4, -35.6), (.4, -31.4), (-1.6, -33.2), (-2.4, -29), (-4, -26.6), (-5.6, -28.6)],
                    cap=[(-7.4, -33), (-9, -37), (-6.6, -41), (-2, -43), (3.4, -42.6), (7.2, -39.6), (8.3, -35.6), (7.4, -33.6), (5.4, -36.4), (2.4, -34.2), (-1.2, -33.4), (-4, -31.8)],
                    neat=[(-6, -27), (-8.4, -31), (-8.8, -37), (-6, -41.4), (-1, -43), (4, -42.4), (7.4, -39), (8, -35), (5.6, -36.4), (2.4, -34.6), (0, -33), (-1.6, -30), (-3, -26.4)])
                d.put(S(P.get(st, P['cap'] if long_ else P['neat'])), hr, base=.62, amp=.42)
                if st == 'short': [d.line(M(q_), hi(c)) for q_, c in (([(-1, -42), (-5, -39.4), (-7, -35)], 4), ([(0, -41), (-3.4, -37.6), (-4.6, -32)], 1), ([(1.6, -41), (4, -39), (5.4, -36.4)], 4), ([(.4, -40), (.8, -36.6)], 2))]
                else: d.line(M([(-5.8, -39), (-2, -40.6), (2.6, -39.6)]), li); d.line(M([(-7, -36.4), (-3, -38), (1.4, -37), (4.4, -37.6)]), mid)
                if st in ('waves', 'long'): HL([(-9, -31), (-11 + (st == 'long') * 2, -26), (-10.6 + (st == 'long') * 1.4, -21), (-10, -15)], hi(4)); HL([(-7, -31), (-8, -25), (-7.4, -20), (-7, -14.4)], lo)
                if st == 'pony': HL([(-9.4, -37), (-10.4, -31), (-10.8, -23)], hi(4), 2.2)
            else:
                if st in ('waves', 'long', 'old'):
                    for s in (-1, 1): d.put(HS([(s * 5.4, -36), (s * 8.4, -34), (s * 8.4, -28), (s * 9, -22), (s * 7.4, -17), (s * 5.4, -19), (s * 6.6, -24), (s * 6, -29)] if st == 'waves' else [(s * 5.2, -36), (s * 8.6, -34), (s * 8.8, -27), (s * 9, -20), (s * 7.8, -14.6), (s * 5.6, -16), (s * 6.6, -23), (s * 5.8, -29)] if st == 'long' else [(s * 5.4, -36), (s * 8.6, -34), (s * 8.6, -28), (s * 7.6, -24), (s * 5.8, -25), (s * 6.2, -30)], a=1.1), hr, base=.58 - .06 * (s > 0), amp=.4)
                P = dict(short=[(-8, -29.6), (-9.4, -31), (-10, -35), (-8.4, -39.6), (-5, -42.4), (-1.6, -42), (.6, -44.4), (3, -42.4), (6.6, -41.4), (9.4, -37), (9.6, -32), (8, -29.4), (7, -33), (5, -35.2), (3.6, -32.6), (1.6, -35.6), (-.6, -32.4), (-2.6, -35), (-5, -32), (-6.4, -33.4)],
                    neat=[(-7.6, -28), (-9, -33), (-8.4, -38), (-5, -41.8), (0, -43), (5, -41.8), (8.4, -38), (9, -33), (7.6, -28), (6.4, -32.6), (4, -35), (1, -33.4), (-2, -34.8), (-5, -33), (-6.4, -31.4)],
                    side=[(-8.4, -31.6), (-9, -36), (-6.4, -40.8), (-1, -43), (4, -42.4), (8, -38.8), (9, -34), (8, -31), (6.2, -33.6), (3.2, -36.8), (.4, -34), (-5, -32.4)],
                    part=[(-8.4, -31), (-9, -36), (-6.4, -40.8), (0, -43), (6.4, -40.8), (9, -36), (8.4, -31), (6.4, -33), (3.4, -35), (.4, -38), (-3.4, -34.6), (-6.4, -33)])
                fr = getattr(k, 'fringe', None) or (st if st in P else 'part' if st in ('long', 'waves', 'old') else 'neat'); d.put(S(P[fr]), hr, base=.62, amp=.42)
                if fr == 'short': [d.line(M(q_), hi(c)) for q_, c in (([(0, -41.6), (-4, -39), (-6.6, -35)], 4), ([(1, -41), (-1, -37.6), (-1, -34.4)], 1), ([(2.6, -41), (5.6, -38), (7.6, -33.6)], 4), ([(1.6, -40.6), (3.6, -37), (4, -34.4)], 1))]
                elif fr == 'part': d.line(M([(0, -42), (0, -40)]), lo); [d.line(M([(s * 1.4, -41), (s * 4.6, -38), (s * 7, -34)]), hi(4 if s < 0 else 2)) for s in (-1, 1)]
                else: d.line(M([(-5.8, -39), (-3, -40.4), (-.4, -40.6)]), li); d.line(M([(1.6, -41), (-1.6, -37.8), (-6.4, -35)]), mid); d.line(M([(2.4, -41), (5, -38), (6.8, -35)]), mid)
                if st in ('waves', 'long'): [HL([(s * 9.6, -28), (s * 10.4, -23), (s * 9.4, -17)], hi(3)) for s in (-1, 1)]
        def hat():
            h = k.hat
            if h: HATS[h](d, M, S, T, dot, k, p, view)
        # ---- in order
        if back: 
            legs(); skirt(); torso(); waist(); neckwear(); [arm(i) for i in (0, 1)]; cape(1); furhem(); clasp(); pack(); hairback()
            if k.style == 'bald' or k.dark: d.put(S([(0, -42.6), (-6.4, -40.6), (-8.4, -35), (-7, -28), (0, -25.6), (7, -28), (8.4, -35), (6.4, -40.6)]), k.skin, base=.7 if not k.dark else .3, amp=.24, line=2 if not k.dark else 0)
            if k.ears == 'elf': [d.put(T([(s * 6, -28.6), (s * 11.6, -34.6), (s * 10.6, -30), (s * 6.6, -27)]), k.skin, base=.5, amp=.22) for s in (-1, 1)]
            if not k.dark: hairtop()
            if k.cape and k.style not in ('waves', 'long'): pass
            hat()
        elif side:
            arm(1, False); legs(); hairback(); pack(); skirt(); torso(); waist(); cape(1); robe(); neckwear(); clasp(); headside(); beard(); 0
            if not k.dark: hairtop()
            if k.ears == 'elf': d.put(T([(-1.6, -28.2), (-4.4, -30.6), (-9.6, -35.2), (-4.4, -34.2), (.2, -31.8), (.4, -29.4)]), k.skin, base=.72, amp=.2)
            elif k.ears and k.style in ('short', 'neat', 'bun', 'braid', 'pony', 'bald') and not k.dark: d.put(S([(-2.6, -31.4), (0, -31.6), (.2, -28.8), (-2, -28.2)]), k.skin, base=.76, amp=.2, line=2)
            hat(); arm(0)
        else:
            cape(0); pack(); hairback(); legs(); skirt(); torso(); waist(); neckwear(); robe(); clasp(); [arm(i) for i in (0, 1)]; headfront(); beard(); (hairtop() if not k.dark else 0); hat(); [f() for f in later]
        if k.extra: k.extra(d, M, S, T, dot, k, p, view)
        return d
    draw.kit = k; return draw
HATS = {}
def hat(f): HATS[f.__name__] = f; return f
V3 = lambda view, front, side, back=None: side if view == 'side' else (back or front) if view == 'up' else front
@hat
def witch(d, M, S, T, dot, k, p, view):
    M0 = M; M = lambda q: up(M0(q), 1); S = lambda q: inside(M(smooth(q))); T = lambda q: inside(M(q)); dot0 = dot; dot = lambda c, x, y, w=1, h=1: dot0(c, x, y + 1, w, h)
    c = k.hatc; sd = view == 'side'; b = p.late * .5
    d.put(S(V3(view, [(-13.4, -35.4), (-6, -38.4), (0, -39), (6, -38.4), (13.4, -35.4), (8, -34), (0, -34.6), (-8, -34)], [(-12.6, -34.4), (-5, -38.2), (2, -38.6), (8, -37), (13.4, -34), (8, -33.4), (0, -34.4), (-7, -33)], [(-13.4, -35), (-6, -38.4), (6, -38.4), (13.4, -35), (7, -32), (0, -31.4), (-7, -32)])), c, base=.5, amp=.36)
    d.put(S([(-7, -37.4), (-5.4, -42), (-3, -47), (1.4 + b, -51.4), (5.6 + b, -52.6), (8.4 + b, -49.8), (5 + b, -49.6), (4.8, -46), (6.4, -41.4), (7.4, -37.4), (0, -36.4)] if not sd else [(-7.4, -37), (-6, -42), (-5, -47), (-6.6 - b, -51.4), (-10 - b, -52), (-6 - b, -53.6), (-.6, -51), (2.6, -46.6), (5.6, -41.4), (7.4, -37), (0, -36)]), c, base=.58, amp=.4)
    d.put(T([(-6.8, -40.2), (6.8, -40.2), (7.2, -37.8), (-7.2, -37.8)]), k.band or 'ink stone:0-1', base=.5); d.line(M([(-4, -42), (-2, -46), (1, -49)]), ramp(c)[-1])
    if view != 'up': # what's pinned to it: a crescent, or a star with one, as they are close up
        x = 3 if sd else 2; g, m = ('stone:5', 'stone:3') if k.pin == 'moon' else ('gold:4', 'gold:2')
        if k.pin == 'moon': [dot(g, x + a, y) for a, y in ((0, -42), (-1, -41), (-1, -40), (0, -39), (1, -39))]; dot(m, x + 1, -42); dot(m, x + 2, -40)
        else: dot(g, x, -42, 1, 5); dot(g, x - 2, -40, 5, 1); dot('gold:5', x, -40)
@hat
def straw(d, M, S, T, dot, k, p, view):
    c = k.hatc or STRAW
    d.put(S(V3(view, [(-12.4, -35.6), (-6, -38), (6, -38), (12.4, -35.6), (8, -33.6), (0, -34.4), (-8, -33.6)], None or [(-11.4, -35), (-5, -38), (5, -38), (12.4, -35), (7, -33.4), (0, -34), (-7, -33.4)], [(-12.4, -35.6), (-6, -38.4), (6, -38.4), (12.4, -35.6), (7, -32.4), (0, -31.6), (-7, -32.4)])), c, base=.6, amp=.34)
    d.put(S([(-7.4, -37), (-6.6, -41.6), (-3, -44.6), (3, -44.6), (6.6, -41.6), (7.4, -37), (0, -36)]), c, base=.64, amp=.4); d.put(T([(-7, -39.6), (7, -39.6), (7.4, -37.2), (-7.4, -37.2)]), k.band or 'leaf:1-4', base=.5)
    [d.line(M([(x, -42.8), (x + 1.6, -41)]), 'gold:2') for x in (-4, 0, 3)]
@hat
def peak(d, M, S, T, dot, k, p, view):
    c = k.hatc
    d.put(S([(-8.6, -38), (-9.6, -42), (-5, -44.6), (5, -44.6), (9.6, -42), (8.6, -38), (0, -37)]), c, base=.6, amp=.4); d.put(T([(-8, -39.4), (8, -39.4), (8, -36.8), (-8, -36.8)]), 'gold:1-3', base=.5)
    if view == 'down': d.put(S([(-6.6, -37.4), (0, -38), (6.6, -37.4), (4.6, -34.8), (0, -34.2), (-4.6, -34.8)]), 'ink stone:0-3', base=.4); dot('gold:4', -1, -42, 2, 2)
    if view == 'side': d.put(S([(4, -37.6), (8, -37.4), (11.4, -35), (8, -34.6), (4, -35.6)]), 'ink stone:0-3', base=.4)
@hat
def flat(d, M, S, T, dot, k, p, view):
    c = k.hatc; d.put(S(V3(view, [(-8.6, -36), (-9.6, -40), (-5, -44), (3, -44.4), (9, -41), (8.8, -36), (0, -37.4)], [(-8.4, -35.6), (-9, -40), (-4, -44), (3, -43.6), (8.6, -39.6), (10.6, -36.4), (4, -37)], [(-8.8, -35), (-9.6, -40), (-4, -44), (4, -44), (9.6, -40), (8.8, -35), (0, -34)])), c, base=.58, amp=.42)
    if view != 'up': d.put(S([(-5.6, -37.4), (0, -38), (5.6, -37.4), (4, -35.2), (-4, -35.2)]) if view == 'down' else S([(4.6, -37.6), (11, -36), (9, -34.8), (4.6, -35.6)]), c, base=.36)
    d.line(M([(-5, -42), (-2, -40), (-2, -38)]), ramp(c)[1]); d.line(M([(4, -42.4), (3, -39)]), ramp(c)[1]); dot(k.hatc.split(':')[0] + ':4', -1, -44, 2, 1)
@hat
def beret(d, M, S, T, dot, k, p, view):
    c = k.hatc; d.put(S([(-8, -36.4), (-10, -40), (-7, -44), (0, -45.4), (6, -44), (9.4, -40), (8.4, -36.8), (0, -38.6)]), c, base=.6, amp=.42); dot(c.split(':')[0] + ':3', 0, -46, 1, 2); d.line(M([(-6, -41), (0, -42.6), (6, -40.6)]), ramp(c)[2])
@hat
def feather(d, M, S, T, dot, k, p, view):
    c = k.hatc; sd = view == 'side'
    d.put(S([(-9.6, -34), (-8, -39), (-3, -44), (4, -44.4), (7.6, -40), (12, -36.6), (4, -36.4), (-3, -35)] if not sd else [(-8.8, -34.4), (-9, -40), (-4, -44), (3, -44), (7, -40), (12, -37), (6, -35.8), (-2, -36)]), c, base=.58, amp=.42); d.put(limb(M([(-8, -36.4), (0, -38), (8, -37.8)]), 1.8), 'moss:0-2', base=.4)
    x = -4 if not sd else -3; w = p.late; d.put(S([(x, -40), (x - 3, -45), (x - 8 - w * .6, -48.4), (x - 10 - w, -45.4), (x - 7 - w * .4, -42), (x - 3, -39)]), WHITE, base=.72, amp=.4); d.line(M([(x - 1, -40.6), (x - 5, -44), (x - 8, -46)]), 'stone:3')
@hat
def kettle(d, M, S, T, dot, k, p, view):
    c = k.hatc or METAL; d.put(S([(-7.6, -35), (-7.4, -40), (-4, -44), (0, -45), (4, -44), (7.4, -40), (7.6, -35), (0, -34)]), c, base=.56, amp=.44); d.put(S(V3(view, [(-11.4, -34), (-6, -37), (6, -37), (11.4, -34), (6, -33), (-6, -33)], [(-10, -34), (-5, -37), (6, -37), (11, -34), (6, -33), (-5, -33)], [(-11.4, -34), (-6, -36.6), (6, -36.6), (11.4, -34), (6, -31.6), (-6, -31.6)])), c, base=.66, amp=.4); d.put(limb(M([(0, -45), (0, -38)]), 1.8), c, base=.8); [dot('slate:2', x, -35) for x in (-6, -2, 2, 6)]
@hat
def crown(d, M, S, T, dot, k, p, view):
    c = getattr(k, 'crownc', 'gold:0-5').split(':')[0]; x, y = M([(-7, -45.4)])[0]; n = 'red:3' if view == 'down' else c + ':3'
    d.rows(x, y, ['k.....kk.....k', 'kk...kllk...kk', 'klk.kklgkk.kgk', 'klgkkgrrgkkggk', 'kllgggggggggdk', '.kkddddddddkk.'] , k=c + ':0', l=c + ':5', g=c + ':4' if c == 'sand' else c + ':3', d=c + ':2', r=n)
@hat
def band(d, M, S, T, dot, k, p, view):
    c = k.hatc or WHITE
    d.put(S([(-8.6, -35.4), (-8, -39), (-4, -41.6), (0, -42.2), (4, -41.6), (8, -39), (8.6, -35.4), (6.6, -37), (3.6, -39.2), (0, -39.8), (-3.6, -39.2), (-6.6, -37)] if view != 'side' else [(-3.6, -31), (-5, -37), (-3.4, -42.4), (-.4, -42.6), (-1.6, -37), (-1, -31.4)]), c, base=.76, amp=.3)
    if k.bow: x, y = V3(view, (-8, -34.6), (-3.4, -32), (7, -33)); d.put(S([(x, y), (x - 3.4, y - 2.4), (x - 3.2, y + 2)]), k.bow, base=.58); d.put(S([(x, y), (x + 3, y - 2.4), (x + 2.8, y + 2)]), k.bow, base=.5); d.put(limb(M([(x, y + .6), (x - .6 + p.late * .5, y + 4)]), 1.7), k.bow, base=.45)
@hat
def lace(d, M, S, T, dot, k, p, view):
    P = [(-8.4, -36.6), (-8.6, -40), (-6, -42.4), (-3.6, -42.4), (-2, -44.4), (0, -43.4), (2, -44.4), (3.6, -42.4), (6, -42.4), (8.6, -40), (8.4, -36.6), (4, -40), (0, -41), (-4, -40)] if view != 'side' else [(-3.4, -32), (-5.6, -38), (-3.8, -43), (-1, -44.6), (0, -42), (-2, -38), (-1.4, -32.6)]
    d.put(S(P), WHITE, base=.84, amp=.24)
@hat
def kerchief(d, M, S, T, dot, k, p, view):
    c = k.hatc; d.put(S(V3(view, [(-8.8, -33.6), (-9, -38), (-5, -42.4), (0, -43.4), (5, -42.4), (9, -38), (8.8, -33.6), (5, -37), (0, -38.6), (-5, -37)], [(-6, -29.4), (-9.2, -33), (-9, -38.6), (-5, -42.8), (0, -43.4), (5, -41.8), (7.6, -38), (3, -37.6), (-1, -34)], [(-8.8, -33), (-9, -38), (-5, -42.6), (5, -42.6), (9, -38), (8.8, -33), (3, -28.6), (0, -27.6), (-3, -28.6)])), c, base=.6, amp=.42)
    [dot('sand:5', x, y) for x, y in ((-5, -39), (-1, -41), (3, -40), (6, -37), (-7, -36))]
    x, y = V3(view, (8, -31.4), (-7, -28), (1, -27)); d.put(S([(x, y), (x + 3.4 * V3(view, 1, -1), y + 1), (x + 2.4 * V3(view, 1, -1), y + 5)]), c, base=.44)
@hat
def turban(d, M, S, T, dot, k, p, view):
    c = k.hatc or 'sand:0-5'; d.put(S([(-9, -35), (-10, -39.6), (-6.4, -44), (0, -45.6), (6.4, -44), (10, -39.6), (9, -35), (0, -36.6)]), c, base=.64, amp=.42)
    [d.line(M(q), ramp(c)[2]) for q in ([(-8.6, -38), (-3, -39.6), (4, -43.6)], [(-7.6, -41.6), (-2, -42.6), (1, -44.6)], [(-3, -37), (4, -39.6), (8.6, -41)], [(4, -37), (9, -38.6)])]
    if view != 'up': x = -1 if view == 'down' else 5; dot('gold:3', x - 0, -41, 3, 3); dot('moss:4', x + 1, -40)
    if view != 'down': d.put(limb(M([(-6, -33), (-7 - p.late * .5, -27)]), 3), c, base=.5)
@hat
def souwester(d, M, S, T, dot, k, p, view):
    c = k.hatc; d.put(S(V3(view, [(-12, -34), (-7, -38), (7, -38), (12, -34), (6, -33.6), (0, -34.6), (-6, -33.6)], [(-13, -30.6), (-7, -37.4), (5, -38), (10.4, -35.4), (4, -34.4), (-4, -33), (-9, -29.6)], [(-12, -33.6), (-7, -38), (7, -38), (12, -33.6), (8, -28.6), (0, -27), (-8, -28.6)])), c, base=.56, amp=.4); d.put(S([(-7.6, -37), (-7, -41.6), (-3.4, -44.6), (3.4, -44.6), (7, -41.6), (7.6, -37), (0, -35.8)]), c, base=.64, amp=.44); d.line(M([(0, -44), (0, -38)]), ramp(c)[2])
@hat
def flower(d, M, S, T, dot, k, p, view):
    x, y = V3(view, (6.6, -35.6), (-2.6, -35), (-7, -35.6)); [d.dots(('stone:6', *M([(x + a, y + b)])[0], 2, 2)) for a, b in ((-2, -1), (0, -2.6), (1.6, -.6), (0, 1))]; dot('gold:4', x, y, 1, 1); d.put(limb(M([(x - 1, y + 3), (x - 1.6 + p.late * .4, y + 6)]), 1.8), 'moss:1-4', base=.6)
@hat
def ivy(d, M, S, T, dot, k, p, view):
    for x, y in V3(view, ((-6, -39), (-2.6, -42), (3, -41.4), (6.6, -38.4), (8, -34), (7, -42)), ((-7, -38), (-4, -42), (0, -42.6), (-9, -40), (-8, -33)), ((-6, -40), (0, -42), (6, -39), (2, -45), (-3, -35), (4, -34))): dot('leaf:4', x, y, 2, 1); dot('leaf:3', x, y + 1, 1, 1); dot('leaf:5', x + 1, y - 1)
@hat
def ribbon(d, M, S, T, dot, k, p, view):
    c = k.hatc; x, y = V3(view, (5.6, -40.4), (-6.6, -39.6), (0, -39)); d.put(S([(x, y), (x - 3.6, y - 2.4), (x - 3.4, y + 1.6)]), c, base=.6); d.put(S([(x, y), (x + 3.4, y - 2.6), (x + 3.4, y + 1.4)]), c, base=.52)
@hat
def clips(d, M, S, T, dot, k, p, view):
    for x, y in V3(view, ((-7, -36), (6, -36)), ((1, -37),), ()): dot('gold:4', x, y - 1, 1, 3); dot('gold:4', x - 1, y, 3, 1); dot('gold:5', x, y)
# ---- what they carry. h is the hand
def staffy(top, c='wood:1-5', y0=-42, w=1.9):
    def f(d, h, p, view, k):
        x = h[0] + (.6 if view == 'side' else 0); yb = -abs(p.arm[0]) * (1.2 if p.walk else 0); d.put(limb([(x, y0 + p.hy), (x, yb)], w), c, base=.6, amp=.3); top(d, x, y0 + p.hy)
    return f
def spearhead(d, x, y): d.put(inside([(x - 2.8, y + 1), (x, y - 8), (x + 2.8, y + 1), (x, y + 3)]), METAL, base=.66, amp=.44)
def orb(d, x, y): d.put(limb([(x, y - 1), (x, y - .6)], 4.4), 'gold:0-5', base=.66, amp=.44); d.dots(('gold:3', x - 1, y - 4, 1, 1))
def bristles(d, x, y): d.put(inside([(x - 1.4, -9), (x + 1.4, -9), (x + 3.4, .2), (x - 3.4, .2)]), STRAW, base=.5); d.dots(('red:2', x - 2, -9, 3, 1)); [d.line([(x + a * .5, -7), (x + a, -1)], 'gold:1') for a in (-2, 0, 2)]
def rod(d, x, y): d.line([(x, y), (x + 5, y - 5), (x + 7, y - 4)], 'wood:3'); d.line([(x + 7, y - 4), (x + 7, y + 10)], 'stone:5')
def cup(c, foam=False):
    def f(d, h, p, view, k):
        x, y = h[0] + (1.6 if view == 'side' else 0), h[1]
        if foam: d.put(inside([(x - 2.4, y - 5), (x + 2.4, y - 5), (x + 2.2, y + .6), (x - 2.2, y + .6)]), c, base=.6); d.put(limb([(x - 1.4, y - 5.6), (x + 1.4, y - 5.6)], 2.6), WHITE, base=.86)
        else: d.put(smoothin([(x - 2.4, y - 6.6), (x + 2.4, y - 6.6), (x + 1.8, y - 3.4), (x - 1.8, y - 3.4)]), c, base=.62, amp=.44); d.put(limb([(x, y - 3.4), (x, y + .6)], 1.7), c, base=.5)
    return f
smoothin = lambda pts: inside(smooth(pts))
def hammer(d, h, p, view, k): x, y = h; d.put(limb([(x, y - 1), (x + (2 if view == 'side' else 0), y + 5)], 1.8), 'wood:1-5', base=.6); x += 2 if view == 'side' else 0; d.put(inside([(x - 3, y + 4), (x + 3, y + 4), (x + 3, y + 7.6), (x - 3, y + 7.6)]), METAL, base=.6, amp=.4)
def basket(c='wood:1-6', fill='gold:3', leafy=False):
    def f(d, h, p, view, k):
        x, y = h[0] + (1 if view == 'side' else 0), h[1] + p.late * .3; d.put(limb([(x - 3, y + 3), (x - 1.8, y + .4), (x + 1.8, y + .4), (x + 3, y + 3)], 1.3), c, base=.6); d.put(smoothin([(x - 2.6, y + 2), (x + 2.6, y + 2), (x + 2.6, y + 4), (x - 2.6, y + 4)]), 'gold:1-5' if not leafy else 'leaf:1-5', base=.7); d.put(inside([(x - 4, y + 3.4), (x + 4, y + 3.4), (x + 3, y + 7.4), (x - 3, y + 7.4)]), c, base=.54); d.line([(x - 3, y + 5.4), (x + 3, y + 5.4)], ramp(c)[1])
    return f
def bucket(d, h, p, view, k): x, y = h[0] + (1 if view == 'side' else 0), h[1] + p.late * .3; d.line([(x - 3, y + 2), (x - 2, y), (x + 2, y), (x + 3, y + 2)], 'stone:4'); d.put(inside([(x - 3.6, y + 1.6), (x + 3.6, y + 1.6), (x + 2.8, y + 7.6), (x - 2.8, y + 7.6)]), 'wood:1-5', base=.56); d.line([(x - 3, y + 3.4), (x + 3, y + 3.4)], 'stone:3'); d.line([(x - 2.6, y + 6), (x + 2.6, y + 6)], 'stone:3')
def book(d, h, p, view, k): x, y = h[0] + 1, h[1]; d.put(inside([(x - 3, y - 4.6), (x + 3, y - 4.6), (x + 3, y + 1), (x - 3, y + 1)]), 'red:0-4', base=.5); d.dots(('gold:4', x - 1, y - 2, 2, 2))
def flask(d, h, p, view, k): x, y = h; d.put(smoothin([(x - 1, y - 1), (x + 1, y - 1), (x + 3, y + 3), (x + 2, y + 5.6), (x - 2, y + 5.6), (x - 3, y + 3)]), 'moss:1-4 leaf:5-6', base=.66); d.dots(('leaf:5', x - 1, y + 3, 2, 1))
def tray(d, h, p, view, k): x, y = h[0] + 1, h[1] - 1; d.put(limb([(x - 4, y), (x + 4, y)], 2), 'wood:1-5', base=.6); cup('gold:1-5', True)(d, (x, y - .6), p, 'down', k)
def lute(d, h, p, view, k):
    x, y = h[0] - (3 if view != 'side' else -1), h[1] - 1; d.put(limb([(x, y), (x + 7, y - 6)], 1.8), 'wood:1-4', base=.5); d.put(smoothin([(x - 4, y + 3), (x - 3.4, y - 1.4), (x, y - 2.6), (x + 1.6, y + .4), (x - 1, y + 3.6)]), 'wood:1-6', base=.66, amp=.44); d.dots(('wood:0', x - 2, y, 1, 1))
def shears(d, h, p, view, k): x, y = h; d.line([(x, y), (x + 2, y + 4)], 'stone:5'); d.line([(x + 1, y), (x - 1, y + 4)], 'stone:4'); d.dots(('red:2', x - 1, y, 2, 1))
def saw(d, h, p, view, k): x, y = h; d.put(inside([(x - 1, y), (x + 1, y), (x + 5, y + 7), (x + 2, y + 7.6)]), METAL, base=.7)
def netp(d, h, p, view, k): x, y = h; d.put(smoothin([(x - 3, y), (x + 3, y), (x + 3.6, y + 6), (x, y + 8), (x - 3.6, y + 6)]), 'wood:1 sand:0-1', base=.4); [d.line([(x - 3, y + i), (x + 3, y + i + 2)], 'sand:1') for i in (1, 4)]; [d.line([(x + 3, y + i), (x - 3, y + i + 2)], 'sand:1') for i in (1, 4)]
def lamp(d, h, p, view, k, glow=True):
    x, y = round(h[0]) - 3 + round(p.late * .8), h[1] + .6
    d.rows(x, y, ['..kkk..', '.k...k.', '.kbbbk.', 'kbbbbbk', 'kYYwYYk', 'kYwwwYk', 'kYYwYYk', 'kbbbbbk', '.kkkkk.'], k='gold:0', b='gold:2', Y='ffd048', w='fff4b0')
def tophat(d, M, S, T, dot, k, p, view):
    c = 'wood:1-5'; d.put(S([(-11, -36.6), (-5, -38.6), (5, -38.6), (11, -36.6), (6, -35), (0, -35.4), (-6, -35)]), c, base=.6, amp=.36); d.put(T([(-6.4, -37.4), (-7, -48), (7, -48), (6.4, -37.4), (0, -36.6)]), c, base=.56, amp=.42); d.put(T([(-6.6, -40.6), (6.6, -40.6), (6.6, -38), (-6.6, -38)]), 'red:0-3', base=.55); d.line(M([(-5, -47), (5, -47)]), 'wood:5')
def veil(d, M, S, T, dot, k, p, view):
    w = p.late * .8
    if view == 'side': P = [(6.6, -38), (3.4, -43), (-3, -43.8), (-8.6, -39.6), (-10.4, -32), (-11.4 - w, -21), (-5 - w, -20.6), (-3, -27), (-1.4, -34)]
    elif view == 'up': P = [(0, -44), (-7, -42), (-10, -36), (-10.6 + w * .5, -26), (-11 + w, -19.4), (0 + w, -18), (11 + w, -19.4), (10.6 + w * .5, -26), (10, -36), (7, -42)]
    else: P = [(0, -44), (-7, -42), (-10, -36), (-10.6 + w * .5, -26), (-10.4 + w, -20), (-6.4 + w * .6, -20.4), (-7, -28), (-6.4, -35), (0, -39.4), (6.4, -35), (7, -28), (6.4 + w * .6, -20.4), (10.4 + w, -20), (10.6 + w * .5, -26), (10, -36), (7, -42)]
    m = d.put(S(P), 'ink blue:0-2', base=.44, amp=.44); d.put(m & (GY > M([(0, -21.6)])[0][1]), WHITE, base=.8, line=None)
HATS['tophat'] = tophat; HATS['veil'] = veil
def pale(d, M, S, T, dot, k, p, view): HATS['crown'](d, M, S, T, dot, k, p, view)
HER = dict(hair=BLOND, style='waves', fringe='side', ears='elf', top=BLOUSE, vneck=SK, bodice=BROWN, arms='puff', skirt=SKIRT, hem=-10, flare=8.8, folds=4, legs=SK, boots=BOOT, cuff='wood:1-5', scarf='neck', bag='wood:0-4', belt='wood:0-3')
HIM = dict(hair=BLOND, style='short', top=BLOUSE, vest=BROWN, arms='roll', legs='slate:0-4', cuff='wood:1-5', scarf='neck', belt='wood:0-3', bag='wood:0-4')
her, him = person(Kit(**HER)), person(Kit(**HIM))
GEAR = {'hat': dict(hat='tophat'), 'crown': dict(hat='crown', crownc='sand:0-5'), 'veil': dict(hat='veil'), 'cloak': dict(cape='neck', capehem=-5), 'bramble-cape': dict(cape='leaf:1-5', capehem=-6, clasp='leaf:5'), 'moth-cape': dict(cape='sand:1-5', capehem=-6, clasp='gold:3', spots=True),
    'gloves': dict(glove='wood:1-4'), 'odd-gloves': dict(glove=('blue:1-4', 'wood:1-4')), 'slippers': dict(foot='rose:1-4', boots=None, cuff=None), 'torch': dict(lamp=True)}
def brass(d, M, S, T, dot, k, p, view):
    if view == 'down': [dot('gold:3', x, y) for x in (-3, 2) for y in (-21, -18)]; [dot('gold:3', s, -22, 3, 1) for s in (-8, 5)]
    elif view == 'up': [dot('gold:3', s, -22, 3, 1) for s in (-8, 5)]
def wind(d, M, S, T, dot, k, p, view):
    w = p.late; b = (lambda q: q)
    if view == 'side': P, Q = [(-2, -24), (-8, -24.6 + w * .4), (-14, -22 + w * .8), (-15, -19.6 + w), (-9, -21.4), (-2, -21)], None
    else: s = 1 if view == 'down' else -1; P = [(s * 2, -24), (s * 8, -24.4 + w * .4), (s * 14, -21.6 + w * .8), (s * 15, -19 + w), (s * 9, -21), (s * 2, -21)]
    d.put(S(P), k.scarf, base=.6, amp=.36)
    q = -1 if view != 'down' else 1; c = 'stone:1'
    for x, y in (((-5, -36), (-1, -37), (4, -36)) if view == 'down' else ((-5, -40), (0, -41), (5, -39))) if view != 'side' else ((-5, -37.4), (-1, -38), (-8, -33)): dot(c, x, y - 1, 2, 1); dot(c, x + (2 if q > 0 else -1), y - 2, 1, 1); dot(c, x + (3 if q > 0 else -3), y - 2 + (w > 0), 2, 1)
def gust(d, M, S, T, dot, k, p, view):
    """The scarf and what hair he has, all going the way the wind goes."""
    wind(d, M, S, T, dot, k, p, view); w = p.late * .8; c = k.hair; f = {'down': 1, 'up': -1, 'side': -1}[view]; L = lambda q: S([(x * f, y) for x, y in q])
    if view == 'up': d.put(L([(-8.4, -31), (-9, -36), (-6, -41.6), (0, -43.4), (6, -41.4), (8.4, -36), (7.6, -28), (0, -26.4), (-6.4, -28)]), c, base=.6)
    for y, n, a in ((-41.4, 8, -2.4), (-37.6, 11, -.6), (-33.4, 9, 1.2)): d.put(L([(1, y - 1.8), (7, y - 2 + a * .3), (8 + n * .6, y - 1 + a), (8 + n + w, y + a * 1.3 - 1.6), (8 + n * .5, y + 1.6 + a), (6.4, y + 1.8), (2, y + 1)]), c, base=.62, amp=.42)
    if view != 'up': d.put(L([(-7, -37), (-6.4, -41.4), (-1, -43.8), (5, -42.8), (7.6, -39), (5, -39.6), (1, -40.6), (-3, -39.4)]), c, base=.64)
def tufts(d, M, S, T, dot, k, p, view):
    """Hair that nobody's told anything: points all round the top of it."""
    w = p.late * .4; c = k.hair
    for x, y, a, b in ((-8, -39, -4.6, -2.4), (-5, -42, -2.6, -4.4), (0, -43, .8, -4.6), (5, -42, 4, -3.4), (8, -38.6, 4.6, -1.2), (-9, -34, -3.4, 1.6), (9, -33.6, 3.4, 2)): d.put(T([(x - 3 * (abs(b) > abs(a)) , y - 2.4 * (abs(b) <= abs(a))), (x + a * .74 + w, y + b * .74), (x + 3 * (abs(b) > abs(a)), y + 2.4 * (abs(b) <= abs(a))), (x * .6, y * .92)]), c, base=.58, amp=.4)
    HATS['sweat'](d, M, S, T, dot, k, p, view) if k.sweat else 0
    if k.pencil and view != 'up': d.line(M([(5, -33), (11, -36)] if view == 'down' else [(-4, -33), (3, -34.6)]), 'gold:4'); dot('gold:5', 5 if view == 'down' else 3, -34 if view == 'down' else -35)
def sweat(d, M, S, T, dot, k, p, view): d.put(T([(-9.4, -38.4), (0, -39.8), (9.4, -38.4), (9.2, -35.8), (0, -37), (-9.2, -35.8)]), k.sweat, base=.6); d.put(T([(8, -37.6), (12.4, -35.6), (11, -33.6), (8.4, -35.4)]) if view == 'down' else T([(-8.6, -37.4), (-12.4, -34.6), (-10.4, -33), (-8, -35.4)]), k.sweat, base=.5)
HATS['sweat'] = sweat
def turnip(d, M, S, T, dot, k, p, view):
    if view == 'up': return
    x = 1 if view == 'down' else 5; b = p.late * .3
    for a in ((-3, -5), (0, -7), (3.4, -5.4)): d.put(S([(x + 3, -19), (x + 4 + a[0], -21 + a[1] * .6), (x + 5 + a[0] * 1.3, -20 + a[1]), (x + 5 + a[0], -19.6)]), 'leaf:1-5', base=.6)
    d.put(S([(x - 5.6, -15), (x - 3.4, -19.4), (x + 1, -20.4), (x + 5, -17.6), (x + 5, -13), (x + 1, -10), (x - 2, -9.4), (x - 5, -11.6)]), 'sand:1-5', base=.72, amp=.4); d.put(S([(x - 2, -19.6), (x + 1.6, -20.4), (x + 5, -17.8), (x + 3, -16.4), (x, -17.6)]), 'plum:2-5', base=.62, line=None)
    [d.put(limb([M([q])[0], M([(q[0] + .6, q[1])])[0]], 3), k.skin, base=.76) for q in ([(x - 5, -13.6), (x + 5, -14.6)] if view == 'down' else [(x - 3, -13)])]
def star(d, M, S, T, dot, k, p, view):
    if view == 'down': dot('gold:4', 0, -21, 1, 3); dot('gold:4', -1, -20, 3, 1)
    if view == 'side': dot('gold:4', 4, -21, 1, 2)
FOLK = {}
def add(id, **o): FOLK[id] = person(Kit(**o))
add('becalyn', hair='wood:1-5', style='waves', hat='clips', top='moss:0-4', vneck='sand:2-5', skirt='moss:0-4', hem=-1.4, flare=9.6, folds=4, panel='sand:1-5', trim='gold:1-4', arms='bell', belt='gold:1-4', buckle='gold:5', boots='gold:0-2', chest=.4, extra=star)
FOLK['hero-her'] = her; FOLK['hero-him'] = him
RED = 'red:0-4'; GREEN = 'leaf:0-5'
add('queen', hair=SILVER, style='waves', hat='crown', top=RED, vneck=SK, skirt=RED, hem=-1.2, flare=9.8, folds=5, trim='gold:1-4', arms='bell', belt='gold:1-4', boots='stone:0-3', prop=cup('gold:0-5'))
add('king', hair=GREY, style='old', hat='crown', beard='full', brow='stone:3', cheek=None, top='gold:0-4', arms='long', sleeve='blue:0-4', skirt='gold:0-4', hem=-5, flare=6.4, legs='blue:0-3', cape='blue:0-4', capehem=-2, fur='stone:3 skin:4 sand:5', collar='stone:3 skin:4 sand:5', prop=staffy(orb, 'gold:0-4', -28), wide=1.1)
add('guard', dark=True, skin='ink stone:0-1', eye='slate:6', hat='kettle', cheek=None, ears=False, top='blue:1-5', skirt='blue:1-5', hem=-6, flare=6.8, trim='sand:2-4', split='slate:0-2', legs='slate:0-3', glove='wood:0-3', boots='wood:0-3', belt='wood:0-2', buckle='gold:4', collar='blue:1-5', prop=staffy(spearhead, 'wood:1-5', -46))
add('baker', hair='wood:1-5', style='bun', hat='band', hatc='sand:2-5', bow='red:1-4', top='sand:0-5', arms='puff', tie='red:2', skirt='sand:0-5', hem=-8, flare=9, apron='sand:2-5', bib=False, legs='sand:2-5', boots=BOOT, frill='sand:4-5', prop=basket())
add('innkeeper', hair='red:1 skin:0-2 wood:5', style='pony', hat='ribbon', hatc=GREEN, top='sand:0-5', arms='puff', vest=GREEN, skirt=GREEN, hem=-9, flare=9, apron='sand:2-5', bib=False, legs=SK, cuff='sand:3-5', prop=tray)
add('lampsister', hair='stone:2-4 plum:5 stone:6', style='long', hat='flower', top=WHITE, skirt=WHITE, hem=-1.4, flare=9.4, folds=4, trim='moss:1-4', arms='bell', belt='moss:1-4', buckle=None, scarf='moss:1-4', boots='moss:1-4', cuff=None, legs=WHITE, eye='moss:0', prop=lamp)
add('smith', hair='red:0-1 skin:0-1', style='short', brow='red:0', cheek=None, top='sand:0-5', arms='roll', skin='skin:0-3', legs='stone:0-3', boots=BOOT, apron='wood:0-4', glove=None, wide=1.22, prop=hammer)
add('osk', hair='wood:1 skin:0-2 sand:3', style='old', hat='feather', hatc='moss:0-4', top='sand:0-5', vest='moss:0-4', scarf=RED, legs='wood:0-3', boots='wood:1-5', cuff='wood:2-5', bag='wood:0-4', prop=lute)
def plates(d, M, S, T, dot, k, p, view):
    pass
add('old-knight', hair='stone:1-6', style='neat', beard='short', brow='stone:3', cheek=None, top=METAL, skirt='blue:0-4', hem=-8, flare=6, split=METAL, legs=METAL, boots=METAL, glove=METAL, collar=METAL, cape='blue:0-4', capehem=-4, belt='wood:0-3', prop=staffy(spearhead, 'wood:0-4', -46), wide=1.08)
add('peddler', hair='plum:0-2 rose:0-0', style='short', cheek='skin:2', extra=tufts, top='sand:0-5', vest='wood:0-3', arms='roll', scarf='plum:0-4', legs='wood:0-3', boots='wood:0-4', pack='wood:0-5', strap='wood:0-4', belt='wood:0-3')
WD = dict(arms='bell', belt='gold:1-3', buckle=None, legs='plum:0-2', boots='wood:0-3', cuff=None)
add('hat-seller', hair='plum:1-5', style='waves', hat='witch', hatc='plum:0 rose:0-2', top='rose:0-2', vneck=SK, skirt='rose:0-2', hem=-10, flare=9, frill='rose:2-3', prop=staffy(bristles, 'wood:1-5', -30), **WD)
add('moth-seller', hair='stone:2-4 plum:5 stone:6', style='waves', hat='witch', hatc='ink stone:0-2', top='ink stone:0-2', vneck=SK, skirt='ink stone:0-2', hem=-1.2, flare=9.4, folds=4, pin='moon', **{**WD, 'belt': 'stone:2-5'})
add('witch', hair='red:0-2 skin:1', style='waves', hat='witch', hatc='leaf:0-4', band='leaf:0-2', top='leaf:0-4', vneck=SK, skirt='leaf:0-4', hem=-1.2, flare=9.4, folds=4, prop=flask, **{**WD, 'arms': 'puff', 'belt': 'gold:1-4'})
add('cook', hair='red:1-3 skin:1-2', style='waves', hat='witch', hatc='red:0-3', top='red:0-3', vneck=SK, skirt='red:0-3', hem=-9.4, flare=9.2, frill='red:2-3', prop=book, **{**WD, 'arms': 'bare'})
add('gardener', hair='wood:0-3', style='bun', hat='ivy', top=GREEN, skirt=GREEN, hem=-4.4, flare=8.6, apron='sand:0-4', legs=GREEN, boots='wood:0-3', prop=shears)
add('pip', hair='wood:0-4', style='braid', top='blue:1-5', arms='puff', skirt='blue:1-5', hem=-5, flare=8, apron='stone:3-6', legs='stone:4-6', boots='wood:0-3', leg=7, torso=.72, head=.84, wide=.88, prop=bucket)
def nose(d, M, S, T, dot, k, p, view): pass
add('old-lord', skin='stone:2-6', hair='stone:1-5', style='bald', beardc='stone:1-5', cheek=None, nose=2.0, ears=True, top='slate:0-4', legs='slate:0-3', boots='slate:0-2', scarf='moss:2-4 slate:6-6', cape='slate:0-5', capehem=-7, glove='stone:2-5', belt='wood:0-3', prop=cup('stone:0-3', True), extra=gust)
add('fisher', hair='stone:2-6', style='old', beard='long', brow='stone:4', cheek='skin:2', hat='souwester', hatc='gold:0-4', top='gold:0-4', skirt='gold:0-4', hem=-6.4, flare=7, legs='gold:0-3', boots='slate:0-3', belt=None, wide=1.12, prop=staffy(rod, 'wood:1-5', -36))
add('harbourmaster', hair='stone:2-6', style='neat', beard='tache', brow='stone:4', hat='peak', hatc='blue:0-3', top='blue:0-3', skirt='blue:0-3', hem=-7.4, flare=7.2, trim='gold:2-4', vneck='stone:4-6', legs='blue:0-2', boots='ink stone:0-2', wide=1.24, glove=None, extra=brass)
add('sweeper', hair='stone:2-6', style='neat', brow='stone:4', beard='tache', hat='flat', hatc='slate:0-4', top='wood:0-4', scarf=GREEN, legs='slate:0-3', boots='wood:0-3', prop=staffy(bristles, 'wood:1-5', -30))
add('net-mender', hair=SILVER, style='braid', hat='kerchief', hatc='red:0-4', top='moss:0-4', collar='wood:1-6', skirt='moss:0-4', hem=-2, flare=8.6, folds=3, apron='sand:0-4', bib=False, boots='wood:0-3', prop=netp, wide=1.06)
add('bait-seller', hair='slate:2-6', style='short', extra=tufts, sweat='skin:0-1 red:3', top='sand:0-5', vest='moss:0-3', arms='roll', scarf='gold:0-3', legs='wood:1-4', boots='wood:0-3', bag='wood:0-4', prop=bucket)
add('beekeeper', hair='gold:0-5', style='braid', hat='straw', top='sand:0-5', arms='roll', skirt='sand:0-4', hem=-5, flare=8, apron='gold:1-5', bib=True, legs='sand:1-4', boots='wood:0-4', prop=basket())
add('carpenter', hair='wood:2-3 gold:2-4 sand:3-3', style='short', extra=tufts, pencil=True, beardc='wood:2-3 gold:1-3', beard='full', brow='wood:1', cheek=None, top='blue:1-5', arms='roll', apron='wood:1-5', legs='slate:0-3', boots='wood:0-4', skin='skin:0-3', wide=1.14, prop=saw)
add('sand-merchant', skin='wood:1-4', hair='ink stone:0-2', style='neat', beard='goatee', brow='ink:0', cheek=None, hat='turban', scarf='sand:1-5', top='red:0-3', skirt='sand:0-5', hem=-1.6, flare=7.6, folds=3, belt='moss:0-4', arms='bell', trim=None, boots='wood:0-3', wide=1.12)
add('maid', hair='blue:0-2 slate:3-4', style='bun', fringe='neat', hat='lace', top='blue:0-3', arms='puff', sleeve='stone:3-6', skirt='blue:0-3', hem=-6, flare=8.6, apron='stone:3-6', legs='stone:3-6', boots='ink stone:0-2')
add('nobleman', hair=GREY, style='bald', beard='tache', beardc='stone:1-5', brow='stone:3', nose=1, top='plum:0-3', collar='stone:3-6', skirt='plum:0-3', hem=-7, flare=8, trim='gold:1-3', legs='plum:0-2', boots='ink stone:0-2', wide=1.4, prop=cup('red:1-5'))
add('farmer', hair='stone:3-6', style='old', beard='long', brow='stone:5', hat='straw', top=GREEN, legs=GREEN, boots='wood:0-4', wide=1.2, arms='roll', belt='wood:0-3', extra=turnip)
def owl(p, view):
    d = Doll(); t = p.hy; r = p.sway * .6; F = -1 if view == 'up' else 1; B = 'wood:0-5'; M = lambda q: [(x + r * (-y / 40), y + t) for x, y in q]; S = lambda q: inside(smooth(M(q)))
    for i in (0, 1):
        a, u, tip = p.leg[i]
        x, y = (a * .5, -u * .7) if view == 'side' else ((-1, 1)[i] * 3, round(a * F / 9 * 1.2) - round(u * .3))
        for q in (-1.6, 0, 1.6): d.put(limb([(x + q * .5, -3.4), (x + q + (1 if view == 'side' else 0), y - .5)], 1.7), 'gold:0-3', base=.6)
    if view == 'side':
        d.put(S([(-7, -4), (-10, 0), (-6, -1.4)]), B, base=.4); d.put(S([(-6.6, -20), (-7.4, -10), (-4, -2.4), (2, -1.8), (6.6, -6), (7.2, -13), (5.6, -20)]), B, base=.56); d.put(S([(3, -18), (7, -13), (6.4, -6), (2.4, -2.6), (1.6, -9)]), 'sand:1-5', base=.7, line=2)
        d.put(S([(-4.6, -18.6), (-7.6, -11), (-6.6, -4.4), (-1.6 - p.sway, -5), (1.6, -12), (0, -18)]), 'wood:0-4', base=.5); d.line(M([(-5, -10), (-1, -9)]), 'wood:4'); d.line(M([(-5, -7), (-2, -6.4)]), 'wood:4')
        d.put(S([(-6.4, -20), (-8, -26), (-6, -31.6), (-6.4, -35.6), (-2, -32.6), (3, -32.4), (7.6, -29), (8, -23), (5, -18)]), B, base=.6); d.put(S([(1.6, -29.6), (6.4, -29.6), (8, -25), (5.4, -21), (1.8, -22)]), 'sand:2-5', base=.74, line=2); d.put(inside(M([(6.4, -26), (10, -23.6), (7, -21.6)])), 'gold:0-4', base=.6)
        d.dots(('gold:3', 4, -27 + t, 3, 3), ('ink:0', 5, -27 + t, 1, 2) if not p.blink else ('wood:1', 4, -26 + t, 3, 1))
        return d
    d.put(S([(-8, -20), (-9.4, -11), (-6, -2.6), (0, -1.6), (6, -2.6), (9.4, -11), (8, -20)]), B, base=.56)
    if view == 'down': d.put(S([(-4.6, -18), (-5.6, -10), (-3, -3.4), (3, -3.4), (5.6, -10), (4.6, -18)]), 'sand:1-5', base=.7, line=2); [d.dots(('wood:4', x, y + t)) for x, y in ((-3, -15), (0, -15), (3, -15), (-2, -12), (1, -12), (-3, -9), (0, -9), (3, -9), (-1, -6), (2, -6))]
    else: [d.line(M([(x, -15), (x + .4, -5)]), 'wood:1') for x in (-4, 0, 4)]
    for s in (-1, 1): d.put(S([(s * 6.4, -19), (s * (10 + p.sway * s * .5), -12), (s * 9.4, -5), (s * 6, -7), (s * 5.4, -14)]), 'wood:0-4', base=.5 - .06 * (s > 0))
    d.put(S([(-8.6, -20), (-10, -26), (-8.6, -31), (-9.4, -36), (-4.6, -33), (0, -32), (4.6, -33), (9.4, -36), (8.6, -31), (10, -26), (8.6, -20), (0, -18)]), B, base=.6)
    if view == 'down':
        for s in (-1, 1): d.put(S([(s * .6, -29), (s * 4, -30.6), (s * 7.4, -28), (s * 7.4, -23.4), (s * 4, -21), (s * .8, -22.6)]), 'sand:2-5', base=.74, line=2); x = -6 if s < 0 else 3; (d.dots(('gold:3', x, -28 + t, 3, 4), ('ink:0', x + 1, -27 + t, 1, 2)) if not p.blink else d.dots(('wood:1', x, -25 + t, 3, 1)))
        d.put(inside(M([(-1.8, -25), (1.8, -25), (0, -20.6)])), 'gold:0-4', base=.62)
    else: [d.line(M([(s * 3, -30), (s * 4, -22)]), 'wood:1') for s in (-1, 1)]
    return d
def barrelman(p, view):
    d = Doll(); t = p.hy; r = p.sway; F = -1 if view == 'up' else 1; M = lambda q: [(x + r * (-y / 24), y + t) for x, y in q]
    if view == 'side': [sidelegs(d, p, i, 'wood:0-3', 'wood:0-3', 'wood:0-3', hip=(0, -6), w=(3, 3), dark=.12 * i) for i in (1, 0)]
    else: [frontlegs(d, p, i, (-1, 1)[i], 'wood:0-3', 'wood:0-3', 'wood:0-3', x=4, hip=-7, w=3.6, back=view == 'up', high=3) for i in sorted((0, 1), key=lambda i: p.leg[i][0] * F)]
    if view == 'side': d.put(limb([(1, -17 + t), (3 + p.arm[1] * 5, -11 + t)], 3), 'wood:0-4', base=.4)
    m = d.put(inside(smooth(M([(-8, -31), (0, -32), (8, -31), (10.6, -24), (11, -17), (10, -10), (7.6, -4.6), (0, -4), (-7.6, -4.6), (-10, -10), (-11, -17), (-10.6, -24)]))), 'wood:0-5', base=.56, amp=.4)
    for x in (-6.4, -2.4, 2, 6): d.line(M([(x * .86, -30), (x * 1.1, -18), (x * .84, -5.6)]), 'wood:1', clip=m)
    for y in (-27.6, -20.4, -8.4): c = np.zeros((H, W), bool); d.put(m & (GY > y + t - 1) & (GY < y + t + 1.2), 'stone:0-4', base=.5, amp=.4)
    d.put(limb(M([(-6.4, -31), (6.4, -31)]), 2.6), 'wood:0-3', base=.4)
    if view == 'down': [d.dots(('ink:0', x, -17 + t + p.blink, 1 + p.blink, 2 - p.blink), ('skin:1', x - 1 if x < 0 else x + 1, -14 + t)) for x in (-4, 3)]; d.line(M([(-2, -14), (-1, -13), (1, -13), (2, -14)]), 'ink:0')
    if view == 'side': d.dots(('ink:0', 7, -17 + t + p.blink, 1, 2 - p.blink)); d.line(M([(7, -13), (9, -14)]), 'ink:0')
    if view == 'side': d.put(limb([(-1, -17 + t), (0 + p.arm[0] * 5.6, -10.6 + t)], 3.2), 'wood:0-5', base=.62)
    else: [d.put(limb([(s * 10.4, -18 + t), (s * 12.6, -12.6 + t + p.arm[(s + 1) // 2] * F * 1.4)], 3.2), 'wood:0-5', base=.6) for s in (-1, 1)]
    return d
FOLK['owl'] = owl; FOLK['barrel-man'] = barrelman
def dressed(base, g):
    o = dict(base); e = dict(GEAR[g]); 
    if g == 'slippers': e['boots'] = base['legs']
    o.update(e); return person(Kit(**o))
FRAMES = [Pose(i) for i in range(8)] + [Pose(), Pose(b=1), Pose(blink=True), Pose(sit=True)]   # eight of walking, standing, a breath in, a blink, sat down
def rows(f): return [[f(p, v).done() for p in FRAMES] for v in ('down', 'up', 'side')]
def over(base, on):
    """Only what the clothes add."""
    o = on.copy(); same = (base[..., 3] > 0) & (on[..., :3] == base[..., :3]).all(2); o[same] = 0; return o
def pack():
    from lift import Pack, tidy
    N, G = Pack('n-people'), Pack('n-gear')
    for id, f in FOLK.items(): (G if id.startswith('hero') else N).add('map/' + id, [o for r in rows(f) for o in r], CX, FY, k='p')
    for who, base in (('her', HER), ('him', HIM)):
        bare = [o for r in rows(person(Kit(**base))) for o in r]
        for g in GEAR: G.add('gear/%s-%s' % (who, g), [over(a, b) for a, b in zip(bare, [o for r in rows(dressed(base, g)) for o in r])], CX, FY, k='p')
    N.write(); G.write(); [small(n) for n in ('n-people', 'n-gear')]
def small(name):
    """The same picture with its colours in a list: every dot stays exactly as it is."""
    from lift import OUT, os; from PIL import Image
    a = np.array(Image.open(OUT + name + '.png').convert('RGBA')); a[a[..., 3] == 0] = 0; u, i = np.unique(a.reshape(-1, 4), axis=0, return_inverse=True); assert len(u) <= 256 and set(u[:, 3]) <= {0, 255}
    im = Image.fromarray(i.reshape(a.shape[:2]).astype(np.uint8), 'P'); im.putpalette(u[:, :3].astype(np.uint8).tobytes()); im.save(OUT + name + '.png', transparency=0, optimize=True); assert (np.array(Image.open(OUT + name + '.png').convert('RGBA'))[a[..., 3] > 0] == a[a[..., 3] > 0]).all(); print(name, len(u), 'colours', os.path.getsize(OUT + name + '.png') // 1024, 'KB')
if __name__ == '__main__': pack()

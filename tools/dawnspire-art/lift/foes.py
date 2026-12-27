"""Everybody you fight. foes.py: writes n-foes. foes.py name name: a strip of each to look at, /tmp/foes_look.png and .gif."""
import sys
from foelift import *
from clay import *
from wild import *
from wild import sailor as wrecked
from beast import toad, acorn, idol, stag_parts, stag_body, stag_face, goose
from sculpt import text, ember, noise, solo
from eyes import eyed
import foelift as _f
def fetch(k, which=B, **q): return eyed(k, _f.fetch(k, which, **q), which is S)
tau = 2 * np.pi; sin = lambda v: np.sin(v * tau); cos = lambda v: np.cos(v * tau)
hue = lambda o: np.degrees(np.arctan2(lab(o[..., :3])[..., 2], lab(o[..., :3])[..., 1])) % 360
def chroma(o): L = lab(o[..., :3]); return np.hypot(L[..., 1], L[..., 2])
def light(o): return lab(o[..., :3])[..., 0]
def puff(o, x, y, r, col, v=1., hard=False):
    """A round of smoke, in dots."""
    H, W = o.shape[:2]; Y, X = np.mgrid[0:H, 0:W]; d = 1 - np.hypot(X - x, (Y - y) * 1.1) / (r + .5); b = (np.tile(BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W] + .5) / 16; q = o.copy(); m = d * 1.7 * v > b
    q[m] = hexc(col); return q
def smoke(o, x, y, ph, cols=('8a8494', '6a6478'), n=3, up=22, r=5, side=7):
    q = o.copy()
    for i in range(n):
        u = (ph + i / n) % 1; q = puff(q, x + side * u + 2 * sin(u * 1.3 + i / n), y - up * u, 2 + r * u, cols[i % len(cols)], .95 * (1 - u) + .1)
    return over(q, o)
def sparks(o, x, y, ph, cols, n=8, far=16, up=18, seed=1, spread=1.):
    r = np.random.default_rng(seed); pts = []; cs = []
    for i in range(n):
        u = (ph + r.random()) % 1; a = (r.random() - .5) * spread; pts.append((x + a * far * (.4 + u), y - up * u * (.5 + r.random() * .6))); cs.append(cols[min(len(cols) - 1, int(u * len(cols)))])
    return specks(o, pts, cs)
def burst(o, x, y, r, cols=('fffbe0', 'ffe27a', 'ff9a3c', 'd8442c'), seed=2, squash=.8):
    """A flash with points on it."""
    H, W = o.shape[:2]; Y, X = np.mgrid[0:H, 0:W]; a = np.arctan2((Y - y) / squash, X - x); d = np.hypot(X - x, (Y - y) / squash); k = np.random.default_rng(seed).random(3) * tau; e = r * (.72 + .28 * np.sin(a * 7 + k[0]) + .1 * np.sin(a * 13 + k[1])); q = o.copy(); b = (np.tile(BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W] / 16 - .5) * .22
    for i, c in enumerate(cols[::-1]): f = 1 - i / len(cols) * .95; q[d + b * r < e * f] = hexc(c)
    return q
def flicker(o, m, ph, amp=2, per=11, a=None, b=None):
    """Fire: blown about, more the further up it goes."""
    ys = np.where(m.any(1))[0]; return wave(o, m, amp, per, -ph, ys[-1] if a is None else a, ys[0] if b is None else b)
hot = lambda o: (o[..., 0] > 150) & (o[..., 0].astype(int) - o[..., 2] > 50) & (o[..., 3] > 0)
WHO = {}; MAPS = {}
def who(f): WHO[f.__name__.replace('_', '-')] = f; return f

# ---- the desert
@who
def vulture():
    o = fetch('vulture', unbg=True)
    def parts(s, o, ph):
        o = wave(o, s.poly((44, 40), (69, 46), (69, 52), (50, 52)), 1, 20, ph, s.L + 46, s.L + 66, up=True)
        return shift(o, s.poly((-2, -2), (22, -2), (25, 6), (20, 14), (24, 25), (12, 26), (11, 16), (-2, 18)), R(-sin(ph) * .8), R(.5 - .5 * cos(ph + .2)))
    def fly(s):
        """In the air: the raven's open wing in this one's colours."""
        c = fetch('storm-crow', unbg=True); w = part(c, poly(c.shape, (38, 40), (50, 28), (62, 18), (78, 22), (78, 50), (58, 58), (46, 60), (40, 52)) & (chroma(c) < 9) & (light(c) < 48) & (np.arange(c.shape[0])[:, None] > 24)); w = trim(tidy(w)); L = light(w); r = np.clip((L - 8) / 26, 0, .999); ramp = ['1c1018', '2e1c22', '4a2e28', '6e4a34', '9a6a3e', 'c08a50']; m = w[..., 3] > 0
        for i, h in enumerate(ramp): w[m & (np.clip((r * 6).astype(int), 0, 5) == i)] = hexc(h)
        H, W = s.o.shape[:2]; W_ = np.zeros_like(s.o); x, y = s.at(30, 20); h, wd = w.shape[:2]; W_[y - h + 4:y + 4, x:x + wd] = w
        b = s.o; b = bend(b, s.poly((20, 48), (50, 48), (50, 59), (20, 59)), 6, -7, 0, (0, 0), 6); b = turn(b, -12, *s.at(34, 28)); out = []
        for a, dy in ((-14, 3), (12, 0), (58, -4), (24, -1)): far = lit(slide(turn(W_, a - 20, x, y), -7, -1), W_[..., 3] >= 0, .55); out.append(slide(over(over(far, b), turn(W_, a, x, y)), 0, dy - 4))
        return out
    def strike(s):
        n = s.poly((-2, -2), (18, -2), (20, 4), (17, 12), (10, 15), (-2, 18)); k = s.k; b = s.o; g = lambda dx, dy, d: bend(b, n, dx, dy, d, s.at(14, 8), 18)
        return [slide(lean(g(5, -2, 6), 2), 1), slide(lean(g(-9, 8, -14), -k), -6), slide(lean(g(-8, 9, -16), -k * .8), -5), lean(g(-2, 1, 0), -k * .3)]
    def spread(s): f = fly(s); return [f[0], f[2], f[1]]
    p = Pup(o, [(12, 6, 4, 4)], (28, 44), parts=parts, strike=strike, trick=spread); return p, dict(ax=34, up=fly)
@who
def dune_ogre():
    o = redrawn(fetch('dune-ogre', unbg=True), 1.2, fur=(.05, 1.8, 1.2, 0)); I = dict(d='5a2c18', k='2b1a18', l='eec076', m='d49a48', n='b06a30', w='f6ecd0')
    o = text(text(o, 8, 30, ['d dddddddd', 'ddddkkkkkk', ' mmdkkwkkd', '  mmdddddm'], I), 22, 23, [' nnnn ', 'nlllmn', 'nlnnmn', 'nlndmn', ' nlndn', ' nllnn', '  nnn '], I)
    def parts(s, o, ph): return wave(o, s.poly((16, -2), (54, -2), (54, 28), (36, 22), (24, 14), (16, 9)) & (o[..., 1] >= o[..., 0]) , 1.4, 17, ph, s.T + 30, s.T)
    def trick(s): o = s.o; return [s.low(o, 4), slide(s.low(o, -3), 0, -5), s.low(o, 6)]
    p = Pup(o, [(11, 26, 5, 3)], (42, 66), parts=parts, trick=trick, breath=2, u=1.2); return p, dict(ax=31)
@who
def teapot_crab():
    o = fetch('teapot-crab'); m = box(o.shape, 51, 15, 8, 17) & (np.abs(o[..., :3].astype(int) - 69).max(-1) < 8); o[m] = 0
    claws = lambda s: s.poly((-1, 34), (12, 33), (30, 42), (24, 54), (-1, 54))
    def parts(s, o, ph):
        o = shift(o, claws(s) & s.box(-1, 34, 13, 14), 0, -R(max(0, sin(ph)) * 1.4)); return smoke(o, *s.at(0, 9), ph, ('e8e4ee', 'b8b4c8'), 3, 16, 4, -5)
    def strike(s): o = s.o; c = s.poly((-1, 34), (10, 34), (16, 42), (22, 50), (20, 54), (-1, 54)); g = lambda dx, dy, d: bend(o, c, dx, dy, d, s.at(12, 44), 16); return [slide(g(4, -4, 10), 2), slide(turn(g(-9, -5, 8), -9, *s.at(28, 52)), -7), slide(turn(g(-7, 0, -6), -7, *s.at(28, 52)), -6), slide(g(-2, 0, 0), -2)]
    def trick(s):
        lid = s.poly((20, -1), (44, -1), (44, 8), (45, 12), (19, 12)); f = lambda n, ph: smoke(smoke(shift(s.o, lid, 0, -n, fill=False), *s.at(32, 8), ph, ('f4f0fa', 'c0bcd0'), 5, 24, 7, 4), *s.at(0, 9), ph, ('f4f0fa', 'b8b4c8'), 4, 20, 5, -12)
        return [f(2, .1), f(5, .4), f(3, .7)]
    p = Pup(o, [(16, 29, 4, 4)], (18, 33), parts=parts, strike=strike, trick=trick); return p, dict(ax=31)
@who
def sand_golem():
    o = redrawn(fetch('sand-golem'), 1.38, fur=(.12, 1.8, 1.4, 0))
    def eye(s, o, f): m = s.box(5, 14, 9, 9) & (o[..., 0] > 215) & (o[..., 2] < 100); return mixed(o, m, 'fff8b0' if f > 0 else '6a4a14', abs(f))
    def parts(s, o, ph): o = eye(s, o, .5 - .5 * cos(ph)); return sparks(o, *s.at(28, 66), ph, ('f0c474', 'd89a44', '8a5424'), 6, 40, -8, 4)
    def strike(s):
        o = s.o; k = s.k
        fist = s.poly((26, 48), (34, 44), (48, 46), (48, 60), (38, 63), (26, 60)); g = lambda dx, dy, d: bend(o, fist, dx, dy, d, s.at(44, 34), 26); return [lean(g(4, -4, -8), 3), slide(turn(o, -13, *s.at(20, 70)), -10, -1), slide(turn(o, -10, *s.at(20, 70)), -9), lean(o, -k * .4)]
    p = Pup(o, [(5, 15, 7, 6, 'b07a3c')], (30, 56), parts=parts, strike=strike, breath=1, u=1.38)
    def nap(s): d = eye(s, s.o, -1.); d = shut(d, *s.eyes); return [s.low(lean(d, -4), 5), s.low(lean(d, -4), 6)]
    p.sleep = lambda: nap(p); return p, dict(ax=39)
@who
def jelly():
    o = fetch('jelly', fill=True); o = text(o, 6, 19, ['kk ', 'wk ', 'kkd', 'kkd', ' d '], dict(k='17301f', w='fff4b0', d='2c6c44')); o = text(o, 15, 19, [' kk ', 'kwkk', 'kkkk', 'dkkd', ' dd '], dict(k='17301f', w='fff4b0', d='2c6c44')); eyes = [(6, 19, 3, 4, '62c070'), (15, 19, 4, 4, '62c070')]
    def sq(s, o, n): o = drop(o, n, s.T + 8, s.T + 30) if n >= 0 else grow(o, -n, s.T + 8, s.T + 30); return wide(o, R(n * 1.3), s.L + 6, s.L + 46) if n else o
    p = Pup(o, eyes, (10, 30), line='1c5c4c')
    def idle(n=8): return [sq(p, p.base(0, i == 6), R(2 * sin(i / 8))) for i in range(8)]
    p.idle = idle; p.wind = lambda: [sq(p, p.o, 5), sq(p, p.o, 9)]
    p.attack = lambda: [slide(lean(sq(p, p.o, -6), -6), -4, -8), slide(lean(sq(p, p.o, -3), -10), -8, -4), slide(sq(p, p.o, 9), -6), sq(p, p.o, 3)]
    p.hurt = lambda: [sq(p, lean(p.base(0, True), 7), 4), sq(p, lean(p.base(0, True), 3), -3)]
    p.tricks = lambda: [sq(p, p.o, 6), slide(sq(p, p.o, -7), 0, -10), sq(p, p.o, 5)]
    p.sleep = lambda: [sq(p, p.base(0, True), n) for n in (4, 5, 6, 5)]
    p.fall = lambda: [sq(p, p.base(0, True), n) for n in (6, 13, 19, 21)]
    def split(s):
        one = pad(fetch('jelly', S, fill=True), 0, 0, 0); g = np.zeros_like(s.o); w, h = one.shape[1], one.shape[0]
        def put(dx, n):
            q = g.copy(); m = drop(one, n, 8, h - 8); x = s.L + s.w // 2 - w // 2 + dx; y = s.T + s.h - h; q[y:y + h, x:x + w] = m; return q
        return [sq(s, s.o, 8), over(put(-10, 3), put(10, 3)), over(put(-20, 0), put(20, 0))]
    return p, dict(split=split)
@who
def cave_wolf():
    # the owner's wolf stands no higher than a hen, so he's drawn over at a wolf's size, face by hand
    o = redrawn(fillin(fetch('cave-wolf', unbg=True), (0, 0, 65, 22)), 1.62, fur=(.3, 4., 1.2, 28)); I = dict(k='17131c', d='2e2a36', m='4b4a58', l='84868f', w='f6ecd0', b='b8cfde')
    o = text(o, 13, 17, ['llllm   ', 'kkkllm  ', ' kkkkkk ', ' dkbwkkk', '  kbbkk ', '   kkk  '], I); o = text(o, 1, 26, ['kkkk ', 'kldkk', 'kkkkk', ' kkk '], I); o = text(o, 3, 32, ['  dkkkkkkkkkk', '  kwkkwkkwkd ', ' kkwkkkkkkd  ', ' dkkddddkk   ', '  dkkkkk     '], I)
    p, m = hound(o, [(15, 19, 6, 4)], (79, 13), (32, 23), 19, howl=15); hd = lambda s: s.poly((-2, -2), (34, -2), (36, 26), (28, 44), (-2, 48))
    def nap(s): b = s.base(0, True); g = lambda n, d: slide(bend(drop(b, n, s.T + 38, s.T + 56), slide(hd(s), 0, n) if 0 else hd(s), -2, 7 + d, 4, s.at(32, 26), 16), 0, 0); return [g(14, 0), g(14, 0), g(15, 0), g(15, 0)]
    p.sleep = lambda: nap(p); return p, m
def hound(o, eyes, tail, neck, back, howl=26, head=None, glow=None):
    H, W = o.shape[:2]
    def parts(s, o, ph):
        t = s.box(tail[0], 0, W, H - 4) & s.poly((tail[0], tail[1]), (W + 2, tail[1]), (W + 2, H - 2), (tail[0] + 9, H - 6)); o = wave(o, t, 1.6, 26, ph, s.L + tail[0], s.L + W, up=True)
        if glow: o = mixed(o, s.box(*glow[:4]) & (o[..., 0] > 90) & (o[..., 1] < 60), glow[4], .5 - .5 * cos(ph))
        return o
    hd = lambda s: s.poly(*(head or [(-2, -2), (neck[0] - 2, -2), (neck[0] + 1, neck[1]), (neck[0] - 3, neck[1] + 8), (-2, neck[1] + 12)]))
    def strike(s): b = s.o; k = s.k + 2; return [slide(lean(b, -k * .4), -2, -3), slide(turn(b, 13, *s.at(W * .7, H * .8)), -8, -5), slide(turn(bend(b, hd(s), -3, 2, -6, s.at(*neck), 12), -5, *s.at(W * .3, H * .9)), -8, -1), lean(b, -k * .3)]
    def trick(s): b = s.low(s.o, 1); g = lambda d, y: bend(b, hd(s), 2, y, d, s.at(*neck), 12); return [g(howl * .5, 0), g(howl, -1), g(howl * 1.15, -2)]
    def wind(s): b = s.o; q = R(H / 28); return [slide(turn(s.low(b, 1), -4, *s.at(W * .8, H)), 0, -q), slide(turn(s.low(b, 3), -7, *s.at(W * .8, H)), 3, -2 * q)]
    def nap(s): return [s.low(s.base(0, True), n) for n in (R(H * .25), R(H * .25), R(H * .28), R(H * .28))]
    p = Pup(o, eyes, (back, R(H * .62)), parts=parts, strike=strike, trick=trick, wind=wind); p.sleep = lambda: nap(p); return p, dict(ax=R(W * .5))
@who
def boiler_golem():
    o = fetch('boiler-golem'); o = patch('boiler-golem', B, o, poly(o.shape, (15, 85), (31, 85), (33, 96), (11, 97)), poly(o.shape, (45, 85), (65, 85), (65, 96), (44, 97)))
    k = (o[..., :3].max(-1) < 3) & (o[..., 3] > 0); src = o[..., 3] > 0; src &= ~k; i = nd.distance_transform_edt(~src, return_distances=False, return_indices=True); o[k] = o[i[0][k], i[1][k]]; r = np.random.default_rng(5); n = k & (r.random(k.shape) < .3); o[n, :3] = (o[n, :3] * .7).astype(np.uint8)
    fire = lambda s, o: s.box(14, 48, 19, 19) & hot(o); slot = lambda s, o: s.box(8, 24, 9, 8) & hot(o)
    def parts(s, o, ph, f=1.):
        m = fire(s, o); o = wave(o, m, 1.6, 8, ph * 2, s.T + 66, s.T + 50); g = .5 + .5 * sin(ph * 2)
        if f < 1: o = lit(lit(o, s.box(14, 48, 19, 19) & hot(o), f), slot(s, o), f)
        else: o = mixed(o, m, 'fff0a0', .22 * g); o = sparks(o, *s.at(23, 62), ph * 2 % 1, ('fff0a0', 'ffa040', 'e05020'), 6, 12, 14, 3)
        return smoke(o, *s.at(51, 2), ph, ('5a5664', '3e3a4a', '6e6a78') if f == 1 else ('4a4656',), 4 if f == 1 else 1, 24, 7, 8)
    arm = lambda s: s.poly((50, 56), (60, 50), (78, 52), (79, 66), (72, 80), (50, 78), (44, 68))
    def strike(s): b = s.base(.3); a = s.poly((54, 58), (70, 56), (74, 74), (60, 80), (50, 74)); g = lambda dx, dy, d: bend(b, a, dx, dy, d, s.at(60, 40), 30); return [lean(g(3, -3, -6), 5), slide(turn(g(-9, -6, 9), -9, *s.at(26, 99)), -7), slide(turn(g(-9, -1, 6), -8, *s.at(26, 99)), -6), lean(g(-5, 0, 4), -4)]
    def trick(s):
        def f(n, ph, r): b = parts(s, mixed(s.low(s.o, n), fire(s, s.o), 'fff4c0', .5), ph); b = smoke(b, *s.at(51, 2), ph, ('f0a050', '5a5664', 'e06030'), 6, 28, 9, 10); return sparks(b, *s.at(14, 62), ph, ('fff8d0', 'ffc050', 'ff7030', 'b83020'), 26, 44, 18, 9) if r else b
        return [f(3, .1, 0), f(-2, .4, 1), f(1, .7, 1)]
    p = Pup(o, [], (36, 78), parts=parts, strike=strike, trick=trick, breath=1); p.sleep = lambda: [p.low(parts(p, lean(p.o, -4), i / 4, .42), 4 + (i in (1, 2))) for i in range(4)]; return p, dict(ax=40)

# ---- the halls and the sky
@who
def halberdier():
    o = fetch('halberdier'); helm = lambda s: s.poly((-2, 20), (30, 20), (38, 24), (41, 40), (41, 46), (34, 48), (33, 60), (31, 66), (20, 72), (-2, 72))
    def parts(s, o, ph):
        o = wave(o, s.poly((20, 21), (35, 21), (41, 43), (38, 44), (20, 34)) & (o[..., 2] > o[..., 0].astype(int) + 12), 1.5, 14, ph, s.L + 21, s.L + 41, up=True); return shift(o, helm(s), 0, R(sin(ph + .2) * 1.3), fill=False, behind=True)
    def swing(s, d, hx=0, hy=0, sx=0): b = s.base(.3); h = part(b, helm(s)); w = part(b, ~helm(s)); return slide(over(slide(h, hx, hy), turn(w, d, *s.at(33, 84))), sx)
    p = Pup(o, [], (60, 90), parts=parts, floats=3, breath=0)
    p.wind = lambda: [swing(p, 8, 2, 0), swing(p, 20, 4, -1, 2)]; p.attack = lambda: [swing(p, -22, -2, 0, -3), swing(p, -58, -5, 4, -8), swing(p, -66, -5, 5, -8), swing(p, -20, -2, 1, -3)]
    p.hurt = lambda: [swing(p, 12, 6, -3, 3), swing(p, 5, 3, -1, 1)]; p.tricks = lambda: [swing(p, -4, 6, 8), swing(p, 0, 9, 14), swing(p, 0, 8, 12)]
    def down(s): b = s.o; h = part(b, helm(s)); w = part(b, ~helm(s)); fl = s.T + s.h - 1; out = []
    def fall():
        b = p.o; h = part(b, helm(p)); w = part(b, ~helm(p)); out = []
        for d, hy, r in ((14, 6, -8), (36, 22, -20), (66, 36, -36), (84, 41, -46)):
            q = turn(w, d, *p.at(30, 84)); ys = np.where(q[..., 3].any(1))[0]; q = slide(q, -6, max(0, p.T + p.h - 1 - ys[-1])); g = slide(turn(h, r, *p.at(18, 52)), 0, hy); ys = np.where(g[..., 3].any(1))[0]; g = slide(g, 0, min(0, p.T + p.h - 1 - ys[-1])); out.append(over(q, g))
        return out
    p.fall = fall; return p, dict(ax=32, b=[28, 30, 96])
@who
def storm_crow():
    o = fetch('storm-crow', unbg=True); L0 = light(o); bolt = ((L0 > 45) & (chroma(o) > 6) | (o[..., 2].astype(int) - o[..., 0] > 50)) & (o[..., 3] > 0); bolt[40:46, 14:21] = False; bolt = nd.binary_dilation(bolt) & ((o[..., 2].astype(int) - o[..., 0] > 26) | bolt) & (o[..., 3] > 0); bolt[40:46, 14:21] = False
    plain = heal(o, bolt); plain[bolt & (np.arange(o.shape[0])[:, None] < 24)] = plain[23, 30]; body = nd.binary_opening(plain[..., 3] > 0, np.ones((2, 2))); lb, n = nd.label(bolt, np.ones((3, 3)))
    crow = o.copy(); crow[bolt] = 0; f = heal(o, bolt); inside = nd.binary_fill_holes(nd.binary_closing(crow[..., 3] > 0, iterations=2)); crow[bolt & inside] = f[bolt & inside]
    fix = bolt & inside & (crow[..., 3] == 0); crow[fix] = hexc('160e20')
    cloud = lambda s: s.poly((-2, -2), (78, -2), (78, 20), (66, 20), (60, 25), (14, 25), (-2, 20))
    wing = lambda s: s.poly((40, 38), (50, 30), (62, 18), (78, 22), (78, 48), (58, 58), (44, 58))
    def pose(s, flap=0, ph=0., zap=None, head=0):
        b = s.o; cm = cloud(s); cl = part(b, cm); b = part(b, ~cm); w = wing(s) & ~cm; b = turn(b, flap, *s.at(42, 50), w) if flap else b; b = over(b, slide(cl, R(sin(ph) * 1.4), R(-sin(ph + .3))))
        if head: b = turn(b, head, *s.at(24, 52), s.poly((-2, 34), (22, 36), (26, 46), (20, 56), (-2, 56)))
        r = np.random.default_rng(int(ph * 8) if zap is None else zap); full = pad(o, s.L, s.T, s.Rt); lp = pad(np.repeat(lb.astype(np.uint8)[..., None], 4, 2), s.L, s.T, s.Rt)[..., 0]
        for i in range(1, n + 1):
            if r.random() < (.45 if zap is None else .85): m = lp == i; b[m] = full[m]
        return b
    p = Pup(crow, [(14, 41, 5, 4)], floats=0); fl = [0, -6, -12, -6, 0, 7, 12, 6]
    p.base = lambda ph=0., closed=False: shut(pose(p, 0, ph), *p.eyes) if closed else pose(p, 0, ph)
    p.idle = lambda n=8: [slide(shut(pose(p, fl[i], i / 8), *p.eyes) if i == 6 else pose(p, fl[i], i / 8), 0, R(-fl[i] / 6)) for i in range(8)]
    p.wind = lambda: [slide(pose(p, -14, .1), 3, -3), slide(pose(p, -24, .2, 5), 6, -5)]; p.attack = lambda: [slide(pose(p, 6, .3, 6), -4), slide(turn(pose(p, 22, .4, 7, -8), -14, *p.at(38, 50)), -10, 4), slide(turn(pose(p, 16, .5, 8, -8), -10, *p.at(38, 50)), -8, 3), pose(p, 0, .6)]
    p.tricks = lambda: [pose(p, -20, .1, 11), slide(pose(p, 16, .3, 12), 0, -4), pose(p, -8, .5, 13)]
    p.up = lambda: [slide(pose(p, a, i / 4), 0, d) for i, (a, d) in enumerate(((-24, 2), (-8, 0), (18, -3), (4, -1)))]
    def fall():
        c = cloud(p); b = shut(pose(p, 0, 0, 99), *p.eyes); cl = part(p.o, c); body = p.o.copy(); body[c] = 0; body = shut(body, *p.eyes); out = []
        for d, v, k in ((8, 1, 0), (24, .7, .1), (48, .35, .25), (64, 0, .4)): q = turn(body, -d, *p.at(38, 54)); q = drop(q, R(50 * k), p.T + 26, p.T + 78); ys = np.where(q[..., 3].any(1))[0]; q = slide(q, 0, p.T + p.h - 1 - ys[-1]); out.append(over(screen(cl, v), q))
        return out
    p.fall = fall; return p, dict(ax=38, up=lambda s: p.up())
@who
def torchbearer():
    o = fetch('torchbearer'); fire = lambda s: s.poly((-2, -2), (46, -2), (46, 20), (38, 19), (28, 24), (24, 28), (16, 36), (-2, 20))
    def parts(s, o, ph): m = fire(s) & hot(o); o = wave(o, m, 2.2, 13, -ph * 2, s.L + 38, s.L + 2, up=True); o = wave(o, fire(s) & hot(o), 1.3, 9, ph, s.T + 24, s.T); return sparks(o, *s.at(16, 14), ph, ('ffe27a', 'ff9a3c', 'd8442c'), 9, 30, 16, 2)
    def swing(s, d, dx=0, dy=0, big=0):
        b = turn(s.base(.4), d, *s.at(46, 60))
        return slide(sparks(b, *s.at(4, 40), .5, ('fff4c0', 'ffb040', 'e85a2c'), 18, 30, 22, 7) if big else b, dx, dy)
    def fall():
        b = p.o; f = fire(p) & hot(b); out = []
        for i, d in enumerate((14, 34, 62, 84)): q = screen(b, np.where(f, (1, .7, .35, 0)[i], 1.)); q = turn(q, d, *p.at(48, 60)); ys = np.where(q[..., 3].any(1))[0]; out.append(slide(q, 0, p.T + p.h - 1 - ys[-1]))
        return [smoke(out[i], *p.at(60, 58 + i * 3), i / 4, ('5a5664', '8a8494'), 2 + i, 20, 5, 3) for i in range(4)]
    p = Pup(o, [], floats=3, parts=parts); p.wind = lambda: [swing(p, 10, 2), swing(p, 26, 5, -2)]; p.attack = lambda: [swing(p, -18, -4), swing(p, -52, -10, 4, 1), swing(p, -58, -9, 6, 1), swing(p, -18, -3, 1)]
    p.hurt = lambda: [swing(p, 14, 4), swing(p, 6, 2)]; p.tricks = lambda: [slide(mixed(p.base(.2), hot(p.base(.2)), 'fff4c0', .4), 0, -2), sparks(slide(mixed(p.base(.5), hot(p.base(.5)), 'fff8e0', .6), 0, -6), *p.at(24, 8), .3, ('fff8e0', 'ffd060', 'ff8a3c', 'd8442c'), 24, 50, 22, 4), slide(p.base(.8), 0, -2)]; p.fall = fall
    return p, dict(ax=38)
@who
def paperwork():
    o = fetch('paperwork'); face = lambda s: s.poly((9, 26), (22, 28), (43, 32), (40, 44), (42, 58), (30, 60), (14, 52), (10, 44)); stp = lambda s: s.poly((18, 16), (34, 18), (35, 6), (40, 2), (52, 4), (53, 14), (42, 22), (50, 32), (50, 43), (38, 42), (38, 33), (21, 30))
    def pose(s, spin=0, st=(0, 0), fd=0, sh=0., zap=0):
        b = s.o; f = part(b, face(s)); st_ = part(b, stp(s) & ~face(s)); rest = part(b, ~face(s) & ~stp(s)); rest = turn(rest, spin, *s.at(34, 38)); return over(over(rest, slide(f, 0, fd)), slide(st_, *st))
    p = Pup(o, []); sp = [0, 5, 9, 12, 14, 10, 6, 3]
    p.idle = lambda n=8: [slide(pose(p, sp[i], (0, R(sin(i / 8 + .3))), R(sin(i / 8) * .9)), 0, -R(1.5 - 1.5 * cos(i / 8))) for i in range(8)]
    p.wind = lambda: [slide(pose(p, 20, (0, -4)), 2), slide(pose(p, 36, (2, -9)), 4)]; p.attack = lambda: [slide(pose(p, 60, (-3, -3), -1), -3), slide(pose(p, 100, (-7, 9), 3), -9, 2), slide(pose(p, 130, (-7, 10), 4), -8, 2), pose(p, 160, (0, 0))]
    p.hurt = lambda: [slide(lean(pose(p, -20, (3, -4), 1), 6), 4), lean(pose(p, -8, (1, -1)), 3)]; p.tricks = lambda: [pose(p, 60, (0, -5)), slide(pose(p, 150, (0, -8), -1), 0, -4), pose(p, 240, (0, -2))]
    p.sleep = lambda: [slide(pose(p, 0, (0, 2), 3), 0, 1)] * 2 + [slide(pose(p, 2, (0, 3), 3), 0, 1)] * 2
    def fall():
        out = []; b = p.o; rest = part(b, ~face(p) & ~stp(p)); fl = p.T + p.h - 1
        for i, (d, k) in enumerate(((10, 0), (24, .3), (40, .6), (52, .85))):
            q = turn(rest, d, *p.at(34, 38)); q = drop(q, R(50 * k), p.T + 4, p.T + 68); f = slide(turn(part(b, face(p)), -i * 14, *p.at(26, 44)), 0, R(k * 14)); s_ = slide(turn(part(b, stp(p) & ~face(p)), i * 20, *p.at(40, 22)), R(k * 8), R(k * 34)); f = drop(f, R(16 * k), p.T + 34, p.T + 70); out.append(over(over(q, f), s_))
        return out
    p.fall = fall
    return p, dict(ax=33, up=lambda s: [slide(pose(p, a, (0, -1), 0), 0, d) for a, d in ((0, 1), (90, -1), (180, -2), (270, 0))])
@who
def snuffer():
    o = fetch('snuffer'); sm = lambda s: s.poly((44, 14), (70, 14), (70, 50), (40, 52), (43, 42)) ; eyes = lambda o: hot(o)
    def pose(s, ph=0., d=0, dx=0, dy=0, g=0., sm_=True, closed=False):
        b = s.o; S_ = sm(s) & (o_l(b) > 34) & (b[..., 3] > 0); body = part(b, ~S_); c = wave(part(b, S_), S_, 2.2, 17, -ph, s.T + 50, s.T + 14); c = screen(c, .9 - .35 * (.5 + .5 * sin(ph)))
        if closed: body = shut(body, *s.eyes, line='c87820')
        elif g: body = mixed(body, hot(body), 'fffbe0', g)
        return slide(turn(over(c, body) if sm_ else body, d, *s.at(26, 40)), dx, dy)
    o_l = light
    p = Pup(o, [(12, 41, 5, 7, '170f24'), (21, 45, 6, 6, '170f24')]); p.idle = lambda n=8: [pose(p, i / 8, 2 * sin(i / 8), 0, R(-1.5 + 1.5 * cos(i / 8)), .3 + .3 * sin(i / 8), closed=i == 6) for i in range(8)]
    p.wind = lambda: [pose(p, .2, 10, 2, -4), pose(p, .4, 20, 4, -10, .6)]; p.attack = lambda: [pose(p, .5, 0, -5, -10, .8), pose(p, .6, -26, -12, 2, .9), pose(p, .7, -28, -12, 4, .9), pose(p, .8, -8, -4, 0)]
    p.hurt = lambda: [pose(p, .3, 18, 4, 0, closed=True), pose(p, .4, 8, 2, closed=True)]; p.tricks = lambda: [pose(p, .1, 0, 0, 0, .9), smoke(pose(p, .4, -6, 0, -6, 1), *p.at(20, 48), .3, ('7c7496', '4a4668', '9a92b4'), 6, 26, 9, -8), pose(p, .7, 0, 0, -2, .5)]
    p.sleep = lambda: [pose(p, i / 4, -6, 0, i in (1, 2), closed=True) for i in range(4)]
    def fall():
        out = []
        for i, d in enumerate((14, 40, 74, 96)): q = turn(shut(part(p.o, ~sm(p)), *p.eyes, line='6a4414'), d, *p.at(26, 40)); ys = np.where(q[..., 3].any(1))[0]; out.append(slide(q, 4, p.T + p.h - 1 - ys[-1]))
        return out
    p.fall = fall; return p, dict(ax=28, b=[28, 26, 52])
def bones(club=False):
    o = fetch('skeleton', unbg=True)
    skull = lambda s: s.poly((9, -2), (38, -2), (38, 16), (32, 19), (26, 21), (26, 28), (9, 28)); arm = lambda s: s.poly((-2, 36), (14, 34), (24, 44), (22, 50), (-2, 50)); pile = lambda s: s.box(-2, 49, 80, 30)
    if club:
        c = np.zeros((71, 100, 4), np.uint8); c[:, 27:] = o; m = poly(c.shape, (27, 53), (50, 55), (50, 62), (36, 66), (27, 66)); b = part(c, m); b = turn(b, 82, 46, 59); b = slide(b, -18, -8); keep = b; c = over(keep, c); o = trim(c); dx = o.shape[1] - 73
    else: dx = 0
    def pose(s, sk=(0, 0, 0), l=0, a=0, low=0, sx=0):
        b = s.o; q = part(b, ~skull(s) if not club else ~sh(skull(s))); h = part(b, sh(skull(s))); h = slide(turn(h, sk[2], *s.at(24 + dx, 18)), sk[0], sk[1])
        A = sh(arm(s)) | (s.box(-2, -2, 20 + dx, 52) & ~sh(skull(s)) if club else sh(arm(s))) ; ar = part(q, A); q = part(q, ~A); ar = turn(ar, a, *s.at(24 + dx, 46)); up = part(q, ~pile(s)); dn = part(q, pile(s)); w = lambda v: lean(v, l, s.T + 58, top=s.T); return slide(over(dn, s.low(over(w(ar), over(w(up), w(h))), low)), sx)
    sh = lambda m: slide(np.repeat(m[..., None], 4, 2).astype(np.uint8), dx, 0)[..., 0] > 0
    p = Pup(o, [], (28, 47)); r = lambda v: R(v)
    p.idle = lambda n=8: [pose(p, (0, r(.6 + .6 * sin(i / 8)), 2 * sin(i / 8)), 0, 5 * sin(i / 8 + .2)) for i in range(8)]
    p.wind = lambda: [pose(p, (1, 0, 5), 3, 14), pose(p, (2, -1, 10), 7, 34 if club else 24)]; p.attack = lambda: [pose(p, (-1, 0, -5), -5, -8, 0, -3), pose(p, (-3, 2, -14), -13, -46 if club else -24, 0, -8), pose(p, (-3, 2, -12), -11, -52 if club else -20, 1, -7), pose(p, (0, 0, 0), -3, -10, 0, -2)]
    p.hurt = lambda: [pose(p, (5, -3, 18), 8, 16, 0, 2), pose(p, (2, -1, 8), 3, 6)]; p.tricks = lambda: [pose(p, (2, -6, 14), 0, 30, 0), pose(p, (0, -10, -20), 0, -20), pose(p, (0, 1, 0), 0, 0, 2)]
    p.sleep = lambda: [pose(p, (-1, 3 + (i in (1, 2)), -14), -3, -6, 3 + (i in (1, 2))) for i in range(4)]
    def heap(k): # 0 whole, 1 all down
        b = p.o; s = p; h = part(b, sh(skull(s))); q = part(b, ~sh(skull(s))); up = part(q, ~pile(s)); dn = part(q, pile(s)); up = drop(up, R(22 * k), s.T + 16, s.T + 50) if k else up; h = slide(turn(h, -40 * k, *s.at(24 + dx, 14)), -R(4 * k), R(36 * k)); return over(over(up, dn), h)
    p.fall = lambda: [heap(k) for k in (.15, .5, .85, 1)]
    return p, dict(ax=38 + dx, b=[36, 34, 71], rise=lambda s: [heap(1), slide(heap(.9), 1), heap(.55), slide(heap(.2), -1), pose(p, (0, -2, 6), 0, 10)])
@who
def skeleton(): return bones()
@who
def skeleton_club(): return bones(True)

# ---- the sea and the sand
@who
def echo():
    G = {(n, c): ghost(yell=n, shut_=c) for n, c in ((0, 0), (1, 0), (2, 0), (3, 0), (0, 1), (0, 2))}
    def parts(s, o, ph): return wave(o, s.box(-4, 58, 90, 50), 2.6, 34, -ph, s.T + 58, s.T + 96)
    p = Pup(G[0, 0], [], floats=4, parts=parts); Q = {k: pad(q, p.L, p.T, p.Rt) for k, q in G.items()}; p.base = lambda ph=0., closed=False, n=0: parts(p, Q[(0, int(closed)) if closed else (n, 0)], ph); p.idle = lambda n=8: [slide(p.base(i / 8, 2 * (i == 6)), 0, -R(2 - 2 * cos(i / 8))) for i in range(8)]; st = lambda ph, l, dx, n, a=0: slide(lean(p.base(ph, False, n), l), dx, a)
    p.wind = lambda: [st(.2, 5, 2, 0), st(.4, 10, 4, 0, 1)]; p.attack = lambda: [st(.5, -8, -5, 1), st(.6, -16, -10, 3), st(.7, -14, -9, 2), st(.8, -5, -3, 0)]; p.tricks = lambda: [st(.2, 0, 0, 1), st(.5, 0, 0, 3, -4), st(.8, 0, 0, 1)]
    p.fall = lambda: [slide(screen(lean(p.base(i / 4, True), 5 + i * 3), v), 2 + i, -i * 2) for i, v in enumerate((1, .8, .55, .3))]; return p, dict(ax=38)
@who
def hermit():
    o = fetch('hermit'); can = lambda s: s.poly((8, 11), (30, 8), (44, -2), (66, 6), (66, 20), (58, 20), (56, 17), (46, 14), (41, 22), (30, 24), (22, 28), (10, 28)); claw = lambda s: s.poly((-2, 42), (12, 40), (34, 46), (34, 60), (26, 71), (8, 71), (-2, 62))
    def parts(s, o, ph): o = shift(o, s.poly((-2, 42), (13, 42), (13, 60), (-2, 60)), 0, -R(max(0, sin(ph)) * 1.5)); return shift(o, s.poly((68, 48), (80, 48), (80, 66), (68, 66)), 0, -R(max(0, -sin(ph)) * 1.2))
    def shot(s):
        b = s.o; f = lambda dx, r, se: over(burst(np.zeros_like(b), *s.at(5 + dx, 19), r, seed=se) if r else np.zeros_like(b), slide(shift(b, can(s), dx, 0, fill=False), dx // 2)); g = lambda dx, r, se: over(f(dx, 0, 0), burst(np.zeros_like(b), *s.at(4 + dx, 19), r, seed=se)); return [g(1, 9, 1), smoke(g(7, 15, 2), *s.at(4, 18), .5, ('d0ccd8', '8a8494'), 4, 14, 7, -12), smoke(f(5, 0, 0), *s.at(6, 18), .3, ('d0ccd8', '8a8494', 'b0acbc'), 5, 20, 8, -14), smoke(f(1, 0, 0), *s.at(8, 18), .6, ('b0acbc',), 3, 18, 6, -6)]
    def load(s): b = s.o; return [shift(b, can(s), 0, 2, fill=False), smoke(shift(b, can(s), 3, 1, fill=False), *s.at(60, 4), .3, ('b0acbc',), 2, 12, 4, 2), sparks(b, *s.at(62, 4), .4, ('fff4c0', 'ffb040', 'e85a2c'), 9, 12, 12, 3)]
    p = Pup(o, [(14, 35, 9, 9)], (24, 46), parts=parts, strike=shot, trick=load); return p, dict(ax=42)
@who
def sailor():
    o = fetch('sailor', unbg=True); o = fillin(o, (10, 18, 44, 40)); g = lambda o: (o[..., 2].astype(int) >= o[..., 0]) & (light(o) > 52) & (o[..., 3] > 0)
    wh = lambda s: s.poly((36, 4), (42, -2), (70, -2), (70, 32), (54, 32), (46, 29), (45, 22), (38, 18)); an = lambda s: s.poly((-2, 52), (12, 52), (16, 46), (26, 46), (25, 56), (33, 64), (33, 72), (22, 78), (10, 82), (-2, 70)); iron = lambda o: (chroma(o) < 3.6) | (light(o) < 24)
    def pose(s, ph=0., turn_=0, a=0, ax=0, ay=0, l=0, dx=0, gl=0.):
        b = s.o; W_ = wh(s) & iron(b); A = an(s) & iron(b); w = turn(part(b, W_), R(turn_ / 90) * 90, *s.at(49, 18)); an_ = slide(turn(part(b, A), a, *s.at(20, 48)), ax, ay); r = part(b, ~W_ & ~A); m = g(r) & ~s.box(16, 30, 24, 12); r = wave(r, m & s.box(-2, 44, 80, 60), 2.4, 15, -ph, s.T + 44, s.T + 88); r = wave(r, g(r) & s.box(-2, -2, 44, 30), 1.8, 13, ph, s.T + 24, s.T)
        if gl: r = mixed(r, s.box(16, 30, 24, 12) & (light(r) > 60), 'ffffff', gl)
        return slide(lean(over(over(w, r), an_), l), dx)
    p = Pup(o, [], (22, 48)); p.idle = lambda n=8: [slide(pose(p, i / 8, i * 45 / 8, 4 * sin(i / 8), gl=.5 - .5 * cos(i / 8)), 0, R(-1.5 + 1.5 * cos(i / 8))) for i in range(8)]
    p.wind = lambda: [pose(p, .1, -15, 24, 2, -4, 4), pose(p, .2, -40, 58, 4, -12, 8, 2, .6)]; p.attack = lambda: [pose(p, .4, 30, 20, -6, -8, -5, -4, 1.), pose(p, .5, 80, -46, -14, 6, -12, -8, 1.), pose(p, .6, 120, -52, -14, 8, -10, -7, 1.), pose(p, .7, 150, -14, -4, 1, -3, -2)]
    p.hurt = lambda: [pose(p, .3, -30, -16, 3, 0, 9, 3), pose(p, .4, -10, -6, 1, 0, 4, 1)]; p.tricks = lambda: [pose(p, .1, 60, 0, gl=1.), slide(pose(p, .4, 170, 0, gl=1.), 0, -5), pose(p, .7, 280, 0, gl=.6)]
    p.sleep = lambda: [slide(pose(p, i / 4, 0, 0), 0, 1 + (i in (1, 2))) for i in range(4)]; p.fall = lambda: [slide(screen(drop(pose(p, i / 4, i * 20, -10 * i, 0, i * 4, 4 + i * 2), i * 9, p.T + 20, p.T + 86), np.where(g(p.o) & False, 1, v)), 2) for i, v in enumerate((1, 1, .85, .6))]; return p, dict(ax=32)
@who
def eel():
    o = fetch('eel'); fl = 57
    def pose(s, l=0, up=0, head=0, dx=0, closed=False, sink=0):
        b = s.o; sand = s.poly((-2, 80), (-2, 70), (20, 52), (28, 51), (30, 58), (47, 61), (50, 51), (60, 58), (80, 72), (80, 82)); d = part(b, sand); w = part(b, ~sand)
        if closed: w = shut(w, *s.eyes)
        if head: w = bend(w, s.poly((-2, -2), (26, 2), (28, 26), (-2, 32)), 0, 0, head, s.at(38, 12), 16)
        if sink: w = slide(w, 0, sink); w[s.T + 62:] = 0
        w = lean(w, l, s.T + fl, 1.3); w = drop(w, up, s.T + 26, s.T + 48) if up >= 0 else grow(w, -up, s.T + 26, s.T + 48); hid = slide(w, dx); return over(hid, d)
    p = Pup(o, [(13, 17, 5, 6)]); p.idle = lambda n=8: [pose(p, 3 * sin(i / 8), R(.5 + .5 * sin(i / 8 + .2)), 3 * sin(i / 8 + .3), closed=i == 6) for i in range(8)]
    p.wind = lambda: [pose(p, 7, 3, 8), pose(p, 13, 6, 16)]; p.attack = lambda: [pose(p, -10, -3, -6), pose(p, -24, 0, -18), pose(p, -24, 4, -14), pose(p, -8, 1, -2)]; p.hurt = lambda: [pose(p, 14, 2, 16, closed=True), pose(p, 6, 1, 6, closed=True)]
    p.tricks = lambda: [pose(p, 2, 8, 6), pose(p, 0, -5, -8), pose(p, 0, 2, 0)]; p.sleep = lambda: [pose(p, -5, 10 + (i in (1, 2)), -14, closed=True) for i in range(4)]
    def mound(bump, x, seed, k=0):
        s = p; b = s.o; low = s.box(-2, 49, 90, 40); q = part(b, low); sand = (light(q) > 40) & (q[..., 3] > 0); body = s.poly((29, 48), (50, 48), (52, 53), (48, 62), (44, 61), (29, 57)); c = ['e8c884', 'd8a45c', 'b87848']; H, W = q.shape[:2]; Y, X = np.mgrid[0:H, 0:W]; cx, cy = s.at(38, 53); d = np.hypot((X - cx) / 15, (Y - cy - 5) / 11); m = (d < 1) & (Y > cy - 12); t = (X - cx) / 14 + (Y - cy) / 10 + (np.tile(BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W] / 16 - .5) * .5; q[body] = 0
        for v, cc in ((-9, c[0]), (-.1, c[1]), (.75, c[2])): q[m & (t > v)] = hexc(cc)
        q = drop(q, k, s.T + 56, s.T + 74) if k else q; return sparks(q, *s.at(38 + x, 52), seed / 4, ('f4dca4', 'd8a45c', 'a86c40'), 12, 34, 12, 3 + seed)
    def fall(): return [pose(p, 10, 6, 16, closed=True), pose(p, 5, 8, 20, closed=True, sink=14), pose(p, 0, 8, 24, closed=True, sink=32), mound(0, 0, 1)]
    p.fall = fall; return p, dict(ax=38, up=lambda s: [mound(0, x, i, k) for i, (x, k) in enumerate(((-6, 0), (4, 1), (8, 2), (-2, 1)))])
def beetle_alone():
    o = _f.fetch('beetleball', fill=True); H, W = o.shape[:2]; L = lab(o[..., :3]); teal = (o[..., 1].astype(int) - o[..., 0] > 26) | ((o[..., 2].astype(int) - o[..., 0] > 52)); dark = L[..., 0] < 30; core = poly(o.shape, (42, 14), (52, 14), (62, 22), (74, 34), (78, 54), (50, 56), (46, 48), (44, 32), (40, 24)); legs = poly(o.shape, (31, 26), (46, 28), (48, 56), (36, 53), (31, 40)); m = (core & (np.arange(W)[None] + (54 - np.arange(H))[:, None] * -.0 > 0)) | (legs & (teal | dark))
    ball = (np.hypot(np.arange(W)[None] - 27, np.arange(H)[:, None] - 26) < 27) & core & ~teal & ~dark & (L[..., 0] < 75); m &= ~ball; q = part(o, m); l, n = nd.label(q[..., 3] > 0, np.ones((3, 3))); q[l != np.argmax(np.bincount(l.ravel())[1:]) + 1] = 0; return eyed('beetle', trim(q))
@who
def beetle():
    o = beetle_alone(); H, W = o.shape[:2]
    def parts(s, o, ph): return bend(o, s.box(-2, 14, 6, 24), 0, R(sin(ph) * 1.2), 0, (0, 0), 6)
    p = Pup(o, [(9, 7, 6, 5)], (14, 30), parts=parts); p.wind = lambda: [turn(p.o, 8, *p.at(W * .7, H)), slide(turn(p.o, 16, *p.at(W * .7, H)), 3)]; p.attack = lambda: [slide(turn(p.o, -6, *p.at(W * .6, H)), -4), slide(turn(p.o, -16, *p.at(W * .4, H)), -10), slide(turn(p.o, -12, *p.at(W * .4, H)), -9), slide(p.o, -3)]; p.tricks = lambda: [p.low(p.o, 3), slide(turn(p.o, 10, *p.at(W * .5, H)), 0, -6), p.low(p.o, 2)]; return p, dict(ax=R(W * .55))
def rock(o, eyes):
    H, W = o.shape[:2]; c = lambda s: s.at((W - 1) / 2, (H - 1) / 2); body = lambda s: heal(shut(s.o, *[(x - 1, y - 1, w + 2, h + 2) for x, y, w, h in eyes], line='667888'), s.o[..., 0] < 0)
    def pose(s, d=0, dx=0, dy=0, closed=False, look=0):
        b = turn(s.o if not closed else shut(s.o, *s.eyes), d, *c(s)); ys = np.where(b[..., 3].any(1))[0]; return slide(b, dx, s.T + H - 1 - ys[-1] + dy)
    p = Pup(o, eyes, (R(H * .4), R(H * .7))); p.idle = lambda n=8: [pose(p, [0, 0, 2, 4, 4, 2, 0, 0][i], closed=i == 6) for i in range(8)]
    p.wind = lambda: [pose(p, 10, 2), pose(p, 24, 5)]; p.attack = lambda: [pose(p, -30, -5, -3), pose(p, -120, -11, -5), pose(p, -220, -9), pose(p, -330, -3)]; p.hurt = lambda: [pose(p, 16, 5, -2, True), pose(p, 6, 2, 0, True)]; p.tricks = lambda: [pose(p, -90, -2), pose(p, -180, 0, -5), pose(p, -270, 1)]
    p.sleep = lambda: [pose(p, -8, 0, 0, True)] * 4; r = np.random.default_rng(H)
    def fall():
        out = []; Y, X = np.mgrid[0:p.o.shape[0], 0:p.o.shape[1]]; cx, cy = c(p); a = (np.degrees(np.arctan2(Y - cy, X - cx)) + 360 + 9 * np.sin(np.hypot(Y - cy, X - cx) / 4)) % 360
        for k in (.12, .4, .75, 1.):
            q = np.zeros_like(p.o)
            for i in range(5): m = (a >= i * 72) & (a < i * 72 + 72); t = np.radians(i * 72 + 36); g = part(shut(p.o, *p.eyes), m); e = edge(m) & ~edge(p.o[..., 3] > 0); g = lit(g, e, .5); g = turn(g, (i - 2) * 30 * k, *c(p)); g = slide(g, np.cos(t) * 13 * k * W / 60, np.sin(t) * 6 * k + 20 * k * W / 60 * (np.sin(t) < .3)); ys = np.where(g[..., 3].any(1))[0]; g = slide(g, 0, min(0, p.T + H - 1 - ys[-1])) if len(ys) else g; q = over(q, g)
            out.append(q)
        return out
    p.fall = fall; return p, dict(ax=W // 2)
@who
def ball_3(): return rock(fetch('boulder', fill=True), [(10, 13, 4, 5), (21, 14, 6, 5)])
@who
def ball_2():
    n, b = B['boulder']; o = trim(redot(n, b, size=6.6, k=30, solo=True)); return rock(o, [(8, 10, 3, 4), (17, 11, 5, 4)])
@who
def ball(): return rock(fetch('boulder', S, fill=True), [(6, 5, 4, 4), (13, 5, 4, 4)])

# ---- the fields and the farm
@who
def hayboar():
    o = fetch('hayboar'); Rn = np.random.default_rng(3)
    def parts(s, o, ph): o = wave(o, s.poly((80, 24), (95, 24), (95, 42), (80, 42)), 1.5, 22, ph, s.L + 80, s.L + 93, up=True); return wave(o, s.poly((14, -2), (76, -2), (76, 22), (40, 16), (18, 30)), 1.2, 9, ph, s.T + 22, s.T)
    hay = lambda b, s, ph: sparks(b, *s.at(56, 20), ph, ('ffe98a', 'e0a830', '9a6414'), 14, 70, 20, 6)
    p = Pup(o, [(29, 32, 6, 5)], (26, 52), parts=parts, breath=2); W, H = 94, 74
    p.wind = lambda: [turn(p.low(p.base(.2), 2), -4, *p.at(70, 70)), slide(turn(p.low(p.base(.4), 4), -9, *p.at(70, 70)), 5)]
    p.attack = lambda: [slide(turn(p.base(.5), 5, *p.at(70, 70)), -5, -2), slide(hay(turn(p.base(.6), 11, *p.at(74, 70)), p, .3), -14, -3), slide(hay(turn(p.base(.7), 2, *p.at(70, 70)), p, .6), -11), slide(p.base(.8), -4)]
    p.tricks = lambda: [p.low(p.base(.1), 3), hay(p.low(p.base(.4), -2), p, .4), hay(p.low(p.base(.7), 1), p, .7)]; return p, dict(ax=50)
def hive_alone():
    o = fetch('hive'); big = poly(o.shape, (-2, 45), (16, 44), (31, 44), (29, 53), (36, 60), (36, 72), (-2, 72)); c = 35.5; q = o.copy(); q[big] = 0
    for y in range(8, 58):
        for x in range(14, 36):
            X = int(2 * c - x)
            if o[y, X, 3] and (big[y, x]) and X < 58 and not (y > 50 and X > 50): q[y, x] = o[y, X]
    lb, n = nd.label(q[..., 3] > 0, np.ones((3, 3))); sizes = np.bincount(lb.ravel()); main = lb == (np.argmax(sizes[1:]) + 1); bees = [trim(np.where((lb == i)[..., None], q, 0).astype(np.uint8)) for i in range(1, n + 1) if 12 < sizes[i] < 200 and not (lb == i)[main].any()]; return trim(np.where(main[..., None], q, 0).astype(np.uint8)), bees
@who
def hive():
    o, bees = hive_alone(); H, W = o.shape[:2]; o = pad(o, 0, 0, 0, 14); at0 = [(-9, 10, .1), (46, 12, .35), (-11, 26, .6), (48, 32, .8), (6, 48, .25), (36, 46, .55)]
    def swarm(s, b, ph, far=1., n=None):
        q = b
        for i, (x, y, f) in enumerate(at0[:n]):
            e = bees[i % len(bees)]; t = ph + f; X = s.L + 19 + (x - 19) * far + 4 * sin(t); Y = s.T + 26 + (y - 26) * far + 3 * np.cos(2 * t * tau); X, Y = R(X), R(Y); e = e if np.cos(t * tau) < 0 else e[:, ::-1]; h, w = e.shape[:2]; k = np.zeros_like(q)
            if X >= 0 and Y >= 0 and Y + h < q.shape[0] and X + w < q.shape[1]: k[Y:Y + h, X:X + w] = e; q = over(q, k)
        return q
    p = Pup(o, [], room=(50, 40, 50)); sway = lambda d, ph: swarm(p, turn(p.o, d, *p.at(W / 2, 3)), ph)
    p.idle = lambda n=8: [sway(2.5 * sin(i / 8), i / 8) for i in range(8)]; p.wind = lambda: [swarm(p, turn(p.o, -6, *p.at(W / 2, 3)), .1, .8), swarm(p, turn(p.o, -11, *p.at(W / 2, 3)), .2, .6)]
    p.attack = lambda: [swarm(p, turn(p.o, 9, *p.at(W / 2, 3)), .4, 1.1), slide(swarm(p, turn(p.o, 17, *p.at(W / 2, 3)), .55, 1.35), -4), slide(swarm(p, turn(p.o, 12, *p.at(W / 2, 3)), .7, 1.3), -3), sway(4, .85)]
    p.hurt = lambda: [swarm(p, turn(p.o, -14, *p.at(W / 2, 3)), .3, 1.3), sway(-6, .5)]; p.tricks = lambda: [swarm(p, wide(p.o, 3, p.L + 6, p.L + W - 6), .2, .7), swarm(p, wide(p.o, -3, p.L + 6, p.L + W - 6), .5, 1.3), sway(0, .8)]
    p.sleep = lambda: [swarm(p, p.o, i / 4, .8, 2) for i in range(4)]; p.fall = lambda: [swarm(p, slide(turn(p.o, -8, *p.at(W / 2, 3)), 0, 2), .2, 1.3), swarm(p, slide(p.o, 0, 10), .4, 1.6), swarm(p, slide(drop(p.o, 10, p.T + 12, p.T + H - 4), 0, 14), .6, 1.8, 4), slide(drop(p.o, 18, p.T + 12, p.T + H - 4), 0, 14)]
    return p, dict(ax=W // 2)
@who
def bee():
    a = fetch('hive'); o = trim(alone(tidy(part(a, poly(a.shape, (-2, 45), (30, 44), (27, 53), (36, 60), (36, 72), (-2, 72)) & ~((np.arange(63)[None] > 28) & (np.arange(71)[:, None] < 57)))))); H, W = o.shape[:2]; wings = lambda s: s.poly((3, -1), (30, -1), (26, 9), (3, 8)) & (chroma(s.o) < 9) & (light(s.o) > 48)
    def pose(s, up, dx=0, dy=0, d=0, closed=False):
        b = s.o; w = part(b, wings(s)); r = part(b, ~wings(s)); r = shut(r, *s.eyes) if closed else r; w = drop(w, 4, s.T, s.T + 9) if up else w; return slide(turn(over(w, r), d, *s.at(W / 2, H / 2)), dx, dy)
    p = Pup(o, [(6, 11, 5, 8)]); p.idle = lambda n=8: [pose(p, i % 2, 0, R(-3 - 2 * sin(i / 8)), closed=i == 6) for i in range(8)]; p.wind = lambda: [pose(p, 0, 3, -5, 10), pose(p, 1, 6, -8, 18)]; p.attack = lambda: [pose(p, 0, -5, -4, 20), pose(p, 1, -12, 0, 50), pose(p, 0, -10, 0, 40), pose(p, 1, -3, -3, 8)]
    p.hurt = lambda: [pose(p, 0, 5, -3, 24, True), pose(p, 1, 2, -3, 10, True)]; p.tricks = lambda: [pose(p, i % 2, 0, -5 - i * 2, i * 120) for i in range(3)]; p.sleep = lambda: [pose(p, 1, 0, 0, 0, True)] * 4; p.fall = lambda: [pose(p, 1, 2, -2, 40, True), pose(p, 1, 3, 1, 90, True), pose(p, 1, 3, 3, 150, True), pose(p, 1, 3, 4, 180, True)]; return p, dict(ax=W // 2 + 1, foot=6)
@who
def armour():
    o = fetch('armour', unbg=True); cape = lambda s: s.poly((36, 24), (58, 38), (58, 52), (50, 64), (38, 62), (30, 58), (32, 40)) & ((s.o[..., 2].astype(int) - s.o[..., 0] > 28) & (light(s.o) < 48)); helm = lambda s: s.poly((-2, -2), (29, -2), (29, 14), (24, 25), (20, 28), (-2, 28))
    def parts(s, o, ph): return wave(o, cape(s), 1.8, 24, -ph, s.L + 32, s.L + 56, up=True)
    fist = lambda s: s.poly((-2, 32), (10, 32), (10, 48), (-2, 48))
    def strike(s): b = s.base(.4); k = s.k; f = fist(s); g = lambda dx, dy: bend(b, f, dx, dy, 0, (0, 0), 14, s.box(0, 48, 60, 24)); return [slide(lean(g(5, -3), 3), 2), slide(lean(g(-6, -5), -k * 1.2), -9), slide(lean(g(-5, -4), -k), -8), lean(b, -k * .3)]
    def heap(k): s = p; b = s.o; h = part(b, helm(s)); r = part(b, ~helm(s)); return over(drop(r, R(44 * k), s.T + 20, s.T + 68), slide(turn(h, -50 * k, *s.at(14, 13)), R(-5 * k), R(43 * k)))
    def trick(s): b = s.o; h = helm(s); return [shift(s.base(.2), h, 0, -5, fill=False), turn(shift(s.base(.5), h, 1, -9, fill=False), 0, 0, 0), shift(s.base(.8), h, 0, -2, fill=False)]
    p = Pup(o, [], (28, 54), parts=parts, strike=strike, trick=trick); p.fall = lambda: [heap(k) for k in (.12, .45, .8, 1)]; p.hurt = lambda: [slide(lean(shift(p.o, helm(p), 4, -4, fill=False), 7), 2), lean(shift(p.o, helm(p), 1, -1, fill=False), 3)]
    p.sleep = lambda: [p.low(shift(p.base(i / 4), helm(p), -1, 2 + (i in (1, 2)), fill=False), 2 + (i in (1, 2))) for i in range(4)]; return p, dict(ax=24, rise=lambda s: [heap(1), heap(.92), heap(.6), heap(.25), shift(p.o, helm(p), 0, -4, fill=False)])
@who
def mirror():
    o = fetch('mirror', unbg=True); glass = lambda s: s.poly((16, 10), (30, 12), (29, 40), (24, 62), (10, 62), (10, 40)); eye = lambda s, o: (s.box(11, 29, 9, 9) | s.box(21, 29, 9, 9)) & (o[..., 2] > 170) & (light(o) > 58)
    def parts(s, o, ph):
        o = mixed(o, eye(s, o), 'ffffff', .45 - .45 * cos(ph)); Y, X = np.mgrid[0:o.shape[0], 0:o.shape[1]]; band = np.abs((X - s.L) + (Y - s.T) * .5 - (ph * 90 - 15)) < 3; return mixed(o, glass(s) & band & (o[..., 3] > 0), 'c8d8f0', .35)
    p = Pup(o, [], (30, 60), parts=parts, breath=0, room=(60, 40, 70)); T_ = lambda d, ph, dx=0, g=0: slide(turn(mixed(p.base(ph), glass(p), 'f0f6ff', g), d, *p.at(22, 78)), dx)
    dark = lambda ph=0.: mixed(parts(p, p.o, ph), nd.binary_dilation(eye(p, p.o), iterations=1), '46566a', .85); p.base = lambda ph=0., closed=False: dark(ph) if closed else parts(p, p.o, ph); p.wind = lambda: [T_(5, .2), T_(11, .4, 2)]; p.attack = lambda: [T_(-4, .5, -2, .4), T_(-9, .6, -4, .75), T_(-7, .7, -3, .4), T_(-2, .8)]
    p.hurt = lambda: [T_(12, .3, 3), T_(5, .4, 1)]; p.tricks = lambda: [mixed(p.base(i / 3), glass(p), 'c8b8ff', v) for i, v in enumerate((.3, .7, .4))]; p.sleep = lambda: [lit(p.base(0, True), glass(p), .7)] * 4; p.fall = lambda: topple(p, 1); return p, dict(ax=22)
@who
def barrel():
    o = fetch('barrel'); eyes = [(1, 26, 6, 9), (18, 30, 9, 9)]
    def lid(s, o, n=0):
        """Shut: boards where the mouth was."""
        o = o.copy(); H, W = o.shape[:2]; Y, X = np.mgrid[0:H, 0:W]; cx, cy = s.at(25.5, 9); o[(Y < s.T + 9)] = 0; e = np.hypot((X - cx) / 20.5, (Y - cy + 1) / 6.2); g = np.hypot((X - cx) / 20.5, (Y - cy - 2) / 6.2); o[(e < 1) | ((g < 1) & (Y > cy))] = hexc('4a2410'); o[(e < .9)] = hexc('a4642c'); o[(e < .8)] = hexc('8a4c20'); m = (e < .8) & ((X - s.L) % 8 == 2); o[m] = hexc('5a2e14'); m = (e < .8) & ((X - s.L) % 8 == 3); o[m] = hexc('b87838'); return o
    p = Pup(o, eyes, (22, 46), room=(50, 40, 70)); hid = lambda: shut(lid(p, p.o), (1, 26, 6, 6), (18, 30, 9, 6)) if False else lid(p, p.o)
    p.wind = lambda: [p.low(shut(lid(p, p.o), *p.eyes), 1), p.low(shut(lid(p, p.o), *p.eyes), 1)]
    def strike(s): b = s.o; jaw = lambda n: grow(b, n, s.T + 8, s.T + 14) if n else b; return [slide(turn(jaw(3), -8, *s.at(10, 56)), -3, -2), slide(turn(jaw(7), -30, *s.at(8, 56)), -9, -3), slide(turn(b, -26, *s.at(8, 56)), -8, -1), turn(b, -6, *s.at(10, 56))]
    p.attack = lambda: strike(p); p.tricks = lambda: [turn(p.o, 8, *p.at(44, 56)), slide(p.o, 0, -5), turn(p.o, -8, *p.at(8, 56))]; p.fall = lambda: topple(p, 1); return p, dict(ax=26)
def rats(o):
    """The heap he sits on: the dark of it goes back, and three more heads look out of it, taken from the one Ben drew at the front."""
    H, W = o.shape[:2]; Y, X = np.mgrid[0:H, 0:W]; on = o[..., 3] > 0; pinky = (o[..., 0].astype(int) - o[..., 1] > 40); o = o.copy(); o[37, 10] = hexc('f6ecd0'); mine = poly(o.shape, (-1, 46), (0, 40), (8, 34), (8, 29), (22, 29), (24, 34), (24, 43), (14, 47)); hd = part(o, mine & on); q = o.copy(); heap = on & (Y > 29) & ~mine & ~(pinky & (X > 57))
    q[heap, :3] = (q[heap, :3] * np.where(pinky[heap], .62, .56)[:, None]).astype(np.uint8); e = edge(hd[..., 3] > 0) & (light(hd) > 14); hd[e] = hexc('1c1018'); hd[37:41, 9:14] = 0 if False else hd[37:41, 9:14]; hd = hd[28:49, 0:26]
    def put_(q, x, y, f, flip):
        h = hd[:, ::-1] if flip else hd; h = h.copy(); m = h[..., 3] > 0; h[m, :3] = (h[m, :3] * f).astype(np.uint8); w = q[y:y + h.shape[0], x:x + h.shape[1]]; m = m[:w.shape[0], :w.shape[1]]; w[m] = h[:w.shape[0], :w.shape[1]][m]; return q
    q = put_(q, 46, 33, .82, True); q = put_(q, 5, 51, .9, False); q = put_(q, 41, 53, 1., True); return q
@who
def ratking():
    o = rats(fetch('ratking')); top = lambda s: s.poly((3, -2), (40, -2), (62, 8), (64, 26), (58, 30), (14, 29), (14, 26), (3, 26)); mid = lambda s: s.poly((-2, 30), (22, 29), (26, 46), (14, 49), (-2, 48)); pink = lambda o: (o[..., 0].astype(int) - o[..., 1] > 50) & (o[..., 0] > 150)
    def parts(s, o, ph): o = wave(o, s.poly((58, 24), (80, 24), (80, 82), (50, 82), (56, 50)) & pink(o), 1.5, 15, ph, s.T + 24, s.T + 40); return shift(o, top(s), 0, R(.5 + .5 * sin(ph)), fill=False)
    cap = lambda s: s.poly((20, -2), (34, -2), (34, 8), (28, 12), (20, 10))
    def strike(s): b = s.base(.3); k = s.k; g = lambda dx, dy: bend(b, s.poly((3, -2), (36, -2), (38, 26), (3, 28)), dx, dy, -dx * .8, s.at(40, 20), 22); return [slide(lean(g(3, 1), k * .4), 1), slide(lean(g(-10, 4), -k), -7), slide(lean(g(-8, 5), -k * .8), -6), lean(b, -k * .3)]
    p = Pup(o, [(20, 14, 4, 4), (9, 38, 4, 3)], (36, 66), parts=parts, strike=strike, breath=2); p.tricks = lambda: [p.low(p.o, 4), slide(bend(p.o, p.box(0, -2, 70, 24), 0, -4, 0, (0, 0), 12), 0, -3), p.low(p.o, 2)]; return p, dict(ax=40)

# ---- the woods
@who
def wood_wolf():
    a, b = dog(), dog(shut_=1); p, m = hound(a, [], (62, 14), (36, 28), 12, 22, [(-2, -2), (40, -2), (38, 18), (33, 40), (16, 44), (-2, 42)]); blinks(p, a, b); return p, dict(ax=44)
@who
def deadwood():
    o = fetch('deadwood'); leaf = lambda s, o: s.box(-2, -2, 70, 36) & (o[..., 1].astype(int) > o[..., 0] + 4)
    def parts(s, o, ph): return wave(o, leaf(s, o), 1.5, 13, ph, s.T + 22, s.T + 4)
    leg = lambda s: s.poly((-2, 50), (20, 50), (24, 56), (12, 63), (-2, 62)); arm = lambda s: s.poly((44, 40), (60, 48), (58, 58), (44, 50))
    def strike(s): b = s.base(.4); k = s.k; g = lambda dx, dy: bend(b, s.poly((-2, 50), (12, 50), (14, 63), (-2, 63)), dx, dy, 14, s.at(10, 56), 18, s.poly((34, 50), (52, 50), (52, 67), (34, 67))); return [turn(b, 6, *s.at(44, 65)), slide(turn(g(-9, -12), 7, *s.at(44, 65)), -8), slide(turn(g(-8, -9), 5, *s.at(44, 65)), -7), lean(b, -k * .3)]
    def trick(s):
        f = lambda ph, n: specks(s.low(s.base(ph), n), [(s.L + 34 + 34 * sin(i / 11) * (.5 + ph), s.T + 16 + 34 * ph * ((i * 7) % 11) / 11 + 6) for i in range(11)], ['6aa42c', '3c7a34', '8cc03c'] * 4); return [f(.2, 3), f(.5, -2), f(.8, 1)]
    p = Pup(o, [(19, 34, 3, 4), (29, 34, 9, 5)], (42, 56), parts=parts, strike=strike, trick=trick); return p, dict(ax=33)
# ---- the stones
@who
def scree():
    o = fetch('scree'); o = patch('scree', B, o, poly(o.shape, (40, 5), (48, 7), (53, 14), (52, 20), (34, 20), (24, 19))); claw = lambda s: s.poly((-2, 11), (16, 11), (17, 22), (14, 30), (-2, 30)); up = lambda s: s.poly((-2, 11), (16, 11), (16, 19), (7, 21), (-2, 23))
    def parts(s, o, ph): return shift(o, up(s), 0, -R(max(0, sin(ph)) * 1.6), fill=False)
    def strike(s): b = s.o; g = lambda dx, dy, d: bend(b, s.poly((-2, 11), (12, 11), (13, 28), (-2, 30)), dx, dy, d, s.at(14, 22), 5); return [slide(g(1, -4, 14), 1), slide(g(-4, -3, -4), -8), slide(g(-3, 1, -12), -7), slide(b, -2)]
    p = Pup(o, [(18, 17, 6, 6, '70707c')], (8, 20), parts=parts, strike=strike, k=4); p.fall = lambda: [slide(p.low(shut(p.o, *p.eyes), 2), 2), slide(turn(shut(p.o, *p.eyes), 20, *p.at(50, 34)), 2, -6)] + [slide((lambda q: slide(q, 0, p.T + p.h - 1 - np.where(q[..., 3].any(1))[0][-1]))(turn(shut(p.o, *p.eyes), d, *p.at(30, 17))), 2) for d in (110, 180)]; return p, dict(ax=32)
@who
def mossback():
    o = fetch('mossback', fill=True); o = patch('mossback', B, o, poly(o.shape, (90, 44), (96, 48), (97, 50), (92, 54), (88, 50))); head = lambda s: s.poly((-2, 34), (18, 34), (26, 42), (32, 50), (30, 55), (18, 56), (-2, 54))
    def hd(s, o, dx, dy, d=0): h = part(o, head(s)); r = heal(o, head(s)); h = slide(turn(h, d, *s.at(24, 50)), dx, dy); return over(h, r)
    def parts(s, o, ph): return hd(s, o, R(-.7 * sin(ph)), R(.6 - .6 * cos(ph))) if ph else o
    p = Pup(o, [(7, 41, 7, 6)], (10, 40), parts=parts, breath=1); inn = lambda n: hd(p, shut(p.o, *p.eyes) if n > 12 else p.o, n, 1)
    out = lambda dx, dy: bend(p.o, p.poly((-2, 34), (14, 34), (16, 54), (-2, 54)), dx, dy, 0, (0, 0), 14, p.poly((24, 50), (46, 50), (46, 70), (24, 70)))
    p.wind = lambda: [inn(10), p.low(inn(24), 3)]; p.attack = lambda: [slide(inn(5), 2), slide(out(-13, 3), -7), slide(out(-11, 5), -6), slide(p.o, -2)]; p.tricks = lambda: [p.low(inn(8), 1), p.low(inn(24), 4), p.low(inn(24), 3)]
    p.sleep = lambda: [p.low(inn(14), 3 + (i in (1, 2))) for i in range(4)]; p.fall = lambda: [slide(p.low(inn(6), 1), 2), p.low(inn(24), 4), p.low(inn(26), 9), p.low(inn(26), 13)]; return p, dict(ax=54)
@who
def menhir():
    o = fetch('menhir', fill=True); stone = lambda s: s.poly((21, -2), (50, -2), (50, 46), (21, 46)); rune = lambda s: s.box(28, 14, 16, 18) & (light(s.o) < 40) & (s.o[..., 3] > 0)
    def parts(s, o, ph): o = mixed(o, rune(s), '7ce0ff', .25 - .25 * cos(ph)); return wave(o, s.poly((2, 36), (17, 36), (17, 54), (10, 52), (2, 44)), 1.2, 12, ph, s.T + 52, s.T + 38)
    def strike(s): b = mixed(s.o, rune(s), 'a8f0ff', .9); return [turn(b, 6, *s.at(50, 70)), slide(turn(b, -20, *s.at(12, 70)), -7), slide(turn(b, -24, *s.at(12, 70)), -8, 1), slide(turn(b, -5, *s.at(16, 70)), -3)]
    def trick(s): return [mixed(s.o, rune(s), 'c8f8ff', v) if i != 1 else slide(mixed(s.o, nd.binary_dilation(rune(s)), 'c8f8ff', v), 0, -4) for i, v in enumerate((.6, 1, .7))]
    p = Pup(o, [(17, 54, 3, 5)], (47, 62), parts=parts, strike=strike, trick=trick); return p, dict(ax=32)

# ---- not in his pictures: from nought, in his hand (beast.py), and his own redrawn where the sheet was too rough or too smooth (wild.py)
def blinks(p, open_, closed):
    """p's drawing with the eyes shut is a drawing of its own."""
    A, B_ = (pad(q, p.L, p.T, p.Rt) for q in (open_, closed)); p.c = B_; p.base = lambda ph=0., closed=False: (p.parts(p, B_ if closed else A, ph) if p.parts else (B_ if closed else A).copy()); return p
def chunks(p, o, n=5, seed=3):
    """Stone coming apart: four frames, it cracks, leans open, and lies in a heap."""
    g = np.random.default_rng(seed); H, W = o.shape[:2]; m = o[..., 3] > 0; Y, X = np.mgrid[0:H, 0:W]; fl = p.T + p.h - 1; P = np.stack([p.L + p.w * (.2 + .6 * g.random(n)), p.T + p.h * (np.arange(n) + .5) / n], 1); jag = noise(H, W, 5, seed) * 9; c = np.stack([np.hypot(X - x + jag, (Y - y) * 1.5) for x, y in P]).argmin(0); out = []
    for k in (.08, .4, .8, 1.):
        q = np.zeros_like(o)
        for i in range(n):
            b = part(o, m & (c == i)); ys = np.where(b[..., 3].any(1))[0]
            if not len(ys): continue
            e = edge(b[..., 3] > 0) & ~edge(m); b = lit(b, e, .55); side = (-1) ** i; b = turn(b, side * (10 + 13 * i) * k * (.4 + (n - i) / n), P[i, 0], P[i, 1]); b = slide(b, R(side * (3 + 4 * (n - i)) * k), 0); ys = np.where(b[..., 3].any(1))[0]; rest = fl - ys[-1] - (n - 1 - i) * 1; b = slide(b, 0, R(rest * min(1, k * k * 1.05))); ys = np.where(b[..., 3].any(1))[0]; b = slide(b, 0, min(0, fl - ys[-1])); q = over(b, q)
        out.append(q)
    return out
@who
def toadstool():
    a, b = toad(), toad(shut_=1); cap = lambda s: s.box(-2, -2, 80, 40); spores = lambda b, s, ph, n=12: sparks(b, *s.at(36, 18), ph, ('f4e2ae', 'e8c878', 'd4a24c', 'b57c34'), n, 60, 26, 9)
    p = Pup(a, [], (42, 62), breath=2, parts=lambda s, o, ph: spores(o, s, ph, 5)); blinks(p, a, b); p.wind = lambda: [p.low(p.o, 4), p.low(p.o, 8)]
    p.attack = lambda: [slide(lean(p.low(p.o, -4), -4), -4, -4), slide(turn(p.o, -28, *p.at(20, 70)), -8, -2), slide(turn(p.o, -24, *p.at(20, 70)), -8), lean(p.o, -2)]
    p.tricks = lambda: [p.low(p.o, 6), spores(smoke(bend(p.o, cap(p), 0, -6, 0, (0, 0), 14), *p.at(36, 6), .4, ('d4a24c', 'b57c34', '8a5424'), 6, 24, 9, 4), p, .4, 26), spores(p.low(p.o, 2), p, .7, 20)]; return p, dict(ax=39)
@who
def stag():
    s, back, nk, front, hd = stag_parts(); full = stag_face(s, over(over(over(back, nk), front), hd)); p = Pup(full, [], (60, 90), breath=0, room=(56, 34, 46)); P_ = [pad(q, p.L, p.T, p.Rt) for q in (back, nk, front, hd)]; J1 = p.at(*s.at(47, 68)); J2 = p.at(*s.at(35, 38)); s.at = lambda x, y, f=s.at: tuple(np.add(f(x, y), (p.L, p.T)))
    Y0_, X0_ = np.mgrid[0:P_[0].shape[0], 0:P_[0].shape[1]]; s.X0, s.Y0 = X0_, Y0_; from beast import stag_chest, outlined
    def pose(d=0, h=0, ph=0., shut_=0, dx=0, low=0, tilt=0):
        """d: how far the neck swings, h: how far the head turns on it."""
        b, n, f, e = P_
        e = stag_face(s, e.copy(), ph, shut_, False) if not (d or h) else e
        if d or h:
            e = stag_face(s, e.copy(), ph, shut_, False)
            e = turn(e, h, *J2); e = turn(e, d, *J1); n = turn(n, d, *J1)
        q = outlined(over(stag_chest(s, over(over(b, n), f), ph), e)); q = turn(q, tilt, *p.at(30, p.h - 1)) if tilt else q; q = p.low(q, low) if low else q; return slide(q, dx)
    motes = lambda q, ph, n=7: sparks(q, *p.at(52, 112), ph, ('ccd4a0', 'a4ba7a', '7c9c5c'), n, 90, 60, 5)
    p.base = lambda ph=0., closed=False: motes(pose(0, 0, ph, closed), ph); fade = lambda q, v: screen(q, v)
    p.idle = lambda n=8: [motes(pose((0, 0, 1, 2, 2, 2, 1, 0)[i], (0, 0, 0, -1, -2, -1, 0, 0)[i], i / 8, i == 6), i / 8) for i in range(8)]
    p.wind = lambda: [pose(8, 6, .2), pose(14, 12, .4, dx=4, low=2)]; p.attack = lambda: [pose(-16, -14, .5, dx=-3), pose(-34, -30, .6, dx=-12, tilt=-4), pose(-32, -28, .7, dx=-11, tilt=-3), pose(-12, -8, .8, dx=-4)]; p.hurt = lambda: [pose(12, 10, .3, 1, dx=3, low=2), pose(5, 4, .4, 1, dx=1)]
    p.tricks = lambda: [fade(p.base(.2), .8), slide(fade(p.base(.4), .45), -4, -3), fade(p.base(.6), .8)]; p.sleep = lambda: [motes(pose(-20, -6, i / 4, 1, low=5 + (i in (1, 2))), i / 4, 4) for i in range(4)]
    p.fall = lambda: [slide(fade(motes(pose(-6 - 5 * i, -4 * i, i / 4, 1, low=2 + 3 * i), i / 4, 10 + 8 * i), v), i, 0) for i, v in enumerate((1., .75, .45, .2))]; return p, dict(ax=52, b=[50, 44, 117])
@who
def acorns():
    B0, B1 = acorn(sword=False, shield=False), acorn(sword=False, shield=False, shut_=1); SW, SH = acorn(body=False, shield=False), acorn(body=False, sword=False); p = Pup(acorn(), [], (40, 62), room=(44, 30, 60)); P_ = {k: pad(q, p.L, p.T, p.Rt) for k, q in dict(a=B0, b=B1, w=SW, s=SH).items()}
    def pose(d=0, x=0, y=0, sx=0, l=0, dx=0, low=0, closed=False, sy=0): b = p.low(P_['b' if closed else 'a'], low); w = slide(turn(P_['w'], d, *p.at(58, 43)), x, y + low); s_ = slide(P_['s'], sx, low + sy); return slide(lean(over(over(b, s_), w) if d < -20 else over(over(w, b), s_), l), dx)
    p.hurt = lambda: [pose(20, 3, 0, 2, 7, 2, 1, True), pose(8, 1, 0, 0, 3, 0, 0, True)]; p.sleep = lambda: [pose(34, 0, 1, 0, 0, 0, 2 + (i in (1, 2)), True) for i in range(4)]; p.idle = lambda n=8: [pose(4 * sin(i / 8), low=R(.5 - .5 * cos(i / 8)), closed=i == 6, sy=R(-.5 * sin(i / 8))) for i in range(8)]; p.wind = lambda: [pose(18, 1, 0, 0, 3), pose(34, 2, -1, 2, 6, 2, 1)]
    p.attack = lambda: [pose(-30, -10, -4, 8, -4, -3), pose(-84, -32, 2, 14, -8, -9), pose(-92, -31, 4, 14, -7, -8), pose(-24, -10, 0, 5, -2, -2)]; p.tricks = lambda: [pose(0, sx=4, low=2), pose(-6, sx=9, low=3), pose(0, sx=5, low=2)]; p.base = lambda ph=0., closed=False: pose(closed=closed); p.fall = lambda: topple(p, 1); return p, dict(ax=38)
@who
def idol_():
    A = [idol(g) for g in (.2, .6, 1.)]; p = Pup(A[1], [], (48, 74), room=(60, 30, 40)); G = [pad(a, p.L, p.T, p.Rt) for a in A]; p.idle = lambda n=8: [G[k] for k in (1, 1, 2, 2, 2, 1, 0, 1)]; lamp = lambda s, o: s.box(22, 43, 12, 7) | s.box(45, 43, 12, 7); p.base = lambda ph=0., closed=False: G[0] if closed else G[1]
    p.wind = lambda: [turn(G[2], 3, *p.at(66, 100)), turn(mixed(G[2], lamp(p, p.o) & hot(G[2]), 'fff4b0', .7), 7, *p.at(66, 100))]
    def ray(b, n, w):
        q = b.copy(); H, W = q.shape[:2]
        for (x, y) in ((28, 46), (51, 47)):
            X, Y = p.at(x, y)
            for i in range(0, X):
                yy = Y + R((X - i) * .18); t = w if (X - i) < n else 0
                if t: q[yy - t:yy + t + 1, i] = hexc('ff9a30'); q[yy - t // 2:yy + t // 2 + 1, i] = hexc('fff4b0')
        return q
    hot4 = ('fff4b0', 'ffd048', 'ff9a30', 'b57c34'); p.attack = lambda: [ray(burst(G[2], *p.at(28, 46), 9, hot4), 16, 2), ray(burst(burst(G[2], *p.at(28, 46), 11, hot4), *p.at(51, 47), 9, hot4, seed=5), 80, 2), ray(G[2], 80, 1), G[1]]; p.tricks = lambda: [G[2], slide(mixed(G[2], lamp(p, p.o) & hot(G[2]), 'fff4b0', .6), 0, -3), G[2]]; p.sleep = lambda: [G[0]] * 4; p.hurt = lambda: [slide(turn(G[0], 5, *p.at(66, 100)), 2), turn(G[1], 2, *p.at(66, 100))]
    p.fall = lambda: chunks(p, G[0], 6); return p, dict(ax=42)
WHO['idol'] = WHO.pop('idol-')

# ---- the night, from 68 and 77
def tones(o, *ink):
    """The same drawing in other colours, by how light each dot was."""
    q = o.copy(); m = o[..., 3] > 0; L = light(o); lo, hi = np.percentile(L[m], [3, 97]); t = np.clip((L - lo) / (hi - lo) * len(ink), 0, len(ink) - 1).astype(int); pal = np.array([hexc(c) for c in ink], np.uint8); q[m] = pal[t[m]]; return q
WATCH = [(198, 147, 528, 699), (698, 203, 1059, 699), (1198, 252, 1594, 699)]
def boots(box_, size, k=44, cut=.72):
    """Dark boots on a dark sheet: what went missing at the foot comes back."""
    key = (68, 'None'); bare_of(68); a = redot(68, box_, size=size, k=k, raw=True); was = LL._b[key]; LL._b[key] = np.zeros_like(was); f = redot(68, box_, size=size, k=k, raw=True); LL._b[key] = was
    H = a.shape[0]; y = np.arange(H)[:, None]; m = (y > H * cut) & (a[..., 3] == 0) & ((light(f) < 29) | ((light(f) < 40) & (f[..., 0].astype(int) - f[..., 2] >= 3))) & (f[..., 3] > 0) & nd.binary_dilation(a[..., 3] > 0, iterations=6); a[m] = f[m]; h = nd.binary_fill_holes(a[..., 3] > 0) & (a[..., 3] == 0) & (y > H * .8) & nd.binary_closing(a[..., 3] > 0, iterations=1); a[h] = f[h]; a[h, 3] = 255; return trim(alone(tidy(a)))
def watchman(i, size=5.28):
    o = fillin(boots(WATCH[i], size), (6, 36, 18, 14)); H, W = o.shape[:2]; q = pad(o, 8, 8, 8, 8); m = q[..., 3] > 0; y, x = np.mgrid[0:H + 16, 0:W + 16]; g = nd.binary_closing(m, np.ones((3, 3)), iterations=4) & ~m & (y > H * .85 + 8) & (y < H + 6)
    for a, b in ({0: (0, 0), 1: (30, 52), 2: (38, 54)}[i],): g &= ~((x - 8 > a) & (x - 8 < b))
    b_ = np.tile(BAYER, (H // 4 + 5, W // 4 + 5))[:H + 16, :W + 16]; q[g] = hexc('2c2624'); q[g & (b_ < 5)] = hexc('3c322c'); return trim(q)
@who
def night_watch():
    A = [watchman(i) for i in range(3)]; foot = [44, 42, 46]; H = max(a.shape[0] for a in A); W = 90; P = [on(a, W, H, cx=f - 6 if i else 26 + 18 - 6) for i, (a, f) in enumerate(zip(A, foot))]
    p = Pup(P[1], [], (46, 80)); Q = [pad(q, p.L, p.T, p.Rt) for q in P]; glass = lambda q: hot(q) & (np.arange(q.shape[1])[None] < p.L + 34) & (np.arange(q.shape[0])[:, None] > p.T + 6)
    g = lambda q, v: mixed(q, glass(q), 'fff8d0', v); p.idle = lambda n=8: [p.low(g(Q[1], .3 + .3 * sin(i / 8)), R(.5 - .5 * cos(i / 8))) for i in range(8)]; p.wind = lambda: [g(Q[1], .5), slide(g(Q[0], .7), 2)]; p.attack = lambda: [slide(g(Q[0], 1.), -2), slide(sparks(g(Q[2], 1.), *p.at(4, 60), .4, ('fff4c0', 'ffc050', 'e86a2c'), 16, 26, 20, 3), -10), slide(g(Q[2], .8), -9), slide(Q[1], -3)]
    p.hurt = lambda: [slide(lean(Q[1], 9), 3), lean(Q[1], 4)]; p.tricks = lambda: [Q[0], burst(g(Q[0], 1.), *p.at(6, 18), 9, ('fffbe0', 'ffe27a', 'ffb040')), g(Q[0], .6)]; p.sleep = lambda: [p.low(Q[1], 2 + (i in (1, 2))) for i in range(4)]
    p.fall = lambda: [slide(lean(Q[1], 8), 2), slide(Q[2], 2, 0), slide(drop(Q[2], 26, p.T + 26, p.T + H - 4), 2), slide(drop(Q[2], 44, p.T + 24, p.T + H - 4), 2)]; return p, dict(ax=46)
@who
def long_shadow():
    ink = ('07040c', '0c0814', '150e22', '221836', '34264e'); A = [tones(trim(redot(68, b, size=(5.28, 4.7), k=30, solo=True)), *ink) for b in WATCH]; src = [trim(redot(68, b, size=(5.28, 4.7), k=44, solo=True)) for b in WATCH]; H = max(a.shape[0] for a in A); out = []
    for i, (a, s_) in enumerate(zip(A, src)):
        y, x = np.mgrid[0:a.shape[0], 0:a.shape[1]]; lamp = (x < 14) & (y < 23) if i == 0 else (x < 12) & (y > 23) & (y < 55); a[lamp & (light(s_) > 30)] = hexc('150e22'); a[lamp & hot(s_)] = hexc('4a3a6e'); e = hot(s_) & ~lamp & (y < 40); a[e] = hexc('e8f0ff'); out.append(on(a, 100, H, cx=(44, 42, 46)[i] - 4))
    def melt(q, ph): h, w = q.shape[:2]; y = np.arange(h)[:, None] * np.ones((1, w)); t = p.T + H * .58 + 4 * np.sin(np.arange(w)[None] / 6 + ph * tau); return screen(q, np.clip(1.08 - (y - t) / (H * .5), .12, 1))
    p = Pup(out[1], [], (30, 60), room=(50, 30, 50)); Q = [pad(q, p.L, p.T, p.Rt) for q in out]; W_ = lambda q, ph, a=2.: melt(wave(q, q[..., 3] > 0, a, 46, -ph, p.T + 18, p.T + H), ph)
    p.idle = lambda n=8: [W_(Q[1], i / 8) for i in range(8)]; p.wind = lambda: [W_(lean(Q[1], 6), .2), W_(slide(lean(Q[0], 9), 4), .4)]; p.attack = lambda: [slide(W_(Q[0], .5), -4), slide(W_(lean(Q[2], -12), .6, 3), -14), slide(W_(lean(Q[2], -10), .7, 3), -12), slide(W_(Q[1], .8), -4)]
    p.hurt = lambda: [screen(W_(lean(Q[1], 10), .3), .75), W_(lean(Q[1], 4), .4)]; p.tricks = lambda: [W_(Q[0], .2, 3), W_(grow(Q[0], 10, p.T + 30, p.T + 90), .5, 4), W_(Q[0], .8, 3)]; p.sleep = lambda: [W_(drop(Q[1], 10, p.T + 40, p.T + 100), i / 4) for i in range(4)]; p.fall = lambda: [screen(W_(drop(Q[1], n, p.T + 20, p.T + H - 6), i / 4, 3), v) for i, (n, v) in enumerate(((8, .9), (30, .75), (58, .6), (80, .45)))]; return p, dict(ax=48)
@who
def leftover():
    INK = '17131c 201830 38284c 57406e 7c6290'; G = [ghost(.46, INK, 5, n, 'b8f0ff', shut_=c) for n, c in ((0, 0), (0, 1))]
    p = Pup(G[0], [], floats=3, parts=lambda s, o, ph: wave(o, s.box(-4, 22, 60, 40), 2, 20, -ph, s.T + 24, s.T + s.h)); blinks(p, *G); e = pad(ghost(.46, INK, 5, 0, 'b8f0ff', shut_=2), p.L, p.T, p.Rt); p.idle = lambda n=8: [slide(p.parts(p, e if i == 6 else p.o, i / 8), 0, -R(1.5 - 1.5 * cos(i / 8))) for i in range(8)]; return p, dict(ax=18)
@who
def lamp_moths():
    """Seven of them in a pile when they sleep, up and round when they don't."""
    f = figures(77); bx = [(940, 161, 1085, 333), (646, 305, 940, 584), (818, 209, 1046, 478)]; one = {}
    for k, b in dict(a=(714, 305, 830, 436), b=(646, 455, 790, 584), c=(818, 209, 930, 345), d=(925, 310, 1046, 446), e=(822, 398, 930, 540), f=(940, 161, 1085, 335), g=(1290, 225, 1425, 360), h=(1530, 375, 1665, 512)).items(): q = alone(redot(77, b, size=5.3, k=26)); l, n = nd.label(q[..., 3] > 0, np.ones((3, 3))); q[l != np.argmax(np.bincount(l.ravel())[1:]) + 1] = 0; one[k] = trim(q)
    heap = trim(redot(77, (72, 366, 585, 628), size=5.3, k=36)); ks = list(one)
    def flat(q): h, w = q.shape[:2]; return drop(q, h // 3, 1, h - 4)
    W, H = 92, 78; seat = [(18, 16), (6, 40), (44, 8), (62, 30), (36, 46), (66, 56), (30, 26)]
    def cloud(ph, far=1., dx=0, dy=0, fall=0., n=7):
        q = np.zeros((p.o.shape[0], p.o.shape[1], 4), np.uint8)
        for i in range(n):
            m = one[ks[i % len(ks)]]; m = m if (int(ph * 8) + i) % 2 else flat(m); x, y = seat[i]; t = ph + i * .37; X = 46 + (x - 38) * far + 4 * sin(t) + dx; Y = 38 + (y - 32) * far + 3 * cos(t * 1.0 + .2) + dy; Y = Y + (H - 6 - Y) * fall; h, w = m.shape[:2]; X, Y = R(X) + p.L - w // 2, R(Y) + p.T - h // 2; X = max(0, min(q.shape[1] - w, X)); Y = max(0, min(q.shape[0] - h, Y)); k = np.zeros_like(q); k[Y:Y + h, X:X + w] = m; q = over(q, k)
        return sparks(q, *p.at(46, 60), ph, ('fff4c0', 'ffd070', 'd89a40'), 12, 90, 50, 6)
    p = Pup(np.zeros((H, W, 4), np.uint8), [], room=(40, 30, 40)); p.idle = lambda n=8: [cloud(i / 8) for i in range(8)]; p.wind = lambda: [cloud(.1, .8, 3), cloud(.25, .55, 8)]; p.attack = lambda: [cloud(.4, .6, -8), cloud(.5, .5, -26, 4), cloud(.6, .8, -22, 4), cloud(.75, .95, -6)]
    p.hurt = lambda: [cloud(.3, 1.3, 6), cloud(.5, 1.12, 2)]; p.tricks = lambda: [cloud(i * .25, (.7, 1.25, 1.)[i], 0, -4 * i) for i in range(3)]; hp = lambda n: on_heap(n)
    def on_heap(n): q = np.zeros_like(p.o); h, w = heap.shape[:2]; m = drop(heap, n, 6, h - 6); q[p.T + H - h:p.T + H, p.L + 46 - w // 2:p.L + 46 - w // 2 + w] = m; return q
    p.sleep = lambda: [on_heap(n) for n in (0, 1, 1, 0)]; p.fall = lambda: [cloud(.2, 1.1, 2, 0, .2), cloud(.4, 1.1, 2, 0, .55, 6), cloud(.6, 1.1, 2, 0, .85, 5), on_heap(6)]; return p, dict(ax=46, b=[38, 38, 74], up=lambda s: [cloud(i / 4, 1.05, 0, -4) for i in range(4)])

# ---- the same ones on the map: small, facing you, twenty-four dots to a square
class Small(Pup):
    """stand, walk, spot, sleep."""
    L, T, Rt = 14, 14, 14
    def map(s, flies=0, more=None):
        o = s.base(0); st = [slide(s.base(i / 4), 0, -flies - R(1.2 * sin(i / 4))) if flies else s.low(s.base(i / 4), int(i in (1, 2))) for i in range(4)]
        wk = [slide(lean(s.base(i / 4), d), 0, -flies - u) for i, (d, u) in enumerate(((0, 0), (1.6, 1), (0, 0), (-1.6, 1)))]; sp = [slide(s.low(o, 0 if flies else -2), 0, -flies - 3)]; n = max(2, R(s.h * .07)); sl = [slide(s.low(s.base(0, True), n), 0, 0), s.low(s.base(.4, True), n + 1)]
        F = st + wk + sp + sl; A = dict(stand=[0, 4, 4], walk=[4, 4], spot=[8, 1], sleep=[9, 2]); return F, A
def own_(a, b=None, rows=None, flies=0, parts=None):
    """One of ours on the map: drawn small, not shrunk. b: the same with its eyes shut."""
    def f(): p = Small(a(), [], rows, parts=parts); blinks(p, a(), (b or a)()); F, A = p.map(flies); return p, F, A
    return f
def m_stag(shut_=0): from beast import outlined; s = stag_body(.46); return outlined(stag_face(s, solo(s.done()), 0, shut_))
def small(k, eyes=(), rows=None, flies=0, o=None, parts=None, **q):
    o = fetch(k, S, **q) if o is None else o
    def f(): p = Small(o, eyes, rows, parts=parts); F, A = p.map(flies); return p, F, A
    return f
fl = lambda s, o, ph: wave(o, hot(o) & (np.arange(o.shape[0])[:, None] < s.T + s.h * .5), 1.5, 9, -ph * 2, s.T + s.h * .45, s.T)
wv = lambda a, per=16, top=.4: (lambda s, o, ph: wave(o, o[..., 3] > 0, a, per, -ph, s.T + s.h * top, s.T + s.h))
def bramble(s, o, ph): return mixed(o, (o[..., 0] > 110) & (o[..., 1] < 70), 'ff5a78', .4 - .4 * cos(ph))
def night(i): return boots([(251, 936, 445, 1202), (615, 936, 811, 1202), (983, 936, 1178, 1202), (1345, 937, 1542, 1203)][i], 5.28, 40)
def m_watch():
    A = [night(i) for i in range(4)]; H = max(a.shape[0] for a in A); A = [on(a, 44, H, cx=19) for a in A]; p = Small(A[0]); Q = [pad(a, p.L, p.T, p.Rt) for a in A]; return p, [Q[0], Q[0], p.low(Q[0], 1), p.low(Q[0], 1), Q[0], Q[1], Q[2], Q[3], slide(Q[0], 0, -3), p.low(Q[0], 3), p.low(Q[0], 4)], dict(stand=[0, 4, 4], walk=[4, 4], spot=[8, 1], sleep=[9, 2])
def m_shadow():
    ink = ('07040c', '0c0814', '150e22', '221836', '34264e'); b = (251, 936, 445, 1202); a = trim(redot(68, b, size=(5.28, 4.2), k=40, solo=True)); q = tones(a, *ink); y, x = np.mgrid[0:a.shape[0], 0:a.shape[1]]; e = hot(a) & (y < a.shape[0] * .5); q[e] = hexc('e8f0ff'); lamp = x > 25
    q[lamp & (y > a.shape[0] * .4)] = 0; 
    def melt(s, o, ph): w = wave(o, o[..., 3] > 0, 1.4, 22, -ph, s.T + 18, s.T + s.h); h, wd = w.shape[:2]; return screen(w, np.clip(1.1 - (np.arange(h)[:, None] * np.ones((1, wd)) - s.T - s.h * .55) / (s.h * .5), .15, 1))
    p = Small(trim(q), parts=melt); F, A = p.map(); return p, F, A
def m_moths():
    a = trim(redot(77, (462, 789, 858, 1141), size=5.3, k=34)); b = trim(redot(77, (1324, 771, 1708, 1164), size=5.3, k=34)); z = trim(redot(77, (89, 940, 384, 1152), size=5.3, k=34)); W = max(a.shape[1], b.shape[1]); H = max(a.shape[0], b.shape[0]) + 4; p = Small(np.zeros((H, W, 4), np.uint8)); f = lambda q, d: pad(on(q, W, H, foot=H - d), p.L, p.T, p.Rt); A_ = [f(a, 3), f(b, 4), f(a, 5), f(b, 4)]
    return p, A_ + A_ + [slide(f(a, 4), 0, -4), f(z, 0), f(z, 0)], dict(stand=[0, 4, 6], walk=[4, 4], spot=[8, 1], sleep=[9, 2])
def m_beetle():
    p = Small(fetch('beetle', S, fill=True), [(13, 8, 4, 5), (23, 8, 4, 5)], (22, 40)); F, A = p.map(); return p, F, A
def m_club():
    o = fetch('skeleton', S); H, W = o.shape[:2]; c = trim(part(fetch('skeleton', unbg=True), box((71, 73), 0, 53, 22, 13))); c = turn(pad(c, 12, 12, 12, 12), 96, 23, 18); c = trim(c); q = pad(o, 4, 0, 9); h, w = c.shape[:2]; y = 10; k = np.zeros_like(q); x = q.shape[1] - w; k[y:y + h, x:x + w] = c[:, :w]; return over(k, q)
def m_bird(**q):
    a = goose(**q); b = goose(wing=1, **q); c, d = goose(step=1, **q), goose(step=-1, **q); H = max(a.shape[0], b.shape[0]); p = Small(a, rows=(R(a.shape[0] * .4), R(a.shape[0] * .8))); fit = lambda o: pad(o, p.L, p.T, p.Rt)[:p.o.shape[0], :p.o.shape[1]]; A_, B_, C_, D_ = map(fit, (a, b, c, d)); return p, [A_, A_, p.low(A_, 1), p.low(A_, 1), A_, slide(C_, 0, -1), A_, slide(D_, 0, -1), slide(B_, 0, -2), p.low(A_, 2), p.low(A_, 3)], dict(stand=[0, 4, 4], walk=[4, 4], spot=[8, 1], sleep=[9, 2])
def m_eye():
    o = fetch('eyeball', S); shut_ = o.copy(); H, W = o.shape[:2]; Y, X = np.mgrid[0:H, 0:W]; d = np.hypot(X - 36, Y - 20); L = light(o)
    def flap(s, o, ph): wing = s.box(-2, -2, 26, 30) | s.box(47, -2, 30, 30); return bend(o, s.box(-2, -2, 12, 20) | s.box(61, -2, 14, 20), 0, R(3 * sin(ph)), 0, (0, 0), 16)
    p = Small(o, [], parts=flap); b_ = p.base; ball = (d < 9.5) & (o[..., 3] > 0); lid = pad(shut_, p.L, p.T, p.Rt); m_ = pad(np.repeat(ball[..., None], 4, 2).astype(np.uint8), p.L, p.T, p.Rt)[..., 0] > 0; YY = np.mgrid[0:m_.shape[0], 0:m_.shape[1]][0] - p.T - 20
    def base(ph=0., closed=False):
        q = b_(ph)
        if closed: q[m_] = hexc('a87c30'); q[m_ & (YY < -3)] = hexc('d2a848'); q[m_ & (YY > 4)] = hexc('7c5422'); q[m_ & (np.abs(YY - 2) < 1)] = hexc('2a1810')
        return q
    p.base = base; F, A = p.map(6); A['shut'] = [9, 1]; A['sleep'] = [9, 2]; return p, F, A
MAPS = {
 'vulture': small('vulture', [(9, 6, 3, 3), (16, 6, 3, 3)], (20, 38), unbg=True), 'dune-ogre': small('dune-ogre', [], (30, 50)), 'teapot-crab': small('teapot-crab', [(14, 24, 4, 4), (25, 24, 4, 4)], (12, 24)), 'sand-golem': small('sand-golem', [(15, 13, 5, 5), (25, 13, 5, 5)], (24, 40)), 'jelly': small('jelly', [(12, 14, 4, 4, '62c070'), (22, 14, 4, 4, '62c070')], (8, 24), fill=True), 'cave-wolf': small('cave-wolf', [(10, 12, 4, 4), (18, 12, 4, 4)], (20, 34)),
 'halberdier': small('halberdier', flies=2), 'storm-crow': small('storm-crow', [(16, 25, 5, 4), (25, 25, 5, 4)], flies=3), 'torchbearer': small('torchbearer', flies=2, parts=fl), 'paperwork': small('paperwork', flies=3), 'snuffer': small('snuffer', [(11, 28, 5, 6, '170f24'), (20, 28, 5, 6, '170f24')], flies=2), 'skeleton': small('skeleton', rows=(26, 40)), 'skeleton-club': lambda: small('skeleton', rows=(26, 40), o=m_club())(),
 'boiler-golem': small('boiler-golem', rows=(30, 54), parts=lambda s, o, ph: wave(o, hot(o) & s.box(16, 36, 34, 16), 1.4, 8, ph * 2, s.T + 50, s.T + 38)), 'echo': own_(lambda: ghost(.45), lambda: ghost(.45, shut_=1), flies=3, parts=wv(1.4, 16, .6)), 'hermit': small('hermit', [(28, 21, 7, 6)], (18, 34)), 'sailor': small('sailor', flies=3, parts=wv(1.2, 12, .7)), 'eel': small('eel', [(17, 8, 4, 4), (25, 8, 4, 4)], (12, 24)), 'beetle': m_beetle,
 'hayboar': small('hayboar', [(14, 27, 4, 4), (29, 27, 4, 4)], (20, 42)), 'hive': small('hive', flies=1), 'armour': small('armour', rows=(26, 44), unbg=True), 'mirror': small('mirror', unbg=True), 'barrel': small('barrel', [(8, 25, 8, 9), (28, 25, 8, 9)], (18, 40)), 'ratking': small('ratking', [(24, 11, 4, 4), (32, 11, 4, 4)], (34, 56)),
 'wood-wolf': own_(lambda: dog(k=.6), lambda: dog(1, k=.6), (20, 32)), 'deadwood': small('deadwood', [(9, 28, 9, 5), (22, 28, 9, 5)], (34, 48)), 'scree': small('scree', [(14, 21, 5, 5), (23, 21, 5, 5)], (8, 18)), 'mossback': small('mossback', [(16, 37, 6, 6), (27, 37, 6, 6)], (10, 34), fill=True), 'menhir': small('menhir', [(16, 48, 3, 5), (27, 48, 3, 5)], (44, 54), fill=True),
 'toadstool': own_(lambda: toad(k=.58), lambda: toad(k=.58, shut_=1), (26, 36)), 'stag': own_(m_stag, lambda: m_stag(1), (34, 50)), 'acorns': own_(lambda: acorn(k=.62), lambda: acorn(k=.62, shut_=1), (22, 36)), 'idol': own_(lambda: idol(k=.56), lambda: idol(.2, k=.56), (28, 44)), 'night-watch': m_watch, 'long-shadow': m_shadow, 'lamp-moths': m_moths,
 'goose': lambda: m_bird(k=.68), 'gull': lambda: m_bird(k=.52, gull=1), 'watcher': m_eye,
}
def pack(only=None):
    I = {}
    for n in only or WHO: p, m, F, A = strip(n); I['wee/' + n] = (F, p.L + m.get('ax', p.w // 2), p.T + p.h - 1 + m.get('foot', 0), A, dict(b=m['b']) if 'b' in m else None)
    for n, f in ({} if only else MAPS).items(): p, F, A = f(); I['map/' + n] = (F, p.L + p.w // 2, p.T + p.h - 1, A, None)
    sheets('n-foes', I)

def strip(name, n=None):
    p, m = WHO[name](); F, A = p.acts(**{k: v for k, v in m.items() if k not in ('ax', 'b', 'foot')}); return p, m, F, A
if __name__ == '__main__' and sys.argv[1:] == ['maps']:
    from PIL import ImageDraw
    show([f for n, g in MAPS.items() for f in (lambda r: [r[1][i] for i in (0, 5, 8, 9)])(g())], '/tmp/foes_maps.png', 2, cols=16)
elif __name__ == '__main__' and not sys.argv[1:]: pack()
elif __name__ == '__main__' and sys.argv[1] == 'pack': pack(sys.argv[2:])
elif __name__ == '__main__':
    names = sys.argv[1:] or list(WHO); rows = []; 
    for n in names:
        p, m, F, A = strip(n); p.o.any() and check(trim(p.o), n)
        ys = np.where(np.stack([f[..., 3].any(1) for f in F]).any(0))[0]; xs = np.where(np.stack([f[..., 3].any(0) for f in F]).any(0))[0]; C = [f[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1] for f in F]; rows.append((n, C, A)); e = [k for k, f in enumerate(F) if f[0].any() or f[:, 0].any() or f[:, -1].any()]; 
        if e: print(n, 'touches the edge in', e)
    from PIL import ImageDraw
    U = 2 if len(names) > 1 else 3; out = []
    for n, C, A in rows:
        h, w = C[0].shape[:2]; per = max(1, 1960 // ((w + 3) * U)); L = [C[i:i + per] for i in range(0, len(C), per)]; im = Image.new('RGB', (per * (w + 3) * U, len(L) * (h + 3) * U), (84, 104, 98))
        for j, r in enumerate(L):
            for i, c in enumerate(r): q = Image.fromarray(c).resize((w * U, h * U), 0); im.paste(q, (i * (w + 3) * U, j * (h + 3) * U), q)
        d = ImageDraw.Draw(im)
        for a, (s0, *_) in A.items(): d.text((s0 % per * (w + 3) * U + 2, s0 // per * (h + 3) * U + 1), a, fill='yellow')
        out.append(im)
    H = sum(i.height + 6 for i in out); W = max(i.width for i in out); g = Image.new('RGB', (W, H), (40, 40, 60)); y = 0
    for i in out: g.paste(i, (0, y)); y += i.height + 6
    import os; g.save(os.environ.get('LOOK', '/tmp/foes_look') + '.png'); print(g.size)

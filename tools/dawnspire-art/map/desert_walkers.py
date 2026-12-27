"""The desert's walkers at the map's size. Every frame is drawn in its own pose; a foot that's down goes back with the ground, `step` dots a frame, so on the map it stays on its spot.
python3 desert_walkers.py PICTURES_DIR     lifts the standing looks from the two concept pictures there, draws every frame, writes pieces/desert-walkers.png and .json
python3 desert_walkers.py PICTURES_DIR check     how far each planted foot slips on the ground"""
import sys, os; sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)), os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'lift')]
from walkkit import *
from repixel import repixel, off_dark, cut, Sheet, load
from PIL import Image
def stills(d):
    a = np.asarray(Image.open(os.path.join(d, '124-desert-map-target.png')).convert('RGB')); b = np.asarray(Image.open(os.path.join(d, '139-desert-sprite-sheet.webp')).convert('RGB')); S = {}
    for n, (x0, y0, x1, y1), per, k in (('golem', (995, 1580, 1135, 1720), 2.3, 13), ('teapot', (1235, 1600, 1385, 1720), 2.9, 12)): c = b[y0:y1, x0:x1]; S[n] = repixel(c, off_dark(c), per, k)
    for n, box, k in (('mummy', (912, 312, 992, 432), 9), ('vulture', (1490, 520, 1590, 625), 12)): c, m = cut(a, box); S[n] = repixel(c, m, 2.1, k, flatten=(5, 12))
    return S
St = stills(sys.argv[1] if len(sys.argv) > 1 else '.')
# ---- the sand golem
G_ = 5
def piece(o, f):
    q = o.copy(); h, w = o.shape[:2]; Y, X = np.mgrid[:h, :w]; q[~f(X, Y)] = 0; m = q[..., 3] > 0; return rim(q, m, '28120e')
def rim(q, m, c):
    p = np.pad(m, 1); e = m & ~(p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]); q[e, :3] = rgb(c); return q
GO = St['golem']
HEAD = piece(GO, lambda X, Y: (X < 25) & (Y < 32) & ~((X > 20) & (Y > 29)))
BACK = piece(GO, lambda X, Y: ((X >= 25) & (Y < 45)) & ~((X < 43) & (Y > 38)))
UP1 = piece(GO, lambda X, Y: (X >= 29) & (X < 43) & (Y >= 12) & (Y < 26))

UP2 = piece(GO, lambda X, Y: (X >= 29) & (X < 42) & (Y >= 24) & (Y < 41))
GW, GH, GF = 84, 74, 68; GX, GY = 12, 9                                       # GF: the ground
for q in (UP1, UP2):
    ys, xs = np.where(q[..., 3] > 0); a_, b_, c_, d_ = ys.min(), ys.max(), xs.min(), xs.max()
    for y, x, sy, sx in ((a_, c_, 1, 1), (a_, d_, 1, -1), (b_, c_, -1, 1), (b_, d_, -1, -1)): q[y, x] = 0; q[y, x + sx] = 0; q[y + sy, x] = 0; q[y + sy, x + sx, :3] = rgb('28120e')
N1 = noise(80, 80, 3.2, 4)
def stone(P, cx, foot, w, h, tip=0., ramp='gold', seed=0, bottom=True):
    """A boulder on the ground or in the air: a lit cap, a front, a shaded back, a rough foot. tip: heel up or toe up."""
    a = tip * .42; cy = foot - h / 2 + .2; m, u, v = P.ball(cx, cy, w / 2, h / 2, a, 2.7); m &= P.Y < foot + (0 if tip == 0 else 1); n = N1(v * h / 2 + 20 + seed * 7, u * w / 2 + 20); u = u * SIDE[0]
    t = np.where(v < -.42 + .12 * u, np.where(u < .15 + n * .3, 5, 4), np.where(u < -.35 + n * .2, 4, np.where(u < .5 + n * .2, 3.2, 2))); t = np.where((v > .42) & bottom, np.where(n > .25, 3, np.where(n > -.35, 2, 1)), t); return P.put(m, t, ramp)
def thigh(P, cx, cy, ramp): m, u, v = P.ball(cx, cy, 7, 8, 0, 2.6); P.put(m, np.where(v < -.3, 2.4, np.where(u * SIDE[0] < -.1, 2, 1)), ramp)
def golem(i, blink=False):
    P = Page(GW, GH); dy = [2, 2, 1, 0, 2, 2, 1, 0][i]; lag = [2, 2, 1, 0, 2, 2, 1, 0][(i - 1) % 8]; roll = [-1, -1, 0, 1, 1, 1, 0, -1][i]
    x_, up, tp = beat(i + 4, 8, 5, G_, 7); fx = GX + 17 + x_                                                                             # the far arm
    hx, hu, ht = beat(i + 2, 8, 4, G_, 4); thigh(P, GX + 42 + hx * .5, GY + 40 + dy, 'goldfar'); stone(P, GX + 40 + hx, GF - 4 - round(hu), 15, 12, ht, 'goldfar', 3)                             # far hind stump
    ex = GX + 20 + x_ * .4; m, u, v = P.ball(ex, GY + 36 + dy - up * .4, 7.5, 10, 0, 3); P.put(m, np.where(u * SIDE[0] < -.2, 3.4, np.where(v > .4, 1, 2)), 'goldfar'); stone(P, fx, GF - 4 - round(up), 19, 16, tp, 'goldfar', 1)
    nx, nu, nt = beat(i + 6, 8, 4, G_, 4)
    P.patch(BACK, GX, GY + dy); thigh(P, GX + 47 + nx * .5, GY + 40 + dy, 'gold'); stone(P, GX + 46 + nx, GF - 1 - round(nu), 17, 14, nt, 'gold', 5)
    P.patch(HEAD, GX - 1 + (1 if roll > 0 else 0), GY + lag + (1 if i in (0, 4) else 0))
    x_, up, tp = beat(i, 8, 5, G_, 8); fx = GX + 34 + x_; P.patch(UP2, int(round(GX + x_ * .5)), int(round(GY + 1 + dy - up * .45))); stone(P, fx, GF - round(up), 23, 19, tp, 'gold', 0); P.patch(UP1, GX + roll, GY + dy + (roll > 0))
    if i in (0, 4):                                                                                                                      # it comes down hard: grit jumps
        c = GX + (24 if i == 0 else 7); P.dots('9c5c24', (c - 13, GF - 2), (c - 15, GF - 5), (c - 12, GF - 1)); P.dots('dc9834', (c - 14, GF - 2), (c - 11, GF - 4))
    return tidy(P.o, 1)
def front(i):
    """Coming at us: the weight goes from one fist to the other, the head follows late."""
    P = Page(GW, GH); c = GW // 2; dy = [2, 2, 1, 0, 2, 2, 1, 0][i]; lag = [2, 2, 1, 0, 2, 2, 1, 0][(i - 1) % 8]; rock = [-1, -2, -1, 0, 1, 2, 1, 0][i]; late = [-1, -2, -1, 0, 1, 2, 1, 0][(i - 1) % 8]
    for s, k in ((-1, i + 6), (1, i + 2)): b = beat(k, 8, 4, 3, 3); stone(P, c + s * 11 + rock * .5, GF - 11 - round(b[1]) + round(-b[0] * .7), 15, 12, 0, 'goldfar', 3 + s)
    for x, y, r in ((-17, 17, 5), (-11, 11, 6), (-2, 8, 6.4), (7, 10, 6), (15, 16, 5.4), (20, 23, 4.4), (-21, 25, 4)): m, u, v = P.ball(c + x + rock * .6, y + 3 + dy, r, r * .95, 0, 3); P.put(m, np.where(v < -.3, 5, np.where(u < .2, 4, 2.6)) - (y > 15) * .5, 'rock')
    m, u, v = P.ball(c + rock * .5, 34 + dy, 19, 17, 0, 3); P.put(m, np.where(v < -.55, 3.4, np.where(v > .35, 1, 2)), 'gold')
    A = [(-1, i), (1, (i + 4) % 8)]; A.sort(key=lambda t: -beat(t[1], 8, 5, 3, 7)[0] + (beat(t[1], 8, 5, 3, 7)[1] > 0) * 4)
    for s, k in A:
        dp, up, tp = beat(k, 8, 5, 3, 7); fy = GF - 6 - dp - up; fx = c + s * 21 + rock * .4; mid = (28 + dy + fy - 17) / 2 + 6; m, u, v = P.ball(c + s * 20 + rock * .7, mid, 7.4, max(7, (fy - 16 - 26 - dy) / 2 + 5), 0, 3.2); P.put(m, np.where(u * SIDE[0] < -.1, 3.6, np.where(u < .5, 2.8, 2)) - (v > .5), 'gold')
        stone(P, fx, round(fy), 23, 19, 0, 'gold', 0 if s < 0 else 6); m, u, v = P.ball(c + s * 19 + rock, 23 + dy + (rock * s > 0), 9, 8, 0, 3); P.put(m, np.where(v < -.35, 5, np.where(u * SIDE[0] < .2, 4, 2.8)) - (v > .55), 'gold')
        if up == 0:
            for q in (-6, 0, 6): P.o[(np.abs(P.X - fx - q) < .6) & (P.Y > fy - 7) & (P.Y < fy - 2)] = (*rgb('68341a'), 255)                 # knuckles
        if dp == -6 and up == 0: P.dots('9c5c24', (fx + s * 13, fy - 2), (fx + s * 15, fy - 5)); P.dots('dc9834', (fx + s * 14, fy - 3), (fx - s * 13, fy - 1))
    hx, hy = c + late, 24 + lag; m, u, v = P.ball(hx, hy, 11.4, 14.6, 0, 4.2); n = N1(P.Y - hy + 30, P.X - hx + 30); t = np.where(v < -.6, 5, np.where(v < -.12, 3.6, 4)); t = np.where(v > .62, 2.6, t); t = np.where(u > .62, 2, t) + (n > .55) * .8 - (n < -.6) * .8; P.put(m, t, 'gold'); X, Y = P.X - hx, P.Y - hy
    P.o[(np.abs(X) < 9.5) & (np.abs(Y + 4) < .6)] = (*rgb('ffe07c'), 255)
    for s in (-1, 1): e = (np.abs(X - s * 5) < 2.6) & (np.abs(Y + .6) < 2.6); P.o[e] = (*rgb('68341a'), 255); P.o[e & (np.abs(X - s * 5) < 1.6) & (Y < 1.1)] = (*rgb('28120e'), 255); P.dots('f8bc4c', (hx + s * 5, hy))
    P.o[(np.abs(X) < 1.6) & (Y > -2) & (Y < 4)] = (*rgb('f8bc4c'), 255); P.o[(np.abs(X - 1.1) < .6) & (Y > -1) & (Y < 4)] = (*rgb('9c5c24'), 255); P.o[(np.abs(X) < 5) & (np.abs(Y - 7) < .6)] = (*rgb('68341a'), 255)
    return tidy(P.o, 1)
# ---- the teapot crab
TW, TH, TF = 88, 60, 55; TX, TY = 18, 12; TE = St['teapot']
POT = piece(TE, lambda X, Y: ~((X < 9) & (Y > 26)) & ~((X > 42) & (Y > 27)) & ~((Y > 29) & ((X < 21) | (X > 29))) & ((Y > 12) | (X < 14) | (X > 36)))
LID = piece(TE, lambda X, Y: (Y < 14) & (X > 15) & (X < 36)); CL = piece(TE, lambda X, Y: (Y > 28) & (X >= 9) & (X < 22)); CR = piece(TE, lambda X, Y: (Y > 28) & (X >= 29) & (X < 42))
TIPS = [(-3, -8, 0), (-7, -4, 1), (0, 0, 0), (55, -8, 1), (59, -4, 0), (52, 0, 1)]                # where each foot stands: across, how near to us, which three it goes with
def teapot(i):
    P = Page(TW, TH); dy = [0, -1, -2, 0, -1, -2][i]; lidy = [1, -2, -1, 1, -2, -1][i]; tilt = [1, 0, 0, -1, 0, 0][i]
    for far in (1, 0):
        for x, z, k in TIPS:
            if (z < -5) != far: continue
            dx, up, _ = beat(i + 3 * k, 6, 3, 4, 5); side = -1 if x < 20 else 1; hx, hy = TX + (13 if side < 0 else 40) , TY + 27 + dy; ax, ay = TX + x + dx, TF + z - up; kx, ky = ik(hx, hy, ax, ay, 14, 15, side * 1.0 if side > 0 else -1 * -1.0)
            if ky > hy + 2: kx, ky = ik(hx, hy, ax, ay, 14, 15, -side)
            m, A, S, L = P.limb([(hx, hy), (kx, ky), (ax, ay)], [2.8, 2.5, 1.3]); P.put(m, L - .2 - (A > 1.75) * 1.5, 'clayfar' if far else 'clay')
    c1, c2 = [(0, 0), (0, 0), (0, -2), (0, -4), (0, -3), (0, -1)][i], [(0, -4), (0, -3), (0, -1), (0, 0), (0, 0), (0, -2)][i]
    P.patch(POT, TX, TY + dy); m, u, v = P.ball(TX + 26, TY + 13 + dy, 9.5, 2.4 if lidy < 0 else 1.2); P.put(m, 1, 'clay'); P.patch(LID, TX + tilt, TY + dy + lidy)
    for (cx, cy), k in ((c1, 0), (c2, 1)):                                                                                                # the claws: round, a dark cleft where they open
        x, y = TX + (15 if k == 0 else 36) + cx, TY + 36 + dy + cy; m, u, v = P.ball(x, y, 6.6, 5.2, .15 - .3 * k, 2.2); P.put(m, P.lit(u, v, .15 - .3 * k), 'clay'); q = 1 if k == 0 else -1; P.dots('30141c', *[(x + q * a, y + b) for a, b in ((1, 4), (2, 3), (2, 2), (3, 1))]); P.dots('6c1c24', *[(x + q * a, y + b) for a, b in ((3, 2), (3, 3), (4, 1))])
    if i in (1, 4): P.dots('f0ece0', (TX - 2, TY + 6 + dy), (TX - 3, TY + 4 + dy)) if i == 1 else P.dots('f0ece0', (TX - 1, TY + 7 + dy), (TX - 3, TY + 6 + dy), (TX - 4, TY + 3 + dy))
    return P.o
def flat(p, q, z=0., way='left', cx=0, cy=0, sq=.66):
    """From where something is on the ground (p ahead, q to its left) to the picture, which looks down on it at a slant."""
    if way == 'left': return cx - p, cy + q * sq - z
    if way == 'right': return cx + p, cy - q * sq - z
    return cx + q, cy + p * .75 - z                                     # towards us
# ---- the lizard
farside = lambda s, way: way != 'down' and (s < 0) == (way != 'right')
def lizard(i, way='left'):
    G = 4; W, H = (92, 50) if way != 'down' else (56, 84); cx, cy = (40, 27) if way == 'left' else (52, 27) if way == 'right' else (28, 50); P = Page(W, H); f = lambda p, q, z=0.: flat(p, q, z, way, cx, cy); ph = i / 8 * 2 * math.pi
    bend = lambda p: (1.6 if p > 0 else 1.6 + (-p) * .13) * math.sin(ph + p * .085) - (1.6 * math.sin(ph) if False else 0)
    ps = [25, 21, 16, 11, 5, -1, -7, -13, -19, -25, -31, -37, -42]; rs = [2.8, 5., 5.8, 5.6, 7.6, 8.8, 8.2, 6.4, 4.8, 3.8, 2.8, 1.9, 1.]
    legs = [(11, 1, 0), (11, -1, 4), (-10, 1, 4), (-10, -1, 0)]                                       # diagonal pairs go together
    def leg(p, s, k):
        dp, up, _ = beat(i + k, 8, 5, G, 4); dp = -dp; hx, hy = f(p, bend(p) + s * (3.5 if farside(s, way) else 5), 3); ax, ay = f(p + 3 + dp, s * (12.5 if farside(s, way) else 16), up); ex, ey = f(p + dp * .45 - 1, s * (9.5 if farside(s, way) else 12), (3.5 if farside(s, way) else 7) + up * .5); far = (s < 0) == (way != 'right') if way != 'down' else False
        m, A, S, L = P.limb([(hx, hy), (ex, ey), (ax, ay)], [3.8, 3.1, 2.2]); P.put(m, L, 'hidefar' if far else 'hide')
        for t in (-.75, 0, .75):                                                                      # three toes on the ground, closed in the air
            t = t * (1 if up == 0 else .45); u0 = f(p + 3 + dp + 4.4 * math.cos(t), s * (12.5 if farside(s, way) else 16) + 4.4 * math.sin(t), up); m, _, _, L = P.limb([(ax, ay), u0], [1.5, 1.0]); P.put(m, L - .4, 'hidefar' if far else 'hide')
    up_ = [l for l in legs if (l[1] < 0) == (way != 'right')] if way != 'down' else legs
    for l in up_: leg(*l)
    pts = [f(p, bend(p), 3.5) for p in ps]; m, A, S, L = P.limb(pts[::-1], rs[::-1]); arc = A * 6; N = noise(90, 90, 2.6, 3); n = N(arc + 5, S * 7 + 20); t = L + np.where(n > .35, .8, np.where(n < -.45, -.9, 0)); t = np.where((np.abs(S) < .16) & (np.floor(arc / 2.2) % 2 == 0) & (A < 10.5), 5, t); t = np.where((np.abs(S) < .16) & (np.floor(arc / 2.2) % 2 == 1) & (A < 10.5), 2, t); P.put(m, t, 'hide')
    # the head, flat and broad, over the neck
    h0, h1, h2 = f(26, bend(26), 3), f(20, bend(20), 4), f(15, bend(15), 4); m, A, S, L = P.limb([h0, h1, h2], [3.0, 5.4, 5.4]); P.put(m, L + (A > .6) * (A < 1.2) * .5, 'hide')
    for s in (1, -1):
        e = f(20.5, bend(20) + s * 4.2, 6.5); 
        if way != 'down' and (s < 0) == (way != 'right'): e = (e[0], e[1]); P.dots('5c3818', (e[0], e[1]), (e[0] + 1, e[1])); continue
        P.dots('28120e', (e[0], e[1]), (e[0] + 1, e[1]), (e[0], e[1] + 1), (e[0] + 1, e[1] + 1)); P.dots('ffe07c', (e[0], e[1]))
    if way == 'down': P.dots('6a4420', *[f(27, bend(26) + s, 3) for s in (-1.5, 1)])
    else: x, y = f(27, bend(26) + 1, 3.4); P.dots('38220f', (x, y)); P.dots('946430', *[f(q, bend(24) + 3.4, 2.6) for q in (18.5, 19.5, 20.5, 21.5, 22.5, 23.5)]); P.dots('bc8840', *[f(q, bend(18) - .5, 6) for q in (15, 17)])
    for l in legs:
        if l not in up_: leg(*l)
    if way != 'down':                                                                                  # the near side of the body lies over the hips
        pass
    return tidy(P.o)
# ---- the snake: it runs along its own track, so the track lies still on the ground
def snake(i, way='left', G=4):
    W, H = 88, 44; base = 31; lam = 32.; P = Page(W, H); s_ = 1 if way == 'left' else -1; X0 = 20 if way == 'left' else 68
    track = lambda d: 6.4 * math.sin(2 * math.pi * (d + i * G) / lam) * min(1, .55 + d / 30.)          # d: how far behind the head; the wave goes back as fast as the ground
    D = np.arange(7, 66, 1.5); pts = [(X0 + s_ * d, base + track(d)) for d in D]; rs = [min(3.9, 3.1 + d * .05) if d < 38 else 3.9 * max(.16, 1 - ((d - 38) / 23) ** 1.4) for d in D]; far = -1
    arc = np.concatenate([[0], np.cumsum([math.hypot(pts[j + 1][0] - pts[j][0], pts[j + 1][1] - pts[j][1]) for j in range(len(pts) - 1)])])
    m, A, S, L = P.limb(pts, rs); a = np.interp(A, range(len(arc)), arc); b = (a % 11.) / 11.; diamond = np.abs(b - .5) * 2 + np.abs(S) * .55 < .78; t = np.where(diamond, np.where(L > 3.5, 5, np.where(L > 1.9, 4, 3)), np.where(L > 3.4, 3, np.where(L > 2.2, 2, 1))); P.put(m, t, 'snake')
    # the neck lifts off the ground, the head held level and swaying against the wave
    sway = -.35 * track(0) ; nx, ny = X0 + s_ * 7, base + track(7); hx, hy = X0 - s_ * 5, base - 13 + sway * .5; mid = (X0 + s_ * 3, base - 6 + track(3) * .5); m, A, S, L = P.limb([(nx, ny), mid, (hx + s_ * 3, hy + 1)], [3.6, 3.3, 2.9]); q = np.abs(((A * 9) % 9) / 9. - .5) * 2 + np.abs(S) * .4 < .62; P.put(m, np.where(q, np.where(L > 3.2, 5, 4), np.where(L > 3.2, 3, 2)), 'snake')
    m, u, v = P.ball(hx, hy, 6.6, 4.1, 0, 2.2); P.put(m, np.where(v > .45, 2, P.lit(u, v) + .4), 'snake'); e = hx - s_ * 2; P.dots('4a9a92', (hx + s_ * 1, hy - 2), (hx + s_ * 2, hy - 2), (hx + s_ * 3, hy - 1), (hx + s_ * 2, hy - 1)); P.dots('2a1a10', (e, hy - 1), (e, hy), (e - s_, hy)); P.dots('fce890', (e - s_, hy - 1)); P.dots('2a1a10', *[(hx - s_ * k, hy + 2) for k in (3, 4, 5)])
    if i % 8 in (2, 3): L_ = 4 if i % 8 == 2 else 6; P.dots('c03c30', *[(hx - s_ * (6 + k), hy + 1) for k in range(1, L_ - 1)], (hx - s_ * (5 + L_), hy), (hx - s_ * (5 + L_), hy + 2))
    return tidy(P.o, 2)
# ---- the scorpion
def scorpion(i, way='left', G=4):
    W, H = 64, 52; F = 44; s_ = 1 if way == 'left' else -1; cx = 32; P = Page(W, H); dy = [0, -1, 0, 0, -1, 0][i % 6]
    def leg(j, near):
        b = beat(i + 3 * ((j + near) % 2), 6, 3, G, 3); hx = cx + s_ * (-6 + j * 4.2); hy = F - 6 + dy + (0 if near else -7); ax = cx + s_ * (-14 + j * 9.6 + b[0]); ay = F + 2 - b[1] + (0 if near else -14); kx, ky = hx * .35 + ax * .65, min(hy, ay) - (.5 if near else 3.5) - b[1] * .3
        line = P.limb([(hx, hy), (kx, ky), (ax, ay)], [.95, .85, .6])[0]; under = np.roll(line, 1, 1) | line; P.o[under & (P.o[..., 3] == 0)] = (*rgb('2c1018'), 255); P.o[(under & (P.Y > hy + 1)) if near else (under & False), :3] = rgb('2c1018'); P.o[line] = (*rgb('c8604c' if near else '942828'), 255); P.o[line & (P.Y > ay - 2.4)] = (*rgb('641820'), 255)
    for j in range(4): leg(j, 0)
    # the tail comes up from behind and over
    sw = math.sin(i / 6 * 2 * math.pi) * 1.4; T = [(cx + s_ * 9, F - 11 + dy), (cx + s_ * 15.5, F - 15 + dy), (cx + s_ * 18.5, F - 22 + dy), (cx + s_ * (17 + sw * .4), F - 29 + dy), (cx + s_ * (11 + sw * .7), F - 33.5 + dy), (cx + s_ * (5 + sw), F - 32 + dy)]
    for k in range(5): m, A, S, L = P.limb([T[k], T[k + 1]], [3.4 - k * .22, 3.1 - k * .22]); P.put(m, L - (A > .82) * 1.2, 'plum' if k < 2 else 'red')
    x, y = T[5]; m, u, v = P.ball(x, y, 4, 3.3); P.put(m, P.lit(u, v), 'red'); P.dots('2c1018', (x - s_ * 4, y + 2), (x - s_ * 4, y + 3), (x - s_ * 5, y + 4), (x - s_ * 3, y + 3))
    c1, c2 = math.sin(i / 6 * 2 * math.pi), -math.sin(i / 6 * 2 * math.pi)
    def claw(near, c):
        y = F - 9 + dy + (5 if near else -5); ex, ey = cx - s_ * 13, y - 2; hx, hy = cx - s_ * (18 + c * 1.5), y - (1 if near else 0) + (1 if near else 0); m, A, S, L = P.limb([(cx - s_ * 6, F - 10 + dy), (ex, ey), (hx, hy)], [2, 1.9, 2]); P.put(m, L, 'red')
        for q in (-1, 1): op = 2.2 + (c > .5); m, A, S, L = P.limb([(hx, hy), (hx - s_ * 5, hy + q * op), (hx - s_ * 9, hy + q * .9)], [3.1, 2.4, .9]); P.put(m, L - (q > 0) * .7, 'red')
    claw(0, c2)
    for k, (dx, rx, ry) in enumerate(((9, 4.6, 4.3), (5.5, 5.2, 4.9), (1.5, 5.6, 5.3), (-2.5, 5.6, 5.4), (-7, 5.8, 5.2))): m, u, v = P.ball(cx + s_ * dx, F - 10 + dy, rx, ry); P.put(m, P.lit(u, v) - (np.abs(u) > .75) * .4, 'plum')
    P.dots('fce890', (cx - s_ * 9, F - 12 + dy), (cx - s_ * 8, F - 9 + dy)); P.dots('1e1420', (cx - s_ * 10, F - 12 + dy), (cx - s_ * 9, F - 12 + dy))
    for j in range(4): leg(j, 1)
    claw(1, c1); return tidy(P.o)
# ---- the vulture
V = St['vulture']; VB = piece(V, lambda X, Y: ~((X < 30) & (Y > 36)) & ~((Y < 24) & (X < 19 - (Y > 19) * 3)) & ~((X < 24) & (Y < 12)) & ~((X < 17) & (Y > 20))); VH = piece(V, lambda X, Y: (Y < 22) & (X < 19))
def bird(i):
    """Walking left: the head stays where it is while the body comes up to it, then darts ahead."""
    G = 4; W, H, F = 64, 62, 57; OX, OY = 10, 5; P = Page(W, H); dy = [1, 0, -1, 1, 0, -1][i]; hd = [-2, 0, 2, -2, 0, 2][i]; wag = [0, 1, 1, 0, -1, -1][i]
    def leg(k, near):
        dx, up, tp = beat(i + k, 6, 4, G, 6); ax, ay = OX + 24 + dx + (1 if near else -1), F - 3 - up - (0 if near else 3); hx, hy = OX + (25 if near else 23), OY + 34 + dy; kx, ky = ik(hx, hy, ax, ay, 9, 10.5, -1)
        m, A, S, L = P.limb([(kx, ky), (ax, ay)], [1.9, 1.6]); P.put(m, L - (0 if near else 1), 'foot'); m, A, S, L = P.limb([(hx, hy - 2), (kx, ky)], [5, 2.9]); P.put(m, L * .6 + (.5 if near else 0), 'feather')
        c = [(-7, 1.5), (-4.5, 3), (4, 2)] if up == 0 else [(-4, 3.4), (-1, 4.6), (2.5, 3.6)]
        for q in c: m, A, S, L = P.limb([(ax, ay), (ax + q[0], ay + q[1])], [1.7, 1.1]); P.put(m, np.where(A > .72, 1, L - (0 if near else 1)), 'foot')
    leg(3, 0); P.patch(VB, OX, OY + dy); 
    if wag: P.dots('4c2418', (OX + 44, OY + 38 + dy), (OX + 45, OY + 39 + dy + (wag < 0)))
    leg(0, 1)
    m, A, S, L = P.limb([(OX + 20, OY + 24 + dy), (OX + 17 + hd * .5, OY + 18 + dy * .5), (OX + 14 + hd, OY + 14)], [6, 4.4, 3.4]); P.put(m, L - (S < -.55) * 1., 'white'); P.patch(VH, OX + hd, OY); return tidy(P.o, 2)
def flap(i):
    """On the wing, to the left: up, across, down, folded on the way up."""
    W, H = 96, 76; OX, OY = 22, 22; P = Page(W, H); dy = [3, 0, -3, 0][i]; sh = (OX + 25, OY + 20 + dy)
    A0 = [(-62, -128), (-14, -40), (38, 74), (-36, -16)][i]; span = [31, 34, 28, 22][i]
    def wing(near):
        sx, sy = sh[0] + (0 if near else -4), sh[1] - (0 if near else 2); a0, a1 = [math.radians(q) for q in A0]; n = 7
        if i == 0: el = (sx + 5, sy - 13)
        elif i == 1: el = (sx + 9, sy - 7)
        elif i == 2: el = (sx + 8, sy + 9)
        else: el = (sx + 8, sy - 6)
        base = [(-62, -20, -96), (-8, 32, -30), (40, 100, 62), (0, 40, -14)][i]
        for k in range(n):
            u = k / (n - 1); ang = math.radians(base[0] * (1 - u) + (base[2] if False else base[1]) * u) if i != 0 else math.radians(-100 + u * 85); L_ = span * (.98 - .46 * u); ox, oy = el[0] * (1 - u) + (sx + 8) * u, el[1] * (1 - u) + (sy + 4) * u
            if i == 1: ang = math.radians(-28 + u * 62)
            if i == 2: ang = math.radians(112 - u * 78)
            if i == 3: ang = math.radians(-20 + u * 50)
            m, A, S, L = P.limb([(ox, oy), (ox + L_ * .6 * math.cos(ang), oy + L_ * .6 * math.sin(ang)), (ox + L_ * math.cos(ang), oy + L_ * math.sin(ang))], [3.4, 3.6, 1.2]); P.put(m, np.where(np.abs(S) < .2, 3, 2) + (L > 3.6) - (0 if near else 1) - (A > 1.5), 'feather')
        m, A, S, L = P.limb([(sx, sy), el, ((el[0] * 1.5 - sx * .5), (el[1] * 1.5 - sy * .5))], [6, 5, 3]); P.put(m, L * .9 + (1 if near else 0) - 1, 'feather')
    wing(0); P.patch(VB, OX, OY + dy)
    for k in (0, 1): m, A, S, L = P.limb([(OX + 25 + k * 3, OY + 34 + dy), (OX + 32 + k * 3, OY + 38 + dy), (OX + 38 + k * 2, OY + 38 + dy + k)], [2.6, 1.7, 1.2]); P.put(m, L, 'foot')
    m, A, S, L = P.limb([(OX + 20, OY + 24 + dy), (OX + 16, OY + 18 + dy), (OX + 13, OY + 14 + dy)], [5.4, 4.2, 3.4]); P.put(m, L, 'white'); P.patch(VH, OX - 1, OY + dy); wing(1); return tidy(P.o, 2)
# ---- the mummy
def wrapped(L, a, cx, seed=0, k=4.2, lean=.28):
    """Strips of cloth: each a slightly different turn, a dark edge under every one."""
    q = (a + cx * lean) / k + seed; f = q % 1; return np.where(f > .8, L - 1.7, np.where(f < .28, L + .55, L - .1))
M = St['mummy']; MH = piece(M, lambda X, Y: (Y < 31) & (X > 4) & (X < 31)); 
def mummy(i, way='down'):
    G = 4; W, H, F = 64, 72, 66; cx = 32; P = Page(W, H); dy = [1, 1, 0, 0, 1, 1, 0, 0][i]; rock = [1, 1, 0, -1, -1, -1, 0, 1][i]
    if way == 'down':
        # stiff legs: the foot that stands comes back up the screen as the ground does; the other swings round it, straight
        for s, k in sorted([(-1, i), (1, (i + 4) % 8)], key=lambda t: beat(t[1], 8, 5, 3, 3)[0] * -1):
            b = beat(k, 8, 5, 3, 4); fy = F - 9 - b[0] - b[1]; fx = cx + s * (6 + (1.5 if b[1] else 0)); hy = F - 20 + dy; m, A, S, L = P.limb([(cx + s * 5, hy), (fx, fy - 2)], [4.6, 4.2]); P.put(m, wrapped(L, P.Y - fy, P.X * s, s) - (1 if b[1] else 0), 'wrap')
            m, u, v = P.ball(fx + s * .5, fy, 5.6, 3.6); P.put(m, P.lit(u, v) - (1 if b[1] else 0) - (v > .5), 'wrap')
        P.o[F:] = 0
        x0 = cx + rock * .5; t = P.Y - (F - 19 + dy); w = 10.2 + t * .05; m = (np.abs(P.X - x0 + (t + 20) * -.0) < w) & (P.Y > F - 38 + dy) & (P.Y < F - 15 + dy); L = P.lit((P.X - x0) / 12, np.full_like(P.X, -.1)); P.put(m, wrapped(L, P.Y - dy, P.X, 0, 4.4, .22), 'wrap')
        P.patch(MH, int(cx - 18 + (rock if i in (0, 1, 4, 5) else 0)), F - 65 + dy)
        for s, lag in ((-1, 1), (1, 3)):                                                                      # arms held out at us, hands hanging, one beat apart
            hang = [0, 1, 1, 0, -1, -1, 0, 0][(i + lag) % 8]; ax, ay = cx + s * 12.5 + rock * .5, F - 36 + dy; hx, hy = cx + s * 11 + rock, F - 31 + dy + hang; m, A, S, L = P.limb([(ax, ay), (hx, hy)], [4.2, 5.4]); P.put(m, wrapped(L + .5, P.Y - hang, P.X * s, .3, 3.6, .2), 'wrap')
            for q in (-3, 0, 3): m, A, S, L = P.limb([(hx + q, hy + 3), (hx + q + s * .3, hy + 7.5 - abs(q) * .4)], [1.7, 1.2]); P.put(m, L, 'wrap')
        sw = [0, 1, 2, 1, 0, -1, -2, -1][(i - 2) % 8]; P.limb; m, A, S, L = P.limb([(cx + 9, F - 21 + dy), (cx + 11 + sw * .5, F - 15 + dy), (cx + 11 + sw, F - 10 + dy)], [1.6, 1.5, 1.2]); P.put(m, L - .6, 'wrap')
    else:                                                                                                     # to the left
        def leg(k, near):
            dx, up, tp = beat(k, 8, 5, G, 3); hx, hy = cx + (1 if near else -1), F - 21 + dy; ax, ay = cx + dx, F - 5 - up - (0 if near else 1.5); m, A, S, L = P.limb([(hx, hy), (ax, ay)], [4.8, 4]); P.put(m, wrapped(L, P.Y + dx, P.X, near), 'wrap' if near else 'wrapfar')
            m, A, S, L = P.limb([(ax + 1, ay + 1.4), (ax - 5, ay + 2 - (3 * -tp if up == 0 else 2 * tp))], [3.4, 2.7]); P.put(m, L, 'wrap' if near else 'wrapfar')
        def arm(near):
            hang = [0, 1, 1, 0, -1, -1, 0, 0][(i + 2 * near) % 8]; sx, sy = cx + (1 if near else -3), F - 34 + dy; hx, hy = cx - 18 - (0 if near else 2), F - 34 + dy + hang - (0 if near else 2); m, A, S, L = P.limb([(sx, sy), (hx, hy)], [4.2, 3.3]); P.put(m, wrapped(L, P.X, P.Y, near * .4, 4, .3), 'wrap' if near else 'wrapfar')
            m, A, S, L = P.limb([(hx, hy), (hx - 4, hy + 1), (hx - 6, hy + 5)], [3, 2.4, 1.3]); P.put(m, L, 'wrap' if near else 'wrapfar')
        arm(0); leg((i + 4) % 8, 0); leg(i, 1)
        m, A, S, L = P.limb([(cx - rock * .4, F - 37 + dy), (cx, F - 29 + dy), (cx + 1, F - 21 + dy)], [7, 7.6, 7]); P.put(m, wrapped(L, P.Y - dy, P.X, 0, 4.4, .25), 'wrap')
        hx, hy = cx - 1 + (rock > 0) * -1, F - 49 + dy; m, u, v = P.ball(hx, hy, 12, 12.4, 0, 2.3); L = P.lit(u, v); P.put(m, wrapped(L, P.Y - hy, P.X - hx, .2, 4.3, -.16), 'wrap')
        q = m & (np.abs(P.Y - hy - 1.5 + (P.X - hx) * .06) < 2.6) & (P.X < hx + 2) & (P.X > hx - 11); P.o[q, :3] = rgb('1c1418'); P.dots('f8c858', (hx - 7, hy + 1), (hx - 6, hy + 1), (hx - 6, hy + 2)); 
        arm(1); sw = [0, 1, 2, 1, 0, -1, -1, 0][(i - 1) % 8]; m, A, S, L = P.limb([(hx + 10, hy + 6), (hx + 14, hy + 10 + sw), (hx + 18, hy + 9 + sw * 2)], [1.7, 1.6, 1.2]); P.put(m, L - .4, 'wrap')
    return tidy(P.o, 2)
# ---- people
def merchant():
    import minifig as M, minicast as C
    """The sand merchant coming towards us: a wide, rolling step under a long coat. Boots, coat tails, scales and the tail of his turban each on their own beat."""
    o = C.make('sand'); o = np.concatenate([np.zeros_like(o[:, :4]), o, np.zeros_like(o[:, :4])], 1); H, W = o.shape[:2]; Y, X = np.mgrid[:H, :W]; hem = 74; up = o.copy(); up[hem + 1:] = 0
    tail = (X >= 49) & (Y >= 36) & (Y < 74) & ~((X < 54) & (Y > 53) & (Y < 65)); tail &= ~((X < 50) & (Y > 44) & (Y < 54)); scale = (X < 30) & (Y > 55); scale &= ~((X > 27) & (Y > 64)); out = []
    for i in range(8):
        a = np.zeros_like(o); hip = M.HIP[i]; late = M.HIP[(i - 1) % 8]; later = M.HIP[(i - 2) % 8]
        for s, f in sorted([(-1, i), (1, (i + 4) % 8)], key=lambda t: M.TOWARD[t[1]][1]):
            yc, yb, air = M.TOWARD[f]; yb += 3; cx = 38 + s * 7 - (s < 0) + (0 if air else 0) - s * (1 if air else 0); dim = 1 if air else 0
            for y in range(hem - 6, yb - 5): M.bar(a, y, cx - 4, cx + 4, 'd58e35', 'b87d49', 'b87d49', '8c5a34' if not dim else '6c4428', edge='K')
            for q, y in enumerate(range(yb - 6, yb + 1)):
                wd = [3, 4, 4, 5, 5, 6, 5][q]; col = [('B', 'B', 'b'), ('t', 'B', 'b'), ('B', 'b', 'b'), ('t', 'B', 'b'), ('t', 'B', 'b'), ('B', 'b', 'K'), ('K',)][q]; col = [('b', 'b', 'K')] [0] if dim and q < 6 else col; M.bar(a, y, cx - wd - (s < 0) * (q > 2), cx + wd + (s > 0) * (q > 2), *col, edge='K')
        b = up.copy(); t_, sc = b.copy(), b.copy(); t_[~tail] = 0; sc[~scale] = 0; b[tail | scale] = 0; b[60:hem + 1] = M.slid(b, 60, hem + 1, hip)[60:hem + 1]; b[hem - 3:hem + 1] = M.slid(b, hem - 3, hem + 1, late - hip)[hem - 3:hem + 1]
        # the turban's tail swings from its top: the lower, the later and the further
        t2 = np.zeros_like(t_); 
        for y in range(36, 74): dx = 0 if y < 44 else late if y < 58 else late + later; t2[y] = np.roll(t_[y], dx, 0)
        s2 = np.roll(sc, (1 if M.BOB[(i - 1) % 8] > M.BOB[i] else 0, -late), (0, 1)); q = np.zeros_like(o)
        for l in (t2, b, s2): m = l[..., 3] > 0; q[m] = l[m]
        gap = (o[..., 3] > 0) & (q[..., 3] == 0) & (Y > 40) & (Y < hem) & (X > 26) & (X < 54); q[gap] = (76, 40, 26, 255)
        d = M.BOB[i]; r = np.zeros_like(q); r[d:] = q[:H - d]; m = r[..., 3] > 0; a[m] = r[m]; out.append(a)
    return out

# ---- all of them, with their cards
def right(f, *a):
    facing(-1)
    try: return f(*a)[:, ::-1].copy()
    finally: facing(1)
#        name        how it's drawn                 frames step way      middle  ground  squares
ALL = [('golem-left', golem, 8, 5, 'left', GX + 34, GF, (2, 1)), ('golem-down', front, 8, 3, 'down', GW // 2, GF - 3, (2, 1)), ('teapot-crab-left', teapot, 6, 4, 'left', TX + 26, TF + 1, (2, 1)),
       ('scorpion-left', scorpion, 6, 4, 'left', 32, 47, (1, 1)), ('snake-left', snake, 8, 4, 'left', 44, 42, (2, 1)), ('lizard-left', lizard, 8, 4, 'left', 44, 42, (2, 1)), ('lizard-down', lambda i: lizard(i, 'down'), 8, 3, 'down', 28, 72, (1, 2)),
       ('vulture-left', bird, 6, 4, 'left', 34, 56, (1, 1)), ('vulture-fly-left', flap, 4, 6, 'left', 48, 74, (1, 1)), ('mummy-left', lambda i: mummy(i, 'left'), 8, 4, 'left', 32, 66, (1, 1)), ('mummy-down', mummy, 8, 3, 'down', 32, 64, (1, 1))]
def frames():
    """name -> (frames on one canvas, card)"""
    out = {}
    for n, f, k, step, way, ax, ay, foot in ALL:
        out[n] = [f(i) for i in range(k)], dict(ax=ax, ay=ay, foot=foot, step=step, way=way, of=k)
        if way == 'left': F = [right(f, i) for i in range(k)]; out[n.replace('left', 'right')] = F, dict(ax=F[0].shape[1] - ax, ay=ay, foot=foot, step=step, way='right', of=k)
    out['sand-merchant-down'] = merchant(), dict(ax=38, ay=83, foot=(1, 1), step=4, way='down', of=8); return out
def slip(F, c):
    """How far a planted foot is off the spot of ground it came down on, in dots: the worst over the walk. Feet are where the drawing meets the ground in two frames running."""
    dx, dy = dict(left=(c['step'], 0), right=(-c['step'], 0), down=(0, -c['step']))[c['way']]; bad = seen = 0; n = len(F)
    for i in range(n):
        a, b = F[i], F[(i + 1) % n]; m = a[..., 3] > 0; low = m & ~(np.roll(m, -1, 0)) & (np.mgrid[:m.shape[0], :m.shape[1]][0] >= np.where(m.any(1))[0].max() - (1 if c['way'] != 'down' else 0)); best = 9
        for e in range(0, 5):
            for u in ([0] if e == 0 else [-e, e]):
                ox, oy = (dx + u, dy) if c['way'] != 'down' else (dx, dy + u); q = np.roll(low, (oy, ox), (0, 1)); hit = (q & (b[..., 3] > 0) & ~np.roll(b[..., 3] > 0, -1, 0)).sum() / max(1, low.sum())
                if hit > .6: best = min(best, e)
        if best < 9: bad = max(bad, best); seen += 1
    return bad, seen
if __name__ == '__main__':
    A = frames(); import truedots
    if 'check' in sys.argv:
        for n, (F, c) in A.items(): print('%-20s %d frames, foot off by %d dots in %d steps measured, dots %.2f' % (n, len(F), *(slip(F, c) if 'fly' not in n else (0, 0)), max(truedots.worst(f)[0] for f in F)))
    S = Sheet()
    for n, (F, c) in A.items():
        for i, f in enumerate(F): c_ = dict(c); S.add('%s-%d' % (n, i), f, **c_)
    S.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pieces', 'desert-walkers'), 1100)

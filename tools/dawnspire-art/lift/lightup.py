"""The last pass over a fight's place: where its light comes from, what that light falls on, and what stands in the way of it.
Every dot is on the palette already, so light is a step up its own colour's ramp and shade a step down, in a check. Same camera as ground.py."""
import numpy as np
from scipy import ndimage as nd
from palette import RAMPS, rgb, _l
from ground import HC, FAR, WALL, W_, H_, LINE, world, at, bay, tones
_c = {tuple(c): (r, i) for r, v in RAMPS.items() for i, c in enumerate(rgb(v))}
_n = list(RAMPS); _P = {r: rgb(v) for r, v in RAMPS.items()}
key = lambda o: (o[..., 0].astype(int) << 16) | (o[..., 1].astype(int) << 8) | o[..., 2]
_K = {(int(c[0]) << 16) | (int(c[1]) << 8) | int(c[2]): v for c, v in _c.items()}
def steps(o, f, m=None):
    """f: how many tones lighter (or darker) each dot gets."""
    f = np.broadcast_to(f, o.shape[:2]); k = key(o); u, inv = np.unique(k, return_inverse=True); inv = inv.reshape(k.shape); q = o.copy(); b = bay(*k.shape); n = np.floor(f + b).astype(int)
    for j, c in enumerate(u):
        if int(c) not in _K: continue
        r, i = _K[int(c)]; w = (inv == j) & (n != 0) & (o[..., 3] > 0)
        if m is not None: w &= m
        if w.any(): P = _P[r]; q[w, :3] = P[np.clip(i + n[w], 0, len(P) - 1)]
    return q
WARM = dict(slate='stone', stone='sand', blue='slate', moss='leaf', plum='rose', wood='gold', sand='gold')
MOON = dict(stone='slate', sand='stone', wood='stone', leaf='moss', gold='sand', red='plum', slate='blue')
def turned(o, f, to=WARM):
    """The colour of the light: f of the dots go over to the warmer (or colder) ramp, at the same lightness."""
    f = np.broadcast_to(f, o.shape[:2]); k = key(o); q = o.copy(); w0 = (f > bay(*k.shape)) & (o[..., 3] > 0)
    for c in np.unique(k[w0]):
        if int(c) not in _K: continue
        r, i = _K[int(c)]
        if r not in to: continue
        P = _P[to[r]]; L = _l(P)[:, 0]; l = _l(np.array([[c >> 16, (c >> 8) & 255, c & 255]]))[0, 0]; q[w0 & (k == c), :3] = P[np.abs(L - l).argmin()]
    return q
def pool(o, x, y, r, f=1.6, warm=.9, flat=1., to=WARM):
    """The light round a lamp, and how it dies away. flat: under 1 when it lies on the floor."""
    Y, X = np.mgrid[0:H_, 0:W_]; d = np.hypot((X - x) / r, (Y - y) / (r * flat)); v = np.clip(1 - d, 0, 1) ** 1.2; return turned(steps(o, v * f), v * warm, to)
def shade(o, m, f=-1.):
    q = steps(o, np.where(m, f, 0) if np.isscalar(f) else f * m); return q
def column(o, x, base=374, top=110, w=20, ramp='stone', k=(1, 6), side=-1, flutes=True, cap=8, dim=.1, shadow=16):
    """A round pillar in front of the wall: lit on one side, a base, a head, and its shadow on the wall behind it."""
    P = _P[ramp][k[0]:k[1]]; n = len(P); s = np.zeros(o.shape[:2]); X = np.arange(W_)[None]; Y = np.arange(H_)[:, None]; a = (X - x) * -side; on = (Y >= top) & (Y <= base); s = np.where(on & (a > w / 2) & (a < w / 2 + shadow), -1.35 * (1 - (a - w / 2) / (shadow + 4)), 0); o = steps(o, s)
    def bit(y0, y1, hw, lift=0.):
        x0, x1 = max(0, int(x - hw)), min(W_, int(x + hw) + 1)
        if x0 >= x1 or y1 <= y0: return
        xx = np.arange(x0, x1); u = np.clip((xx - x) / (hw + .5), -1, 1); ang = np.arcsin(u); v = .5 + .46 * np.cos(ang - side * .95) - .12 * (np.abs(u) > .9)
        if flutes and y1 - y0 > 20: v = v + .09 * np.cos(ang * 9)
        yy = np.arange(y0, y1)[:, None]; V = np.broadcast_to(v[None] + lift - dim * np.clip((base - yy) / 150, 0, 1.6), (y1 - y0, len(xx))).copy(); V += (np.random.default_rng(int(x) + y0).random(V.shape) - .5) * .05; t = np.clip(np.floor(V * n + (bay(H_, W_)[y0:y1, x0:x1] - .5) * .55), 0, n - 1).astype(int); o[y0:y1, x0:x1, :3] = P[t]; o[y0:y1, x0:x1, 3] = 255; o[y0:y1, [x0, x1 - 1], :3] = _P[ramp][0]
    hw = w / 2; bit(top + 10, base - 10, hw)
    for y in range(base - 10 - 44, top + 14, -44): o[y, max(0, int(x - hw)):int(x + hw) + 1, :3] = _P[ramp][k[0]]   # where one drum sits on the next
    bit(base - 10, base - 6, hw + 2, .06); bit(base - 6, base + 1, hw + 4, .02); bit(top + 7, top + 10, hw + 2, .04); bit(top, top + 7, hw + 4, .1)
    for y in (base - 10, base - 6, top + 7): o[y, max(0, int(x - hw - 3)):int(x + hw + 4), :3] = _P[ramp][k[0]]
    return o
def arch(o, x0, x1, y, ramp='stone', k=(1, 6), thick=9, point=1.12, side=-1, deep=-.9):
    """A rib from one pillar to the next, stone by stone. What's above it is further into the dark; what's under it is set back, so it's in shade along the edge."""
    P = _P[ramp][k[0]:k[1]]; n = len(P); X = np.arange(W_)[None]; Y = np.arange(H_)[:, None]; cx, R_ = (x0 + x1) / 2, (x1 - x0) / 2; off = R_ * (point - 1); r = R_ + off; dx = X - np.where(X < cx, cx + off, cx - off); d = np.hypot(dx, Y - y); inside = (X >= x0) & (X <= x1); up = Y <= y
    rib = inside & up & (d <= r) & (d > r - thick); above_ = inside & up & (d > r); under = inside & up & (d <= r - thick) & (d > r - thick - 9); o = steps(o, np.where(above_, deep, 0) + np.where(under, -1.2 * (1 - (r - thick - d) / 11), 0)); an = np.degrees(np.arctan2(y - Y, dx)); st = np.floor(an / (620 / r)); v = .5 + .3 * ((d - (r - thick)) / thick - .5) - side * -.16 * dx / r + (np.random.default_rng(3).random(400)[(st.astype(int) + 200) % 400] - .5) * .2 - .1 * np.clip((y - Y) / 60, 0, 1)
    t = np.clip(np.floor(v * n + (bay(H_, W_) - .5) * .5), 0, n - 1).astype(int); o[rib, :3] = P[t[rib]]; gap = rib & (np.abs(an / (620 / r) - st - .5) > .47); o[gap, :3] = _P[ramp][k[0]]; e = rib & ((d > r - 1) | (d < r - thick + 1)); o[e, :3] = _P[ramp][max(0, k[0] - 1)]; return o
def sunpatch(o, xw, half, z0=560, z1=330, slant=.42, f=1.5, warm=.75, bars=True, cx=640, to=WARM, wall=660, round_=True):
    """What a window (its middle at xw on the wall, half as wide as half says) lays on the floor in front of it, its bars and all."""
    X, Z, d = world(cx=cx); Xw = (xw - cx) * HC / WALL; hw = half * HC / WALL; u = X - Xw - slant * (wall - Z); m = (np.abs(u) < hw) & (Z < z0) & (Z > z1); zz = (Z - z1) / (z0 - z1)
    if round_: m &= ~((zz < .22) & (np.hypot(u / hw, (zz - .22) / .22) > 1))
    if bars: m &= ~((np.abs(u) < 2.4) | (np.abs(zz - .62) < .035))
    F = np.zeros(o.shape[:2]); F[LINE:] = m * (1 - .25 * zz); return turned(steps(o, F * f), F * warm, to)
def shaft(o, pts, f=.5, warm=.2, to=WARM):
    from move import poly
    m = poly(o.shape, *pts); Y = np.arange(H_)[:, None]; y0, y1 = min(p[1] for p in pts), max(p[1] for p in pts); v = m * (1 - .55 * np.clip((Y - y0) / max(1, y1 - y0), 0, 1)); return turned(steps(o, v * f), v * warm, to)
def cast(o, x, d, w, h, skew=.6, f=-1.2, soft=3):
    """The shadow of something h tall and w wide that stands at column x, d rows below the horizon: it lies along the ground, away from the light."""
    yy, xx = np.mgrid[0:H_, 0:W_]; b = LINE + d; long = h * abs(skew); sg = 1 if skew > 0 else -1; t = (xx - x) * sg / max(1, long); rise = -t * h * .16; m = (t > -w / 2 / max(1, long)) & (t < 1) & (np.abs(yy - b - rise) < np.maximum(1.5, w * .17 * (1 - .4 * t.clip(0, 1)))); g = np.clip(1.15 - t.clip(0, 1), 0, 1); return steps(o, np.where(m & (yy > LINE), f * g, 0))
def corners(o, f=-1.1, half=250, low=0):
    """Darker out to the sides and overhead, so the eye stays where the fighting is."""
    Y, X = np.mgrid[0:H_, 0:W_]; v = np.clip((np.abs(X - 640) - half) / 160, 0, 1) * .8 + np.clip((LINE - 130 - Y) / 90, 0, 1); v = np.where(Y > LINE + 60, v * .7 + np.clip((Y - LINE - 175) / 120, 0, .8) * low, v); return steps(o, v * f)
def beam_ceiling(o, y=150, ramp='wood', gap=80, k=(0, 3)):
    """Timbers across the top, their ends toward you."""
    P = _P[ramp]; o = o.copy(); Y0 = y
    for x in range(0, W_ + gap, gap):
        a, b = max(0, x - 9), min(W_, x + 9); o[:Y0 + 16, a:b, :3] = P[k[0] + 1]; o[Y0 + 13:Y0 + 16, a:b, :3] = P[k[0]]; o[:Y0 + 13, a:a + 2, :3] = P[k[0] + 2]; o[:Y0 + 13, b - 3:b, :3] = P[k[0]]
    o[Y0:Y0 + 9, :, :3] = P[k[1] - 1]; o[Y0:Y0 + 2, :, :3] = P[k[1]]; o[Y0 + 7:Y0 + 9, :, :3] = P[k[0]]; m = np.zeros((H_, W_)); m[Y0 + 9:Y0 + 24] = np.linspace(-1.6, 0, 15)[:, None]; return steps(o, m)

DO = {}
def place(f): DO[f.__name__.replace('_', '-')] = f; return f
S = 57   # what stages.py hangs on a wall at row y ends up at y + S, since the wall's foot is a little below the horizon
FOOT_ = LINE + WALL
@place
def great(o):
    """The home castle: afternoon sun through the tall windows, falling across the floor to the right."""
    for x in range(-560, 561, 160): o = arch(o, 640 + x - 80, 640 + x + 80, 250, 'stone', (2, 7), 10, 1.06)
    for x in range(-560, 561, 160): o = shaft(o, [(640 + x - 68, 304), (640 + x - 46, 304), (640 + x + 20, 470), (640 + x - 26, 470)], .5, .25)
    for x in range(-640, 641, 160): o = column(o, 640 + x + 80, FOOT_, 242, 20, 'stone', (2, 7), side=-1)
    for x in range(-560, 561, 160):
        for d_ in (-57, 57): o = sunpatch(o, 640 + x + d_, 13, 500, 320, .3, 1.2, .6)
    return corners(o, -1., 240, .8)
@place
def vault(o):
    """The cellar: no daylight, only the candles, so it's bright by them and black between."""
    o = steps(o, -.45); o = beam_ceiling(o, 236, 'wood', 84)
    for x in (-420, -168, 178, 430): o = column(o, 640 + x, FOOT_, 246, 26, 'slate', (0, 5), side=1 if x in (-420, 178) else -1, flutes=False)
    for x, y in ((-190, 392), (60, 390), (230, 396), (-400, 396), (480, 396)): o = pool(o, 640 + x, y + S - 14, 78, 1.6, .7); o = pool(o, 640 + x, y + S + 16, 140, 1.2, .5, .34)
    return corners(o, -1.1, 230, .9)
@place
def spire(o):
    """The wizard's library: cold light from above, warm by the two torches."""
    for a, b in ((-399, -231), (231, 399), (399, 567), (-567, -399)): o = arch(o, 640 + a, 640 + b, 232, 'slate', (1, 6), 9, 1.02)
    for x in (-567, -399, -231, 231, 399, 567): o = column(o, 640 + x, FOOT_, 224, 20, 'slate', (1, 6), side=1 if x < 0 else -1)
    o = arch(o, 640 - 84, 640 + 84, 330, 'slate', (1, 6), 9, 1.06)
    for x in (-84, 84): o = column(o, 640 + x, FOOT_, 322, 14, 'slate', (1, 6), side=-1 if x < 0 else 1, flutes=False)
    for x in (-150, 150): o = pool(o, 640 + x, 262 + S, 84, 1.4, .8); o = pool(o, 640 + x * 1.1, 456, 150, 1., .5, .3)
    return corners(o, -1.1, 230, .8)
@place
def wall(o):
    """Old halls: a torch on every pillar."""
    for x in range(-540, 541, 120): o = arch(o, 640 + x - 54, 640 + x + 54, 300, 'slate', (0, 5), 9, 1.02, deep=-.8)
    for x in range(-600, 601, 120): o = pool(o, 640 + x, 316 + S, 52, 1.2, .8); o = pool(o, 640 + x, FOOT_ + 18, 84, 1., .6, .34)
    return corners(o, -1.1, 230, .9)
@place
def temple_wardens(o):
    for a, b in ((-440, -250), (250, 440)): o = arch(o, 640 + a, 640 + b, 236, 'slate', (0, 5), 10, 1.02)
    for x in (-440, -250, 250, 440): o = column(o, 640 + x, FOOT_, 228, 24, 'slate', (0, 5), side=1 if x < 0 else -1, flutes=False)
    B = dict(MOON, slate='blue'); o = pool(o, 640, 244 + S, 130, 1.3, .6, 1, B); o = pool(o, 640, 480, 190, 1.2, .5, .36, B); return corners(o, -1.2, 220, .9)
def _temple(o, ramp, k, glow_, to=WARM, warm=.7, base=FOOT_):
    for x in range(-480, 481, 160): o = arch(o, 640 + x - 80, 640 + x + 80, 236, ramp, k, 10, 1.05)
    for x in range(-560, 561, 160): o = column(o, 640 + x, base, 226, 24, ramp, k, side=1 if x < 0 else -1)
    o = pool(o, 640, 244 + S, 100, 1., warm * .6, 1, to)
    for x, y in glow_: o = pool(o, 640 + x, y, 66, 1.3, warm, 1, to); o = pool(o, 640 + x, FOOT_ + 26, 110, .9, warm * .7, .32, to)
    return o
def torches(o, xs, y):
    from stages import TORCH
    t = TORCH(); k = t[..., 3] > 0
    for x in xs: a, b = y - t.shape[0], 640 + x - t.shape[1] // 2; o[a:a + t.shape[0], b:b + t.shape[1]][k] = t[k]
    return o
@place
def temple_desert(o):
    """Buried long ago: the sun gets in through one hole in the roof and lands on the floor."""
    o = steps(o, -.6); xs = range(-560, 561, 160); o = _temple(o, 'sand', (0, 6), [(x, 360) for x in xs]); o = torches(o, xs, 380); o = shaft(o, [(500, 100), (570, 100), (760, 512), (560, 512)], .7, .2); Y, X = np.mgrid[0:H_, 0:W_]; e = np.hypot((X - 660) / 108, (Y - 502) / 34); o = steps(o, np.where(e < 1, 1.4, np.where(e < 1.14, .6, 0)) * (Y > LINE + 60)); return corners(o, -1.2, 220, .9)
@place
def temple_seaside(o):
    """The light comes up off the water."""
    B = dict(moss='slate', slate='blue'); o = _temple(o, 'moss', (0, 5), [], B, .4, FOOT_); Y, X = np.mgrid[0:H_, 0:W_]; n = np.sin(X / 9. + 3 * np.sin(Y / 13.)) + np.sin(Y / 8. + 2.4 * np.sin(X / 21.)); web = (np.abs(n) < .26) & (Y < FOOT_ - 2) & (Y > 280); o = steps(o, np.where(web, 1.1 * np.clip((Y - 280) / 130, 0, 1), 0)); o = pool(o, 640, 486, 300, 1.1, .3, .2, dict(moss='slate')); return corners(o, -1.1, 230, .8)
@place
def temple_field(o):
    """A thousand candles along the foot of the wall."""
    o = steps(o, -.5); o = _temple(o, 'wood', (0, 6), []); Y, X = np.mgrid[0:H_, 0:W_]; v = np.clip(1 - np.abs(Y - 446) / np.where(Y < 446, 110, 90), 0, 1); o = turned(steps(o, v * 1.4), v * .4); return corners(o, -1.1, 230, .9)
@place
def temple_forest(o):
    """Moonlight and the four stone lanterns."""
    o = pool(o, 640, 490, 200, 1.1, .0, .42); return corners(o, -.9, 230, .8)
@place
def blue(o):
    """The cave: the crystals are the only light there is."""
    o = steps(o, -.4)
    for x, y in ((-140, 384), (-190, 392), (210, 388), (236, 396), (360, 390), (-520, 394), (430, 396), (-260, 398)): o = pool(o, 640 + x, y + S - 24, 66, 1.2, 0); o = pool(o, 640 + x, y + S + 12, 150, 1.1, 0, .34)
    o = pool(o, 640, 500, 170, 1., 0, .3); return corners(o, -1.1, 230, .9)
@place
def roof(o):
    """Moon to the left of the tower, two fires on the wall."""
    for x in (-233, 231): o = pool(o, 640 + x, 392, 60, 1.2, .7); o = pool(o, 640 + x, 450, 140, 1.2, .6, .36)
    Y, X = np.mgrid[0:H_, 0:W_]; v = np.clip(1 - np.hypot((X - 600) / 230, (Y - 500) / 70), 0, 1) * (Y > FOOT_); o = steps(o, v * 1.1); return corners(o, -.9, 240, .9)
def clouds(o, seed, f=-1.1, lo=.6, y0=30):
    """Shadows of clouds lying on the land."""
    X, Z, d = world(); n = at(seed, X, Z, 420) * .8 + at(seed + 1, X, Z, 90) * .2; F = np.zeros((H_, W_)); F[LINE:] = np.clip((n - lo) / .08, 0, 1) * (d > y0) * (1 - .8 * np.exp(-((X * d / HC / 200) ** 2 + ((d - 112) / 40) ** 2))); return steps(o, F * f)
@place
def arches(o):
    """The deep wood: sun through the leaves from the upper right, in patches on the path."""
    X, Z, d = world(); n = at(81, X, Z, 90) * .75 + at(82, X, Z, 24) * .25; F = np.zeros((H_, W_)); F[LINE:] = np.clip((n - .56) / .05, 0, 1) * (d > 64) * np.clip(1.3 - np.abs(X) / 330, 0, 1); o = turned(steps(o, F * 1.3), F * .12); o = corners(o, -.9, 230, .8)
    for x, w in ((560, 26), (640, 40), (730, 22)): o = shaft(o, [(x + 170, 170), (x + 170 + w, 170), (x + w - 40, 490), (x - 60, 490)], .5, .05)
    return o
@place
def barley(o):
    """Open fields: high sun from the left, cloud shadows, the oak's shade lying to its right."""
    Y, X = np.mgrid[0:H_, 0:W_]; from_ = np.hypot((X - 505) / 74, (Y - LINE - 42) / 11) + .12 * np.sin(X / 7.) + .1 * np.sin(X / 3.1); o = steps(o, np.where((from_ < 1) & (Y > LINE + 22), -1.4, 0)); return corners(clouds(o, 91), -.7, 260, .8)
@place
def hedges(o):
    for x, y in ((-74, 74), (70, 70), (-215, 84), (208, 82), (-400, 78), (420, 80)): o = cast(o, 640 + x, y, 6, 21 * 1.4, 1.1, -1.4)
    return corners(clouds(o, 93), -.7, 260, .8)
@place
def dunes(o):
    """Noon: short hard shadows to the right of everything."""
    for x, y, w, h in ((-78, 30, 58, 40), (-196, 40, 76, 66), (-150, 54, 104, 58), (262, 44, 84, 56), (330, 58, 110, 72), (-330, 48, 100, 60), (-520, 60, 120, 78), (470, 46, 90, 62), (590, 58, 112, 70)): o = cast(o, 640 + x + w // 2 - 2, y, h * .5, h, .6, -1.4)
    o = cast(o, 640 + 160, 63, 24, 90, .8, -1.4); X, Z, d = world(); wv = np.sin(X / 90 + Z / 46 + 5 * at(94, X, Z, 260)); F = np.zeros((H_, W_)); F[LINE:] = np.clip(wv - .3, 0, 1) * -1.1 * (d > 80) * (1 - .7 * np.exp(-((X * d / HC / 190) ** 2 + ((d - 112) / 34) ** 2))); return corners(steps(o, F), -.6, 260, .8)
@place
def shore(o):
    """Morning by the sea. The bank ends in grass against the sky, and the hut keeps the sun off the sand beside it."""
    air = o[..., 3] == 0; first = np.where(air.all(0), H_, np.argmax(~air, 0)); t = first.min(); X = np.arange(W_); flat = (first <= t + 1); n = 5 + 5 * np.sin(X / 31.) + 3 * np.sin(X / 11. + 1); o = o.copy()
    run = nd.binary_closing(flat, np.ones(9)); ends = nd.distance_transform_edt(run)
    for x in np.where(run)[0]:
        c = int(n[x] + 26 * np.clip(1 - ends[x] / 60, 0, 1) ** 2); o[t:t + c, x] = 0; j = t + c
        if o[j, x, 3]: o[j:j + 2, x, :3] = rgb('a4ba7a' if x % 5 else '7c9c5c')[0]; o[max(0, j - (x * 7 % 4) + 1):j, x] = [*rgb('7c9c5c')[0], 255]
    o = cast(o, 540, 60, 30, 40, 1., -1.2); return corners(clouds(o, 95, -.9), -.6, 260, .8)
@place
def hill(o):
    """Night, and a lamp every few steps up to the door."""
    for x, y in ((-78, 80), (76, 76), (-215, 92), (212, 90), (-400, 84), (420, 86)): o = pool(o, 640 + x, LINE + y - 14, 34, 1.1, .7); o = pool(o, 640 + x, LINE + y + 5, 112, 1.4, .35, .3)
    return corners(o, -.9, 250, .9)
def seams(o, n=26):
    """A flat sky that stops at a line comes apart into what's under it instead."""
    k = key(o) * (o[..., 3] > 0); o = o.copy(); b = bay(*k.shape); df = [0] + [float((k[y] != k[y - 1]).mean()) for y in range(1, k.shape[0])]
    for y in range(6, min(LINE, k.shape[0] - n)):
        if df[y] > .55 and max(df[max(1, y - 4):y]) < .3:
            for j in range(n): m = (b[y + j] > (j + .5) / n) & (o[y + j, :, 3] > 0) & (o[y - 1, :, 3] > 0); o[y + j, m] = o[y - 1, m]
    return o
def air(o):
    """A sky whose colours run into each other all the way down, eight by eight dots of checker between every two, and the clouds left as they were drawn."""
    from scipy import ndimage as nd
    k = key(o); h, w = k.shape; rows = o[..., :3].astype(float); bg = np.zeros((h, w), bool); line = np.zeros((h, 3))
    for y in range(h):
        u, n = np.unique(k[y], return_counts=True); i = n.argsort()[::-1]; top = u[i[0]]; two = [top] + [u[j] for j in i[1:3] if n[j] > w * .16]; m = np.isin(k[y], two); bg[y] = m; line[y] = rows[y][m].mean(0)
    line = nd.gaussian_filter1d(nd.median_filter(line, (9, 1), mode='nearest'), 13, axis=0, mode='nearest')
    # the colours it's made of, in order, and how far between two of them each row is
    u, n = np.unique(k[bg], return_counts=True); u = u[n > bg.sum() * .012]; P = np.stack([u >> 16 & 255, u >> 8 & 255, u & 255], 1).astype(float); T = np.tile((np.array(B8) + .5) / 64, (h // 8 + 1, w // 8 + 1))[:h, :w]; out = o.copy()
    best = []
    for y in range(h):
        c = line[y]; e = (9e9, 0, 0, 0)
        for a in range(len(P)):
            for b in range(len(P)):
                d = P[b] - P[a]; q = (d * d).sum(); t = 0 if a == b else float(np.clip(((c - P[a]) * d).sum() / q, 0, 1)); r = ((c - P[a] - t * d) ** 2).sum() + .012 * q
                if r < e[0]: e = (r, a, b, t)
        best.append(e[1:])
    paint = np.stack([np.where(T[y][:, None] < best[y][2], P[best[y][1]], P[best[y][0]]) for y in range(h)]).astype(np.uint8)
    near = nd.binary_dilation(~nd.binary_opening(bg, np.ones((3, 3))) & ~bg, iterations=1); out[..., :3] = np.where(bg[..., None], paint, o[..., :3]); return out
B8 = np.array([[0]]);
for _ in range(3): B8 = np.block([[4 * B8, 4 * B8 + 2], [4 * B8 + 3, 4 * B8 + 1]])
def lit(name, o): return DO[name](o.copy()) if name in DO else o
if __name__ == '__main__':
    import sys
    from PIL import Image
    L = []
    for n in sys.argv[1:]:
        o = np.load(f'/tmp/stage-{n}.npy') if len(sys.argv) else None; sky = o[..., 3:] == 0; q = lit(n, o); q = np.where(sky, np.uint8([134, 166, 200, 255]), q); L.append(q[140:560, 390:890])
    c = np.concatenate([np.concatenate(L[i:i + 3] + [np.zeros_like(L[0])] * (3 - len(L[i:i + 3])), 1) for i in range(0, len(L), 3)]); Image.fromarray(c[..., :3].astype(np.uint8)).save('/tmp/foes_stages.png'); print(c.shape)

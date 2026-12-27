"""The Tangle, drawn again from zero in its own design: a heap of thorny vines you can follow, curls round the edge, pale old wood in it, two round eyes."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stagekit as K
from stagekit import *
def thorny(c, P, w0, w1, k, r, every=11, base=0., size=4., line=.6, taper=False):
    P = np.asarray(P, float); d = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; L = d[-1]; at = np.arange(every * r.uniform(.4, 1), L * .93, every); D = np.gradient(P, axis=0); D /= np.linalg.norm(D, axis=1)[:, None] + 1e-9
    for j, a in enumerate(at):
        i = np.searchsorted(d, a); i = min(i, len(P) - 1); sg = 1 if j % 2 else -1; n = np.array([-D[i, 1], D[i, 0]]) * sg; w = np.interp(a / L, [0, 1], [w0, w1]) / 2; p = P[i] + n * w * .6; z = size * r.uniform(.8, 1.2) * np.interp(a / L, [0, 1], [1, .7]); tip = p + n * (z + w * .3) + D[i] * z * .7
        c.shape([p - D[i] * z * .42, p + D[i] * z * .42, tip], k, 3.4 + base + (n @ K.SUN[:2]) * 1.6, line)
    c.tube(P, w0, w1, k, base, line=line, wide=(lambda t: np.interp(t, [0, 1], [w0, w1]) / 2 * np.clip(.25 + t * 5, 0, 1)) if taper else None)
def thorns(c, P, w, k, r, every, base, size, line=.5, pale=True):
    P = np.asarray(P, float); d = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; D = np.gradient(P, axis=0); D /= np.linalg.norm(D, axis=1)[:, None] + 1e-9
    for j, a in enumerate(np.arange(every * r.uniform(.6, 1.2), d[-1] * .9, every)):
        i = min(np.searchsorted(d, a), len(P) - 1); n = np.array([-D[i, 1], D[i, 0]]) * (1 if j % 2 else -1); z = size * r.uniform(.85, 1.25); p = P[i] + n * w * .34; tip = p + n * (z + w * .16) + D[i] * z * .8
        c.shape([p - D[i] * z * .5, p + D[i] * z * .5, tip], k, np.clip(3.3 + base * .6 + (n @ K.SUN[:2]) * 1.4, 1.2, 5), line); pale and c.shape([p * .35 + tip * .65 - D[i], p * .35 + tip * .65 + D[i], tip], 'bone', 4.2 + base * .5)
def curl(x, y, a, L, turn, tight=1.0, n=60):
    """A shoot that leaves at an angle and rolls up."""
    p = [(x, y)]; s = L / n
    for i in range(n): u = i / n; a += turn * (.4 + 3.4 * u ** 2.2 * tight) / n * 3.; s_ = s * (1.25 - .75 * u); p.append((p[-1][0] + np.cos(a) * s_, p[-1][1] + np.sin(a) * s_))
    return p
class Posed(Canvas):
    """A canvas that bends every line before it's drawn: the vines keep their thickness and their dots, only where they go changes."""
    warp = staticmethod(lambda P: P)
    def shape(s, pts, k, v, line=None): return super().shape(s.warp(np.array(pts, float)), k, v, line)
    def tube(s, P, *a, **o): return super().tube(s.warp(np.asarray(P, float)), *a, **o)
    def leaves(s, cx, cy, *a, **o): q = s.warp(np.array([[cx, cy]], float))[0]; return super().leaves(q[0], q[1], *a, **o)
STILL = dict(sx=1., sy=1., lean=0., belly=0., curl=0., wave=0., lid=1., low=0., mouth=0., brow=0., look=(0, 0), slump=0., whips=(), bits=(), glow=0., cx=None)
def draw(seed=5, w=214, h=186, **pose):
    """pose: sx, sy how wide and tall it is now; lean, how far its top has gone (left is less than nought); belly, rounder low down; curl and wave, how the shoots sway; lid, 1 open to 0 shut; low, the lower lid;
    mouth, 0 shut to 1; brow, angrier above nought and hurt below; look, where the slits are; slump, how far the heap has come apart; whips, roots it throws out: [points from the middle of its foot, thick, thin]; bits, leaves in the air."""
    p = {**STILL, **pose}; r = np.random.default_rng(seed); c = Posed(w, h); cx, foot = w / 2 if p['cx'] is None else p['cx'], h - 6; c.begin(0)
    def warp(P):
        u, v = P[:, 0] - cx, np.maximum(foot - P[:, 1], -3); q = np.clip(v / 130, 0, 1.3); wide = p['sx'] * (1 + p['belly'] * np.sin(np.pi * np.clip(v / 110, 0, 1)) + p['slump'] * .34 * (1 - q)); return np.stack([cx + u * wide + p['lean'] * np.sign(q) * np.abs(q) ** 1.35, foot - v * (p['sy'] * (1 - p['slump'] * .52 * q ** .6))], 1)
    c.warp = warp
    # the dark heart, so that nothing shows through
    heart = [(cx + np.cos(t) * (68 + 9 * np.sin(t)), foot - 60 + np.sin(t) * 62) for t in np.linspace(0, 2 * np.pi, 40)]; c.shape([(x, min(y, foot - 2)) for x, y in heart], 'vine', .8)
    # shoots round the edge, each swaying in its own time
    n_ = 0
    for pts, a_, b_ in p['whips'][:1] if len(p['whips']) > 1 else (): whip(c, cx, foot, pts, a_, b_, 41)
    for x, y, a, L, t in ((-46, 104, -2.2, 74, 1.5), (-20, 122, -1.9, 62, -1.5), (12, 124, -1.2, 60, 1.6), (44, 112, -.8, 72, -1.45), (62, 84, -.3, 58, -1.7), (-64, 78, -2.8, 58, 1.7), (68, 48, .1, 44, -1.9), (-70, 46, 3.0, 46, 1.9), (30, 122, -1.5, 40, 1.9), (-34, 116, -1.55, 44, 1.6)):
        n_ += 1; thorny(c, curl(cx + x, foot - y, a + .11 * np.sin(p['wave'] * 2 * np.pi + n_ * 1.3) * (1 + abs(p['curl'])) + p['slump'] * .8 * np.sign(x or 1), L, t * (1 + .10 * np.sin(p['wave'] * 2 * np.pi + n_ * 2.1) + p['curl'])), 8, 2.2, 'vine', r, 10, -.2, 4.2)
    for P in ([(cx + 22, foot - 112), (cx + 34, foot - 138), (cx + 30, foot - 160), (cx + 40, foot - 174)], [(cx + 33, foot - 142), (cx + 48, foot - 152), (cx + 54, foot - 166)], [(cx - 58, foot - 92), (cx - 76, foot - 104), (cx - 82, foot - 124)]): thorny(c, smooth(P), 6, 1.6, 'bone', r, 16, -.3, 3.5)
    # roots
    for i, (x, e, k) in enumerate(((-52, -100, 'vine'), (56, 101, 'vine'), (-30, -72, 'vine'), (36, 74, 'vine'), (-58, -88, 'bone'), (10, 30, 'vine'), (-12, -34, 'vine'), (62, 88, 'vine'))):
        thorny(c, smooth([(cx + x * .8, foot - 44), (cx + x * 1.12, foot - 22), (cx + (x + e) / 2 * 1.02, foot - 7), (cx + e, foot - 1.5)]), 13 if k == 'vine' else 7, 3, k, r, 15, -.35, 4)
    # the heap: thick vines over a ball, back ones first; each goes right across so the eye can follow it
    R, cy = 66, foot - 66; V = []
    for i in range(44):                                     # rings round a ball at every tilt, with a wander in them; we see the near half
        ax = r.normal(size=3); ax /= np.linalg.norm(ax); ax[2] *= np.sign(ax[2]); q = r.uniform(-.55, .55) if i < 30 else r.uniform(.2, .75); u = np.cross(ax, [.3, .9, .2]); u /= np.linalg.norm(u); w_ = np.cross(ax, u); t = np.linspace(0, 2 * np.pi, 150); wob = .05 * np.sin(t * r.integers(3, 7) + r.uniform(0, 6)) + .03 * np.sin(t * 9 + i)
        P = q * ax[None] + np.sqrt(1 - q * q) * (np.cos(t)[:, None] * u + np.sin(t)[:, None] * w_) + wob[:, None] * ax; see = P[:, 2] > -.10
        if see.all(): P = P[: int(150 * r.uniform(.55, .9))]
        else:
            k = int(np.argmax(see & ~np.roll(see, 1))); P = np.roll(P, -k, 0)[: see.sum()]
            if len(P) > 30: c0, c1 = r.uniform(0, .18, 2) * len(P); P = P[int(c0): len(P) - int(c1)]
        if len(P) > 22: V.append(((i / 44) + P[:, 2].mean() * .3, P))
    V.sort(key=lambda q: q[0])
    for j, (z, P) in enumerate(V):
        u = j / (len(V) - 1); Q = np.stack([cx + P[:, 0] * R * (1.12 + .20 * np.clip(P[:, 1] + .2, -1, 1)) + 3 * np.sin(P[:, 1] * 4 + 1), foot - 58 + P[:, 1] * R * (1.0 + .05 * np.sin(P[:, 0] * 5))], 1); keep = Q[:, 1] < foot - 4; 
        if keep.sum() < 20: continue
        if not keep.all(): i0 = int(np.argmax(keep)); Q = Q[i0:i0 + int(np.argmin(np.r_[keep[i0:], False]))]
        if len(Q) < 18: continue
        my = Q[:, 1].mean(); mx = Q[:, 0].mean(); shade = np.interp(u, [0, .5, 1], [-2.1, -1.0, -.1]) + ((mx - cx) * K.SUN[0] + (my - cy) * K.SUN[1]) / R * 1.0
        k = 'bone' if j in (24, 33) else 'vine'; W0 = np.interp(u, [0, 1], [7, 10]) * r.uniform(.8, 1.15) * (.7 if k == 'bone' else 1); thorns(c, Q, W0, k, r, 19 if u > .5 else 40, shade, 5.4, pale=u > .82); c.tube(Q, 0, 0, k, shade, line=.5, wide=lambda t, W0=W0: W0 / 2 * (.22 + .78 * np.sin(np.pi * np.clip(t, .0, 1)) ** .45))
    # leaves and three buds, few
    for x, y in ((-40, 96), (36, 34), (-52, 40), (50, 84), (6, 118), (-14, 20)): c.leaves(cx + x, foot - y, 9, 6, 'leaf', 6.5, int(abs(x) * 7 + y), base=.6, low=1.2, line=.6)
    # the face: a dark hollow, heavy brows of vine, round eyes, a crooked mouth of thorns
    ex, ey = cx - 3, foot - 86; br, jaw = p['brow'], p['mouth']
    c.shape([(ex + np.cos(t) * 40, ey + 6 + np.sin(t) * 21) for t in np.linspace(0, 2 * np.pi, 34)], 'vine', .9)
    eyes = []
    for sg in (-1, 1):
        (x, y), = warp(np.array([[ex + sg * 19 - 1, ey + 3]])); m = 12.5; n = 27; Y, X = np.mgrid[:n, :n]; q = np.hypot(X - 13, Y - 13); l = (-(X - 13) * .5 - (Y - 13) * .6) / 13; M = q < m; T = np.where(q > m - 1.3, 0, np.clip(3.9 + l * 1.7, 2, 5)); c.lay(M, x - 13, y - 13, 'bone', T); eyes.append((x, y))
        up_ = (1 - p['lid']) * 26; dn_ = p['low'] * 13                       # lids of the same vine, coming down over the round of the eye
        if up_ > 1: edge = 0.5 + up_ + np.abs(X - 13) ** 1.6 * .05 * (1 if p['lid'] > .3 else -1); lidm = M & (Y < edge); c.lay(lidm, x - 13, y - 13, 'vine', np.where(Y > edge - 2, 1, np.clip(3.2 + l * 1.9 - (Y > edge - 4) * .6, 1, 5)))
        if dn_ > 1: edge = 26 - dn_ - np.abs(X - 13) ** 1.6 * .04; lidm = M & (Y > edge); c.lay(lidm, x - 13, y - 13, 'vine', np.where(Y < edge + 1.6, 1, np.clip(2.6 + l * 1.6, 1, 5)))
    mouth = smooth([(ex - 27, foot - 47 - jaw * 3), (ex - 14, foot - 41 - jaw * 7), (ex, foot - 44 - jaw * 8), (ex + 13, foot - 40 - jaw * 7), (ex + 26, foot - 48 - jaw * 3)]); deep = 9 + jaw * 26; up = [(x, y - 1) for x, y in mouth]; dn = [(x, y + deep * np.sin(np.pi * i / (len(mouth) - 1)) ** .7 + 1) for i, (x, y) in enumerate(mouth)]; c.shape(up + dn[::-1], 'vine', .3)
    if jaw > .35: c.shape([(ex + np.cos(t) * 13, foot - 42 + deep * .52 + np.sin(t) * (deep * .24)) for t in np.linspace(0, 2 * np.pi, 20)], 'flower', lambda X, Y: np.where(Y < foot - 42 + deep * .48, 1.2, 2.2))   # a red throat, far in
    for i in range(7): x = ex - 24 + i * 8; y = np.interp(x, mouth[:, 0], mouth[:, 1]); s = (7.5, 4.2, 8.4, 5, 6.6, 3.6, 7.4)[i] * (1 + jaw * .55); c.shape([(x - 2.6, y - .5), (x + 2.6, y - .5), (x + .4, y + s)], 'bone', 4.1, .4)
    for i in range(6): x = ex - 20 + i * 8; y = np.interp(x, mouth[:, 0], mouth[:, 1]) + (deep + 1.5) * np.sin(np.pi * (x - ex + 30) / 60) ** .7 + 1; c.shape([(x - 2.2, y), (x + 2.2, y), (x, y - 4.6 * (1 + jaw * .6))], 'bone', 3.3, .4)
    thorny(c, smooth([(ex - 44, foot - 40 - jaw * 4), (ex - 24, foot - 52 - jaw * 8), (ex, foot - 48 - jaw * 9), (ex + 22, foot - 51 - jaw * 8), (ex + 44, foot - 38 - jaw * 4)]), 8, 3, 'vine', r, 14, -.1, 4, taper=True)
    thorny(c, smooth([(ex - 44, ey - 14 - br * 4), (ex - 28, ey - 13 - br * 1), (ex - 13, ey - 7 + br * 3), (ex - 2, ey + 4 + br * 5)]), 11, 6, 'vine', r, 12, .15, 4.6, taper=True); thorny(c, smooth([(ex + 42, ey - 15 - br * 4), (ex + 26, ey - 13 - br * 1), (ex + 11, ey - 7 + br * 3), (ex - 1, ey + 5 + br * 5)]), 11, 6, 'vine', r, 12, 0, 4.6, taper=True)
    thorny(c, smooth([(ex - 44, ey + 14), (ex - 24, ey + 21), (ex - 4, ey + 16)]), 7, 5, 'vine', r, 13, -.1, 3.6); thorny(c, smooth([(ex + 44, ey + 13), (ex + 22, ey + 21), (ex + 2, ey + 16)]), 7, 5, 'vine', r, 13, -.3, 3.6)
    if p['whips']: whip(c, cx, foot, *p['whips'][-1], 42)
    c.warp = lambda P: P
    for x, y, a in p['bits']: M, V = leafset(6.5, a, int(abs(x)) % 3); c.lay(M, cx + x, foot - y, 'leaf', V + 3.3, .6)
    c.end(0); return c, [(x, y, p['look']) for x, y in eyes]
def whip(c, cx, foot, pts, w0, w1, seed):
    """A root thrown out of the heap, thick where it leaves it, with thorns, not bent by what the heap does."""
    was = c.warp; c.warp = lambda P: P; r = np.random.default_rng(seed); P = smooth([(cx + x, foot - y) for x, y in pts]); thorns(c, P, w0, 'vine', r, 15, .1, 6.); c.tube(P, 0, 0, 'vine', .1, line=.5, wide=lambda t: np.interp(t, [0, .7, 1], [w0, w0 * .72, w1]) / 2); c.warp = was
def eyelight(o, eyes):
    """Amber, with a slit, looking left at the hero."""
    ink = [rgb(x) for x in ('2a1420', '8a4418', 'd4882c', 'f0bc4c', 'fce08c', 'fff8d8')]
    m = np.zeros(o.shape[:2], bool); Y, X = np.mgrid[:o.shape[0], :o.shape[1]]
    for x, y, (lx, ly) in eyes:
        d = np.hypot(X + .5 - x, Y + .5 - y); b = o[..., :3].astype(float); bone = np.array([RAMP['bone'][i] for i in range(6)]); q = (d < 12.6) & (o[..., 3] > 0); near = ((b[:, :, None] - bone[None, None]) ** 2).sum(-1); k = near.argmin(-1); q &= near.min(-1) < 30
        for i in range(1, 6): o[q & (k == i), :3] = ink[i]
        s = q & (np.abs(X + .5 - (x - 3.5 + lx)) < 2.6 * np.sqrt(np.clip(1 - ((Y + .5 - y - ly) / 10.5) ** 2, 0, 1))); o[s, :3] = ink[0]
        for a, b_ in ((-7, -5), (-6, -5), (-7, -4), (-6, -4)): 
            if q[int(y + b_), int(x + a)] and not s[int(y + b_), int(x + a)]: o[int(y + b_), int(x + a), :3] = ink[5]
    return o
if __name__ == '__main__':
    c, e = draw(int(sys.argv[1]) if len(sys.argv) > 1 else 5); o = eyelight(c.finish(), e); b = np.zeros(o.shape, np.uint8); b[..., :3] = (140, 160, 150); b[..., 3] = 255; i = Image.fromarray(over(b, o)); i.resize((i.width * 5, i.height * 5), 0).save('/tmp/tangle.png'); i.save('/tmp/tangle1.png')

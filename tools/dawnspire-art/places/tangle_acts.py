"""Everything The Tangle does in a fight, one drawing after another out of tangle.py, and into the game's sheets.
python3 tangle_acts.py look      a sheet of all of it in /tmp/tangle_acts.png        python3 tangle_acts.py      into assets/img/game/n-bosses"""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np; from PIL import Image; from multiprocessing import Pool
import stagekit as K, tangle
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'assets', 'img', 'game'); W, H, CX, SEED = 410, 232, 226, 8; S = np.sin; TAU = 2 * np.pi
# whips: points from the middle of its foot, to the left less than nought, up more
UP = [(-34, 30), (-62, 52), (-80, 98), (-66, 144), (-40, 158)]; BACK = [(-30, 34), (-54, 70), (-52, 118), (-14, 156), (22, 160)]; OUT = [(-34, 34), (-74, 58), (-122, 66), (-166, 50), (-198, 26)]; DOWN = [(-34, 30), (-72, 46), (-116, 34), (-158, 10), (-200, 6)]; HOME = [(-34, 26), (-66, 34), (-96, 18), (-118, 5)]
RIGHT = [(38, 30), (70, 52), (92, 100), (84, 146), (58, 164)]; LEFT = [(-34, 30), (-72, 54), (-98, 102), (-92, 150), (-66, 172)]; mix = lambda a, b, t: [(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t) for p, q in zip(a, b)]
def idle(i, n=16): u = i / n; b = S(TAU * u); return dict(sy=1 + .022 * b, sx=1 - .012 * b, wave=u, lean=1.6 * S(TAU * u + 1), lid={12: .45, 13: .0, 14: .5}.get(i, 1), look=((0, 0) if i < 7 else (1, 0)))
ACTS = [
    ('idle', 7, [idle(i) for i in range(16)]),
    ('wind', 9, [dict(sy=.95, sx=1.04, lean=5, brow=.6, wave=.1, whips=[(HOME, 13, 3)]), dict(sy=.88, sx=1.10, lean=12, brow=1, wave=.2, mouth=.15, whips=[(UP, 14, 4)]), dict(sy=.85, sx=1.12, lean=15, brow=1.2, wave=.28, mouth=.25, whips=[(BACK, 15, 4)])]),
    ('attack', 14, [dict(sy=1.10, sx=.95, lean=-14, brow=1.3, mouth=.8, wave=.4, curl=-.25, whips=[(mix(UP, OUT, .55), 15, 4)]), dict(sy=1.02, sx=1.0, lean=-26, brow=1.4, mouth=1, wave=.5, curl=-.35, whips=[(OUT, 15, 4)]), dict(sy=.90, sx=1.10, lean=-24, brow=1.4, mouth=.75, wave=.58, curl=-.2, whips=[(DOWN, 15, 4)]), dict(sy=.87, sx=1.12, lean=-20, brow=1.2, mouth=.3, wave=.66, whips=[(DOWN, 14, 3)]), dict(sy=.94, sx=1.05, lean=-9, brow=.8, mouth=.1, wave=.8, whips=[(mix(DOWN, HOME + [(-130, 2)], .6), 13, 3)]), dict(sy=1.02, sx=.99, lean=3, brow=.4, wave=.9, whips=[(HOME, 11, 3)])]),
    ('hurt', 10, [dict(sy=.90, sx=1.07, lean=20, brow=-1.4, mouth=.55, wave=.3, curl=.2, lid=1, look=(2, -1), bits=[(-84, 118, 1.), (-58, 150, 4.), (72, 146, 2.)]), dict(sy=.93, sx=1.05, lean=13, brow=-1.2, mouth=.35, wave=.45, lid=.18, low=.35, bits=[(-98, 96, 2.), (-72, 134, 5.), (90, 120, 3.)]), dict(sy=1.02, sx=.99, lean=4, brow=-.4, mouth=.1, wave=.6, lid=.6, bits=[(-106, 66, 3.), (-84, 98, .5), (98, 84, 4.)])]),
    ('trick', 9, [dict(sy=.90, sx=1.08, lean=0, brow=.6, lid=.55, low=.2, wave=.2), dict(sy=1.12, sx=.84, belly=-.05, brow=1, lid=.32, low=.35, wave=.4, curl=.45), dict(sy=1.15, sx=.81, belly=-.06, brow=1.2, lid=.26, low=.4, wave=.5, curl=.6), dict(sy=.97, sx=1.12, belly=.05, brow=.8, lid=.8, mouth=.3, wave=.7, curl=-.15), dict(sy=1.0, sx=1.03, brow=.4, wave=.85)]),
    ('ult', 8, [dict(sy=.80, sx=1.14, lid=.5, low=.2, brow=1.2, wave=.1, curl=.4), dict(sy=.76, sx=1.17, lid=.35, low=.3, brow=1.4, wave=.2, curl=.6), dict(sy=1.10, sx=.98, brow=1.4, mouth=.8, wave=.35, curl=-.3, whips=[(mix(HOME + [(-124, 4)], LEFT, .7), 16, 4), (mix(RIGHT, [(38, 26), (70, 34), (96, 18), (118, 6), (124, 4)], .3), 16, 4)]), dict(sy=1.15, sx=.97, brow=1.5, mouth=1, wave=.5, curl=-.4, lean=-4, whips=[(LEFT, 17, 4), (RIGHT, 17, 4)]), dict(sy=1.16, sx=.97, brow=1.5, mouth=1, wave=.62, curl=-.4, lean=3, whips=[(mix(LEFT, UP, .3), 17, 4), (mix(RIGHT, [(38, 30), (64, 60), (76, 112), (60, 160), (30, 176)], .6), 17, 4)]), dict(sy=1.14, sx=.98, brow=1.5, mouth=.95, wave=.74, curl=-.4, lean=-3, whips=[(LEFT, 17, 4), (RIGHT, 17, 4)]), dict(sy=.86, sx=1.13, brow=1.2, mouth=.4, wave=.86, whips=[(DOWN, 15, 4), ([(38, 28), (72, 44), (110, 34), (146, 10), (172, 5)], 15, 4)]), dict(sy=.95, sx=1.05, brow=.6, wave=.95, whips=[(HOME, 12, 3)])]),
    ('dizzy', 6, [dict(sy=.95 + .02 * S(TAU * u * 2), sx=1.03, lean=11 * S(TAU * u), brow=-.9, mouth=.22, wave=u, lid=.72, look=(3.5 + 4.5 * np.cos(TAU * u), 4. * S(TAU * u))) for u in np.arange(8) / 8]),
    ('sleep', 2, [dict(sy=.90 + .03 * S(TAU * u), sx=1.05 - .015 * S(TAU * u), brow=-.5, lid=0, wave=u * .5) for u in np.arange(4) / 4]),
    ('fall', 9, [dict(sy=1.08, sx=.97, lean=12, brow=-1.5, mouth=.8, wave=.2, look=(3, -3), curl=-.3, bits=[(-70, 150, 1.), (66, 156, 3.)]), dict(sy=1.03, sx=1.0, lean=-6, brow=-1.5, mouth=.6, lid=.6, wave=.35, slump=.12, bits=[(-92, 130, 2.), (88, 134, 4.), (-20, 176, 5.)]), dict(sy=.96, sx=1.02, lean=-3, brow=-1.2, mouth=.35, lid=.35, wave=.5, slump=.4, bits=[(-108, 100, 3.), (104, 104, 5.), (-30, 150, 0.)]), dict(sy=.86, sx=1.05, brow=-.8, mouth=.15, lid=.1, wave=.62, slump=.75, bits=[(-114, 62, 4.), (112, 66, .5), (-44, 112, 1.)]), dict(sy=.72, sx=1.08, brow=-.4, lid=0, wave=.7, slump=1., bits=[(-116, 26, 5.), (118, 28, 1.), (-58, 70, 2.)]), dict(sy=.64, sx=1.12, lid=0, wave=.76, slump=1.05, bits=[(-118, 9, 5.), (120, 9, 1.)]), dict(sy=.66, sx=1.11, lid=0, wave=.8, slump=1.03, bits=[(-118, 9, 5.), (120, 9, 1.)])]),
]
def one(p): K.sun(-.35, -.62, .6); c, e = tangle.draw(SEED, W, H, cx=CX, **p); return tangle.eyelight(c.finish(), e)
def frames():
    with Pool(8) as q: F = q.map(one, [p for _, _, l in ACTS for p in l])
    A, n = {}, 0
    for k, f, l in ACTS: A[k] = [n, len(l), f]; n += len(l)
    return F, A
def root(i):
    """What it draws up out of the ground in its biggest attack: two thick vines round each other, rolled up at the end."""
    from stagekit import Canvas, smooth; r = np.random.default_rng(60 + i); K.sun(-.35, -.62, .6); c = Canvas(200, 470); c.begin(0); top = (22, 34, 50, 62)[i]; sd = (1, -1, 1, -1)[i]; ph = (0, 1.4, 2.6, 4.)[i]; way = lambda y: 15 * S((470 - y) / 62 + ph) * np.interp(y, [top, top + 120, 470], [1.3, 1, .7])
    ys = np.linspace(474, top + 62, 60); A = [(100 + way(y), y) for y in ys]; B = [(100 - way(y) * 1.05 + 4, y) for y in np.linspace(474, top + 150, 50)]
    def vine(P, w0, w1, turn, L, base):
        (x0, y0), (x1, y1) = P[-4], P[-1]; Q = np.array(P + tangle.curl(x1, y1, np.arctan2(y1 - y0, x1 - x0), L, turn, 1.15)[1:]); tangle.thorns(c, Q, w0 * .8, 'vine', r, 24, base, 8., pale=True); c.tube(Q, 0, 0, 'vine', base, int(w0) + i, bark=.8 if w0 > 20 else 0, line=.5, wide=lambda t: np.interp(t, [0, .55, 1], [w0, w0 * .72, w1]) / 2)
    for y, s_, l in ((top + 210, sd, 62), (top + 300, -sd, 54)): vine(smooth([(100, y + 26), (100 + s_ * 16, y + 8), (100 + s_ * 30, y - 12)], 20).tolist(), 11, 3, 1.5 * s_, l, -1.)
    vine(B, 28, 4, 1.7 * -sd, 92, -1.3); vine(A, 36, 4, 1.6 * sd, 122, -.55)
    for y in (top + 118, top + 236): x = 100 + way(y); c.leaves(x + sd * 12, y, 10, 7, 'leaf', 7., int(y), base=.6, low=1.2, line=.6)
    c.end(0); return c.finish()
def pack(F, wide=1500):
    """Row by row, tightest first in height. Gives the sheet and where each one went."""
    B = []
    for o in F: y, x = np.where(o[..., 3] > 0); B.append((x.min(), y.min(), x.max() + 1, y.max() + 1))
    q = [None] * len(F); X = Y = row = 0
    for i in sorted(range(len(F)), key=lambda i: B[i][1] - B[i][3]):
        a, b, c, d = map(int, B[i]); w, h = c - a, d - b
        if X + w > wide: X, Y, row = 0, Y + row, 0
        q[i] = [X, Y, w, h, a, b]; X += w; row = max(row, h)
    o = np.zeros((Y + row, wide, 4), np.uint8)
    for f, (x, y, w, h, a, b) in zip(F, q): o[y:y + h, x:x + w] = f[b:b + h, a:a + w]
    return o, q
def close():
    """Its face close up, for when it says something before the fight: the same drawing, turned to the words on the right. Two standing, two talking, one with its eyes shut."""
    P = [dict(wave=.1), dict(wave=.45, sy=1.02), dict(wave=.2, mouth=.55, brow=.6), dict(wave=.3, mouth=.15, brow=.3), dict(wave=.1, lid=0)]; F = [one(p) for p in P]; x, y = CX - 52, H - 6 - 113; return [f[y:y + 90, x:x + 100][:, ::-1] for f in F]
def save(o, name):
    """With a list of its own colours, each one exactly as it was."""
    m = o[..., 3] > 0; cs = np.unique(o[m][:, :3], axis=0); assert len(cs) < 256; key = lambda a: a[..., 0].astype(int) << 16 | a[..., 1].astype(int) << 8 | a[..., 2]; k = key(cs); at = np.argsort(k); ix = np.zeros(o.shape[:2], np.uint8); ix[m] = at[np.searchsorted(k[at], key(o[m]))] + 1
    P = Image.fromarray(ix, 'P'); P.putpalette([0, 0, 0] + cs.flatten().tolist()); P.save(f'{G}/{name}.png', transparency=0, optimize=True); assert (np.array(Image.open(f'{G}/{name}.png').convert('RGBA'))[m] == o[m]).all(); return len(cs)
if __name__ == '__main__':
    F, A = frames(); print({k: v for k, v in A.items()}, len(F))
    if 'look' in sys.argv:
        ro = pack([root(i) for i in range(4)], 700)[0]; im = Image.new('RGB', (ro.shape[1], ro.shape[0]), (120, 138, 130)); i_ = Image.fromarray(ro); im.paste(i_, (0, 0), i_); im.save('/tmp/tangle_roots.png')
        n = 7; r = -(-len(F) // n); s = Image.new('RGB', (W * n, H * r), (120, 138, 130))
        for i, o in enumerate(F): im = Image.fromarray(o); s.paste(im, (W * (i % n), H * (i // n)), im)
        s.save('/tmp/tangle_acts.png')
    else:
        C = close(); b = np.concatenate(C, 1); save(b, 'n-lairs-tangle'); JL = json.load(open(f'{G}/n-lairs.json')); JL['bust/tangle'] = {**JL['bust/tangle'], 's': 'n-lairs-tangle', 'q': [[i * 100, 0, 100, 90, 0, 0] for i in range(5)], 'acts': {'idle': [0, 2, 1.6], 'talk': [2, 2, 6], 'blink': [4, 1]}}; json.dump(JL, open(f'{G}/n-lairs.json', 'w'), separators=(',', ':'))
        o, q = pack(F); n_ = save(o, 'n-bosses-tangle')
        J = json.load(open(f'{G}/n-bosses.json')); was = J['wee/tangle']; feet = max(q[i][5] + q[i][3] for i in range(A['idle'][1])) - 1
        R_ = [root(i) for i in range(4)]; ro, rq = pack(R_, 560); save(ro, 'n-bosses-root'); J['big/root'] = {**J['big/root'], 'q': rq}
        J['wee/tangle'] = {**was, 'w': W, 'h': H, 'ax': CX, 'ay': feet, 'f': len(F), 'acts': A, 'b': [74, 76, 142], 'q': q}; json.dump(J, open(f'{G}/n-bosses.json', 'w'), separators=(',', ':')); print(o.shape, n_, 'colours', os.path.getsize(f'{G}/n-bosses-tangle.png') // 1024, 'KB', feet)

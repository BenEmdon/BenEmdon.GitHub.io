"""The fight places as the game wants them: not lit yet, in layers. The light is the game's own work (assets/js/game/lamps.js).
python3 ingame.py            every place into assets/img/game (stage-NAME-back, -ground, -middle, -front) and their list, stages.json
Each picture holds no colours. A dot says: red, which material (times 10); green, how light it is on that material, 0 to 5, plus 6 if it takes the edge light, plus 12 if it takes
the place's own hard edge (all times 13); blue, how much mist lies before it, 0 to 8, plus 9 for each kind of lamp light that reaches it (times 7). Material 24 is a colour that glows by itself: green says which (times 10).
To add a place: write its drawing like forest_temple.py's, with c.cut('ground'), 'middle' and 'front' where the layers end, and give it an entry in PLACES here."""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stagekit as K, things as T, forest_temple as F
from stagekit import *
from forest_temple import W, H, ell, bank, stair
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'assets', 'img', 'game'); Y, X = np.mgrid[:H, :W]; ORDER = ('back', 'ground', 'middle', 'lamp', 'front'); HOT = 24
class Layers(Canvas):
    """A canvas that starts a clean sheet at every cut."""
    def __init__(s, w, h): super().__init__(w, h); s.at = 'back'; s.kept = {}
    def keep(s): s.kept[s.at] = {k: getattr(s, k).copy() for k in ('v', 'r', 'z', 'rim', 'hot')}
    def cut(s, name):
        s.keep(); s.at = name; s.v[:] = -9; s.r[:] = 0; s.z[:] = 1; s.own[:] = False; s.rim[:] = False; s.hot[:] = 0; s.flat[:] = False
def calm(l):
    """Tones as whole steps, with no dot left alone."""
    m = l['v'] > -9; t = np.clip(np.floor(l['v'] + .5), 0, 5).astype(int); t[~m] = -1
    for _ in range(3):
        P = np.pad(t, 1, constant_values=-1); R = np.pad(l['r'], 1); N = np.stack([P[:-2, 1:-1], P[2:, 1:-1], P[1:-1, :-2], P[1:-1, 2:]]); Q = np.stack([R[:-2, 1:-1], R[2:, 1:-1], R[1:-1, :-2], R[1:-1, 2:]]); ok = (Q == l['r']) & (N >= 0); lone = m & (((N == t) & ok).sum(0) == 0) & (ok.sum(0) >= 3)
        n = np.sort(np.where(ok, N, 99), 0); t = np.where(lone, np.minimum(n[1], 5), t)
    return m, t
B = np.tile(B4, (H // 4 + 1, W // 4 + 1))[:H, :W] - .5
# what every place says about itself: base, how much lighter or darker a dot is before any lamp; kind, which lamp light reaches it (0 none, 1 lies on the ground, 2 stands up, 3 leaves overhead); mist, 0 to 1
def mist_(l, name, k):
    z = l['z'] + noise(H, W, 9, 90, 77) * .035 * (l['r'] == k('grass')) * (name == 'ground'); m = np.interp(z, [0, .24, .3, .42, .56, .62, .70, .80, .90, 1], [0, 0, .125, .25, .50, .50, .66, .76, .84, 1.]); m = np.where(l['z'] >= 1, 0, m); d = np.zeros((H, W))
    for x, y, w, h, z_, s in ((420, 446, 260, 20, .45, 1), (720, 452, 300, 22, .45, 2), (900, 420, 220, 18, .6, 3), (590, 404, 300, 16, .65, 4), (640, 484, 260, 9, .36, 8)): q = bank(None, x, y, w, h, s) & (l['z'] > z_); d[q] = np.maximum(d[q], .22)
    m = np.where(l['z'] < 1, np.clip(m + d * (m < .95), 0, .95), 0); z = l['z']; b = np.where((z >= .2) & (z < .3) & (Y < 300), -.6, 0); return np.where(z <= .06, -1, b), np.where((z <= .4) & (z > .06) & ~((z >= .2) & (z < .3) & (Y < 300)), 1, 0), m, z * 0 > 1, z * 0 > 1
def moon_(l, name, k):
    z = l['z']; b = np.where((z > .42) & (z < .72) | (z >= .2) & (z < .3), -1., 0.); b[z <= .06] = -2; kind = np.where((b == 0) & (z < .72), 1, 0); m = np.where(z < .95, np.interp(z, [0, .5, .66, .70, .86, .9], [0, 0, .125, .125, .5, .5]), 0)
    return b, kind, m, (z < .5) & (z > .1) & (l['r'] != k('grass')), (z < .5) & (z > .19) & np.isin(l['r'], [k(q) for q in ('stone', 'bark2', 'moss')])
def lamp_(l, name, k):
    z, r = l['z'], l['r']; gd = np.isin(r, [k(q) for q in ('dirt', 'slab', 'moss')]) & (Y > 468); up = z > .7; lf = r == k('leaf2'); kind = np.where(gd, 1, 2); kind = np.where(up, np.where(lf, 3, 0), kind); kind[z <= .06] = 0
    return np.where(z <= .06, -2., 0.), kind, z * 0, (z < .45) & (z > .1), z * 0 > 1
EYE = dict(amber=0, jade=1, rose=2, sky=3, pale=4)
PLACES = {
    # rings: [middle x, y, how wide, how deep, wobble, where the wall ends and how fast it falls off below that], then how far out each step begins, the steps, and the same for warmth
    'forest-mist': dict(draw=F.A, say=mist_, area='forest', list=dict(tint=[1, 1, 1], add=[0, 0, 0], mist=[196, 214, 196], warm=[1.16, 1.0, .82], rimby=0, soft=.10,
        rings={1: dict(at=[620, 556, 400, 112, .10], out=[.62, 1.2], step=[1, 0, -1], edge=.05)}, lights=[dict(kind='sky', x=560, y=-200, colour='fffce0', k=.55, reach=0)], drift=[[190, 432, .45, .10], [620, 452, .5, -.07], [980, 440, .4, .08], [330, 404, .3, .05]], shade='9cb2a8')),
    'forest-moon': dict(draw=F.B, say=moon_, area='forest', list=dict(tint=[.62, .80, .98], add=[0, 6, 24], mist=[92, 132, 160], warm=[1.16, 1.0, .82], rimby=2, rim='a8cedc', soft=.10,
        rings={1: dict(at=[616, 592, 360, 62, .08], out=[.46, .80, 1.05], step=[1, 0, -1, -2], edge=.05)}, lights=[dict(kind='moon', x=612, y=196, colour='d6ecf0', k=.85, reach=0)], flies=9, shade='8494c4')),
    'forest-lantern': dict(draw=F.C, say=lamp_, area='forest', list=dict(tint=[.86, .84, .92], add=[4, 4, 14], mist=[190, 208, 192], warm=[1.24, 1.08, .74], rimby=0, soft=.10, lift=1,
        rings={1: dict(at=[622, 592, 168, 30, .065], out=[.571, .952, 1.369], step=[1, 0, -1, -2], edge=.036, warm=[.655, 1.131, 1.667]), 2: dict(at=[622, 292, 92, 92, .11, 400, .012], out=[1, 1.74, 2.61], step=[1, 0, -1, -2], edge=.065, warm=[1.196, 2.065, 3.043]), 3: dict(at=[622, 292, 92, 92, .11], out=[1.467], step=[1, 0], edge=.065, warm=[1.9], heat=[2, 0])},
        lights=[dict(kind='lamp', x=622, y=292, colour='ffe296', k=.75, reach=300, hangs=[56, 'lamp'])], moths=[622, 292], shade='9a8cac')),
}
def pal_(o):
    """A small drawing as text: its colours, and a letter for each dot."""
    q = o.reshape(-1, 4); on = q[:, 3] > 0; cs = sorted({tuple(int(v) for v in c) for c in q[on][:, :3]}); at = {c: i for i, c in enumerate(cs)}; s = ''.join(chr(97 + at[tuple(int(v) for v in c[:3])]) if c[3] else '.' for c in q); return dict(w=o.shape[1], h=o.shape[0], c=['%02x%02x%02x' % c for c in cs], d=s)
def export(name):
    P = PLACES[name]; F.Canvas = Layers; seen = []; was = T.eyes
    def eyes(c, x, y, S, gap, col, look=0, shut=False): seen.append((c.at, int(round(x)), int(round(y)), S, gap, EYE[col]))
    T.eyes = eyes
    try: c, f, g = P['draw']()
    finally: T.eyes = was; F.Canvas = K.Canvas
    c.keep(); k = c.ramp; L = c.kept; hots = {}; e = dict(P['list'], area=P['area'], layers=[]); os.makedirs(OUT, exist_ok=True); whole = {}
    for n in ('back', 'ground', 'middle', 'front'):
        l = L[n]; m, t = calm(l); base, kind, mist, rim, hard = P['say'](l, n, k); t = np.where(t > 0, np.clip(t + np.floor(base + .5 + B * .1), 1, 5), t); mi = np.clip(np.floor(mist * 8 + .5 + B * .10), 0, 8); fl = np.where(l['rim'] & hard, 2, np.where(l['rim'] & rim, 1, 0)); o = np.zeros((H, W, 4), np.uint8)
        o[..., 0] = l['r'] * 10; o[..., 1] = (np.maximum(t, 0) + 6 * fl) * 13; o[..., 2] = (mi + 9 * kind) * 7; o[..., 3] = 255; h = l['hot'][..., 3] > 0
        for p in zip(*np.where(h)): v = tuple(int(q) for q in l['hot'][p][:3]); hots.setdefault(v, len(hots)); o[p] = (HOT * 10, hots[v] * 10, 0, 255)
        o[~(m | h)] = 0; o[:, :2] = o[:, 2:3]; o[:, -2:] = o[:, -3:-2]; whole[n] = o; Image.fromarray(o).save(f'{OUT}/stage-{name}-{n}.png', optimize=True)
    assert len(hots) <= 25 and len(c.names) <= 24, (len(hots), len(c.names))
    e['ramps'] = [[('%02x%02x%02x' % tuple(int(v) for v in q)) for q in RAMP[r]] for r in c.names]; e.update({'sky': c.names.index('sky')} if 'sky' in c.names else {}); e['hot'] = ['%02x%02x%02x' % q for q in hots]; e['eyes'] = [[x, y, S, gap, col, 1 if at == 'front' else 0] for at, x, y, S, gap, col in seen]
    if 'lamp' in L:                                     # the lantern hangs by itself, so that it can swing
        q = Canvas(W, H); q.names = c.names; [setattr(q, a, L['lamp'][a]) for a in ('v', 'r', 'z', 'rim', 'hot')]; o = q.finish(tint=(.95, .92, .92), add=(4, 4, 8)); l = e['lights'][0]; o[:l['y'] - 27] = 0; ys, xs = np.where(o[..., 3] > 0); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; e['lamp'] = dict(pal_(o[y0:y1, x0:x1]), x=int(x0 - l['x']), y=int(y0 - l['y']), rope='4c4650')
    print(name, len(c.names), 'materials,', len(hots), 'glows,', len(seen), 'pairs of eyes', [os.path.getsize(f'{OUT}/stage-{name}-{n}.png') // 1024 for n in whole], 'KB'); return e
if __name__ == '__main__':
    p = f'{OUT}/stages.json'; J = json.load(open(p)) if os.path.exists(p) else {}
    for n in sys.argv[1:] or PLACES: J[n] = export(n)
    json.dump(J, open(p, 'w'), separators=(',', ':')); print(os.path.getsize(p) // 1024, 'KB list')

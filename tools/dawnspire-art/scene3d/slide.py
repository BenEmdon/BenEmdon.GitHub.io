"""The picture in motion. The eye slides sideways a little; every thing moves by whole dots, as far as its distance says, and keeps every dot it's drawn with. What comes out from behind is drawn too, from where the eye slides to.
`python slide.py front|top`"""
from stand import *
SET = dict(front=dict(T=.28, pivot=9., n=80, frame=(125, 85)), top=dict(T=1.7, pivot=19.4, n=80, frame=(125, 75)))
CASTLE = ('wall ', 'gatehouse', 'gate ', 'grille', 'court', 'corner'); BEHIND = ('hall', 'keep', 'back tower')
def family(n):
    if n.startswith(BEHIND): return 'behind'
    if n.startswith(CASTLE): return 'castle'
    if n.startswith('near post') or n.startswith('near lamp'): return 'near post'
    if n.startswith('near'): return 'near tree'
    if n.startswith(('end post', 'low wall')): return 'low wall'
    if n.startswith(('stall', 'awning', 'crates')): return 'stall'
    q = n.split(); k = next((a for a in q if a.isdigit()), ''); q0 = q[0]; return 'lamp ' + k if q0 == 'lamp' else q0 + ' ' + k
def depths(D):
    """One distance for everything that belongs together, taken where it stands; one for each row of the ground."""
    P = D['P']; F_ = {}; of = {}
    for i, a in P.items(): of[i] = family(a['name'])
    for i, a in P.items():
        f = of[i]
        if f in F_ or a['mat'] == 'land': continue
        if f == 'castle': F_[f] = float(deep(np.array([*G, BASE])))
        elif f == 'behind': F_[f] = float(deep(np.array([-1., 46., 9.])))
        elif f.startswith('hill'): F_[f] = (95., 140., 210.)[a['k']]
        else: x, y = a.get('c', a.get('o', None)) or a['balls'][0][:2]; F_[f] = float(deep(np.array([x, y, float(land(x, y))])))
    m = D['id'] == D['P_land']; r = np.array([np.median(D['y'][j][m[j]]) if m[j].sum() > 4 else np.nan for j in range(H)]); ok = ~np.isnan(r); r = np.interp(np.arange(H), np.where(ok)[0], r[ok]); r = np.minimum.accumulate(r); return of, F_, r
class Moving:
    def __init__(s, view, hour='evening', life=True):
        q = SET[view]; s.view, s.T, s.piv, s.n = view, q['T'], q['pivot'], q['n']; look(view); s.C = crowd(view); L = lamps(view); s.D = {t: place(view, t, hour, s.C) for t in (0., -s.T, s.T)}; look(view); [relit(p, L, hour, view) for p in s.C]
        s.of, s.F, s.row = depths(s.D[0.]); d0 = s.D[0.]
        g = place(view, 0., hour, s.C, lamp=14.5) if life else d0; s.glow = np.where((d0['warm'] > 2.4)[..., None], g['pic'], d0['pic']); look(view)
        s.far = {t: s.map(D) for t, D in s.D.items()}; s.sky, s.starry = (clear_sky(hour, False), clear_sky(hour)) if view == 'front' else (d0['bare'], d0['bare']); s.stars = (s.sky != s.starry).any(-1); s.puffs = clouds_(hour) if view == 'front' else []
        s.hour = hour; allc = np.concatenate([D['pic'].reshape(-1, 3) for D in s.D.values()] + [s.glow.reshape(-1, 3), s.sky.reshape(-1, 3)] + [c[1][c[2]] for c in s.puffs] + [p['lit'][p['lit'][..., 3] > 0][:, :3] for p in s.C]); s.tab = table(allc)
    def map(s, D):
        """For every dot: how far off, as its family has it; and the sky's nothing."""
        u = np.zeros(max(D['P']) + 2); land_ = D['P_land']
        for i in D['P']: u[i] = s.F.get(s.of.get(i), 0) if i != land_ else 0
        y = u[D['who']]; g = D['who'] == land_; Y = np.mgrid[:H, :W][0]; y[g] = s.row[Y[g]]; y[D['who'] == 0] = 1e6; return y
    def at(s, y, tx): return np.round(-F * tx * (1 / np.asarray(y, float) - 1 / s.piv)).astype(int)
    def frame(s, k):
        t = k / s.n * 2 * np.pi; tx = s.T * np.sin(t); o = np.zeros((H, W, 3)); X = np.mgrid[:H, :W][1]; Y = np.mgrid[:H, :W][0]
        if s.view == 'front':
            o[:] = s.sky; q = int(s.at(1e6, tx)); st = np.roll(s.stars, q, 1); o[st] = np.roll(s.starry, q, 1)[st]      # the bands stand still, so their dither never crawls
            for x0, pic, m, v in s.puffs: q = int(s.at(1e6, tx)) + int(round(v * np.sin(t + x0))); mm = np.roll(m, q, 1); o[mm] = np.roll(pic, q, 1)[mm]
        z = np.full((H, W), 1e5); lamp_on = flick(k); wink = 34 <= k < 46
        def spread(ref, only=None):
            D = s.D[ref]; y = s.far[ref]; src = D['pic']; dx = s.at(y, tx) - np.round(-F * ref / y).astype(int); m = (y < 1e5); m &= True if only is None else only
            zz = np.full((H, W), 1e6); pic = np.zeros((H, W, 3)); order = np.argsort(-y[m], kind='stable'); a, b = Y[m][order], (X[m] + dx[m])[order]; ok = (b >= 0) & (b < W); a, b = a[ok], b[ok]; q = (s.glow if ref == 0 and lamp_on else src)[m][order][ok]; pic[a, b] = q; zz[a, b] = y[m][order][ok]; return pic, zz
        still = ~s.flags(); p0, z0 = spread(0., still if s.view == 'front' else None); d = z0 < 1e5; 
        hole = ~d & ~s.open(tx)                         # nothing was drawn there: it was hidden from the middle
        o[d] = p0[d]; z[d] = z0[d]
        for r in ((s.T, -s.T) if tx > 0 else (-s.T, s.T)): p1, z1 = spread(r, s.noflag(r) if s.view == 'front' else None); g = hole & (z1 < 1e5); o[g] = p1[g]; z[g] = z1[g]; hole &= ~g
        if s.view != 'front' and hole.any(): i = nd.distance_transform_edt(hole, return_distances=False, return_indices=True); o[hole] = o[i[0], i[1]][hole]
        if s.view == 'front': s.wave(o, z, tx, t)
        if wink: s.wink(o, tx)
        dep = np.where(s.ground_(tx), 1e4, z)
        for p in sorted(s.C, key=lambda p: -p['deep']): lay_on(o, dep, p, int(s.at(p['deep'], tx)))
        return snap_(o, s.tab)
    def ground_(s, tx):
        D = s.D[0.]; g = D['who'] == D['P_land']; m = np.zeros((H, W), bool); Y, X = np.where(g); b = X + s.at(s.row[Y], tx); ok = (b >= 0) & (b < W); m[Y[ok], b[ok]] = True; return m
    def open(s, tx): return np.roll(s.far[0.] > 1e5, int(s.at(1e6, tx)), 1) if s.view == 'front' else np.zeros((H, W), bool)
    def flags(s, ref=0.):
        D = s.D[ref]; return np.isin(D['who'], [i for i, a in D['P'].items() if a['kind'] == 'flag'])
    def noflag(s, r): return ~s.flags(r)
    def wave(s, o, z, tx, t):
        """Each flag's columns ride a wave that runs out from the pole."""
        D = s.D[0.]
        for i, a in D['P'].items():
            if a['kind'] != 'flag': continue
            m = D['who'] == i
            if m.sum() < 4: continue
            ys, xs = np.where(m); x0 = xs.min(); w = max(1, xs.max() - x0); y = s.far[0.][ys[0], xs[0]]; dx = int(s.at(y, tx)); up = np.round((.25 + 1.15 * (xs - x0) / w) * np.sin((xs - x0) * .42 - t * 5 + i)).astype(int); j, b = ys + up, xs + dx; ok = (j >= 0) & (j < H) & (b >= 0) & (b < W) & (z[np.clip(j, 0, H - 1), np.clip(b, 0, W - 1)] >= y - .5); o[j[ok], b[ok]] = D['pic'][ys, xs][ok]
    def wink(s, o, tx):
        D = s.D[0.]
        for i, a in D['P'].items():
            if a['name'] in ('keep window 0', 'gate tower right window 0'):
                m = D['who'] == i; ys, xs = np.where(m); 
                if len(ys): b = xs + int(s.at(s.far[0.][ys[0], xs[0]], tx)); q = o[ys, b]; lum = q @ [.3, .55, .15]; k = (lum > 120) & (xs < np.median(xs)); o[ys[k], b[k]] = np.round(q[k] * [.72, .58, .5])
def flick(k): return (k % 80) in {5, 6, 7, 8, 9, 21, 22, 23, 24, 36, 37, 38, 39, 40, 41, 55, 56, 57, 58, 68, 69, 70, 71, 72}
def clear_sky(hour, stars=True):
    import over; keep = over.cloud; over.cloud = lambda *a: None; o = np.zeros((H, W, 3)); over.sky(o, np.ones((H, W), bool), hour, stars=stars); over.cloud = keep; return o
def clouds_(hour):
    """Every cloud by itself, so it can drift."""
    import over; keep = over.cloud; r = []
    def one(c, cx, cy, s, T, seed):
        q = np.full((H, W, 3), -1.); keep(q, cx, cy, s, T, seed); m = q[..., 0] >= 0; r.append((float(cx), q, m, 5 * s))
    over.cloud = one; over.sky(np.zeros((H, W, 3)), np.ones((H, W), bool), hour); over.cloud = keep; return r
def table(a, n=250):
    """At most n colours for the whole film."""
    u, c = np.unique(a.round().astype(int), axis=0, return_counts=True); t = 3.
    while True:
        L = tolab(u); kept = []; to = np.zeros(len(u), int)
        for i in np.argsort(-c):
            if kept: d = np.sqrt(((L[kept] - L[i]) ** 2).sum(-1)); j = int(d.argmin())
            if kept and d[j] < t: to[i] = kept[j]
            else: kept.append(i); to[i] = i
        if len(kept) <= n: return {tuple(k): u[v] for k, v in zip(map(tuple, u), to)}, u[kept]
        t += .5
def snap_(o, tab):
    T, kept = tab; q = o.round().astype(int); u, inv = np.unique(q.reshape(-1, 3), axis=0, return_inverse=True); K = tolab(kept); c = []
    for k in map(tuple, u): c.append(T[k] if k in T else kept[((K - tolab(np.array([k]))) ** 2).sum(-1).argmin()])
    return np.array(c)[inv.ravel()].reshape(o.shape).astype('uint8')
def film(view, path, up=2, w=230, h=410, ms=80):
    M = Moving(view); x0, y0 = SET[view]['frame']; kept = [tuple(map(int, k)) for k in M.tab[1]]; pal = {k: i for i, k in enumerate(kept)}; R = [M.frame(k)[y0:y0 + h, x0:x0 + w] for k in range(M.n)]; out = []
    for r in R:
        c = (r[..., 0].astype(int) << 16) | (r[..., 1].astype(int) << 8) | r[..., 2]; u, inv = np.unique(c, return_inverse=True); i = np.array([pal[(v >> 16, v >> 8 & 255, v & 255)] for v in u.tolist()], 'uint8')[inv.ravel()].reshape(c.shape); im = Image.fromarray(np.repeat(np.repeat(i, up, 0), up, 1), 'P'); im.putpalette([v for k in kept for v in k] + [0] * (768 - 3 * len(kept))); out.append(im)
    out[0].save(path, save_all=True, append_images=out[1:], duration=ms, loop=0, disposal=1, optimize=False); print(path, round(os.path.getsize(path) / 1e6, 1), 'MB', len(kept), 'colours', len(out), 'frames'); return R
def crawl(R):
    """Dots that change and change back within three frames: what the eye sees as shimmer."""
    a = np.stack(R).astype(int); c = (a[..., 0] << 16) | (a[..., 1] << 8) | a[..., 2]; back = (c[:-2] == c[2:]) & (c[1:-1] != c[:-2]); return back.mean() * 100, (c[1:] != c[:-1]).mean() * 100
if __name__ == '__main__':
    v = sys.argv[1]; R = film(v, sys.argv[2] if len(sys.argv) > 2 else f'{OUT}/{v}.gif'); np.save(f'{OUT}/{v}-frames.npy', np.stack(R)); print('dots that flip there and back, percent a frame: %.2f; dots that change: %.1f' % crawl(R))

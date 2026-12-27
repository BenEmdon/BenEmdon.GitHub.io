"""People in the place: the drawing stays dot for dot, the place's own lamps decide how light each dot is, and it stands on its shadow."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from over import *
from who import crowd
def lamps(view):
    """How each light falls on the round bodies, by itself."""
    ch = {}
    for p in OpenEXR.File(f'{OUT}/people-{view}+0.exr').parts:
        for k, v in p.channels.items(): ch[k.replace('ViewLayer.', '')] = v.pixels
    L = {}; hit = None
    for g in ('sky', 'sun', 'high', 'gate', 'lamp'):
        a = ch['Combined_' + g][..., :3].mean(-1) * 2; q = a.shape[0] // H; L[g] = np.median(a.reshape(H, q, W, q).swapaxes(1, 2).reshape(H, W, q * q), -1)
    A = ch['Combined'][..., 3] if 'Combined' in ch and ch['Combined'].shape[-1] == 4 else (L['sky'] + L['sun'] > 0).astype(float).repeat(1); q = A.shape[0] // H; L['hit'] = A.reshape(H, q, W, q).mean((1, 3)) > .5 if A.shape[0] != H else A > .5; return L
STEP = dict(evening=dict(  # shade, half, lit by the low sun, lit by the gate or a lamp: what each does to a colour (times, then plus)
    shade=((.60, .56, .76), (8, 4, 20)), half=((.82, .77, .88), (6, 4, 10)), sun=((1.05, .97, .86), (10, 5, -2)), warm=((1.07, .93, .74), (15, 7, -4))),
    night=dict(shade=((.42, .50, .78), (4, 8, 22)), half=((.62, .70, .95), (4, 8, 22)), sun=((.74, .84, 1.06), (4, 10, 24)), warm=((1.04, .86, .62), (18, 6, -6))),
    morning=dict(shade=((.80, .86, 1.0), (0, 4, 8)), half=((.95, .98, 1.02), (2, 3, 4)), sun=((1.06, 1.04, .98), (8, 6, 0)), warm=((1.04, 1.0, .92), (4, 2, 0))))
def smooth_(a, m, r=2):
    w = nd.uniform_filter(m.astype(float), 2 * r + 1); return nd.uniform_filter(np.where(m, a, 0), 2 * r + 1) / np.maximum(w, 1e-6)
def relit(p, L, hour='evening', view='front'):
    """One figure in the place's light: four steps, whole patches, its own colours moved together."""
    a = p['art']; h, w = a.shape[:2]; m = a[..., 3] > 0; y0, x0 = p['v'] - h + 1, p['u'] - p['col']; pad = 12
    def take(g): return np.pad(L[g], pad, mode='edge')[y0 + pad:y0 + pad + h, max(0, x0 + pad):x0 + pad + w]
    if x0 + pad < 0 or x0 + w > W + pad: raise ValueError(p['name'] + ' is off the picture')
    hit = take('hit') & m; near = nd.distance_transform_edt(~hit, return_indices=True)[1]; V = {}
    for g in ('sky', 'sun', 'high', 'gate', 'lamp'): V[g] = smooth_(take(g)[near[0], near[1]], m, 1 if h < 70 else 2)
    direct = V['sun'] if hour == 'evening' else V['high']; warm = 1.3 * V['gate'] + 1.6 * V['lamp']; Lum = tolab(a[..., :3].reshape(-1, 3)).reshape(h, w, 3)
    S = STEP[hour]; step = np.full((h, w), 1); step[(V['sky'] < .30) & (direct < .16)] = 0; step[direct > .30] = 2; step[(warm > (.34 if hour == 'evening' else .16)) & (direct < .55)] = 3
    f = np.zeros((h, w), bool); f[:int(h * .24)] = True; skin = f & (Lum[..., 0] > 62) & (Lum[..., 1] > 2) & (Lum[..., 2] > 8); face = nd.binary_dilation(nd.binary_opening(skin, iterations=1), iterations=2) & f; step[face & (step == 0)] = 1     # a face is never in the dark
    step = nd.median_filter(step, 3 if h < 70 else 5); inn = nd.binary_erosion(m); top_ = inn & ~np.roll(nd.binary_erosion(inn), 1, 0) & ~np.roll(inn, 2, 0)
    if p['key'].startswith('back') or p['key'].endswith('_back'): step[top_ & (np.arange(h)[:, None] < h * .6)] = 3                    # the gate's behind them: it rims their hair and shoulders
    o = a.astype(float).copy()
    if h < 50: step[face] = 2
    blue = np.where((Lum[..., 2] < 4) & (Lum[..., 1] < 6), .45, 1.)[..., None]                       # lamp light on blue or teal cloth only lifts it, or it would turn green
    for i, k in enumerate(('shade', 'half', 'sun', 'warm')): t, b = map(np.array, S[k]); q = m & (step == i); t = 1 + (t - 1) * (blue[q] if i == 3 else 1); b = b * (blue[q] if i == 3 else 1); o[q, :3] = a[q, :3] * t + b * np.clip(Lum[q][:, :1] / 45, .15, 1)
    dep = p['deep']; air = np.clip((dep - 12) / 60, 0, .3); 
    if view == 'front' and air > 0: o[m, :3] = o[m, :3] * (1 - air) + HAZE * air
    glow = (a[..., 0] > 235) & (a[..., 1] > 190) & (a[..., 2] < 170); o[glow, :3] = a[glow, :3]; o[..., :3] = np.clip(np.round(o[..., :3]), 0, 255); p['lit'] = o; p['step'] = step; return p
def footing(D, people, tx=0., pivot=None):
    """Darkest just where they touch the ground: a patch as wide as their feet, softer at its rim."""
    Y, X = np.mgrid[:H, :W]; g = D['id'] == D['P_land']
    for p in people:
        a = p['art'][..., 3] > 0; low = np.where(a[-max(3, len(a) // 22):].any(0))[0] - p['col']; u = p['u'] - (F * tx / p['deep']); cx = u + (low.min() + low.max()) / 2 + .5; r = (low.max() - low.min()) / 2 + max(2, len(a) / 40); flat = .27 if CAM['view'] == 'front' else .42; q = np.hypot((X - cx) / r, (Y - p['v'] + .5) / max(2.2, r * flat))
        D['add'] = D['add'] - g * (np.where(q < 1, 1.5, 0) + np.where((q >= 1) & (q < 1.35), .7, 0))
def place(view, tx=0., hour='evening', people=(), **k):
    """The place itself, drawn from where the eye has slid to."""
    look(view, tx); D = edges(patterns(soften(load(f'-{view}{tx:+g}', '-' + view)))); footing(D, people, tx); D['pic'] = finish(D, hour, **k); return D
def scene(view='front', hour='evening', **k):
    look(view); C = crowd(view); D = place(view, 0., hour, C, **k); L = lamps(view); o = D['pic'].copy(); dep = np.where(D['who'] == D['P_land'], 1e4, D['y'])
    for p in sorted(C, key=lambda p: -p['deep']): relit(p, L, hour, view); lay_on(o, dep, p)
    return fewer(o, 4.5), D, C
def lay_on(o, dep, p, dx=0):
    a = p['lit']; h, w = a.shape[:2]; ys, xs = np.where(a[..., 3] > 0); y, x = ys + p['v'] - h + 1, xs + p['u'] - p['col'] + dx; ok = (y >= 0) & (y < H) & (x >= 0) & (x < W); y, x, ys, xs = y[ok], x[ok], ys[ok], xs[ok]; ok = dep[y, x] > p['deep'] - .15; o[y[ok], x[ok]] = a[ys[ok], xs[ok], :3]; dep[y[ok], x[ok]] = p['deep']
if __name__ == '__main__':
    view = sys.argv[1]; hour = sys.argv[2] if len(sys.argv) > 2 else 'evening'; o, D, C = scene(view, hour); f = frame_(o).astype('uint8') if view == 'front' else o[75:485, 125:355].astype('uint8'); Image.fromarray(o.astype('uint8')).save(f'{OUT}/s-{view}-{hour}.png'); Image.fromarray(np.repeat(np.repeat(f, 3, 0), 3, 1)).save(f'{OUT}/f-{view}-{hour}.png'); print(len(np.unique(o.reshape(-1, 3), axis=0)), 'colours')

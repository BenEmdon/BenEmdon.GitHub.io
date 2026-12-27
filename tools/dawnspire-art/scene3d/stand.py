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
HOUR = dict(  # what the hour does to everybody alike (times, plus), then how far shade and light move a colour (lightness, red, yellow), then the rim's colour and strength
    evening=dict(all=((.93, .87, .92), (4, 2, 6)), shade=(-13, 1, -5), lit=(5, 0, 4), rim=('ffd9a0', .5)),
    night=dict(all=((.66, .72, .94), (6, 10, 22)), shade=(-10, 0, -5), lit=(7, 0, 5), rim=('f6c078', .5)),
    morning=dict(all=((1.0, 1.0, .99), (3, 3, 3)), shade=(-11, 0, -4), lit=(3, 0, 2), rim=('fffbea', .45)))
def smooth_(a, m, r=2):
    w = nd.uniform_filter(m.astype(float), 2 * r + 1); return nd.uniform_filter(np.where(m, a, 0), 2 * r + 1) / np.maximum(w, 1e-6)
def moved(Lum, rgb, m, by, floor=9):
    """A colour a step lighter or darker on the figure's own ramps: the nearest of its own colours, so blue stays blue and hair stays hair."""
    out = rgb.astype(float).copy(); u, n = np.unique(rgb[m], axis=0, return_counts=True); own = u[n > 2]; LO = tolab(own); LU = tolab(u); by = np.array(by, float); to = {}
    for c, l in zip(map(tuple, u), LU):
        t = l + by * [1, 1, min(1., np.hypot(l[1], l[2]) / 14)]; t[0] = max(t[0], min(l[0], floor)); d = np.sqrt((LO[:, 0] - t[0]) ** 2 + 2.2 * (LO[:, 1] - t[1]) ** 2 + 2.2 * (LO[:, 2] - t[2]) ** 2); j = int(d.argmin()); right = (LO[j, 0] - l[0]) * by[0] > 0
        to[c] = own[j] if d[j] < 9 and right else np.clip(np.array(c, float) * (max(t[0], 1) / max(l[0], 1)) ** 1.15, 0, 255)
    ys, xs = np.where(m); out[ys, xs] = [to[tuple(c)] for c in rgb[ys, xs]]; return out
def face_of(a, Lum):
    """The face with its eyes, nose and mouth in it: no lamp ever draws there."""
    h, w = a.shape[:2]; m = a[..., 3] > 0; f = m & (np.arange(h)[:, None] < h * .33); skin = f & (Lum[..., 0] > 60) & (Lum[..., 1] > 1) & (Lum[..., 2] > 10) & (Lum[..., 2] < 44)
    l, n = nd.label(skin); 
    if not n: return np.zeros((h, w), bool)
    big = nd.sum(skin, l, range(1, n + 1)); k = l == int(np.argmax(big)) + 1; k = nd.binary_closing(np.pad(k, 6), np.ones((3, 3)), iterations=3)[6:-6, 6:-6] & m; return nd.binary_fill_holes(k)
def relit(p, L, hour='evening', view='front'):
    """One figure in the place's light. The drawing's own folds decide where a patch of shade ends, so it never ends in a straight line; the face keeps its drawing; the light's edge is one dot."""
    a = p['art']; h, w = a.shape[:2]; m = a[..., 3] > 0; y0, x0 = p['v'] - h + 1, p['u'] - p['col']; pad = 12; back = p['key'].startswith('back') or p['key'].endswith('_back')
    def take(g): return np.pad(L[g], pad, mode='edge')[y0 + pad:y0 + pad + h, max(0, x0 + pad):x0 + pad + w]
    if x0 + pad < 0 or x0 + w > W + pad: raise ValueError(p['name'] + ' is off the picture')
    hit = take('hit') & m; near = nd.distance_transform_edt(~hit, return_indices=True)[1]; V = {}
    for g in ('sky', 'sun', 'high', 'gate', 'lamp'): V[g] = smooth_(take(g)[near[0], near[1]], m, max(2, h // 16))
    Lum = tolab(a[..., :3].reshape(-1, 3)).reshape(h, w, 3); S = HOUR[hour]; direct = V['sun'] if hour == 'evening' else V['high']; warm = 1.3 * V['gate'] + 1.6 * V['lamp']; Y, X = np.mgrid[:h, :w]
    fold = (Lum[..., 0] - smooth_(Lum[..., 0], m, 4)) / 26; v = np.minimum(1.5 * direct, .8) + np.minimum(.8 * warm, .5) + .45 * np.minimum(V['sky'], 1); s = v + .42 * np.clip(fold, -1, 1); q = np.quantile(v[m], (.3, .85))
    face = np.zeros((h, w), bool) if back else face_of(a, Lum); inn = nd.binary_erosion(m); body = m & ~face & inn; cut = min(.42, q[0] + .06)
    dark = nd.binary_opening(body & (s < cut) & (Lum[..., 0] > 16), iterations=1); dark &= ~(nd.binary_dilation(face, iterations=2) & (Y < h * .4))
    lit = nd.binary_opening(body & (s > max(.95, q[1])) & (Lum[..., 0] > 24) & (Lum[..., 0] < 82), iterations=1)
    rgb = a[..., :3].astype(int); o = np.dstack([rgb.astype(float), a[..., 3]]); o[dark, :3] = moved(Lum, rgb, dark | m, S['shade'])[dark]; o[lit, :3] = moved(Lum, rgb, lit | m, S['lit'])[lit]
    t, b = map(np.array, S['all']); o[m, :3] = o[m, :3] * t + b * np.clip(Lum[m][:, :1] / 45, .15, 1)
    col, k = hx(S['rim'][0])[0], S['rim'][1]; side = np.roll(m, 2, 1) & np.roll(m, 1, 1); top = np.roll(m, 2, 0) & np.roll(m, 1, 0)
    if back: rim = inn & ~top & (Y < h * .62) | inn & ~np.roll(m, -2, 1) & (Y < h * .45)       # the gate is in front of them: it rims their hair and shoulders
    else: rim = inn & ~side & (Y < h * .6) & (direct > .22 if hour != 'night' else warm > .1)
    rim &= ~face & (Lum[..., 0] > 20); o[rim, :3] = o[rim, :3] * (1 - k) + col * k * np.clip(.45 + Lum[rim][:, :1] / 120, 0, 1.1)
    dep = p['deep']; air = np.clip((dep - 7) / 40, 0, .22)
    if view == 'front' and air > 0: o[m, :3] = o[m, :3] * (1 - air) + HAZE * air
    glow = (a[..., 0] > 235) & (a[..., 1] > 190) & (a[..., 2] < 170) & (Y > h * .4); o[glow, :3] = a[glow, :3]; o[..., :3] = np.clip(np.round(o[..., :3]), 0, 255); p['lit'] = o; return p
def footing(D, people, tx=0., pivot=None):
    """Darkest just where they touch the ground: a patch as wide as their feet, softer at its rim."""
    Y, X = np.mgrid[:H, :W]; g = D['id'] == D['P_land']
    for p in people:
        a = p['art'][..., 3] > 0; low = np.where(a[-max(3, len(a) // 22):].any(0))[0] - p['col']; u = p['u'] - (F * tx / p['deep']); cx = u + (low.min() + low.max()) / 2 + .5; r = (low.max() - low.min()) / 2 + max(2, len(a) / 40); flat = .27 if CAM['view'] == 'front' else .42; q = np.hypot((X - cx) / r, (Y - p['v'] + .5) / max(2.2, r * flat))
        D['add'] = D['add'] - g * (np.where(q < 1, 1.5, 0) + np.where((q >= 1) & (q < 1.35), .7, 0))
def jamb(D):
    """Seen from above, the gate's lit left edge is one hard pale bar: a mid tone on its outside and a joint every few stones make it stone again."""
    o = D['pic']; P = D['P']; arch = np.isin(D['who'], [i for i, a in P.items() if a['name'] == 'gate arch']); inner = np.isin(D['who'], [i for i, a in P.items() if a['name'] == 'gatehouse']); pale = arch & (o.min(-1) > 150) & (o.max(-1) > 245)
    m = np.zeros_like(pale)
    for y in range(H):
        for x in np.where(pale[y])[0]:
            e = x
            while e < W and pale[y, e]: e += 1
            if e < W and inner[y, e] and e - x <= 4: m[y, x] = True
    if not m.any(): return
    Y, X = np.mgrid[:H, :W]; first = m & ~np.roll(m, 1, 1); top = np.where(m.any(1))[0].min(); o[m] = hx('ffe8a0')[0]; o[first] = hx('f2b45c')[0]; o[m & ((Y - top) % 9 == 8)] = hx('e69a4e')[0]; o[np.roll(first, -1, 1) & arch & ((Y - top) % 3 == 1)] = hx('dc8c50')[0]
def place(view, tx=0., hour='evening', people=(), **k):
    """The place itself, drawn from where the eye has slid to."""
    look(view, tx); D = edges(patterns(soften(load(f'-{view}{tx:+g}', '-' + view)))); footing(D, people, tx); D['pic'] = finish(D, hour, **k); (view == 'top') and jamb(D); return D
def scene(view='front', hour='evening', **k):
    look(view); C = crowd(view); D = place(view, 0., hour, C, **k); L = lamps(view); o = D['pic'].copy(); dep = np.where(D['who'] == D['P_land'], 1e4, D['y'])
    for p in sorted(C, key=lambda p: -p['deep']): relit(p, L, hour, view); lay_on(o, dep, p)
    return fewer(o, 4.5), D, C
def lay_on(o, dep, p, dx=0):
    a = p['lit']; h, w = a.shape[:2]; ys, xs = np.where(a[..., 3] > 0); y, x = ys + p['v'] - h + 1, xs + p['u'] - p['col'] + dx; ok = (y >= 0) & (y < H) & (x >= 0) & (x < W); y, x, ys, xs = y[ok], x[ok], ys[ok], xs[ok]; ok = dep[y, x] > p['deep'] - .15; o[y[ok], x[ok]] = a[ys[ok], xs[ok], :3]; dep[y[ok], x[ok]] = p['deep']
if __name__ == '__main__':
    view = sys.argv[1]; hour = sys.argv[2] if len(sys.argv) > 2 else 'evening'; o, D, C = scene(view, hour); f = frame_(o).astype('uint8') if view == 'front' else o[75:485, 125:355].astype('uint8'); Image.fromarray(o.astype('uint8')).save(f'{OUT}/s-{view}-{hour}.png'); Image.fromarray(np.repeat(np.repeat(f, 3, 0), 3, 1)).save(f'{OUT}/f-{view}-{hour}.png'); print(len(np.unique(o.reshape(-1, 3), axis=0)), 'colours')

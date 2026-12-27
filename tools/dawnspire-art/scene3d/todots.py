"""The model turned into dots: each dot takes the thing it shows most of, its light in clean steps off that thing's own ramp, and joints and rows from where it really is on the wall, the roof or the road."""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, OpenEXR
from scipy import ndimage as nd
from ground import *
OUT = os.environ.get('OUT', '/home/claude/work/people')
hx = lambda s: np.array([[int(h[i:i + 2], 16) for i in (0, 2, 4)] for h in s.split()], float)
# each thing's own ramp for the evening: cool in the shade, warm in the light
RAMP = {k: hx(v) for k, v in dict(
    stone='1d1935 2d2950 433e6b 625985 8d7c97 c09f9c eac8a2', trim='2a2444 453d63 695c80 957f93 c6a59c edcda2 fdedc4', slate='121838 1b2752 283d79 3b5b9f 6687bd a5b2d0 d9d3d6',
    road='2b2240 45354f 67505f 8f6e6a b99278 debb8c f6e0aa', grass='13202f 1a3338 274b40 3f6a45 68894a 9ea956 d6cb74', leaf='0f1a28 163031 22493b 386a41 628a45 9cab50 d4c868', bark='1a1122 301f2e 4c3038 734841 a36e4e d2a067 f0cf90',
    red='2a0d24 54152c 872132 b93839 df654a f29a68 fbc890', gold='54301f 875628 bd8534 e6b448 f9da72 fff0ae fffbdc', cream='4a3c56 756278 a48c92 d2b8a4 f0dcb4 fcf0cc fffbe6', iron='14131f 24243a 3c3f58 5f6580 9096a6 c4c2bc ece2c8', peg='3a3a4c 56566a 77778a 9c9aa6 c0bcc0 dedad4 f4f0e6').items()}
GLOW = {k: hx(v) for k, v in dict(stone='7a3f3c b86a42 e69a4e fbca6c fff0b4', road='8a4a3c c4783f eda94e fdd26e fff2b6', grass='4a5a34 7f8038 bfa446 ecca64 fbeaa0', other='7a3f3c b86a42 e69a4e fbca6c fff0b4', red='7a2430 b03a34 dc6440 f69a58 fdd48c', trim='8a4c42 c47a4c eeaa5c fdd47c fff3c0', leaf='34502e 667034 a4943e d8bc58 f6e698', peg='6a4c50 a07060 d49a70 f4c890 fdeec4', cream='7a4c44 b87c54 e8b06c fad48c fff2c0').items()}
HAZE = hx('8f78a6')[0]
OF = dict(wall='stone', tower='stone', near='stone', trim='trim', slate='slate', land='grass', leaf='leaf', pine='leaf', bark='bark', wood='bark', iron='iron', red='red', gold='gold', banner='red', tent='cream', tentroof='red', awning='red', peg='peg', hill='grass', pane='gold', lamp='gold', court='gold')
BAY = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 + 1 / 32
def hsh(*k): 
    v = 0.
    for i, a in enumerate(k): v = v + np.asarray(a, float) * (12.9898, 78.233, 37.719, 93.989)[i]
    return np.modf(np.abs(np.sin(v) * 43758.5453))[0]
def load(tag='', parts=None):
    ch = {}
    for f in ('what', 'light'):
        for p in OpenEXR.File(f'{OUT}/{f}{tag}.exr').parts:
            for k, v in p.channels.items(): ch[(f, k.replace('ViewLayer.', ''))] = v.pixels
    P = {int(k): v for k, v in json.load(open(f'{OUT}/parts{parts or tag}.json')).items() if v['mat'] != 'body'}; I = np.round(ch[('what', 'Object Index.X')]).astype(int); z = I.shape[0] // H; pos = np.stack([ch[('what', 'Position.' + c)] for c in 'XYZ'], -1); nor = np.stack([ch[('what', 'Normal.' + c)] for c in 'XYZ'], -1)
    thin = {k for k, v in P.items() if v['mat'] in ('iron', 'lamp') or 'post' in v['name'] or v['name'] == 'stall'}
    cell = lambda a: a.reshape(H, z, W, z, *a.shape[2:]).swapaxes(1, 2).reshape(H, W, z * z, *a.shape[2:]); c = cell(I); w = 1 + .9 * np.isin(c, list(thin)); s = np.sort(c, -1); best = np.zeros((H, W)) - 1; ids = np.zeros((H, W), int)
    for j in range(z * z):
        v = c[..., j]; n = ((c == v[..., None]) * w).sum(-1); m = n > best; best[m] = n[m]; ids[m] = v[m]
    u = (np.arange(z) + .5) / z - .5; d = (u[:, None] ** 2 + u[None] ** 2).ravel(); pick = np.where(c == ids[..., None], d, 9).argmin(-1); take = lambda a: np.take_along_axis(cell(a), pick[..., None, None], 2)[:, :, 0]
    p, n = take(pos), take(nor); L = {}
    for g in ('sky', 'sun', 'high', 'gate', 'lamp'):
        a = ch[('light', 'Combined_' + g)][..., :3].mean(-1) * 2; q = a.shape[0] // H; b = a.reshape(H, q, W, q).swapaxes(1, 2).reshape(H, W, q * q); j = (pick // z) * q // z * q + (pick % z) * q // z; L[g] = np.take_along_axis(b, j[..., None], 2)[..., 0]
    return dict(P=P, id=ids, p=p, n=n, L=L, y=np.where(ids > 0, deep(p), 1e4))
def soften(D, r=2):
    """The light without its grain: the middle value among near dots on the same face."""
    for g, a in D['L'].items():
        st = []; ok = []
        for dy in range(-r, r + 1):
            for dx in range(-r, r + 1):
                m = (np.roll(D['id'], (dy, dx), (0, 1)) == D['id']) & ((np.roll(D['n'], (dy, dx), (0, 1)) * D['n']).sum(-1) > .93); st.append(np.where(m, np.roll(a, (dy, dx), (0, 1)), np.nan))
        with np.errstate(all='ignore'): D['L'][g] = np.nan_to_num(np.nanmedian(np.stack(st), 0))
    return D
class Pic:
    """tone: how light, in steps of the ramp; ramp: which; line: dots that are an outline."""
def patterns(D):
    D['P_land'] = [k for k, a in D['P'].items() if a['mat'] == 'land'][0]
    ids, p, n, P = D['id'], D['p'], D['n'], D['P']; add = np.zeros((H, W)); gap = np.zeros((H, W), bool); cap = np.zeros((H, W), bool); alt = np.zeros((H, W), int); cell = np.zeros((H, W), int); put = lambda m, *q: np.where(m, (hsh(*q) * 9e6).astype(int) + 1, cell)
    up = lambda a: np.roll(a, 1, 0); lf = lambda a: np.roll(a, 1, 1)
    for k, a in P.items():
        m = ids == k
        if m.sum() < 6 or a['mat'] in ('court', 'pane', 'lamp', 'iron', 'hill'): continue
        x, y, z = p[..., 0], p[..., 1], p[..., 2]; far = np.median(D['y'][m]); d = F / far; up1 = up(m) & m; lf1 = lf(m) & m
        if a['mat'] in ('wall', 'tower', 'near') or (a['mat'] == 'trim' and ('ledge' in a['name'] or 'cap' in a['name'])):
            if a['kind'] == 'round': s = np.arctan2(y - a['c'][1], x - a['c'][0]) * a['r'][1]
            else: o, u, nn = map(np.array, (a['o'], a['u'], a['n'])); s0 = (x - o[0]) * u[0] + (y - o[1]) * u[1]; s1 = (x - o[0]) * nn[0] + (y - o[1]) * nn[1]; side = np.abs(n[..., 0] * nn[0] + n[..., 1] * nn[1]) < .6; s = np.where(side, s1 + 50, s0)
            flat = np.abs(n[..., 2]) > .7
            if a['mat'] == 'trim':
                b = np.floor(s / max(.9, 9 / d)); g = lf1 & (b != lf(b)) & ~flat; gap |= g; continue
            h = next(q for q in (.23, .3, .45, .6, .9, 1.2, 1.6) if q * d >= 5.2 - (far > 40) * .6); w = h * 2.1; c = np.floor(z / h); jit = hsh(c, k) * .3; b = np.floor(s / w + .5 * (c % 2) + jit); m2 = m & ~flat
            wide = np.abs(s - lf(s)); ok = wide < w / 3.4; g = m2 & ((up1 & (c != up(c))) | (lf1 & (b != lf(b)) & ok & (c == lf(c)))); gap |= g; r = hsh(b, c, k); add += m2 * ~g * (np.where(r > .88, .95, 0) + np.where(r < .13, -.9, 0) + (hsh(b + 5, c, k) - .5) * .5)
            if h * d >= 6.5: cap |= m2 & up(g) & ~g & (c != up(up(c)))
            cell = put(m2, b, c, k)
        elif a['mat'] == 'slate':
            if 'pitch' in a: o, u = np.array(a['o']), np.array(a['u']); s = (x - o[0]) * u[0] + (y - o[1]) * u[1]; per = None
            else: s = np.arctan2(y - a['c'][1], x - a['c'][0])
            h = next(q for q in (.35, .5, .7, .95, 1.3, 1.8) if q * d >= 5.); c = np.floor((z - (a.get('z') or [0])[0]) / h)
            if 'pitch' in a: b = np.floor(s / (h * 1.1) + .5 * (c % 2))
            else: N_ = max(8, round(2 * np.pi * a['r'][0] / (h * 1.15))); b = np.floor(s / (2 * np.pi) * N_ + .5 * (c % 2) + .2)
            dn = np.roll(c, -1, 0); g1 = m & np.roll(m, -1, 0) & (c != dn); run = lf1 & (b != lf(b)); cnt = np.zeros((H, W))
            wide = nd.uniform_filter(run.astype(float), (1, 9)); g2 = run & (wide < .34); gap |= g1 | g2; r = hsh(b, c, k); add += m * ~(g1 | g2) * (np.where(r > .82, .8, 0) + np.where(r < .15, -.7, 0)); cap |= m & up(g1) & ~g2 & (h * d > 6); cell = put(m, b, c, k)
        elif a['mat'] == 'land':
            off = x - road(y); hw = half(y); wob = .16 * np.sin(y * 3.1) + .1 * np.sin(y * 7.3 + 1); on = m & (np.abs(off) < hw + wob * np.minimum(1, 8 / np.maximum(y, 1))); D['road'] = on
            KS = .092; sz = lambda q: KS * np.sqrt(q); R = 2 * np.sqrt(np.maximum(y, .1)) / KS * .62; r_ = np.floor(R); yc = ((r_ + .5) / .62 * KS / 2) ** 2; w = sz(yc) * 1.2
            if CAM['view'] == 'top': R = y / .46; r_ = np.floor(R); w = .5     # from above the cobbles are all one size
            cc = np.floor(off / w + .5 * (r_ % 2) + (hsh(r_) - .5) * .4); L1 = up(on) & on; g = on & ((L1 & (r_ != up(r_))) | (lf(on) & on & (cc != lf(cc)) & (r_ == lf(r_)))); gap |= g
            r = hsh(cc, r_); add += on * ~g * (np.where(r > .8, .8, 0) + np.where(r < .2, -.8, 0) + (hsh(cc, r_ + 9) - .5) * .6); hh = np.abs(R - up(R)); cell = put(on, cc, r_); hz = on & L1 & (r_ != up(r_)); vt = g & ~hz; tall = on & (np.abs(R - np.roll(R, 1, 0)) < .24); gap |= tall & ((np.roll(hz, 1, 0) & (lf(vt) | np.roll(vt, -1, 1) | np.roll(lf(vt), -1, 0) | np.roll(np.roll(vt, -1, 1), -1, 0))) | (np.roll(hz, -1, 0) & (lf(vt) | np.roll(vt, -1, 1)))); cap |= tall & (np.roll(hz, 1, 0) | lf(vt)) & ~g; D['low'] = tall & (np.roll(hz, -1, 0) | np.roll(vt, -1, 1)) & ~g
        elif a['mat'] in ('leaf',):
            B = np.array(a['balls']); q = p[m] + (hsh(np.floor(p[m] * (18 if 'near' in a else 9)).sum(-1))[:, None] - .5) * (.10 if 'near' in a else .16); e = ((q[:, None] - B[None, :, :3]) ** 2).sum(-1) - B[None, :, 3] ** 2; i = np.zeros((H, W), int); i[m] = e.argmin(1) + 1; alt += i * m; bz = np.zeros((H, W)); bz[m] = (q[:, 2] - B[e.argmin(1), 2]) / B[e.argmin(1), 3]
            g = m & np.roll(m, -1, 0) & (np.roll(i, -1, 0) != i) & (bz < .2); add += m * np.clip(bz * 1.1, -1.2, .9) - g * 1.; 
        elif a['mat'] == 'bark' and 'near' in a['name']:
            s = np.arctan2(y - a['c'][1], x - a['c'][0]) * 3.2 + .35 * np.sin(z * 2.6) + .15 * np.sin(z * 7); b = np.floor(s * 1.6); g = lf1 & (b != lf(b)) & (hsh(b, np.floor(z * 1.7 + b * .37)) < .72); add -= g * .95; add += m * np.roll(g, 1, 1) * .5
        elif a['mat'] in ('tent', 'tentroof'):
            s = np.floor((np.arctan2(y - a['c'][1], x - a['c'][0]) / (2 * np.pi) + .03) * (14 if a['mat'] == 'tentroof' else 14)); alt += m * (s.astype(int) % 2 + 1); g = lf1 & (s != lf(s)); add -= g * .8
        elif a['mat'] == 'awning': o, u = np.array(a['o']), np.array(a['u']); s = np.floor(((x - o[0]) * u[0] + (y - o[1]) * u[1]) / .34); alt += m * (s.astype(int) % 2 + 1)
        elif a['mat'] == 'wood' and a['kind'] == 'flat' and 'door' in a['name']: o, u = np.array(a['o']), np.array(a['u']); s = np.floor(((x - o[0]) * u[0] + (y - o[1]) * u[1]) / .42); gap |= lf1 & (s != lf(s))
    D.update(add=add, gap=gap, cap=cap, alt=alt, cell=cell * ~gap); return D
def edges(D):
    """The nearer thing's own rim, and the folds inside it."""
    y, ids, n = D['y'], D['id'], D['n']; mat = np.array([0] + [list(OF).index(D['P'][i]['mat']) + 1 if i in D['P'] else 0 for i in range(1, max(D['P']) + 1)])[ids]; out = np.zeros((H, W), bool); lit = np.zeros((H, W), bool); fold = np.zeros((H, W), bool)
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        q = np.roll(y, (dy, dx), (0, 1)); j = np.roll(ids, (dy, dx), (0, 1)); jump = (q - y) / np.minimum(y, 200); J = .035 if CAM['view'] == 'front' else .006; e = (j != ids) & (jump > J); same = (j != ids) & ~e & (jump > -J) & (np.roll(mat, (dy, dx), (0, 1)) != mat); out |= e
        if (dy, dx) in ((1, 0), (0, 1)): lit |= e
        c = (np.roll(n, (dy, dx), (0, 1)) * n).sum(-1); fold |= (j == ids) & (c < .75) & ((dy, dx) in ((1, 0), (0, 1)))
        if (dy, dx) in ((1, 0),): D['under'] = same & (np.roll(D['p'][..., 2], (dy, dx), (0, 1)) > D['p'][..., 2])
    D.update(out=out & (ids > 0), lit=lit, fold=fold & (ids > 0)); return D
LOOK = dict(evening=dict(sky=1.05, sun=2.6, gate=1., lamp=1., lo=.12, hi=1.7), )
def tones(D, sky=2.5, sun=6.2, high=0., gate=9., lamp=11., base=.15, bow=.8):
    """How light each dot is, in steps, from the four lights; and how much of it is lamp light."""
    L = D['L']; turf = np.where((D['P_land'] == D['id']) & ~D['road'], .55, np.where(D['P_land'] == D['id'], .8, 1.)); cool = turf * sky * np.clip(L['sky'], 0, 1.2) ** bow + sun * np.clip(L['sun'], 0, 1) ** .95 + high * np.clip(L['high'], 0, 1) ** .95; warm = 3.2 * np.log1p(gate * np.clip(L['gate'], 0, 9) * (np.abs((D['p'][..., :2] - G) @ U) < 7.6)) / np.log(12) * (D['y'] < 60) + 3.0 * np.log1p(lamp * np.clip(L['lamp'], 0, 9)) / np.log(12); warm_ = gate * np.clip(L['gate'], 0, 3) ** .6 * (D['y'] < 60) * .62 + lamp * np.clip(L['lamp'], 0, 3) ** .6 * .5; q = D['p'][..., :2] - G; ins = -(q @ N); inside = (D['y'] < 40) & (np.abs(q @ U) < 2.6) & (ins > -.68) & (ins < 7.5) & (D['p'][..., 2] < BASE + 5.4) & (D['p'][..., 2] > BASE - .2); warm = np.where(inside & (gate > 0), 1.25 + np.clip((ins + .7) / 4.6, 0, 1) * 2.3 + .7 * (np.abs(D['n'][..., 2]) < .3), np.minimum(warm, 5.2)); cool = np.where(inside, cool * .55, cool)
    D['inside'] = inside; onland = D['P_land'] == D['id']
    if CAM['view'] == 'top': warm = np.where((ins > 2) & ~inside, np.minimum(warm * .45, 1.6), warm); warm = np.where(onland & ~D['road'], np.minimum(warm * .55, 1.5), warm)       # from above you'd see the lamps in the yard: a glow, not a fire
    cool = np.minimum(cool + base, 5.); c = D['cell']; lab_ = np.unique(c)[1:]
    if len(lab_):  # a stone, a slate or a cobble has one tone, unless a shadow's edge runs over it
        for a in (cool, warm):
            md = nd.median(a, c, lab_); lo = nd.minimum(a, c, lab_); hi = nd.maximum(a, c, lab_); i = np.searchsorted(lab_, c).clip(0, len(lab_) - 1); one = (c > 0) & ((hi - lo)[i] < 1.7); a[one] = md[i][one]
    return cool, warm
def paint(D, dith=.34, **k):
    P, ids = D['P'], D['id']; cool, warm = tones(D, **{**HOURS[D.get('hour', 'evening')], **k}); D['cool'], D['warm'] = cool, warm; o = np.zeros((H, W, 3)); by = np.tile(BAY, (H // 4 + 1, W // 4 + 1))[:H, :W] - .5; y = D['y']
    big = np.zeros((H, W), bool); add = D['add'].copy(); add -= D['gap'] * np.where(y < 34, 1.25, .85); add += D['cap'] * .8; add -= D['low'] * .6; add += D['fold'] * .5; add -= D.get('under', 0) * 1.1
    for i, a in P.items():
        m = ids == i
        if not m.any(): continue
        mt = a['mat']; r = RAMP[OF[mt]]; g = GLOW.get(OF[mt], GLOW['other'])
        def lay(m, r, g, dd, off=0):
            dd = np.where(D['cell'][m] > 0, 0, dd)
            t = np.clip(np.round(cool[m] + add[m] + off + by[m] * dd), 0, len(r) - 1).astype(int); c = r[t]; c0 = c; w = warm[m] + add[m] * .5 + by[m] * dd; gi = np.clip(np.round(w - .8), 0, len(g) - 1).astype(int); hot = (mt != 'slate') & (warm[m] > .8) & (w > .7) & (g[gi] @ [.3, .55, .15] > c @ [.3, .55, .15] + 6); fr = hot & (warm[m] < 1.55); c = np.where(hot[:, None], g[gi], c); c[fr] = np.round(c0[fr] * .5 + g[np.minimum(gi[fr], 1)] * .5); o[m] = c
        if mt == 'land': rd = D['road']; lay(m & rd, RAMP['road'], GLOW['road'], dith); lay(m & ~rd, RAMP['grass'], GLOW['grass'], dith * .6)
        elif mt in ('tent', 'tentroof', 'awning'): lay(m & (D['alt'] == 1), RAMP['red'], g, 0); lay(m & (D['alt'] != 1), RAMP['cream'], g, 0, -.6)
        elif mt in ('pane', 'lamp', 'court'): o[m] = RAMP['gold'][4]
        elif mt == 'hill': o[m] = (RAMP['grass'][3 - a['k'] // 2] * .0 + (HAZE * (.45, .68, .88)[a['k']] + RAMP['grass'][3] * (.55, .32, .12)[a['k']]).round())
        else: lay(m, r, g, dith if mt in ('wall', 'tower') else 0, .25 if mt == 'trim' else 0)
        e = m & D['out'] 
        far = np.median(y[m])
        if mt in ('land', 'hill', 'court') or a['name'] == 'gatehouse' and CAM['view'] == 'top': e &= ~(D['inside'] | (mt in ('land', 'hill', 'court')))
        if far < 38: o[e] = np.where((D['lit'][e] & (cool[e] > 3.2))[:, None], r[1 if far < 12 else 2], r[0 if far < 30 else 1])
        elif far < 70: o[e & ~D['lit']] = r[1]
    # air: far things paler, in three steps
    for lo, hi, q in ((38, 45, .2), (45, 80, .34)):
        m = (y >= lo) & (y < hi); o[m] = np.round(o[m] * (1 - q) + HAZE * q)
    return o
DUSK = {k: v.copy() for k, v in RAMP.items()}; DUSKG = {k: v.copy() for k, v in GLOW.items()}
HOURS = dict(evening=dict(sky=2.5, sun=6.2, high=0., gate=9., lamp=11., base=.15), morning=dict(sky=2.9, sun=0., high=5.2, gate=0., lamp=0., base=.35), night=dict(sky=2.2, sun=0., high=3.8, gate=10., lamp=20., base=.25))
def hour_(h):
    """The same ramps at another hour: only the colours of the light change."""
    global HAZE
    day = dict(stone='2b3044 434a62 616b84 8790a4 b0b4bc d6d2c8 f4ecd8', trim='3a3f54 596178 7f889c a9aeb8 d0cec6 eee6d2 fffae8', slate='15244a 1f3a72 2f56a0 4a78c4 74a2dc a8c8ec dcebf6', road='40394a 5c505c 7e6c70 a48e84 c8b09a e4d2b4 f8ecd0', grass='153230 1f4c38 357040 559448 84b454 b4d068 e2ea90', leaf='11292c 1a4434 2a663c 468a44 72ac4c a4cc5e dce68a', bark='2a1c24 452e32 684638 8e6246 b6865c dcb482 f4dcb0')
    for k, v in DUSK.items():
        if h == 'evening': RAMP[k] = v.copy()
        elif h == 'morning': RAMP[k] = hx(day[k]) if k in day else np.clip(v * [1.04, 1.06, 1.0] + [4, 8, 10], 0, 255).round()
        else: RAMP[k] = np.clip(v * [.42, .52, .80] + [4, 8, 20], 0, 255).round()
    HAZE = dict(evening=hx('8f78a6'), morning=hx('b6cfe2'), night=hx('26335f'))[h][0]
def frame_(o, x0=125, y0=85, w=230, h=410): return o[y0:y0 + h, x0:x0 + w]

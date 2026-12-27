"""The six moments of the story: his people, twice the dots, in his places. Every picture 480 by 440, in layers, for comic.js."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stages import *
from busts import *
import busts, json
import big, palette, portrait
from fighters import unpink
up2 = lambda o: o  # nothing's enlarged any more: people are as big as his drawings make them, or drawn afresh at the finer dots (big.py)
NPY = '/home/claude/work/scenes/npy/'
W, H = 480, 440
pane = lambda: np.zeros((H, W, 4), np.uint8)
def got(name, fn):
    f = f'/tmp/mom-{name}.npy'
    try: return np.load(f)
    except Exception: o = fn(); np.save(f, o); return o.copy()
def fig(n, box, size=5.33, k=44, twice=True, magenta=True):
    def f():
        o = redot(n, box, size=size, solo=True, k=k)
        if magenta:
            o = rimfix(o); L = lab(o[..., :3]); q = (o[..., 3] > 0) & (np.abs((hue(L) + 28 + 180) % 360 - 180) < 41) & (np.hypot(L[..., 1], L[..., 2]) > 11)
            for y, x in zip(*np.where(q)):
                a = o[max(0, y - 1):y + 2, max(0, x - 1):x + 2].reshape(-1, 4); z = q[max(0, y - 1):y + 2, max(0, x - 1):x + 2].reshape(-1); a = a[(a[:, 3] > 0) & ~z]
                if len(a): o[y, x, :3] = a[a[:, :3].sum(1).argmin(), :3]
                else: o[y, x] = 0
        o = trim(tidy(o)); return up2(o) if twice else o
    return got(f'{n}-{"_".join(map(str, box))}-{size}-{twice}', f)
FIG = dict(her_back=('02', (308, 260, 711, 1112)), her_go=('04', (462, 444, 984, 1283)), him_up=('07', (1042, 77, 1496, 961)), bec_back=('09', (1572, 165, 1767, 680)), bec_say=('10', (360, 75, 643, 587)), bec_glad=('10', (723, 74, 948, 586)), bec=('10', (114, 75, 320, 588)),
  her_kneel=('01', (990, 556, 1265, 912)), him_kneel=('08', (867, 654, 1150, 1032)), him_go=('08', (498, 636, 833, 1020)), her_b=('01', (1411, 63, 1601, 548)), him_b=('08', (1272, 74, 1507, 619)), gloam=('51', (718, 280, 1040, 851)))
def body(k, twice=False): n, b = FIG[k]; p = neat(fig(n, b, twice=twice, magenta=n != '51'), 60 if twice else 16); return p
def brown(p):
    """Her hair is light brown, near and far."""
    L = lab(p[..., :3]); h = hue(L); C = np.hypot(L[..., 1], L[..., 2]); q = p.copy(); m = (p[..., 3] > 0) & (h > 12) & (h < 72) & (C > 5) & ((L[..., 0] < 74) | (C > 17)); r = np.array([hexc(c)[:3] for c in '2b1a18 452b22 63402c 855a3a a67a50 c49c70'.split()]); q[..., :3][m] = r[np.clip(((L[..., 0][m] - 22) / 54 * 6).astype(int), 0, 5)]; return q
def neat(p, least=16):
    """No leftovers of the sheet's pink, and nothing floating about by itself."""
    from fighters import unpink
    o = unpink(p); L = lab(o[..., :3]); h = hue(L) % 360; ch = np.hypot(L[..., 1], L[..., 2]); al = o[..., 3] > 0; red = al & ((h < 38) | (h > 320)) & (ch > 9) & ~nd.binary_erosion(al, np.ones((3, 3)), 2); gold = al & (h > 52) & (h < 100) & (ch > 11)
    for y, x in zip(*np.where(red)):                                             # the sheet's pink left at the tips of fair hair
        y0, y1, x0, x1 = max(0, y - 2), y + 3, max(0, x - 2), x + 3; g = gold[y0:y1, x0:x1]
        if g.sum() >= max(3, .55 * al[y0:y1, x0:x1].sum()): c_ = o[y0:y1, x0:x1, :3][g]; o[y, x, :3] = c_[c_.sum(1).argmin()]
    l, c = nd.label(o[..., 3] > 0, np.ones((3, 3))); n = nd.sum(o[..., 3] > 0, l, range(1, c + 1)); o[np.isin(l, [i + 1 for i in range(c) if n[i] < least])] = 0; return o
def put(o, p, cx, foot_, flip=False): return stick(o, p, int(cx - p.shape[1] // 2), int(foot_ - p.shape[0]), flip)
def crop(o, x, y): return o[y:y + H, x:x + W].copy()
def night(o, k=(.42, .5, .8), sat=.8): return light(o, k, sat)
def bob(p): q = np.zeros_like(p); q[1:] = p[:-1]; return q
def sway(p, f, n, y0, amp=1.4, long=16., pin=None):
    """Cloth and hair in a bit of wind: each row goes over by a dot or two, more the lower it is."""
    q = np.zeros((p.shape[0], p.shape[1] + 8, 4), np.uint8)
    for y in range(p.shape[0]): u = max(0, (y - y0) / max(1, p.shape[0] - y0)); d = int(round(np.sin(y / long - f / n * 2 * np.pi) * amp * u ** .8)); q[y, 4 + d:4 + d + p.shape[1]] = p[y]
    return q
def flame(o, x, y, h, f, tones=('c8541c', 'f48c24', 'fcc048', 'fff0a0', 'fffbe4')):
    """A flame h dots tall, its foot at x, y."""
    Y, X = np.mgrid[:o.shape[0], :o.shape[1]]; p = f / 8 * 2 * np.pi; u = (y - Y) / h
    for i, c in enumerate(tones): k = 1 - i * .19; hh = k * (1 + .05 * np.sin(p * 2 + i)); v = u / hh + (0 if i else 0) - i * .02; w = h * .24 * k * np.sin(np.clip(v * 1.05 + .16, 0, 1) ** .62 * np.pi) ; c0 = x + np.sin(p + v * 4.2) * v * h * .055; m = (v > -.06) & (v < 1) & (np.abs(X - c0) < w); o[m] = hexc(c)
    return o
def rays(o, x, y, col, n=22, seed=1, r0=30, r1=400, k=.5, turn=0.):
    """Rays, in dots, out from a point."""
    Y, X = np.mgrid[:o.shape[0], :o.shape[1]]; a = np.arctan2(Y - y, X - x) + turn; r = np.hypot(X - x, Y - y); g = np.random.default_rng(seed); s = np.zeros(o.shape[:2])
    for i in range(n): t = i / n * 2 * np.pi + g.random() * .2; w = .03 + g.random() * .07; d = np.abs((a - t + np.pi) % (2 * np.pi) - np.pi); s = np.maximum(s, np.clip(1 - d / w, 0, 1) * (.6 + .4 * g.random()))
    b = np.tile(BAY, (o.shape[0] // 4 + 1, o.shape[1] // 4 + 1))[:o.shape[0], :o.shape[1]]; m = (r > r0) & (s * k * np.clip(1.15 - r / r1, 0, 1) * 1.6 > b); o[m] = hexc(col); return o
def lum(o, x, y, r, cols, k=1.):
    """A pool of light on nothing: whole dots of a few colours, thinning out."""
    Y, X = np.mgrid[:o.shape[0], :o.shape[1]]; d = np.hypot(X - x, Y - y) / r; b = np.tile(BAY, (o.shape[0] // 4 + 1, o.shape[1] // 4 + 1))[:o.shape[0], :o.shape[1]]
    for i, c in enumerate(cols): m = b < (1 - d * (1 + i * .55)) * k * 1.3; o[m] = hexc(c)
    return o

# ---- the room at the top of the tower
def warmed(o, x, y, k=1.):
    """Everything lit gold from a point, in three steps with dots between them."""
    Y, X = np.mgrid[:o.shape[0], :o.shape[1]]; d = np.hypot(X - x, Y - y); b = np.tile(BAY, (o.shape[0] // 4 + 1, o.shape[1] // 4 + 1))[:o.shape[0], :o.shape[1]] - .5; s = np.clip(np.round((1.25 - d / 300 * 1.0) * 3 + b), 0, 3).astype(int); c = o[..., :3].astype(float); add = np.array([[1, 1, 1], [1.35, 1.12, .92], [1.75, 1.35, .9], [2.2, 1.6, .85]])[s]; q = o.copy(); q[..., :3] = np.clip(np.round(c * (1 + (add - 1) * k) + (s[..., None] * np.array([7, 4, 0]) * k)), 0, 255); return q

# ---- the sheets
def small(im, path):
    """Saved with a colour table: there are never more than the palette's."""
    a = im.astype(int); code = np.where(a[..., 3] > 0, (a[..., 0] << 16 | a[..., 1] << 8 | a[..., 2]) + 1, 0); u, inv = np.unique(code, return_inverse=True); u = list(u) if u[0] == 0 else [0] + list(u); k = inv.reshape(code.shape) + (0 if code.min() == 0 else 1); assert len(u) <= 256, len(u)
    q = Image.fromarray(k.astype(np.uint8), 'P'); q.putpalette([0, 0, 0] + [int(v) for c in u[1:] for v in ((c - 1) >> 16, (c - 1) >> 8 & 255, (c - 1) & 255)]); q.save(path, transparency=0, optimize=True); print(path.split('/')[-1], len(u) - 1, 'colours', os.path.getsize(path) // 1024, 'KB')
BRIGHT = {'tower-2', 'tower-3', 'change-2', 'change-3', 'change-5', 'freed-3', 'freed-4', 'sundown-1', 'cure-1', 'cure-2', 'cure-3', 'home-2', 'home-3', 'opening-4'}
KEEP = {'torch-1': 'ink stone slate wood sand gold'.split(), 'tower-4': 'ink stone slate wood sand gold blue'.split(), 'opening-2': 'ink stone slate wood sand gold blue plum'.split(), 'opening-4': 'ink stone slate wood sand red gold leaf skin'.split()}
KEEP['tower-2'] = KEEP['change-2'] = KEEP['change-3'] = 'ink stone slate wood sand gold blue leaf'.split(); KEEP['home-2'] = KEEP['home-3'] = KEEP['opening-4']
def paint_(o, name):
    """On the game's palette: a whole view is dithered between two neighbours, a figure goes to the nearest."""
    full = (o[..., 3] > 0).mean() > .5; return palette.view(o, name not in BRIGHT, KEEP.get(name)) if full else unlit(palette.calm(o, True), name)
def unlit(o, name):
    """The red of eyes and the purple of the dark are only for eyes and the dark."""
    if name in ('change-4', 'freed-1'): return o
    for a, b in (('ff4a38', 'cf7460'), ('b060f0', 'a68cb0'), ('8ae060', 'a4ba7a')): o[(o == hexc(a)).all(-1)] = hexc(b)
    return o
ASDRAWN = set('her him who body face lids laugh glad king queen father mother fig hem sleeper crowd robe hat paper'.split())
def own_(layers, mine):
    """People keep the colours of the artist's sheets, as many of them as the file has room for beside its view."""
    if not mine: return
    cols = lambda L: np.unique(np.concatenate([f[f[..., 3] > 0][:, :3] for f in L if f[..., 3].any()] or [np.zeros((0, 3), np.uint8)]), axis=0); used = len(cols([f for k, L in layers.items() if k not in mine for f in L])); room = min(170, 252 - used); P = [f for k in mine for f in layers[k]]; q = np.concatenate([f[f[..., 3] > 0][:, :3] for f in P]); u, inv, n = np.unique(q, axis=0, return_inverse=True, return_counts=True); inv = inv.ravel(); print('  room for', room, 'of', len(u))
    if len(u) > room:
        L = lab(u); w = n ** .5; i = [int(n.argmax())]; d = ((L - L[i[0]]) ** 2).sum(-1)
        while len(i) < room: j = int((d * w).argmax()); i.append(j); d = np.minimum(d, ((L - L[j]) ** 2).sum(-1))
        c = L[i]
        for _ in range(8): nr = np.concatenate([((L[s:s + 4096, None] - c[None]) ** 2).sum(-1).argmin(1) for s in range(0, len(L), 4096)]); c = np.array([(L[nr == j] * n[nr == j, None]).sum(0) / n[nr == j].sum() if (nr == j).any() else c[j] for j in range(room)])
        nr = np.concatenate([((L[s:s + 4096, None] - c[None]) ** 2).sum(-1).argmin(1) for s in range(0, len(L), 4096)]); rep = np.array([u[nr == j][n[nr == j].argmax()] if (nr == j).any() else u[0] for j in range(room)]); u = rep[nr]
    q = u[inv]; at = 0
    for f in P: m = f[..., 3] > 0; f[m, :3] = q[at:at + m.sum()]; at += m.sum()
def sheet_(name, layers, colours=150):
    mine = {k for k in layers if k in ASDRAWN}; layers = {k: [np.array(f) if k in mine else paint_(f, name) for f in L] for k, L in layers.items()}; own_(layers, mine); fr = []; ix = {}
    for k, L in layers.items(): ix[k] = list(range(len(fr), len(fr) + len(L))); fr += L
    cells = []; uniq = {}
    for f in fr:
        ys, xs = np.where(f[..., 3] > 0)
        if not len(ys): cells.append(None); continue
        y0, x0 = int(ys.min()), int(xs.min()); c = f[y0:ys.max() + 1, x0:xs.max() + 1]; key = (c.shape, c.tobytes()); uniq[key] = c; cells.append((key, x0, y0))
    x = y = row = 0; at = {}
    for key, c in sorted(uniq.items(), key=lambda e: (-e[1].shape[0], -e[1].shape[1])):
        h, w = c.shape[:2]
        if x + w > 960: x = 0; y += row + 1; row = 0
        at[key] = (x, y); x += w + 1; row = max(row, h)
    im = np.zeros((y + row, 960, 4), np.uint8)
    for key, (a, b) in at.items(): c = uniq[key]; im[b:b + c.shape[0], a:a + c.shape[1]] = c
    small(im, OUT + f'moment-{name}.png')
    q = [[0, 0, 1, 1, 0, 0] if c is None else [*at[c[0]], c[0][0][1], c[0][0][0], c[1], c[2]] for c in cells]; return {k: [q[i] for i in v] for k, v in ix.items()}
def starry(n, y1, seed=1, x0=0, x1=W, y0=4): r = np.random.default_rng(seed); return [[int(x0 + r.random() * (x1 - x0)), int(y0 + r.random() * (y1 - y0))] for _ in range(n)]

# ---- the pictures
NIGHT = lambda: np.array(Image.open(OUT + 'title-night.png').convert('RGBA'))[250:690, 560:1040].copy()
DAY = lambda: np.array(Image.open(OUT + 'title-day.png').convert('RGBA'))[250:690, 560:1040].copy()
TIP_ = (239, 84)
def rounds(x, y, n=16, k=.42):
    """The light going round: two long beams, seen from the ground, so they're thin side on and wide towards you."""
    out = []; Y, X = np.mgrid[:H, :W]; b = np.tile(BAY, (H // 4, W // 4)); a = np.arctan2(Y - y, X - x); r = np.hypot(X - x, Y - y)
    for i in range(n):
        o = pane(); t = i / n * np.pi * 2
        for s in (0, np.pi): dx, dy = np.cos(t + s), np.sin(t + s) * .16; q = np.arctan2(dy, dx); long = 40 + 330 * abs(np.cos(t + s)); w = .05 + .05 * abs(np.sin(t)); d = np.abs((a - q + np.pi) % (2 * np.pi) - np.pi); v = np.clip(1 - d / w, 0, 1) * np.clip(1.1 - r / long, 0, 1); o[(v * k * 1.5 > b) & (r > 7)] = hexc('f8d890')
        out.append(o)
    return out
def o1(): return sheet_('opening-1', dict(sky=[NIGHT()], round=rounds(*TIP_)), 200), dict(tip=TIP_, stars=starry(26, 70))
def o3():
    f = crop(np.load(NPY + 'stage-arches.npy'), 400, 186); back = night(f, (.34, .5, .82), .8); Y, X = np.mgrid[:H, :W]; m = (np.tile(BAY, (H // 4, W // 4)) < (Y - 300) / 160); back[m] = light(back, (.6, .6, .7))[m]
    p = body('bec_back', True); L = lantern(); fr = []
    for i in range(8): o = pane(); s = sway(p, i, 8, 60, 2.2, 22); d = [0, -1, -2, -1, 0, 1, 2, 1][i]; put(o, s, 238, 366); put(o, L, 257 + d, 361); fr.append(o)
    lit = back.copy(); shade_(lit, 240, 364, 38); glow(lit, 260, 350, 130, (255, 170, 80), 1.); return sheet_('opening-3', dict(back=[lit], fig=fr), 200), dict(stars=starry(50, 200), tip=(257, 348), tips=[0, 0, -1, 0, -2, 0, -1, 0, 0, 0, 1, 0, 2, 0, 1, 0])
def royal(which, prop=False):
    """The king or the queen from the big poses, at twice the dots, with nothing in the hand unless it's wanted."""
    n, i = {'king': ('74', 0), 'queen': ('75', 0)}[which]; o = redot(n, figures(n)[i], own=True, solo=True)
    return o
def kingly():
    """The king without his staff, and his hand by itself."""
    k = royal('king'); L = lab(k[..., :3]); Y, X = np.mgrid[:k.shape[0], :k.shape[1]]; hand = k[47:58, 2:9].copy(); hand[lab(hand[..., :3])[..., 0] < 45] = 0; k[(X < 9) & (Y > 26) & ~((X > 7) & (Y > 60))] = 0; k[(X < 11) & (Y > 26) & (hue(L) > 40) & (np.hypot(L[..., 1], L[..., 2]) > 8)] = 0; return up2(trim(tidy(k)))[:, ::-1], up2(hand)[:, ::-1]
QUEEN = lambda: redot('75', figures('75')[0], own=True, solo=True)
def strands(p, f, n, a, b, y0, amp=1.6):
    """The hair at the sides moves, the face between columns a and b doesn't."""
    q = p.copy(); s = sway(p, f, n, y0, amp, 13.)[:, 4:-4]; q[:, :a] = s[:, :a]; q[:, b:] = s[:, b:]; return q
def on_(p, cx, foot_, flip=False): o = pane(); return put(o, p, cx, foot_, flip)
def shafts(x, wide, lean=.5, col='a8b8ec', k=.5):
    o = pane(); Y, X = np.mgrid[:H, :W]; b = np.tile(BAY, (H // 4, W // 4)); d = np.abs(X - x - Y * lean) / (wide * (.6 + Y / H * .8)); o[(np.clip(1.1 - d, 0, 1) * k * (1.15 - Y / H * .5) > b)] = hexc(col); return o
def longer(p, rows):
    """A close-up stops at the chest. Its cloth goes on down in straight folds, into the dark."""
    w = p.shape[1]; pad = 34; out = np.zeros((p.shape[0] + rows, w + 2 * pad, 4), np.uint8); out[:p.shape[0], pad:pad + w] = p; e = p[-4:]; b = np.tile(BAY, (rows // 4 + 1, w // 4 + 20))[:rows, :w + 2 * pad]; X = np.arange(w + 2 * pad) - pad - w / 2; hit = np.where(e[-1, :, 3] > 0)[0]; x0, x1 = hit.min(), hit.max()
    for y in range(rows):
        t = y / rows; k = 1 + .42 * t; sx = np.round(X / k + w / 2 + 1.6 * np.sin(y * .07 + X * .05) * min(1, y / 14) + (b[y] - .5) * 1.2).astype(int); ok = (X / k + w / 2 > x0 - .5) & (X / k + w / 2 < x1 + .5); q = e[3 - (y % 3 == 1), np.clip(sx, x0, x1)].copy(); q[q[:, 3] == 0] = e[-1, x0]; q[~ok] = 0; d = b[y] < t * 1.5; q[d, :3] = np.round(q[d, :3] * .6); d = b[y] < t * 1.5 - .7; q[d, :3] = np.round(q[d, :3] * .6); out[p.shape[0] + y] = q
    return out
def shade_(o, x, y, w, c='04060e', k=.75): Y, X = np.mgrid[:H, :W]; d = np.hypot((X - x) / w, (Y - y) / (w * .22)); m = (np.tile(BAY, (H // 4, W // 4)) < (1.1 - d) * k * 1.5) & (d < 1); a = o[m]; a[:, :3] = np.round(a[:, :3] * .45); o[m] = a; return o
LOW = 352
def demon(solid=True, twice=True): p = fig('35', (1368, 709, 1765, 1275), size=5.33, twice=twice, magenta=False); return p
def silhouette(p, c='080818'): q = p.copy(); q[q[..., 3] > 0] = hexc(c); return q
def tucked(p, lo=90, neck=None):
    """Her clothes stay as the artist drew them."""
    return p
    Y, X = np.mgrid[:p.shape[0], :p.shape[1]]; k = skinny(p, 48); p = recol(p, '5a1018 7c1824 9c2430 b83440', keep=~(k & (Y > lo) & (Y < lo + 24)))
    if neck: x, y, w, h = neck; p = recol(p, 'c89a5c ecc98a fbe3ae fff0cc', keep=~(k & (X >= x) & (X < x + w) & (Y >= y) & (Y < y + h)))
    return p
def heroes(): return dict(her=body('her_back'), him=F(body('him_up')))
AT = dict(her=(67, 24), him=(73, 27))  # where the lantern is in each
def by_lantern(p, at, x, y, k=1): o = pane(); return stick(o, p, int(x - at[0] * k), int(y - at[1] * k))
def lanternlight(x, y, h, n=8):
    """The flame in the lantern, alive."""
    out = []
    for f in range(n): o = pane(); lum(o, x, y, h * 1.5, ('f8a848', 'fcd878'), .5 + .08 * np.sin(f / n * 2 * np.pi)); flame(o, x, y + h * .42, h, f); out.append(o)
    return out
def g1():
    b = lamproom(); shade_(b, 168, 410, 60); X, Y = 206, 272; L_ = lantern(); who = {k: [by_lantern(sway(p, f, 6, 20, 1.2, 14.)[:, 4:-4] if k == 'her' else p, AT[k], X, Y) for f in range(6)] for k, p in heroes().items()}; [put(o, L_, X, Y + 13) for v in who.values() for o in v]
    return sheet_('tower-1', dict(room=[b], fire=lanternlight(X, Y + 1, 7), **who)), dict(tip=(X, Y), stars=starry(40, 200, 3, 150, 330, 34))
def g3():
    b = pane(); Y, X = np.mgrid[:H, :W]; cx, cy = 300, 190; lay(b, np.ones((H, W), bool), tone((H, W), 1.02 - np.hypot(X - cx, Y - cy) / 330, '2a1030 5a1c38 94342c d06c2c f0a848 fcdc84 fff4c4', 1.)); bu = []
    for f in range(6): o = pane(); rays(o, cx, cy, 'fff0b0', 20, 3, 40, 420, .6, f * .05); rays(o, cx, cy, 'f8b850', 26, 7, 60, 460, .45, -f * .06); bu.append(o)
    go = F(tucked(body('her_go'), 93, (50, 40, 20, 8))); up = F(body('him_up')); who = dict(her=[by_lantern(sway(up2(go), f, 6, 30, 3., 11.)[:, 4:-4], (84, 23), cx, cy) for f in range(6)], him=[by_lantern(up, AT['him'], cx, cy)] * 6); fr = []
    for f in range(8):
        o = pane(); lum(o, cx, cy, 86 + 6 * (f % 3), ('fcd878', 'fff0b0', 'fffce8'), .85)
        for a in range(8): t = a * np.pi / 4 + .2; n = (90 if a % 2 == 0 else 52) + (f * 5 + a * 3) % 12; [dots(o, ('fffce8', int(cx + np.cos(t) * i), int(cy + np.sin(t) * i), max(1, int(4 - i / n * 4)), max(1, int(4 - i / n * 4)))) for i in range(0, n)]
        fr.append(o)
    return sheet_('tower-3', dict(back=[b], burst=bu, fire=fr, **who), 200), dict(tip=(cx, cy))
# ---- the change
def rim_(p, c='fce0a0'): q = p.copy(); m = p[..., 3] > 0; e = m & ~np.roll(np.roll(m, -1, 1), 0, 0) | m & ~np.roll(m, 1, 0) | m & ~np.roll(m, 1, 1); q[e] = hexc(c); e2 = nd.binary_dilation(e) & m & ~e; b = np.tile(BAY, (p.shape[0] // 4 + 1, p.shape[1] // 4 + 1))[:p.shape[0], :p.shape[1]] < .5; q[e2 & b] = hexc('d8a870'); return q
def c1():
    b = NIGHT(); shade_(b, 236, 390, 64); p = body('bec_back', True); lit = light(b, (1.7, 1.5, 1.1)); g0, g1_ = b.copy(), lit; Y, X = np.mgrid[:H, :W]; far = (Y < 330) | (np.tile(BAY, (H // 4, W // 4)) > (Y - 326) / 50); g0[far] = 0; g1_[far] = 0; dk = [on_(light(sway(p, f, 6, 50, 2.6, 18), (.62, .66, .9)), 236, 392) for f in range(6)]; return sheet_('change-1', dict(back=[b], sweep=rounds(*TIP_, 14, .7), ground=[g0, g1_], fig=dk, edge=[on_(rim_(light(sway(p, f, 6, 50, 2.6, 18), (.5, .55, .8))), 236, 392) for f in range(6)]), 250), dict(tip=TIP_)
def tent(o, x, y, a, long, f, n, w=9., curl=1.6, c='04040c', hi=None, seed=0):
    """An arm of the dark: thick at the root, curling at the end, never still."""
    t = f / n * 2 * np.pi; px, py, th = float(x), float(y), a; steps = int(long); Yg, Xg = np.mgrid[:H, :W]
    for i in range(steps):
        u = i / long; th += (np.sin(t + u * 5 + seed) * .010 + curl * u ** 3 * .05 * (1 if seed % 2 else -1)); px += np.cos(th); py += np.sin(th); rr = max(.8, w * (1 - u) ** .8)
        x0, x1, y0, y1 = int(max(0, px - rr - 1)), int(min(W, px + rr + 2)), int(max(0, py - rr - 1)), int(min(H, py + rr + 2))
        if x1 <= x0 or y1 <= y0: continue
        sx, sy = Xg[y0:y1, x0:x1], Yg[y0:y1, x0:x1]; d = np.hypot(sx - px, sy - py); q = o[y0:y1, x0:x1]; m = d < rr
        if hi: v = ((sx - px) * np.sin(th) - (sy - py) * np.cos(th)) / rr * (1 if np.sin(th) > -9 else 1); cols = [hexc(h) for h in hi]; q[m] = cols[0]; q[m & (d < rr - 1)] = cols[1]; q[m & (d < rr - 1) & (np.abs(v - .1) < .45)] = cols[2]; q[m & (d < rr - 1) & (np.abs(v + .35) < .2)] = cols[3]
        else: q[m] = hexc(c)
    return o
def road_():
    a = pict('89'); b = light(quilt(even(a[286:336, 130:300]), W, H, n=44, lap=16, seed=4), (.75, .8, 1.05)); put(b, lantern(), 146, 420); shade_(b, 146, 420, 26); put(b, lantern(), 146, 420); glow(b, 146, 404, 230, (255, 170, 80), .9); return b
def pools(): return [lum(pane(), 146, 404, 128 + 6 * np.sin(f * 1.57), ('f0a850',), .34) for f in range(4)]
def arms_(f, n, k=1.): o = pane(); [tent(o, 240 + dx, 250 + dy, a, L * k, f, n, 8, 1.7, '080818', None, i) for i, (dx, dy, a, L) in enumerate(((-22, 20, 2.7, 150), (22, 24, .45, 150), (-26, 70, 3.1, 170), (26, 74, .05, 170), (-24, 120, 2.6, 150), (24, 118, .6, 150), (-14, 150, 2.0, 110), (14, 152, 1.1, 110)))]; return o
def eye_(op, look_=0., slit=9):
    """Hers, as it is in the fight: bone, shaded by the lid, veined at the corners; a red iris, dark at the top, with a slit in it."""
    o = pane(); Y, X = np.mgrid[:H, :W]; cx, cy, w = 240, 168, 88; u = (X - cx) / w; hh = 54 * op * np.clip(1 - np.abs(u) ** 2.2, 0, 1); m = (np.abs(Y - cy) < hh) & (np.abs(u) < 1); ix = cx + look_ * 34; top = np.clip((Y - (cy - hh)) / 26, 0, 1)
    v = (.98 - np.hypot(u * .62 + .1, (Y - cy) / 84 - .06) * .8) * (.5 + .5 * top); lay(o, m, tone((H, W), v, '5c3418 8f7a5e b59c78 d3bd94 ead9b4 f6ecd0', .7))
    for a in range(12): # at the corners, where it's sore
        t = (0 if a % 2 else np.pi) + (a // 2 - 2.5) * .24; x, y = cx + np.cos(t) * 88, cy + np.sin(t) * 50
        for q in range(2, 26): i, j = int(x + (cx - x) * q / 74), int(y + (cy - y) * q / 74 + np.sin(q * .6 + a) * 1.6); o[j, i] = hexc('b44a40') if m[j, i] and q % 9 else o[j, i]
    d = np.hypot(X - ix, Y - cy); an = np.arctan2(Y - cy, X - ix); lay(o, m & (d < 37), tone((H, W), (.92 - np.abs(d - 22) / 40 + .10 * np.sin(an * 17) * (d > 12)) * (.55 + .45 * np.clip((Y - cy + 34) / 44, 0, 1)), '3c141c 64202a 8e2f32 b44a40 ff4a38', .6)); lay(o, m & (d >= 34) & (d < 38), np.array(hexc('2b1a18')[:3])); lay(o, m & (np.abs(X - ix) < slit * np.sqrt(np.clip(1 - ((Y - cy) / 32) ** 2, 0, 1))), np.array(hexc('17131c')[:3])); lay(o, m & (np.hypot(X - ix + 13, Y - cy + 13) < 4.6), np.array(hexc('f6ecd0')[:3]))
    e = nd.binary_dilation(m, iterations=3) & ~m; o[e] = hexc('17131c'); lid = nd.binary_dilation(m, iterations=9) & ~nd.binary_dilation(m, iterations=5) & (Y < cy); o[lid] = np.array([hexc('35323f'), hexc('4b4a58')], np.uint8)[((X + Y) % 2 * (np.abs(X - cx) < 46)).astype(int)][lid]; return o
PURP = ('140c20', '2c2040', '463464', '6c5494')
# ---- better
def field(sky_, y, x=400, sx=400, k=(1, 1, 1)):
    """The open fields under one of the skies, the ground from row y."""
    g = np.load(NPY + 'stage-barley.npy'); s = np.load(NPY + f'stage-sky-{sky_}.npy'); o = pane(); t = y - 42; top = s[SKY - t:SKY, sx:sx + W].copy(); o[:t] = top
    c = np.median(top[-3:].reshape(-1, 4), 0); hz = np.array([c * (1 - i / 60) + np.array(hexc('f0ccc0') if sky_ == 'dawn' else c) * (i / 60) for i in range(61)]); o[t:] = hz[np.clip(np.arange(H - t), 0, 60)][:, None]; k_ = np.tile(BAY, (4, W // 4)) < np.arange(16)[:, None] / 16; o[t - 16:t][k_] = c; q = pane(); a = g[max(0, 380 - y):380 - y + H, x:x + W]; q[max(0, y - 380):max(0, y - 380) + a.shape[0]] = a[:H - max(0, y - 380)]; q = light(q, k); m = q[..., 3] > 0; o[m] = q[m]; return o
def u1():
    b = field('dawn', 250, 390, 300, k=(1.0, .86, .84)); r = np.random.default_rng(3); st = []
    e = [0]; [e.append(e[-1] + 53) for _ in range(9)]; e[-1] = W; J = [np.cumsum(r.integers(-1, 2, H)) for _ in range(10)]; J = [np.clip(j - j.mean(), -9, 9).astype(int) for j in J]
    for i in range(9):
        o = pane()
        for y in range(H): a = 0 if i == 0 else e[i] + J[i][y]; c = W if i == 8 else e[i + 1] + J[i + 1][y]; o[y, a:c] = hexc('08060f'); (o[y].__setitem__(slice(a, a + 1), hexc('3a2c50')) if i else None)
        st.append(o)
    X = np.arange(W); torn = (18 + 16 * np.sin(X * .31) + 9 * np.sin(X * .83 + 1) + r.integers(0, 7, W)).clip(0, 60).astype(int); Y = np.arange(H)[:, None]; go = [np.where((Y > H - 1 - torn[None])[..., None], 0, o).astype(np.uint8) for o in st]
    return sheet_('cure-1', dict(back=[b], strip=go, plain=st), 200), {}
def blades(n, y0, y1, seed, tall=(8, 20), frames=6, cols=('2c5a34', '4c8444', '7cac54', 'acd070')):
    r = np.random.default_rng(seed); B = sorted((int(r.integers(y0, y1)), int(r.integers(0, W)), int(r.integers(*tall)), r.random() * 6, int(r.integers(0, 3)), (r.random() - .5) * .5) for _ in range(n)); out = []
    for f in range(frames):
        o = pane()
        for y, x, h, ph, c, lean in B:
            for j in range(h): u = j / h; X = int(round(x + lean * j + np.sin(f / frames * 2 * np.pi + ph) * 2.2 * u * u)); wd = 2 if u < .55 else 1; Yy = y - j; (0 <= Yy < H) and [0 <= X + q < W and o.__setitem__((Yy, X + q), hexc(cols[min(3, c + (u > .6))])) for q in range(wd)]
        out.append(o)
    return out
# ---- home
def home81():
    """His castle at sunset, its banners in the home colours: red, with the gold left gold."""
    a = pict('81'); L = lab(a[..., :3])
    for x0, y0, x1, y1 in ((166, 144, 182, 184), (253, 139, 268, 176)):
        q = a[y0:y1, x0:x1]; l = L[y0:y1, x0:x1]; b = (l[..., 2] < -7) & (l[..., 0] < 52); r = np.array([hexc(c)[:3] for c in ('3c141c', '64202a', '8e2f32', 'b44a40')]); q[b, :3] = r[np.clip(((l[..., 0][b] - 18) / 26 * 4).astype(int), 0, 3)]
    return a
def castle():
    a = home81(); w = beside(F(a[:, :60]), a, 30); x = 30 + 220 - 240; w = w[:, x:x + W]; s = np.load(NPY + 'stage-sky-sunset.npy')[:, 200:200 + W]; o = pane(); o[70:342] = w; o[:90] = taller(w[:20], 90, '10103c', 90); g = samples(a[212:270, 100:190], a[222:270, 400:470]); o[334:] = quilt(g, W, 106, top=None, n=40, lap=14, seed=3); was = o.copy(); j = quilt(g, W, 120, top=w[250:264], n=40, lap=14, seed=3); o[320:] = j
    import stages; k = stages.H_; stages.H_ = H; o = road(o, 330, lambda y: (244 + 0 * y, 62 + (y - 330) * .35), even(a[214:270, 210:290]), was=was, rough=6); stages.H_ = k; return o
def dyed(p, rot, hair=None, sat=1.0, least=0.):
    """The same person in other clothes: the cloth's colour turned by rot degrees, the hair stained."""
    L = lab(p[..., :3]); h = np.arange(p.shape[0])[:, None] / p.shape[0]; C = np.hypot(L[..., 1], L[..., 2]); q = p.copy(); on = p[..., 3] > 0; sk = (L[..., 0] > 79) & (C < 9.5) & (np.abs(hue(L) - 55) < 28) & (h < .48); hr = on & ~sk & (np.abs(hue(L) - 74) < 26) & (C > 5.5) & (h < .66); cl = on & ~sk & ~hr & (h > .4) & (L[..., 0] < 82)
    t = np.radians(hue(L) + rot); k = np.maximum(C * sat, least); M = np.stack([L[..., 0], k * np.cos(t), k * np.sin(t)], -1); rgb = back(M).astype(np.uint8); q[..., :3][cl] = rgb[cl]
    if hair: H_ = lab(np.array(hexc(hair)[:3], np.uint8)[None])[0]; M = np.stack([np.clip((L[..., 0] - 58) * 1.05 + H_[0], 0, 100), 0 * C + H_[1], 0 * C + H_[2]], -1); rgb = back(M).astype(np.uint8); q[..., :3][hr] = rgb[hr]
    return q
def back(L):
    """From lab() to red, green, blue again."""
    q = np.linalg.solve(np.array([[.2105, .7936, -.0041], [1.978, -2.4286, .4506], [.0259, .7828, -.8087]]) * 100, L[..., None])[..., 0] ** 3; c = np.clip(np.linalg.solve(np.array([[.4122, .5363, .0514], [.2119, .6807, .1074], [.0883, .2817, .63]]), q[..., None])[..., 0], 0, 1); return 255 * np.where(c > .0031308, 1.055 * np.clip(c, 1e-9, None) ** (1 / 2.4) - .055, 12.92 * c)
def folk():
    out = []
    for b in figures('06')[1:16]:
        if (b[3] - b[1]) < 60: continue
        o = redot('06', b, tall=40, solo=True); L = lab(o[..., :3]); q = (o[..., 3] > 0) & (np.abs((hue(L) + 28 + 180) % 360 - 180) < 34) & (np.hypot(L[..., 1], L[..., 2]) > 9); o[q] = hexc('2a1820'); out.append(trim(tidy(o)))
    boy, girl, guard, witch = out[:4]; return [dyed(boy, 0, '8c5434'), dyed(boy, 180, 'b4b0b8', 1.3), dyed(boy, 60, '4c3440', 1.3), dyed(girl, 190, '6c4030', 1, 9), dyed(girl, 250, 'd0c0b8', 1, 7), dyed(girl, 120, 'c89048', 1, 8), dyed(girl, 60, '3c2c3c', 1, 8), guard, dyed(witch, 0, None, 1.4), dyed(witch, 180, 'c07040', 1.3)]
def h1():
    b = castle(); P = folk(); r = np.random.default_rng(6); cr = []; spots = []
    for row in range(4):
        for side in (-1, 1):
            for i in range(5): x = 240 + side * (46 + row * 7 + i * 25 + r.integers(-4, 5)); y = 322 + row * 10 + int(r.integers(-2, 3)); spots.append((y, x, (len(spots) * 7 + int(r.integers(0, 2))) % len(P), int(r.integers(0, 3))))
    spots.sort()
    for g in range(3):
        for k in (0, 1):
            o = pane()
            for y, x, w, q in spots:
                if q == g: put(o, light(P[w], (1.0, .88, .92)), x, y, x > 240)
            cr.append(o)
    fl = []
    a = home81()
    for f in range(6):
        o = pane()
        for x, y in ((168, 143), (252, 135)): c = a[y:y + 38, x:x + 16].copy(); L = lab(c[..., :3]); c[~((L[..., 1] > 7) | (L[..., 2] > 12))] = 0; stick(o, sway(trim(tidy(c)), f, 6, 4, 1.6, 6.), x + 20 - 4 - 1 + 1, y + 70)
        fl.append(o)
    who = {}; bec_ = body('bec_back')
    for k, n in (('her', 'her_b'), ('him', 'him_b')):
        p = tucked(body(n), 52) if k == 'her' else body(n); who[k] = [put(on_(light(p, (.95, .9, .95)), 218, 438 - f % 2), light(bec_, (.95, .9, .95)), 262, 437 + f % 2) for f in range(4)]
    hats = [];
    for c, d in (('c03c34', '7c1c24'), ('dca83c', '8c5c1c'), ('5c8c4c', '2c5430'), ('4c6cb0', '283c70')): o = pane(); disc(o, 240, 300, 8, 3, f'{d} {c}', '1c1020'); disc(o, 240, 297, 5, 5, f'{d} {c}', '1c1020', only=lambda X, Y: Y < 299); hats.append(o)
    return sheet_('home-1', dict(back=[b], flags=fl, crowd=cr, hats=hats, **who), 200), {}
def cup(k=1):
    o = np.zeros((26, 40, 4), np.uint8); disc(o, 18, 22, 17, 4, 'a89080 d8c8b8 f8f0e4', '3c2c34'); disc(o, 32, 11, 6, 6, 'c8b0a0 f8f0e4', '3c2c34'); disc(o, 32, 11, 3, 3, '3c2c34', None); poly(o, [(4, 4), (32, 4), (28, 18), (23, 22), (13, 22), (8, 18)], 'a08898 ccc0cc ece4e8 fffaf4', lambda u, v: .98 - u * .7, .6, '3c2c34'); disc(o, 18, 4, 14, 3, '7c4420 a86430', '3c2c34'); dots(o, ('3c64b0', 8, 11, 20, 2), ('6c94d4', 8, 11, 8, 1)); return o
def steam(x, y, n=8, tall=70, seed=1):
    out = []
    for f in range(n):
        o = pane()
        for i, (dx, hi) in enumerate(((-3, 1.), (4, .72))):  # two thin wisps in one piece each, coming apart at the top
            for j in range(int(tall * hi)): u = j / tall / hi; X = int(round(x + dx + np.sin(j * .12 + i * 2.4 - f / n * 2 * np.pi) * (1 + u * 4))); (u < .6 or j % 6 < 6 - (u - .6) * 14) and dots(o, ('e4e0d2' if u < .45 else 'c7c5bb' if u < .75 else 'a5a6a6', X, y - j, 2 if .1 < u < .6 else 1, 1))
        out.append(o)
    return out
def h4():
    WP = [(238, 436), (232, 412), (236, 392), (250, 374), (270, 356), (296, 342), (316, 332), (306, 320), (272, 314), (240, 306), (212, 300), (228, 291), (208, 284), (178, 279), (160, 272), (178, 264), (166, 257), (142, 253), (166, 243), (190, 232), (222, 222), (226, 217), (206, 214), (220, 207), (230, 203)]; seg = []; d = 0; P = np.array(WP, float); L = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T) / np.clip((P[:-1, 1] - 190) / 160, .2, 1.3))]; t = np.linspace(0, L[-1], 190); xs, ys = np.interp(t, L, P[:, 0]), np.interp(t, L, P[:, 1]); path = []
    for x, y in zip(xs, ys): path += [round(x), round(y), 2 if y > 330 else 1 if y > 262 else 0, 0]
    who = {}
    for k, n in (('her', 'her_b'), ('him', 'him_b')):
        N, bx = FIG[n]; a = fig(N, bx, size=(bx[3] - bx[1]) / 31, twice=False); s = fig(N, bx, size=(bx[3] - bx[1]) / 13, twice=False); fr = []
        for f in range(4): o = pane(); stick(o, a, 17 - a.shape[1] // 2, 33 - a.shape[0] - f % 2); fr.append(o)
        for f in range(2): o = pane(); stick(o, s, 7 - s.shape[1] // 2, 14 - s.shape[0] - f); fr.append(o)
        who[k] = fr
    return sheet_('home-4', dict(sky=[NIGHT()], round=rounds(*TIP_), **who), 250), dict(tip=TIP_, stars=starry(40, 70, 5), path=path)
# ---- two pictures that aren't in the story: finding the torch, and the end of a day
def sundown1():
    b = field('sunset', 210, 390, 300, k=(.86, .58, .72)); glow(b, 330, 196, 220, (255, 130, 60), .7); who = {}
    for k, n in (('her', 'her_b'), ('him', 'him_b')): p = body(n); p = tucked(p, 52) if k == 'her' else p; p = light(p, (.9, .74, .78)); who[k] = [on_(np.pad(p, ((0, 0), (0, 0), (0, 0))), 236 + (f == 1) - (f == 3), 400 - f % 2) for f in range(4)]
    return sheet_('sundown-1', dict(back=[b], **who), 200), {}
# ---- the room, the great lamp and everybody close, at the finer dots
def lamproom(lit=False, lamp=True, S=1., floor=290):
    o = pane(); s = np.load(NPY + 'stage-sky-night.npy'); o[:300] = s[110:410, 380:860]
    n = pict('89')[118:182]; hl = beside(n[:, 330:448], F(n[:, 330:448]), 20); hl = beside(hl, hl, 20)[:, :W]; hl = beside(hl, F(hl), 40)[:, :W] if hl.shape[1] < W else hl; o[240:304] = hl[:, :W]
    st = rm('40', 62, 280, 180, 456); fl = quilt(np.concatenate([st, rm('40', 256, 280, 366, 456)], 1), W, 150, n=50, lap=16, seed=3); fl = light(fl, (.62, .72, 1.05)); o[290:] = fl; k = o[290:304]; k[:] = light(k, (.5, .5, .6))
    par = quilt(light(rm('43', 98, 74, 165, 218), (.7, .8, 1.1)), W, 34, n=30, lap=10); o[262:296] = par; dots(o, ('7789a0', 0, 260, W, 3), ('17131c', 0, 263, W, 1), ('17131c', 0, 295, W, 2))
    for i, x in enumerate((22, 128, 352, 458)): c = big.column(30, 306, i + 1); shade_(o, x + 4, 312, 34); put(o, c, x, 306); dots(o, ('1b2433', x - 20, 300, 40, 13), ('566680', x - 19, 301, 38, 11), ('a0b0c0', x - 19, 301, 38, 2), ('1b2433', x - 18, 22, 36, 14), ('566680', x - 17, 23, 34, 12), ('a0b0c0', x - 17, 23, 34, 2))
    o[:26] = light(quilt(rm('43', 98, 74, 165, 218), W, 26, n=26, lap=8), (.45, .5, .7)); dots(o, ('17131c', 0, 26, W, 3))
    if lamp: shade_(o, 246, 330, 84); put(o, big.lamp_big(lit, S), 240, 330)
    if lit: o = warmed(o, 240, 210)
    return o
def spired():
    """Dawnspire from its front steps (88), with the lamp room on top of it."""
    a = pict('88'); w = beside(F(a[:, :60]), a, 30); w = beside(w, F(a[:, 340:]), 30); x = 30 + 253 - 240; w = w[:, x:x + W]; o = pane(); o[104:] = w; s = taller(np.concatenate([w[:40, :190], F(w[:40, 330:]), w[:40, :190]], 1)[:, :W], 144, '5c6a9c'); o[:104] = s[:104]
    Y, X = np.mgrid[:H, :W]; cl = quilt(a[20:110, 282:330], 240, 150, top=None, n=30, lap=12); m = np.zeros((H, W), bool)
    for cx, cy, r in ((226, 116, 36), (276, 108, 40), (300, 100, 26), (204, 96, 22), (240, 74, 34), (276, 62, 26), (252, 40, 22), (316, 114, 24), (188, 112, 18), (166, 118, 20), (334, 116, 20), (222, 56, 18)): m |= np.hypot(X - cx, Y - cy) < r
    m &= (Y < 106) | ((np.abs(X - 238) > 44) & (Y < 138)); c = pane(); c[0:150, 125:365] = cl; e = m & ~np.roll(np.roll(m, 1, 0), 1, 1); o[m] = c[m]; o[e] = hexc('e4d4d8'); return o
def o2():
    o = spired(); g = pane(); put(g, big.spire(), 240, 132); Y, X = np.mgrid[:H, :W]; gm = g[..., 3] > 0; b = o.copy(); b[gm] = g[gm]; day = lab(b[..., :3]); hot = (day[..., 2] > 8) & (day[..., 0] > 66) & (Y > 140); dark = night(b, (.34, .42, .74), .75); dark[hot, :3] = night(b, (.3, .34, .56))[hot, :3]
    L = lab(g[..., :3]); gal = gm & (Y > 76) & (Y < 98) & (L[..., 0] < 24) & (np.abs(X - 240) < 24); cy = 88; lit = pane(); lum(lit, 240, cy, 118, ('57406e', '8a5424', 'd4a24c')); lit[gm & ~gal] = 0; kp = (np.abs(X - 240) < 25) & (Y >= 128); lit[kp] = 0; fade = kp & (np.tile(BAY, (H // 4, W // 4)) > (Y - 128) / 64); lit[fade] = light(b, (1.0, .84, .6))[fade]; wall = gm & (Y > 72); q = light(b, (1.1, .9, .62)); lit[wall] = q[wall]; lit[gal] = hexc('fff4b0'); m = nd.binary_dilation(gal) & gm & ~gal; lit[m] = hexc('ffd048'); lit[hot] = b[hot]; sm = []
    for f in range(8):
        p = pane()
        for i in range(9): t = (i + f / 8) / 9; r = 3 + t * 11; x = 240 + np.sin(t * 7 + i * .3) * 9 * t + t * 26; disc(p, x, 84 - t * 92, r, r * .8, '241f2b 35323f 3d4b60 566680', None, .9, flat=-.1)
        k = np.tile(BAY, (H // 4, W // 4)); p[(k > .8 - (Y / 150)) & (Y < 60)] = 0; p[gm & ~gal & (Y > 66)] = 0; sm.append(p)
    return sheet_('opening-2', dict(body=[dark], lit=[lit], smoke=sm)), dict(stars=starry(70, 200), tip=(240, cy))
def lantern():
    """His own lantern, out of the boy's hand."""
    def f(): p = body('him_up')[9:41, 0:21].copy(); p[:8, 14:] = 0; p[:3, :4] = 0; p[8:, 19:] = 0; return trim(tidy(p))
    return got('lantern1', f)
def hall(up=0):
    b = crop(np.load(NPY + 'stage-great.npy'), 400, 40 + up); b = light(b, (1.0, .9, .8), 1.02); ban = thing('47', (194, 0, 238, 56), warm, 1, .1)
    for x in (96, 240, 384): put(b, ban, x, 196 - up)
    return b
def letter(f):
    o = np.zeros((34, 28, 4), np.uint8); poly(o, [(2, 3), (24, 1), (26, 29), (17, 32), (3, 30)], 'd3bd94 ead9b4 f6ecd0', lambda u, v: .95 - u * .3 - v * .25, .8, '6b5a48')
    for j in range(4): w = [16, 14, 17, 10][j]; [dots(o, ('656674', 5 + i, 7 + j * 4, 2, 1)) for i in range(0, w, 3)]
    dots(o, ('8e2f32', 17, 26, 4, 3)); return sway(o, f, 4, 6, 1.4, 7.)
def o4():
    b = hall(46); k, h = kingly(); q = QUEEN(); shade_(b, 194, 358, 34); shade_(b, 288, 359, 40); king = on_(k, 194, 358); queen = on_(q, 286, 359); pp = []; hx = 194 + k.shape[1] // 2 - 4
    for f in range(4): o = pane(); stick(o, letter(f), hx, 358 - k.shape[0] + 34); put(o, h, hx + 4, 358 - k.shape[0] + 58); pp.append(o)
    return sheet_('opening-4', dict(back=[b], king=[king], paper=pp, queen=[queen])), dict(tip=(240, 158))
FACES = {}
def closer(who, feel, frames=4):
    """Somebody filling the picture: their hair moving, their lids, and their mouth. feel: what the eyes and the mouth do, and how the brows go."""
    key = (who, feel)
    if key in FACES: return FACES[key]
    import biglift; e, md, br = feel
    f = lambda: (lambda P_: np.stack([np.pad(q, ((max(q_.shape[0] for q_ in P_) - q.shape[0], 0), (0, max(q_.shape[1] for q_ in P_) - q.shape[1]), (0, 0))) for q in P_]))(biglift.feeling(who, md, {'glad': 'open'}.get(e, e), frames))
    a = f(); FACES[key] = a; return a
def bit_(q, b, y=0): p = q.copy(); m = np.abs(q.astype(int) - b.astype(int)).sum(-1) > 0; p[~nd.binary_dilation(m)] = 0; return p
FEEL = {0: ('open', 'rest', 0.), 1: ('open', 'smile', .4), 2: ('open', 'sad', -.8), 3: ('open', 'rest', .5)}
def bec_in(i, cx=240, foot_=442):
    a = closer('bec', FEEL[i]); b = a[0]; return [on_(p, cx, foot_) for p in a[:4]], [on_(bit_(a[4], b), cx, foot_), on_(bit_(a[5], b), cx, foot_)], [on_(bit_(a[6], b), cx, foot_), on_(bit_(a[7], b), cx, foot_), on_(bit_(b, a[6]), cx, foot_), on_(bit_(b, a[6]), cx, foot_)]
def grown(p, kx, ky=None):
    """A shape made bigger and drawn again: its edge is worked out on the finer dots."""
    m = nd.zoom((p[..., 3] > 0).astype(float), (ky or kx, kx), order=1); m = nd.gaussian_filter(m, kx * .55) > .5; o = np.zeros(m.shape + (4,), np.uint8); o[m] = hexc('17131c'); return o
def f1():
    b = lamproom(); g = fig('51', (735, 280, 1040, 851), twice=False, magenta=False); Y, X = np.mgrid[:g.shape[0], :g.shape[1]]; g[(X < 11) & (Y < 42)] = 0; hat = g.copy(); hat[(Y > 21) | ((Y > 17) & (X > 15) & (X < 36))] = 0; hat = trim(tidy(hat)); r = g; r[:19] = 0
    sk = skinny(r, 60); r[sk] = hexc('18203c'); r = light(trim(tidy(r)), (1.35, 1.35, 1.3)); hat = light(hat, (1.45, 1.45, 1.35)); fr = []; shade_(b, 240, 392, 50)
    for sq, wd in ((1, 1), (.72, 1.06), (.46, 1.18), (.28, 1.34), (.2, 1.42)): h, w = int(r.shape[0] * sq), int(r.shape[1] * wd); q = r[(np.arange(h) / sq).astype(int)][:, np.clip((np.arange(w) / wd).astype(int), 0, r.shape[1] - 1)]; fr.append(on_(sway(q, 0, 4, 0, (1 - sq) * 4, 7.), 240, 392))
    hats = []
    for a in range(-3, 4): im = Image.fromarray(np.pad(hat, ((20, 20), (8, 8), (0, 0)))).rotate(-a * 4, 0); hats.append(on_(trim(np.array(im)), 242, 378))
    return sheet_('freed-1', dict(back=[b], shaft=[shafts(60, 90)], robe=fr, hat=hats)), {}
def f2():
    b = light(lamproom(lamp=False), (.85, .85, .95)); body_, lids, face = bec_in(3); br = []
    for f in range(9):
        o = pane(); t = f / 8; x, y = 250 + t * 40, 340 - t * 16
        for i in range(4): r = 4 + t * 9 - i; Y, X = np.mgrid[:H, :W]; m = (np.hypot(X - x - i * 7, (Y - y + i * 3) * 1.3) < r) & (np.tile(BAY, (H // 4, W // 4)) < .5 * (1 - t)); o[m] = hexc('cad6dc')
        br.append(o)
    return sheet_('freed-2', dict(back=[b], shaft=[shafts(20, 90)], body=body_, face=face, lids=lids, breath=br)), {}
def flags():
    st = quilt(np.concatenate([rm('40', 62, 280, 180, 456), rm('40', 256, 280, 366, 456)], 1), W, H, n=50, lap=16, seed=8); return st
def f3():
    b = light(flags(), (.5, .6, .98)); glow(b, 240, 250, 210, (90, 110, 200), .5); dusk = np.tile(BAY, (H // 4, W // 4)); Y, X = np.mgrid[:H, :W]; m = dusk < (np.hypot(X - 240, (Y - 260) * 1.1) - 180) / 110; b[m] = light(b, (.45, .45, .55))[m]
    shade_(b, 244, 322, 104); h = pane(); disc(h, 240, 304, 70, 17, '17131c 17131c', None); put(h, big.hat_big(), 242, 314); gr = []
    for f in range(5):
        g = pane(); k = 12 + f * 8
        for i in range(-k, k + 1):
            y = 311 + int(round((1 - (i / k) ** 2) * (2 + f * 1.1))); t = int(round((1 - (i / k) ** 2) * (3 + f * .7))) + 1; dots(g, ('f6ecd0', 240 + i, y - t // 2, 1, t + 1))
            if i % 5 == 0: dots(g, ('84868f', 240 + i, y - t // 2, 1, t + 1))
        gr.append(g)
    dk = []
    for f in range(6): q = pane(); s = np.clip(1.05 - np.hypot(X - 240, (Y - 326) * 3.2) / (118 + 6 * np.sin(f / 6 * 2 * np.pi)), 0, 1); q[dusk < s * 1.5] = hexc('17131c'); dk.append(q)
    return sheet_('freed-3', dict(back=[b], dark=dk, hat=[h], smile=gr)), {}
def f4():
    w = quilt(rm('43', 98, 74, 165, 218), W, H, n=48, lap=16, seed=6); b = light(w, (.8, .95, 1.4)); s = np.load(NPY + 'stage-sky-night.npy'); b[:350, 372:] = s[70:420, 700:808]; n = pict('89')[118:216]; hl = beside(n[:, 330:448], F(n[:, 330:448]), 20)[:, :W - 372]; b[342:440, 372:] = hl; put(b, big.column(30, H, 4), 372, H); glow(b, 180, 200, 230, (120, 140, 230), .5)
    p = demon(twice=False); sh = pane(); put(sh, grown(p, 3.6), 176, 404); sh[:, 357:] = 0; k = np.tile(BAY, (H // 4, W // 4)); sh[k > .82] = 0; body_, lids, face = bec_in(2, 250); return sheet_('freed-4', dict(back=[b], shade=[sh], body=body_, face=face[1:3], lids=lids[1:])), {}
def g2():
    """The lantern goes in at the little door."""
    b = lamproom(lamp=False); Y, X = np.mgrid[:H, :W]; b = light(b, (.7, .7, .8)); put(b, big.lamp_big(False, 2.), 262, 470); lx, ly = 246, 300; glow(b, lx, ly, 190, (255, 170, 80), .8); who = {}
    def lamp_(o):
        P_ = portrait; G_ = '5c3418 8a5424 b57c34 d4a24c e8c878'; XX, YY = P_.X, P_.Y; q = lambda x, y, w, h: (np.abs(XX - x) <= w) & (YY >= y) & (YY < y + h)
        big.line(o, [(50, 30), (38, 14), (50, 3), (62, 14), (50, 30)], (1.3,) * 5, 'b57c34'); g = q(50, 44, 17, 40); put_ = P_.put; put_(o, g, 1.04 - np.hypot(XX - 50, (YY - 66) * .8) / 26 * .6, 'd4a24c ffd048 fff4b0 fbf4e4', 1.); [put_(o, q(x, 42, 1.6, 44), .8 - (x - 30) / 60, G_) for x in (32, 50, 68)]
        for pts in ([(34, 34), (66, 34), (74, 45), (26, 45)], [(27, 84), (73, 84), (70, 96), (30, 96)], [(42, 26), (58, 26), (62, 35), (38, 35)]): P_.blob(o, P_.area(pts, False), G_, .55, puff=2.4)
    L = big.sheet_of(100, 100, lamp_)
    for k, sk in (('her', 'warm'), ('him', 'warm')):
        def arm(o, sk=sk):
            P_ = portrait; P_.X = P_.X - 150; S_ = '7c3420 b0603c d88858 f0b07c fccc98 ffe0b8'; C_ = '6c4a34 a8805c d8b888 f0dcac fcf0cc'            # the sleeve's rolled to the elbow and the forearm bare, as he draws them both
            P_.strand(o, [(8, 194), (36, 162), (62, 124), (84, 84)], (25, 25, 20, 13), S_, .6); P_.strand(o, [(24, 178), (50, 146), (74, 108)], (1, 3, 1), S_, .84, line=False)
            P_.strand(o, [(-90, 290), (-40, 238), (2, 200)], (54, 46, 37), C_, .58); [P_.strand(o, p, (.8, 2.6, .8), C_, v, line=False) for p, v in (([(-50, 214), (-26, 214), (-6, 200)], .24), ([(-40, 268), (-6, 236), (10, 222)], .2), ([(-70, 240), (-40, 236), (-14, 214)], .86), ([(-62, 262), (-30, 250), (-4, 226)], .3))]
            P_.strand(o, [(-22, 160), (6, 186), (34, 216)], (10, 12, 10), C_, .7); P_.strand(o, [(-15, 154), (12, 179), (41, 207)], (5, 6, 5), C_, .5); P_.strand(o, [(-24, 166), (4, 191), (30, 220)], (.6, 1.4, .6), C_, .16, line=False)
            P_.strand(o, [(84, 88), (90, 66), (96, 50)], (13, 12, 11), S_, .66); [P_.strand(o, [(92 + i * 1.5, 52 + i * 5.4), (106 + i * .4, 46 + i * 5.6), (113, 50 + i * 5.4)], (4, 4, 3.2), S_, .7) for i in range(4)]; P_.strand(o, [(86, 58), (96, 44), (108, 41)], (4.4, 4.4, 3), S_, .72)
        A = big.sheet_of(280, 262, arm); o = pane(); stick(o, L, lx - 50, ly - 66); stick(o, A, lx - 258, ly - 66 - 40); who[k] = [o]
    return sheet_('tower-2', dict(back=[b], fire=lanternlight(lx, ly + 2, 22), **who)), dict(tip=(lx, ly))
def g4():
    b = lamproom(True, lamp=False); glow(b, 60, 210, 330, (255, 170, 70), 1.3); g = (1.08, 1.0, .88); body_, lids, face = bec_in(1); w = lambda o: light(o, g); return sheet_('tower-4', dict(back=[b], body=[w(o) for o in body_], face=[w(o) for o in face])), {}
def g5():
    """His two matching views (90, 89): dark, then the road lamps one after another, the windows, and the flame, and the clouds have it."""
    n, d = NIGHT(), DAY(); k = alike(night(d, (.3, .36, .6), .7), light(n, (.72, .76, .92), .8)); Y, X = np.mgrid[:H, :W]; rm_ = np.median(k[:76, :, :3], 1)[:, None]; flat_ = np.abs(k[:76, :, :3] - rm_).sum(-1) < 26; c0, c1_ = np.array(hexc('1b2433')[:3], float), np.array(hexc('2a3548')[:3], float); k[:76, :, :3][flat_] = np.broadcast_to((c0 + (c1_ - c0) * (np.clip(np.arange(76) / 60, 0, 1)[:, None, None])), (76, W, 3))[flat_]; Ln, Lk = lab(n[..., :3]), lab(k[..., :3]); warm_ = (Ln[..., 2] > 5) & (Ln[..., 0] > 40); tower = (np.abs(X - 240) < 34) & (Y > 96) & (Y < 214)
    seed_ = warm_ & (Y > 214) & (Ln[..., 0] > 58); l, c = nd.label(nd.binary_dilation(seed_, iterations=2)); cs = [(float(y), float(x)) for y, x in nd.center_of_mass(seed_, l, range(1, c + 1))]; zs = nd.sum(seed_, l, range(1, c + 1)); cs = sorted([p for p, z in zip(cs, zs) if z > 1], key=lambda p: -p[0]); N = 11; far = lambda y: np.interp(y, [214, 260, 330, 440], [6, 10, 34, 74]); when = np.full((H, W), 99); D = np.full((H, W), 9.)
    for i, (y, x) in enumerate(cs): r = far(y); q = np.hypot(X - x, (Y - y) * 1.1) / r; m = (q < 1) & (q < D); g = min(N - 1, int(i / len(cs) * N)); when[m] = g; D[m] = q[m]
    b = np.tile(BAY, (H // 4, W // 4)); near = (when < 99) & ((Ln[..., 0] > Lk[..., 0] + 1) | (Ln[..., 2] > Lk[..., 2] + 2)) & (b > D - .45); steps = []
    for i in range(N): o = pane(); m = near & (when == i); o[m] = n[m]; steps.append(o)
    for a, c_ in ((190, 214), (160, 190), (128, 160), (100, 128)): o = pane(); m = tower & (Y >= a) & (Y < c_) & (warm_ | (Ln[..., 0] > 60)); m = nd.binary_dilation(m) & tower; o[m] = n[m]; steps.append(o)
    o = pane(); m = np.hypot(X - 240, Y - 84) < 34; m &= b > np.hypot(X - 240, Y - 84) / 34 - .4; o[m] = n[m]; steps.append(o); o = pane(); m = b < 1.5 - np.hypot(X - 240, (Y - 100) * .8) / 190; o[m] = n[m]; steps += [o, n]
    return sheet_('tower-5', dict(dark=[k], steps=steps)), dict(stars=starry(40, 70), tip=TIP_)
def shadowed():
    p = body('bec_back'); hem = on_(light(p, (.6, .64, .86)), 240, 176); s = grown(p[::-1], 1.9, 2.7); n_, w_ = s.shape[:2]; k_ = np.interp(np.arange(n_) / n_, [0, .5, 1], [.55, .95, 1.]); s = np.stack([np.where((np.abs(np.arange(w_) - w_ / 2) / k_[i] < w_ / 2)[:, None], s[i][np.clip(((np.arange(w_) - w_ / 2) / k_[i] + w_ / 2).astype(int), 0, w_ - 1)], 0) for i in range(n_)]).astype(np.uint8); sh = pane(); stick(sh, s, 240 - s.shape[1] // 2, 170); return hem, sh
def c2(): h, s = shadowed(); return sheet_('change-2', dict(back=[road_()], yours=pools(), shadow=[s], hem=[h])), dict(tip=(146, 404))
def c3(): h, s = shadowed(); return sheet_('change-3', dict(back=[road_()], yours=pools(), arms=[arms_(f, 16) for f in range(16)], sprout=[arms_(0, 16, k) for k in (.25, .5, .78)], shadow=[s], hem=[h])), dict(tip=(146, 404))
def c4():
    """The eye, and round it something you can only just tell from the dark."""
    b = pane(); b[...] = hexc('17131c'); mk = []; hi = ('17131c', '241f2b', '241f2b', '35323f'); Y, X = np.mgrid[:H, :W]
    for f in range(5):
        o = pane()
        for i, (dx, dy, a, L) in enumerate(((-50, -50, 3.9, 200), (50, -50, -.76, 200), (-70, 0, 3.2, 210), (70, 0, -.06, 210), (-60, 40, 2.6, 220), (60, 40, .54, 220), (-34, 70, 2.0, 220), (34, 70, 1.14, 220), (-10, 80, 1.75, 240), (12, 80, 1.4, 240))): tent(o, 240 + dx, 168 + dy, a, L, f, 5, 22, 1.4, hi=hi, seed=i)
        for i in range(7): t = -np.pi / 2 + (i - 3) * .3; poly(o, [(240 + np.cos(t - .16) * 84, 168 + np.sin(t - .16) * 66), (240 + np.cos(t) * (138 - abs(i - 3) * 9), 168 + np.sin(t) * (134 - abs(i - 3) * 8)), (240 + np.cos(t + .16) * 84, 168 + np.sin(t + .16) * 66)], '1a1520 241f2b 2a2434', lambda u, v: 1 - u)
        d = np.hypot((X - 240) / 108, (Y - 168) / 82); m = d < 1; lay(o, m, tone((H, W), .75 - d * .5 - (X - 240) / 500 + .08 * np.sin(X * .09 + Y * .13), '17131c 1a1520 241f2b 2a2434 35323f', 1.)); disc(o, 240, 168, 92, 58, '17131c 17131c', None); mk.append(o)
    ey = [eye_(.12), eye_(.4), eye_(.74), eye_(1.), eye_(1., -1), eye_(1., 1), eye_(1., 0), eye_(1., 0, 5)]; return sheet_('change-4', dict(back=[b], murk=mk, eye=ey)), {}
def boss(name, act):
    """Somebody out of the fights, as they are there."""
    J = json.load(open(OUT + 'n-bosses.json'))[name]; im = np.array(Image.open(OUT + J['s'] + '.png').convert('RGBA')); a, n = J['acts'][act][:2]; out = []
    for q in J['q'][a:a + n]: o = np.zeros((J['h'], J['w'], 4), np.uint8); o[q[5]:q[5] + q[3], q[4]:q[4] + q[2]] = im[q[1]:q[1] + q[3], q[0]:q[0] + q[2]]; out.append(o)
    return out, J['ax'], J['ay']
def c5():
    s = np.load(NPY + 'stage-sky-night.npy'); b = pane(); b[:300] = light(s[90:390, 380:860], (.95, .66, 1.15), 1.0); hl = np.load(NPY + 'stage-hill.npy')[250:470, 40:520]; b[230:450][:210] = light(hl[:210], (.66, .5, .86)); m = np.tile(BAY, (8, W // 4)); k = np.arange(32)[:, None] / 32 < m; b[230:262][k] = light(s[320:352, 380:860], (.95, .66, 1.15), 1.0)[k]; rd = light(quilt(even(pict('89')[286:336, 130:300]), W, 60, n=36, lap=12), (.6, .55, .86)); b[380:440] = np.where((np.tile(BAY, (15, W // 4)) < np.arange(60)[:, None] / 18)[..., None], rd, b[380:440])
    b[140:200, 160:204] = b[140:200, 116:160] # the moon's behind her
    glow(b, 240, 200, 240, (130, 80, 190), .6); B, ax, ay = boss('wee/becalyn', 'idle'); shade_(b, 244, 354, 90); fr = []
    for f in range(8): o = pane(); stick(o, B[f], 240 - ax, 354 - ay); fr.append(o)
    who = {}; g = (.8, .74, .95)
    for k, n in (('her', 'her_b'), ('him', 'him_b')): p = body(n); p = tucked(p, 52) if k == 'her' else p; p = rim_(light(p, g), 'd4a24c') if 0 else light(p, g); who[k] = [on_(p, 226, 398)]
    shade_(b, 226, 396, 26); L = lantern()
    for k in who: put(who[k][0], L, 243, 395)
    return sheet_('change-5', dict(back=[b], demon=fr, fire=lanternlight(243, 383, 7), **who)), dict(tip=(243, 383))
def u2():
    b = field('dawn', 170, 390, 300, k=(1.0, .92, .88)); n, bx = FIG['bec']; p = redot(n, bx, size=(5.0, 5.33), solo=True); p = unpink(rimfix(p)); p = trim(tidy(p)); h = p.shape[0]; fx = p.shape[1] // 2
    # she's lying down: turned over on her side, and a third thinner, since you see her from in front
    p = redot(n, bx, size=(7.4, 5.0), solo=True, k=44); p = trim(tidy(unpink(rimfix(p)))); L = lab(p[..., :3]); head_ = np.arange(p.shape[0])[:, None] < p.shape[0] * .2; e = head_ & (L[..., 0] < 45) & (np.abs(np.arange(p.shape[1])[None] - p.shape[1] / 2) < 6) & (np.arange(p.shape[0])[:, None] > 10) & (np.arange(p.shape[0])[:, None] < 18); sl = np.rot90(p, 1); shade_(b, 262, 372, 62); S = [on_(sl, 262, 374)] * 4
    hk, mk = tucked(body('her_kneel'), 46, (14, 24, 24, 13)), body('him_kneel'); who = dict(her=[on_(hk, 206, 362)] * 4, him=[on_(mk, 206, 362)] * 4); shade_(b, 206, 360, 34); sc = []
    for f in range(10): o = pane(); t = f / 9; x, y = 300 + t * 60, 330 - t * 200; disc(o, x, y, 7 * (1 - t * .7), 5 * (1 - t * .7), '17131c 241f2b', None); sc.append(o)
    return sheet_('cure-2', dict(back=[b], sleeper=S, scrap=sc, grass=blades(110, 366, 430, 2, (6, 14)), **who)), {}
def u3():
    b = field('day', 300, 520, k=(1.0, 1.0, .96)); at = lambda p, x, y: on_(p, x, y); sq = closer('bec', ('half', 'rest', .4)); la = closer('bec', ('arch', 'smile', .6)); gl = closer('bec', ('open', 'smile', .6)); cx = 214; L = lambda a, i: at(a[i], cx, 446); mouth_ = la[0].copy(); t = np.abs(la[6].astype(int) - la[0].astype(int)).sum(-1) > 0; mouth_[t] = la[6][t]; who = {}
    for k in ('her', 'him'): a = closer(k, ('arch' if 0 else 'open', 'smile', .7)); who[k] = [at(a[i], 356, 452 if k == 'her' else 468) for i in range(4)]
    return sheet_('cure-3', dict(back=[b], face=[L(sq, i) for i in range(4)], laugh=[L(la, 0), at(mouth_, cx, 448)], glad=[L(gl, i) for i in range(4)], grass=blades(130, 404, 452, 5, (12, 30)), **who)), {}
def h2():
    b = hall(); b = light(b, (.9, .9, .92)); import biglift; k = biglift.king(); c = pane(); x, y = 236, 372; h = big.hand(); stick(c, big.teacup(1.4), x - 28, y - 34); stick(c, h, x + 22, y - 32); stick(c, big.hand(), x - 80, y - 26, True); return sheet_('home-2', dict(back=[b], king=[on_(k, 240, 456)], cup=[c], steam=steam(x - 2, y - 32))), {}
def h3():
    b = hall(); k, _ = kingly(); q = QUEEN(); T = 384; fa = [on_(k, 186, 408)] * 4; mo = [on_(q, 296, 408)] * 4; g1_, bl = body('bec_glad'), body('bec_glad').copy(); e = bl[11:15]; L = lab(e[..., :3]); m = (L[..., 1] < -4) & (e[..., 3] > 0); e[m] = hexc('63402c'); gl = [on_(g1_, 240, 408), on_(bob(g1_), 240, 409)] + [on_(bl, 240, 408 + (f > 1)) for f in range(4)]
    t = pane(); Y, X = np.mgrid[:H, :W]; m = (Y >= T - 10) & (Y < T); lay(t, m, tone((H, W), .9 - (Y - T + 10) / 18 + .2 * np.sin(X * .05 + Y * 1.9), '452b22 63402c 855a3a a67a50', .8)); m = Y >= T; lay(t, m, tone((H, W), .8 - (Y - T) / 90 + .16 * np.sin(X * .21), '3c141c 64202a 8e2f32 b44a40', .8)); dots(t, ('2b1a18', 0, T - 11, W, 1), ('e8c878', 0, T, W, 2), ('2b1a18', 0, T + 2, W, 1), ('d4a24c', 0, 428, W, 2))
    c = big.teacup(.62)
    for x in (170, 224, 272): stick(t, c, x, T - 21)
    W5 = '855a3a a67a50 c49c70 dcc096'; disc(t, 322, T - 6, 20, 5, 'a5a6a6 c7c5bb e4e0d2', '4b4a58'); disc(t, 322, T - 10, 15, 8, W5, '452b22', .8, only=lambda X, Y: Y < T - 7); disc(t, 146, T - 13, 12, 9, '7c6290 a68cb0 ccb8cc e4e0d2', '38284c', .7); poly(t, [(155, T - 16), (165, T - 22), (167, T - 20), (157, T - 10)], '7c6290 a68cb0', lambda u, v: 1 - u, line='38284c'); dots(t, ('38284c', 144, T - 25, 4, 3), ('d4a24c', 144, T - 25, 3, 2))
    return sheet_('home-3', dict(back=[b], father=fa, mother=mo, glad=gl, table=[t], steam=steam(234, T - 22, tall=15), wisp=steam(180, T - 22, tall=13))), {}
def torch1():
    """Finding the lantern: the cave's dark, then it's lit from a hand held up."""
    b = crop(np.load(NPY + 'stage-blue.npy'), 400, 120); X0, Y0 = 262, 250; dark = light(b, (.16, .2, .34), .8); lit = light(b, (1.1, .92, .7), .85); glow(lit, X0, Y0, 260, (255, 150, 60), .7); shade_(lit, 214, 404, 50); shade_(dark, 214, 404, 50, k=.4); L = lantern(); who = {}
    for k, p, hand_, cut_ in (('her', F(tucked(body('her_go'), 93, (50, 40, 20, 8))), (77, 5), (74, 8, 95, 35)), ('him', F(body('him_up')), (70, 5), (65, 8, 83, 41))):
        p = p.copy(); x, y, x1, y1 = cut_; p[y:y1, x:x1] = 0; p = tidy(p); o = pane(); hx, hy = X0, Y0 - 14; stick(o, p, hx - hand_[0], hy - hand_[1]); stick(o, L, X0 - L.shape[1] // 2, Y0 - 14); who[k] = [light(o, (1.05, .98, .9))]
    return sheet_('torch-1', dict(back=[dark], lit=[lit], fire=lanternlight(X0, Y0 + 2, 8), **who)), dict(tip=(X0, Y0))
if __name__ == '__main__':
    N = {}; f = '/tmp/moments.json'
    try: N = json.load(open(f))
    except Exception: pass
    if sys.argv[1:] == ['js']:  # every picture's list of layers, into the game's comic.js
        J = OUT + '../../js/game/comic.js'; t = open(J).read(); a, b = t.index('/*ART*/'), t.index('/*END*/'); A = {n: [json.load(open(f'/tmp/moment-{k}{i + 1}.json')) for i in range(c)] for k, n, c in (('o', 'opening', 4), ('f', 'freed', 4), ('c', 'change', 5), ('u', 'cure', 3), ('h', 'home', 4), ('g', 'tower', 5), ('torch', 'torch', 1), ('sundown', 'sundown', 1))}; open(J, 'w').write(t[:a + 7] + json.dumps(A, separators=(',', ':')) + t[b:]); sys.exit()
    for k in sys.argv[1:]:
        q, m = globals()[k](); q.update({a: ([[int(i) for i in p] for p in v] if a == 'stars' else [int(round(i)) for i in v]) for a, v in m.items()}); json.dump(q, open(f'/tmp/moment-{k}.json', 'w'))

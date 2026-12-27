"""The map's places: ground, walls and what stands on them, off the owner's room pictures (37 to 50) at 24 dots to a square.
A picture is put on the game's dots (3 of its own to one), then on the palette with a half step between neighbours (floors want the softer steps), then tidied of lone dots, then corrected by hand (props.py)."""
import sys, os, json, glob, numpy as np
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from palette import RAMPS, LIGHTS, rgb, _l, W as WT
IN = '/mnt/project-files/game-plan/new-style/inputs/'
# Every ramp with a step put in between each two, so floors shade softly and still belong to the rest.
# His stone has two tones the shared rows don't: a green grey in the shade and a warm putty in the light. Places only.
EXTRA = dict(tile='1e2c38 2c404c 40596462 5a767c 7a9596 9db3b0 bccbc4 d6dfd6'.replace('40596462', '405964'), putty='4a4440 665d54 857a6c a69a86 c2b69e d8ceb6 eae3ce', turf='20402e 2f5c38 437c42 5c9a4c 7cb658 a2cc68 c8de88', clay='4c2a20 6e3c28 94563a b67850 d29a6c e6bc8c f2d8ac', mead='234a3c 34674a 4e8858 6ca468 88bc78 a4cc8c', sea='163a5c 1f5580 2e78a4 4a9cbc 7cc0cc b4e0dc e8f6f0')
EXT, WHERE = [], []
for name, s in [*RAMPS.items(), *EXTRA.items()]:
    c = rgb(s)
    for i in range(len(c)):
        EXT.append(c[i]); WHERE.append((name, i * 2))
        if i + 1 < len(c): EXT.append((c[i] + c[i + 1] + 1) // 2); WHERE.append((name, i * 2 + 1))
NC = len(EXT); EXT += list(np.concatenate([rgb(s) for s in LIGHTS.values()])); EXT = np.array(EXT); LX = _l(EXT)
_pic = {}
def pic(n):
    """One of his pictures on the game's dots: the middle colour of each 3 by 3."""
    if n not in _pic:
        a = np.array(Image.open(glob.glob(f'{IN}{n}-*')[0]).convert('RGB')); h, w = a.shape[0] // 3, a.shape[1] // 3
        _pic[n] = np.median(a[:h * 3, :w * 3].reshape(h, 3, w, 3, 3).transpose(0, 2, 1, 3, 4).reshape(h, w, 9, 3), 2).astype(np.uint8)
    return _pic[n]
def near(a, only=None, lights=False):
    """Which palette number each colour is nearest to. only: ramps it may use."""
    a = np.asarray(a); s = a.shape[:-1]; f = a.reshape(-1, 3); u, inv = np.unique(f, axis=0, return_inverse=True); inv = inv.ravel()
    ok = np.array([(only is None or WHERE[i][0] in only) if i < NC else lights for i in range(len(EXT))]); ix = np.flatnonzero(ok); out = np.empty(len(u), int)
    for q in range(0, len(u), 4096): D = (((_l(u[q:q + 4096])[:, None] - LX[ix][None]) * WT) ** 2).sum(2); out[q:q + 4096] = ix[D.argmin(1)]
    return out[inv].reshape(s)
def calmer(k, m=None, rounds=2, gap=0):
    """Dots all on their own take the colour of what's round them."""
    k = k.copy(); h, w = k.shape; m = np.ones((h, w), bool) if m is None else m
    for _ in range(rounds):
        p = np.pad(np.where(m, k, -1), 1, constant_values=-1); N = np.stack([p[:-2, 1:-1], p[2:, 1:-1], p[1:-1, :-2], p[1:-1, 2:], p[:-2, :-2], p[:-2, 2:], p[2:, :-2], p[2:, 2:]]); alone = m & ~(N == k).any(0)
        for y, x in zip(*np.nonzero(alone)):
            v = N[:, y, x]; v = v[v >= 0]
            if len(v): u, c = np.unique(v, return_counts=True); k[y, x] = u[c.argmax()] if c.max() > 1 else u[np.argmin(((LX[u] - LX[k[y, x]]) ** 2).sum(1))]
    return k
def rgba(k, m=None): o = np.zeros((*k.shape, 4), np.uint8); o[..., :3] = EXT[k]; o[..., 3] = 255; o[~(np.ones(k.shape, bool) if m is None else m)] = 0; return o
def idx(o):
    """The other way: a drawing already on the palette, as numbers, -1 where there's nothing."""
    o = np.asarray(o); k = near(o[..., :3], lights=True); k[o[..., 3] == 0] = -1; return k
def show(o, path, up=6, bg=(70, 92, 84), grid=True):
    from PIL import ImageDraw
    h, w = o.shape[:2]; b = np.empty((h, w, 3), np.uint8); b[:] = bg
    if o.shape[2] == 4: m = o[..., 3] > 0; b[m] = o[m][:, :3]
    else: b = o
    im = Image.fromarray(b).resize((w * up, h * up), 0); d = ImageDraw.Draw(im)
    if grid:
        for x in range(0, w, 10): d.line([(x * up, 0), (x * up, h * up)], fill=(255, 0, 255) if x % 50 == 0 else (150, 60, 150)); d.text((x * up + 1, 1), str(x), fill=(255, 255, 0))
        for y in range(0, h, 10): d.line([(0, y * up), (w * up, y * up)], fill=(255, 0, 255) if y % 50 == 0 else (150, 60, 150)); d.text((1, y * up + 1), str(y), fill=(255, 255, 0))
    im.save(path)

def redo(n, box, k):
    """A piece of a picture at another size of dot: k of its own to one of ours."""
    a = np.array(Image.open(glob.glob(f'{IN}{n}-*')[0]).convert('RGB')); x0, y0, x1, y1 = box; W, H = round((x1 - x0) / k), round((y1 - y0) / k); o = np.empty((H, W, 3), np.uint8)
    for j in range(H):
        for i in range(W):
            p = a[int(y0 + j * k + k * .15):max(int(y0 + j * k + k * .15) + 1, int(y0 + (j + 1) * k - k * .15)), int(x0 + i * k + k * .15):max(int(x0 + i * k + k * .15) + 1, int(x0 + (i + 1) * k - k * .15))].reshape(-1, 3); o[j, i] = np.median(p, 0)
    return o
def lift(n, box, tol=15, dark=32, k=3, only=None, lights=True, bg=(), keep=(), rub=(), ring=2, solo=True, solid=False, holes=0, tight=1):
    """Something standing in one of his pictures, without what's behind it. box in the picture's own pixels.
    What's behind is whatever can be reached from the edge without crossing a dark line. keep, rub: boxes in dots to leave in or take out. bg: more colours that are behind."""
    x0, y0, x1, y1 = box; a = pic(n)[round(y0 / 3):round(y1 / 3), round(x0 / 3):round(x1 / 3)] if k == 3 else redo(n, box, k); h, w = a.shape[:2]; L = _l(a.reshape(-1, 3)).reshape(h, w, 3); q = near(a, only, lights)
    if solid: return rgba(calmer(q))
    e = np.zeros((h, w), bool); e[:ring] = e[-ring:] = e[:, :ring] = e[:, -ring:] = 1; ec = L[e]; ec = ec[ec[:, 0] > dark]
    from scipy.cluster.vq import kmeans2
    c = kmeans2(ec, min(12, max(2, len(ec) // 6)), seed=4, minit='++')[0]; c = c[~np.isnan(c).any(1)]
    if len(bg): c = np.concatenate([c, _l(np.array([rgb(b)[0] for b in bg]))])
    d = np.sqrt((((L[:, :, None] - c[None, None]) * np.array([.8, 1, 1])) ** 2).sum(3)).min(2); go = (d < tol) & (L[..., 0] > dark)
    # only through gaps at least two dots wide, so a broken outline still holds
    thin = go if tight == 0 else nd.binary_erosion(go, np.ones((2, 2)) if tight == 1 else np.ones((3, 3)), border_value=1)
    lab_, m = nd.label(thin); s = np.unique(np.concatenate([lab_[0], lab_[-1], lab_[:, 0], lab_[:, -1]])); out = np.isin(lab_, s[s > 0])
    for _ in range(2 if tight else 0): out = nd.binary_dilation(out, np.ones((3, 3))) & go
    if holes:
        sz = np.bincount(lab_.ravel()); out |= np.isin(lab_, [i for i in range(1, m + 1) if sz[i] >= holes])
    on = ~out
    for b in rub: on[b[1]:b[3], b[0]:b[2]] = 0
    # thin whiskers go
    p = np.pad(on, 1); nb = p[:-2, 1:-1].astype(int) + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]; on &= nb >= 1
    if solo:
        l2, m2 = nd.label(on, np.ones((3, 3)))
        if m2 > 1: sz = np.bincount(l2.ravel()); sz[0] = 0; on = l2 == sz.argmax() if solo is True else np.isin(l2, np.flatnonzero(sz >= solo))
    for b in keep: on[b[1]:b[3], b[0]:b[2]] = 1
    return trim(rgba(calmer(q, on), on))
def trim(o):
    m = o[..., 3] > 0; ys, xs = np.flatnonzero(m.any(1)), np.flatnonzero(m.any(0)); return o[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1]
def sheet(D, path, up=4, cols=1500, bg=(94, 120, 92)):
    """Everything side by side, with names, to look at."""
    from PIL import ImageDraw
    x = y = h = 0; at = []
    for n, o in D.items():
        w = max(o.shape[1] * up, 40) + 10
        if x + w > cols: x = 0; y += h + 20; h = 0
        at.append((n, o, x, y)); x += w; h = max(h, o.shape[0] * up)
    im = Image.new('RGB', (cols, y + h + 20), bg); d = ImageDraw.Draw(im)
    for n, o, x, y in at: p = Image.fromarray(o).resize((o.shape[1] * up, o.shape[0] * up), 0); im.paste(p, (x, y), p); d.text((x, y + o.shape[0] * up + 2), n[:14] + f' {o.shape[1]}x{o.shape[0]}', fill=(255, 255, 210))
    im.save(path); return im.size
# ---- written out for the game
CH = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz+/*-_="
def ref(i): n, p = WHERE[i] if i < NC else BR[i - NC]; return f'{n}:{p}'
BR = [(n, i) for n, s in LIGHTS.items() for i in range(len(rgb(s)))]
def packed(k, ax=None, ay=None):
    """A drawing as [w, h, ax, ay, colours, dots]; a dot and a number is that many empty ones."""
    h, w = k.shape; u = [int(c) for c in np.unique(k) if c >= 0]
    if len(u) > len(CH): # keep the commonest, and give the rest to their nearest
        n = {c: (k == c).sum() for c in u}; keepers = sorted(u, key=lambda c: -n[c])[:len(CH)]; k = k.copy()
        for c in u:
            if c not in keepers: k[k == c] = min(keepers, key=lambda q: ((LX[q] - LX[c]) ** 2).sum())
        u = sorted(keepers)
    s = ''; f = k.ravel(); i = 0
    while i < len(f):
        if f[i] < 0:
            j = i
            while j < len(f) and f[j] < 0: j += 1
            s += '.' + (str(j - i) if j - i > 1 else '') + (';' if j < len(f) and j - i > 1 or j - i == 1 else ''); i = j
        else: s += CH[u.index(int(f[i]))]; i += 1
    return [w, h, w // 2 if ax is None else ax, h - 1 if ay is None else ay, ' '.join(ref(c) for c in u), s]
def ship(art):
    """assets/js/game/land-art.js: the rows of colours, and the small drawings the ground's painter uses."""
    rows = {}
    for i, (n, p) in enumerate(WHERE): rows.setdefault(n, []).append('%02x%02x%02x' % tuple(EXT[i]))
    out = '// Written by tools/dawnspire-art/lift/props.py. The colours of the map, dark to light, and the small drawings its ground is made with.\n'
    out += 'export const ROWS = ' + json.dumps({k: ' '.join(v) for k, v in rows.items()}) + ';\nexport const BRIGHT = ' + json.dumps(dict(LIGHTS)) + ';\nexport const ART = {\n' + ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v)}' for k, v in art.items()) + '\n};\n'
    open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../assets/js/game/land-art.js'), 'w').write(out); return len(out)

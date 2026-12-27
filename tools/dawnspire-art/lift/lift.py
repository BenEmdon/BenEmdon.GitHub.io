"""From the owner's pictures to sprites. Reads a sheet, finds each figure, and re-dots it on the size the game wants.
   A dot takes the colour most of its square has, out of one small palette for the whole figure, so nothing is ever blurred."""
import glob, numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.cluster.vq import kmeans2
SRC = '/mnt/project-files/game-plan/new-style/inputs/'

_c = {}
def sheet(n):
    if n not in _c: _c[n] = np.array(Image.open(glob.glob(f'{SRC}{n}-*')[0]).convert('RGB'))
    return _c[n]

def lab(a):
    a = np.asarray(a, float) / 255; a = np.where(a > .04045, ((a + .055) / 1.055) ** 2.4, a / 12.92)
    m = np.array([[.4122, .5363, .0514], [.2119, .6807, .1074], [.0883, .2817, .63]])
    q = np.cbrt(np.clip(a @ m.T, 0, None))
    return q @ np.array([[.2105, .7936, -.0041], [1.978, -2.4286, .4506], [.0259, .7828, -.8087]]).T * 100

def ground(a):
    """The sheet's background: the colour round its rim, and how far every dot is from it."""
    r = np.concatenate([a[:12].reshape(-1, 3), a[-12:].reshape(-1, 3), a[:, :12].reshape(-1, 3), a[:, -12:].reshape(-1, 3)])
    return np.median(r, 0)

def bare(a, bg=None):
    """True where it's only background. Magenta goes by hue, since it's never in a drawing; grey only where it joins the rim."""
    bg = ground(a) if bg is None else np.array(bg); L, B = lab(a), lab(bg); d = np.sqrt(((L - B) ** 2).sum(-1))
    if bg[0] > 140 and bg[1] < 90 and bg[2] > 90:
        h = np.degrees(np.arctan2(L[..., 2], L[..., 1])); hb = np.degrees(np.arctan2(B[2], B[1])); ch = np.hypot(L[..., 1], L[..., 2])
        dh = np.abs((h - hb + 180) % 360 - 180)
        return (d < 9) | ((dh < 13) & (ch > 13.5) & (L[..., 0] > 38))
    # grey: smooth in patches, joined to the rim
    loose = d < 4.2; seen, n = nd.label(loose); rim = np.unique(np.concatenate([seen[0], seen[-1], seen[:, 0], seen[:, -1]]))
    sizes = nd.sum(loose, seen, range(n + 1)); mean = nd.mean(d, seen, range(n + 1)); rough = nd.standard_deviation(a[..., 1].astype(float), seen, range(n + 1)); keep = np.zeros(n + 1, bool); keep[rim] = True; keep |= (sizes > 200) & (mean < 1.7) & (rough < 2.2); keep[0] = False  # a hole through somebody is as smooth as the sheet; dark fur isn't
    return keep[seen]

_b = {}
def bare_of(n, bg=None):
    k = (n, str(bg))
    if k not in _b:
        import hashlib; f = f'/tmp/lift-{hashlib.md5(str(k).encode()).hexdigest()[:10]}.npy'
        try: _b[k] = np.load(f)
        except Exception: _b[k] = bare(sheet(n), bg); np.save(f, _b[k])
    return _b[k]

def figures(n, gap=9, least=900, bg=None):
    """Boxes round every separate figure on a sheet, in reading order."""
    a = sheet(n); m = ~bare_of(n, bg); m = nd.binary_opening(m, iterations=1); g = nd.binary_dilation(m, iterations=gap); lab_, k = nd.label(g); out = []
    for i, s in enumerate(nd.find_objects(lab_), 1):
        w = m[s] & (lab_[s] == i)
        if w.sum() < least: continue
        ys, xs = np.where(w); out.append((s[1].start + xs.min(), s[0].start + ys.min(), s[1].start + xs.max() + 1, s[0].start + ys.max() + 1))
    rows = []
    for b in sorted(out, key=lambda b: (b[1] + b[3]) / 2):
        for r in rows:
            c = np.mean([(q[1] + q[3]) / 2 for q in r]); 
            if abs((b[1] + b[3]) / 2 - c) < .4 * max(q[3] - q[1] for q in r): r.append(b); break
        else: rows.append([b])
    return [b for r in rows for b in sorted(r)]

def beat(a, lo=3.0, hi=13.0):
    """The picture's own dot size, if it has an even one: (size, where the first join is, how sure) for x and y."""
    a = a.astype(float); out = []
    for ax in (1, 0):
        g = np.abs(np.diff(a, axis=ax)).sum(2); p = np.where(g > 50, np.minimum(g, 200), 0).sum(1 - ax); p = p - p.mean(); x = np.arange(len(p)) + 1
        ps = np.arange(lo, hi, .005); z = np.array([(p * np.exp(-2j * np.pi * x / q)).sum() for q in ps]); m = np.abs(z) / (np.abs(p).sum() + 1e-9)
        i = int(m.argmax()); out.append((ps[i], (np.angle(z[i]) * -ps[i] / (2 * np.pi)) % ps[i], m[i]))
    return out

def few(px, k, seed=3, tries=14):
    L = lab(px); rng = np.random.default_rng(seed); s = L[rng.choice(len(L), min(len(L), 9000), replace=False)]
    c, _ = kmeans2(s, k, iter=tries, minit='++', seed=seed); d = ((L[:, None] - c[None]) ** 2).sum(-1) if len(L) < 60000 else None
    near = d.argmin(1) if d is not None else np.concatenate([((L[i:i + 50000, None] - c[None]) ** 2).sum(-1).argmin(1) for i in range(0, len(L), 50000)])
    off = np.sqrt(((L - c[near]) ** 2).sum(-1)); odd = off > 9  # a small bright eye keeps its own colour
    if odd.sum() > 24:
        e, _ = kmeans2(L[odd][rng.choice(odd.sum(), min(odd.sum(), 4000), replace=False)], 8, iter=tries, minit='++', seed=seed); d2 = ((L[odd][:, None] - e[None]) ** 2).sum(-1); near[odd] = np.where(np.sqrt(d2.min(1)) < off[odd], k + d2.argmin(1), near[odd])
    k += 8; cols = np.zeros((k, 3))
    for i in range(k):
        q = px[near == i]
        if len(q): cols[i] = np.median(q, 0)
    return cols, near

def redot(n, box, size=None, tall=None, k=40, own=False, dark=1.25, pad=1, hole=.5, bg=None, raw=False, solo=False):
    """One figure as dots. size: how many of the picture's own pixels make a dot; tall: or how many dots high it should be;
       own: use the picture's own dots where it has them."""
    a = sheet(n); x0, y0, x1, y1 = box; H, W = a.shape[:2]
    if own:
        (sx, ox, _), (sy, oy, _) = own if isinstance(own, (list, tuple)) else beat(a[y0:y1, x0:x1])
        if not isinstance(own, (list, tuple)): ox += x0; oy += y0
        X0 = ox + np.floor((x0 - ox) / sx) * sx - sx * pad; Y0 = oy + np.floor((y0 - oy) / sy) * sy - sy * pad
        w = int(np.ceil((x1 - X0) / sx)) + pad; h = int(np.ceil((y1 - Y0) / sy)) + pad
    else:
        s = size or (y1 - y0) / tall; sx, sy = s if isinstance(s, tuple) else (s, s); w = int(round((x1 - x0) / sx)) + 2 * pad; h = int(round((y1 - y0) / sy)) + 2 * pad
        X0 = (x0 + x1) / 2 - w * sx / 2; Y0 = y1 - (h - pad) * sy
    N = 5 if sx > 4 else 4  # looks a square over at this many places each way
    u = (np.arange(N) + .5) / N; gx = np.clip((X0 + (np.arange(w)[:, None] + u[None]) * sx).ravel().astype(int), 0, W - 1); gy = np.clip((Y0 + (np.arange(h)[:, None] + u[None]) * sy).ravel().astype(int), 0, H - 1)
    B = bare_of(n, bg)[np.ix_(gy, gx)]; P = a[np.ix_(gy, gx)]
    inside = np.zeros_like(B)  # nothing from the neighbours
    inside[(gy >= y0 - 1) & (gy <= y1)] = True; inside[:, ~((gx >= x0 - 1) & (gx <= x1))] = False
    g0 = ground(a) if bg is None else np.array(bg, float)
    if g0.max() - g0.min() < 40:  # the shadow painted under them isn't theirs: the game lays its own
        L_ = lab(P); s0 = lab(g0 * .66); low = gy > y1 - (y1 - y0) * .16; sh = (np.hypot(L_[..., 1] - s0[1], L_[..., 2] - s0[2]) < 1.7) & (np.abs(L_[..., 0] - s0[0]) < 5.5); sh[~low] = False
        l_, k_ = nd.label(sh); big = np.zeros(k_ + 1, bool)
        if k_: big[1:] = nd.sum(sh, l_, range(1, k_ + 1)) > 60
        B = B | big[l_]
        lo = gy > y1 - (y1 - y0) * .4; see = (np.sqrt(((L_ - lab(g0)) ** 2).sum(-1)) < 3.2) & ~B; see[~lo] = False  # and what shows between their feet, shut in by the shadow
        l_, k_ = nd.label(see | (B & lo[:, None])); on_ = np.unique(l_[B & lo[:, None]]); sm = nd.binary_opening(see, iterations=1); B = B | (np.isin(l_, on_[on_ > 0]) & nd.binary_dilation(sm, iterations=1) & see)
    ok = ~B & inside; cols, near = few(P[ok].astype(float), k); k = len(cols)
    idx = np.full(ok.shape, -1); idx[ok] = near
    wt = np.outer(np.exp(-((u - .5) / .42) ** 2), np.exp(-((u - .5) / .42) ** 2)); L = lab(cols)[:, 0]; bias = np.where(L < 38, dark, 1.0)
    cells = idx.reshape(h, N, w, N).transpose(0, 2, 1, 3).reshape(h, w, N * N); W_ = wt.ravel()
    votes = np.zeros((h, w, k + 1))
    for q in range(N * N): np.add.at(votes, (np.arange(h)[:, None], np.arange(w)[None], cells[..., q]), W_[q])
    empty = votes[..., -1] / W_.sum(); v = votes[..., :-1] * bias; pick = v.argmax(-1)
    out = np.zeros((h, w, 4), np.uint8); solid = empty < hole; out[solid, :3] = np.round(cols[pick[solid]]); out[solid, 3] = 255
    return out if raw else trim(alone(tidy(out)) if solo else tidy(out))

def tidy(o):
    """Dots on their own in thin air go, and pinholes close."""
    m = o[..., 3] > 0; l, n = nd.label(m, np.ones((3, 3)))
    if n > 1:
        s = nd.sum(m, l, range(1, n + 1))
        for i in np.where(s < 3)[0]: o[l == i + 1] = 0
    m = o[..., 3] > 0; H = len(m); thin = m & ~np.vstack([np.zeros_like(m[:1]), m[:-1]]) & ~np.vstack([m[1:], np.zeros_like(m[:1])])  # a leftover line of shadow between the feet
    for y in range(int(H * .8), H):
        l, n = nd.label(thin[y])
        for i in range(1, n + 1):
            if (l == i).sum() > 4: o[y, l == i] = 0
    return o

def alone(o):
    """Only this one: bits of the neighbours that poke in at the side go."""
    m = o[..., 3] > 0; l, n = nd.label(m, np.ones((3, 3)))
    if n > 1:
        s = nd.sum(m, l, range(1, n + 1)); W = m.shape[1]; M = s.max()
        for i, b in enumerate(nd.find_objects(l)):
            if s[i] < M * .3 and (b[1].start <= 2 or b[1].stop >= W - 2): o[l == i + 1] = 0
    return o

def trim(o):
    ys, xs = np.where(o[..., 3] > 0); return o[ys.min():ys.max() + 1, xs.min():xs.max() + 1]

def show(pics, path, up=4, bg=(70, 92, 84), cols=8, gap=6):
    rows = [pics[i:i + cols] for i in range(0, len(pics), cols)]; W = max(sum(p.shape[1] + gap for p in r) for r in rows) + gap; H = sum(max(p.shape[0] for p in r) + gap for r in rows) + gap
    c = Image.new('RGB', (W, H), bg); y = gap
    for r in rows:
        h = max(p.shape[0] for p in r); x = gap
        for p in r: i = Image.fromarray(p); c.paste(i, (x, y + h - p.shape[0]), i); x += p.shape[1] + gap
        y += h + gap
    c.resize((W * up, H * up), 0).save(path)

# ---- after the lifting
def rimfix(o, bad=lambda L: (np.hypot(L[..., 1], L[..., 2]) > 7) & (np.abs((np.degrees(np.arctan2(L[..., 2], L[..., 1])) + 20 + 180) % 360 - 180) < 34), again=False):
    """No magenta left round the edge: a dot that took some of the sheet's colour takes its darkest clean neighbour's instead, a shade down."""
    o = o.copy(); m = o[..., 3] > 0; H, W = m.shape; pad = np.pad(m, 1); rim = m & ~(pad[:-2, 1:-1] & pad[2:, 1:-1] & pad[1:-1, :-2] & pad[1:-1, 2:]); L = lab(o[..., :3]); b = bad(L) & m & nd.binary_dilation(rim, np.ones((3, 3)))
    inner = m & ~rim; w = nd.uniform_filter(inner.astype(float), 3); near = nd.uniform_filter(np.where(inner, L[..., 1], 0), 3) / np.maximum(w, 1e-6); b |= rim & (w > .1) & (L[..., 1] - near > 3.2)  # redder than whatever it's the edge of
    for _ in range(3):
        for y, x in zip(*np.where(b)):
            best = None
            for j in (-1, 0, 1):
                for i in (-1, 0, 1):
                    Y, X = y + j, x + i
                    if (i or j) and 0 <= Y < H and 0 <= X < W and m[Y, X] and not b[Y, X]:
                        c = o[Y, X, :3].astype(int); s = c.sum() + 40 * (abs(i) + abs(j))
                        if best is None or s < best[0]: best = (s, c)
            if best is not None: o[y, x, :3] = np.clip(best[1] * .86, 0, 255); b[y, x] = False
    return o if again else rimfix(o, bad, True)

def grid(o, path, up=14, every=5):
    """A big picture with numbers along the side, for working on dots by hand."""
    from PIL import ImageDraw
    h, w = o.shape[:2]; c = Image.new('RGB', (w * up + 24, h * up + 14), (90, 110, 104)); i = Image.fromarray(o).resize((w * up, h * up), 0); c.paste(i, (24, 14), i); d = ImageDraw.Draw(c)
    for x in range(0, w, every): d.line([(24 + x * up, 14), (24 + x * up, h * up + 14)], fill=(150, 160, 160)); d.text((25 + x * up, 1), str(x), fill='white')
    for y in range(0, h, every): d.line([(24, 14 + y * up), (w * up + 24, 14 + y * up)], fill=(150, 160, 160)); d.text((2, 15 + y * up), str(y), fill='white')
    c.save(path)

def hexc(s): return [int(s[i:i + 2], 16) for i in (0, 2, 4)] + [255]
def dots(o, *what):
    """dots(o, ('2a1a14', x, y, w, h), ...): small boxes laid on by hand."""
    for c, x, y, w, h in what: o[y:y + h, x:x + w] = hexc(c) if c else 0
    return o

def chibi(n, box, chin, head, body, neck=0, k=40, shift=0, dark=1.25, wide=None):
    """A tall figure made small and big-headed: the head at one size, the rest at another, both on the same dots.
       chin: how far down the sheet the chin is. head: picture pixels to a dot there. body: (across, down). wide: only this much of the head's row."""
    x0, y0, x1, y1 = box; hx0, hx1 = wide or (x0, x1)
    H = redot(n, (hx0, y0, hx1, chin), size=head, k=k, raw=True, dark=dark); B = redot(n, (x0, chin - neck, x1, y1), size=body, k=k, raw=True, dark=dark)
    mid = (x0 + x1) / 2; hm = (hx0 + hx1) / 2; cx = B.shape[1] / 2 + (hm - mid) / body[0] + shift; left = int(round(cx - H.shape[1] / 2)); L = max(0, -left); W = max(B.shape[1] + L, left + L + H.shape[1]); hh = H.shape[0] - 1
    o = np.zeros((hh + B.shape[0] - 1, W, 4), np.uint8); o[hh - 1:hh - 1 + B.shape[0], L:L + B.shape[1]] = B; h = H[:hh]; m = h[..., 3] > 0; o[:hh, left + L:left + L + H.shape[1]][m] = h[m]
    return trim(tidy(o))

# ---- sheets for the game
import json, os
OUT = '/home/claude/benemdon.github.io/assets/img/game/'
class Pack:
    """Collects drawings and writes one sheet and its list: Pack('n-foes').add('wee/vulture', frames, ax, ay, acts=...).write()"""
    def __init__(s, name): s.name = name; s.items = []
    def add(s, key, frames, ax=None, ay=None, k='b', acts=None):
        """frames: pictures all the same size, or of any size with (ax, ay) for each."""
        H, W = frames[0].shape[:2]; ax = W // 2 if ax is None else ax; ay = H - 1 if ay is None else ay
        s.items.append((key, frames, ax, ay, k, acts)); return s
    def write(s, wide=1024):
        cells = {}; todo = []
        for key, fr, ax, ay, k, acts in s.items:
            for i, f in enumerate(fr):
                ys, xs = np.where(f[..., 3] > 0)
                if not len(ys): todo.append((key, i, None, 0, 0)); continue
                y0, x0 = ys.min(), xs.min(); c = f[y0:ys.max() + 1, x0:xs.max() + 1]; todo.append((key, i, c, int(x0), int(y0)))
        uniq = {}
        for _, _, c, _, _ in todo:
            if c is not None: uniq.setdefault((c.shape, c.tobytes()), c)
        x = y = row = 0; at = {}
        for q, c in sorted(uniq.items(), key=lambda e: (-e[1].shape[0], -e[1].shape[1])):
            h, w = c.shape[:2]
            if x + w > wide: x = 0; y += row + 1; row = 0
            at[q] = (x, y); x += w + 1; row = max(row, h)
        im = np.zeros((y + row, wide, 4), np.uint8)
        for q, (a, b) in at.items(): c = uniq[q]; im[b:b + c.shape[0], a:a + c.shape[1]] = c
        qs = {}
        for key, i, c, ox, oy in todo:
            qs.setdefault(key, []).append([0, 0, 1, 1, 0, 0] if c is None else [*at[(c.shape, c.tobytes())], c.shape[1], c.shape[0], ox, oy])
        out = {}
        for key, fr, ax, ay, k, acts in s.items:
            e = dict(s=s.name, d=1, w=int(fr[0].shape[1]), h=int(fr[0].shape[0]), ax=int(ax), ay=int(ay), f=len(fr) // (3 if k == 'p' else 1), k=k, q=[[int(v) for v in q] for q in qs[key]])
            if acts: e['acts'] = acts
            out[key] = e
        i = Image.fromarray(im); n = len(np.unique(im.reshape(-1, 4), axis=0))
        if n <= 255: i = i.quantize(255, method=Image.Quantize.FASTOCTREE, dither=0) if False else i
        i.save(OUT + s.name + '.png', optimize=True); json.dump(out, open(OUT + s.name + '.json', 'w'), separators=(',', ':')); print(s.name, len(out), 'drawings,', len(uniq), 'pictures', im.shape, os.path.getsize(OUT + s.name + '.png') // 1024, 'KB')

def gif(path, frames, up=4, ms=125, bg=(70, 92, 84)):
    """frames: lists of pictures side by side, feet on one line."""
    def line(ps):
        g = 10; W = sum(p.shape[1] + g for p in ps) + g; H = max(p.shape[0] for p in ps) + 2 * g; c = Image.new('RGB', (W, H), bg); x = g
        for p in ps: i = Image.fromarray(p); c.paste(i, (x, H - g - p.shape[0]), i); x += p.shape[1] + g
        return c.resize((W * up, H * up), 0)
    L = [line(f) if isinstance(f, list) else f for f in frames]; L[0].save(path, save_all=True, append_images=L[1:], duration=ms, loop=0)

def on(o, w, h, cx=None, foot=None):
    """Stood in a box of w by h: their middle column cx on the middle of it, their feet on row foot."""
    q = np.zeros((h, w, 4), np.uint8); cx = o.shape[1] // 2 if cx is None else cx; foot = h if foot is None else foot; x = w // 2 - cx; y = foot - o.shape[0]
    a, b, c, d = max(0, -x), min(o.shape[1], w - x), max(0, -y), min(o.shape[0], h - y); q[y + c:y + d, x + a:x + b] = o[c:d, a:b]; return q

def check(o, name=''):
    """What the eye catches first: flat tops and sides, stray dots, thin lines along the ground, see-through patches."""
    m = o[..., 3] > 0; H, W = m.shape; bad = []
    for side, r in (('top', m[0]), ('left', m[:, 0]), ('right', m[:, -1])):
        n = max((len(q) for q in ''.join('#' if v else ' ' for v in r).split()), default=0)
        if n > max(8, .3 * len(r)): bad.append(f'flat {side} {n}/{len(r)}')
    l, k = nd.label(m, np.ones((3, 3)))
    if k > 1:
        s = nd.sum(m, l, range(1, k + 1)); q = [int(v) for v in s if v < 6]
        if q: bad.append(f'{len(q)} stray')
    foot = m[-6:]; thin = foot & ~np.roll(foot, 1, 0) & ~np.roll(foot, -1, 0)
    for r in thin:
        n = max((len(q) for q in ''.join('#' if v else ' ' for v in r).split()), default=0)
        if n > 6: bad.append(f'a line on the ground {n}'); break
    if bad: print('  look at', name, ':', ', '.join(bad))
    return not bad

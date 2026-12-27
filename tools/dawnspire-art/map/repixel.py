"""Brings a drawn thing to the map's dots: one dot size, few clean tones, a line of one dot. Numbers in, dots out; no picture is kept here."""
import numpy as np
from PIL import Image
from scipy import ndimage as nd
import cv2
def lab(a): return cv2.cvtColor((np.asarray(a, np.float32) / 255).reshape(-1, 1, 3), cv2.COLOR_RGB2LAB).reshape(*np.shape(a))
def tones(px, n, seed=2):
    """The n tones that say most about a heap of dots, dark to light."""
    L = lab(px).astype(np.float32).reshape(-1, 3); cv2.setRNGSeed(seed)
    _, k, c = cv2.kmeans(L, n, None, (3, 60, .1), 6, cv2.KMEANS_PP_CENTERS); rgb = cv2.cvtColor(c.reshape(-1, 1, 3), cv2.COLOR_LAB2RGB).reshape(-1, 3) * 255
    return np.clip(np.round(rgb[np.argsort(c[:, 0])]), 0, 255).astype(np.uint8)
def smooth_mask(m, per, W, H, soft=.55):
    """The outline at the new size: a soft edge cut in the middle, so steps run evenly."""
    f = nd.gaussian_filter(m.astype(float), per * soft); y = (np.arange(H) + .5) * per - .5; x = (np.arange(W) + .5) * per - .5; Y, X = np.meshgrid(y, x, indexing='ij')
    q = nd.map_coordinates(f, [Y, X], order=1) > .5; l, n = nd.label(q); 
    if n > 1: s = nd.sum(q, l, range(1, n + 1)); q = np.isin(l, 1 + np.where(s >= 5)[0])
    return q
def repixel(a, m, per, n=10, pal=None, keep=.0, still=2, line=True, sharp=.6, flatten=(6, 14), dark=None, grow=0):
    """a: colours, m: where the thing is, per: how many of its small squares go in one dot. Gives RGBA."""
    a = np.asarray(a, np.uint8).copy(); h, w = m.shape; idx = nd.distance_transform_edt(~m, return_distances=False, return_indices=True); a = a[idx[0], idx[1]]     # what lies round it never bleeds in
    s = cv2.pyrMeanShiftFiltering(cv2.cvtColor(a, cv2.COLOR_RGB2BGR), *flatten); s = cv2.cvtColor(s, cv2.COLOR_BGR2RGB).astype(float)
    if sharp: s = s + sharp * (s - nd.gaussian_filter(s, (per * .9, per * .9, 0)))
    W, H = int(np.ceil(w / per)), int(np.ceil(h / per)); y = (np.arange(H) + .5) * per - .5; x = (np.arange(W) + .5) * per - .5; Y, X = np.meshgrid(y, x, indexing='ij'); S = np.stack([nd.map_coordinates(nd.uniform_filter(s[..., i], max(1, int(round(per * .7)))), [Y, X], order=1, mode='nearest') for i in range(3)], -1); S = np.clip(S, 0, 255)
    q = smooth_mask(m, per, W, H); P = tones(S[q].astype(np.uint8), n) if pal is None else np.asarray(pal, np.uint8); LP, LS = lab(P[None])[0], lab(S.astype(np.uint8)); d = ((LS[:, :, None] - LP[None, None]) ** 2).sum(-1); t = d.argmin(-1); t[~q] = -1
    for _ in range(still):      # a dot alone takes the tone most of its neighbours have
        p = np.pad(t, 1, constant_values=-1); N = np.stack([p[:-2, 1:-1], p[2:, 1:-1], p[1:-1, :-2], p[1:-1, 2:]]); lone = q & ((N == t).sum(0) == 0)
        for yy, xx in zip(*np.where(lone)):
            c = [v for v in N[:, yy, xx] if v >= 0]
            if c: t[yy, xx] = max(set(c), key=lambda v: (c.count(v), -d[yy, xx, v]))
    o = np.zeros((H, W, 4), np.uint8); o[q, :3] = P[t[q]]; o[q, 3] = 255
    if line:
        p = np.pad(q, 1); up, lf, dn, rt = ~p[:-2, 1:-1], ~p[1:-1, :-2], ~p[2:, 1:-1], ~p[1:-1, 2:]; e = q & (up | lf | dn | rt); sun = e & (up | lf) & ~dn & ~rt; c = o[..., :3].astype(float); D = np.array(dark if dark is not None else P[0], float)
        f = c.copy(); f[e] = c[e] * .22 + D * .55 + np.array([20, 8, 16]) * .2; f[sun] = c[sun] * .42 + D * .45 + np.array([20, 8, 16]) * .1; L = np.unique(np.round(f[e] / 14).astype(int) * 14, axis=0); LL = tones(f[e], 4); o[e, :3] = LL[((lab(f[e][None].astype(np.uint8))[0][:, None] - lab(LL[None])[0][None]) ** 2).sum(-1).argmin(-1)]
    return o
def off_dark(a, bg=(47, 48, 50), t=26, hole=60):
    """On the dark sheet: where a thing is. Its shadow (darker, colourless) isn't part of it."""
    f = a.astype(float); d = np.abs(f - np.array(bg)).max(-1); sat = f.max(-1) - f.min(-1); m = (d > t) & ~((sat < 22) & (f.mean(-1) < 62)); m = nd.binary_opening(nd.binary_closing(m, iterations=2), iterations=1); l, n = nd.label(m)
    if n: s = nd.sum(m, l, range(1, n + 1)); m = l == 1 + int(np.argmax(s))
    return nd.binary_fill_holes(m)
def cut(a, box, hint=None, it=5, p=6):
    """On a painted ground: where a thing is. hint: a rough outline [(x, y), ...] in the picture's own numbers; what's outside it is ground for sure."""
    x0, y0, x1, y1 = box; c = a[y0:y1, x0:x1]; m = np.full(c.shape[:2], cv2.GC_PR_BGD, np.uint8); b, f = np.zeros((1, 65)), np.zeros((1, 65)); B = cv2.cvtColor(c, cv2.COLOR_RGB2BGR)
    if hint is None: m[:] = 0; cv2.grabCut(B, m, (p, p, c.shape[1] - 2 * p, c.shape[0] - 2 * p), b, f, it, cv2.GC_INIT_WITH_RECT)
    else:
        q = np.zeros(m.shape, np.uint8); cv2.fillPoly(q, [np.array([(x - x0, y - y0) for x, y in hint], np.int32)], 1); core = nd.binary_erosion(q, iterations=max(2, int(min(c.shape[:2]) * .12))); m[:] = 0; m[q > 0] = cv2.GC_PR_FGD; m[core] = cv2.GC_FGD; cv2.grabCut(B, m, None, b, f, it, cv2.GC_INIT_WITH_MASK)
    q = nd.binary_opening((m == 1) | (m == 3), iterations=1); l, n = nd.label(q)
    if not n: return c, np.ones(m.shape, bool)
    s = nd.sum(q, l, range(1, n + 1)); return c, nd.binary_fill_holes(np.isin(l, 1 + np.where(s > s.max() * .04)[0]))
class Sheet:
    """Finished pieces on one picture: pieces/NAME.png with NAME.json (x, y, w, h, ax, ay: the middle of the front edge of its foot, foot: squares, and whatever else the card says)."""
    def __init__(s): s.P = {}
    def add(s, name, o, ax=None, ay=None, foot=(1, 1), **card):
        ys, xs = np.where(o[..., 3] > 0); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; s.P[name] = (o[y0:y1, x0:x1], dict(ax=float((x1 - x0) / 2 if ax is None else ax - x0), ay=float(y1 - y0 if ay is None else ay - y0), foot=list(foot), **card))
    def save(s, path, wide=720):
        import json; x = y = 1; row = 0; J = {}; big = sorted(s.P.items(), key=lambda t: -t[1][0].shape[0]); at = []
        for n, (o, c) in big:
            h, w = o.shape[:2]
            if x + w + 1 > wide and x > 1: x = 1; y += row + 1; row = 0
            at.append((n, o, x, y)); J[n] = dict(x=x, y=y, w=w, h=h, **c); x += w + 1; row = max(row, h)
        W = max(wide, max(q[2] + q[1].shape[1] for q in at) + 1); S = np.zeros((y + row + 1, W, 4), np.uint8)
        for n, o, x, y in at: S[y:y + o.shape[0], x:x + o.shape[1]] = o
        Image.fromarray(S).save(path + '.png'); json.dump(J, open(path + '.json', 'w'), indent=0, sort_keys=True); print(path, len(J), S.shape)
def load(path):
    """name -> (dots, card)"""
    import json; S = np.array(Image.open(path + '.png').convert('RGBA')); return {n: (S[c['y']:c['y'] + c['h'], c['x']:c['x'] + c['w']], c) for n, c in json.load(open(path + '.json')).items()}

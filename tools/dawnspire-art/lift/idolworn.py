"""The five stone idols in the temples, worn: a third tone in the shade, speckle, chips out of the edge, two real cracks each, and moss on the forest one.
python3 idolworn.py   works on the packed sheet in place, on their frames only; run it once after they've been packed again."""
import json, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
G = os.path.dirname(os.path.abspath(__file__)) + '/../../../assets/img/game/'
hx = lambda s: np.array([int(s[:2], 16), int(s[2:4], 16), int(s[4:], 16), 255], np.uint8)
CR = {'forest': [[(36, 6), (33, 10), (35, 14), (32, 18), (34, 22)], [(12, 36), (15, 41), (13, 46), (17, 51), (16, 56)], [(41, 40), (38, 45), (40, 50)]], 'desert': [[(38, 8), (35, 13), (37, 18), (34, 22)], [(14, 40), (17, 46), (15, 52), (18, 58)]],
      'seaside': [[(20, 8), (22, 13), (19, 18)], [(42, 40), (39, 46), (41, 52), (38, 57)]], 'field': [[(37, 10), (34, 15), (36, 20)], [(13, 42), (16, 48), (14, 54)]], 'wardens': [[(20, 10), (23, 15), (21, 20)], [(40, 38), (37, 44), (39, 50), (36, 55)]]}
def worn(a, name, rs):
    H, W = a.shape[:2]; on = a[..., 3] > 0; L = a[..., :3].astype(int) @ (3, 6, 1) / 10; c, n = np.unique(a[on].reshape(-1, 4), axis=0, return_counts=True)
    top = [tuple(int(z) for z in x) for x in c[np.argsort(-n)][:7]]; lum = lambda t: (t[0] * 3 + t[1] * 6 + t[2]) / 10; dark = min(top, key=lum); st = sorted([t for t in top if lum(t) > lum(dark) + 34 and max(t[:3]) - min(t[:3]) < 112], key=lum)[:3]
    if len(st) < 3: print(name, 'tones?', st); return a
    lo, mid, hi = [np.array(t, np.uint8) for t in st]; o = a.copy(); is_ = lambda t: (a == np.array(t, np.uint8)).all(-1); Y, X = np.mgrid[0:H, 0:W]
    m, l, h = is_(mid), is_(lo), is_(hi); B = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16.; B = B[Y % 4, X % 4]
    n1 = nd.gaussian_filter(rs.rand(H, W), 3); n1 = (n1 - n1.min()) / np.ptp(n1); n2 = nd.gaussian_filter(rs.rand(H, W), 1.1); n2 = (n2 - n2.min()) / np.ptp(n2)
    shade = X / W * .9 + Y / H * .5 + (n1 - .5) * 1.1; big = lambda q: nd.binary_opening(q, np.ones((2, 2)))
    o[m & (shade > .92 + (B - .5) * .1)] = lo; o[h & big((n1 > .62) & h)] = mid; o[(m | h) & big(n2 > .74)] = lo; o[(m | l) & (o == lo).all(-1) & big(n2 < .2)] = mid
    deep = np.clip(lo.astype(int) * .74, 0, 255).astype(np.uint8); deep[3] = 255; edge = on & ~nd.binary_erosion(on)
    for k in CR[name]:
        for (x0, y0), (x1, y1) in zip(k, k[1:]):
            for i in range(9):
                x, y = round(x0 + (x1 - x0) * i / 8), round(y0 + (y1 - y0) * i / 8)
                if 0 < x < W - 1 and 0 < y < H - 1 and (m | l | h)[y, x]: o[y, x] = dark; o[y, x + 1] = hi if (m | l | h)[y, x + 1] else o[y, x + 1]
    for i in range(7): # chips out of the edge
        ys, xs = np.nonzero(edge & (Y > 8) & (Y < H - 6) & ((X < W * .25) | (X > W * .75))); j = rs.randint(len(ys)); y, x = ys[j], xs[j]; d = 1 if x < W / 2 else -1
        for yy in range(y, min(H, y + 2 + i % 2)):
            if (m | l | h)[yy, np.clip(x + d, 0, W - 1)] : o[yy, x] = 0 if edge[yy, x] else o[yy, x]; o[yy, x + d] = dark; 
            if (m | l | h)[yy, np.clip(x + 2 * d, 0, W - 1)]: o[yy, x + 2 * d] = deep
    if name == 'forest':
        g = [hx('486a40'), hx('698b52'), hx('7cb658'), hx('b5d578')]; st_ = m | l | h
        for cx, cy, rx, ry in ((44, 40, 9, 5), (7, 60, 8, 5), (30, 64, 12, 3.4), (12, 34, 6, 3.4), (47, 58, 5, 7)):
            e = ((X - cx) / rx) ** 2 + ((Y - cy) / ry) ** 2 + (n2 - .5) * 1.4; o[st_ & (e < 1)] = g[1]; o[st_ & (e < .75) & (Y < cy)] = g[2]; o[st_ & (e < .8) & (Y > cy + ry * .35)] = g[0]; o[st_ & (e < .4) & (Y < cy - ry * .3) & (n1 > .45)] = g[3]
    return o
im = Image.open(G + 'n-props.png'); J = json.load(open(G + 'n-props.json')); S = np.array(im.convert('RGBA')); shots = []
for i, name in enumerate(CR):
    e = J['prop/idol-' + name]; x, y, w, h = e['q'][0][:4]; A = S[y:y + h, x:x + w].copy(); o = worn(A, name, np.random.RandomState(40 + i))
    x2, y2, w2, h2 = e['q'][1][:4]; F = S[y2:y2 + h2, x2:x2 + w2].copy()
    if (w, h) == (w2, h2): d = (F != A).any(-1); o2 = o.copy(); o2[d] = F[d]
    else: o2 = worn(F, name, np.random.RandomState(40 + i))
    S[y:y + h, x:x + w] = o; S[y2:y2 + h2, x2:x2 + w2] = o2; shots.append(o2 if i % 2 else o)
cs = np.unique(S.reshape(-1, 4), axis=0); cs = cs[cs[:, 3] > 0]; print(len(cs), 'colours'); assert len(cs) < 256
code = lambda A: (A[..., 0].astype(np.uint32) << 24) | (A[..., 1].astype(np.uint32) << 16) | (A[..., 2].astype(np.uint32) << 8) | A[..., 3]
cc = code(cs[None])[0]; q = np.argsort(cc); k = code(S); i = np.clip(np.searchsorted(cc[q], k), 0, len(cc) - 1); P = Image.fromarray(np.where(S[..., 3] > 0, q[i] + 1, 0).astype(np.uint8), 'P'); P.putpalette([0, 0, 0] + cs[:, :3].flatten().tolist()); P.save(G + 'n-props.png', transparency=0, optimize=True)
b = Image.new('RGBA', (62 * 5 * 5, 78 * 5), (120, 120, 110, 255))
for n, o in enumerate(shots): f = Image.fromarray(o); b.alpha_composite(f.resize((f.width * 5, f.height * 5), 0), (n * 310, 0))
b.convert('RGB').save('/tmp/f.png')

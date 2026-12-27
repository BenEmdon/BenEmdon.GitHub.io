"""One palette for the whole game: calm ramps, dark to light, plus a few bright lights saved for what matters. calm(o) puts a drawing on it; scene(o) does the same to a painted view, dithering between two neighbours."""
import numpy as np
from skimage.color import rgb2lab
RAMPS = dict(
    ink='17131c 241f2b', stone='35323f 4b4a58 656674 84868f a5a6a6 c7c5bb e4e0d2', slate='1b2433 2a3548 3d4b60 566680 7789a0 a0b0c0 cad6dc',
    wood='2b1a18 452b22 63402c 855a3a a67a50 c49c70 dcc096', sand='6b5a48 8f7a5e b59c78 d3bd94 ead9b4 f6ecd0', skin='8a4a38 b87050 dc9a74 f0c09c fbe0c4',
    red='3c141c 64202a 8e2f32 b44a40 cf7460 e2a48c', gold='5c3418 8a5424 b57c34 d4a24c e8c878 f4e2ae', leaf='18261f 263d2c 3a5a38 567a48 7c9c5c a4ba7a ccd4a0',
    moss='1c3434 2c504c 44746a 6c9a8a 9ec0ac', blue='18203c 26345c 3a5282 587aa8 86a6c8 b8cfde', plum='201830 38284c 57406e 7c6290 a68cb0 ccb8cc', rose='5a2c44 86485e b47080 d8a0a0 f0ccc0')
LIGHTS = dict(lantern='ff9a30 ffd048 fff4b0', frost='58c8f0 b8f0ff', dark='b060f0', growth='8ae060', eye='ff4a38')
rgb = lambda s: np.array([[int(h[i:i + 2], 16) for i in (0, 2, 4)] for h in s.split()])
CALM = np.concatenate([rgb(s) for s in RAMPS.values()]); GLOW = np.concatenate([rgb(s) for s in LIGHTS.values()]); ALL = np.concatenate([CALM, GLOW])
_l = lambda a: rgb2lab(np.asarray(a, float).reshape(1, -1, 3) / 255.)[0]
LC, LA = _l(CALM), _l(ALL)
W = np.array([1.15, .8, .8])   # light and dark matter more than strength of colour
def near(cols, lights=False, n=1):
    P, L = (ALL, LA) if lights else (CALM, LC); D = (((_l(cols)[:, None] - L[None]) * W) ** 2).sum(2)
    return P[D.argmin(1)] if n == 1 else np.argsort(D, 1)[:, :n]
def calm(o, lights=False, glow=None):
    """A sprite (h,w,4) on the palette. lights: may use the bright ones. glow: a mask of dots that may."""
    o = np.array(o).copy(); m = o[..., 3] > 0; u, inv = np.unique(o[m][:, :3], axis=0, return_inverse=True); inv = inv.ravel()
    if not len(u): return o
    r = near(u, lights)[inv]
    if glow is not None: r = np.where(glow[m][:, None], near(u, True)[inv], r)
    q = o[m]; q[:, :3] = r; o[m] = q; return o
B4 = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 + 1 / 32
def scene(o, lights=True, mix=.9):
    """A painted view on the palette: each dot is one of the two palette colours round it, chosen by a 4 by 4 dither."""
    o = np.array(o).copy(); h, w = o.shape[:2]; a = o[..., :3].reshape(-1, 3); u, inv = np.unique(a // 3 * 3 + 1, axis=0, return_inverse=True); inv = inv.ravel()
    P, L = (ALL, LA) if lights else (CALM, LC); A = np.empty((len(u), 2), int); T = np.empty(len(u))
    for s in range(0, len(u), 4096):
        l = _l(u[s:s + 4096]); D = (((l[:, None] - L[None]) * W) ** 2).sum(2); i = D.argmin(1); d = (L[None] - L[i][:, None]) * W; v = (l - L[i]) * W
        q = (d ** 2).sum(2); t = np.where(q > 0, (d * v[:, None]).sum(2) / np.maximum(q, 1e-6), 0); e = ((v[:, None] - np.clip(t, 0, .5)[..., None] * d) ** 2).sum(2) + .06 * q; j = e.argmin(1)
        A[s:s + 4096] = np.stack([i, j], 1); T[s:s + 4096] = np.clip(t[np.arange(len(i)), j], 0, .5) * mix
    th = np.tile(B4, (h // 4 + 1, w // 4 + 1))[:h, :w].ravel(); pick = np.where(th < T[inv], A[inv, 1], A[inv, 0]); o[..., :3] = P[pick].reshape(h, w, 3); return o
def view(o, lights=True, keep=None, flat=3.2):
    """A painted view on the palette with dots only where the paint was smooth (skies, water, glow): everywhere else a dot takes its nearest colour, so leaves and stones stay clean shapes. keep: only these ramps."""
    from scipy import ndimage as nd
    o = np.array(o).copy(); h, w = o.shape[:2]; P = np.concatenate([rgb(RAMPS[k]) for k in keep]) if keep else CALM; P = np.concatenate([P, GLOW]) if lights else P; LP = _l(P) * np.array([1., 1.08, 1.08])
    big = np.stack([nd.uniform_filter(o[..., i].astype(float), 5) for i in range(3)], -1); a = o[..., :3].astype(float); g = a @ [.3, .59, .11]; sd = np.sqrt(np.maximum(nd.uniform_filter(g * g, 5) - nd.uniform_filter(g, 5) ** 2, 0)); soft = sd < flat * 2.2
    a = np.where(soft[..., None], big, a); u, inv = np.unique((a // 3 * 3 + 1).astype(int).reshape(-1, 3), axis=0, return_inverse=True); inv = inv.ravel(); A = np.empty((len(u), 2), int); T = np.empty(len(u))
    for s in range(0, len(u), 4096):
        l = _l(u[s:s + 4096]) * np.array([1., 1.08, 1.08]); D = ((l[:, None] - LP[None]) ** 2).sum(2); i = D.argmin(1); d = LP[None] - LP[i][:, None]; v = l - LP[i]; q = (d ** 2).sum(2); t = np.where(q > 0, (d * v[:, None]).sum(2) / np.maximum(q, 1e-6), 0); e = ((v[:, None] - np.clip(t, 0, .5)[..., None] * d) ** 2).sum(2) + .1 * q; j = e.argmin(1); A[s:s + 4096] = np.stack([i, j], 1); T[s:s + 4096] = np.clip(t[np.arange(len(i)), j], 0, .5)
    th = np.tile(B4, (h // 4 + 1, w // 4 + 1))[:h, :w].ravel(); k = T[inv]; k = np.where(k < .13, 0, np.round(k * 8) / 8) * soft.ravel(); r = P[np.where(th < k, A[inv, 1], A[inv, 0])].reshape(h, w, 3)
    for _ in range(1):  # a dot by itself among a smooth lot goes with them
        c = r[..., 0] << 16 | r[..., 1] << 8 | r[..., 2]; same = sum((np.roll(c, s_, x) == c) for s_ in (1, -1) for x in (0, 1)); n = np.roll(r, 1, 1); lone = (same == 0) & ~soft & (np.roll(c, 1, 1) == np.roll(c, -1, 1)) & (np.roll(c, 1, 0) == np.roll(c, 1, 1)); r[lone] = n[lone]
    o[..., :3] = r; return o
def off(o):
    """How many of a drawing's dots aren't on the palette."""
    o = np.array(o); m = o[..., 3] > 0 if o.shape[2] == 4 else np.ones(o.shape[:2], bool); s = {tuple(c) for c in ALL}; u, n = np.unique(o[m][:, :3], axis=0, return_counts=True)
    return sum(int(k) for c, k in zip(u, n) if tuple(int(v) for v in c) not in s) / max(1, m.sum())
if __name__ == '__main__':
    from PIL import Image, ImageDraw
    R = list(RAMPS.items()) + list(LIGHTS.items()); im = Image.new('RGB', (90 + 7 * 78, len(R) * 40), (28, 26, 34)); d = ImageDraw.Draw(im)
    for j, (n, s) in enumerate(R):
        d.text((8, j * 40 + 13), n, fill=(230, 226, 214))
        for i, h in enumerate(s.split()):
            c = tuple(rgb(h)[0]); d.rectangle([90 + i * 78, j * 40 + 2, 90 + i * 78 + 75, j * 40 + 37], fill=tuple(int(v) for v in c)); d.text((98 + i * 78, j * 40 + 13), h, fill=(255, 255, 255) if sum(c) < 380 else (20, 18, 26))
    im.save('/mnt/project-files/game-plan/new-style/palette.png')

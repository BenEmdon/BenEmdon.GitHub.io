"""The last thing that happens to a fight figure before it's written: its colours go onto the game's palette (palette.py), and dots with nobody of their own colour beside them are cleared.
GLOW says who may use which of the bright rows. Everybody else stays calm."""
import numpy as np
from palette import RAMPS, LIGHTS, CALM, rgb, _l
GLOW = {'torchbearer': 'lantern', 'snuffer': 'lantern', 'lamp-moths': 'lantern', 'night-watch': 'lantern', 'boiler-golem': 'lantern', 'storm-crow': 'lantern', 'hive': 'lantern', 'echo': 'frost', 'mirror': 'frost', 'sand-golem': 'lantern', 'idol': 'lantern eye',
        'imp': 'lantern', 'flame': 'lantern eye', 'firefly': 'lantern', 'bat': 'dark', 'jelly': 'growth', 'cloud': 'frost', 'gnome': 'lantern', 'gargoyle': 'lantern', 'squire': 'frost', 'halberdier': 'frost',
        'doorkeeper': 'frost eye', 'bellringer': 'frost eye', 'sweeper': 'frost eye', 'lamplighter': 'frost eye lantern', 'firstwarden': 'frost eye', 'wreck': 'frost eye', 'gloam': 'dark frost', 'becalyn': 'eye', 'undertow': 'lantern', 'umber': 'lantern', 'tangle': 'growth', 'asker': 'lantern', 'crescent': 'dark', 'torch': 'lantern', 'lantern': 'lantern', 'bookwyrm': 'lantern'}
# Whose colours fall between two ramps: the ramps they keep off, so one thing stays one colour.
NOT = {'gloam': 'plum rose', 'teapot-crab': 'gold leaf wood sand', 'jelly': 'gold sand wood skin red', 'ball': 'stone', 'ball-2': 'stone', 'ball-3': 'stone', 'ratking': 'wood sand', 'twokings': 'skin red wood rose', 'strawking': 'skin red rose', 'mill': 'skin red rose', 'bookwyrm': 'skin rose plum red gold',
       'cat': 'gold leaf', 'hedgehog': 'gold rose', 'flame': 'rose', 'bear': 'gold', 'bear-1': 'gold', 'bear-3': 'gold', 'hero-her': 'rose plum moss leaf stone', 'hero-him': 'rose plum moss leaf', 'echo': 'sand moss leaf', 'landlord': 'rose', 'dune-ogre': 'stone', 'cave-wolf': 'plum moss'}
ONLY = {'twokings': 'gold ink', 'strawking': 'sand gold ink stone', 'mill': 'sand wood ink stone', 'bookwyrm': 'sand leaf ink slate', 'cat': 'gold wood red ink stone slate sand', 'hedgehog': 'wood leaf ink red sand', 'jelly': 'leaf ink', 'echo': 'slate blue ink plum'}
NECK = ((217, 89, 76), (168, 58, 66))   # the neckerchief's own two reds, which the game dyes: they go through as they are
def by_stuff(u):
    """The two of you: what a colour is made of (skin, hair, linen, leather, cloth) by its hue, then the tone of that ramp nearest in lightness."""
    l = _l(u); L, a, b = l[:, 0], l[:, 1], l[:, 2]; C = np.hypot(a, b); h = np.degrees(np.arctan2(b, a)) % 360; out = np.zeros_like(u); R = {k: rgb(v) for k, v in RAMPS.items()}; RL = {k: _l(v)[:, 0] for k, v in R.items()}
    for i in range(len(u)):
        k = 'ink' if L[i] < 11 else ('slate' if C[i] < 9 else 'red' if (h[i] < 41 and C[i] > 24) else 'skin' if (L[i] > 57 and (h[i] < 71 or (h[i] < 82 and C[i] < 50 and L[i] < 92 and C[i] > 27))) else 'wood' if L[i] < 50 and h[i] < 80 else 'sand' if (L[i] > 82 and C[i] < 40) else 'gold') if h[i] < 110 else 'slate'
        out[i] = R[k][np.abs(RL[k] - L[i] + (9 if k == 'gold' else 0)).argmin()]
    return out
SHIFT = {'jelly': -9, 'becalyn': 5}   # a tone darker or lighter
W = np.array([1.05, .85, .85]); HUE = {'hero-her': (.95, 1.15, 1.15), 'hero-him': (.95, 1.15, 1.15), 'cat': (1, 1, 1), 'jelly': (1.2, .6, .6), 'bat': (.8, 1, 1)}   # who keeps more of their own colour
def allowed(name):
    k = next((v for n, v in GLOW.items() if name == n or name.endswith('-' + n)), ''); no = NOT.get(name, '').split() if name not in ONLY else [r for r in RAMPS if r not in ONLY[name].split()]; base = np.concatenate([rgb(v) for r, v in RAMPS.items() if r not in no]); return len(base), np.concatenate([base] + [rgb(LIGHTS[g]) for g in k.split()])
def dress(name, frames, sat=1.):
    """One figure's frames, all through the same table, so nothing flickers."""
    u = np.unique(np.concatenate([f[f[..., 3] > 0][:, :3] for f in frames if (f[..., 3] > 0).any()]), axis=0); n0, P = allowed(name); w = np.array(HUE.get(name, W)); LP = _l(P); lu = _l(u); lu[:, 1:] *= sat; lu[:, 0] += SHIFT.get(name, 0); D = (((lu[:, None] - LP[None]) * w) ** 2).sum(2)
    D[:, n0:] += 60 * (lu[:, 0] < 45)[:, None] if len(P) > n0 else 0; to = P[D.argmin(1)] if not name.startswith('hero-') else by_stuff(u)
    if name.startswith('hero-') or name.endswith('cloak'):
        for c in NECK: to[(u == c).all(1)] = c
    key = lambda a: (a[..., 0].astype(int) << 16) | (a[..., 1].astype(int) << 8) | a[..., 2]; ku = key(u); o = np.argsort(ku); ks, to = ku[o], to[o]; out = []
    for f in frames:
        q = f.copy(); m = f[..., 3] > 0; q[m, :3] = to[np.searchsorted(ks, key(f[m]))]; q[m, 3] = 255; out.append(clear(q))
    return out
def clear(o, times=2):
    """Nobody on their own: a dot unlike all eight round it takes the colour most of them have. Bright specks of light and the darkest dots stay, they're eyes and glints."""
    for _ in range(times):
        H, W_ = o.shape[:2]; k = np.where(o[..., 3] > 0, (o[..., 0].astype(int) << 16) | (o[..., 1].astype(int) << 8) | o[..., 2], -1); p = np.pad(k, 1, constant_values=-1); N = np.stack([p[1 + b:H + 1 + b, 1 + a:W_ + 1 + a] for b in (-1, 0, 1) for a in (-1, 0, 1) if a or b]); v = o[..., :3].astype(float) @ [.3, .59, .11]
        lone = (k >= 0) & ~(N == k[None]).any(0) & (v < 205) & (v > 34) & ((N >= 0).sum(0) >= 5); ys, xs = np.where(lone)
        if not len(ys): break
        o = o.copy()
        for y, x in zip(ys, xs): q = N[:, y, x]; q = q[q >= 0]; c, n = np.unique(q, return_counts=True); c = int(c[n.argmax()]); o[y, x, :3] = [c >> 16, (c >> 8) & 255, c & 255]
    return o

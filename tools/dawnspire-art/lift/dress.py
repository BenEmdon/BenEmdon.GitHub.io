"""The last thing that happens to a fight figure before it's written: its colours go onto the game's palette (palette.py), and dots with nobody of their own colour beside them are cleared.
GLOW says who may use which of the bright rows. Everybody else stays calm."""
import numpy as np
from palette import RAMPS, LIGHTS, CALM, rgb, _l
GLOW = {'torchbearer': 'lantern', 'snuffer': 'lantern', 'lamp-moths': 'lantern', 'night-watch': 'lantern', 'boiler-golem': 'lantern', 'storm-crow': 'lantern', 'hive': 'lantern', 'echo': 'frost', 'mirror': 'frost', 'sand-golem': 'lantern', 'idol': 'lantern eye',
        'imp': 'lantern', 'flame': 'lantern eye', 'firefly': 'lantern', 'bat': 'dark', 'cloud': 'frost', 'gnome': 'lantern', 'gargoyle': 'lantern', 'squire': 'frost', 'halberdier': 'frost',
        'doorkeeper': 'frost eye', 'bellringer': 'frost eye', 'sweeper': 'frost eye', 'lamplighter': 'frost eye lantern', 'firstwarden': 'frost eye', 'wreck': 'frost eye', 'gloam': 'dark frost', 'becalyn': 'eye', 'undertow': 'lantern', 'barrel': 'lantern', 'ball': 'lantern', 'ball-2': 'lantern', 'ball-3': 'lantern', 'acorns': 'lantern', 'deadwood': 'lantern', 'wood-wolf': 'lantern eye', 'sailor': 'frost', 'leftover': 'frost', 'umber': 'lantern', 'strawking': 'lantern', 'asker': 'lantern', 'crescent': 'dark', 'torch': 'lantern', 'lantern': 'lantern', 'bookwyrm': 'lantern'}
# Whose colours fall between two ramps: the ramps they keep off, so one thing stays one colour.
NOT = {'stag': 'moss slate blue', 'gloam': 'plum rose', 'teapot-crab': 'gold leaf wood sand', 'ratking': 'wood sand', 'twokings': 'skin red wood rose', 'strawking': 'skin red rose', 'mill': 'skin red rose', 'bookwyrm': 'skin rose plum red gold',
       'cat': 'gold leaf', 'hedgehog': 'gold rose', 'flame': 'rose', 'bear': 'gold', 'bear-1': 'gold', 'bear-3': 'gold', 'hero-her': 'rose plum moss leaf stone', 'hero-him': 'rose plum moss leaf', 'landlord': 'rose', 'dune-ogre': 'stone', 'cave-wolf': 'plum moss'}
ONLY = {'sand-golem': 'sand wood stone ink', 'map-twokings': 'gold ink slate wood stone', 'twokings': 'gold ink', 'strawking': 'sand gold ink stone', 'mill': 'sand wood ink stone', 'bookwyrm': 'sand leaf ink slate', 'cat': 'gold wood red ink stone slate sand', 'hedgehog': 'wood leaf ink red sand'}
NECK = ((217, 89, 76), (168, 58, 66))   # the neckerchief's own two reds, which the game dyes: they go through as they are
def by_stuff(u):
    """The two of you: what a colour is made of (skin, hair, linen, leather, cloth) by its hue, then the tone of that ramp nearest in lightness."""
    l = _l(u); L, a, b = l[:, 0], l[:, 1], l[:, 2]; C = np.hypot(a, b); h = np.degrees(np.arctan2(b, a)) % 360; out = np.zeros_like(u); R = {k: rgb(v) for k, v in RAMPS.items()}; RL = {k: _l(v)[:, 0] for k, v in R.items()}
    for i in range(len(u)):
        k = 'ink' if L[i] < 11 else ('slate' if C[i] < 9 else 'red' if (h[i] < 41 and C[i] > 24) else 'skin' if (L[i] > 57 and (h[i] < 71 or (h[i] < 82 and C[i] < 50 and L[i] < 92 and C[i] > 27))) else 'wood' if L[i] < 50 and h[i] < 80 else 'sand' if (L[i] > 82 and C[i] < 40) else 'gold') if h[i] < 110 else 'slate'
        out[i] = R[k][np.abs(RL[k] - L[i] + (9 if k == 'gold' else 0)).argmin()]
    return out
# Drawn too busy for the size they're shown at: patches smaller than this join their neighbours.
FEWER = {'mill': 9, 'strawking': 5, 'tangle': 8, 'becalyn': 8, 'captain': 4, 'bookwyrm': 6, 'pond-man': 6, 'firstwarden': 5, 'gloam': 5, 'twokings': 4, 'twoking': 4}
SHIFT = {'becalyn': 5}   # a tone darker or lighter
W = np.array([1.05, .85, .85]); HUE = {'hero-her': (.95, 1.15, 1.15), 'hero-him': (.95, 1.15, 1.15), 'cat': (1, 1, 1), 'bat': (.8, 1, 1)}   # who keeps more of their own colour
def allowed(name):
    k = next((v for n, v in GLOW.items() if name == n or name.endswith('-' + n)), ''); no = NOT.get(name, '').split() if name not in ONLY else [r for r in RAMPS if r not in ONLY[name].split()]; base = np.concatenate([rgb(v) for r, v in RAMPS.items() if r not in no]); return len(base), np.concatenate([base] + [rgb(LIGHTS[g]) for g in k.split()])
# His own drawings keep his own tones: put on the palette they went flat (a grey turned to brown patches, a clear green to drab).
# They come as near to it as they can without that: a little calmer, a third of the way to the nearest colour of the game's. light.js then leaves them their tones too (own: 1 in the list).
OWN = {n: .2 for n in 'jelly sailor storm-crow ball ball-2 ball-3 ratking sand-golem dune-ogre cave-wolf mill strawking bookwyrm tangle landlord'.split()}
CALMER = {'jelly': .78, 'sand-golem': .86, 'landlord': .92}
def ownly(name, frames, sat=1.):
    u = np.unique(np.concatenate([f[f[..., 3] > 0][:, :3] for f in frames if (f[..., 3] > 0).any()]), axis=0); lu = _l(u); lu[:, 1:] *= sat * CALMER.get(name, .92); lp = _l(CALM); D = (((lu[:, None] - lp[None]) * W) ** 2).sum(2); t = lp[D.argmin(1)]; b = OWN[name]
    lu[:, 1:] += (t[:, 1:] - lu[:, 1:]) * b; bright = np.zeros(len(u), bool)
    from skimage.color import lab2rgb
    # colours nobody could tell apart become one, the commoner of the two
    n = np.zeros(len(u)); key = lambda a: (a[..., 0].astype(int) << 16) | (a[..., 1].astype(int) << 8) | a[..., 2]; ku = key(u); o = np.argsort(ku); ks = ku[o]
    for f in frames: v, c = np.unique(key(f[f[..., 3] > 0]), return_counts=True); n[o[np.searchsorted(ks, v)]] += c
    to = np.arange(len(u)); kept = []
    for i in np.argsort(-n):
        near = [j for j in kept if np.linalg.norm(lu[i] - lu[j]) < 2.4]; to[i] = near[0] if near else i
        if not near: kept.append(i)
    c = np.round(np.clip(lab2rgb(lu[None])[0], 0, 1) * 255).astype(np.uint8)[to]; g = {(r_ << 16) | (g_ << 8) | b_ for r_, g_, b_ in rgb(' '.join(LIGHTS.values()) + (' f4e2ae e8c878 d4a24c' if name == 'tangle' else '')).tolist()}   # lights stay as they are, and so do the eyes in the dark tangle
    for i in range(len(u)):
        if int(ku[i]) in g: c[i] = u[i]
    c = c[o]; out = []
    for f in frames: q = f.copy(); m = f[..., 3] > 0; q[m, :3] = c[np.searchsorted(ks, key(f[m]))]; q[m, 3] = 255; out.append(clear(q))
    return out
def dress(name, frames, sat=1.):
    """One figure's frames, all through the same table, so nothing flickers."""
    if name in OWN: return ownly(name, frames, sat)
    u = np.unique(np.concatenate([f[f[..., 3] > 0][:, :3] for f in frames if (f[..., 3] > 0).any()]), axis=0); n0, P = allowed(name); w = np.array(HUE.get(name, W)); LP = _l(P); lu = _l(u); lu[:, 1:] *= sat; lu[:, 0] += SHIFT.get(name, 0); D = (((lu[:, None] - LP[None]) * w) ** 2).sum(2)
    D[:, n0:] += 60 * (lu[:, 0] < 45)[:, None] if len(P) > n0 else 0; to = P[D.argmin(1)] if not name.startswith('hero-') else by_stuff(u)
    if name.startswith('hero-') or name.endswith('cloak'):
        for c in NECK: to[(u == c).all(1)] = c
    key = lambda a: (a[..., 0].astype(int) << 16) | (a[..., 1].astype(int) << 8) | a[..., 2]; ku = key(u); o = np.argsort(ku); ks, to = ku[o], to[o]; out = []
    for f in frames:
        q = f.copy(); m = f[..., 3] > 0; q[m, :3] = to[np.searchsorted(ks, key(f[m]))]; q[m, 3] = 255; q = clear(q); out.append(fewer(q, FEWER[name] if m.any(1).sum() > 100 else 2) if name in FEWER else q)
    if name == 'becalyn': # the princess in the first few pictures keeps the dots she was given
        import pickle, os
        for i, (g, m) in (pickle.load(open('/tmp/n-girl.pkl', 'rb')) if os.path.exists('/tmp/n-girl.pkl') else {}).items(): out[i][m] = g[m]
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
BRIGHT={(r<<16)|(g<<8)|b for r,g,b in np.concatenate([rgb(v) for v in LIGHTS.values()]).tolist()}
def fewer(o, least=6, keep=None, rounds=3, near=1.):
    """Fewer, clearer shapes: a patch of one colour with less than so many dots joins the neighbour it's most like. A check counts as one patch, so the borders between tones stay."""
    o=o.copy(); H,W=o.shape[:2]; S=np.ones((3,3)); from scipy import ndimage as nd
    for n in np.linspace(2,least,rounds).round().astype(int):
        m=o[...,3]>0; k=np.where(m,(o[...,0].astype(int)<<16)|(o[...,1].astype(int)<<8)|o[...,2],-1); cols=np.unique(k[m]); L={c:_l([[c>>16,c>>8&255,c&255]])[0] for c in cols}; todo=[]
        for c in cols:
            l,q=nd.label(k==c,S)
            if not q: continue
            size=np.bincount(l.ravel()); 
            for i,sl in enumerate(nd.find_objects(l),1):
                if size[i]>n or c in BRIGHT: continue
                y0,x0=max(0,sl[0].start-1),max(0,sl[1].start-1); y1,x1=sl[0].stop+1,sl[1].stop+1; p=l[y0:y1,x0:x1]==i
                if keep is not None and keep[y0:y1,x0:x1][p].any(): continue
                r=nd.binary_dilation(p,S)&~p; v=k[y0:y1,x0:x1][r]; v=v[v>=0]
                if not len(v): continue
                u,ct=np.unique(v,return_counts=True); d=np.array([np.linalg.norm(L[a]-L[c]) for a in u]); score=ct*2.-d*.25*near
                if L[c][0]>80 and L[u[score.argmax()]][0]<30 and size[i]>2: continue   # a glint in the dark
                todo.append((size[i],y0,x0,p,u[score.argmax()]))
        for _,y,x,p,c in sorted(todo,key=lambda t:-t[0]): b=o[y:y+p.shape[0],x:x+p.shape[1]]; b[p,0]=c>>16; b[p,1]=c>>8&255; b[p,2]=c&255
    return o

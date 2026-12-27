"""Everybody you fight, from the owner's pictures 21 to 31, 68 and 77: the big drawings for fights, the small ones for the map.
   Each is one drawing, dot for dot, and moves by whole dots (move.py). Run it for the lot, or with names to look at a few."""
import sys, pickle
from lift import *
import lift as LL
from move import *
B={ # big ones, facing left
'vulture':(26,(0,396,352,702)),'dune-ogre':(26,(334,243,618,701)),'teapot-crab':(26,(604,410,932,701)),'sand-golem':(26,(904,320,1190,701)),'jelly':(26,(1182,468,1459,701)),'cave-wolf':(26,(1458,507,1792,701)),
'halberdier':(27,(27,39,366,643)),'storm-crow':(27,(362,138,768,585)),'torchbearer':(27,(737,212,1080,599)),'paperwork':(27,(1110,202,1490,581)),'snuffer':(27,(1504,265,1866,581)),'skeleton':(27,(1858,243,2259,616)),
'boiler-golem':(25,(1091,51,1498,584)),'spear':(25,(8,213,447,583)),'rustcrab':(25,(420,333,783,584)),'eyeball':(25,(800,324,1114,566)),'toy':(25,(1470,253,1830,584)),'broken':(25,(1804,308,2275,584)),
'echo':(28,(34,185,361,653)),'hermit':(28,(355,227,770,600)),'sailor':(28,(780,164,1142,641)),'eel':(28,(1136,186,1545,610)),'beetleball':(28,(1509,304,1911,600)),'boulder':(28,(1900,249,2251,595)),
'hayboar':(29,(17,154,515,545)),'hive':(29,(506,147,851,531)),'armour':(29,(877,169,1186,545)),'mirror':(29,(1208,124,1461,545)),'barrel':(29,(1509,231,1792,545)),'ratking':(29,(1827,119,2234,545)),
'wood-wolf':(30,(0,329,344,628)),'deadwood':(30,(1482,266,1792,621)),'dandelion':(30,(340,329,592,628)),'clover':(30,(600,360,975,616)),'sneeze':(30,(830,305,1200,616)),'tumble':(30,(1195,305,1507,616)),
'scree':(31,(28,344,334,530)),'mossback':(31,(350,165,866,534)),'stonebat':(31,(904,238,1179,528)),'snake':(31,(1189,233,1580,530)),'mouse':(31,(1576,360,1897,530)),'menhir':(31,(1893,148,2247,530)),
}
S={ # small ones, facing front
'vulture':(26,(97,824,265,1073)),'dune-ogre':(26,(349,753,591,1073)),'teapot-crab':(26,(642,867,885,1073)),'sand-golem':(26,(927,796,1189,1073)),'jelly':(26,(1233,910,1428,1073)),'cave-wolf':(26,(1527,876,1717,1073)),
'halberdier':(27,(94,677,324,1035)),'storm-crow':(27,(455,727,709,1017)),'torchbearer':(27,(862,706,1034,1016)),'paperwork':(27,(1179,759,1439,1016)),'snuffer':(27,(1565,808,1811,1010)),'skeleton':(27,(1920,773,2164,1016)),
'spear':(25,(141,723,352,1029)),'rustcrab':(25,(415,832,730,1030)),'eyeball':(25,(734,835,1116,1016)),'boiler-golem':(25,(1126,665,1493,1030)),'toy':(25,(1519,764,1816,1030)),'broken':(25,(1848,812,2164,1030)),
'echo':(28,(92,741,300,941)),'hermit':(28,(402,731,728,951)),'sailor':(28,(837,672,1084,951)),'eel':(28,(1209,719,1461,956)),'beetle':(28,(1607,694,1818,956)),'boulder':(28,(1974,742,2184,950)),
'hayboar':(29,(135,681,396,999)),'hive':(29,(532,690,750,999)),'armour':(29,(856,679,1107,999)),'mirror':(29,(1196,635,1452,999)),'barrel':(29,(1535,733,1773,999)),'ratking':(29,(1856,637,2190,1013)),
'wood-wolf':(30,(60,840,284,1080)),'dandelion':(30,(369,868,566,1076)),'clover':(30,(618,866,949,1081)),'sneeze':(30,(988,868,1163,1076)),'tumble':(30,(1231,857,1470,1076)),'deadwood':(30,(1525,830,1759,1084)),
'scree':(31,(33,772,382,958)),'mossback':(31,(424,667,793,962)),'stonebat':(31,(830,723,1211,952)),'snake':(31,(1252,709,1526,965)),'mouse':(31,(1613,772,1849,961)),'menhir':(31,(1897,610,2245,960)),
}
_g={}
def own(n):
    if n not in _g:
        f=f'/tmp/lift-beat{n}.pkl'
        try: _g[n]=pickle.load(open(f,'rb'))
        except Exception: _g[n]=beat(sheet(n)) if n not in (27,30) else beat(sheet(n),4.6,6.4); pickle.dump(_g[n],open(f,'wb'))
    return _g[n]
def full(k,which=B):
    n,b=which[k]; key=(n,'None'); bare_of(n); was=LL._b[key]
    a=redot(n,b,own=None if n==27 else own(n),size=5.28,k=48,raw=True)
    LL._b[key]=np.zeros_like(was); f=redot(n,b,own=None if n==27 else own(n),size=5.28,k=48,raw=True); LL._b[key]=was
    return a,f
def holes(m):
    return nd.binary_fill_holes(m)&~m
def fetch(k,which=B,small=False,fill=False,unbg=False,least=1,keep=None):
    """a figure, holes that shouldn't be there filled in, and see-through bits of the sheet taken out"""
    f_=f"/tmp/lift-fig-{'s' if which is S else 'b'}_{k}_{fill}_{unbg}_{keep}.npy"
    try: return np.load(f_)
    except Exception: pass
    n,b=which[k]; a,f=full(k,which); g=ground(sheet(n))
    if unbg:
        L=lab(a[...,:3]); m=a[...,3]>0
        for c in (g,g*.66,g*.8): 
            near=(np.sqrt(((L-lab(c))**2).sum(-1))<3)&m; l,q=nd.label(near)
            for i in range(1,q+1):
                if (l==i).sum()>=5: a[l==i]=0
    a=alone(tidy(a))
    if fill:
        h=holes(a[...,3]>0); 
        if keep: h[keep[1]:keep[3],keep[0]:keep[2]]=False
        a[h]=f[h]; a[h,3]=255
    o=trim(a); np.save(f_,o); return o
def sheetgrid(items,path,up=8,cols=4,every=10):
    from PIL import ImageDraw
    rows=[items[i:i+cols] for i in range(0,len(items),cols)]; W=max(sum(o.shape[1]*up+34 for _,o in r) for r in rows); H=sum(max(o.shape[0] for _,o in r)*up+30 for r in rows)
    c=Image.new('RGB',(W,H),(90,110,104)); d=ImageDraw.Draw(c); y=14
    for r in rows:
        x=26; hh=max(o.shape[0] for _,o in r)*up
        for name,o in r:
            i=Image.fromarray(o).resize((o.shape[1]*up,o.shape[0]*up),0); c.paste(i,(x,y),i)
            for q in range(0,o.shape[1],every): d.line([(x+q*up,y),(x+q*up,y+o.shape[0]*up)],fill=(170,180,180)); d.text((x+q*up+1,y-12),str(q),fill='white')
            for q in range(0,o.shape[0],every): d.line([(x,y+q*up),(x+o.shape[1]*up,y+q*up)],fill=(170,180,180)); d.text((x-20,y+q*up),str(q),fill='white')
            d.text((x+30,y+hh+1),name+f' {o.shape[1]}x{o.shape[0]}',fill='yellow'); x+=o.shape[1]*up+34
        y+=hh+30
    c.save(path)

def patch(k, which, o, *boxes):
    """Dots that went missing inside these boxes come back from the picture."""
    n, b = which[k]; a, f = full(k, which); a = alone(tidy(a)); ys, xs = np.where(a[..., 3] > 0); f = f[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; f = f[:o.shape[0], :o.shape[1]]
    for m in boxes:
        m = m if isinstance(m, np.ndarray) else box(o.shape, *m); q = m & (o[..., 3] == 0); o[q] = f[q]; o[q, 3] = 255
    return o
def fillin(o, *boxes):
    """Holes shut in by the drawing get the colour of what's next to them."""
    h = nd.binary_fill_holes(o[..., 3] > 0) & (o[..., 3] == 0); m = np.zeros_like(h)
    for b in boxes: m |= box(o.shape, *b)
    h &= m; i = nd.distance_transform_edt(o[..., 3] == 0, return_distances=False, return_indices=True); o[h] = o[i[0][h], i[1][h]]; return o
def redrawn(o, f, seed=1, rough=.3, clump=2., crisp=.62, fur=None):
    """Somebody the owner drew too small for where they have to stand, drawn over at a bigger size: his outline taken as a curve, his colours as patches with clean borders, his checks laid again a dot at a time, and fur or grit put back in clumps of the right size.
       Not a dot is just a bigger one of his. fur: (how much, how long, how thick, which way it lies, in degrees)."""
    H, W = o.shape[:2]; h, w = R(H * f), R(W * f); g = np.random.default_rng(seed); m = o[..., 3] > 0; u, inv = np.unique(o[m][:, :3], axis=0, return_inverse=True); inv = inv.ravel(); lb = np.full((H, W), -1); lb[m] = inv; L = lab(u.astype(float))
    def field(s): n = nd.gaussian_filter(g.standard_normal((h, w)), clump * .5); return n / n.std() * s
    Y, X = np.mgrid[0:h, 0:w].astype(float); sy, sx = (Y + .5) / f - .5, (X + .5) / f - .5; al = nd.map_coordinates(nd.gaussian_filter(np.pad(m, 3).astype(float), crisp * .8), [sy + 3, sx + 3], order=1) > .5
    jy, jx = sy + field(rough), sx + field(rough); V = np.stack([nd.map_coordinates(nd.gaussian_filter(np.pad(lb == i, 3).astype(float), crisp), [jy + 3, jx + 3], order=1) for i in range(len(u))]); o1 = V.argmax(0); v1 = V.max(0); np.put_along_axis(V, o1[None], -1, 0); o2 = V.argmax(0); v2 = V.max(0)
    b = (np.tile(BAYER, (h // 4 + 1, w // 4 + 1))[:h, :w] + .5) / 16; t = v2 / np.maximum(v1 + v2, 1e-6); d = np.linalg.norm(L[o1] - L[o2], axis=-1); lo = np.minimum(o1, o2); share = np.where(lo == o1, 1 - t, t); who_ = np.where((t > .34) & (d < 24), np.where(b < share, lo, np.maximum(o1, o2)), o1)
    if fur:
        much, long, thick, deg = fur; a = np.radians(deg); n = g.standard_normal((h + 60, w + 60)); n = nd.gaussian_filter(nd.rotate(n, 0), .01); k = np.zeros((31, 31)); yy, xx = np.mgrid[-15:16, -15:16]; p, q_ = xx * np.cos(a) + yy * np.sin(a), -xx * np.sin(a) + yy * np.cos(a); k = np.exp(-(p / long) ** 2 - (q_ / thick) ** 2); n = nd.convolve(n, k / np.sqrt((k ** 2).sum()))[30:-30, 30:-30]; inn = nd.binary_erosion(al, iterations=3)
        up, dn = np.arange(len(u)), np.arange(len(u))
        for i in range(len(u)):
            for sgn, to in ((1, up), (-1, dn)):
                c = [(np.hypot(L[j, 1] - L[i, 1], L[j, 2] - L[i, 2]) + abs(sgn * (L[j, 0] - L[i, 0]) - 7) * .5, j) for j in range(len(u)) if 3.5 < sgn * (L[j, 0] - L[i, 0]) < 15]
                if c and min(c)[0] < 9: to[i] = min(c)[1]
        cut = np.quantile(np.abs(n), 1 - much); who_ = np.where(inn & (n > cut), up[who_], np.where(inn & (n < -cut), dn[who_], who_))
    q = np.zeros((h, w, 4), np.uint8); q[al, :3] = u[who_[al]]; q[al, 3] = 255
    # a line round them one dot thick, as dark as his is there
    e = al & ~nd.binary_erosion(al); dark = L[:, 0] < np.percentile(L[inv][:, 0], 22); d = nd.distance_transform_edt(~(dark[lb] & m & ~nd.binary_erosion(m, iterations=2)), return_distances=False, return_indices=True); iy, ix = np.clip(np.round(sy).astype(int), 0, H - 1), np.clip(np.round(sx).astype(int), 0, W - 1); q[e, :3] = o[d[0][iy, ix], d[1][iy, ix]][e][:, :3]
    return trim(alone(tidy(q)))

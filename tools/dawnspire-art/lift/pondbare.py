"""The Pond Man on the map without his plate: only frog, lilies, flower and reeds are kept, each cut at the waterline, because he sits in the ring's own water (rise.js, basin).
python3 pondbare.py   works on the packed sheet in place, and only on his frames; run it once after mapbosses.py has packed him again."""
import json, os, numpy as np
from PIL import Image
from scipy import ndimage as nd
G = os.path.dirname(os.path.abspath(__file__)) + '/../../../assets/img/game/'
hx = lambda s: (int(s[:2], 16), int(s[2:4], 16), int(s[4:], 16), 255)
def bare(a):
    H, W = a.shape[:2]; Y, X = np.mgrid[0:H, 0:W]; r, g, b, al = [a[..., i].astype(int) for i in range(4)]; on = al > 0
    is_ = lambda *l: on & np.logical_or.reduce([(r == int(s[:2], 16)) & (g == int(s[2:4], 16)) & (b == int(s[4:], 16)) for s in l])
    green = is_('7c9c5c', '567a48', 'a4ba7a', '2c504c', '263d2c'); u, v = X / W, Y / H
    up = v < .34; sides = (u < .30) & up & (Y < H * .33) | (u > .80) & up; l, n = nd.label(green & ~(sides & (u < .22) | sides & (u > .82)), np.ones((3, 3)))
    size = nd.sum(green, l, range(1, n + 1)); big = 1 + int(np.argmax(size)); frog = l == big
    frog = nd.binary_fill_holes(nd.binary_closing(np.pad(frog, 4), iterations=2))[4:-4, 4:-4] & on
    face = (u > .28) & (u < .78) & (v > .3) & (v < .57); frog |= face & is_('b57c34', 'd4a24c', '17131c', '18203c', 'd8a0a0', 'b47080', 'e2a48c', 'b87050') & nd.binary_dilation(frog, iterations=2)
    frog = nd.binary_opening(frog, iterations=1) | frog & green
    pads = green & ~frog & (v > .5); pads = nd.binary_fill_holes(pads); l, n = nd.label(pads, np.ones((3, 3)))
    for i in range(1, n + 1):
        if (l == i).sum() < 12: pads[l == i] = False
    bloom = is_('e2a48c', 'd8a0a0', 'b87050', 'b47080') & (u < .24) & (v > .42) & (v < .56); l, n = nd.label(bloom, np.ones((3, 3)))
    if n: bloom = l == 1 + int(np.argmax(nd.sum(bloom, l, range(1, n + 1))))
    reeds = sides & ~frog & (green | is_('b57c34', 'd4a24c', 'b87050', '201830')); l, n = nd.label(reeds, np.ones((3, 3)))
    for i in range(1, n + 1):
        if (l == i).sum() < 9: reeds[l == i] = False
    out = np.zeros_like(a)
    def lay(m, dx=0, line=True):
        m2 = np.zeros_like(m); ys, xs = np.nonzero(m); xs2 = xs + dx; ok = (xs2 >= 0) & (xs2 < W)
        if line: # the water's own dark and light, just where it goes in
            mm = np.zeros_like(m); mm[ys[ok], xs2[ok]] = True
            for x in range(W):
                c = np.nonzero(mm[:, x])[0]
                if len(c):
                    y = c.max()
                    if y + 1 < H: out[y + 1, x] = hx('18203c')
                    if y + 2 < H and x % 5: out[y + 2, x] = hx('86a6c8')
        out[ys[ok], xs2[ok]] = a[ys[ok], xs[ok]]
    k = W / 81; lay(reeds & (u < .5), round(6 * k)); lay(reeds & (u > .5), -round(5 * k)); lay(pads); lay(bloom); lay(frog)
    ed = nd.binary_dilation(frog) & ~frog & ~nd.binary_dilation(pads) & (out[..., 3] == 0) & (Y < H * .5); out[ed] = hx('17261f') # an edge to his back, against the stones
    return out
def main():
    im = Image.open(G + 'n-bosses.png'); J = json.load(open(G + 'n-bosses.json')); S = np.array(im.convert('RGBA')); done = {}
    for x, y, w, h, *_ in J['map/pond-man']['q']:
        if (x, y) in done: continue
        done[x, y] = 1; f = S[y:y + h, x:x + w].copy()
        if (f[..., :3] == (0x3a, 0x52, 0x82)).all(-1).sum() < 300: print('already bare', x, y); continue
        S[y:y + h, x:x + w] = bare(f)
    o = Image.fromarray(S)
    pal = im.getpalette('RGBA') if im.mode == 'P' else None
    cs = np.unique(S.reshape(-1, 4), axis=0); cs = cs[cs[:, 3] > 0]; print(len(cs), 'colours')
    P = Image.new('P', im.size); lut = {tuple(c): i + 1 for i, c in enumerate(cs)}
    code = lambda A: (A[..., 0].astype(np.uint32) << 24) | (A[..., 1].astype(np.uint32) << 16) | (A[..., 2].astype(np.uint32) << 8) | A[..., 3]
    cc = code(cs[None])[0]; o_ = np.argsort(cc); k = code(S); i = np.searchsorted(cc[o_], k); i = np.clip(i, 0, len(cc) - 1); ix = np.where(S[..., 3] > 0, o_[i] + 1, 0).astype(np.uint8)
    P = Image.fromarray(ix, 'P'); P.putpalette([0, 0, 0] + cs[:, :3].flatten().tolist()); P.save(G + 'n-bosses.png', transparency=0, optimize=True)
    q = J['map/pond-man']['q']; b = Image.new('RGBA', (90 * 4 * 4, 90 * 4 * 2), (32, 90, 140, 255))
    for n, i in enumerate((0, 1, 5, 7, 8, 9, 10)): x, y, w, h = q[i][:4]; f = o.crop((x, y, x + w, y + h)); f = f.resize((w * 4, h * 4), 0); b.alpha_composite(f, ((n % 4) * 360, n // 4 * 360))
    b.convert('RGB').save('/tmp/f.png')
main()

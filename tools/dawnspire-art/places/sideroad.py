"""The side road, a rough still: the last stretch of a place seen from the side, at dusk. Shapes first, then light, one dot size. `python3 sideroad.py OUT.png`"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import stagekit as K, things as T
from stagekit import *
from forest_temple import relight, trim
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../lift'))
W, H = 292, 614; SUNX, SUNY = 84, 318; ROAD, STEP = 486, 470; GAP = (92, 176)
Y, X = np.mgrid[:H, :W]; B = np.tile(B4, (H // 4 + 1, W // 4 + 1))[:H, :W] - .5
SKY = [rgb(c) for c in '2c2c5a 3c3a70 554884 755694 98649a bc7496 dc8a8a f2a880 fcc888 fee4a4'.split()]
def sky():
    """Ten clean bands round the low sun; only the seam between two is dithered."""
    d = np.hypot((X - SUNX) * .55, (Y - SUNY) * 1.) ; f = np.interp(d, [0, 26, 58, 96, 136, 176, 214, 252, 290, 330], np.arange(9, -1, -1)); q = np.clip(np.floor(f + .5 + B * .3), 0, 9).astype(int); g = np.array(SKY)[q]
    g[np.hypot(X - SUNX, Y - SUNY) < 21] = rgb('fff4cc'); r = np.random.default_rng(4)
    for x, y, w, lit in ((214, 206, 92, 1), (48, 178, 70, 1), (262, 250, 76, 1), (150, 128, 74, 0), (18, 252, 60, 1), (238, 96, 60, 0)):      # long flat clouds, bright underneath where the sun gets at them
        m = np.zeros((H, W), bool)
        for i in range(7): u = i / 6 * 2 - 1; a = w * .17 * (1.15 - .7 * u * u) * r.uniform(.8, 1.15); m |= ((X - x - u * w / 2) / (a * 1.7)) ** 2 + ((Y - y) / (a * .52)) ** 2 < 1
        m &= Y <= y + 2; k = 'e88c8c' if lit else '6a5490'; g[m] = rgb('a0689a' if lit else '4c4480'); m &= nd.binary_erosion(m, np.ones((1, 7))) | (Y < y); lo = m & ~np.roll(m, -1, 0); g[m & (Y > y - 1)] = rgb(k); g[lo & (Y > y - 4)] = rgb('ffc890' if lit else '8a6098'); up = m & ~np.roll(m, 1, 0); g[up] = rgb('c07c9c' if lit else '5c4c8a')
    for i in range(26): a, b = int(r.integers(4, 288)), int(r.integers(4, 120)); g[b, a] = rgb('e8d8f0' if i % 3 else 'fff6e0')
    return g
def hills(g):
    """Three ranks of hills, each a flat shape with its lit crest, and the tower far off, unlit."""
    for x0, w, top in ((158, 11, 196),):
        t = (np.abs(X - x0) < np.interp(Y, [top, top + 14, top + 15, top + 34, top + 36, 360], [0, w * .55, w * .85, w * .5, w * .42, w * .8])) & (Y >= top) & (Y  < 370); g[t] = rgb('6a4a86'); g[t & ~np.roll(t, 1, 1)] = rgb('d88890'); g[t & np.roll(~t, 2, 1)] = rgb('b8708e')
        for yy in (top + 44, top + 66, top + 90): g[yy:yy + 4, x0 - 1:x0 + 1] = rgb('4a3868')
    for s, y0, a, c, e in ((3, 338, 17, '8a5c8e', 'e89c90'), (8, 362, 20, '64487c', 'a86a90'), (13, 392, 15, '463a68', '74548a')):
        n = nd.gaussian_filter1d(np.random.default_rng(s).uniform(-1, 1, W // 30 + 6).repeat(30)[:W], 13); top = y0 + n * a; m = Y > top[None]; g[m] = rgb(c); g[m & (Y < top[None] + 2)] = rgb(e)
        for x in range(6, W, 9) if s == 13 else ():                                                                                          # a wood on the nearest one: round heads in a row
            r = np.random.default_rng(x); q = ((X - x) / (6 + r.uniform(0, 3))) ** 2 + ((Y - top[min(x, W - 1)] - 1) / (8 + r.uniform(0, 5))) ** 2 < 1; g[q] = rgb(c); g[q & ~np.roll(q, 1, 0) & (Y < top[min(x, W - 1)] - 3)] = rgb('74548a')
    f = np.clip((Y - 420) / 120., 0, 1); q = np.clip(np.floor(f * 4 + .5 + B * .35), 0, 4) / 4; low = Y > 400; g[low] = (g + (rgb('a8749c') - g) * q[..., None] * .8)[low]; return g      # evening mist in the valley under the road
def pier(c, x, y, w, seed, arch=None):
    """A stretch of the old raised road: a lip of paving, courses of stone, an arch below."""
    c.begin(.4); T.backing(c, x, y + 4, w, H - y, 'stone2', 1.); T.stones(c, x + 3, y + 10, w - 6, 156, seed, 'stone2', course=13, base=2.7, close=False, lay=1.7)
    if arch:
        cx, top, rw = arch; m = (np.abs(X - cx) < rw) & (Y > top) & ((Y > top + rw) | (np.hypot(X - cx, Y - top - rw) < rw)); ring = ((np.hypot(X - cx, Y - top - rw) < rw + 10) & (Y <= top + rw)) | ((np.abs(X - cx) < rw + 10) & (Y > top + rw)); ring &= ~m & (X >= x + 3) & (X < x + w - 3) & c.own
        an = np.where(Y <= top + rw, np.arctan2(X - cx, top + rw - Y) * (rw + 5) / 11, np.sign(X - cx) * (rw + 5) * np.pi / 22 + np.sign(X - cx) * (Y - top - rw) / 11); fr = an - np.floor(an); v = np.where(fr < .12, 1., np.where(fr < .25, 4., 3.2)); c.lay(ring, 0, 0, 'stone2', v); c.v[m & c.own] = -9; c.own &= ~m
        e = nd.binary_dilation(m, iterations=1) & ~m & c.own; c.v[e] = 1.
    c.end(0); c.begin(.3); r = np.random.default_rng(seed); q = x - 3
    while q < x + w + 2: bw = int(r.integers(17, 27)); bw = min(bw, x + w + 3 - q); c.block(q, y, bw - 1, 9, 'stone2', 3.6 + r.choice([-.3, 0, .3]), r); q += bw
    c.end(0)
def scene():
    K.sun(-.72, -.5, .5); g = hills(sky()); c = Canvas(W, H); r = np.random.default_rng(6)
    pier(c, -12, ROAD, GAP[0] + 12, 3, (24, ROAD + 42, 34)); pier(c, GAP[1], STEP, W - GAP[1] + 14, 5, (250, STEP + 46, 38))
    T.fallen(c, GAP[0] + 4, H - 6, 17, 8, 'stone2', n=2, moss=.1); T.fern(c, 160, H + 2, 26, 5); T.fern(c, 110, H + 4, 22, 9)
    for x, y, L, s in ((82, ROAD + 8, 58, 3), (GAP[1] + 5, STEP + 8, 76, 5), (214, STEP + 9, 30, 8)): T.vines(c, x, y, L, s, n=2 if x != 214 else 1)
    for x, y, L, s in ((8, ROAD + 2, 14, 1), (34, ROAD + 2, 9, 2), (GAP[1] + 6, STEP + 2, 10, 4), (284, STEP + 2, 15, 6), (262, STEP + 2, 10, 7)): T.tuft(c, x, y, L, s)
    T.tree(c, 282, STEP + 4, 30, 5, -20, z=.35, top=208, roots=4, branches=((168, -62, -22, 9), (214, -40, -34, 8)), reach=1.1); T.crown(c, 272, 206, 74, 46, 6, .3, 'leaf', 7., n=8); T.crown(c, 214, 268, 26, 16, 9, .3, 'leaf', 6., n=4)
    T.lantern(c, 196, 344, .72, rope=60); T.bush(c, 14, ROAD + 4, 40, 25, 7, pairs=((6, 12, 4, 7, 'amber', 0),))
    lamp = np.hypot((X - 196) / 1.1, Y - 344); warm = np.clip(1.15 - lamp / 105., 0, 1); light = -.7 + np.clip(1.5 - lamp / 80., 0, 1.5); her = np.hypot(X - 156, Y - 392); warm = np.maximum(warm, np.clip(.9 - her / 60., 0, 1)); mist = np.clip((Y - 520) / 130., 0, .62)
    o = c.finish(light=light, warm=warm, mist=mist, mistcol=(168, 116, 156), tint=(.96, .84, 1.), add=(10, 2, 22), rimby=1.2, soft=.35, levels=4, warmcol=(255, 176, 92)); m = o[..., 3] > 0; g = g.copy(); g[m] = o[m][:, :3]; return g.astype(np.uint8)
def people(g):
    import charsys as C; from lift import redot
    witch = trim(C.final('side', 'cook')[0])[:, ::-1]; jump = trim(redot('113', (581, 227, 927, 730), size=7.1, k=46, solo=True))[:, ::-1]; put = lambda o, x, y: g[y:y + o.shape[0], x:x + o.shape[1]].__setitem__(o[..., 3] > 0, o[..., :3][o[..., 3] > 0])
    wy = STEP + 2 - witch.shape[0]; s = ((X - 226) / 26.) ** 2 + ((Y - STEP - 3) / 3.4) ** 2 < 1; g[s] = (g[s] * .62).astype(np.uint8); put(relight(witch, (-1, -1), (255, 206, 150), (.97, .9, .97), (4, 0, 8), k=.5), 194, wy); put(relight(jump, (-1, -1), (255, 214, 150), (.98, .92, .97), (4, 0, 6), k=.4), 104, 350); return g
if __name__ == '__main__':
    g = people(scene()); up = 3; Image.fromarray(g).resize((W * up, H * up), 0).save(sys.argv[1])

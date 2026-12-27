"""What stands on the map and grows out of it, at 24 dots to a square: n-props.png/json, and the small drawings the ground's painter lays down itself (assets/js/game/land-art.js).
Each comes off one of the owner's room pictures where he drew one (the number's beside it), put right by hand, or is drawn here in the same manner where he didn't."""
from hand import *
from lift import Pack
A = {}   # for the ground
F = {}   # where he drew it: name -> numbers of his pictures
def art(name, d, ax=None, ay=None, src=()): d = d.copy().crop() if isinstance(d, D) else dd(crop(np.asarray(d))); A[name] = packed(d.k, ax, ay); A[name][5] = A[name][5]; PIC[name] = d; F['ground/' + name] = src
PIC = {}
# ---------- small things that grow
G4 = dict(d='mead:2', a='mead:4', b='mead:6', c='turf:9', e='turf:11')
TUFTS = ["..c...... .cb..c.c. .cb.cb.cb c.bcb.cb. bcbbcbbca .bbabbab. ..dabad..", "....c.... c..cb..c. bc.cb.cb. .bccbcb.. .abbbba.. ..dada...", ".c....c. .bc.cb.. cbbcb.c. .babbcb. .dababd. ..dad..."]
for land, key in dict(wick=G4, forest=dict(d='mead:1', a='mead:3', b='mead:4', c='mead:7', e='turf:8'), field=dict(d='leaf:6', a='leaf:8', b='gold:6', c='gold:8', e='gold:10')).items():
    for n, t in enumerate(TUFTS): art(f'tuft-{land}-{n}', D(11, 9).map(0, 0, t, **key), src=(45, 48, 49))
FLOWER = ".w...... wyw..w.. .w..wyw. ..w..w.. .wyw..g. .gw.wg.. ..g.g..."
for n, w, y in (('white', 'stone:12', 'gold:9'), ('red', 'red:6', 'gold:9'), ('gold', 'gold:8', 'clay:7'), ('blue', 'blue:7', 'frost:1')): art(f'flower-{n}', D(9, 8).map(0, 0, FLOWER, w=w, y=y, g='mead:4'), src=(45, 48, 49, 50))
art('mushroom', D(12, 9).map(0, 0, "...rrr..... ..rrwrr.... .rwrrrwr... .drrrrrd.r. ..dssd..rwr ...ss..drrd ...sp...s.. ..gspg.gsg.", r='red:5', w='rose:9', d='red:2', s='stone:11', p='stone:8', g='mead:4'), src=(46,))
art('twig', D(14, 7).map(0, 0, "........l..l. .l....lk.lk.. ..lk.lkkllk... ...llkklkk.... ..lkkk..k..... .kk....", l='wood:7', k='wood:4'), src=(46,))
art('pebbles', D(13, 6).map(0, 0, "..aab........ .aabbc..ab... .bbccd.abcd.. ..dd...dd.... .......... ", a='putty:9', b='putty:6', c='putty:4', d='wood:4'), src=(44, 48))
art('pebbles-blue', D(13, 6).map(0, 0, "..aab........ .aabbc..ab... .bbccd.abcd.. ..dd...dd....", a='slate:9', b='slate:6', c='slate:4', d='slate:2'), src=(41,))
art('sprig-green', D(10, 9).map(0, 0, "....c.... .c..b..c. ..b.b.cb. c.bbbcb.. .bbabb..c ..babbcb. ...aabb.. ..ddadd..", a='moss:3', b='mead:4', c='turf:9', d='clay:7'), src=(44,))
art('sprig-dry', D(12, 8).map(0, 0, ".c..c...c.. ..c.b.c..c. c..bb.b.c.. .b.babb..c. ..bbabb.b.. ...babab... ..ddadadd..", a='wood:4', b='sand:2', c='gold:7', d='clay:8'), src=(44,))
art('bone', D(15, 6).map(0, 0, ".ww.......... wwws......ww. .swwwwwwwwwws ..sssswwwwws. .......s.sww. ..........ss.", w='stone:11', s='stone:7'), src=(44,))
for n, a, b, c in (('pink', 'rose:8', 'rose:6', 'red:4'), ('white', 'stone:12', 'stone:10', 'stone:6')): art(f'shell-{n}', D(9, 7).map(0, 0, "..aaaa.. .ababab. abababab abbabbab .cbabbc. ..cbbc..", a=a, b=b, c=c), src=(45,))
art('starfish', D(11, 10).map(0, 0, "....o..... ....oo.... ooooyooooo .oyooooyo. ..ooyyoo.. ..oooooo.. .ooo..ooo. .od....do.", o='clay:8', y='gold:8', d='clay:5'), src=(45,))
art('lily', D(12, 7).map(0, 0, "..aaaa.... .aaaabbb.. aaab..bbb. abbbbbbbbc .cbbbbbbc. ..cccccc..", a='turf:10', b='mead:7', c='mead:3'), src=(48,))
art('lily-flower', D(12, 9).map(0, 0, "....pp.... ...pwwp... ..pwywwpa. .abpwwpbb. aabbppbbb. abbbbbbbbc .cbbbbbbc. ..cccccc..", p='rose:7', w='stone:12', y='gold:9', a='turf:10', b='mead:7', c='mead:3'), src=(48,))
# ---------- trees: his own (45, 49, 50), cut round their outlines, and the same trees in other leaves
def tree_of(n, cx, x0, top, prof, foot, base):
    """prof: [(row, half width), ...] down the crown; foot: half width of the roots; base: the last row."""
    r = [p[0] for p in prof]; hw = [p[1] for p in prof]; W = int(max(max(hw), foot) + 2); a = pic(n)[top:base + 1, int(cx - W):int(cx + W) + 1]; k = calmer(near(a, ('mead', 'turf', 'leaf', 'moss', 'wood', 'clay'), False)); H, w = k.shape; m = np.zeros((H, w), bool); c = (w - 1) / 2; crown_ = m.copy()
    for y in range(H):
        for x in range(w):
            if y + top <= r[-1] and abs(x - c) <= np.interp(y + top, r, hw): m[y, x] = crown_[y, x] = 1
            elif y + top > r[-1] - 1 and abs(x - c) <= foot + (y + top - base) * .1 and WHERE[k[y, x]][0] in ('wood', 'clay', 'moss', 'leaf') and LX[k[y, x]][0] < 62 and (WHERE[k[y, x]][0] in ('wood', 'clay')): m[y, x] = 1
    k = np.where(m, k, -1); e = crown_ & ~(np.pad(crown_, 1)[:-2, 1:-1] & np.pad(crown_, 1)[2:, 1:-1] & np.pad(crown_, 1)[1:-1, :-2] & np.pad(crown_, 1)[1:-1, 2:]); k[e] = q('moss:0'); return dd(k), crown_ & ~e
SM = [(0, 2.5), (2, 6), (4, 9), (7, 11), (11, 12.4), (16, 13.6), (20, 13.6), (24, 12), (27, 9.5), (29, 6)]
def sm(top): return [(top + a, b) for a, b in SM]
HIS = [tree_of(45, 156, 0, 144, sm(144), 5, 176), tree_of(45, 145, 0, 492, sm(492), 5, 524), tree_of(49, 180, 0, 228, sm(228), 6, 260), tree_of(49, 144, 0, 420, sm(420), 5, 453)]
BG = [(0, 2.5), (2, 6), (6, 10.5), (11, 14), (17, 15.6), (23, 16), (28, 14), (32, 11), (35, 7)]
def bg(top): return [(top + a, b) for a, b in BG]
TALL = [tree_of(50, 95, 0, 41, bg(41), 8, 84), tree_of(50, 157, 0, 41, bg(41), 8, 84), tree_of(50, 277, 0, 432, bg(432), 9, 476)]
def leafed(t, kind, wide=None):
    """The same tree in other leaves, by how light each clump is."""
    d, m = t; k = d.k.copy(); L = LX[np.maximum(k, 0)][..., 0]; T = np.array(KINDS[kind][1]); v = np.sort(L[m]); rank = np.searchsorted(v, L) / len(v); f = np.interp(rank, [0, .12, .5, .85, 1], [0, .12, .48, .8, 1]) * (len(T) - .01); H, W = k.shape; X = np.mgrid[0:H, 0:W][1]
    f = f - np.clip((X - W * .62) / W, 0, 1) * 2.2 # its right side's away from the light
    k[m] = T[np.clip(f, 0, len(T) - 1).astype(int)][m]; e = (d.k == q('moss:0')) & ~m; k[e] = KINDS[kind][0]; o = dd(calmer(np.maximum(k, 0), k >= 0, 1) * (k >= 0) - (k < 0)); return o
from leaves import KINDS
def bush_of(n, x0, y0, x1, y1, pw=2.4):
    k = cut(n, x0, y0, x1, y1, lambda u, v: abs(u) ** pw + abs(v) ** pw < 1.02, only=('mead', 'turf', 'leaf', 'moss')).k; m = k >= 0; d = dd(k).rim('moss:0'); return d, m & (d.k != q('moss:0'))
BUSH = [bush_of(50, 139, 165, 160, 184), bush_of(50, 122, 165, 140, 182), bush_of(50, 139, 412, 157, 430)]
T48 = (45, 46, 48, 49, 50)
for k in ('green', 'light', 'deep', 'olive', 'autumn', 'pink'):
    for n in range(3): art(f'small-{k}-{n}', leafed(HIS[n], k), src=T48)
    for n in range(2): art(f'tall-{k}-{n}', leafed(TALL[n], k), src=(50,))
    for n in range(3): art(f'bush-{k}-{n}', leafed(BUSH[n], k), src=(50,))
for n in range(3): art(f'fir-{n}', fir(22 + n * 2, 38 + n * 5, 'deep', n + 1, 4 + n // 2), src=(46, 50))
for n in range(2): art(f'bush-dry-{n}', leafed(BUSH[n], 'dry'), src=(44, 50))
# ---------- boulders, on the build of his (44): a chipped flat top that takes the sun, a front broken into faces that turn away from it, and a dark foot in scallops.
ROCK = dict(red=['wood:1', 'red:2', 'clay:2', 'clay:3', 'clay:4', 'clay:5', 'clay:6', 'clay:7', 'clay:8', 'clay:9', 'clay:10'], blue=['ink:0', 'slate:1', 'slate:2', 'slate:3', 'slate:4', 'slate:4', 'slate:5', 'slate:6', 'slate:7', 'slate:8', 'slate:9'], brown=['ink:1', 'ink:2', 'putty:0', 'putty:1', 'putty:2', 'putty:3', 'putty:4', 'putty:5', 'putty:7', 'putty:8', 'putty:10'])
def _h(t):
    v = 7
    for a in t: v = (v * 1000003 ^ int(a) * 7919) & 0xffffffff
    return (v ^ v >> 13) * 31 >> 3
def crag_(kind, w, h, seed, top=.31):
    g = np.random.default_rng(seed); T = [q(t) for t in ROCK[kind]]; J = lambda a: (g.random() - .5) * a
    from PIL import ImageDraw
    def fill(pts): im = Image.new('1', (w, h)); ImageDraw.Draw(im).polygon([(x * (w - 1), y * (h - 1)) for x, y in pts], fill=1); return np.array(im)
    a_, b_ = J(.14), J(.12)
    m = fill([(.2 + a_, .09), (.4 + a_, 0), (.7 + b_, .02 + abs(b_) * .5), (.86 + b_ * .5, .17), (.95, .3 + J(.08)), (1, .62 + J(.1)), (.97, .88), (.86, .97), (.6, 1), (.36, 1), (.12, .97), (.02, .87), (0, .56 + J(.12)), (.06, .3 + J(.08))])
    # where the top breaks over into the front: a few straight lines, never level
    bx = np.array([0, .16 + J(.06), .38 + J(.08), .6 + J(.08), .82 + J(.06), 1]); by = top + np.array([-.1, .02, .16, .0, .09, -.12]) + (g.random(6) - .5) * .13
    # and where one face of the front meets the next, leaning a little
    cut_ = sorted([.24 + J(.08), .52 + J(.1), .76 + J(.08)]); lean = [J(.12) - .05, J(.14), J(.12) + .05]; base = [7, 5.4, 4, 2.7]; chip = [(g.random() * .7 + .12, g.random() * .28 + .5, g.random() * .12 + .08) for _ in range(3)]
    k = np.full((h, w), -1)
    for y in range(h):
        for x in range(w):
            if not m[y, x]: continue
            u, v = x / (w - 1), y / (h - 1); b = np.interp(u, bx, by); f = sum(u > c + l * (v - .5) for c, l in zip(cut_, lean)); d = v - b
            if d < 0: # the top: palest at the near left, with a chip or two out of it
                t = 9.7 - u * 1.7 - max(0, .16 - v) * 5 - (1.5 if (x * 3 + y * 7 + seed) % 23 == 0 else 0) - (1 if _h((x // 4, y // 3, seed)) % 7 == 0 else 0)
            elif d < .045: t = base[f] + 2.6 # the broken edge catches it
            else:
                t = base[f] - (v - .5) * 2.4 + (.9 if _h((x // 3, y // 4, f, seed)) % 5 == 0 else 0) - (.9 if _h((x // 4, y // 3, f, seed + 5)) % 5 == 0 else 0)
                for c, l in zip(cut_, lean):
                    e = (u - c - l * (v - .5)) * (w - 1)
                    if 0 <= e < 1: t = base[f] + 1.4
                    elif -1 <= e < 0: t -= 1.7
                for a, c, r in chip:
                    if abs(u - a) < r and 0 <= (v - c) * h - abs(u - a) * 5 < 1: t -= 2
            foot = .8 + .045 * abs(np.sin(u * 11 + seed)) # the scallops
            if v > foot: t = min(t, 2.6 - f * .35) + (1.4 if (v - foot) * h < 1.2 else 0)
            a = int(np.floor(t)); k[y, x] = T[int(np.clip(a + (t - a > DITH[y & 3, x & 3]), 1, 10))]
    if (k[0] >= 0).sum() < 5: k = k[1:]
    return dd(k).line(T[0])

def less(d, w, h):
    """The same drawing smaller, put down again on the dots."""
    k = d.k; H, W = k.shape; return dd(np.array([[k[min(H - 1, int((j + .5) * H / h)), min(W - 1, int((i + .5) * W / w))] for i in range(w)] for j in range(h)]))
boulders = list(range(8))
def stone_of(i, kind): return crag_(kind, 25 + i % 3, 28 + i % 4, i + 21)
for kind in ('red', 'blue', 'brown'):
    S44 = (44,) if kind == 'red' else (44, 45, 49)
    for n, (w, h) in enumerate(((26, 30), (27, 33), (26, 27), (28, 32), (25, 29))): art(f'boulder-{kind}-{n}', crag_(kind, w, h, n + 3), src=S44)
    for n, (w, h) in enumerate(((22, 19), (20, 18), (23, 20))): art(f'rock-{kind}-{n}', crag_(kind, w, h, n + 8), src=S44)
    for n, L3 in enumerate((((24, 28, 9, 2), (25, 28, 1, 19), (22, 24, 21, 24)), ((25, 30, 12, 0), (23, 24, 0, 23), (25, 27, 18, 22)))): # one stood behind another's shoulders
        d = D(48, 52); [d.on(crag_(kind, w, h, n * 5 + m + 11), x, y) for m, (w, h, x, y) in enumerate(L3)]; art(f'crag-{kind}-{n}', d, src=S44)
# cacti (44): his round ones cut out, the tall ones drawn on his pattern
def ribs(d, x, y0, y1, w, T):
    """A ribbed column with a round top."""
    for j in range(y0, y1):
        t = j - y0; half = w / 2 * min(1, np.sqrt((t + .8) / (w * .42)) if t < w * .42 else 1)
        for i in range(int(np.floor(x - half)), int(np.ceil(x + half))):
            u = (i + .5 - x) / half
            if abs(u) > 1: continue
            v = 3.1 - u * 1.9 - (1.4 if int(i - x + 40) % 3 == 0 else 0) + (.7 if t < 2 else 0); d.k[j, i] = q(T[int(np.clip(round(v), 0, 5))])
CT = ['mead:0', 'mead:2', 'mead:3', 'mead:5', 'leaf:10', 'leaf:11']
def saguaro(h, arms, seed=0):
    d = D(30, h + 3); ribs(d, 15, 1, h, 9, CT)
    for side, a, b in arms:
        x = 15 + side * 9; ribs(d, x, a, b, 5.4, CT); d.r(min(15, x) if side > 0 else x - 1, b - 2, 9, 4, CT[1]); d.r(min(15, x) + (3 if side > 0 else 0), b - 2, 6, 1, CT[3])
    return d.line('moss:0')
art('cactus-tall-0', saguaro(44, [(-1, 12, 26), (1, 17, 30)]), src=(44,)); art('cactus-tall-1', saguaro(38, [(1, 9, 22)]), src=(44,)); art('cactus-tall-2', saguaro(41, [(-1, 16, 27)]), src=(44,))
def cactus(x0, y0, x1, y1, pw): return cut(44, x0, y0, x1, y1, lambda u, v: abs(u) ** pw + abs(v) ** pw < 1.05, only=('mead', 'turf', 'leaf', 'moss')).rim('moss:0')
BLOOM = '.rr. rwrr rrdr .dd.'
art('cactus-low-0', cactus(240, 254, 262, 277, 2.5).map(9, 1, BLOOM, r='red:6', w='rose:8', d='red:4'), src=(44,)); art('cactus-low-1', cactus(132, 119, 145, 132, 2.2), src=(44,)); art('cactus-low-2', cactus(381, 263, 395, 279, 2.4).map(5, 0, BLOOM, r='red:6', w='rose:8', d='red:4'), src=(44,))
# palms, his from the shore (45) and the oasis (44): long bent leaves, pale along the top, and a ringed trunk
def palm_of(x0, y0, x1, y1, low, trunk_, lean=0):
    """Green as far down as `low`, and the trunk by its corners."""
    from PIL import ImageDraw
    a = pic(44)[y0:y1, x0:x1]; k = calmer(near(a, ('mead', 'turf', 'leaf', 'moss', 'wood', 'clay')), rounds=1); h, w = k.shape; im = Image.new('1', (w, h)); ImageDraw.Draw(im).polygon([(x - x0, y - y0) for x, y in trunk_], fill=1); tr = np.array(im); gr = np.isin(k, [i for i in range(NC) if WHERE[i][0] in ('mead', 'turf', 'leaf', 'moss')]); dark = LX[k][..., 0] < 30
    m = gr | dark; m[low - y0:] = 0; lab_, n = nd.label(m, np.ones((3, 3))); z = np.bincount(lab_.ravel()); z[0] = 0; m = lab_ == z.argmax(); m = nd.binary_closing(np.pad(m, 1))[1:-1, 1:-1] | m; tr &= LX[k][..., 0] < 56; tr = nd.binary_opening(tr, np.ones((2, 2))); brown = np.isin(k, [i for i in range(NC) if WHERE[i][0] in ('wood', 'clay')]); g2 = near(a, ('mead', 'turf', 'leaf', 'moss')); k = np.where(m & ~tr, g2, k); k = np.where(m | tr, k, -1); return dd(k).line('moss:0').crop()
PALMS = [palm_of(0, 378, 37, 442, 411, [(15, 404), (21, 403), (20, 422), (22, 439), (13, 439), (16, 424)]), palm_of(35, 384, 75, 443, 412, [(55, 406), (60, 407), (65, 420), (69, 442), (60, 442), (60, 424)])]
art('palm-0', PALMS[0], src=(44,)); art('palm-1', PALMS[1], src=(44,)); art('palm-2', PALMS[0].copy().flip(), src=(44,))
# ---------- what hangs on walls (47): he drew all of these
RED, YEL, BLU = 'red', 'gold', 'blue'
ban = cut(47, 188, 1, 244, 56, [(201, 9), (231, 9), (230, 53), (226, 47), (216, 54), (206, 47), (202, 53)], only=('red', 'gold', 'clay', 'wood'))
def pole(w):
    d = D(w, 7); d.r(1, 3, w - 2, 3, 'gold:6').r(1, 3, w - 2, 1, 'gold:9').r(1, 5, w - 2, 1, 'gold:3').ball(2, 4, 2, 2.4, GOLD).ball(w - 2, 4, 2, 2.4, GOLD).ball(w // 2, 3, 3, 3, GOLD); return d.line('wood:0')
def hung(cloth, w, h, tones, mark):
    """A banner w across: hem, field, a sign, and tails at the foot."""
    dk, md, lt, g0, g1 = tones; d = D(w + 8, h + 8); x = 4
    for j in range(h):
        for i in range(w):
            u = abs(i - (w - 1) / 2); tail = h - 1 - (4 - abs((u / (w / 2)) * 8 - 4)) * 1.2 if u > w * .12 else h - 1 
            e = (w - 1) / 2 - u
            cutoff = h - 7 + (u / (w / 2)) * 7 if u > w * .27 else h - 1 - u * 1.3
            if j > cutoff: continue
            c = dk if e < 1 else g0 if e < 2 else (dk if i > w * .7 else lt if i < w * .32 and (j + i) % 7 != 0 else md)
            if j < 3: c = dk
            if j > cutoff - 1.2: c = dk
            elif j > cutoff - 2.3: c = g1
            d.k[j + 5, i + x] = q(c)
    rows = mark.split(); mw = max(map(len, rows)); d.map(x + (w - mw) // 2, 5 + (h - len(rows)) // 2 - 2, mark, g=g1, h='gold:9', s=g0); p_ = pole(w + 6); d.on(p_, 0, 0); return d.crop()
LILY = "....g.... ...hgg... ...hgs... .g..g..g. hgg.g.hgs .ggggggs. ..gghgs.. ...hgs... .hgggggs. ....g.... ...hgs... ....g...."
SUN = "....g.... .g..g..g. ..g...g.. ...ghg... gg.ggs.gg ...gss... ..g...g.. .g..g..g. ....g...."
TOWER = "...h.... ..hgs... .hgggs.. ...gs... ...gs... ...gs... ..hggs.. .hggggs. hggggggs"
art('banner-red', hung(None, 20, 40, ('red:2', 'red:3', 'red:4', 'gold:4', 'gold:7'), LILY), src=(47, 48)); art('banner-plum', hung(None, 20, 40, ('plum:1', 'plum:2', 'plum:3', 'sand:2', 'sand:5'), SUN), src=(47,)); art('banner-blue', hung(None, 20, 40, ('blue:1', 'blue:2', 'blue:3', 'blue:5', 'frost:0'), TOWER), src=(39,))
art('sconce', D(12, 13).map(0, 0, "kkkkkkkkkk khhyyyyyok .kooyyook. ..kyyyok.. ...kyok... ....kk.... ...kiik... ..kihjk... ..kijk.... ...kk.....", k='wood:0', y='gold:6', h='gold:9', o='gold:4', i='slate:4', j='slate:2'), ay=1, src=(47,))
# windows: a pointed arch of pale stone, two lights of small panes, a sill
def window(panes, sill=True):
    d = D(28, 48); 
    def arch(cx, top, half, foot, c):
        for y in range(top, foot):
            h_ = half if y > top + half * 1.15 else half * np.sqrt(max(0, 1 - ((top + half * 1.15 - y) / (half * 1.15)) ** 2)); 
            for x in range(int(round(cx - h_)), int(round(cx + h_))): d.k[y, x] = q(c(x, y) if callable(c) else c)
    arch(14, 0, 12, 43, 'tile:3'); arch(14, 1, 11, 43, lambda x, y: ('putty:10' if (y // 6) % 2 else 'putty:9') if x < 14 else ('putty:7' if (y // 6) % 2 else 'putty:6')); arch(14, 4, 8, 42, 'tile:1')
    a, b, c_, e = panes
    for side in (0, 1):
        for y in range(8, 41):
            x0 = 7 + side * 8
            for x in range(x0, x0 + 5):
                dx = abs(x + .5 - 14); top = 4 + 9.2 * (1 - np.sqrt(max(0, 1 - (dx / 8) ** 2))) + 1.4
                if y < top: continue
                v = (y - 8) / 33 + (x - x0) * .05; d.k[y, x] = q('tile:1') if y % 8 == 0 else q(e if (x * 3 + y * 5) % 11 == 0 else a if v < .34 else b if v < .7 else c_)
    if sill: d.r(1, 42, 26, 1, 'putty:4').r(0, 43, 28, 3, 'putty:9').r(0, 43, 28, 1, 'putty:12').r(0, 46, 28, 2, 'putty:4')
    return d
art('window-day', window(('frost:1', 'blue:8', 'blue:6', 'stone:12')), src=(47,)); art('window-night', window(('blue:6', 'blue:4', 'blue:3', 'frost:0')), src=(47, 37))
art('sundisc', D(24, 24).ball(12, 12, 10, 10, ['clay:4', 'gold:5', 'gold:7', 'gold:8', 'gold:10']).ball(12, 12, 5.5, 5.5, ['red:2', 'red:4', 'red:5', 'clay:9']).line('wood:0'), src=(44,))
def shield(a, b, m):
    d = D(20, 26)
    for y in range(24):
        half = 9 if y < 11 else 9 * np.sqrt(max(0, 1 - ((y - 11) / 13) ** 2))
        for x in range(int(10 - half), int(10 + half)): u = min(x - (10 - half), 10 + half - x); d.k[y, x] = q('gold:4' if u < 1.6 or y < 2 else (a if x < 10 else b))
    return d.map(6, 6, m, w='sand:9', s='sand:5').line('wood:0')
WHEAT = "...ww... .w.ww.w. ..wwws.. .w.ws.w. ..wwss.. ...ws... ...ws..."
art('shield-red', shield('red:4', 'red:3', WHEAT), src=(48,)); art('shield-blue', shield('blue:4', 'blue:3', WHEAT), src=(48,))
pn = D(28, 34).r(0, 0, 28, 34, 'slate:4').r(1, 1, 26, 1, 'slate:7').r(1, 1, 1, 32, 'slate:6').r(26, 1, 1, 32, 'slate:2').r(1, 32, 26, 1, 'slate:2').r(4, 4, 20, 16, 'ink:1')
for i in range(3): pn.r(6, 7 + i * 4, (14, 9, 12)[i], 2, 'blue:6').r(6, 7 + i * 4, (14, 9, 12)[i], 1, 'frost:0')
pn.ball(8, 26, 3, 3, ['slate:2', 'slate:6', 'slate:9']).ball(17, 26, 2.4, 2.4, ['red:2', 'red:5', 'eye:0']); art('panel', pn.line('ink:0'), src=(38, 80, 81))
def coral(a, seed):
    g = np.random.default_rng(seed); d = D(30, 30); T = [q(f'{a}:{n}') for n in (3, 5, 6, 8)]
    def limb(x, y, ang, n, w):
        while n > 0:
            for i in range(-int(w), int(w) + 1):
                if 0 <= int(x) + i < 30 and 0 <= int(y) < 30: d.k[int(y), int(x) + i] = T[int(np.clip(2 - i * .8 + (n < 3), 0, 3))]
            y -= 1; x += ang; n -= 1; w = max(.9, w - .06)
            if n in (5, 10): limb(x, y, ang + .8, n - 1, w - .3); limb(x, y, ang - .8, n - 2, w - .3)
    limb(15, 28, 0, 15, 2.4); limb(10, 28, -.5, 9, 1.8); limb(20, 28, .5, 9, 1.8); return d.line('rose:0' if a != 'plum' else 'plum:0')
art('coral-pink', coral('rose', 1), src=(45,)); art('coral-plum', coral('plum', 2), src=(45,))
sp = D(26, 40)
for y in range(34):
    half = y / 33 * 11.5 + .8
    for x in range(int(13 - half), int(np.ceil(13 + half))): u = (x + .5 - 13) / half; v = 3.4 - u * 2 - (1.6 if (y + int(abs(u) * 3)) % 6 == 5 else 0); sp.k[y + 2, x] = q(['blue:1', 'blue:2', 'blue:3', 'blue:4', 'blue:5', 'blue:6'][int(np.clip(round(v), 0, 5))])
art('spire-top', sp.ball(13, 2, 2.2, 2.2, GOLD).line('ink:0'), src=(48, 50))
if __name__ == '__main__':
    print(sheet({n: d.rgba() for n, d in PIC.items()}, '/tmp/map_p.png', up=4, cols=1700)); print(ship(A), len(A))

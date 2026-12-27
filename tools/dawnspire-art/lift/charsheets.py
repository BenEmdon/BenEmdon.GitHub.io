"""The lineups: the same twelve people in every size, on one ground, under one light. `python3 charsheets.py OUT_DIR`"""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import charsys as C, charbust
from lift import *
from PIL import ImageDraw, ImageFont
BG = (91, 112, 118); SHADE = (72, 90, 97); FLOOR = (100, 122, 126)
NAME = {'her': 'heroine', 'him': 'boy', 'becalyn': 'Becalyn', 'smith': 'smith', 'bard': 'bard', 'cook': 'red witch', 'lamp': 'enchantress', 'baker': 'baker', 'wizard': 'wizard', 'maid': 'maid'}
BUST = {'her': 'hero-her', 'him': 'hero-him', 'smith': 'smith', 'bard': 'osk', 'lamp': 'lampsister', 'knight': 'old-knight'}
NAME |= {'knight': 'old knight', 'queen': 'queen', 'pip': 'Pip'}
MADE = {(k, w): f'lifted, {C.SRC[k, w][0]}' for k in ('side', 'fight') for w in C.WHO}
MADE |= {('side', 'cook'): 'lifted, 108', ('side', 'knight'): 'lifted, 93', ('fight', 'smith'): '12, arm built', ('fight', 'bard'): '12, stance built', ('fight', 'cook'): '17, book drawn', ('fight', 'becalyn'): '111, arm lifted, star drawn', ('fight', 'her'): '113 leaping + 110 legs'}
def place(c, o, x, y, up_from_bottom=0):
    """Feet on y, with the shadow lying away from the light."""
    m = o[..., 3] > 0; h, w = m.shape; Y, X = np.mgrid[:c.shape[0], :c.shape[1]]
    v = (y - 1 - Y); src = v / .13; sx = X - x - (y - 1 - Y) * 1.7; iy = (h - 1 - src).astype(int); ix = np.floor(sx).astype(int); ok = (v >= 0) & (iy >= int(h * .35)) & (iy < h) & (ix >= 0) & (ix < w); s = np.zeros(ok.shape, bool); s[ok] = m[iy[ok], ix[ok]]
    l_, k_ = nd.label(s, np.ones((3, 3))); n = nd.sum(s, l_, range(1, k_ + 1)) if k_ else []; s = np.isin(l_, [j + 1 for j in range(k_) if n[j] > .3 * max(n)])
    low = np.where(m[-3:].any(0))[0]; cx, r = x + (low.min() + low.max()) / 2 + 2, max(5, (low.max() - low.min()) / 2 + 3); s |= ((X - cx) / r) ** 2 + ((Y - y + .5) / 2.6) ** 2 < 1; c[s] = SHADE
    a = c[y - h:y, x:x + w]; a[m] = o[m][:, :3]
def rows(sets, gap=9, pad=10, wide=None):
    """sets: list of rows, each a list of figures."""
    W = wide or max(sum(o.shape[1] + gap for o in r) - gap for r in sets) + pad * 2 + 6; H = sum(max(o.shape[0] for o in r) + 14 for r in sets) + 6; c = np.zeros((H, W, 3), np.uint8) + np.array(BG, np.uint8); y = 4; at = []
    for r in sets:
        y += max(o.shape[0] for o in r) + 4; tot = sum(o.shape[1] for o in r); g = (W - 2 * pad - tot) / max(1, len(r) - 1) if wide or True else gap; x = pad; 
        c[y - 2:y + 5] = np.where((np.arange(W)[None, :, None] + np.arange(7)[:, None, None]) % 1 == 0, FLOOR, FLOOR)
        for o in r: at.append((o, int(round(x)), y)); x += o.shape[1] + g
        y += 10
    for o, x, yy in at: place(c, o, x, yy)
    return c, at
def save(c, path, up): Image.fromarray(np.repeat(np.repeat(c, up, 0), up, 1)).save(path); print(path, c.shape[1] * up, c.shape[0] * up)
def marked(c, at, words, path, up):
    i = Image.fromarray(np.repeat(np.repeat(c, up, 0), up, 1)); d = ImageDraw.Draw(i); f = ImageFont.load_default(size=int(up * 5.2))
    for (o, x, y), t in zip(at, words): d.text(((x + o.shape[1] / 2) * up, (y + 4.5) * up), t, fill=(255, 240, 170), font=f, anchor='mt', stroke_width=2, stroke_fill=(20, 26, 30))
    i.save(path)
def get(kind, who, sc=1.): return trim(C.final(kind, who, sc)[0])
def old(w):
    """The close-up that's in the game now."""
    e = J['bust/' + BUST.get(w, w)]; q = e['q'][0]; s = np.array(Image.open(G + e['s'] + '.png').convert('RGBA')); o = np.zeros((90, 100, 4), np.uint8); o[q[5]:q[5] + q[3], q[4]:q[4] + q[2]] = s[q[1]:q[1] + q[3], q[0]:q[0] + q[2]]; return charbust.loved(o, w)
def cells(B, cols, edge=(60, 76, 82)):
    n = -(-len(B) // cols); c = np.zeros((n * 98 + 6, cols * 104 + 6, 3), np.uint8) + np.array(edge, np.uint8); at = []
    for i, o in enumerate(B): x, y = 6 + (i % cols) * 104, 6 + (i // cols) * 98; c[y:y + 90, x:x + 98] = BG; a = c[y:y + 90, x - 1:x + 99]; m = o[..., 3] > 0; a[m] = o[m][:, :3]; at.append((o, x, y + 82))
    return c, at
def by(r, n): return [r[i:i + n] for i in range(0, len(r), n)]
def wide(*sets): return max(sum(o.shape[1] for o in q) + 26 + 9 * (len(q) - 1) for r in sets for q in r)
def beside(path, near, up=3):
    """Ours at the near size, and the picture it comes from at the same height. Stays with us."""
    tiles = []
    for w, o in zip(C.WHO, near):
        a, m = C.source('side', w, False); ys, xs = np.where(m); q = sheet(C.SRC['side', w][0]); b = C.SRC['side', w][1]; p = Image.fromarray(q[b[1] + ys.min():b[1] + ys.max() + 1, b[0] + xs.min():b[0] + xs.max() + 1]); z = o.shape[0] * up / p.height; p = np.array(p.resize((round(p.width * z), o.shape[0] * up), Image.LANCZOS))
        h = o.shape[0] * up; c = np.zeros((h, o.shape[1] * up + 24 + p.shape[1], 3), np.uint8) + np.array(BG, np.uint8); big = np.repeat(np.repeat(o, up, 0), up, 1); k = big[..., 3] > 0; c[:, :big.shape[1]][k] = big[k][:, :3]; c[:, big.shape[1] + 24:] = p; tiles.append(c)
    R = by(tiles, 3); W = max(sum(t.shape[1] for t in r) + 60 * 4 for r in R); H = sum(max(t.shape[0] for t in r) + 40 for r in R) + 20; c = np.zeros((H, W, 3), np.uint8) + np.array(BG, np.uint8); y = 20
    for r in R:
        h = max(t.shape[0] for t in r); g = (W - sum(t.shape[1] for t in r)) // (len(r) + 1); x = g
        for t in r: c[y + h - t.shape[0]:y + h, x:x + t.shape[1]] = t; x += t.shape[1] + g
        y += h + 40
    Image.fromarray(c).save(path); print(path, W, H)
def three(path, sets, up=4):
    """One row for each layer, everybody on that layer's one ground line. sets: list of rows."""
    cw = [max(r[i].shape[1] for r in sets) + 18 for i in range(len(sets[0]))]; W = sum(cw) + 24; H = sum(max(o.shape[0] for o in r) + 16 for r in sets) + 6; c = np.zeros((H, W, 3), np.uint8) + np.array(BG, np.uint8); y = 4; at = []
    for r in sets:
        y += max(o.shape[0] for o in r) + 5; c[y - 2:y + 5] = FLOOR; x = 12
        for o, w in zip(r, cw): at.append((o, x + (w - o.shape[1]) // 2, y)); x += w
        y += 11
    for o, x, yy in at: place(c, o, x, yy)
    save(c, path, up)
def mini(w):
    """Far off in a story picture they're the minifigure: a shrunk grown-up loses its face."""
    import minifig; k = {'cook': 'red', 'wizard': 'wiz', 'becalyn': 'bec'}.get(w, w); return trim(minifig.make(k, 'B'))
if __name__ == '__main__':
    D = sys.argv[1]; p = lambda n: os.path.join(D, 'new-style-' + n + '.png'); n = len(C.WHO)
    from concurrent.futures import ProcessPoolExecutor as E
    G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../assets/img/game/'); J = json.load(open(G + 'n-busts.json'))
    with E(4) as ex: R = {k: list(ex.map(get, [k[0]] * n, C.WHO, [k[1]] * n)) for k in (('side', 1.), ('fight', 1.), ('side', C.NEAR), ('side', C.FAR))}; new = dict(zip(charbust.SRC, ex.map(charbust.get, charbust.SRC)))
    c, at = cells([new[w] if w in new else old(w) for w in C.WHO], 4); save(c, p('63-lineup-talking'), 4)
    pair = [o for w in C.WHO for o in ((new[w], old(w)) if w in new else (old(w),))]; says = [t for w in C.WHO for t in ((f'{NAME[w]}: new, {charbust.SRC[w][0]}', 'in the game now') if w in new else (f'{NAME[w]}: as it is',))]; c, at = cells(pair, 4); marked(c, at, says, p('63-marked'), 4)
    for kind, name in (('side', '64-lineup-side-scroll'), ('fight', '65-lineup-fight')):
        r = by(R[kind, 1.], 4); c, at = rows(r, wide=wide(r)); save(c, p(name), 4); marked(c, at, [f'{NAME[w]}: {MADE[kind, w]}' for w in C.WHO], p(name[:2] + '-marked'), 4)
    a, b, f = by(R['side', C.NEAR], 4), by(R['side', 1.], 6), [mini(w) for w in C.WHO]; f = by(f, 12); W = max(wide(a), wide(b), wide(f)); c, at = rows(a + b + f, wide=W); save(c, p('66-lineup-cutscene'), 3); marked(c, at, [f'{NAME[w]}: {MADE["side", w]}' for w in C.WHO] + [''] * 24, p('66-marked'), 3)
    beside(p('71-beside-the-artist'), R['side', C.NEAR])
    import minifig; T = ['her', 'cook', 'knight']; i = [C.WHO.index(w) for w in T]
    talk = [new[w] if w in new else old(w) for w in T]
    three(p('72-three-in-every-layer'), [[trim(minifig.make({'cook': 'red'}.get(w, w))) for w in T], [R['side', 1.][j] for j in i], [R['fight', 1.][j] for j in i], [R['side', C.NEAR][j] for j in i], [trim(o) for o in talk]])

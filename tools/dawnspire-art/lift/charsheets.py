"""The lineups: the same ten people in every size, on one ground, under one light. `python3 charsheets.py OUT_DIR`"""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import charsys as C
from lift import *
from PIL import ImageDraw, ImageFont
BG = (91, 112, 118); SHADE = (72, 90, 97); FLOOR = (100, 122, 126)
NAME = {'her': 'heroine', 'him': 'boy', 'becalyn': 'Becalyn', 'smith': 'smith', 'bard': 'bard', 'cook': 'red witch', 'lamp': 'enchantress', 'baker': 'baker', 'wizard': 'wizard', 'maid': 'maid'}
BUST = {'her': 'hero-her', 'him': 'hero-him', 'smith': 'smith', 'bard': 'osk', 'lamp': 'lampsister'}
MADE = {('side', w): f'lifted, {C.SRC["side", w][0]}' for w in C.WHO} | {('fight', w): f'lifted, {C.SRC["fight", w][0]}' for w in C.WHO}
MADE |= {('side', 'maid'): 'built, 19 + 18', ('fight', 'maid'): 'built, 19 + 18', ('fight', 'smith'): '12, arm built', ('fight', 'bard'): '12, stance built', ('fight', 'cook'): '17, book drawn', ('fight', 'becalyn'): '10, star drawn', ('fight', 'her'): '01, one boot from 01'}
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
if __name__ == '__main__':
    D = sys.argv[1]; p = lambda n: os.path.join(D, 'new-style-' + n + '.png')
    from concurrent.futures import ProcessPoolExecutor as E
    with E(4) as ex: R = {k: list(ex.map(get, [k[0]] * 10, C.WHO, [k[1]] * 10)) for k in (('side', 1.), ('fight', 1.), ('side', C.NEAR), ('side', C.FAR))}
    G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../assets/img/game/'); J = json.load(open(G + 'n-busts.json')); B = []
    for w in C.WHO:
        e = J['bust/' + BUST.get(w, w)]; q = e['q'][0]; s = np.array(Image.open(G + e['s'] + '.png').convert('RGBA')); o = np.zeros((90, 100, 4), np.uint8); o[q[5]:q[5] + q[3], q[4]:q[4] + q[2]] = s[q[1]:q[1] + q[3], q[0]:q[0] + q[2]]; B.append(o)
    c = np.zeros((2 * 98 + 6, 5 * 104 + 6, 3), np.uint8) + np.array((60, 76, 82), np.uint8); at = []
    for i, o in enumerate(B): x, y = 6 + (i % 5) * 104, 6 + (i // 5) * 98; c[y:y + 90, x:x + 98] = BG; a = c[y:y + 90, x - 1:x + 99]; m = o[..., 3] > 0; a[m] = o[m][:, :3]; at.append((o, x, y + 82))
    save(c, p('63-lineup-talking'), 3); marked(c, at, [f'{NAME[w]}: as it is' for w in C.WHO], p('63-marked'), 3)
    for kind, n in (('side', '64-lineup-side-scroll'), ('fight', '65-lineup-fight')):
        r = R[kind, 1.]; c, at = rows([r[:5], r[5:]], wide=max(400, *[sum(o.shape[1] for o in q) + 4 * 10 + 26 for q in (r[:5], r[5:])])); save(c, p(n), 4); marked(c, at, [f'{NAME[w]}: {MADE[kind, w]}' for w in C.WHO], p(n[:2] + '-marked'), 4)
    a, b, f = R['side', C.NEAR], R['side', 1.], R['side', C.FAR]; c, at = rows([a[:5], a[5:], b, f], wide=max(sum(o.shape[1] for o in b) + 20 + 9 * 2, 560)); save(c, p('66-lineup-cutscene'), 3)
    marked(c, at, [f'{NAME[w]}: {MADE["side", w]}' for w in C.WHO] + [''] * 20, p('66-marked'), 3)

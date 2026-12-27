"""Everybody the artist drew close up: his drawing, his four moods, and the hand's pass on eyes and mouths. frames(k) gives {mood: picture 100 by 90}."""
from features import *
from body import shoulders, main
MOOD = {'hero-her': ('glad', 'sad', 'shock'), 'hero-him': ('glad', 'sad', 'shock'), 'becalyn': ('glad', 'sad', 'shock'), 'baker': ('glad', 'sad', 'shock'), 'innkeeper': ('glad', 'sad', 'shock'), 'lampsister': ('glad', 'sad', 'shock'), 'hat-seller': ('glad', 'sad', 'shock'),
    'moth-seller': ('glad', 'cross', 'shock'), 'witch': ('glad', 'cross', 'shock'), 'cook': ('glad', 'sad', 'shock'), 'wizard': ('glad', 'cross', None), 'guard-sword': ('hit', 'cross', 'shock'), 'guard-halberd': ('cross', 'sad', 'shock'), 'guard-archer': ('cross', 'hit', 'shock'), 'guard-torch': ('glad', 'cross', 'shock')}
SAYS = {'hero-her': (52, 57), 'hero-him': (50, 57), 'becalyn': (50, 58), 'baker': (50, 58), 'innkeeper': (50, 58), 'lampsister': (50, 57), 'smith': (50, 57), 'osk': (50, 57), 'old-knight': (46, 58), 'peddler': (51, 57), 'hat-seller': (53, 56), 'moth-seller': (52, 55), 'witch': (51, 57), 'cook': (51, 56), 'wizard': (50, 59)}
def hatcut(o, brim=54):
    """A hat a row or two too tall for the picture loses them from the middle of the crown."""
    m = main(o)[..., 3] > 0; t = np.where(m.any(1))[0][0]; n = 31 - t
    if n <= 0: return o
    r = np.linspace(t + 6, brim, n + 2)[1:-1].round().astype(int); q = np.delete(o, np.unique(r), 0); return np.vstack([np.zeros((len(o) - len(q), o.shape[1], 4), np.uint8), q])
def half_(st): x, y, r = st; w = max(map(len, r)); r = [q.ljust(w, '.') for q in r]; top = ''.join('.' if c == '.' else 'S' for c in r[0]); return (x, y, [top] + r[:2] + r[3:-1] + [''.join('.' if c == '.' else 's' for c in r[-1])] if len(r) > 5 else [top] + r[:1] + r[2:])
def span(st): x, y, r = st; f = [i for i in range(max(map(len, r))) if any(i < len(q) and q[i] == 'K' for q in r)]; return x, y, f[0], f[-1], len(r)
def shape(st, rows, dy=0):
    """New lines in place of an eye: skin first, then the rows in the middle of it."""
    x, y, a, b, n = span(st); w = max(map(len, st[2])); base = [['.' if c == '.' else 's' for c in q.ljust(w, '.')] for q in st[2]]; m = len(rows[0]); off = a + (b - a + 1 - m) // 2; k = max(0, (n - len(rows)) // 2) + dy
    for j, r in enumerate(rows):
        for i, c in enumerate(r):
            if c != '.' and 0 <= off + i < w and 0 <= k + j < n: base[k + j][off + i] = c
    return (x, y, [''.join(q) for q in base])
def wide(st, rows=None):
    """Shocked: the lid up a row, the whole of the iris showing with white all round it."""
    x, y, r = st; w = max(map(len, r)); r = [q.ljust(w, '.') for q in r]; t = next(j for j, q in enumerate(r) if 'K' in q);
    f = [i for i in range(w) if any(q[i] == 'K' for q in r)]; off = max(0, min(w - 8, (f[0] + f[-1] + 1) // 2 - 4)); out = [['.'] * w for _ in range(max(len(r), t + 7) + 1)]
    for j, q in enumerate(r):
        for i, c in enumerate(q):
            if c != '.' and (j or 'K' not in q): out[j + 1][i] = 's'
    for j, q in enumerate(rows or WIDE):
        for i, c in enumerate(q):
            if c != '.' and off + i < w: out[t + j][off + i] = c
    return (x, y - 1, [''.join(q) for q in out])
ARCH = ['..KKKK..', '.KKKKKK.', 'KK....KK', 'K......K']; WIDE = ['.KKKKKK.', 'KwwwwwwK', 'KwiPPiwK', '.wi*Piw.', '.wIIjIw.', '..wwww..', '..SSSS..']; GLAZED = ['.KKKKKK.', 'KKKKKKKK', 'KwIIIIwK', '.wIjjIw.', '.wIIIIw.', '..wjjw..', '..SSSS..']
GT, LT = ['KKK.....', '..KKKK..', '....KKKK', '..KKKK..', 'KKK.....'], ['.....KKK', '..KKKK..', 'KKKK....', '..KKKK..', '.....KKK']
MOUTH = dict(a=OPEN[0], b=OPEN[1], grit=['sssssssss', 'sdddddddd', 'sdtdtdtds', 'sdddddddd', 'sssssssss'], frown=['sssssssss', 'ssdddddss', 'sdsssssds', 'sssmmmsss', 'sssssssss'], smile=['sssssssss', 'sdsssssds', 'ssdddddss', 'sssmmmsss', 'sssssssss'], flat=['sssssssss', 'sssssssss', 'ssddddddd', 'sssSSSsss', 'sssssssss'], oh=['sssdddsss', 'ssdooodss', 'ssdooodss', 'ssdrrrdss', 'sssdddsss'])
def ink_(k, o): return dict(r='c8584c', o='4a1016', t='fff2e4', l='e88870', m='d8705c') | {'j': inks(k).get('I', '8c7060'), 'i': '4a3428', 'I': '8c7060'} | inks(k) | {'s': skin(o)}
def jaw(o, L, s, x, y):
    """The dots that are his face around the mouth: skin and lips, and nothing past the edge of the cheek."""
    d = np.sqrt(((L - lab(s)) ** 2).sum(-1)); m = np.zeros((H, W), bool); sk = (d < 13) & (o[..., 3] > 0)
    for r in range(y - 3, y + 4):
        for g in (-1, 1):
            e = x
            for i in range(3, 14):
                c = x + g * i
                if not sk[r, c]: break
                e = c
            if e != x: m[r, min(x, e):max(x, e) + 1] = True
            else: m[r, x - 2:x + 3] = True
    return m
def mouth_(k, o, kind, dx=0, dy=0, wide=None, fill=None):
    wide = wide or (8 if k in ('smith', 'osk') else 6); x, y = SAYS[k]; ink = ink_(k, o) | ({'s': fill, 'S': fill} if fill else {}); q = o.copy(); x += dx; y += dy; s = np.array(hexc(ink['s'])[:3]); L = lab(q[..., :3]); far = np.sqrt(((L - lab(s)) ** 2).sum(-1))
    if fill: return put_(q, (x - 4, y - 2, [r.replace('s', '.').replace('S', '.') if kind in ('smile', 'flat', 'frown') else (r if 0 < j < 4 else r.replace('s', '.')) for j, r in enumerate(MOUTH[kind])]), ink)
    b = (Y >= y - 3) & (Y <= y + 3) & (np.abs(X - x) <= wide) & (q[..., 3] > 0) & jaw(o, L, s, x, y); q[..., :3][b] = s; return put_(q, (x - 4, y - 2, MOUTH[kind]), ink)
def brows_(k, o, kind):
    """Brows in their own colour, down in the middle or up in the middle; the old ones go under skin first."""
    if k == 'peddler': return o
    ink = ink_(k, o); q = o.copy(); L = lab(q[..., :3]); sk = np.array(hexc(ink['s'])[:3]); c = {'hero-her': '8a4c14', 'hero-him': '7a4410', 'becalyn': '6a3428', 'smith': '30080e', 'osk': '7a3a1c', 'old-knight': '5c5e6c', 'peddler': '2a0c28'}.get(k, ink['K'])
    for i, st in enumerate(FACE[k]['eyes']):
        x, y, a, b, n = span(st); w = b - a + 1; top = y + next(j for j, r in enumerate(st[2]) if 'K' in r)
        for t in range(w):
            u = t / (w - 1) if i == 0 else 1 - t / (w - 1); yy = top - 3 + int(round({'cross': 2 * u - .3, 'sad': 1.2 - 2.2 * u}[kind])); X_ = x + a + t
            for r in range(top - 4, top):
                if q[r, X_, 3] and (38 < L[r, X_, 0] < 74 or L[r, X_, 0] < 38) and r > yy - 2: q[r, X_, :3] = sk
            q[yy, X_, :3] = hexc(c)[:3]
            if u > .35 and kind == 'cross' or u < .7 and kind == 'sad': q[yy + 1, X_, :3] = hexc(c)[:3]
    return q
def eyes_(k, o, f): ink = ink_(k, o); q = o.copy(); [put_(q, f(st, i), ink) for i, st in enumerate(FACE[k]['eyes'])]; return q
def tears(k, o):
    for i, st in enumerate(FACE[k]['eyes']): x, y, a, b, n = span(st); u = x + (a + 2 if i == 0 else b - 3); dots(o, ('e4f4f8', u, y + n - 2, 2, 7), ('a4c8dc', u + 1, y + n, 1, 5), ('e4f4f8', u, y + n + 5, 2, 1))
    return o
GLOW = {'guard-sword': ('d8f4f4', '141016'), 'guard-halberd': ('a8f0ec', '10141a'), 'guard-archer': ('8cd8f0', '0c0c18'), 'guard-torch': ('ffb060', '200812')}
def eyesof(o):
    L = lab(o[..., :3]); m = (o[..., 3] > 0) & (Y > 40) & (Y < 53) & (X > 34) & (X < 66) & (L[..., 0] > 55); return nd.binary_dilation(m, np.ones((3, 3)))
def frames(k):
    R = [hatcut(o) for o in crisp(moods(k), k=22 if not k.startswith('guard') else 26)]; R = [shoulders(k, frame(o)) for o in R]; face = (X > 34) & (X < 69) & (Y > 38) & (Y < 64); R = [specks(o, keep=face | (Y < 1)) for o in R]; F = {}
    if k.startswith('guard'):
        o = R[0]; F['idle'] = o; e = eyesof(o); on_, off_ = GLOW[k]; ys, xs = np.where(e); a = o.copy(); a[..., :3][e] = hexc(off_)[:3]; b = a.copy(); L = lab(o[..., :3])[..., 0]
        for c in range(100):
            q = np.where(e[:, c] & (L[:, c] > 45))[0]
            if len(q): b[q[-1], c, :3] = o[q[-1], c, :3]
        F['talk'] = b; F['talk2'] = o; F['blink'] = a
    else:
        o = R[0]; ink = ink_(k, o)
        for st in FACE[k]['eyes']: put_(o, st, ink)
        put_(o, FACE[k]['mouth'], ink)
        F['idle'] = o; F['talk'] = mouth_(k, o, 'a'); F['talk2'] = mouth_(k, o, 'b'); F['blink'] = eyes_(k, o, lambda s, i: shut_(s))
    for n, o in zip(MOOD.get(k, ()), R[1:]):
        if n: F[n] = o
    if k in ('smith', 'osk', 'old-knight', 'peddler'):
        o = F['idle']; F['glad'] = eyes_(k, mouth_(k, o, 'smile'), lambda s, i: shape(s, ARCH)) if k != 'osk' else eyes_(k, o, lambda s, i: shape(s, ARCH)); F['sad'] = brows_(k, eyes_(k, mouth_(k, o, 'frown'), lambda s, i: half_(s)), 'sad'); F['shock'] = eyes_(k, mouth_(k, o, 'oh'), lambda s, i: wide(s)); F['cross'] = brows_(k, mouth_(k, o, 'frown'), 'cross')
    if k in ('hero-her', 'hero-him', 'becalyn'):
        o = F['idle']; F['laugh'] = eyes_(k, F['glad'], lambda s, i: shape(s, ARCH)); F['cry'] = tears(k, eyes_(k, F['sad'], lambda s, i: shut_(s))); F['cross'] = brows_(k, mouth_(k, o, 'frown'), 'cross'); F['tired'] = eyes_(k, mouth_(k, o, 'flat'), lambda s, i: half_(s)); F['hit'] = eyes_(k, mouth_(k, o, 'grit'), lambda s, i: shape(s, GT if i == 0 else LT))
        F['dizzy'] = dizzy() if k == 'hero-her' else eyes_(k, F['shock'], lambda s, i: wide(s, GLAZED if i else [q if j < 2 else q.replace('wIIIIw', 'IIIIww').replace('wIjjIw', 'IjjIww').replace('wjjw', 'jjww') for j, q in enumerate(GLAZED)]))
        for m in ('glad', 'sad', 'shock', 'tired', 'cross', 'cry'): F[m + '+a'] = F[m] if m in ('glad', 'shock') else mouth_(k, F[m], 'a'); F[m + '+b'] = mouth_(k, F[m], 'b')
    if k in ('hero-him', 'smith', 'osk', 'old-knight'): F = {m: nopink(o) for m, o in F.items()}
    if k == 'old-knight': F = {m: aged(o, m) for m, o in F.items()}
    if k == 'moth-seller':
        for o in F.values(): L = lab(o[..., :3]); h = hue(L) % 360; m = (o[..., 3] > 0) & (L[..., 0] > 30) & ((h > 290) | (h < 12)) & (np.hypot(L[..., 1], L[..., 2]) < 14); g = o[..., :3][m].astype(float); o[..., :3][m] = np.round(g + (g @ np.array([.3, .59, .11]) * 1.02 - g.T).T * .5).clip(0, 255)
    if k == 'peddler': [o.__setitem__((slice(48, 51), slice(8, 15)), 0) or o.__setitem__((slice(51, 53), slice(8, 13)), 0) for o in F.values()]
    return {m: tidy(o.copy()) for m, o in F.items()}
def nopink(o):
    L = lab(o[..., :3]); h = hue(L); m = o[..., 3] > 0; e = m & ~nd.binary_erosion(m, np.ones((3, 3)), iterations=2, border_value=1); b = e & (h < -2) & (h > -80) & (np.hypot(L[..., 1], L[..., 2]) > 6); q = o.copy(); q[..., :3][b] = np.array(hexc('2a1418')[:3]) if (L[b][:, 0] < 40).all() else np.round(q[..., :3][b] * [.6, .5, .4]).astype(int); return q
def dizzy():
    a, b = moods('hero-her')[0], moods('dizzy')[0]; b = join(a, b, 9); o = frame(crisp([b], k=22)[0]); return shoulders('dizzy', o)
GREY = '2a2a36 40424f 5a5e6c 787d8b 989da8 b8bcc2 d6d8d8'
def recolour(o, m, to, spread=(2, 98)):
    """Another colour, the same light and shade: as many tones as the ramp has."""
    o = o.copy(); m = m & (o[..., 3] > 0); L = lab(o[..., :3])[..., 0]
    if not m.any(): return o
    r = np.array([hexc(c)[:3] for c in to.split()]); lo, hi = np.percentile(L[m], spread); o[..., :3][m] = r[np.clip(np.floor((L[m] - lo) / max(hi - lo, 1) * len(r)), 0, len(r) - 1).astype(int)]; return o
def whiskers(o, pts, to, line=None):
    """A beard or a moustache: locks laid from the top down, each with a light and a dark side."""
    import portrait as p
    for q, w, b in pts: p.strand(o, q, w, to, b, amp=0)
    return o
def aged(o, mood='idle'):
    """The knight from the road, forty years on: the artist's drawing, with grey hair, a short beard and a few lines."""
    L = lab(o[..., :3]); hair = (Y < 52) & (L[..., 0] < 46) & ~((X > 36) & (X < 62) & (Y > 43)); hair |= (Y < 40) & (L[..., 0] < 62) & (L[..., 1] < 9) & (X > 30); o = recolour(o, hair, GREY)
    B = '4a4c5a 6c707e 8e929c b0b4ba d0d2d2'
    for x0, y0, x1, y1, w, b in ((36, 52, 40, 62, 2.4, .5), (59, 52, 56, 62, 2.2, .4), (39, 58, 43, 67, 2.6, .55), (56, 58, 53, 67, 2.6, .42), (43, 62, 46, 70, 2.6, .6), (52, 62, 50, 70, 2.6, .5), (47, 63, 48, 72, 2.6, .58)): whiskers(o, [([(x0, y0), ((x0 + x1) / 2, (y0 + y1) / 2 + 1), (x1, y1)], (1.2, w, .8), b)], B)
    if mood in ('talk', 'talk2', 'shock', 'sad', 'cross', 'glad'): keep = o[56:61, 43:50].copy()
    whiskers(o, [([(47, 56), (42, 57), (39, 60)], (1.4, 1.8, .7), .62), ([(47, 56), (52, 57), (56, 60)], (1.4, 1.8, .7), .5)], B); 
    if mood in ('talk', 'talk2', 'shock', 'sad', 'cross', 'glad'): o[57:61, 43:50] = keep[1:]
    if mood in ('idle', 'blink'): dots(o, ('a85840', 44, 59, 7, 1), ('d88058', 45, 60, 5, 1))
    dots(o, ('d88050', 37, 50, 3, 1), ('d88050', 56, 50, 2, 1)); return o
if __name__ == '__main__':
    from concurrent.futures import ProcessPoolExecutor
    K = [k for k in SPOT if k != 'dizzy']
    with ProcessPoolExecutor(4) as ex: D = dict(zip(K, ex.map(frames, K)))
    pickle.dump(D, open('/tmp/scenes_artist.pkl', 'wb')); show([D[k]['idle'] for k in K], '/tmp/scenes_a1.png', up=3, cols=5, bg=(61, 75, 96)); print({k: list(v) for k, v in D.items()})

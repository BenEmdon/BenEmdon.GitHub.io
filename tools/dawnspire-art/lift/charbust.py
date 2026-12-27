"""New close-ups for the talking size: off the newest sheets, by the guide lines (canvas 100 by 90, eyes on row 46, chin near 62), put on dots once. `python3 charbust.py OUT.png` shows them; get(who, mood) gives one."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import charsys as C
from charsys import cie, hue
from lift import *
W, H, N = 100, 90, 5
#            sheet, boxes of the moods, eye row and middle of the face (in the box's own pixels), pixels to a dot, eye row and middle column on the canvas, where the drawing ends
SRC = {
    'her': ('110', [(0, 862, 340, 1250), (326, 862, 672, 1250), (655, 862, 990, 1250), (978, 862, 1330, 1250)], 142, 205, 5.5, 46, 51, 387),
    'him': ('109', [(40, 1022, 430, 1512)], 199, 190, 6.4, 46, 50, 484),
    'becalyn': ('111', [(42, 642, 300, 945)], 127, 118, 3.72, 46, 50, 301),
    'knight': ('93', [(622, 52, 906, 376)], 137, 118, 4.25, 46, 48, 321),
    'queen': ('91', [(772, 24, 1003, 372)], 187, 92, 5.05, 46, 46, 345),
    'maid': ('100', [(712, 142, 938, 446)], 155, 92, 4.6, 46, 47, 292),
    'pip': ('99', [(182, 280, 458, 612)], 150, 112, 4.3, 50, 48, 326)}
MOODS = {'her': 'calm, smiling, crying, shocked', 'him': 'calm, smiling, sad, shocked', 'becalyn': 'calm, smiling, happy, shocked', 'knight': 'calm, smiling, worried, eyes shut', 'queen': 'calm, smiling, stern, eyes shut', 'maid': 'happy, startled, winking, worried', 'pip': 'happy, eyes shut, laughing, shocked'}
def source(who, i=0):
    n, B, ey, cx, d, row, col, end = SRC[who]; b = B[i]; a = sheet(n)[b[1]:b[3], b[0]:b[2]].astype(float); m = ~bare_of(n)[b[1]:b[3], b[0]:b[2]]; l0 = cie(np.array(ground(sheet(n)), float)[None])[0]; e = np.sqrt(((cie(a) - l0) ** 2).sum(-1)); m &= ~nd.binary_opening(e < (5 if n != '93' else 3), iterations=3)
    l_, k = nd.label(m); s = nd.sum(m, l_, range(1, k + 1)); m &= np.isin(l_, [j + 1 for j in range(k) if s[j] > 1500]); m[end:] = False
    if n == '100': m &= ~((np.arange(m.shape[1])[None] > 212) & (np.arange(m.shape[0])[:, None] > 60))
    if who in ('queen', 'maid'):                                                             # his shoulders for these two are a child's: a little broader, like everybody's
        Y, X = np.mgrid[:m.shape[0], :m.shape[1] + 60]; a = np.pad(a, ((0, 0), (30, 30), (0, 0))); m = np.pad(m, ((0, 0), (30, 30))); cx += 30; y0, y1 = (268, 318) if who == 'queen' else (232, 268); t = np.clip((Y - y0) / (y1 - y0), 0, 1); mid = np.where(m[y1])[0].mean()
        sx = np.round(mid + (X - mid) / (1 + .34 * t * t * (3 - 2 * t))).astype(int); ok = (sx >= 0) & (sx < m.shape[1]); q = m[Y, sx.clip(0, m.shape[1] - 1)] & ok; b = a[Y, sx.clip(0, m.shape[1] - 1)]; low = Y > y0; a = np.where((low & q)[..., None], b, a); m = np.where(low, q, m)
    foot = int((90 - row + 1.5) * d + ey); h, w = m.shape                                    # the sheet's busts end in a curve: the clothes and hair go on straight down to the canvas's foot
    if foot > h: a = np.pad(a, ((0, foot - h), (0, 0), (0, 0))); m = np.pad(m, ((0, foot - h), (0, 0)))
    b = m.copy(); was = a.copy(); t = int(2.4 * d)
    for x in range(w):
        ys = np.where(b[:, x])[0]
        if not len(ys) or ys.max() < ey + 28 * d: continue
        yl = min(ys.max(), end - 1) - t; y = np.arange(yl + 1, m.shape[0]); sy = yl - ((y - yl) * .22).astype(int); ok = b[sy, x]; a[y[ok], x] = was[sy[ok], x]; m[y, x] = ok
    m[int(ey + 25 * d):] = nd.binary_closing(np.pad(m[int(ey + 25 * d):], 12, mode='edge'), iterations=8)[12:-12, 12:-12]; f = nd.distance_transform_edt(~(a.sum(-1) > 0), return_indices=True)[1]; z = m & (a.sum(-1) == 0); a[z] = a[f[0], f[1]][z]
    return a, m, ey, cx, d, row, col
def vote(a, m, x, y, cols, near, soft=.42, dark=1.16):
    K = len(cols); L = cie(cols)[:, 0]; iy, ix = np.round(y).astype(int), np.round(x).astype(int); ok = (iy >= 0) & (iy < a.shape[0]); okx = (ix >= 0) & (ix < a.shape[1]); ids = np.where(ok[:, None] & okx[None], near[np.ix_(iy.clip(0, a.shape[0] - 1), ix.clip(0, a.shape[1] - 1))], K)
    n = 3 * N; g = np.exp(-((np.arange(n) + .5) / N - 1.5) ** 2 / soft ** 2); h, w = len(y) // N, len(x) // N; V = np.zeros((h, w, K + 1))
    for c in np.unique(ids): q = nd.convolve1d(nd.convolve1d((ids == c).astype(float), g, 0, mode='nearest'), g, 1, mode='nearest'); V[..., c] = q[N // 2::N, N // 2::N][:h, :w]
    V /= g.sum() ** 2; V[..., :K] *= np.where(L < 34, dark, 1.); return V
def raw(who, i=0, k=60):
    a, m, ey, cx, d, row, col = source(who, i); cols, nn = few(a[m], k); near = np.full(m.shape, len(cols)); near[m] = nn; best = None
    for sy in range(5):
        for sx in range(5):
            y = ey + ((np.arange(H * N) + .5) / N - row + sy / 5) * d; x = cx + ((np.arange(W * N) + .5) / N - col + sx / 5) * d; r = slice((row - 5) * N, (row + 14) * N); c = slice((col - 18) * N, (col + 18) * N); V = vote(a, m, x[c], y[r], cols, near); s = V[..., :-1].max(-1).mean()
            if best is None or s > best[0]: best = (s, x, y)
    V = vote(a, m, best[1], best[2], cols, near); e = V[..., -1]; p = V[..., :-1].argmax(-1); o = np.zeros((H, W, 4), np.uint8); q = e < .5; o[q, :3] = np.round(cols[p[q]]); o[q, 3] = 255; return tidy(o)
EYES = {'her': [(40, 44, 'KKKKKKKK KWDDWDWK KWDIIDWm mWDIIDWm mmtIItmm'), (54, 44, 'mKKKKKKK KDWDDWKm WDIIDWKm WDIIDWmm mtIItmmm')], 'knight': [(40, 41, 'ggggg tmmmm mmmmm KKKKK KWDDK mWDIW mtttm'), (51, 41, 'mggggg. mmmmmmt mmmmmmm KKKKKKm mWDDWKm mWDIWmm mttttmm')], 'him': [(39, 44, 'KKKKKKKm mWDDDWmm mWDDDWmm mmIIIWmm mmtttmmm'), (53, 44, 'KKKKKKKK mWDDDWKm mWDDDWmm mWIIImmm mmtttmmm'), (44, 55, 'mmmmmmmmm mddddddmm mmmmmmmmm mmmttmmmm'), (53, 53, 'mmm mmm mmm')], 'queen': [(41, 53, 'mmmmmm mmmmmm mdLLdm mmcrmm')]}
def dress(o, who):
    """Below the sheet's cut the cloth only runs straight down: what belongs there, by hand, after the full figure."""
    o = o.copy(); m = o[..., 3] > 0; Y, X = np.mgrid[:H, :W]
    def ink(k, c): k = k & m; o[k] = np.array(hexc(c)[:3] + (255,), np.uint8) if len(hexc(c)) == 3 else hexc(c)
    if who == 'queen':
        L = cie(o[..., :3]); h = hue(L); ink((h > 38) & (Y > 66) & (np.hypot(L[..., 1], L[..., 2]) > 10), '9c2c30'); mid = 45 + (Y > 78)
        for x0, k in ((37, -1), (54, 1)): s_ = x0 + k * np.round(2.6 * np.sin((Y - 70) / 20 * np.pi)).astype(int); ink((X == s_) & (Y > 71), '6c2028'); ink((X == s_ + 1) & (Y > 72), 'b83c3c')
        
        for j, r in enumerate(['.wwwswwwswwws..', '.wwsswwsswwss..', '..wwwswwwswww..', '..wgwwwgwwwgs..', '...wwswwwsww...', '...wgwwgwwgs...', '....wwswwss....', '.....wwwsg.....']):
            for i, c in enumerate(r): c != '.' and ink((X == 38 + i) & (Y == 66 + j), dict(w='fff8ee', s='dcc8c0', g='a89498')[c])
        ink((X == mid) & (Y > 74), '6c2028')
        for y in (75, 80, 85): ink((X >= 45) & (X <= 46) & (Y >= y) & (Y <= y + 1), 'e0a83c'); ink((X == 45) & (Y == y), 'fff0b0'); ink((X >= 45) & (X <= 46) & (Y == y + 2), '6c2028')
    if who == 'maid':
        gap = (X > 36) & (X < 58) & (Y > 70); ink(gap, '5a6c8c'); ink(gap & (X > 50) & (Y < 78), '46587a'); ink(gap & (Y == 71) & (X != 50), '46587a'); ink((X == 47) & (Y > 70) & (Y < 78), '2e3e54'); ink((X == 48) & (Y == 74), 'f4e0d4')
        bib = (X > 34) & (X < 62) & (Y > 77); ink(bib, 'f4e0d4'); ink(bib & (Y == 78) & (X % 4 == 1), 'b4a4a8'); ink((X > 36) & (X < 58) & (Y == 77) & (X % 4 != 1), 'f4e0d4'); ink(bib & (Y == 80), 'dcc8c0'); ink(bib & (X > 57), 'dcc8c0'); ink(bib & (Y > 81) & np.isin(X, (42, 53)) & (Y < 88), 'dcc8c0'); ink(bib & (Y == 79) & (X % 4 == 1), 'dcc8c0')
        for x, y0, y1 in ((67, 68, 72), (70, 67, 71), (73, 68, 72), (68, 80, 89), (30, 70, 73)): ink((X == x) & (Y >= y0) & (Y <= y1), '46587a')
    return o
def get(who, i=0):
    o = raw(who, i); o = C.grade(o, who, 'bust'); o = dress(o, who)
    for x, y, rows in EYES.get(who, []) if i == 0 else []: o = C.write(o, rows, x, y, who)
    o = np.pad(o, ((0, 1), (0, 0), (0, 0)), mode='edge'); o, q = C.line(o, lit=22., dark=12.); o = o[1:-2, 1:-1]; q = q[1:-2, 1:-1]; row = SRC[who][5]; f = np.zeros(o.shape[:2], bool); f[row - 5:row + 17, 30:70] = True; f[66:75, 38:54] |= who == 'queen'; o = C.specks(o, f | q); m = o[..., 3] > 0; cols, nn = few(o[m][:, :3].astype(float), 64); o[..., :3][m] = np.round(cols[nn]); return o
if __name__ == '__main__': show([get(w) for w in SRC], sys.argv[1], up=5, cols=4, bg=(91, 112, 118))

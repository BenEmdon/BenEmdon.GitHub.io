"""The character system: every grown-up in every size by the same rules. The person comes off the artist's sheet at its full size, is cleaned and fitted (head and body), and is put on dots once.
Rules and sizes: ART-SYSTEM.md. Ramps: RAMPS below. Check: charcheck.py."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lift import *
from busts import hue
from PIL import Image, ImageDraw
from skimage.color import rgb2lab, lab2rgb
def cie(a): a = np.asarray(a, float); return rgb2lab(np.clip(a.reshape(-1, 1, 3) / 255, 0, 1)).reshape(a.shape)

#            sheet, box, crown, chin, sole, middle of the head (all in the box's own pixels), turned over
SRC = {
    ('side', 'her'): ('110', (1360, 260, 1792, 1260), 12, 190, 978, 172, 0), ('side', 'him'): ('109', (1040, 60, 1470, 980), 28, 213, 893, 212, 0),
    ('side', 'becalyn'): ('111', (1340, 150, 1792, 1180), 15, 197, 1012, 213, 0), ('side', 'knight'): ('93', (1120, 390, 1680, 1305), 18, 200, 893, 185, 0),
    ('side', 'queen'): ('91', (980, 390, 1600, 1330), 65, 228, 915, 235, 0), ('side', 'pip'): ('99', (1170, 455, 1660, 1330), 15, 268, 860, 182, 0), ('side', 'smith'): ('12', (0, 335, 365, 1055), 20, 172, 700, 215, 0),
    ('side', 'bard'): ('12', (465, 315, 790, 1055), 88, 232, 720, 155, 0), ('side', 'cook'): ('108', (810, 460, 1480, 1590), 88, 264, 1115, 303, 0),
    ('side', 'lamp'): ('20', (15, 415, 380, 1060), 15, 157, 630, 160, 0), ('side', 'baker'): ('18', (10, 470, 370, 1320), 38, 210, 830, 215, 0),
    ('side', 'wizard'): ('51', (705, 250, 1050, 860), 75, 205, 590, 145, 0), ('side', 'maid'): ('100', (780, 540, 1440, 1515), 18, 232, 952, 335, 0),
    ('fight', 'her'): ('113', (240, 380, 700, 1100), 38, 160, 626, 195, 1), ('fight', 'him'): ('109', (40, 380, 520, 1040), 15, 176, 634, 245, 1),
    ('fight', 'becalyn'): ('111', (1000, 390, 1420, 1160), 10, 168, 746, 178, 1), ('fight', 'knight'): ('93', (450, 520, 960, 1290), 18, 192, 742, 215, 1),
    ('fight', 'queen'): ('91', (200, 450, 620, 1220), 66, 206, 750, 155, 1), ('fight', 'pip'): ('99', (530, 640, 990, 1320), 18, 205, 648, 190, 1), ('fight', 'smith'): ('12', (0, 335, 365, 1055), 20, 172, 700, 215, 0),
    ('fight', 'bard'): ('12', (465, 315, 790, 1055), 88, 232, 720, 155, 0), ('fight', 'cook'): ('17', (695, 430, 1160, 1190), 65, 178, 735, 195, 0),
    ('fight', 'lamp'): ('20', (360, 425, 790, 1060), 15, 155, 620, 265, 1), ('fight', 'baker'): ('18', (430, 485, 880, 1320), 35, 205, 825, 210, 0),
    ('fight', 'wizard'): ('51', (25, 310, 740, 860), 70, 200, 525, 275, 1), ('fight', 'maid'): ('100', (80, 670, 700, 1500), 18, 190, 806, 320, 1)}
WHO = ['her', 'him', 'becalyn', 'smith', 'bard', 'cook', 'lamp', 'knight', 'queen', 'maid', 'wizard', 'pip']; MORE = ['baker']   # the row, and who's drawn but not in it
TALL = {'her': 90, 'him': 95, 'becalyn': 91, 'smith': 102, 'bard': 94, 'cook': 92, 'lamp': 89, 'baker': 86, 'wizard': 98, 'maid': 87, 'knight': 96, 'queen': 91, 'pip': 64}   # crown to sole, hats on top
HEAD = {'her': 17.6, 'him': 19, 'becalyn': 17.6, 'smith': 19, 'bard': 18.6, 'cook': 17.4, 'lamp': 18.4, 'baker': 18.4, 'wizard': 19, 'maid': 18.8, 'knight': 19.4, 'queen': 17.6, 'pip': 19}   # crown to chin
NEAR = 1.3; FAR = .4
BENT = {('fight', 'wizard'): 1.18, ('fight', 'her'): 1.14, ('fight', 'him'): 1.08, ('fight', 'pip'): 1.05, ('fight', 'knight'): 1.05}   # how much taller they'd be standing up straight
N = 5
def source(kind, who, edits=True):
    """The person at the sheet's full size: colours, and what's empty."""
    n, b = SRC[kind, who][:2]; a = sheet(n)[b[1]:b[3], b[0]:b[2]].astype(float); m = ~bare_of(n)[b[1]:b[3], b[0]:b[2]]; bg = np.array(ground(sheet(n)), float)
    pink = bg[1] < 90 and bg[0] > 140; L = cie(a); h = hue(L); c = np.hypot(L[..., 1], L[..., 2]); hb = float(hue(cie(bg[None])).ravel()[0]); dh = np.abs((h - hb + 180) % 360 - 180)
    if pink:
        m &= ~((dh < 16) & (c > 45)); d = nd.distance_transform_edt(m); bad = m & (d < 9) & (dh < 48) & (c > 9)      # background bled into the edge
        ok = m & ~bad; i = nd.distance_transform_edt(~ok, return_indices=True)[1]; f = a[i[0], i[1]]; k = np.clip(L[..., 0] / np.maximum(cie(f)[..., 0], 1), .25, 1.)[..., None]; a = np.where(bad[..., None], f * k, a)
    else:                                                                                                          # grey sheet: the painted shadow isn't theirs
        l0 = cie(bg[None])[0]; e = np.sqrt(((L - l0) ** 2).sum(-1)); m &= ~nd.binary_opening(e < (6 if n not in ('93',) else 3), iterations=2 if n != '93' else 5); y = np.arange(a.shape[0])[:, None]
        m &= (n in ('93', '109', '113', '111', '91', '100', '108')) | ~(nd.binary_opening((c < 11) & (L[..., 0] > 9) & (L[..., 0] < 30) & (y > SRC[kind, who][4] - (34 if kind == 'side' else 38)), iterations=1)); m = nd.binary_opening(m, iterations=4) | (m & (y < SRC[kind, who][4] - (40 if n != '93' else -99)))
    m = nd.binary_opening(m, iterations=1); l_, k_ = nd.label(nd.binary_dilation(m, iterations=2)); s = nd.sum(m, l_, range(1, k_ + 1)); m &= np.isin(l_, [j + 1 for j in range(k_) if s[j] > 800 or (s[j] > 420 and who == 'cook')])
    if not edits: return a, m
    a, m = edit(kind, who, a, m); return pad(a, m)
def source_of(n, b):
    SRC['piece', n] = (n, b, 0, 0, b[3] - b[1], 0, 0); return source('piece', n, False)
def plain(a, m, h, L, gap):
    """No straps over the stocking tops: thin dark things between hem and stocking become the skin beside them."""
    skin = (h > 28) & (h < 80) & (L[..., 0] > 60); g = m & gap & ~skin & nd.binary_dilation(skin & gap, iterations=9) & ~nd.binary_erosion(nd.binary_opening(m & gap & ~skin, iterations=9), iterations=1); f = nd.distance_transform_edt(~(m & gap & skin & (L[..., 0] > 70)), return_indices=True)[1]; a = a.copy(); a[g] = a[f[0], f[1]][g]; return a
def area(shape, *pts): i = Image.new('1', (shape[1], shape[0])); ImageDraw.Draw(i).polygon(list(pts), fill=1); return np.array(i)
def box(shape, x0, y0, x1, y1): b = np.zeros(shape[:2], bool); b[max(0, y0):y1, max(0, x0):x1] = True; return b
def ramped(a, q, to, spread=(4, 96)):
    """One material in other colours: as light and dark as it was."""
    if not q.any(): return a
    L = cie(a)[..., 0]; r = cie(np.array([hexc(c)[:3] for c in to.split()], float)); lo, hi = np.percentile(L[q], spread); v = np.clip((L[q] - lo) / max(hi - lo, 1), 0, 1) * (len(r) - 1); i = np.floor(v).astype(int).clip(0, len(r) - 2); f = (v - i)[:, None]
    a = a.copy(); a[q] = unlab(r[i] * (1 - f) + r[i + 1] * f); return a
def unlab(l):
    return np.clip(lab2rgb(np.asarray(l, float).reshape(-1, 1, 3)).reshape(np.asarray(l).shape) * 255, 0, 255)
def put(a, m, b, k, dx, dy):
    """A piece of one drawing on another."""
    ys, xs = np.where(k); y, x = ys + dy, xs + dx; ok = (y >= 0) & (y < a.shape[0]) & (x >= 0) & (x < a.shape[1]); a[y[ok], x[ok]] = b[ys[ok], xs[ok]]; m[y[ok], x[ok]] = True
def turned(a, k, deg, at, to):
    """A piece turned round a joint: returns a drawing the same size."""
    import math; h, w = k.shape; Y, X = np.mgrid[:h, :w]; r = math.radians(deg); dy, dx = Y - to[1], X - to[0]; sx = at[0] + dx * math.cos(r) + dy * math.sin(r); sy = at[1] - dx * math.sin(r) + dy * math.cos(r); ix, iy = np.round(sx).astype(int), np.round(sy).astype(int)
    ok = (ix >= 0) & (ix < w) & (iy >= 0) & (iy < h); q = ok & k[iy.clip(0, h - 1), ix.clip(0, w - 1)]; return a[iy.clip(0, h - 1), ix.clip(0, w - 1)], q
PAD = 50
def pad(a, m): return np.pad(a, ((PAD, PAD), (PAD, PAD), (0, 0))), np.pad(m, PAD)
def edit(kind, who, a, m):
    """What isn't theirs goes; what the artist didn't draw is put together from what he did."""
    s = m.shape; k = (kind, who); a = a.copy(); m = m.copy(); L = cie(a); h = hue(L); c = np.hypot(L[..., 1], L[..., 2])
    if who in ('smith',): m &= ~box(s, 303, 0, 400, 235)
    if who == 'bard': m &= ~area(s, (262, 0), (325, 0), (325, 235), (290, 235), (285, 205), (262, 150))
    if k == ('fight', 'wizard'): m &= ~box(s, 672, 0, 720, 110)
    if k == ('fight', 'baker'): m &= ~box(s, 385, 540, 460, 850)
    if k == ('fight', 'cook'): m &= ~box(s, 385, 440, 470, 700) & ~area(s, (296, 262), (332, 236), (350, 215), (465, 215), (465, 445), (330, 445), (296, 400))
    if k == ('fight', 'cook'):
        a = plain(a, m, h, L, area(s, (166, 398), (200, 388), (236, 400), (282, 418), (290, 448), (262, 448), (236, 436), (200, 432), (172, 440)))
        y, x = np.mgrid[:s[0], :s[1]]; lace_ = m & ((h < 12) & (h > -60)) & (c > 12); fx = (x > 282) & (y < 175) | (x > 300) & (y < 295) if kind == 'fight' else x < 0; a = ramped(a, lace_ & ~fx, '1c0a12 481824 7c2838 a84452 cc6c70')
        m &= ~area(s, (285, 78), (420, 78), (420, 163), (388, 166), (350, 178), (334, 197), (285, 197)) ; fire = m & (area(s, (285, 78), (412, 78), (412, 163), (385, 163), (345, 176), (330, 197), (285, 197)) | box(s, 332, 222, 440, 292)) & (L[..., 0] > 40) if kind == 'fight' else 0 * m > 0; a = ramped(a, fire, 'b8641c e8a02c ffd45c fff4b8')
    if who == 'pip': y = np.arange(s[0])[:, None]; m &= ~(box(s, 0, 0, 40, 130) if kind == 'side' else box(s, 0, 0, 1, 1)); m &= ~((L[..., 0] < 13) & (c < 9) & (y > SRC[k][4] - 30))      # a neighbour, and the painted shadow
    if who == 'her' and kind == 'side': m &= ~((L[..., 0] < 19) & (c < 6) & (np.arange(s[0])[:, None] > 925))
    if who == 'him': sole = m & (c < 11) & (L[..., 0] > 12) & (L[..., 0] < 55) & (np.arange(s[0])[:, None] > SRC[k][4] - (150 if kind == 'side' else 110)) & (h < 0) ; a = ramped(a, sole, '1c100c 3a2216 5a3a24')
    if k == ('fight', 'knight'): ft = area(s, (356, 640), (430, 640), (432, 690), (412, 744), (328, 744), (328, 715), (366, 690)); m |= nd.binary_fill_holes(nd.binary_closing(m & ft, iterations=9)) & ft
    if k == ('fight', 'him'): m &= ~((np.arange(s[0])[:, None] > 520) & ~nd.binary_opening(m, iterations=5)); l_ = nd.binary_opening(m, iterations=3); m &= l_ | ~(box(s, 40, 380, 200, 530))
    if k == ('side', 'cook'):                                 # garters off, plain stockings, and only the book and the heart in the air
        l_, k_ = nd.label(nd.binary_dilation(m, iterations=1)); n = nd.sum(m, l_, range(1, k_ + 1)); m &= np.isin(l_, [j + 1 for j in range(k_) if n[j] > 1500])
        a = plain(a, m, h, L, area(s, (212, 640), (224, 632), (262, 624), (300, 622), (356, 636), (372, 640), (372, 690), (330, 678), (238, 676), (212, 668)))
    if k == ('fight', 'her'):                                 # her leap from the waist up, on two firm feet
        b, bm = source_of('113', (1500, 380, 1792, 1050)); leg = bm & area(bm.shape, (106, 414), (182, 414), (178, 490), (196, 496), (196, 520), (186, 535), (180, 585), (192, 610), (190, 656), (100, 656), (98, 638), (140, 610), (146, 585), (138, 532), (124, 530), (124, 500), (108, 490)); knee = leg & (np.arange(bm.shape[0])[:, None] < 531)
        r, rm = source_of('110', (1090, 590, 1310, 860)); back = rm & area(rm.shape, (104, 130), (150, 126), (168, 165), (206, 203), (206, 228), (188, 224), (177, 215), (179, 257), (137, 257), (137, 245), (149, 235), (149, 205), (118, 170))
        m &= area(s, (30, 150), (120, 20), (270, 20), (300, 88), (345, 100), (350, 133), (420, 133), (420, 262), (412, 330), (345, 384), (328, 392), (262, 402), (232, 408), (160, 392), (150, 330), (130, 260), (108, 296), (50, 296), (40, 270))
        body, bmask = a.copy(), m.copy(); a, m = a * 0, m & False
        big = lambda v: np.pad(v, ((0, 60), (0, 200)) + ((0, 0),) * (v.ndim - 2)); far_ = np.array([.86, .74, .68])
        def on(lay_, q, dim): hh, w = min(s[0], q.shape[0]), min(s[1], q.shape[1]); q = q[:hh, :w]; a[:hh, :w][q] = lay_[:hh, :w][q] * dim; m[:hh, :w] |= q
        put(a, m, r * far_, back, 372 - 126, 494 - 131); on(*turned(big(b), big(knee), -25, (146, 414), (318, 384)), far_); on(*turned(big(b), big(leg), 7, (146, 414), (262, 386)), 1.)
        a[bmask] = body[bmask]; m |= bmask
    if k == ('fight', 'becalyn'):                             # her near arm lifted from the shoulder, the wide sleeve hanging from it
        m &= ~box(s, 368, 0, 500, 800) & ~box(s, 0, 0, 78, 800); arm = m & area(s, (194, 232), (248, 232), (242, 300), (250, 370), (276, 445), (268, 466), (226, 452), (216, 476), (190, 474), (172, 450), (176, 428), (156, 422), (168, 398), (184, 330), (188, 280)); Y_, X_ = np.mgrid[:s[0], :s[1]]
        up_, q = turned(a, arm, 60, (214, 250), (214, 250)); wide = nd.binary_dilation(arm, iterations=5) & m & (Y_ > 258); clear = m & ~wide & (L[..., 0] > 27) & nd.binary_erosion(m, iterations=4); hairy = X_ > 232 + (Y_ - 260) * .06
        for part, src in ((wide & hairy, clear & (h < 75) & (h > 20) & (X_ > 225)), (wide & ~hairy, 0)):
            f = nd.distance_transform_edt(~src, return_indices=True)[1] if part is not src and not np.isscalar(src) else (np.clip(Y_ + 205 - (Y_ - 258) // 3, 0, s[0] - 1), np.clip(X_ + 14, 0, s[1] - 1)); a[part] = a[f[0], f[1]][part]
        a[q] = up_[q]; m |= q
    if k == ('fight', 'lamp'):
        y, x = np.mgrid[:s[0], :s[1]]; glow = (x < 150) & (y < 330); keep = area(s, (68, 78), (125, 78), (152, 100), (152, 185), (136, 185), (134, 140), (106, 112), (108, 126), (100, 133), (106, 140), (121, 150), (121, 160), (117, 166), (117, 208), (121, 214), (110, 220), (119, 228), (116, 236), (60, 236), (57, 228), (66, 220), (56, 214), (60, 208), (60, 166), (55, 160), (55, 150), (72, 140), (76, 130), (68, 112)); m &= ~glow | keep; m &= ~(box(s, 122, 140, 160, 330) & (h > 120) & (h < 230) & (x < 138))
    if k == ('fight', 'smith'):
        arm = m & (area(s, (38, 305), (112, 312), (106, 375), (103, 410), (122, 440), (150, 470), (165, 446), (196, 446), (216, 466), (202, 512), (196, 525), (178, 524), (170, 552), (146, 556), (124, 545), (128, 522), (146, 500), (100, 478), (60, 476), (8, 418), (8, 394), (40, 398), (40, 360)))
        ink = a.copy(); hole = arm & area(s, (118, 380), (222, 380), (222, 520), (190, 545), (178, 590), (90, 590), (100, 500), (118, 470))
        apron = area(s, (153, 380), (222, 380), (222, 512), (200, 516), (156, 470)); leg = hole & ~apron; f = nd.distance_transform_edt(~(m & ~arm & (box(s, 160, 380, 300, 515))), return_indices=True)[1]; ink[hole & apron] = a[f[0], f[1]][hole & apron]
        g = np.array(hexc('2c2a30')[:3], float); y, x = np.mgrid[:s[0], :s[1]]; fold = 7 * np.sin((x * .5 + y) / 13.) ; ink[leg] = (g + fold[..., None] + (x[..., None] - 150) * -.12)[leg]
        a = ink; m = (m & ~arm) | hole; e = a.copy(); 
        up, q = turned(source('side', 'smith', False)[0], arm, -164, (76, 318), (72, 318)); a[q] = up[q]; m |= q
        cuff = area(s, (36, 268), (122, 284), (120, 322), (70, 318), (36, 306)); a[cuff & source('side', 'smith', False)[1]] = e[cuff & source('side', 'smith', False)[1]]
    if k == ('fight', 'bard'):
        y, x = np.mgrid[:s[0], :s[1]]; t = np.clip((y - 440) / 280, 0, 1) ** 1.1; right = x > 157; sx = x - np.where(right, 34, -22) * t + np.clip((440 - y) / 440, 0, 1) * -26; ix = np.round(sx).astype(int); cross = (ix > 157) != right; ok = (ix >= 0) & (ix < s[1]) & ~((y > 455) & cross); ix = ix.clip(0, s[1] - 1); a, m = a[y, ix], m[y, ix] & ok
    return a, m
def fit(kind, who, scale=1.):
    """Where every dot looks on the sheet: head and body each at its own size, joined softly at the neck."""
    n, b, crown, chin, sole, cx, fl = SRC[kind, who]; w0 = b[2] - b[0]; cx, chin, crown, sole = cx + PAD, chin + PAD, crown + PAD, sole + PAD; H = TALL[who] * scale; h = HEAD[who] * scale; body = H - h
    ph = (chin - crown) / h; pb = (sole - chin) * BENT.get((kind, who), 1.) / body
    up = int(30 * scale * 1.25) + 4; rows = up + int(np.ceil(body * (sole - chin) / ((sole - chin) * BENT.get((kind, who), 1.)))) + 6; u = (np.arange(rows * N) + .5) / N - up   # 0 is the chin
    t = np.clip(u / (.3 * h), 0, 1); t = t * t * (3 - 2 * t); p = ph + (pb - ph) * t; step = p / N; o = int(up * N); y = np.cumsum(step); y = y - y[o] + chin
    half = int(np.ceil(max(cx, w0 + 2 * PAD - cx) / min(ph, pb))) + 3; v = (np.arange(2 * half * N) + .5) / N - half; x = cx + v[None] * p[:, None] * (-1 if fl else 1)
    return np.repeat(y[:, None], x.shape[1], 1), x, up, half
def dots(kind, who, scale=1., k=46, art=None, shift=(0, 0), soft=.42, dark=1.14):
    a, m = art or source(kind, who); y, x, up, half = fit(kind, who, scale); dy, dx = shift
    iy = np.round(y).astype(int); ix = np.round(x).astype(int); inside = (iy >= 0) & (iy < a.shape[0]) & (ix >= 0) & (ix < a.shape[1]); iy = iy.clip(0, a.shape[0] - 1); ix = ix.clip(0, a.shape[1] - 1)
    P = a[iy, ix]; M = m[iy, ix] & inside; cols, near = few(P[M], k); K = len(cols); L = cie(cols)[:, 0]; ids = np.full(M.shape, K); ids[M] = near
    n = 3 * N; g = np.exp(-((np.arange(n) + .5) / N - 1.5) ** 2 / soft ** 2); h, w = M.shape[0] // N, M.shape[1] // N; V = np.zeros((h, w, K + 1))
    for c in np.unique(ids): q = nd.convolve1d(nd.convolve1d((ids == c).astype(float), g, 0, mode='nearest'), g, 1, mode='nearest'); V[..., c] = q[N // 2::N, N // 2::N][:h, :w]
    V /= g.sum() ** 2; V[..., :K] *= np.where(L < 34, dark, 1.); empty = V[..., K]; pick = V[..., :K].argmax(-1); o = np.zeros((h, w, 4), np.uint8); s = empty < .5; o[s, :3] = np.round(cols[pick[s]]); o[s, 3] = 255
    return tidy(o), up, half
# ---- one hand: colour, light and line
CHEEK = {('fight', 'her'): (82, 15, 44), 'her': (85, 14, 26), 'him': (85, 10, 45), 'becalyn': (89, 6, 29), 'smith': (82, 14, 45), 'bard': (88, 6, 34), 'cook': (84, 14, 31), 'lamp': (90, 5, 21), 'baker': (88, 7, 29), 'wizard': (85, 16, 24), 'maid': (87, 9, 30), 'knight': (84, 13, 31), 'queen': (85, 13, 29), 'pip': (85, 9, 40)}   # how the sheet has them; most of the way to the shared skin, not all of it
SKIN = {'fair': (88, 8, 25), 'warm': (84, 14, 32), 'tan': (79, 17, 35)}
WEARS = {'her': 'warm', 'him': 'warm', 'becalyn': 'fair', 'smith': 'tan', 'bard': 'fair', 'cook': 'warm', 'lamp': 'fair', 'baker': 'fair', 'wizard': 'fair', 'maid': 'fair', 'knight': 'warm', 'queen': 'fair', 'pip': 'warm'}
def smooth(v, a, b): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def grade(o, who, kind='side'):
    """Every sheet was painted under its own lamp: warm tones slide until the skin is one of the three."""
    L = cie(o[..., :3]); h = hue(L); d = np.array(SKIN[WEARS[who]], float) - np.array(CHEEK.get((kind, who)) or CHEEK[who], float); w = smooth(L[..., 0], 25, 70) * smooth(h, 10, 30) * (1 - smooth(h, 92, 108)); L += .6 * d[None, None] * w[..., None]; cr = smooth(L[..., 0], 66, 82) * smooth(h, 76, 86) * (np.hypot(L[..., 1], L[..., 2]) < 46); L[..., 2] *= 1 - .3 * cr      # white cloth is white
    if who == 'wizard': q = (h < -40) & (L[..., 0] < 60); L[q] *= (1, .5, .8); L[..., 0][q] = L[..., 0][q] * 1.12 + 2          # his blue was the loudest thing in the row
    o = o.copy(); o[..., :3] = np.round(unlab(L)); return o
def form(m, R):
    """How each dot faces the light from the upper left: from 1 (towards it) to -1."""
    d = nd.distance_transform_edt(np.pad(m, 1))[1:-1, 1:-1].clip(0, R) / R; z = np.sqrt(1 - (1 - d) ** 2) * R; z = nd.gaussian_filter(z, R / 5); gy, gx = np.gradient(z); k = np.sqrt(gx ** 2 + gy ** 2 + 1); n = np.stack([-gx / k, -gy / k, 1 / k], -1); l = np.array([-.62, -.5, .6]); return (n @ (l / np.linalg.norm(l)) - .6 / np.linalg.norm(l)) * m
def light(o, R, much=9., hold=None):
    m = o[..., 3] > 0; f = nd.gaussian_filter(form(m, R), .8); f = np.round(np.clip(f * 1.5, -1, 1) * 2) / 2; L = cie(o[..., :3]); w = smooth(L[..., 0], 8, 30) * (1 if hold is None else ~hold)
    s = np.where(f < 0, f, f * .6) * w; h = hue(L); skin = smooth(h, 34, 44) * (1 - smooth(h, 84, 94)) * smooth(L[..., 0], 55, 68); s = s * (1 - .45 * skin); was = L[..., 0].copy(); L[..., 0] = np.where(s > 0, np.minimum(was + much * s, np.maximum(was, 93)), was + much * s); L[..., 1] += np.where(s < 0, -7 * s * skin, 0); L[..., 2] += np.where(s < 0, 6 * s * (1 - skin), 2 * s); o = o.copy(); o[..., :3] = np.round(unlab(L)); return o
def sides(o, R):
    """How much lighter the side towards the light is, comparing each colour only with itself."""
    m = o[..., 3] > 0; L = cie(o[..., :3]); c = np.hypot(L[..., 1], L[..., 2]); g = np.where(c < 8, -1, np.round((hue(L) % 360) / 16) * 10 + np.round(c / 14)); f = nd.gaussian_filter(form(m, R), .8); a = nd.binary_erosion(m, iterations=2) & (L[..., 0] > 14); s = n = 0
    for k in np.unique(g[a]):
        q = a & (g == k); x, y = L[q & (f > .2)][:, 0], L[q & (f < -.2)][:, 0]
        if min(len(x), len(y)) > 12: w = min(len(x), len(y)); s += w * (x.mean() - y.mean()); n += w
    return s / max(n, 1)
def line(o, lit=25., dark=13., over=30.):
    """One dark dot all round, in the colour of what it goes round; a step lighter where the light falls. Where the artist's own line is there it's only brought to the same dark."""
    o = np.pad(o, ((1, 1), (1, 1), (0, 0))); m = o[..., 3] > 0; L = cie(o[..., :3]); four = [[0, 1, 0], [1, 1, 1], [0, 1, 0]]; ring = m & ~nd.binary_erosion(m, four); dk = ring & (L[..., 0] < over); add = nd.binary_dilation(ring & ~dk, four) & ~m
    H, W = m.shape; Y, X = np.mgrid[:H, :W]; inner = m & ~dk; i = nd.distance_transform_edt(~inner, return_indices=True)[1]; src = L[i[0], i[1]]; c = np.hypot(src[..., 1], src[..., 2]) + 1e-6; cc = np.clip(c * .55, 5, 22)
    b = nd.gaussian_filter(m.astype(float), 2.2); gy, gx = np.gradient(b); side = (gx * .62 + gy * .5) > .035; tone = np.where(side, lit, dark); q = dk | add; new = np.stack([tone, src[..., 1] / c * cc, src[..., 2] / c * cc], -1); o[..., :3][q] = np.round(unlab(new))[q]; o[..., 3][q] = 255; return o, q
# ---- faces: one build for each size, set by hand for each person
TONES = {'fair': 'fff0dc f8d8b8 e8b08c c47c60 f0a48c c8544c', 'warm': 'ffe4c0 f4c498 dc9868 b0643c e88c6c b84840', 'tan': 'fcd4a0 e8b080 c88050 984c30 d87854 9c3c34'}  # light, middle, shade, deep, cheek, lip
EYES = {'her': '241410 7c4014 dc9c40', 'him': '241410 7c4014 dc9c40', 'becalyn': '20140e 2e5a38 6ca058', 'smith': '1c0e12 40301c 86683c', 'bard': '24140e 1c5c58 40a898', 'cook': '2c0e12 6c3014 bc7030', 'lamp': '24202e 1c6060 5cb4a8', 'baker': '2a160e 643414 b06c30', 'wizard': '0e0e16 7c1c14 dc4c2c', 'maid': '24140e 6c3414 b87838', 'knight': '1c1412 3c3028 7c6c58', 'queen': '1c1418 443c44 8c8488', 'pip': '20120e 6c3414 c07c34'}
#        90 dots:  left eye (x, wide), right eye, row of the lash, skin from and to, nose, mouth (x, wide, row, what kind), brow (rows above the lash) ; x from the middle of the head, rows up from the chin
FACE = {
        ('side', 'smith'): ((-1, 3), (4, 2), -7, (-3, 4), (4, -4), (1, 3, -2, 'flat'), 2),
        ('side', 'bard'): ((-4, 2), (0, 3), -9, (-4, 4), (-2, -6), (-2, 3, -4, 'laugh'), 2), 
        ('side', 'lamp'): ((-4, 3), (2, 3), -7, (-4, 4), (1, -4), (0, 2, -2, 'smile'), 0), ('side', 'baker'): ((-2, 3), (3, 2), -7, (-3, 4), (2, -4), (0, 3, -2, 'laugh'), 0),
        ('side', 'wizard'): ((-1, 3), (4, 2), -7, (-3, 5), (4, -4), (1, 3, -2, 'smirk'), 2), 
        
        ('fight', 'smith'): ((-1, 3), (4, 2), -7, (-3, 4), (4, -4), (1, 3, -2, 'flat'), 2),
        ('fight', 'bard'): ((-2, 2), (2, 3), -9, (-2, 6), (0, -6), (0, 3, -4, 'laugh'), 2), ('fight', 'cook'): ((1, 3), (6, 2), -8, (0, 7), (6, -5), (4, 2, -3, 'lips'), 2),
        ('fight', 'lamp'): ((-5, 3), (1, 3), -7, (-5, 3), (-1, -4), (-2, 2, -2, 'smile'), 0), ('fight', 'baker'): ((1, 3), (6, 2), -7, (0, 7), (5, -4), (3, 3, -2, 'laugh'), 0),
        ('fight', 'wizard'): ((-2, 3), (2, 1), -7, (-4, 2), (2, -4), (-1, 3, -2, 'smirk'), 2), 
        
        ('near', 'smith'): ((-2, 4), (4, 3), -10, (-4, 6), (5, -6), (1, 4, -4, 'flat'), 2),
        ('near', 'bard'): ((-5, 3), (0, 4), -12, (-5, 6), (-2, -8), (-3, 4, -5, 'laugh'), 2), 
        ('near', 'lamp'): ((-4, 4), (4, 4), -9, (-4, 7), (2, -5), (1, 3, -3, 'smile'), 0), ('near', 'baker'): ((-1, 4), (6, 3), -9, (-2, 8), (4, -6), (2, 3, -4, 'laugh'), 0),
        ('near', 'wizard'): ((-2, 4), (4, 3), -10, (-3, 7), (5, -6), (1, 4, -4, 'smirk'), 2), }
# faces set dot by dot: first column (from the middle of the head), first row (up from the chin), then the rows. K D I the eye, W its white, m t d skin from light to deep, c cheek, r L lips, b brow, g v n greys
PATCH = {
('side', 'wizard'): (-3, -9, 'mmmmmmmm bbbmmmbb mmbmmbmm KKKmmKKm WDImmDIm mmmmtmmt mmmddmmt .mmmmtt.'),
('fight', 'bard'): (-3, -10, '..bbmmmbbb .mmmmmmmmm .KKKmmKKK. .WDDmmDDW. .mIImmIIm. cmmmmtmmmc .mWWWWWmm. .mmrrrmmm. ..mmmmmm..'),
('fight', 'lamp'): (-5, -8, '.mmmmmmm. KKKmmmKKm .DDmmmDDK .DImmmDIm cmmmtmmmc .mmmmmmm. ..mmccmm.'),
('side', 'her'): (-4, -8, '.mmmmmmmm .KKmmmKKm KDDmmmDDK .DImmmDI. .cmmmtmmcm ..mmmmmmm. ...mmrrm..'),
('side', 'him'): (-5, -9, '....mmbbb. KKKmmmKKKm WDDmmmDDWm mttmmmttmm mmmmtmmmmm cmmmmmmmcm mmmmmmmdm. .mmmdddmm.'),
('side', 'becalyn'): (-5, -8, '..KKmmmKK.. .KDDmmmDDK. .WDDmmmDDW. .mIImmmIIm. mcmmmtmmmcm .mmmmmmmmm. ..mmmrrmm..'),
('side', 'cook'): (-4, -9, '..bb....b .KKKmmmKK .WDDmmmDW .mIImmmIm .mmmmmtm. .cmmmmmm. ..mmmmLLm ...mmmLLm'),
('side', 'knight'): (-4, -8, 'gggmmgggm mKKmmmKKm mtDmmmDtm mcmmtmmcm .vvvgvvv. vvvqqqvvv'),
('side', 'queen'): (-4, -9, 'mmmmmmmmm mmmmmmmmm mKKmmmKKm KDDmmmDDK mttmmmttm mmmtmmmmm cmmmmmmc. ..mLLmmm.'),
('side', 'maid'): (-4, -8, '....mKKm KKmmmDDK DDmmmIIm IImtmmmm mcmmmmmc mmmmmdm. .mrrrmm.'),
('side', 'pip'): (-4, -10, '.....bbb. bbbmmmmm. .KKmmKKmm .DWmmDWmm .DDmmDDmm .IImmIIcm cmmtmmmcm mmdmmmdmm .mmdddmm.'),
('side', 'bard'): (-5, -10, '..bbmmmbbb .mmmmmmmmm .KKKmmKKK. .WDDmmDDW. .mIImmIIm. cmmmmtmmmc .mWWWWWmm. .mmrrrmmm. ..mmmmmm..'),
('fight', 'bard'): (-3, -11, '.bb..bbb.. .......... .KKmmKKKm. WDDmmDDWm. mIImmIImm. mmmtmmmmm. cmmmmmmmc. .mdWWWdmm. .mmrrrmmm. ..mmmmmm..'),
('near', 'bard'): (-6, -14, '..bbb..bbb... ............. ..KKKmmKKK... ..WDDmmDDW... ..mDDmmDDm... ..mIImmIIm... .mmmmmmmmmm.. .mmmmtmmmmm.. .ccmmmmmmcc.. ..mdWWWWdmm.. ..mmrrrrmmm.. ...mmmmmmm...'),
('side', 'lamp'): (-4, -8, '.mmmmmmm. KKKmmmKKm .DDmmmDDK .DImmmDIm cmmmtmmmc .mmmmmmm. ..mmccmm.'),
('fight', 'lamp'): (-5, -7, '.KKmmmKKm. KDDmmmDDKm .IImmmIIm. .cmmmtmmcm ..mmmmmdm. ..mmrrmm..'),
('fight', 'cook'): (0, -8, '.KKKmmKKm KWDDmmDWm .mIImmIm. .mmmmmm.. .cmmmmt.. ..mmmLLm. ...mmLL..'),
('fight', 'her'): (3, -9, 'tMMMMt MbbbMt MKKKMM KWDDMM MWDDMM tMIIMM cMMMMM tcMMdd'),
('fight', 'him'): (0, -10, 'mbbbb mmmmm mKKKm mWDDm mmIIm mmmmm cmmmm mmmdd'),
('fight', 'becalyn'): (1, -8, 'mKKKKmm mWDDmmm mmDDmmm mmIImmm cmmmmmm mmmmmrr mmmmmm.'),
('fight', 'knight'): (-3, -8, 'mgggg mmKKm mttDm mmmmm'),
('fight', 'queen'): (3, -11, 'mnnnm mmmmm KKKmm WDDmm mDDmm mmmmm cmmmm mmmLL mmmmm'),
('fight', 'maid'): (0, -8, 'mKKKm mWDDm mmDDm mmIIm cmmmm mmmrr mmmmm'),
('fight', 'pip'): (3, -9, 'mbbbmm mKKKmm mDWDmm mDDDmm mmIImm cmmmmm mmmmmd mmmddm'),
('near', 'her'): (-5, -10, '.........mmmm. ..KKtmmmmtKKm. .KWDWmmmmWDWK. .WDImmmmmmDIW. ..IImmmmmmII.. .mmmmmmmmmmmm. ..cmmmmtmmmcm. ..ccmmmmmmcc.. ...mmmrrrmm...'),
('near', 'him'): (-6, -12, '......bbbb... bbbbmmmmmmmmm mKKKmmmmKKKKm KWDDmmmmDDWKm mWDDmmmmDDWmm mmIImmmmIImmm mmmmmmmmmmmmm ccmmmtmmmmccm mmmmmttmmmmmm mmmmmmmmdmmm. .mmmddddmmmm.'),
('near', 'becalyn'): (-6, -9, '..KKtmmmtKK.. .KWDWmmmWDWK. mWDImmmmmDIWm mmIImmmmmIImm mmmmmmmmmmmmm mccmmmtmmmccm .mmmmmmmmdmm. ..mmmmrrrmm..'),
('near', 'cook'): (-4, -12, '.bbb....bb .......... .KKKKmmmKK .KWDDmmmDW ..mIImmmIm ..tttmmmtm ...mmmmtm. .ccmmmmtm. ..mmmmmLL. ..mmmmLLL. ...mmmmLL.'),
('near', 'knight'): (-5, -10, 'gggmmmmgggg. .KKKmmmKKK.. .tWDmmmDWt.. .mttmmmttm.. mmmmttmmmmm. .cmmcctmmcm. .vvvvvvvvvv. vvvgqqqgvvv.'),
('near', 'queen'): (-6, -11, '..ggg..ggg.. mmmmmmmmmmmm mmKKtmmtKKmm mKWDWmmWDWKm mmDImmmmDImm mmttmmmmttmm mmmmmtmmmmmm .ccmmmmmmcc. ..mmmmmmmmm. ...mdLLdmm..'),
('near', 'maid'): (-5, -10, '......mmmm mKKtmmtKKm KWDWmmWDWK WDImmmmDIW mIImmmmIIm mmmmtmmmmm cmmmmmmmcc mmmmmmdmm. .mmrrrmmm.'),
('near', 'pip'): (-6, -12, '.......bbbb.. ............. .KKKmmmKKK... KDWDmmmDWDK.. WDDDmmmDDDWm. mIIImmmIIImm. mmmmmmmmmmmmm mmmmmtmmmmmmm cmmmmmmmmmcc. mmmdmmmmmdmm. ..mmdddddmmm.')}
FAREYES = {'her': ((-3, 2), (3, 2)), 'him': ((-4, 2), (1, 2)), 'becalyn': ((-3, 2), (2, 2)), 'cook': ((-3, 3), (3, 1)), 'knight': ((-3, 2), (2, 2)), 'queen': ((-3, 2), (1, 2)), 'maid': ((-4, 2), (1, 2)), 'pip': ((-4, 3), (1, 3))}
BROW = {'wizard': '14141e', 'bard': '9c4c1c', 'her': 'b06c20', 'him': '9c5418', 'becalyn': '8c4c30', 'cook': '8c2c1c', 'maid': '7c4424', 'pip': '6c3418'}
def patch(o, kind, who, up, half): x0, y0, rows = PATCH[kind, who]; return write(o, rows, half + x0, up + y0, who)
def write(o, rows, X0, Y0, who):
    o = o.copy(); up, y0, half, x0 = Y0, 0, X0, 0; T = [hexc(c)[:3] for c in TONES[WEARS[who]].split()]; K, D, I = [hexc(c)[:3] for c in EYES[who].split()]
    C_ = dict(M=T[1], K=K, D=D, I=I, W=(255, 248, 238), m=T[1], t=T[2], d=T[3], c=T[4], r=T[5], L=hexc('a82c38')[:3], b=hexc(BROW.get(who, '5c4a44'))[:3], g=hexc('8c8480')[:3], v=hexc('c8bcb0')[:3], n=hexc('5c545c')[:3], q=hexc('4c4040')[:3])
    for j, r in enumerate(rows.split()):
        for i, ch in enumerate(r):
            if ch == 'm':                                    # the artist's own shading stays where it's clean skin
                l = cie(o[up + y0 + j, half + x0 + i][None, :3])[0]; h = np.degrees(np.arctan2(l[2], l[1]))
                if o[up + y0 + j, half + x0 + i, 3] and l[0] > 71 and 40 < h < 90 and np.hypot(l[1], l[2]) < 44: continue
            if ch != '.': o[up + y0 + j, half + x0 + i, :3] = C_[ch]; o[up + y0 + j, half + x0 + i, 3] = 255
    return o
WOMEN = ('her', 'becalyn', 'cook', 'lamp', 'baker', 'maid', 'queen')
def features(o, kind, who, up, half, scale=1.):
    big = scale > 1.2; k = ('near' if big else kind, who)
    if scale >= 1 and k in PATCH: return patch(o, *k, up, half)
    f = FACE.get(('near' if big else kind, who)) if scale >= 1 else None
    if scale < .6:                                          # far off a face is skin and two dark dots
        (lx, lw), (rx, rw) = FAREYES.get(who) or FACE['side', who][:2]; c = np.array(hexc(EYES[who].split()[0])[:3]); a = int(round((lx + lw / 2) * scale - .2)); b = max(a + 2, int(round((rx + rw / 2) * scale - .3)))
        o = o.copy(); T = [np.array(hexc(q)[:3]) for q in TONES[WEARS[who]].split()]
        for y in (up - 4, up - 3, up - 2): o[y, half + a:half + b + 1, :3] = T[1]
        o[up - 3, half + a, :3] = c; o[up - 3, half + b, :3] = c; return o
    if not f: return o
    o = o.copy(); H, W = o.shape[:2]; T = [np.array(hexc(c)[:3]) for c in TONES[WEARS[who]].split()]; K, D, I = [np.array(hexc(c)[:3]) for c in EYES[who].split()]; (lx, lw), (rx, rw), e, (x0, x1), nose, mouth, brow = f
    def dot(x, y, c):
        if 0 <= up + y < H and 0 <= half + x < W: o[up + y, half + x, :3] = c; o[up + y, half + x, 3] = 255
    hair = lambda x, y: cie(o[up + y, half + x][None, :3])[0]
    low = -3 if big else -2
    for y in range(e, low + 1):                             # the artist's own shading stays; what's left of eyes, nose and mouth smudged by the size goes
        a, b = x0 + max(0, y + 3), x1 - max(0, y + 4)
        for x in range(a, b + 1):
            l = hair(x, y); c = np.hypot(l[1], l[2]); hh = np.degrees(np.arctan2(l[2], l[1])); ok = l[0] > 70 and 38 < hh < 88 and c < 46
            if not ok and not (x in (a, b) and l[0] < 66 and y > e + 2): dot(x, y, T[2] if x >= b else T[1])
    for x in range(x0, x1 + 1):                              # what's left of the old eyes above the new ones
        for y in (e - 1, e - 2):
            if hair(x, y)[0] < 24: dot(x, y, o[up + y - 1, half + x, :3].copy() if hair(x, y - 1)[0] > 24 else (T[2] if not brow else T[1]))
    for x, w, left in ((lx, lw, 1), (rx, rw, 0)):           # the lash bends down to its outer end
        for i in range(w):
            end = i == 0 if left else i == w - 1; soft = w > 2 and end and who != 'wizard'; dot(x + i, e + (1 if soft else 0), K); soft and dot(x + i, e, T[1])
            if big and w == 4 and i == (3 if left else 0): dot(x + i, e, T[2])
    W_ = np.array([255, 248, 238])
    for (x, w), left in (((lx, lw), 1), ((rx, rw), 0)):    # iris: dark above, lighter below; the white shows on the outside
        if big:
            out = x if left else x + w - 1; a = x + 1 if left else x + w - 3; fem = who in WOMEN
            for yy, row in ((1, (D, D)), (2, (D, I)), (3, (I, I))): dot(a, e + yy, row[0]); dot(a + 1, e + yy, row[1])
            dot(a if left else a + 1, e + 1, W_) if fem else None
            dot(out, e + 2, W_)
            if w == 4: dot(x + 3 if left else x, e + 1, W_)
            continue
        a = x + 1 if w == 3 and left else x; dot(a, e + 1, D); w > 1 and dot(a + 1, e + 1, D); dot(a, e + 2, I); w > 1 and dot(a + 1, e + 2, I)
        if w == 3 and who not in WOMEN: dot(x if left else x + 2, e + 1, W_); dot(x if left else x + 2, e, K)
    if nose: dot(*nose, T[2]); big and dot(nose[0], nose[1] - 1, T[2])
    mx, mw, my, how = mouth
    if how == 'laugh':                                       # teeth, and the dark of the mouth under them
        for x in range(mx, mx + mw): dot(x, my, W_)
        for x in range(mx + (mw > 2 and not big), mx + mw - 1 + big * 0): dot(x, my + 1, T[5])
        if big: dot(mx - 1, my, T[3]); dot(mx + mw, my, T[3])
    elif how == 'lips':
        for x in range(mx, mx + mw): dot(x, my, np.array(hexc('a82c38')[:3])); big and dot(x, my + 1, T[4])
    else:
        for x in range(mx, mx + mw): dot(x, my, T[3])
        if how == 'smirk': dot(mx + mw, my - 1, T[3]); big and [dot(mx - 1, my, T[3]), dot(mx + mw + 1, my - 2, T[3])]
        if how == 'smile': dot(mx + mw, my - 1, T[2] if not big else T[3]); big and dot(mx - 1, my - 1, T[3])
    if how not in ('flat', 'smirk'): [dot(x, e + 4 + big, T[4]) for x in ((lx, lx + 1, rx + rw - 1, rx + rw - 2) if big else (lx, rx + rw - 1))]
    if brow:
        for x in range(lx, lx + lw): dot(x, e - brow + (1 if who == 'wizard' and x > lx + 1 else 0), K if who in ('smith', 'wizard') else D)
        for x in range(rx, rx + rw): dot(x, e - brow - 0, K if who in ('smith', 'wizard') else D)
    return o
def helmet(o, q, up, half, sc):
    """The old knight's helmet: a polished dome and a raised visor with slots, or it's taken for his hair."""
    o = o.copy(); H, W = o.shape[:2]; Y, X = np.mgrid[:H, :W]; x, y = (X - half) / sc, (Y - up) / sc; L = cie(o[..., :3]); m = (o[..., 3] > 0) & ~q & (y < -9.4) & (x > -8) & (x < 9.5) & (np.hypot(L[..., 1], L[..., 2]) < 16)
    v = .56 + .5 * (-(x - 1.5) * .62 - (y + 11) * .55) / 9.5; r = np.array([hexc(c)[:3] for c in '3c3a44 65616a 8f8a90 b6afb2 dcd4d0 f8f0e8'.split()]); o[..., :3][m] = r[np.clip((v * 6).astype(int), 0, 5)][m]
    def bar(x0, x1, y0, y1, c): k = m & (X >= half + int(round(x0 * sc))) & (X <= half + int(round(x1 * sc))) & (Y >= up + int(round(y0 * sc))) & (Y <= up + int(round(y1 * sc))); o[..., :3][k] = hexc(c)[:3]
    bar(-6, 5, -14, -14, '3c3a44'); bar(-6, 5, -10, -10, 'dcd4d0') ; 
    for a in (-4, -2, 0, 2): bar(a, a, -12.6, -11, '24222c')
    return o
GOLD = ['..a..', '.bab.', 'aabaa', '.aba.', 'b...b']; HEART = ['.kk.kk.', 'kabkaak', 'kaaaaak', '.kaaak.', '..kak..', '...k...']
def full(kind, who, scale=1.):
    o, up, half, q = base(kind, who, scale)
    if (kind, who) == ('side', 'knight') and scale >= 1: o = helmet(o, q, up, half, scale)
    if who == 'cook' and scale == 1:
        stamp(o, GOLD, half - (11 if kind == 'side' else 8), up - (17 if kind == 'side' else 16), dict(a='ffd45c', b='c8801c'))
        if kind == 'side': o[up - 12:up - 3, half + 7:half + 18] = 0; stamp(o, HEART, half + 8, up - 11, dict(k='6c1430', a='e8587c', b='ffc0cc'))
    return features(o, kind, who, up, half, scale), up, half, q
PAL = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'charsys-colours.json')
def snap(o, cols, q=None):
    L = cie(o[..., :3]); m = (o[..., 3] > 0) & (True if q is None else q); P = cie(np.array(cols, float)); d = ((L[m][:, None] - P[None]) ** 2 * np.array([1., 1.25, 1.25])).sum(-1); o = o.copy(); o[..., :3][m] = np.array(cols)[d.argmin(1)]; return o
# ---- light and magic: drawn on the dots, only in the fight poses
BOOK = ['...a.....b...a..', '.....a..bcb.....', '..b....abcba..a.', '....a..bccb.....', '.kk....abba..kk.', 'kwwkkk.kbbk.kkwk', 'kwwwwwkkwkkwwwwk', 'kvwwwwwwkwwwwwvk', 'kvvvwwwwkwwwvvvk', 'kvavvvvwkwvvvavk', '.kkvvvvvkvvvvkk.', '...kkkvvkvvkk...', '......kkkkk.....']
STAR = ['....a....', '....a....', '...aba...', '..abcba..', 'aabccca aa'.replace(' ', '')[:9], '..abcba..', '...aba...', '....a....', '....a....']; PLUS = ['.a.', 'aba', '.a.']; NOTE = ['..kkkk.', '..kaak.', '..kakkk', '..kak..', 'kkkak..', 'kaaak..', 'kaaak..', '.kkk...']
def stamp(o, rows, x, y, ink):
    for j, r in enumerate(rows):
        for i, ch in enumerate(r):
            if ch in ink and 0 <= y + j < o.shape[0] and 0 <= x + i < o.shape[1]: o[y + j, x + i] = hexc(ink[ch])
def magic(o, who, up):
    o = np.pad(o, ((0, 0), (0, 16), (0, 0))); m = o[..., 3] > 0; xs = np.where(m.any(0))[0]; r = xs.max(); top = lambda x0, x1: int(np.where(m[:, x0:x1].any(1))[0].min()); G = dict(a='e8a02c', b='ffd45c', c='fffaf0')
    if who == 'becalyn': t = top(r - 9, r - 1); stamp(o, STAR, r - 9, t - 12, G); stamp(o, PLUS, r - 14, t - 6, dict(a='ffd45c', b='fffaf0')); stamp(o, PLUS, r + 1, t - 14, dict(a='ffd45c', b='fffaf0'))
    if who == 'bard': t = top(r - 8, r); stamp(o, NOTE, r - 5, t - 12, dict(k='4c2410', a='ffd45c')); stamp(o, NOTE, r + 4, t - 4, dict(k='4c2410', a='ffd45c'))
    if who == 'cook': stamp(o, HEART, r - 7, up - 11, dict(k='6c1430', a='e8587c', b='ffc0cc')); stamp(o, PLUS, r + 1, up - 15, dict(a='e8587c', b='ffc0cc')); stamp(o, PLUS, r - 11, up - 8, dict(a='e8587c', b='ffc0cc')); stamp(o, BOOK, r - 14, up + 9, dict(k='0c0e1c', w='f0d8a8', v='28346a', a='e8a02c', b='ffd45c', c='fffaf0'))
    if who == 'lamp': t = top(r - 8, r); [stamp(o, PLUS, r + dx, t + dy, dict(a='9ce0d4', b='fffaf0')) for dx, dy in ((3, -4), (5, 9), (1, 21))]
    return o
ALL = WHO + MORE
def learn(k=100):
    """The colours everybody shares: gathered from all of them in every size, once, and kept."""
    import json; from concurrent.futures import ProcessPoolExecutor as E
    with E(4) as ex: r = list(ex.map(full, ['side'] * 2 * len(ALL) + ['fight'] * len(ALL), ALL * 3, [1.] * len(ALL) + [NEAR] * len(ALL) + [1.] * len(ALL)))
    P = np.concatenate([o[o[..., 3] > 0][:, :3] for o, *_ in r]); u, n = np.unique(P, axis=0, return_counts=True); L = cie(u); w = n ** .55; rng = np.random.default_rng(5); i = [int(n.argmax())]
    while len(i) < k: d = np.sqrt(((L[:, None] - L[i][None]) ** 2).sum(-1).min(1)) * w; i.append(int(d.argmax()))
    c = L[i]
    for _ in range(40): near = ((L[:, None] - c[None]) ** 2).sum(-1).argmin(1); c = np.array([(L[near == j] * w[near == j, None]).sum(0) / w[near == j].sum() if (near == j).any() else c[j] for j in range(k)])
    must = [tuple(hexc(x)[:3]) for t in list(TONES.values()) + list(EYES.values()) for x in t.split()] + [(255, 248, 238), (168, 44, 56), (124, 36, 32)]; cols = [tuple(int(v) for v in np.round(q)) for q in unlab(c)]; F = cie(np.array(must, float)); C = cie(np.array(cols, float))
    cols = [q for q, d in zip(cols, np.sqrt(((C[:, None] - F[None]) ** 2).sum(-1)).min(1)) if d > 5]; keep = []
    for m in must:
        if all(np.sqrt(((cie(np.array([m], float)) - cie(np.array([q], float))) ** 2).sum()) > 4 for q in keep): keep.append(m)
    json.dump([list(q) for q in keep + cols], open(PAL, 'w')); print(len(keep), len(cols))
def specks(o, keep, near=13):
    """A dot on its own goes to whatever next door is most like it, unless it's a glint, an eye or part of the line."""
    o = o.copy()
    for _ in range(4):
        L = cie(o[..., :3]); m = o[..., 3] > 0; q = o.copy(); D = np.zeros(m.shape, int); sh = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]
        for s in sh: D += (np.abs(L - np.roll(L, s, (0, 1))).sum(-1) < 9) & np.roll(m, s, (0, 1))
        for y, x in zip(*np.where(m & (D == 0) & ~keep)):
            if not (0 < y < m.shape[0] - 1 and 0 < x < m.shape[1] - 1): continue
            r = [(np.sqrt(((L[y, x] - L[y + a, x + b]) ** 2).sum()), a, b) for a, b in sh if m[y + a, x + b]]
            if len(r) > 5 and min(r)[0] < (30 if L[y, x, 0] > 84 else 52): _, a, b = min(r); q[y, x] = o[y + a, x + b]
        o = q
    return o
def final(kind, who, scale=1., fx=True):
    import json; o, up, half, q = full(kind, who, scale); cols = json.load(open(PAL)); f = np.zeros(o.shape[:2], bool); h = int(HEAD[who] * scale); f[up - int(h * .6):up, half - h // 2:half + h // 2] = True; o = specks(snap(o, cols), f | q); return (magic(o, who, up) if fx and kind == 'fight' and scale == 1 else o), up, half, q
def base(kind, who, scale=1., lit=True):
    o, up, half = dots(kind, who, scale, k=56)
    o = grade(o, who, kind); R = max(6, 9 * scale); a = o
    if who == 'him':                                        # leather soles, not the jeans' blue
        L = cie(o[..., :3]); low = np.where((o[..., 3] > 0).any(1))[0].max(); k = (o[..., 3] > 0) & (np.arange(len(o))[:, None] > low - 7 * scale) & ((L[..., 2] < 2) | (hue(L) < 0)); o[k, :3] = hexc('3a2216')[:3]; a = o
    for much in (0.,) if not lit else (9., 12., 15., 18., 21.):                    # turned-over people were lit from the other side: as much light as it takes, no more
        o = light(a, R, much)
        if sides(o, R) > (11 if SRC[kind, who][6] else 6): break
    o, q = line(o); return o, up + 1, half + 1, q
if __name__ == '__main__' and sys.argv[1] == 'learn': learn(); sys.exit()
if __name__ == '__main__' and sys.argv[1] in ('base', 'full', 'final'):
    kind = sys.argv[2]; sc = float(sys.argv[3]) if len(sys.argv) > 3 else 1.
    from concurrent.futures import ProcessPoolExecutor as E
    with E(4) as ex: r = list(ex.map(globals()[sys.argv[1]], [kind] * len(WHO), WHO, [sc] * len(WHO)))
    show([trim(o) for o, *_ in r], f'/home/claude/work/chars/{sys.argv[1]}-{kind}-{sc}.png', up=4 if sc <= 1 else 3, cols=5, bg=(91, 112, 118)); sys.exit()
if __name__ == '__main__':
    kind = sys.argv[1]; sc = float(sys.argv[2]) if len(sys.argv) > 2 else 1.
    from concurrent.futures import ProcessPoolExecutor as E
    with E(4) as ex: r = list(ex.map(dots, [kind] * len(WHO), WHO, [sc] * len(WHO)))
    show([trim(o) for o, _, _ in r], f'/home/claude/work/chars/raw-{kind}.png', up=4 if sc <= 1 else 3, cols=5, bg=(91, 112, 118))

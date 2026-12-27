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
    ('side', 'her'): ('01', (150, 45, 400, 560), 20, 122, 498, 140, 0), ('side', 'him'): ('07', (70, 80, 480, 970), 38, 205, 868, 195, 0),
    ('side', 'becalyn'): ('10', (700, 60, 960, 600), 15, 118, 522, 120, 0), ('side', 'smith'): ('12', (0, 335, 365, 1055), 20, 172, 700, 215, 0),
    ('side', 'bard'): ('12', (465, 315, 790, 1055), 88, 232, 720, 155, 0), ('side', 'cook'): ('17', (375, 430, 730, 1190), 65, 180, 735, 220, 0),
    ('side', 'lamp'): ('20', (15, 415, 380, 1060), 15, 157, 630, 160, 0), ('side', 'baker'): ('18', (10, 470, 370, 1320), 38, 210, 830, 215, 0),
    ('side', 'wizard'): ('51', (705, 250, 1050, 860), 75, 205, 590, 145, 0), ('side', 'maid'): ('19', (320, 360, 690, 1050), 22, 188, 680, 140, 0),
    ('fight', 'her'): ('01', (30, 525, 640, 960), 10, 112, 423, 372, 1), ('fight', 'him'): ('08', (660, 45, 980, 630), 35, 150, 565, 180, 1),
    ('fight', 'becalyn'): ('10', (345, 60, 660, 600), 15, 113, 520, 155, 1), ('fight', 'smith'): ('12', (0, 335, 365, 1055), 20, 172, 700, 215, 0),
    ('fight', 'bard'): ('12', (465, 315, 790, 1055), 88, 232, 720, 155, 0), ('fight', 'cook'): ('17', (695, 430, 1160, 1190), 65, 178, 735, 195, 0),
    ('fight', 'lamp'): ('20', (360, 425, 790, 1060), 15, 155, 620, 265, 1), ('fight', 'baker'): ('18', (430, 485, 880, 1320), 35, 205, 825, 210, 0),
    ('fight', 'wizard'): ('51', (25, 310, 740, 860), 70, 200, 525, 275, 1), ('fight', 'maid'): ('19', (720, 360, 1010, 1050), 22, 180, 665, 140, 0)}
WHO = ['her', 'him', 'becalyn', 'smith', 'bard', 'cook', 'lamp', 'baker', 'wizard', 'maid']
TALL = {'her': 90, 'him': 95, 'becalyn': 91, 'smith': 102, 'bard': 94, 'cook': 92, 'lamp': 89, 'baker': 86, 'wizard': 98, 'maid': 87}   # crown to sole, hats on top
HEAD = {'her': 18, 'him': 18.6, 'becalyn': 18, 'smith': 19, 'bard': 18.6, 'cook': 18, 'lamp': 18.4, 'baker': 18.4, 'wizard': 19, 'maid': 18.4}   # crown to chin
NEAR = 1.3; FAR = .4
BENT = {('fight', 'wizard'): 1.18, ('fight', 'her'): 1.24}   # how much taller they'd be standing up straight
N = 5
def source(kind, who, edits=True):
    """The person at the sheet's full size: colours, and what's empty."""
    n, b = SRC[kind, who][:2]; a = sheet(n)[b[1]:b[3], b[0]:b[2]].astype(float); m = ~bare_of(n)[b[1]:b[3], b[0]:b[2]]; bg = np.array(ground(sheet(n)), float)
    pink = bg[1] < 90 and bg[0] > 140; L = cie(a); h = hue(L); c = np.hypot(L[..., 1], L[..., 2]); hb = float(hue(cie(bg[None])).ravel()[0]); dh = np.abs((h - hb + 180) % 360 - 180)
    if pink:
        m &= ~((dh < 16) & (c > 45)); d = nd.distance_transform_edt(m); bad = m & (d < 9) & (dh < 48) & (c > 9)      # background bled into the edge
        ok = m & ~bad; i = nd.distance_transform_edt(~ok, return_indices=True)[1]; f = a[i[0], i[1]]; k = np.clip(L[..., 0] / np.maximum(cie(f)[..., 0], 1), .25, 1.)[..., None]; a = np.where(bad[..., None], f * k, a)
    else:                                                                                                          # grey sheet: the painted shadow isn't theirs
        l0 = cie(bg[None])[0]; e = np.sqrt(((L - l0) ** 2).sum(-1)); m &= ~nd.binary_opening(e < 6, iterations=2); y = np.arange(a.shape[0])[:, None]
        m &= ~(nd.binary_opening((c < 11) & (L[..., 0] > 9) & (L[..., 0] < 30) & (y > SRC[kind, who][4] - (34 if kind == 'side' else 38)), iterations=1)); m = nd.binary_opening(m, iterations=4) | (m & (y < SRC[kind, who][4] - 40))
    m = nd.binary_opening(m, iterations=1); l_, k_ = nd.label(nd.binary_dilation(m, iterations=2)); s = nd.sum(m, l_, range(1, k_ + 1)); m &= np.isin(l_, [j + 1 for j in range(k_) if s[j] > 800 or (s[j] > 420 and who == 'cook')])
    if not edits: return a, m
    a, m = edit(kind, who, a, m); return (a, m) if who == 'maid' else pad(a, m)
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
BLUEHAIR = '0e1226 1c2444 2e3c6c 44588e 6078ac 8098c4'; BLUE = '101a34 1e3258 305084 4a74aa 78a0cc'; APRON = '7a7a88 b0aaa8 e0d4bc f8e6c4 fff0d4'
PAD = 50
def pad(a, m): return np.pad(a, ((PAD, PAD), (PAD, PAD), (0, 0))), np.pad(m, PAD)
def edit(kind, who, a, m):
    """What isn't theirs goes; what the artist didn't draw is put together from what he did."""
    s = m.shape; k = (kind, who); a = a.copy(); m = m.copy(); L = cie(a); h = hue(L); c = np.hypot(L[..., 1], L[..., 2])
    if who in ('smith',): m &= ~box(s, 303, 0, 400, 235)
    if who == 'bard': m &= ~area(s, (262, 0), (325, 0), (325, 235), (290, 235), (285, 205), (262, 150))
    if k == ('side', 'her'): m &= ~box(s, 190, 480, 260, 530)
    if k == ('side', 'cook'): m &= ~(box(s, 262, 95, 330, 168) & (np.arange(s[1])[None] > 268)) & ~box(s, 0, 200, 62, 340) & ~box(s, 338, 380, 400, 600)
    if k == ('side', 'maid') or k == ('fight', 'maid'): m &= ~box(s, 0, 625, 70, 700) & ~box(s, 262, 625, 400, 700)
    if k == ('fight', 'wizard'): m &= ~box(s, 672, 0, 720, 110)
    if k == ('fight', 'baker'): m &= ~box(s, 385, 540, 460, 850)
    if k == ('fight', 'cook'): m &= ~box(s, 385, 440, 470, 700) & ~area(s, (296, 262), (332, 236), (350, 215), (465, 215), (465, 445), (330, 445), (296, 400))
    if who == 'cook':
        y, x = np.mgrid[:s[0], :s[1]]; lace_ = m & ((h < 12) & (h > -60)) & (c > 12); fx = (x > 282) & (y < 175) | (x > 300) & (y < 295) if kind == 'fight' else x < 0; a = ramped(a, lace_ & ~fx, '1c0a12 481824 7c2838 a84452 cc6c70')
        fire = m & (area(s, (285, 78), (412, 78), (412, 163), (385, 163), (345, 176), (330, 197), (285, 197)) | box(s, 332, 222, 440, 292)) & (L[..., 0] > 40) if kind == 'fight' else 0 * m > 0; a = ramped(a, fire, 'b8641c e8a02c ffd45c fff4b8')
    if k == ('fight', 'her'):
        b, bm = source('side', 'her', False); m &= ~box(s, 0, 0, 640, 22) | box(s, 300, 0, 440, 30); m &= ~box(s, 0, 374, 272, 440) & ~box(s, 0, 384, 330, 440) & ~box(s, 530, 280, 640, 440); m &= ~area(s, (100, 40), (180, 50), (150, 80), (124, 128), (160, 165), (175, 160), (262, 290), (90, 290))
        put(a, m, b, bm & box(bm.shape, 104, 452, 152, 510), 163, -75)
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
    if who == 'maid':
        hk = ('fight', 'baker') if kind == 'side' else ('side', 'baker'); b, bm = source(*hk, False); chin, cx = SRC[k][3], SRC[k][5]; bc, bx = SRC[hk][3], SRC[hk][5]
        side = kind == 'side'; y, x = np.mgrid[:s[0], :s[1]]
        A = lambda *p: area(s, *p) & m
        white = A((118, 222), (215, 218), (222, 262), (170, 270), (128, 264)) | A((122, 322), (205, 322), (244, 360), (236, 405), (190, 424), (140, 410), (120, 385)) | A((58, 408), (62, 430), (100, 438), (160, 433), (200, 443), (240, 428), (258, 395), (285, 388), (285, 422), (230, 462), (190, 472), (125, 463), (80, 456), (16, 430), (16, 412)) | box(s, 86, 572, 192, 625) & m if side else A((92, 222), (190, 222), (186, 266), (95, 266)) | A((96, 318), (160, 318), (190, 345), (184, 395), (140, 424), (90, 415), (60, 375), (72, 345)) | A((20, 388), (45, 392), (60, 418), (100, 438), (160, 432), (200, 438), (240, 422), (268, 388), (290, 384), (290, 418), (240, 460), (170, 460), (100, 470), (40, 445)) | ((box(s, 198, 284, 224, 304) | box(s, 230, 322, 264, 360)) & m) | box(s, 122, 560, 234, 625) & m
        white &= (h > 66) & (c < 48) & ~((L[..., 0] < 40) & (h > 95)); sleeve = (A((58, 188), (118, 192), (118, 262), (104, 290), (44, 290), (48, 225)) | A((188, 192), (232, 220), (234, 268), (212, 250), (196, 214)) if side else A((74, 156), (118, 160), (150, 188), (104, 226), (58, 218), (62, 200)) | A((198, 186), (262, 196), (290, 246), (244, 272), (208, 246))) & (h > 74) & (h < 112) | 0 * m > 0
        dress = m & ~white & ~sleeve & (h > 88) & (c > 11) & (y > 190); lace = A((118, 262), (204, 262), (206, 318), (118, 318)) if side else A((92, 262), (192, 262), (192, 322), (92, 322)); lace &= ~((L[..., 0] > 60) & (h < 85)); trim_ = m & ~white & (y > 385) & (y < 470) & (h > 60) & (h < 88) & (c > 36) & (x > 58 if side else x > 30)
        a = ramped(a, dress & ~lace, BLUE); a = ramped(a, sleeve, '1e3258 305084 4a74aa 78a0cc'); a = ramped(a, lace, '0c1428 1a2a4c 28426e 4a74aa'); a = ramped(a, trim_, '8c96b0 c4c8d4 e8e4dc'); a = ramped(a, white, APRON)
        if kind == 'side': beer = box(s, 246, 125, 322, 214) & m; a = ramped(a, beer & ~((h > 40) & (h < 80) & (y > 196) & (L[..., 0] < 45)), '3a4a70 7088b8 a8bcd8 e4e6e4 fffaf0')
        top = chin + 14; old = m & (y < top) & (~box(s, 224, 0, 400, 260) | (kind == 'fight')); 
        if kind == 'side': old |= m & (x < 66) & (y < 240)
        else:
            old |= m & (((x > 226) & (y < 190)) | ((x > 256) & (y < 214))); hand = area(s, (18, 150), (70, 78), (112, 58), (140, 62), (138, 80), (124, 88), (104, 112), (72, 150), (92, 162), (92, 200), (20, 200)); old &= ~hand; ha, hm = a.copy(), m & hand & (L[..., 0] > 0) & (((h > 30) & (h < 85) & (L[..., 0] > 40)) | (nd.distance_transform_edt(hand) < 9))
        m &= ~old; nk = bc + 16; by, bxx = np.mgrid[:bm.shape[0], :bm.shape[1]]; face = bm & (by < nk) & ~((by > bc - 4) & (np.abs(bxx - bx) > 44) & (by > (bc - 4 if hk[0] == 'side' else bc - 10)))
        if hk[0] == 'fight': face &= bxx < 325
        Lb = cie(b); hb, cb = hue(Lb), np.hypot(Lb[..., 1], Lb[..., 2]); red = face & (hb < 48) & (cb > 12) & (bxx < bx - 55); band = face & (Lb[..., 0] > 58) & (hb > 66) & (by < bc - 85); skin = face & (Lb[..., 0] > 73) & (by > bc - 115) | face & (Lb[..., 0] > 48) & (by > bc - 42) & (hb < 80) & (np.abs(bxx - (bx + 2)) < 44) | face & (np.hypot((bxx - bx + 58) / 15., (by - bc + 55) / 24.) < 1); hair = face & ~red & ~band & ~skin
        mid = (by > bc - 76) & (by < bc) & (np.abs(bxx - (bx + 12)) < 48); hair &= ~mid | ((hb > 48) & (hb < 68) & (cb > 34) & (Lb[..., 0] < 72) & ~(np.hypot((bxx - bx - 38) / 17., (by - bc + 52) / 15.) < 1) & ~(np.hypot((bxx - bx + (-20 if hk[0] == 'side' else 10)) / 1., 1) < 0) & ((np.abs(bxx - bx - 8) > 38) | (by < bc - 66)))
        b = ramped(b, hair, BLUEHAIR, (3, 97)); b = ramped(b, red, '1a2c58 2c4c8c 4a78bc 80a8dc'); (a, m), (b, face) = pad(a, m), (b, face); put(a, m, b, face, cx - bx + PAD, chin - bc + PAD)
        if kind == 'fight': ha, hm = pad(ha, hm); a[hm] = ha[hm]; m |= hm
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
CHEEK = {'her': (79, 17, 46), 'him': (80, 18, 37), 'becalyn': (90, 5, 27), 'smith': (82, 14, 45), 'bard': (88, 6, 34), 'cook': (82, 17, 28), 'lamp': (90, 5, 21), 'baker': (88, 7, 29), 'wizard': (85, 16, 24), 'maid': (86, 10, 31)}   # how the sheet has them
SKIN = {'fair': (88, 8, 25), 'warm': (84, 14, 32), 'tan': (79, 17, 35)}
WEARS = {'her': 'warm', 'him': 'warm', 'becalyn': 'fair', 'smith': 'tan', 'bard': 'fair', 'cook': 'warm', 'lamp': 'fair', 'baker': 'fair', 'wizard': 'fair', 'maid': 'fair'}
def smooth(v, a, b): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def grade(o, who):
    """Every sheet was painted under its own lamp: warm tones slide until the skin is one of the three."""
    L = cie(o[..., :3]); h = hue(L); d = np.array(SKIN[WEARS[who]], float) - np.array(CHEEK[who], float); w = smooth(L[..., 0], 25, 70) * smooth(h, 10, 30) * (1 - smooth(h, 92, 108)); L += d[None, None] * w[..., None]; cr = smooth(L[..., 0], 66, 82) * smooth(h, 76, 86) * (np.hypot(L[..., 1], L[..., 2]) < 46); L[..., 2] *= 1 - .3 * cr      # white cloth is white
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
EYES = {'her': '241410 7c4014 dc9c40', 'him': '241410 7c4014 dc9c40', 'becalyn': '20140e 2e5a38 6ca058', 'smith': '1c0e12 40301c 86683c', 'bard': '24140e 1c5c58 40a898', 'cook': '2c0e12 6c3014 bc7030', 'lamp': '24202e 1c6060 5cb4a8', 'baker': '2a160e 643414 b06c30', 'wizard': '0e0e16 7c1c14 dc4c2c', 'maid': '101428 28488c 5c90d4'}
#        90 dots:  left eye (x, wide), right eye, row of the lash, skin from and to, nose, mouth (x, wide, row, what kind), brow (rows above the lash) ; x from the middle of the head, rows up from the chin
FACE = {('side', 'her'): ((-4, 3), (1, 3), -8, (-4, 3), (0, -5), (-1, 2, -3, 'smile'), 0), ('side', 'him'): ((-2, 3), (3, 3), -8, (-3, 6), (3, -5), (1, 3, -3, 'smile'), 2),
        ('side', 'becalyn'): ((-4, 3), (2, 3), -7, (-3, 4), (1, -4), (0, 2, -2, 'smile'), 0), ('side', 'smith'): ((-1, 3), (4, 2), -7, (-3, 4), (4, -4), (1, 3, -2, 'flat'), 2),
        ('side', 'bard'): ((-4, 2), (0, 3), -9, (-4, 4), (-2, -6), (-2, 3, -4, 'laugh'), 2), ('side', 'cook'): ((-3, 3), (2, 2), -8, (-4, 3), (2, -5), (0, 2, -3, 'lips'), 2),
        ('side', 'lamp'): ((-4, 3), (2, 3), -7, (-4, 4), (1, -4), (0, 2, -2, 'smile'), 0), ('side', 'baker'): ((-2, 3), (3, 2), -7, (-3, 4), (2, -4), (0, 3, -2, 'laugh'), 0),
        ('side', 'wizard'): ((-1, 3), (4, 2), -7, (-3, 5), (4, -4), (1, 3, -2, 'smirk'), 2), ('side', 'maid'): ((0, 3), (5, 2), -7, (-1, 6), (4, -4), (2, 2, -2, 'smile'), 0),
        ('fight', 'her'): ((-2, 3), (3, 3), -7, (-2, 5), (2, -4), (1, 2, -2, 'flat'), 0), ('fight', 'him'): ((-5, 3), (0, 3), -8, (-5, 3), (-1, -5), (-2, 3, -3, 'smile'), 2),
        ('fight', 'becalyn'): ((-6, 3), (-1, 3), -7, (-6, 1), (-2, -4), (-3, 2, -2, 'smile'), 0), ('fight', 'smith'): ((-1, 3), (4, 2), -7, (-3, 4), (4, -4), (1, 3, -2, 'flat'), 2),
        ('fight', 'bard'): ((-2, 2), (2, 3), -9, (-2, 6), (0, -6), (0, 3, -4, 'laugh'), 2), ('fight', 'cook'): ((1, 3), (6, 2), -8, (0, 7), (6, -5), (4, 2, -3, 'lips'), 2),
        ('fight', 'lamp'): ((-5, 3), (1, 3), -7, (-5, 3), (-1, -4), (-2, 2, -2, 'smile'), 0), ('fight', 'baker'): ((1, 3), (6, 2), -7, (0, 7), (5, -4), (3, 3, -2, 'laugh'), 0),
        ('fight', 'wizard'): ((-2, 3), (2, 1), -7, (-4, 2), (2, -4), (-1, 3, -2, 'smirk'), 2), ('fight', 'maid'): ((-1, 3), (4, 2), -7, (-2, 5), (3, -4), (0, 3, -2, 'laugh'), 0),
        ('near', 'her'): ((-5, 4), (2, 4), -11, (-5, 6), (0, -7), (-1, 3, -5, 'smile'), 0), ('near', 'him'): ((-3, 4), (4, 4), -11, (-4, 8), (3, -6), (1, 4, -4, 'smile'), 3),
        ('near', 'becalyn'): ((-5, 4), (3, 4), -10, (-5, 6), (1, -5), (0, 3, -3, 'smile'), 0), ('near', 'smith'): ((-2, 4), (4, 3), -10, (-4, 6), (5, -6), (1, 4, -4, 'flat'), 2),
        ('near', 'bard'): ((-5, 3), (0, 4), -12, (-5, 6), (-2, -8), (-3, 4, -5, 'laugh'), 2), ('near', 'cook'): ((-6, 4), (2, 3), -10, (-6, 4), (3, -6), (1, 2, -4, 'lips'), 3),
        ('near', 'lamp'): ((-4, 4), (4, 4), -9, (-4, 7), (2, -5), (1, 3, -3, 'smile'), 0), ('near', 'baker'): ((-1, 4), (6, 3), -9, (-2, 8), (4, -6), (2, 3, -4, 'laugh'), 0),
        ('near', 'wizard'): ((-2, 4), (4, 3), -10, (-3, 7), (5, -6), (1, 4, -4, 'smirk'), 2), ('near', 'maid'): ((0, 4), (7, 3), -9, (-1, 10), (6, -5), (3, 4, -3, 'smile'), 0)}
WOMEN = ('her', 'becalyn', 'cook', 'lamp', 'baker', 'maid')
def features(o, kind, who, up, half, scale=1.):
    big = scale > 1.2; f = FACE.get(('near' if big else kind, who)) if scale >= 1 else None
    if scale < .6:                                          # far off a face is skin and two dark dots
        (lx, lw), (rx, rw) = FACE['side', who][:2]; c = np.array(hexc(EYES[who].split()[0])[:3]); a = int(round((lx + lw / 2) * scale - .2)); b = max(a + 2, int(round((rx + rw / 2) * scale - .3)))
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
        if how == 'smirk': dot(mx + mw, my - 1, T[3])
        if how == 'smile': dot(mx + mw, my - 1, T[2] if not big else T[3]); big and dot(mx - 1, my - 1, T[3])
    if how not in ('flat', 'smirk'): [dot(x, e + 4 + big, T[4]) for x in ((lx, lx + 1, rx + rw - 1, rx + rw - 2) if big else (lx, rx + rw - 1))]
    if brow:
        for x in range(lx, lx + lw): dot(x, e - brow + (1 if who == 'wizard' and x > lx + 1 else 0), K if who in ('smith', 'wizard') else D)
        for x in range(rx, rx + rw): dot(x, e - brow - 0, K if who in ('smith', 'wizard') else D)
    return o
def full(kind, who, scale=1.): o, up, half, q = base(kind, who, scale); return features(o, kind, who, up, half, scale), up, half, q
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
    if who == 'cook': stamp(o, BOOK, r - 14, up + 9, dict(k='1c0a12', w='f0d8a8', v='5c2440', a='e8a02c', b='ffd45c', c='fffaf0'))
    if who == 'lamp': t = top(r - 8, r); [stamp(o, PLUS, r + dx, t + dy, dict(a='9ce0d4', b='fffaf0')) for dx, dy in ((3, -4), (5, 9), (1, 21))]
    return o
def learn(k=84):
    """The colours everybody shares: gathered from all ten in every size, once, and kept."""
    import json; from concurrent.futures import ProcessPoolExecutor as E
    with E(4) as ex: r = list(ex.map(full, ['side'] * 20 + ['fight'] * 10, WHO * 3, [1.] * 10 + [NEAR] * 10 + [1.] * 10))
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
    if who == 'maid': z = [int(v * scale) for v in (-12, -1, -8, -1)]; q = np.zeros(o.shape[:2], bool); q[up + z[0]:up + z[1], half + z[2]:half + z[3] + 1] = True; L = cie(o[..., :3]); h = hue(L); q &= (h > 38) & (h < 66) & (np.hypot(L[..., 1], L[..., 2]) > 22) & (L[..., 0] < 66); r = ramped(o[..., :3], q, '0e1226 1c2444 2e3c6c 44588e 6078ac'); o[..., :3] = np.round(r)
    o = grade(o, who); R = max(6, 9 * scale); a = o
    for much in (0.,) if not lit else (9., 12., 15., 18., 21.):                    # turned-over people were lit from the other side: as much light as it takes, no more
        o = light(a, R, much)
        if sides(o, R) > (11 if SRC[kind, who][6] else 6): break
    o, q = line(o); return o, up + 1, half + 1, q
if __name__ == '__main__' and sys.argv[1] == 'learn': learn(); sys.exit()
if __name__ == '__main__' and sys.argv[1] in ('base', 'full', 'final'):
    kind = sys.argv[2]; sc = float(sys.argv[3]) if len(sys.argv) > 3 else 1.
    from concurrent.futures import ProcessPoolExecutor as E
    with E(4) as ex: r = list(ex.map(globals()[sys.argv[1]], [kind] * 10, WHO, [sc] * 10))
    show([trim(o) for o, *_ in r], f'/home/claude/work/chars/{sys.argv[1]}-{kind}-{sc}.png', up=4 if sc <= 1 else 3, cols=5, bg=(91, 112, 118)); sys.exit()
if __name__ == '__main__':
    kind = sys.argv[1]; sc = float(sys.argv[2]) if len(sys.argv) > 2 else 1.
    from concurrent.futures import ProcessPoolExecutor as E
    with E(4) as ex: r = list(ex.map(dots, [kind] * 10, WHO, [sc] * 10))
    show([trim(o) for o, _, _ in r], f'/home/claude/work/chars/raw-{kind}.png', up=4 if sc <= 1 else 3, cols=5, bg=(91, 112, 118))

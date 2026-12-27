"""How the ones out of beast.py move in a fight. Parts are turned and slid by whole dots; bosses.py takes these in place of the old ones."""
import functools
from beast import *
from bosses import Boss, boss, reelup, dust, crumb, smoke, sparks, sin, cos, sea, whole
from move import *
def put(o, H, W, x, y):
    q = np.zeros((H, W, 4), np.uint8); h, w = o.shape[:2]; x0, y0 = max(0, x), max(0, y); x1, y1 = min(W, x + w), min(H, y + h); q[y0:y1, x0:x1] = o[y0 - y:y1 - y, x0 - x:x1 - x]; return q
def stand(o, x, y): o[y + 1:] = 0; return o
once = functools.lru_cache(None)
SANDS = ('e4cf9e', 'cdae7c', 'b08a5a')
# ---- the Asker
@once
def _asker():
    P = {k: put(v, 200, 360, 50, 4) for k, v in asker_parts().items()}; return P
@once
def _askerhead(jaw): return asker_head(jaw=jaw)[0]
@boss
def asker():
    P = _asker(); H, W = 200, 360; X0, Y0 = 50, 4; ft = 195; Y, X = np.mgrid[0:H, 0:W]
    def cat(ph=0., hd=(0, 0, 0), paw=0., far=0., tail=0., eye=1., jaw=0, cr=0, sit=0, paws=(0, 0)):
        j = 7 if jaw > 2 else 0; h = glowface(_askerhead(j).copy(), 56, 54, eye); hx, hy, ha = hd
        if j: text(h, 56 - 14, 54 + 25, ['   kkkkkkkkkkkk   ', ' kkrrrrrrrrrrrkk  ', 'kkrddddddddddrrkk ', 'kkdddddddddddddkk ', ' kkddddddddddddkk ', '  kkkddddddddkkk  ', '    kkkkkkkkkk    '], dict(k='2b1a18', r='5c3418', d='17131c' if eye < .7 else '8a5424'))
        H_ = put(h[2:134], H, W, X0 + 34 + int(hx), Y0 + int(hy)); H_ = turn(H_, ha, X0 + 100 + hx, Y0 + 100 + hy) if ha else H_
        q = turn(P['tail'], tail, X0 + 238, 156) if tail else P['tail']; q = over(q, P['farh']); f = turn(P['far'], far, X0 + 116, 138) if far else P['far']; q = over(q, f); bd = P['body']; n = slide(turn(P['near'], paw, X0 + 110, 138), *paws) if paw or any(paws) else P['near']
        q = over(over(q, bd), n)
        if sit: q = drop(q, sit, 96, 160)
        q = over(q, slide(H_, 0, sit)); g = np.random.default_rng(5)
        for i in range(cr):
            a, b = X0 + 70 + g.random() * 170, 80 + g.random() * 66
            for k_ in range(R(12 + g.random() * 16)):
                yy, xx = R(b), R(a)
                if 0 <= yy < H and 0 <= xx < W - 1 and q[yy, xx, 3]:
                    q[yy, xx] = hexc('2b1a18')
                    if q[yy, xx + 1, 3] and k_ % 4: q[yy, xx + 1] = hexc('e4cf9e')
                a += g.random() * 3 - 1.5; b += 1
        for sx, y0, n_ in ((X0 + 125, 142, 2), (X0 + 178, 150, 2)):   # sand runs out of the joints, and heaps up under them
            for yy in range(y0 + sit, ft):
                for d in range(n_):
                    if q[yy, sx + d, 3] == 0 and (yy * 3 + d * 5 - R(ph * 24)) % 8 < 5: q[yy, sx + d] = hexc(SANDS[(yy + d) % 2])
            e = (Y > ft - 5 + ((X - sx - 1) / 9.) ** 2 * 5) & (Y <= ft) & (q[..., 3] == 0); q[e] = hexc('cdae7c'); q[e & (X < sx) & ((X + Y) % 3 > 0)] = hexc('e4cf9e'); q[e & (X > sx + 5)] = hexc('85603e')
        return stand(q, 0, ft)
    ln = lambda q, n: lean(q, n, foot=ft, top=10)
    def breath_(q, ph): return smoke(q, X0 + 84, 84, ph, SANDS, 9, -12, 11, -84)
    D = lambda q, a, b, u, n=12, up=20: dust(q, ft, X0 + a, X0 + b, u, SANDS[1:], n, up)
    fr = dict(idle=[cat(i / 8, (R(.7 * sin(i / 8)), R(.8 - .8 * cos(i / 8)), 0), tail=7 * sin(i / 8), eye=(0 if i == 6 else .5 + .5 * abs(sin(i / 8))), sit=R(.5 - .5 * cos(i / 8))) for i in range(8)],
        wind=[cat(.2, (4, -1, 3), 14, tail=12, sit=1), cat(.4, (8, -3, 6), 44, tail=18, sit=2)],
        attack=[cat(.5, (0, 1, -2), 54, jaw=5, tail=6, paws=(-8, -4)), D(ln(cat(.6, (-10, 6, -6), -4, jaw=6, tail=-8, sit=5, paws=(-10, 0)), -8), -16, 70, .2), D(ln(cat(.7, (-9, 6, -5), -2, jaw=6, tail=-4, sit=4, paws=(-8, 0)), -7), -26, 80, .5, 14, 26), cat(.9, (-3, 2, -2), 4, sit=1)],
        hurt=[slide(ln(cat(.3, (8, 3, 7), 8, eye=0, jaw=5, cr=3, sit=2), 7), 5), ln(cat(.5, (4, 1, 3), 3, eye=.4, cr=1), 3)],
        trick=[cat(.2, (2, -2, 2), eye=1), breath_(cat(.5, (-4, 0, -2), eye=1, jaw=7), .4), breath_(cat(.8, (-3, 0, -1), eye=1, jaw=7), .8)])
    d_ = lambda n, ph, cr: drop(cat(ph, (4, 8, 8), eye=0, cr=cr), n, 40, ft - 2); fr['fall'] = [cat(.3, (8, 6, 9), eye=0, jaw=5, cr=8, sit=4), D(d_(38, .5, 14), 0, 240, .3, 16, 24), D(d_(84, .7, 22), 0, 250, .5, 22, 34), D(d_(122, .9, 30), 0, 250, .8, 24, 30)]
    F, A = reelup(fr); p = Boss(F[0], room=(0, 0, 0)); p.T, p.h = 0, ft + 1; return p, F, A, X0 + 138
# ---- the Cellar Mother
@once
def _mum(k=1., lace=True):
    W, H, OX, OY = (376, 226, 50, 26) if k == 1 else (332, 216, 20, 14); s = mum(k, W, H, OX, OY, lace); p = {n: s.only(*l) for n, l in s.part.items()}; x, y = s.at(62, 90)
    if k == 1:
        p['shut'] = p['hd'].copy(); mum_eyes(p['hd'], x, y); sh = p['shut']; [text(sh, x + a, y + b, ['kkkk ', ' kkkk'], dict(k='2b1a18')) for a, b in ((2, 3), (14, 3))]
        p['web'] = [(a + 50, b + 26, i) for a, b, i in s.threads]
    else:
        K = dict(k='17131c', w='f6ecd0', r='8e2f32'); p['shut'] = p['hd'].copy(); x, y = s.at(62, 92); text(p['hd'], x, y, ['kkk kkk', 'kwkkkwk', 'kkkkkkk', 'kkr kkr'], K); text(p['hd'], x + 1, y - 3, ['k  k  k'], K); text(p['shut'], x, y + 1, ['kkk kkk'], K)
    return p, s
def _spider(k, lace):
    P, s = _mum(k, lace); H, W = P['ab'].shape[:2]; ft = s.at(0, 192)[1]; at = s.at; hips = [(104, 104), (116, 108), (134, 108), (144, 102)]
    def web(q, dy, sway):
        if k < 1: return q
        q = q.copy()
        for x, y, i in P['web']:
            yy, xx = y + dy, x + R(sway * np.sin(i / 59 * np.pi))
            if 0 <= yy < H and 0 <= xx < W: q[yy, xx] = hexc('c7c5bb' if i % 7 else 'e4e0d2')
        return q
    def pose(ph=0., b=(0, 0), hd=(0, 0, 0), legs=(0, 0, 0, 0), fars=(0, 0, 0, 0), dx=(0, 0, 0, 0), shut_=False, abd=0., curl=0.):
        """legs: how far each near leg is lifted, in degrees; the left ones go up to the left."""
        q = np.zeros((H, W, 4), np.uint8); B = tuple(R(v * max(k, .5)) for v in b); th = lambda i: (1 if i < 2 else -1)
        for i in range(4): l = P['far%d' % i]; d = fars[i] * th(i) - curl * 26 * th(i); q = over(q, slide(turn(l, d, *at(112 + i * 9, 96)) if d else l, 0, R(curl * 40 * k)))
        a = turn(P['ab'], abd, *at(150, 96)) if abd else P['ab']; q = over(q, slide(a, *B)); q = web(q, B[1], 2 * sin(ph)); q = over(q, slide(P['th'], *B)); h = P['shut' if shut_ else 'hd']; h = turn(h, hd[2], *at(104, 96)) if hd[2] else h
        order = (3, 2, 1, 0)
        for i in order: l = P['near%d' % i]; d = legs[i] * th(i) - curl * 30 * th(i); l = turn(l, d, *at(*hips[i])) if d else l; q = over(q, slide(l, R(dx[i] * k), R(curl * 44 * k + (B[1] * .5 if d else 0))))
        q = over(q, slide(h, B[0] + R(hd[0] * k), B[1] + R(hd[1] * k))); return stand(q, 0, ft)
    return pose, P, s, H, W, ft
@boss
def cellarmother():
    pose, P, s, H, W, ft = _spider(1., True); DU = ('8f7a5e', '6b5a48'); D = lambda q, a, b, u, n=10: dust(q, ft, 50 + a, 50 + b, u, DU, n, 18)
    fr = dict(idle=[pose(i / 8, (0, R(1.2 - 1.2 * cos(i / 8))), (R(.8 * sin(i / 8)), 0, 2 * sin(i / 8 + .1)), (5 if i in (2, 3) else 0, 0, 0, 4 if i in (6, 7) else 0), abd=1.2 * sin(i / 8), shut_=i == 5) for i in range(8)],
        wind=[pose(.2, (5, 2), (3, -1, 4), (12, 5, 0, 0), (8, 0, 0, 0)), slide(pose(.4, (10, -3), (6, -3, 10), (38, 22, 0, 0), (26, 10, 0, 0), abd=4), 3)],
        attack=[slide(pose(.5, (-2, -4), (-4, -2, 6), (44, 26, 0, 0), (30, 12, 0, 0)), -8), D(slide(pose(.6, (-12, 8), (-10, 8, -12), (4, -6, 0, 0), (6, 0, 0, 0), (-12, -8, 0, 0), abd=-3), -14), -30, 60, .25), D(slide(pose(.7, (-11, 7), (-8, 6, -9), (2, -4, 0, 0), (4, 0, 0, 0), (-10, -7, 0, 0), abd=-2), -12), -36, 66, .55), slide(pose(.9, (-4, 2), (-2, 1, -3), dx=(-3, -2, 0, 0)), -4)],
        hurt=[slide(pose(.3, (8, 6), (6, 2, 12), (10, 0, 0, 8), shut_=True, abd=5), 7), slide(pose(.5, (4, 3), (3, 1, 6), (4, 0, 0, 3), shut_=True), 3)],
        trick=[pose(.2, (0, 4), (0, 2, -6), abd=-4), pose(.5, (0, 9), (0, 3, -10), (0, 0, 6, 10), abd=-10), pose(.8, (0, 4), (0, 1, -4), abd=-4)])
    fr['fall'] = [slide(pose(.3, (8, 8), (6, 3, 14), (16, 6, 6, 14), shut_=True), 6), pose(.4, (6, 34), (3, 4, 8), shut_=True, curl=.35), D(pose(.5, (4, 60), (2, 6, 4), shut_=True, curl=.75), 30, 260, .3, 14), D(pose(.6, (4, 66), (2, 8, 0), shut_=True, curl=1.), 30, 260, .6, 14)]
    F, A = reelup(fr); p = Boss(F[0], room=(0, 0, 0)); p.T, p.h = 0, ft + 1; return p, F, A, 50 + 130
@once
def _hatch():
    """One of hers, drawn at its own size: a round body, a head with one good eye, four legs in front that you can count, three dark ones behind."""
    FURS = '17131c 2b1a18 452b22 6b5a48 8f7a5e b59c78 d3bd94'; W, H, ox, gy = 104, 84, 26, 78; s = Sculpt(W, H, 4, ox=ox, oy=gy - 45); leg = {}; hips = [(20, 28), (24, 28), (29, 28), (33, 27)]
    ab = s.layer(FURS, [('e', 45, 22, 14, 11.5, -10), ('e', 37, 25, 7, 6)], k=3, z=0, deep=4, tint=-.30); s.fur(ab, lambda x, y: (1, .25), 9, 6, 2.6, 5, .24); s.paint(ab, '17131c 2b1a18 3c141c 5a2c44 86485e', np.hypot((s.X - 47) / 7.5, (s.Y - 24) / 6.5) + .25 * np.sin(s.X * .9) < 1, -.02)
    th = s.layer(FURS, [('e', 27, 26, 8, 6.6)], z=2, tint=-.24); s.fur(th, lambda x, y: (.6, .5), 6, 5, 2.2, 6, .2)
    hd = s.layer(FURS, [('e', 14.5, 29, 7.6, 7, 10), ('e', 19, 26.5, 5.4, 5)], k=2, z=6, tint=-.16); s.fur(hd, lambda x, y: (.7, -.5), 6, 5, 2.2, 7, .2, where=s.X > 15)
    fg = [s.layer('17131c 8f7a5e d3bd94 f6ecd0', [('b', [(x, 34, 1.9), (x - 1.5, 38, 1.4), (x - .6, 41, .8)])], z=5.5) for x in (9.6, 15)]
    N = [((9, 11), (2, 44)), ((23, 7), (17, 44.4)), ((37, 7), (41, 44.4)), ((52, 12), (61, 44))]
    for i, ((kx, ky), (fx, fy)) in enumerate(N):
        hx, hy = hips[i]; l = s.layer(FURS, [('b', [(hx, hy, 3), (kx, ky, 2.5)]), ('b', [(kx, ky, 2.6), ((kx + fx) / 2 + (1.6 if i > 1 else -1.6), (ky + fy) / 2 - 1, 2.1), (fx, fy, 1.6)])], k=.6, z=10 + i, tint=-.20 - .05 * (i > 1), deep=2); s.bands(l, lambda X, Y, ky=ky: -np.exp(-((Y - ky - 13) / 1.5) ** 2), .3); leg[i] = l
    far = [s.layer('17131c 17131c 2b1a18 452b22', [('b', [(hx, 27, 2), (kx, ky, 1.9), (fx, 42, 1.5)])], z=-3, tint=-.1) for hx, kx, ky, fx in ((22, 14, 7, 9.5), (27, 30, 4, 29), (32, 46, 6, 51))]
    P = {**{'near%d' % i: s.only(leg[i]) for i in leg}, **{'far%d' % i: s.only(l) for i, l in enumerate(far)}, 'ab': s.only(ab), 'th': s.only(th)}; h = s.only(*fg, hd); K = dict(k='17131c', w='f6ecd0', d='452b22', l='b59c78', r='8e2f32'); x, y = s.at(8, 25)
    P['hd'] = text(h.copy(), x, y, [' ddddd  ', 'dkkkkkd ', 'dkwwkkkd', 'dkwkkkkd', 'dkkkkrkd', ' dkkkkd ', '  dddd  '], K); P['shut'] = text(h.copy(), x, y, ['        ', '  dddd  ', ' dllllld', 'dkkkkkkd', ' dkkkkd ', '  dddd  '], K); text(P['hd'], x + 9, y + 1, ['kk', 'kw'], K); text(P['shut'], x + 9, y + 2, ['kk'], K); return P, hips, s, W, H, gy
@boss
def hatchling():
    P, hips, s, W, H, ft = _hatch(); at = s.at
    def pose(ph=0., b=(0, 0), hd=(0, 0, 0), legs=(0, 0, 0, 0), shut_=False, curl=0.):
        q = np.zeros((H, W, 4), np.uint8); sg = lambda i: 1 if i < 2 else -1
        for i in range(3): d = (legs[i] * .6 + 0) * (1 if i < 1 else -1) - curl * 30 * (1 if i < 1 else -1); q = over(q, slide(turn(P['far%d' % i], d, *at(27, 27)) if d else P['far%d' % i], 0, R(b[1] * .4 + curl * 14)))
        q = over(over(q, slide(P['ab'], *b)), slide(P['th'], *b)); h = P['shut' if shut_ else 'hd']; h = turn(h, hd[2], *at(21, 28)) if hd[2] else h; q = over(q, slide(h, b[0] + hd[0], b[1] + hd[1]))
        for i in (3, 2, 1, 0): l = P['near%d' % i]; d = legs[i] * sg(i) - curl * 34 * sg(i); q = over(q, slide(turn(l, d, *at(*hips[i])) if d else l, 0, R(b[1] * .4 + curl * 14)))
        return stand(q, 0, ft)
    fr = dict(idle=[pose(i / 8, (0, R(.7 - .7 * cos(2 * i / 8))), (0, 0, R(3 * sin(i / 8))), (9 if i in (1, 2) else 0, 9 if i in (3, 4) else 0, 9 if i in (5, 6) else 0, 9 if i in (7, 0) else 0), shut_=i == 5) for i in range(8)],
        wind=[pose(.2, (2, 3), legs=(12, 0, 0, 0)), pose(.4, (4, 4), (2, 0, 8), (40, 22, 0, 0))], attack=[slide(pose(.5, (-2, -3), (-2, -1, 6), (40, 28, 26, 36)), -10, -12), slide(pose(.6, (-4, 1), (-4, 3, -10), (6, 0, 12, 20)), -20, -2), slide(pose(.7, (-3, 3), (-2, 2, -8)), -15), slide(pose(.9), -4)],
        hurt=[slide(pose(.3, (3, 3), (3, 1, 14), (14, 0, 0, 14), shut_=True), 5), slide(pose(.5, (2, 1), (1, 0, 6), shut_=True), 2)], trick=[pose(.2, (0, 4)), slide(pose(.5, (0, -3), legs=(24, 18, 18, 24)), 0, -5), pose(.8, (0, 2))],
        fall=[slide(pose(.3, (3, 3), (3, 1, 14), (20, 10, 10, 20), shut_=True), 5), pose(.4, (3, 10), shut_=True, curl=.4), pose(.5, (2, 14), shut_=True, curl=.8), pose(.6, (2, 15), shut_=True, curl=1.)])
    F, A = reelup(fr); p = Boss(F[0], room=(0, 0, 0)); p.T, p.h = 0, ft + 1; return p, F, A, at(30, 0)[0]
@boss
def egg():
    """A sac of silk on threads, with somebody in it."""
    W, H = 84, 84; ft = H - 5; SILK = '4b4a58 84868f a5a6a6 c7c5bb e4e0d2'
    @once
    def body(sq, tilt):
        s = Sculpt(W, H, 3); X, Y = s.X, s.Y; cy = ft - 25 + sq; b = s.layer(SILK, [('e', 42, cy, 18 + sq * .7, 25 - sq, tilt), ('e', 42, cy - 18, 8, 9, tilt), ('e', 42, ft - 3, 25, 4.4)], k=1.5, z=0, deep=7, tint=-.16); s.fur(b, lambda x, y: (1, (y - cy) * .03 + .25 * np.sin(x * .2)), 12, 4.4, 1.7, 5, .2, out=False); s.fur(b, lambda x, y: (-.6, 1), 14, 9, 1.1, 8, .16, out=False)
        n = noise(H, W, 7, 5); leg = np.zeros((H, W), bool)   # what's folded up inside
        for pts in ([(33, cy - 8), (28, cy + 2), (36, cy + 12)], [(39, cy - 12), (36, cy + 1), (43, cy + 13)], [(50, cy - 8), (55, cy + 3), (47, cy + 12)]):
            for x, y in [q[:2] for q in bez([(*a, 0) for a in pts], 14)]: leg |= np.hypot(X - x, Y - y) < 1.5
        core = np.hypot((X - 42) / 11., (Y - cy - 1) / 13.) < 1 + (n - .5) * .5; s.paint(b, '2b1a18 452b22 5a2c44 86485e b47080 d8a0a0', core, -.16); s.paint(b, '17131c 2b1a18 3c141c 5a2c44', leg & core, -.3)
        o = solo(s.done()); K = dict(w='c7c5bb', v='e4e0d2')
        for (x0, y0), (x1, y1) in (((30, cy - 14), (6, ft)), ((26, cy + 2), (1, ft)), ((54, cy - 14), (78, ft)), ((58, cy + 2), (82, ft)), ((42, cy - 22), (42 + tilt, 2))):
            for i in range(80):
                t = i / 79; x, y = R(x0 + (x1 - x0) * t), R(y0 + (y1 - y0) * t + 4 * t * (1 - t) * 4)
                if 0 <= y < H and 0 <= x < W and o[y, x, 3] == 0: o[y, x] = hexc('c7c5bb' if i % 5 else 'e4e0d2')
        return o
    def one(ph=0., tilt=0, sq=0, tear=0, glow=0.):
        o = body(sq, tilt).copy(); cy = ft - 25 + sq
        if glow: Y, X = np.mgrid[0:H, 0:W]; b = np.tile(BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W] / 16; m = (np.hypot((X - 42) / 12., (Y - cy) / 14.) < glow - b * .4) & (light_(o) > 40) & (light_(o) < 62); o[m] = hexc('b47080')
        for i in range(tear): text(o, 36 + i * 4, cy - 16 + i * 5, ['kk  ', ' kk ', '  kk', ' kk '], dict(k='17131c'))
        if tear > 2: text(o, 38, cy - 4, ['kk kk', 'kr rk'], dict(k='17131c', r='8e2f32'))
        return o
    from foes import light as light_
    F, A = reelup(dict(idle=[one(i / 8, (0, 0, 0, 0, 5, -5, 3, 0)[i], glow=.7 + .3 * sin(i / 8)) for i in range(8)], wind=[one(.2, 6, tear=1), one(.4, -7, tear=2, glow=1.)], attack=[one(.5, -9, tear=2), slide(one(.6, -12, tear=2, glow=1.), -4), one(.7, 5, 3, tear=2), one(.9, 0, tear=2)], hurt=[slide(one(.3, 9, 3, tear=1), 3), one(.5, 4, tear=1)], trick=[one(.2, 0, 4, tear=2), one(.5, 0, tear=3, glow=1.), one(.8, 0, tear=3)], fall=[slide(one(.3, 10, 4, tear=3), 3), drop(one(.5, 0, 6, tear=3), 14, 20, ft), crumb(drop(one(.6, 0, 6, tear=3), 34, 16, ft), 12, 2, ('c7c5bb', '84868f'), ft - 24, ft, 12, 72), drop(one(.7, 0, 6, tear=3), 48, 14, ft)]))
    p = Boss(F[0], room=(0, 0, 0)); p.T, p.h = 0, ft + 1; return p, F, A, 42
# ---- Lord Umber
@once
def _umber():
    s = umber_body(); n0 = len(s.layers); umber_head(s); L = s.layers; return s, L, L[n0:]
@boss
def umber():
    s, L, head = _umber(); X0, Y0 = 60, 26; W, H = 300, 222; ft = Y0 + 190; by = {}; 
    from beast import FX, FY
    na = [l for l in L if l.z in (19, 20, 21)]; fa = [l for l in L if l.z in (-1, 0) and l.V[60:90, 10:40].any() and l.m[60:90, 10:45].sum() > 150 and not l.m[120:, :].any() or getattr(l, 'arm', '') == 'far']; skirt = [l for l in L if l.z in (-8, -6)]; rest = [l for l in L if l not in na and l not in fa and l not in skirt and l not in head]
    pl = lambda o: put(o, H, W, X0, Y0); G = {k: pl(s.only(*v)) for k, v in dict(na=na, fa=fa, skirt=skirt, rest=rest).items()}
    from locks import umber_hair; bk, dn_, br = umber_hair(); G['back'], G['hair'] = pl(bk), pl(dn_); ear = [l for l in head if l.z == 40]; face = [l for l in head if l.z != 40]; bare_ = eye(s.only(*face)); hd = over(over(bare_, br), s.only(*ear)); G['head'] = pl(hd); hs = bare_.copy(); text(hs, 55, 34, ['kkkk    ', 'bccccc  ', ' kkkkkk ', '  bbbb  '], dict(k='452b22', b='8f7a7e', c='dcc0b0')); G['shut'] = pl(over(over(hs, br), s.only(*ear))); blank = np.zeros((s.h, s.w, 4), np.uint8); hnd = hands(blank.copy()); far_ = hnd.copy(); far_[78:] = 0; near_ = hnd.copy(); near_[:78] = 0; G['fh'] = pl(far_); G['nh'] = pl(near_)
    ve = pl(np.repeat((next(l for l in L if l.z == 5).m)[..., None].astype(np.uint8), 4, 2))[..., 0] > 0; Y, X = np.mgrid[0:H, 0:W]; b = (np.tile(BAYER, (H // 4 + 1, W // 4 + 1))[:H, :W] + .5) / 16; sx, sy = X0 + 90, Y0 + 72; fx, fy = X0 + 60, Y0 + 72
    def fire(o, x, y, ph, big=1.):
        q = o.copy()
        for w, h, c in ((6.6, 27, 'b44a40'), (5.6, 24, 'ff9a30'), (4, 17, 'ffd048'), (2.4, 10, 'fff4b0')):
            t = (y - Y) / (h * big); sw = 1.6 * np.sin(t * 4.2 + ph * 6.28) * np.clip(t, 0, 1) * 1.5; r = w * (.6 + .4 * big) * np.sqrt(np.clip(np.sin(np.clip(t, 0, 1) ** .62 * np.pi), 0, 1)); m = (np.abs(X - x - sw) < r) & (t > 0) & (t < 1); q[m] = hexc(c)
        return ember(q, x, y - 12 * big, 28 * big, ('ffd048', 'ff9a30', 'b57c34'), v=.62 + .05 * np.sin(ph * 6.28), on=False)
    def rot(x, y, cx, cy, d): a = np.radians(d); return cx + (x - cx) * np.cos(a) - (y - cy) * np.sin(a), cy + (x - cx) * np.sin(a) + (y - cy) * np.cos(a)
    def lord(ph=0., near=0., far=0., hdg=(0, 0, 0), big=1., low=0, l=0, shut_=False, coat=0., dn=None):
        m = G['skirt'][..., 3] > 0; q = over(np.zeros((H, W, 4), np.uint8), wave(G['back'], G['back'][..., 3] > 0, 2, 50, -ph, X0 + 90, X0 + 140, up=True)); q = over(wave(G['skirt'], m, 2.4 + coat, 46, -ph, X0 + 96, X0 + 160, up=True), q); q = over(over(q, turn(over(G['fa'], G['fh']), far, fx, fy) if far else over(G['fa'], G['fh'])), G['rest'])
        up = over(wave(G['hair'], G['hair'][..., 3] > 0, 1.6, 40, -ph, Y0 + 40, Y0 + 110), G['shut' if shut_ else 'head']); up = turn(up, hdg[2], X0 + 74, Y0 + 56) if hdg[2] else up; arm = over(G['na'], G['nh']); arm = turn(arm, near, sx, sy) if near else arm
        q = over(over(q, slide(up, hdg[0], hdg[1])), arm) if near < 24 else over(over(q, arm), slide(up, hdg[0], hdg[1])); x, y = rot(X0 + FX + 1.5, Y0 + 92, sx, sy, near)
        if dn is not None: q = dn(q)
        if big > 0 and 'mark' not in G: q = fire(q, x, y + (3 if near > 20 else 0), ph, big)
        q = drop(q, low, Y0 + 104, Y0 + 176) if low else q; q = lean(q, l, foot=ft, top=10) if l else q; return stand(q, 0, ft)
    def opened(ph, lit_):
        def f(o):
            o = o.copy(); v = ve & (o[..., 3] > 0); k = np.sin((Y - Y0 - 60) * .55 + (ph if lit_ else -ph) * 6.28)
            if lit_: o[v] = hexc('64202a'); o[v & (k > -.2)] = hexc('ff9a30'); o[v & (k > .5)] = hexc('ffd048'); return ember(o, X[ve].mean(), Y[ve].mean(), 36, ('ffd048', 'ff9a30', 'b57c34'), v=.6 + .06 * sin(ph), on=False)
            o[v] = hexc('17131c'); o[v & (k > .5)] = hexc('38284c'); d = np.hypot(X - X[ve].mean(), (Y - Y[ve].mean()) / 2) / 62; o[(o[..., 3] == 0) & (.55 + .1 * sin(ph) - d > b)] = hexc('201830'); return o
        return f
    sp = lambda q, n, a, x, y: sparks(q, x, y, a, ('fff4b0', 'ff9a30', 'b44a40'), n, 60, 26, 9); st = lambda i, n=8, **k: lord(i / n, 2.5 * sin(i / n), 3 * sin(i / n + .2), (0, R(.6 - .6 * cos(i / n)), 0), 1 + .06 * sin(2 * i / n), R(.6 - .6 * cos(i / n)), shut_=(i == 6 and n == 8), **k)
    def reel():
        fr = dict(idle=[st(i) for i in range(8)], wind=[lord(.2, 16, -10, (2, 0, 3), 1.2, 2, 4), lord(.4, 52, -22, (4, -1, 7), 1.6, 3, 8, coat=2)], attack=[slide(lord(.5, 40, 8, (-1, 0, 0), 1.7, 0, -4, coat=3), -6), slide(lord(.6, -8, 16, (-4, 2, -7), 2., 3, -12, coat=5), -14), slide(lord(.7, -10, 14, (-4, 2, -6), 1.6, 3, -11, coat=4), -12), lord(.9, -2, 4, (-1, 0, -2), 1., 1, -4)],
            hurt=[slide(lord(.3, 14, -14, (4, 2, 10), .7, 4, 11, True, 3), 6), lord(.5, 6, -6, (2, 1, 5), .8, 2, 5, True)], trick=[lord(.2, 20, -6, (0, 1, -3), 1.2, 3), slide(lord(.5, 50, -24, (2, -2, 6), 1.8, 0, coat=3), 0, -3), lord(.8, 34, -10, (1, 0, 2), 1.3)],
            ult=[lord(.1, 40, -20, (2, 0, 5), 1.5, 3), sp(slide(lord(.3, 50, -30, (3, -2, 9), 2.3, coat=5), 0, -4), 18, .3, X0 + 40, Y0 + 26), sp(slide(lord(.6, 53, -32, (3, -2, 10), 2.6, coat=6), 0, -5), 24, .6, X0 + 40, Y0 + 22), lord(.85, 40, -14, (1, 0, 3), 1.6, 1)],
            open=[st(i, 4, dn=opened(i / 4, True)) for i in range(4)], dark=[lord(i / 4, 2 * sin(i / 4), 0, (0, 1, 0), .0, R(.6 - .6 * cos(i / 4)), dn=opened(i / 4, False)) for i in range(4)])
        base = lord(.3, 10, -10, (3, 2, 8), 0, 0, 0, True); dd = lambda n, l: slide(lean(drop(base, n, Y0 + 60, ft - 6), l, foot=ft, top=10), R(l * .4)); fr['fall'] = [slide(lord(.3, 16, -16, (4, 2, 12), .4, 6, 12, True, 3), 6), dd(46, 10), dd(96, 6), dust(dd(136, 3), ft, X0 + 30, X0 + 150, .5, ('4b4a58', '64202a'))]
        return reelup(fr)
    F, A = reel(); keep = dict(G); blank_ = np.zeros((H, W, 4), np.uint8); spots = {}   # where his eye is in every one of them, and where the flame stands in his hand: the same moves again with nothing but a mark in its place
    for name, on_, (mx, my) in (('eye', ('head', 'shut'), (X0 + 58, Y0 + 35)), ('fire', ('nh',), (X0 + FX + 1, Y0 + 92))):
        mk = blank_.copy(); mk[my - 2:my + 3, mx - 2:mx + 3] = (255, 0, 255, 255); G.update({k: blank_ for k in keep}, mark=blank_); G.update({k: mk for k in on_}); at_ = []
        for f in reel()[0]: ys, xs = np.where((f[..., 0] == 255) & (f[..., 1] == 0) & (f[..., 2] == 255)); at_.append([int(round(xs.mean())), int(round(ys.mean()))] if len(xs) else at_[-1])
        spots[name] = at_
    G.clear(); G.update(keep); p = Boss(F[0], room=(0, 0, 0)); p.T, p.h = 0, ft + 1; p.extra = spots; return p, F, A, X0 + 82

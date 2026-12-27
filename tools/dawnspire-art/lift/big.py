"""The three who fill a screen in the story, drawn at twice the dots from the start (nothing here is an enlarged picture): Becalyn, her and him."""
import portrait as P
from portrait import *
from cast import mirror
LH = 150  # logical rows: their clothes go on down past the bottom
def line(o, pts, w, c): P.strand(o, pts, w, c + ' ' + c, .5, line=False); return o
def oval(cx, cy, rx, ry): return ((P.X - cx) / rx) ** 2 + ((P.Y - cy) / ry) ** 2 <= 1
def fill(o, m, c): o[..., 3][m] = 255; o[..., :3][m] = hexc(c)[:3]; return m
class BigFace:
    """Eyes, brows and mouth at the finer dots. ex: middle of each eye; ey: their row."""
    def __init__(s, iris, lash='2b1a18', brow='63402c', skin='fair', ex=(41.6, 58.6), ey=46.4, mouth=(50, 57.6), man=False, lip=('8e2f32', 'cf7460')): s.__dict__.update({k: v for k, v in locals().items() if k != 's'})
    def on(s, o, eyes='open', mouth='rest', brow=0.):
        o = o.copy(); k = SKINS[s.skin]; I = s.iris.split(); X, Y = P.X, P.Y; ey = s.ey
        for n, cx in enumerate(s.ex):
            d = -1 if n == 0 else 1; f = lambda p: [(cx + d * x, ey + y) for x, y in p]; rx, ry = (4.3, 2.7) if s.man else (4.2, 3.7)
            if eyes in ('open', 'half', 'glad'):
                low = {'open': 0, 'half': 1.9, 'glad': .5}[eyes]; w = oval(cx, ey + .3, rx, ry) & (Y > ey - ry + low * 1.0 + .2); fill(o, w, 'f6ecd0'); ir = oval(cx - d * .25 + .2, ey + .2, 2.5 if not s.man else 2.3, ry * .98) & w
                fill(o, ir, I[1]); fill(o, ir & (Y < ey - .4 + low * .4), I[0]); fill(o, ir & (Y > ey + 1.7) & (np.abs(X - cx) < 1.9), I[2]); fill(o, oval(cx - d * .25 + .2, ey + .1, 1.15, 1.7 if not s.man else 1.3) & ir, '17131c'); hx = cx - 1.2; fill(o, (np.abs(X - hx) < .8) & (np.abs(Y - ey + 1.25 - low * .9) < .8) & w, 'fbf4e4'); fill(o, (np.abs(X - cx - 1.2) < .3) & (np.abs(Y - ey - 1.6) < .3), 'fbf4e4')
                fill(o, w & (Y < ey - ry + low + 1.3), 'd3bd94'); top = -ry + low
                P.strand(o, f([(-3.6, top + 1.5), (-1.6, top + .1), (1.4, top - .1), (3.6, top + 1.1), (5.4, top + 1.9 if not s.man else top + 1.4)]), (.45, .8, .95, 1., .35) if not s.man else (.5, .7, .75, .7, .3), s.lash + ' ' + s.lash, .5, line=False)
                if not s.man: line(o, f([(3.8, top + 1.6), (5.2, top + 3.4)]), (.5, .25), s.lash)
                line(o, f([(-1.6, ry + .5), (.8, ry + .75), (2.8, ry - .1)]), (.28, .32, .28), k[1]); line(o, f([(-2.6, top - 1.4), (.6, top - 1.9), (3.8, top - .7)]), (.25, .3, .25), k[2])
            elif eyes == 'shut':
                P.strand(o, f([(-3.6, 1.2), (-1.4, 2.5), (1.6, 2.5), (4.4, .8)]), (.4, .75, .8, .35), s.lash + ' ' + s.lash, .5, line=False)
                for a, b in ((3.6, 1.6), (2., 2.6)): line(o, f([(a, b), (a + 1.2, b + 1.3)]), (.4, .22), s.lash)
            elif eyes == 'arch': P.strand(o, f([(-4., 2.), (-1.8, -.6), (1.4, -.8), (4.4, 1.6)]), (.4, .8, .85, .4), s.lash + ' ' + s.lash, .5, line=False)
            by = -7.4 + brow * -1; P.strand(o, f([(-4.2, by + 1 - brow * 1.1), (-.6, by - .3), (4.8, by + 1.5 + brow * .5)]), (.5, .85, .3) if not s.man else (1., 1.15, .4), s.brow + ' ' + s.brow, .5, line=False)
            bl = oval(cx + d * 1.5, ey + 7.2, 3., 1.3); fill(o, bl & ((np.floor(X * P.K) + np.floor(Y * P.K)) % 2 == 0), k[5])
        line(o, [(51.2, 51.2), (51.9, 53.2), (50.6, 54)] if s.man else [(50.8, 52.6), (51.4, 53.6), (50.6, 54)], (.3, .4, .35), k[2] if not s.man else k[1]); mx, my = s.mouth; a, b = s.lip
        if mouth == 'rest': line(o, [(mx - 2.6, my - .2), (mx, my + .3), (mx + 2.6, my - .3)], (.3, .45, .3), a); line(o, [(mx - 1.2, my + 1.6), (mx + 1.2, my + 1.6)], (.35, .35), b)
        elif mouth == 'smile': line(o, [(mx - 3.8, my - .9), (mx - 1.6, my + .7), (mx + 1.6, my + .7), (mx + 3.8, my - 1.)], (.35, .5, .5, .35), a); line(o, [(mx - 1.2, my + 2.2), (mx + 1.2, my + 2.2)], (.35, .35), b)
        elif mouth in ('talk', 'small', 'laugh'):
            w, h = dict(talk=(3.4, 2.4), small=(2.2, 1.5), laugh=(5., 4.2))[mouth]; m = (np.abs(X - mx) <= w) & (Y >= my - 1) & (((X - mx) / w) ** 2 + ((Y - my + 1) / (h * 1.45)) ** 2 <= 1); fill(o, m, '3c141c'); fill(o, m & (Y < my - 1 + min(1.2, h * .4)) & (np.abs(X - mx) < w - .7), 'f6ecd0'); fill(o, m & oval(mx, my + h * 1.05, w * .75, h * .5), 'b44a40'); e = rim(m); fill(o, e, a); line(o, [(mx - 1.1, my + h * .5 + 1.9), (mx + 1.1, my + h * .5 + 1.9)], (.35, .35), b)
        elif mouth == 'sad': line(o, [(mx - 2.6, my + .9), (mx, my - .3), (mx + 2.6, my + .8)], (.3, .45, .3), a); line(o, [(mx - 1.1, my + 1.9), (mx + 1.1, my + 1.9)], (.35, .35), b)
        return calm(o)
def star(o, x, y, r):
    a = [(x + (r if i % 2 == 0 else r * .48) * np.sin(i * np.pi / 5), y - (r if i % 2 == 0 else r * .48) * np.cos(i * np.pi / 5)) for i in range(10)]; blob(o, area(a, False), '8a5424 d4a24c e8c878 f4e2ae', .7, puff=1.4)
BRN = '2b1a18 452b22 63402c 855a3a a67a50 c49c70'; TEAL = 'moss:0:5'; GO = 'gold:0:6'
def wave(ls, t): return [([(x + np.sin(y / 11 - t) * max(0, y - 48) / 42 * 1.1, y) for x, y in p], w) for p, w in ls]
def becalyn_big(t=0.):
    o = blank(); back = [([(40, 20), (28, 36), (25, 58), (31, 78), (23, 98), (28, 120)], (5, 8, 8, 7, 5, 2)), ([(36, 24), (22, 44), (21, 66), (14, 86), (19, 108)], (4, 6, 6, 4.4, 1.4)), ([(42, 24), (32, 46), (34, 70), (28, 92), (33, 116)], (5, 7, 7, 6, 2))]
    back += [([(33, 30), (24, 48), (25, 64), (17, 80), (20, 94)], (2, 3.4, 3.2, 2.4, .6)), ([(30, 40), (22, 56), (27, 74), (20, 92), (25, 110)], (1.6, 2.6, 2.6, 2, .6)), ([(26, 62), (17, 76), (13, 90), (17, 100)], (1, 2, 1.6, .5))]
    for i, (p, w) in enumerate(wave(back, t)): v = .3 if i < 3 else .46; strand(o, p, w, BRN, v, (52, 12), .14); strand(o, mirror(p), w, BRN, v - .05, (52, 12), .14)
    fill(o, oval(50, 28, 14, 12), '452b22')
    torso(o, TEAL, top=74, wide=35, neck=9, bot=160, base=.55, folds=((-24, 6, 3), (-13, 3, 2), (11, -3, 2), (22, -6, 3), (30, -8, 2)))
    head(o, 'lady', 'fair', neck=6, ears=True); v = area([(43, 67), (57, 67), (63, 75), (50, 90), (37, 75)], False); put(o, v, .5, 'fbe0c4 fbe0c4'); fill(o, v & (P.Y < 71 + (50 - P.X) * .1), 'f0c09c'); fill(o, (np.abs(P.X - 50 - (P.Y - 74) * .02) < .3) & (P.Y > 82) & v, 'f0c09c'); line(o, [(41, 73.4), (45, 74.6)], (.3, .3), 'f0c09c'); line(o, [(55, 74.6), (59, 73.4)], (.3, .3), 'f0c09c')
    pan = area([(43, 84), (50, 91), (57, 84), (60, 160), (40, 160)], False); blob(o, pan, 'sand:2:6', .7, extra=-.12 * (np.abs(P.X - 46 + (P.Y - 90) * .05) < .5) - .12 * (np.abs(P.X - 53 - (P.Y - 90) * .05) < .5))
    for a in (1, -1):
        m = lambda p: p if a > 0 else mirror(p); strand(o, m([(36.5, 74), (43, 83), (50, 91)]), (1.3, 1.5, 1.4), GO, .62); strand(o, m([(43, 84), (41.5, 110), (39.5, 160)]), (1.1, 1.1, 1.2), GO, .56)
    strand(o, [(43, 67), (46.6, 74), (50, 77), (53.4, 74), (57, 67)], (.5,) * 5, GO, .62, line=False); star(o, 50, 79.4, 3.4)
    for y in (98, 108, 118, 128): fill(o, oval(50, y, .8, .8), 'd4a24c')
    front = [([(33.4, 32), (32.4, 46), (31, 60), (35, 74), (29, 90), (33, 106), (28, 124)], (2, 3, 4.6, 4.8, 4.4, 3.4, 1)), ([(33, 52), (26, 68), (28, 84), (21, 100), (24, 116)], (2, 4, 4.4, 3.4, 1)), ([(38, 56), (38.5, 70), (35, 84), (38, 100), (35, 114)], (1, 2.6, 3, 2.4, .7)), ([(31, 66), (25, 82), (27, 98), (22, 110)], (.6, 1.6, 1.5, .5)), ([(35, 78), (31, 94), (34, 110)], (.5, 1.3, .5))]
    for i, (p, w) in enumerate(wave(front, t)): strand(o, p, w, BRN, .56 if i < 3 else .74, (62, 9), .2); strand(o, mirror(p), w, BRN, .5 if i < 3 else .68, (62, 9), .2)
    top = [([(50, 15), (39, 18), (31, 31), (31, 50)], (2, 5.4, 5.4, 2)), ([(50, 15), (42, 19), (35, 31), (34, 46)], (2, 4.6, 4.6, 1.6)), ([(50, 17), (45.5, 23), (39.5, 33), (36, 42)], (1.4, 3.6, 3.8, 1)), ([(49.6, 18), (47, 26), (42, 34.4)], (.8, 1.8, .5)), ([(48, 15.4), (38, 21), (33.6, 33)], (.5, 1.1, .5)), ([(46, 15), (35, 22), (30, 36)], (.5, 1.1, .5)), ([(49, 20), (43.6, 28), (38, 37)], (.4, .9, .4))]
    for i, (p, w) in enumerate(top): strand(o, p, w, BRN, .56 if i < 4 else .76, (26, 5), .3); strand(o, mirror(p), w, BRN, .5 if i < 4 else .7, (26, 5), .3)
    star(o, 33.4, 32, 3.6); star(o, 66.6, 32, 3.6)
    for x in (33.4, 66.6): line(o, [(x, 53), (x, 55)], (.4, .4), 'd4a24c'); blob(o, oval(x, 57.6, 1.2, 2.2), GO, .7, puff=1)
    return finish(o)
BEC = lambda: BigFace('263d2c 567a48 a4ba7a', '2b1a18', '855a3a', 'fair', ey=46.4, mouth=(50, 57.6))
YEL = '5c3418 8a5424 b57c34 d4a24c e8c878 f4e2ae'
def her_big(t=0.):
    o = blank(); back = [([(40, 20), (27, 36), (25, 56), (30, 76), (22, 96), (27, 118)], (5, 8, 8, 7, 5, 2)), ([(36, 24), (21, 46), (20, 66), (12, 84), (16, 104)], (4, 6, 6, 4.4, 1.4))]
    back += [([(33, 30), (23, 48), (24, 64), (15, 80), (19, 94)], (2, 3.4, 3.2, 2.4, .6)), ([(30, 40), (21, 56), (26, 74), (18, 92), (23, 108)], (1.6, 2.6, 2.6, 2, .6)), ([(25, 62), (15, 76), (10, 90), (14, 100)], (1, 2, 1.6, .5))]
    for i, (p, w) in enumerate(wave(back, t)): v = .28 if i < 2 else .46; strand(o, p, w, YEL, v, (52, 12), .14); strand(o, mirror(p), w, YEL, v - .05, (52, 12), .14)
    fill(o, oval(50, 28, 14, 12), '8a5424')
    torso(o, 'sand:1:6', top=73, wide=37, neck=9, bot=160, base=.66); head(o, 'lady', 'warm', neck=6, ears=False)
    for a in (1, -1):
        m = lambda p: p if a > 0 else mirror(p); e = area(m([(33.5, 45), (26, 40), (17.5, 36.5), (21, 44), (27, 51), (33.5, 54)])); blob(o, e, 'b87050 dc9a74 f0c09c', .7, line='8a4a38', puff=2); i = area(m([(31, 46.4), (26, 43), (21.6, 40), (25, 46.4), (30, 50)])); fill(o, i, 'dc9a74'); line(o, m([(30, 48), (25, 43.6)]), (.4, .3), 'b87050')
    vest = area([(33, 90), (42, 84), (50, 92), (58, 84), (67, 90), (68, 160), (32, 160)], False); blob(o, vest, 'wood:0:5', .5); 
    for y in (100, 110, 120): line(o, [(45, y), (55, y + 5)], (.45, .45), 'dcc096'); line(o, [(55, y), (45, y + 5)], (.45, .45), 'dcc096')
    for a in (1, -1): m = lambda p: p if a > 0 else mirror(p); strand(o, m([(35, 72), (34, 82), (37, 94)]), (2.4, 2.6, 2.6), 'wood:0:5', .52); strand(o, m([(41, 72), (45, 79), (50, 83)]), (1.6, 1.8, 1.6), 'sand:1:6', .8)
    S = 'red:0:5'; strand(o, [(39, 66), (44.5, 72), (51, 74), (57, 72), (61, 66)], (2, 3.2, 3.6, 3.2, 2), S, .56); strand(o, [(51, 75), (57, 82), (60, 91)], (1.6, 3.8, .8), S, .5); strand(o, [(50, 75), (46.6, 83), (48, 93)], (1.6, 4, .8), S, .6); blob(o, oval(51, 75.4, 3.6, 3.2), S, .7, puff=2)
    front = [([(33, 34), (32, 48), (31, 62), (35, 76), (28, 92), (32, 108), (27, 122)], (2, 3, 4.6, 4.8, 4.4, 3.2, 1)), ([(33, 54), (25, 70), (27, 86), (19, 100), (23, 114)], (2, 4, 4.4, 3.2, 1)), ([(38, 56), (38, 70), (34, 84), (36, 100)], (1, 2.6, 2.8, .8)), ([(30, 68), (24, 84), (25, 100)], (.6, 1.5, .5)), ([(34, 80), (29, 96), (32, 110)], (.5, 1.3, .5))]
    for i, (p, w) in enumerate(wave(front, t)): strand(o, p, w, YEL, .54 if i < 3 else .74, (62, 9), .2); strand(o, mirror(p), w, YEL, .48 if i < 3 else .68, (62, 9), .2)
    top = [([(55, 15), (40, 15), (30, 29), (31, 52)], (2, 5.6, 5.6, 2)), ([(55, 15), (64, 19), (69, 32), (67, 50)], (2, 5, 4.8, 1.6)), ([(55, 16), (45, 19), (36.6, 31), (34, 44)], (2, 5, 4.6, 1)), ([(55, 16), (50, 23), (42, 33), (37, 39)], (1.6, 4.4, 3.8, .8)), ([(55, 17), (53, 26), (47, 34), (43, 37)], (1.2, 3.2, 2.4, .6)), ([(56, 16), (61, 22), (64.6, 32), (64.6, 42)], (1.4, 3.6, 3.2, .8)), ([(52, 15.6), (40, 19), (32.6, 32)], (.5, 1.1, .5)), ([(53, 18), (46, 26), (38.6, 34)], (.4, 1., .4)), ([(54, 20), (50, 27), (45, 33.6)], (.4, .8, .4)), ([(58, 17), (65, 25), (67.4, 36)], (.4, 1., .4))]
    for i, (p, w) in enumerate(top): strand(o, p, w, YEL, .54 if i < 6 else .78, (25, 5), .3)
    return finish(o)
HER = lambda: BigFace('8a5424 b57c34 e8c878', '2b1a18', '8a5424', 'warm', ey=46.4, mouth=(50, 57.6))
def him_big(t=0.):
    o = blank(); s = [([(38, 28), (30, 38), (28, 52), (33, 60)], (4, 5, 4, .8)), ([(36, 32), (31, 46), (35, 58)], (3, 4, .8))]
    for p, w in s: strand(o, p, w, YEL, .36); strand(o, mirror(p), w, YEL, .3)
    torso(o, 'sand:1:6', top=71, wide=41, neck=12, bot=160, base=.64); head(o, 'man', 'warm', neck=8.4)
    for a in (1, -1): m = lambda p: p if a > 0 else mirror(p); v = area(m([(37, 68), (48, 86), (47.6, 160), (19, 160), (20, 82), (28, 71)]), False); blob(o, v, 'wood:0:5', .54 if a > 0 else .46); c = area(m([(39, 65), (47.6, 78), (39, 83), (31, 70)]), False); blob(o, c, 'sand:1:6', .82 if a > 0 else .74)
    for y in (100, 112, 124): blob(o, oval(45.4, y, 1.4, 1.4), GO, .7, puff=1)
    S = 'red:0:5'; strand(o, [(41, 67), (45, 73), (50, 75), (55, 73), (59, 67)], (2, 3, 3.4, 3, 2), S, .56); strand(o, [(50, 76), (56, 84), (58, 94)], (1.6, 3.8, .8), S, .5); strand(o, [(50, 76), (46, 85), (47, 96)], (1.6, 4, .8), S, .6); blob(o, oval(50, 76.4, 3.6, 3.2), S, .7, puff=2)
    wd = lambda p: [(x + np.sin(t + y / 9) * max(0, 34 - y) * -.02, y) for x, y in p]
    top = [([(56, 14), (42, 12), (30, 18), (21, 25)], (2, 5, 4, .6)), ([(56, 15), (40, 17), (28, 27), (24, 38)], (2, 5.4, 4.6, .6)), ([(56, 15), (66, 16), (74, 25), (78, 33)], (2, 4.6, 4, .6)), ([(56, 16), (66, 22), (71, 33), (71, 46)], (2, 5, 4.4, .8)), ([(56, 16), (42, 21), (33, 31), (31, 44)], (2, 5.4, 4.6, .8)), ([(56, 16), (46, 24), (38, 34), (37, 40)], (2, 5, 3.6, .6)), ([(56, 16), (51, 26), (45, 34), (44, 39)], (1.6, 4, 2.8, .6)), ([(56, 16), (62, 26), (63, 36), (60, 40)], (1.6, 4, 3, .6)), ([(56, 15), (58, 26), (55, 34)], (1.4, 3, .6)), ([(54, 15), (50, 9), (42, 7)], (2.4, 2.6, .5)), ([(58, 15), (63, 9), (70, 10)], (2.2, 2.4, .5)), ([(52, 16), (40, 20), (31, 29)], (.4, 1, .4)), ([(54, 18), (46, 26), (40, 34)], (.4, 1, .4)), ([(58, 17), (66, 24), (69, 34)], (.4, 1, .4))]
    for i, (p, w) in enumerate(top): strand(o, wd(p), w, YEL, .54 if i < 11 else .78, (23, 5), .3)
    return finish(o)
HIM = lambda: BigFace('64202a 8a5424 d4a24c', '2b1a18', '8a5424', 'warm', ex=(41.6, 58.4), ey=46.4, mouth=(50, 58), man=True, lip=('8a4a38', 'dc9a74'))
if __name__ == '__main__':
    P.fine(2, 100, 134); a = [(becalyn_big(), BEC(), [('open', 'rest'), ('open', 'talk'), ('shut', 'smile')]), (her_big(), HER(), [('open', 'smile'), ('arch', 'laugh'), ('half', 'sad')]), (him_big(), HIM(), [('open', 'smile'), ('arch', 'laugh'), ('half', 'rest')])]; ps = [f.on(o, e, m) for o, f, v in a for e, m in v]; from truedots import worst; print([worst(p) for p in ps[::3]])
    show(ps, '/tmp/scenes_n.png', up=2, cols=3, bg=(40, 44, 70))
'''A few big things, each on a sheet of its own size.'''
def sheet_of(w, h, fn, k=1):
    P.fine(k, w, h); o = blank(); fn(o); o = finish(o); P.fine(1); return calm(o, lights=True)
def hat_big():
    N = '17131c 18203c 26345c 3a5282 587aa8'
    def f(o):
        br = area([(6, 98), (36, 84), (90, 80), (146, 86), (176, 100), (150, 108), (90, 112), (32, 108)]); blob(o, br, N, .52, puff=5); m = area([(34, 88), (90, 82), (148, 90), (140, 100), (90, 104), (42, 98)]); fill(o, m & (P.Y > 92), '17131c')
        c = area([(46, 96), (56, 66), (66, 40), (84, 20), (112, 10), (138, 16), (150, 30), (144, 36), (130, 32), (124, 44), (130, 70), (140, 94), (92, 102)]); blob(o, c, N, .56, puff=6, extra=.10 * np.sin(P.X * .16 + P.Y * .1))
        for p in ([(62, 60), (78, 68), (100, 66)], [(72, 40), (88, 50), (112, 44)], [(112, 14), (118, 26), (126, 32)]): line(o, p, (.8, 1.2, .6), '17131c')
        b = area([(47, 84), (92, 90), (137, 82), (140, 94), (92, 101), (45, 95)], False); blob(o, b, '18203c 26345c 3a5282', .5, puff=3); T = 'stone:3:7'
        strand(o, [(46, 84), (92, 90), (137, 82)], (1.2,) * 3, T, .6); strand(o, [(45, 95), (92, 101), (140, 93)], (1.2,) * 3, T, .6); strand(o, [(6, 98), (34, 107.6), (90, 111.6), (150, 107.6), (176, 100)], (1.1,) * 5, T, .62)
        bk = area([(100, 78), (112, 88), (102, 101), (88, 92)], False); blob(o, bk, T, .7, puff=2); blob(o, area([(100, 84), (106, 89), (101, 95), (95, 90)], False), '18203c 26345c', .5, puff=1)
    return sheet_of(182, 118, f)
def column(w, h, seed=1, ramp_='slate:1:7'):
    """A stone pillar of blocks."""
    r = np.random.default_rng(seed); o = np.zeros((h, w, 4), np.uint8); Yp, Xp = np.mgrid[:h, :w]; u = (Xp - w / 2) / (w / 2); v = .74 - .42 * np.clip(u + .35, 0, 9) ** 1.4 - .3 * np.clip(-u - .75, 0, 9); y = 0; j = np.zeros((h, w), bool); t = np.zeros((h, w))
    while y < h: n = int(r.integers(16, 25)); t[y:y + n] = r.random() * .14 - .07; j[y:y + 1] = True; c = int(r.integers(w // 4, 3 * w // 4)); j[y:y + n, c] = True; y += n
    for _ in range(h // 9): a, b = int(r.integers(0, h - 3)), int(r.integers(1, w - 6)); t[a:a + 2, b:b + int(r.integers(2, 6))] -= .16
    B = np.tile(BAY, (h // 4 + 1, w // 4 + 1))[:h, :w] - .5; R_ = ramp(ramp_); q = v + t; q[j] -= .26; q[np.roll(j, 1, 0)] += .1; o[..., :3] = R_[np.clip(np.floor((q + B * .16) * len(R_)), 0, len(R_) - 1).astype(int)]; o[..., 3] = 255; o[:, [0, -1], :3] = hexc('1b2433')[:3]; return o
def lamp_big(lit=False, S=1.):
    """The great lamp, drawn at any size."""
    w, h = int(150 * S), int(232 * S); G_ = '5c3418 8a5424 b57c34 d4a24c e8c878'; ST = 'slate:0:6'
    def f(o):
        s = lambda p: [(x * S, y * S) for x, y in p]; X, Y = P.X / S, P.Y / S; r = lambda x, y, a, b: (X >= x) & (X < x + a) & (Y >= y) & (Y < y + b)
        blob(o, area(s([(38, 200), (112, 200), (120, 231), (30, 231)]), False), ST, .5, puff=4); blob(o, area(s([(22, 219), (128, 219), (128, 231), (22, 231)]), False), ST, .56, puff=3); blob(o, area(s([(46, 186), (104, 186), (114, 203), (36, 203)]), False), G_, .5, puff=4, dith=.7)
        gl = r(35, 66, 80, 122); u, v = (X - 75) / 40, (Y - 66) / 122
        if lit: put(o, gl, 1.04 - np.hypot(X - 75, (Y - 128) * .72) / 62 * .7, 'cf7460 ff9a30 ffd048 fff4b0 fbf4e4', 1.)
        else:
            put(o, gl, .5 - u * .3 - v * .24, '17131c 18203c 1b2433 2a3548 3d4b60', 1.)
            for x0, ww in ((47, 5), (55, 2), (96, 2.4)): m = gl & (np.abs(X - x0 - (Y - 66) * .07) < ww / 2) & (Y > 76) & (Y < 172); o[..., :3][m & (P.BY + .5 < .7)] = hexc('7789a0')[:3]
            blob(o, area(s([(68, 166), (82, 166), (85, 187), (65, 187)]), False), G_, .5, puff=2)
        for x in (-40, -20, 0, 20, 40): m = r(75 + x - 2.6, 64, 5.2, 124); put(o, m, .95 - (X - 75 - x + 2.6) / 5.2 * .8, G_); o[..., :3][rim(m)] = hexc('5c3418')[:3]
        for y in (104, 146): m = r(33, y - 2, 84, 5); put(o, m, .95 - (Y - y + 2) / 5 * .7, G_); o[..., :3][rim(m)] = hexc('5c3418')[:3]
        blob(o, area(s([(30, 184), (120, 184), (123, 195), (27, 195)]), False), G_, .6, puff=2, dith=.5); d = ((X - 75) / 41) ** 2 + ((Y - 60) / 38) ** 2 <= 1; blob(o, d & (Y < 60), G_, .56, puff=9 * S, dith=.9)
        for a in (-26, 26): line(o, s([(75 + a * .16, 23), (75 + a * .85, 38), (75 + a, 59)]), (.6 * S,) * 3, '8a5424')
        blob(o, area(s([(34, 57), (116, 57), (124, 69), (26, 69)]), False), G_, .6, puff=2, dith=.5); blob(o, ((X - 75) / 7) ** 2 + ((Y - 20) / 7.6) ** 2 <= 1, G_, .66, puff=2 * S); m = r(73, 2, 4, 14); put(o, m, .9 - (X - 73) / 4 * .6, G_)
    return sheet_of(w, h, f)
def spire():
    """The very top of Dawnspire, as it's seen from the steps: the lamp room under its blue cone."""
    def f(o):
        ST = 'slate:2:7'; X, Y = P.X, P.Y
        sh = (np.abs(X - 50) < 21) & (Y > 96); put(o, sh, .74 - (X - 30) / 40 * .6 + .06 * ((np.floor(Y / 5) % 2) == 0), ST); o[..., :3][sh & ((Y % 5) < 1)] = hexc('566680')[:3]
        blob(o, area([(24, 88), (76, 88), (70, 98), (64, 104), (36, 104), (30, 98)], False), ST, .55, puff=2.5)
        g = (np.abs(X - 50) < 26) & (Y > 66) & (Y < 90); put(o, g, .7 - (X - 24) / 52 * .55, ST); o[..., :3][rim(g)] = hexc('3d4b60')[:3]
        for x in (31, 43.5, 56.5, 69): a = (np.abs(X - x) < 4.6) & (Y > 73) & (Y < 88) | (((X - x) / 4.8) ** 2 + ((Y - 74) / 5) ** 2 <= 1); fill(o, a, '17131c')
        for x in range(26, 76, 8): fill(o, (X >= x) & (X < x + 5) & (Y > 84) & (Y < 88), 'a0b0c0')
        c = area([(50, 6), (54, 26), (62, 46), (74, 62), (84, 69), (50, 73), (16, 69), (26, 62), (38, 46), (46, 26)]); blob(o, c, '26345c 3a5282 587aa8 86a6c8', .5, puff=5, extra=-.13 * ((Y + np.abs(X - 50) * .12) % 5 < 1.1) - .1 * (((X + (np.floor(Y / 5) % 2) * 3) % 6) < 1)); fill(o, (np.abs(X - 50) < .8) & (Y < 8), 'd4a24c')
    return sheet_of(100, 124, f)
def king_big(t=0):
    import cast; P.fine(2, 100, 134); o = blank(); G = cast.GREY
    for p in ([(39, 26), (32, 42), (30, 58), (31, 74)], [(37, 25), (29, 40), (27.5, 56), (25, 70)]): strand(o, p, (4, 5, 4.4, 1.4), G, .42, (34, 7)); strand(o, mirror(p), (4, 5, 4.4, 1.4), G, .38, (34, 7))
    torso(o, 'blue:0:5', top=70, wide=42, bot=160); m = area([(40, 68), (60, 68), (64, 160), (36, 160)], False); blob(o, m, 'gold:0:5', .5, line='5c3418', extra=.16 * (((np.floor(P.X) + np.floor(P.Y)) % 7 == 0) | ((np.floor(P.X) - np.floor(P.Y)) % 7 == 0)) * (P.Y > 74)); fill(o, (np.abs(P.X - 50) < .4) & (P.Y > 78), '5c3418')
    head(o, 'man', 'fair', neck=9, ears=False); F_ = '86485e d8a0a0 f0ccc0 e4e0d2 f6ecd0'; pts = [(41, 66), (30, 68), (21, 75), (17, 90), (18, 160), (34, 160), (35, 100), (38, 82), (46, 72)]; fur(o, pts, F_, .8, seed=2); fur(o, mirror(pts), F_, .8, seed=3, base=.54)
    for x0, x1, y1, w in ((36, 37, 66, 3.6), (64, 63, 66, 3.6), (39, 40, 72, 3.8), (61, 60, 72, 3.8), (43, 44, 77, 3.8), (57, 56, 77, 3.8), (50, 50, 82, 4.2), (47, 47, 79, 3), (53, 53, 79, 3), (45, 46, 74, 1.2), (55, 54, 74, 1.2), (41, 42, 68, 1.2), (59, 58, 68, 1.2)): strand(o, [(x0, 53 if abs(x0 - 50) > 10 else 60), ((x0 + x1) / 2 + (x0 - 50) * .05, (y1 + 56) / 2), (x1, y1)], (w * .8, w, .6), G, .66 if w > 2 else .86)
    for p in ([(50, 25), (43, 28), (36, 36)], [(48, 24), (38, 26), (33, 36), (33, 50)], [(50, 22), (40, 22), (31, 32), (28, 48)], [(46, 23), (36, 28), (32, 40)]): w = (3, 4.4, 1.6) if len(p) > 3 else (1, 2, .6); strand(o, p, w, G, .62, (30, 5)); strand(o, mirror(p), w, G, .56, (30, 5))
    y, w, tall = 19, 17, 9; c = [(50 - w, y - 1), (50 - w - 2, y - tall), (50 - w * .62, y - 4), (50 - w * .45, y - tall - 2), (50 - w * .2, y - 4), (50, y - tall - 4), (50 + w * .2, y - 4), (50 + w * .45, y - tall - 2), (50 + w * .62, y - 4), (50 + w + 2, y - tall), (50 + w, y - 1), (50 + w - 1, y + 4), (50, y + 6), (50 - w + 1, y + 4)]; blob(o, area(c, False), GO, .6, puff=2.4)
    for x, yy in ((50, y - tall - 4), (50 - w * .45, y - tall - 2), (50 + w * .45, y - tall - 2), (50 - w - 2, y - tall), (50 + w + 2, y - tall)): blob(o, oval(x, yy, 1.5, 1.5), GO, .75, puff=1)
    for x in (41, 50, 59): blob(o, oval(x, y + 2.4 + (x == 50) * .8, 1.9, 1.3), 'red:1:6', .7, puff=1)
    line(o, [(33.4, y), (50, y + 2.2 - 1.4), (66.6, y)], (.35,) * 3, 'f4e2ae'); o = finish(o); F = BigFace('26345c 3a5282 587aa8', '656674', '84868f', 'fair', ex=(41.6, 58.4), ey=46.6, mouth=(50, 61), man=True, lip=('64202a', 'b44a40')); q = F.on(o, 'open', 'small', brow=-.8)
    line(q, [(47.6, 47), (47.4, 52), (48.4, 54.6), (51.6, 54.8), (52.4, 53)], (.3, .3, .4, .4, .3), 'b87050')
    for sx in (-1, 1): strand(q, [(50, 55.6), (50 + sx * 5, 56.8), (50 + sx * 10.5, 61)], (1.2, 2.6, .8), G, .76)
    P.fine(1); return calm(q)
def teacup(s=1.):
    W_ = '84868f a5a6a6 c7c5bb e4e0d2 f6ecd0'
    def f(o):
        q = lambda x, y, rx, ry: ((P.X / s - x) / rx) ** 2 + ((P.Y / s - y) / ry) ** 2 <= 1; blob(o, q(19, 24, 17, 4), W_, .7, puff=1.6); blob(o, q(33, 13, 6, 6), W_, .6, puff=1.4); o[q(33, 13, 3, 3)] = 0; blob(o, area([(x * s, y * s) for x, y in ((5, 6), (33, 6), (30, 18), (24, 24), (14, 24), (8, 18))], False), W_, .7, puff=2.6); blob(o, q(19, 6, 14, 3), 'wood:1:5', .6, puff=1); r = (P.Y / s > 12) & (P.Y / s < 14.2) & (P.X / s > 7) & (P.X / s < 31); fill(o, r, '3a5282')
    return sheet_of(int(42 * s), int(30 * s), f)
def hand(skin='fair', cuff='blue:1:6'):
    """A hand round something, seen from outside: four fingers over the edge."""
    k = SKINS[skin]
    def f(o):
        S_ = ' '.join(k[1:5]); blob(o, area([(20, 26), (44, 30), (60, 44), (48, 58), (30, 60), (12, 44)]), cuff, .55, puff=4); blob(o, area([(8, 10), (22, 8), (32, 18), (34, 34), (24, 40), (10, 32)]), S_, .7, puff=3)
        for i, y in enumerate((10, 16.4, 22.6, 28)): strand(o, [(20, y + 1), (10, y), (3.4 + i * .8, y + 2.6)], (3.2, 3.2, 2.6), S_, .7)
    return sheet_of(64, 62, f)
if __name__ == '__main__' and sys.argv[1:] == ['things']: show([hat_big(), lamp_big(), lamp_big(True), column(30, 200), spire(), teacup(), hand(), king_big(), lamp_big(S=1.7)], '/tmp/scenes_n.png', up=2, cols=8, bg=(60, 66, 100))

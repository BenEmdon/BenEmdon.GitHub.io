"""Everybody on the map: big heads, plain dot eyes, 24 dots to a square. Rows: down, up, side (looking right). Four frames each: stand, step, stand, other step."""
import sys; from lift import *
SKIN, EYE = 'ffc890', '26140f'
def halfstep(o, cut, a=0, b=None):
    """The other foot forward: the legs of a step, turned over, between columns a and b."""
    o = o.copy(); b = o.shape[1] if b is None else b; xs = np.where(o[cut:, a:b, 3].any(0))[0] + a; a, b = xs.min(), xs.max() + 1; o[cut:, a:b] = o[cut:, a:b][:, ::-1].copy(); return o
def lift1(b, x0, x1, top=36, up=2):
    """From behind: one foot lifted."""
    o = b.copy(); n = b.shape[0] - top; o[top:, x0:x1] = 0; o[top - up:top - up + n, x0:x1] = b[top:, x0:x1]; return o
def stampon(o, x, y, rows, ink):
    for j, r in enumerate(rows):
        for i, c in enumerate(r):
            if c in ink and 0 <= y + j < o.shape[0] and 0 <= x + i < o.shape[1]: o[y + j, x + i] = hexc(ink[c])
    return o
LAMP = (['.kkk.', 'kgGgk', 'gwYwg', 'gYwYg', 'kgGgk'], dict(k='4a2610', g='b87420', G='e8a83c', w='fff8c8', Y='ffd050'))
def eyes(o, *at, y, h=3, w=2, lit=True, c=EYE):
    for x in at:
        dots(o, (c, x, y, w, h))
        if lit: dots(o, ('fff6e8', x, y, 1, 1))
    return o
def far(leg): q = leg.copy(); q[..., :3] = q[..., :3] * .72; return q
def lay(o, x, y, p): m = p[..., 3] > 0; o[y:y + p.shape[0], x:x + p.shape[1]][m] = p[m]; return o

def her():
    P = [rimfix(redot('03', b, size=467 / 42, k=40)) for b in figures('03')]
    for i, x in ((0, 12), (1, 11)): dots(P[i], (SKIN, x, 9, 8, 6), ('e8a068', x, 15, 7, 1), ('f0a078', x, 13, 1, 1), ('f0a078', x + 7, 13, 1, 1)); eyes(P[i], x + 1, x + 5, y=10)
    dots(P[2], (SKIN, 16, 9, 5, 6), ('e8a068', 16, 15, 4, 1), ('f0a078', 17, 13, 1, 1)); eyes(P[2], 18, y=10)
    f, fw, s, b, bw = P; bw = bw[1:] if bw.shape[0] > 42 else bw
    for o, x, y in ((f, 1, 33), (fw, 1, 33), (b, 21, 33), (bw, 22, 33)): stampon(o, x, y, *LAMP)
    st = s.copy(); st[34:] = 0; leg = f[34:, 8:12]; lay(st, 11, 34, far(leg)); lay(st, 13, 34, leg); stampon(st, 7, 32, *LAMP); stampon(s, 7, 32, *LAMP)
    return dict(down=[f, fw, f, halfstep(fw, 34, 6)], up=[b, lift1(b, 9, 14, 35), b, lift1(b, 14, 20, 35)], side=[st, s, st, s])
def him():
    f = figures('08'); G = lambda i, w, c=186: rimfix(chibi('08', f[i], c, 6.0, (11 if i != 3 else 10, 17.5), wide=w))
    a, w, s, b = [np.delete(o, 20, 0) for o in (G(0, (180, 304)), G(1, (440, 570)), G(3, (1060, 1200)), G(4, (1320, 1450), 196))]
    for o, x in ((a, 5), (w, 8)):
        dots(o, (SKIN, x, 11, 9, 6), ('e8a068', x + 1, 18, 6, 1)); eyes(o, x + 1, x + 6, y=12)
        dots(o, ('b87434', x + 1, 10, 2, 1), ('b87434', x + 6, 10, 2, 1), ('f0a078', x, 15, 1, 1), ('f0a078', x + 8, 15, 1, 1), ('c02c30', x + 2, 19, 6, 2), ('8c1c24', x + 3, 21, 4, 1), ('c02c30', x + 4, 21, 2, 3))
    dots(s, (SKIN, 3, 11, 6, 6), ('b87434', 4, 10, 2, 1), ('f0a078', 6, 15, 1, 1), ('c02c30', 5, 19, 5, 2)); eyes(s, 4, y=12); s = s[:, ::-1].copy()
    for o, x in ((a, 0), (w, 0), (b, 16)): stampon(o, x, 32, *LAMP)
    st = s.copy(); st[35:] = 0; leg = a[35:, 4:9]; lay(st, 8, 35, far(leg)); lay(st, 10, 35, leg)
    return dict(down=[a, w, a, halfstep(w, 33, 6, 21)], up=[b, lift1(b, 4, 10), b, lift1(b, 11, 16)], side=[st, s, st, s])
PINK = lambda L: (np.hypot(L[..., 1], L[..., 2]) > 7) & (np.abs((np.degrees(np.arctan2(L[..., 2], L[..., 1])) + 28 + 180) % 360 - 180) < 28)
def becalyn():
    G = lambda b, w, c: rimfix(chibi('09', b, c, 6.0, (9.2, 15.5), wide=w), bad=PINK)
    f, s, b = G((23, 164, 221, 679), (60, 190), 268), G((1386, 164, 1547, 679), (1386, 1547), 268), G((1573, 164, 1769, 679), (1600, 1740), 290)
    s = trim(tidy(s[:, 4:])); f, s, b = [trim(np.delete(o, [36, 38][:max(0, o.shape[0] - 42)], 0)) for o in (f, s, b)]
    dots(f, ('ffdcb4', 6, 10, 9, 6), ('ffdcb4', 8, 16, 5, 1), ('e8b088', 7, 16, 1, 1), ('e8b088', 13, 16, 1, 1), ('f4a890', 6, 14, 1, 1), ('f4a890', 14, 14, 1, 1)); eyes(f, 7, 12, y=11, c='1c4a34')
    s = trim(s); x = s.shape[1] - 6
    for j in range(26, 40):
        for i in range(x + 1, s.shape[1]):
            if s[j, i, 3] and lab(s[j, i, :3])[0] < 24 and not (i + 1 < s.shape[1] and s[j, i + 1, 3] and lab(s[j, i + 1, :3])[0] > 24): s[j, i] = 0
    dots(s, ('ffdcb4', x - 1, 10, 4, 6), ('ffdcb4', x + 3, 12, 1, 3), ('f4a890', x, 14, 1, 1), ('e8b088', x, 16, 2, 1)); eyes(s, x + 1, y=11, c='1c4a34')
    sway = lambda o, n: np.concatenate([o[:34], np.roll(o[34:], n, 1)])
    return dict(down=[f, sway(f, 1), f, sway(f, -1)], up=[b, sway(b, 1), b, sway(b, -1)], side=[s, sway(s, 1), s, sway(s, -1)])
if __name__ == '__main__':
    P = [her(), him(), becalyn()]; show([p for q in P for p in q['down'] + q['up'] + q['side']], '/tmp/her.png', up=5, cols=12)

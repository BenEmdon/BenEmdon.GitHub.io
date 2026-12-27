"""Eight cards that used to be balls and boxes, now out of the same things the game's own places and creatures are made of: his ghost, his imp, his cat, the houses, the doors, the clipped hedges."""
import json, os, numpy as np
from PIL import Image
from cards import PLACE, W, H, lay, hx, noise, ours, lifted, BAY
from beastcards import put, none, mapped
G = os.path.dirname(os.path.abspath(__file__)) + '/../../../assets/img/game/'
Y, X = np.mgrid[:H, :W]
LEAF = [tuple(int(v) for v in c) for c in hx('14281e 1f4030 2f5c38 477c40 6a9c4c 9cc064')]
def pic(f, k, i=0): e = json.load(open(G + f + '.json')); e = e.get('sprites', e)[k]; q = e['q'][i]; return np.array(Image.open(G + e.get('s', f) + '.png').convert('RGBA'))[q[1]:q[1] + q[3], q[0]:q[0] + q[2]].copy()
def leafy(o, m, v, seed=1, sx=5, sy=4):
    """Clipped hedge: overlapping leaves in rows, each light at the top and dark under, on whatever shade v gives the place."""
    h, w = m.shape; yy, xx = np.mgrid[:h, :w]
    for j, y in enumerate(range(-2, h + sy, sy)):
        for x in range(-3 + (j % 2) * (sx // 2 + 1), w + sx, sx):
            n = noise(x, y, seed) / 4096; n2 = noise(x, y, seed + 9) / 4096; cy, cx = y + int(n2 * 3) - 1, x + int(n * 4) - 2; f = m & (np.abs(xx - cx) + np.maximum(0, yy - cy) * .9 < sx * .62 + 1) & (yy >= cy - 2) & (yy <= cy + 3)
            if not f.any(): continue
            k = v + (cy - yy) * .11 + (n - .5) * .34 - (xx - cx) * .035; q = np.clip((k * 6).astype(int), 0, 5); o[f] = np.concatenate([np.array(LEAF, np.uint8)[q[f]], np.full((f.sum(), 1), 255, np.uint8)], 1)
    return o
def edge(o, line='0e1a16'):
    on = o[..., 3] > 0; p = np.pad(on, 1); e = on & ~(p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]); o[e, :3] = hx(line)[0]; return o
def flat(a): return np.clip(a, 0, 255).astype(np.uint8)
def tint(o, m, c, k): o[m] = o[m] * (1 - k) + np.array(hx(c)[0]) * k; return o
def hedge():
    """The maze from over the wall, late in the day, and somebody's lantern in the middle of it."""
    o = np.zeros((H, W, 4), np.uint8); o[...] = (*[int(v) for v in hx('7a6a4c')[0]], 255); g = (X * 7 + Y * 13) % 11 < 3; o[g, :3] = hx('6a5a42')[0]; g = (X * 5 + Y * 9) % 17 == 0; o[g, :3] = hx('9c8a62')[0]
    M = ['###################', '#.....#...#.....#.#', '###.#.#.#.#.###.#.#', '#...#...#.....#...#', '#.#######.###.###.#', '#.#.....#...#...#.#', '#...###...#...#...#', '###################']; cw, ch = 6, 7
    top, front = np.zeros((H, W), bool), np.zeros((H, W), bool)
    for r, q in enumerate(M):
        for c, k in enumerate(q):
            if k != '#': continue
            x0, y0 = c * cw - 7, r * ch - 4; top |= (X >= x0) & (X < x0 + cw) & (Y >= y0) & (Y < y0 + ch - 2); under = r + 1 >= len(M) or M[r + 1][c] != '#'
            front |= (X >= x0) & (X < x0 + cw) & (Y >= y0 + ch - 2) & (Y < y0 + ch + (3 if under else 0))
    sh = np.zeros((H, W), bool); sh[2:, 2:] = (top | front)[:-2, :-2]; sh &= ~(top | front); o[sh, :3] = hx('463c36')[0]
    front &= ~top; leafy(o, front, np.full((H, W), .24), 3, 4, 3); leafy(o, top, .74 - .004 * (X - 50) - .004 * (Y - 20), 5, 4, 3); a = o[..., :3].astype(float)
    x, y = 50, 21; d = np.hypot((X - x) * .8, Y - y); lit = d + BAY[Y % 4, X % 4] * 5 < 11; a[lit] = a[lit] * [1.25, 1.05, .8] + [34, 18, 0]; far = np.clip((np.abs(X - 49.5) - 30) / 22, 0, 1); a[(far - .1 > BAY[Y % 4, X % 4])] *= .62; o[..., :3] = flat(a)
    for j, r in enumerate((' k ', 'kkk', 'kyk', 'ywy', 'kyk')):
        for i, c in enumerate(r):
            if c != ' ': o[y - 3 + j, x - 1 + i, :3] = hx(dict(k='2a1c14', y='f0b848', w='fff0c0')[c])[0]
    return o[..., :3]
def bush(w, h, seed=4, v=.62):
    o = np.zeros((h, w, 4), np.uint8); yy, xx = np.mgrid[:h, :w]; u, t = (xx - w / 2 + .5) / (w / 2), (yy - h / 2 + .5) / (h / 2); m = np.abs(u) ** 2.4 + np.abs(t) ** 2.6 < 1 + .16 * np.sin(np.arctan2(t, u) * 11 + 1) - .14; leafy(o, m, v - .22 * u - .34 * t, seed, 7, 5); return o
def thorny(o, pts):
    for x, y, s in pts:
        for i, (dx, dy) in enumerate(((0, 0), (s, -1), (2 * s, -2))): o[y + dy, x + dx] = (*[int(v) for v in hx(('6a2c20', 'c49c70', 'f4e2ae')[i])[0]], 255)
    return o
def hug():
    """The little knight with his arms round it. He has armour on. It still counts."""
    t = none(); k = ours('squire'); kw = k.shape[1]; k[:, 42:] = 0; put(t, k[2:], 24, 3); b = edge(bush(34, 34)); put(t, b, 41, 14); arm = ours('squire'); ST = [tuple(int(v) for v in c) + (255,) for c in hx('141c2a 2c3e5a 4c6888 7c9cb8 bcd4e0')]
    for x in range(36, 66):                                                      # his arm, round the front of it
        c = 30.5 - 4.5 * np.sin((x - 36) / 29 * np.pi * .9)
        for y in range(H):
            d = (y - c) / 3.4
            if abs(d) <= 1.16: t[y, x] = ST[0] if abs(d) > .92 or (x - 36) % 9 == 8 else ST[4 if d < -.55 else 3 if d < -.1 else 2 if d < .5 else 1]
    for x in range(64, 71):
        for y in range(25, 34):
            if ((x - 67) / 3.6) ** 2 + ((y - 29) / 4.2) ** 2 <= 1: e = ((x - 67) / 3.6) ** 2 + ((y - 29) / 4.2) ** 2 > .62; t[y, x] = ST[0] if e or y in (28, 31) and x > 66 else ST[3 if y < 28 else 2]
    thorny(t, ((47, 19, -1), (56, 16, 1), (69, 21, 1), (72, 38, 1), (52, 41, -1), (62, 40, 1), (44, 24, -1), (63, 20, 1))); return lay(t, 'garden')
def innocent():
    """Who, him? There was a pot."""
    t = none(); c = mapped('cat'); p = pic('n-props', 'prop/pot'); put(t, c, 50 - c.shape[1] // 2, 45 - c.shape[0]); y = 45 - c.shape[0] - 5
    for x in range(41, 60):
        for j in range(7):
            e = ((x - 50) / 9) ** 2 + ((j - 3) / 3.2) ** 2
            if .42 < e <= 1.05: t[y + j - 2, x] = (*[int(v) for v in hx('fff0c0' if j < 3 and x < 53 else 'f0c850' if j < 5 else 'b07c28')[0]], 255)
    q = np.rot90(p, 1).copy(); q[:, :5] = 0; q[:6, :9] = 0; put(t, q, 70, 47 - q.shape[0]); s = p[8:13, 2:8]
    for x, y_ in ((64, 44), (91, 42), (30, 44)): put(t, s[:3, :4], x, y_)
    a = lay(t, 'room').astype(float); g = np.hypot((X - 50) / 1.5, Y - 8) + BAY[Y % 4, X % 4] * 6 < 13; g &= ~(t[..., 3] > 0); a[g] = a[g] * 1.12 + [26, 20, 8]; return flat(a)
def mischief():
    """A bucket on a door, and the one who put it there."""
    t = none(); d = pic('n-props', 'prop/door'); b = pic('n-props', 'prop/bucket'); put(t, d, 16, 17); c = mapped('imp'); a = lay(t, 'wall'); o = np.dstack([a, np.full((H, W), 255, np.uint8)])
    put(o, b, 33, -1)
    for x, y in ((36, 19), (47, 19)): o[y, x, :3] = hx('9cc4dc')[0]
    put(o, c, 57, 47 - c.shape[0]); return o[..., :3]
def boo():
    """His own ghost, from as near as you'd like."""
    t = none(); g = pic('n-foes', 'wee/echo'); put(t, g[5:53], 50 - g.shape[1] // 2 + 2, 0); return lay(t, 'night')
def offyoupop():
    """Home, with the lamps lit and the door open."""
    t = none(); h = pic('n-props', 'prop/house-blue'); h = h[52:]; w = h.shape[1]; L = h[..., :3].astype(int).sum(-1); yy, xx = np.mgrid[:h.shape[0], :w]
    win = (h[..., 3] > 0) & (L < 130) & (yy > 18) & (yy < 34) & ((xx < 28) & (xx > 18) | (xx > 48) & (xx < 58)); h[win, :3] = hx('f0b848')[0]; h[win & (yy % 5 == 0), :3] = hx('f8dc88')[0]
    dr = (h[..., 3] > 0) & (np.abs(xx - w / 2 + .5) < 7.6) & (yy > 27) & (yy < 45) & (h[..., 0].astype(int) > h[..., 2].astype(int) + 14) & (L < 330); h[dr, :3] = hx('f0b848')[0]; h[dr & (yy > 40), :3] = hx('f8dc88')[0]
    put(t, h, 3, 0); a = lay(t, 'town').astype(float); x0 = 3 + w // 2
    for y in range(40, H):
        for x in range(W):
            if abs(x - x0) < 7 + (y - 40) * 2.4 and t[y, x, 3] == 0 and BAY[y % 4, x % 4] < .8 - (y - 40) * .05: a[y, x] = a[y, x] * .7 + np.array(hx('b07828')[0]) * .5
    o = np.dstack([flat(a), np.full((H, W), 255, np.uint8)]); s = mapped('snowman'); put(o, s, 60, 47 - s.shape[0]); return o[..., :3]
def opendoor():
    """The door, open, the light coming out, and the first one in."""
    t = none(); d = pic('n-props', 'prop/door'); h, w = d.shape[:2]; L = d[..., :3].astype(int); yy, xx = np.mgrid[:h, :w]; wood = (d[..., 3] > 0) & (L[..., 0] > L[..., 2] + 34) & (yy > 7) & (yy < 38) & (np.abs(xx - w / 2 + .5) < 17.6); from_ = d.copy(); hole = np.zeros((h, w), bool)
    for x in range(w):
        q = np.where(wood[:, x])[0]
        if len(q) > 6: hole[q.min():38, x] = True
    v = 1 - np.hypot((xx - w / 2) / 20, (yy - 30) / 30); q = np.clip(((v + (BAY[yy % 4, xx % 4] - .5) * .16) * 5).astype(int), 0, 4); R = hx('8a4c1c c07c2c e4a83c f4cc68 fbe8a8'); d[hole, :3] = R[q][hole]
    put(t, d, 26, 2)
    for s in (-1, 1):                                                            # its two leaves, folded back against the wall
        for i in range(9):
            c = from_[8:38, 15 + i if s < 0 else 32 - i]; x = 26 + (-1 - i if s < 0 else w + i); k = i // 3
            for j in range(30):
                y = 10 + j + k * (1 if j > 15 else -1) + 1
                if 0 <= y < H and c[j, 3]: t[y, x] = (*(np.array(c[j, :3]) * (.95 - i * .035)).astype(int), 255)
            for y in (10 - k, 41 + k): t[min(y, H - 1), x] = (36, 20, 18, 255)
    a = lay(t, 'wall').astype(float)
    for y in range(40, H):
        for x in range(W):
            if abs(x - 49.5) < 15 + (y - 40) * 2.2 and BAY[y % 4, x % 4] < .95 - (y - 40) * .06: a[y, x] = a[y, x] * .6 + np.array(hx('d89838')[0]) * .55
    o = np.dstack([flat(a), np.full((H, W), 255, np.uint8)]); c = mapped('hedgehog'); put(o, c, 50 - c.shape[1] // 2, 46 - c.shape[0]); return o[..., :3]
def comeon():
    """The hedge knight off the garden wall, fists up, and all his thorns out."""
    t = none(); v = lifted('whip', over=38); ys, xs = np.where(v[..., 3] > 0); v = v[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; put(t, v, 72, 46 - v.shape[0]); put(t, v[:, ::-1], 28 - v.shape[1], 46 - v.shape[0])
    u = X - 50; el = lambda cx, cy, rx, ry, p=2.: np.abs((X - cx) / rx) ** p + np.abs((Y - cy) / ry) ** p < 1; o = none()
    def part(m, cx, cy, r, base, seed): leafy(o, m, base - .30 * (X - cx) / r - .34 * (Y - cy) / r, seed, 5, 4); e = m & ~(np.roll(m, 1, 0) & np.roll(m, -1, 0) & np.roll(m, 1, 1) & np.roll(m, -1, 1)); o[e, :3] = np.array(LEAF[0])
    part((np.abs(u) < 13 - (Y - 30) * .22) & (Y > 27), 50, 38, 15, .5, 2)                                     # his chest
    for s in (-1, 1): part(el(50 + s * 14, 30, 7.5, 6.5, 2.6), 50 + s * 14, 30, 8, .6 - .06 * s, 3); part((np.abs((X - 50 - s * 19) - (Y - 34) * s * -.12) < 4.2) & (Y > 32) & (Y < 42), 50 + s * 19, 37, 7, .46, 5); part((np.abs(X - 50 - s * 17.5) < 4) & (Y > 20) & (Y < 36), 50 + s * 17, 28, 9, .56, 6); part(el(50 + s * 17, 18, 5.6, 5.2, 3), 50 + s * 17, 18, 6, .7 - .05 * s, 7)
    part(((np.abs(u) / 9.4) ** 2.6 + (np.maximum(0, 13 - Y) / 11) ** 2.2 < 1) & (Y > 1) & (Y < 26 - np.abs(u) * .4), 50, 12, 11, .62, 8)                              # and his helmet, a slit to see out of
    for x in range(43, 58): o[12 + (abs(x - 50) > 5), x, :3] = o[13 + (abs(x - 50) > 5), x, :3] = hx('0c1210')[0]
    for x in (46, 53): o[13, x, :3] = o[13, x + 1, :3] = hx('f0c850')[0]
    for y in range(16, 24, 2): o[y, 48:52, :3] = hx('14281e')[0]
    m = o[..., 3] > 0; t[m] = o[m]; thorny(t, ((41, 8, -1), (59, 8, 1), (36, 28, -1), (64, 28, 1), (28, 17, -1), (72, 17, 1), (28, 34, -1), (72, 34, 1), (40, 40, -1), (60, 41, 1))); return lay(t, 'thicket')
CARDS = dict(hedge=hedge, hug=hug, innocent=innocent, mischief=mischief, boo=boo, offyoupop=offyoupop, opendoor=opendoor, comeon=comeon)
if __name__ == '__main__':
    from cards import settle
    c = Image.new('RGB', (4 * 408, 2 * 200), (40, 40, 50))
    for i, (k, f) in enumerate(CARDS.items()): c.paste(Image.fromarray(settle(f(), False)).resize((400, 192), 0), (i % 4 * 408, i // 4 * 200))
    c.save('/tmp/scenes_cards.png')

"""The skies over a fight, one for every hour: colours that run into each other down to the horizon, the owner's own clouds out of the day sky set in them and lit from where the light is.
python3 skies.py shows them all in /tmp/foes_sky.png; sky(kind, day) is one, 1280 by 420, the horizon on its last row."""
import numpy as np
from scipy import ndimage as nd
from lightup import B8, key, air
H, W = 420, 1280
hx = lambda s: np.array([[int(h[i:i + 2], 16) for i in (0, 2, 4)] for h in s.split()], float)
# from the top down: how many rows above the horizon a colour is at its fullest, and the colour. Then the clouds, shade to light, and where the light comes from.
SKY = dict(
    dawn=([(420, '26345c'), (300, '3a5282'), (190, '587aa8'), (118, '7c6290'), (84, 'a68cb0'), (52, 'd8a0a0'), (26, 'f0ccc0'), (0, 'f4e2ae')], '57406e 7c6290 b47080 d8a0a0 f0ccc0', 1),
    sunset=([(420, '18203c'), (300, '26345c'), (200, '57406e'), (130, '7c6290'), (86, 'b47080'), (54, 'cf7460'), (26, 'dc9a74'), (0, 'f0c09c')], '38284c 57406e 86485e cf7460 f0c09c', 1),
    dusk=([(420, '17131c'), (330, '201830'), (220, '18203c'), (150, '26345c'), (100, '38284c'), (62, '57406e'), (32, '86485e'), (6, 'b47080'), (0, 'cf7460')], '201830 38284c 57406e 7c6290 b47080', 1),
    night=([(420, '17131c'), (250, '18203c'), (110, '26345c'), (44, '2a3548'), (0, '3d4b60')], '1b2433 2a3548 3d4b60 566680 7789a0', 0),
    rain=([(420, '1b2433'), (300, '2a3548'), (170, '3d4b60'), (90, '566680'), (34, '7789a0'), (0, 'a0b0c0')], '2a3548 3d4b60 566680 7789a0 a0b0c0', 0))
def fade(stops):
    """Each row between two colours; the way from one to the next is told in ordered dots, longest in the middle."""
    T = np.tile((np.array(B8) + .5) / 64, (H // 8 + 1, W // 8 + 1))[:H, :W]; o = np.zeros((H, W, 3)); up = H - 1 - np.arange(H)
    for (a, ca), (b, cb) in zip(stops, stops[1:]):
        r = (up <= a) & (up >= b); t = np.clip(((a - up[r]) / max(1, a - b) - .18) / .64, 0, 1); t = np.round(t * 16) / 16; o[r] = np.where(T[r][..., None] < t[:, None, None], hx(cb)[0], hx(ca)[0])
    return o
def clouds(day):
    """Every cloud in the day sky by itself: how light each dot of it is, nought to four."""
    a = air(day); k = key(day); m = np.zeros((H, W), bool)
    lum = day[..., :3] @ [.3, .59, .11]; warm = day[..., 0].astype(int) >= day[..., 2].astype(int) - 45; m = warm & (np.arange(H)[:, None] < H - 46); m = nd.binary_closing(m, np.ones((3, 3))); lab, n = nd.label(m, np.ones((3, 3))); out = []
    for i, s in enumerate(nd.find_objects(lab)):
        q = lab[s] == i + 1
        if q.sum() < 170 or q.shape[1] > 260 or q.shape[0] > 90 or s[0].start < 2: continue
        q = nd.binary_fill_holes(q); l = np.where(q, lum[s], 0); v = l[q]; e = np.quantile(v, [.12, .34, .58, .8]) if False else np.array([165, 190, 210, 228]); out.append((q, np.digitize(l, e)))
    return sorted(out, key=lambda c: -c[0].sum())
def sky(kind, day):
    o = paint(kind, day); u, n = np.unique(key(o[:6]), return_counts=True); c = u[n.argmax()]; o[:5, :, :3] = (c >> 16 & 255, c >> 8 & 255, c & 255); return o # the game goes on upwards from the first rows, so they're plain
def paint(kind, day):
    if kind == 'day': return air(day)
    stops, ramp, low = SKY[kind]; o = fade(stops); r = np.random.default_rng(sum(map(ord, kind))); C = clouds(day); R = hx(ramp); up = lambda y: H - y; taken = np.zeros((H, W), bool); T = np.tile((np.array(B8) + .5) / 64, (H // 8 + 1, W // 8 + 1))[:H, :W]
    if kind in ('night', 'dusk'): # stars, thinning out towards the horizon; a few bright ones
        for i in range(260 if kind == 'night' else 90):
            y, x = int(r.random() ** 1.5 * (H - 70)), int(r.integers(W)); o[y, x] = hx(['566680', '7789a0', 'cad6dc'][min(2, int(r.random() * 3.2))])[0]
            if i % 19 == 0: o[y, x] = hx('f6ecd0')[0]; [o.__setitem__((min(H - 1, y + b), min(W - 1, x + a)), hx('566680')[0]) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))]
    if kind == 'night': # the moon, with a ring of light in the air round it
        cy, cx = H - 178, 566; Y, X = np.mgrid[:H, :W]; d = np.hypot(X - cx, Y - cy); g = np.clip(1 - (d - 12) / 46, 0, 1) ** 1.6
        for t, c in ((.55, '26345c'), (.32, '3a5282'), (.13, '566680')): m = T < g * t * 1.5; o[m & (d < 60)] = hx(c)[0]
        m = d < 12.4; o[m] = hx('ead9b4')[0]; o[m & (np.hypot(X - cx + 3, Y - cy + 3) < 10)] = hx('f6ecd0')[0]
        for a, b, q in ((3, -2, 3), (-4, 4, 2.4), (4, 5, 2), (-2, -6, 1.6)): o[np.hypot(X - cx - a, (Y - cy - b) * 1.2) < q] = hx('d3bd94')[0]
        taken |= d < 24
    n = dict(rain=54, night=15, dusk=22, sunset=26, dawn=22)[kind]
    for i in range(n * 4):
        if n <= 0: break
        far = r.random() ** (1.0 if kind != 'rain' else .7); y = int(H - 30 - far * 330); big = far > .35 or kind == 'rain'; q, v = C[int(r.integers(0, max(1, len(C) // 2)))] if big else C[int(r.integers(len(C) // 2, len(C)))]
        if r.random() < .5: q, v = q[:, ::-1], v[:, ::-1]
        h, w = q.shape; x = int(r.integers(0, W - w)); y = max(1, min(H - h - 8, y))
        if kind != 'rain' and (taken[max(0, y - 10):y + h + 10, max(0, x - 14):x + w + 14]).any(): continue
        if kind == 'rain' and far < .45: continue
        if low: g = np.linspace(-1.1, 1.1, h)[:, None] + T[:h, :w] - .5; v = np.clip(v + (g > .45) - (g < -.45), 0, 4) # the sun's under them now
        if kind == 'rain': v = np.clip(v - 1 - (far > .7), 0, 4)
        o[y:y + h, x:x + w][q] = R[v[q]]; taken[y:y + h, x:x + w] |= q; n -= 1
    for i in range({'rain': 0, 'night': 0}.get(kind, 9)): # long thin ones, low down
        y = H - 12 - int(r.random() ** 1.3 * 74); x, w = int(r.integers(W)), int(r.integers(30, 96)); c = R[1 if i % 3 else 2]
        for j in range(3): a = x + int(r.integers(0, 14)) + j * 7; b = x + w - int(r.integers(0, 18)) - j * 9; o[y + j, max(0, a):max(0, min(W, b))] = c if j else R[3 if low else 2]
    return np.concatenate([o.astype(np.uint8), np.full((H, W, 1), 255, np.uint8)], 2)
if __name__ == '__main__':
    from PIL import Image
    day = np.load('/tmp/stage-sky-day.npy'); L = [sky(k, day)[-300:, 416:864] for k in ('dawn', 'day', 'sunset', 'dusk', 'night', 'rain')]; print(len(clouds(day)))
    Image.fromarray(np.concatenate([np.concatenate(L[:3], 1), np.concatenate(L[3:], 1)])[..., :3]).save('/tmp/foes_sky.png')

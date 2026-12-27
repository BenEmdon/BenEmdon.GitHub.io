"""The old head with the sand it sinks into. `python3 desert_more.py PICTURE.png pieces/desert-more`: only numbers here, like desert_places.py."""
from desert_places import *
import desert_ground as G, groundkit as K
def head(pic, per=2.1):
    """The bust, the broken stones before it, and the drift as a flat piece of its own in the ground's tones: gives (stones, drift, where the stones' foot is)."""
    x0, y0, x1, y1 = 18, 628, 474, 962; a = pic.a[y0:y1, x0:x1]; W, HH = int((x1 - x0) / per), int((y1 - y0) / per); J = lambda s: [(float(p.split(',')[0]) / 2 + 30, float(p.split(',')[1]) / 2 + 620) for p in s.split()]
    B = J('290,90 312,48 380,36 450,42 482,62 484,152 498,170 500,250 520,262 556,300 566,360 574,430 560,460 500,476 470,460 440,432 392,462 330,462 300,462 270,470 214,480 190,460 196,400 208,350 222,304 250,268 272,240 272,170 294,150')
    S = [J('214,482 270,466 330,462 392,462 440,434 486,488 452,540 410,556 350,574 300,622 222,634 146,614 160,590 200,560 260,508 220,496'), J('522,488 548,452 578,442 612,446 634,480 624,506 582,508'), J('572,344 606,360 640,402 632,438 606,440 584,420'), J('550,262 566,214 614,220 638,240 622,282 580,286')]
    big_ = np.zeros((HH, W, 4), np.uint8); px = np.concatenate([pic.piece(q, True)[0][pic.piece(q, True)[1]] for q in [B] + S]); pal = tones(px, 11)
    for q in S[2:] + [S[0], S[1], B]:
        c, m = pic.piece(q); o = repixel(c, m, per, 11, pal, flatten=(4, 10), dark=tuple(rgb('6a4026'))); at_ = np.round((np.maximum(0, np.floor(np.array(q).min(0)).astype(int) - 8) - [x0, y0]) / per).astype(int); k = o[..., 3] > 0; v = big_[max(0, at_[1]):at_[1] + o.shape[0], max(0, at_[0]):at_[0] + o.shape[1]]; o, k = o[:v.shape[0], :v.shape[1]], k[:v.shape[0], :v.shape[1]]; v[k] = o[k]
    # the drift: how light the picture's sand is there, against the sand round it, in our six tones
    s = nd.gaussian_filter(cv2.pyrMeanShiftFiltering(a[..., ::-1].copy(), 7, 16)[..., ::-1].astype(float), (1.6, 1.6, 0)); L = lab(s)[..., 0]; Y, X = np.meshgrid((np.arange(HH) + .5) * per, (np.arange(W) + .5) * per, indexing='ij'); L = nd.map_coordinates(L, [Y, X], order=1, mode='nearest'); gl = lab(G.SAND[None])[0][:, 0]; L = L - np.percentile(L, 72) + gl[4]
    t = np.abs(L[..., None] - gl).argmin(-1); t = K.tidy(t, 9); st = big_[..., 3] > 0; Yy, Xx = np.mgrid[:HH, :W]; R = np.hypot((Xx - 100) / 112., (Yy - 104) / 56.); m = K.rag((1 - R) * 50, 5, 5, 2) > 0; m &= (Yy > 62) & ~((t == 4) & (R > .8)); l, n = nd.label(m); m = l == 1 + int(np.argmax(nd.sum(m, l, range(1, n + 1)))); m = nd.binary_opening(nd.binary_fill_holes(m), np.ones((3, 3)))
    away = nd.distance_transform_edt(~(big_[..., 3] > 0)) > np.where(Xx < 100, 26, 12); t = np.where(away & (Yy < 100), np.maximum(t, 4), np.where(away, np.maximum(t, 3), t)); t = K.tidy(t, 9)
    near = nd.binary_dilation(st, iterations=2) & ~st; t[near & (t > 2) & (np.roll(st, 2, 0) | np.roll(st, 2, 1))] = 2; d = np.zeros((HH, W, 4), np.uint8); d[..., :3] = G.SAND[t]; d[..., 3] = (m | st) * 255
    # sand laps over the lowest stones
    low = st & (K.hills(HH, W, 9, 3) > .25) & (Yy > nd.gaussian_filter1d(np.where(st.any(0), HH - 1 - st[::-1].argmax(0), 0).astype(float), 4)[None] - 4); big_[low] = 0
    return big_, d
if __name__ == '__main__':
    pic = Pic(sys.argv[1]); o, d = head(pic); S = Sheet(); W = o.shape[1]
    ys, xs = np.where(o[..., 3] > 0); f = ys.max() + 1; S.add('head', o, ax=88, ay=108, foot=(6, 2)); S.add('head-drift', d, ax=88, ay=108, foot=(8, 3), flat=True, walk=True); S.save(sys.argv[2])
    T = Image.new('RGB', (o.shape[1] * 4, o.shape[0] * 4), (249, 201, 129))
    for q in (d, o): T.paste(Image.fromarray(q[..., :3]).resize(T.size, 0), (0, 0), Image.fromarray(q[..., 3]).resize(T.size, 0))
    T.save('/home/claude/work/desert2/mend/head.png')

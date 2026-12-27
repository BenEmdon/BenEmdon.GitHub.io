"""A moving picture of a batch, big enough to read on a phone."""
from move import *
from PIL import Image
def reel(path, rows, seq, up=2, bg=(62, 84, 78), ms=110, gap=8, width=None, ground=(50, 70, 66)):
    """rows: lists of (frames, acts, foot row, middle column). seq: [(act, how many frames)] everybody goes through, a beat after each other."""
    n = sum(c for _, c in seq); out = []; geo = []
    for r in rows:
        cells = []
        for fr, acts, ay, ax in r:
            S = np.stack([f[..., 3] > 0 for f in fr[acts['idle'][0]:acts['idle'][0] + acts['idle'][1]] + fr[acts['attack'][0]:acts['attack'][0] + 4]]) if 'idle' in acts else np.stack([f[..., 3] > 0 for f in fr]); xs = np.where(S.any((0, 1)))[0]; ys = np.where(S.any((0, 2)))[0]; cells.append((int(xs[0]), int(xs[-1]) + 1, int(ys[0]), int(ay) + 1))
        geo.append((cells, max(c[3] - c[2] for c in cells)))
    W = width or max(sum(c[1] - c[0] + gap for c in cs) + gap for cs, _ in geo); H = sum(h + gap for _, h in geo) + gap
    for t in range(n):
        im = np.zeros((H, W, 4), np.uint8); im[...] = (*bg, 255); y = gap
        for r, (cells, h) in zip(rows, geo):
            tot = sum(c[1] - c[0] for c in cells); sp = (W - tot) / (len(cells) + 1); x = sp
            for k, ((fr, acts, ay, ax), c) in enumerate(zip(r, cells)):
                q = (t + k * 5) % n
                for a, cnt in seq:
                    if q < cnt: break
                    q -= cnt
                a = a if a in acts else 'idle' if 'idle' in acts else list(acts)[0]; s0, m, *_ = acts[a]; f = fr[s0 + (min(q, m - 1) if a in ('wind', 'attack', 'hurt', 'trick', 'cast', 'fall') else q % m)]; g = f[c[2]:c[3], c[0]:c[1]]; X, Y = R(x), y + h - (c[3] - c[2]); o = im[Y:Y + g.shape[0], X:X + g.shape[1]]; w2 = g.shape[1]; yy, xx = np.mgrid[0:o.shape[0], 0:o.shape[1]]; sh = (np.hypot((xx - (ax - c[0])) / (w2 * .42), (yy - (g.shape[0] - 2)) / 4.) < 1) & ((xx + yy) % 2 == 0); o[sh] = (*ground, 255); mm = g[..., 3] > 0; o[mm] = g[mm]; x += w2 + sp
            y += h + gap
        out.append(Image.fromarray(im[..., :3]))
    big = Image.new('RGB', (W, H * min(4, n)))
    for i in range(min(4, n)): big.paste(out[i * n // min(4, n)], (0, H * i))
    pal = big.quantize(255, method=Image.Quantize.MAXCOVERAGE, dither=0); L = [o.quantize(palette=pal, dither=0).resize((W * up, H * up), 0) for o in out]; L[0].save(path, save_all=True, append_images=L[1:], duration=ms, loop=0, optimize=False, disposal=1); import os; print(path, L[0].size, n, 'frames', os.path.getsize(path) // 1024, 'KB')

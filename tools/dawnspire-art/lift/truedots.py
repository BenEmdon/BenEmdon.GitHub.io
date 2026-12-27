"""Nobody cheats: fails a picture that was enlarged, or has finer dots on top of coarser ones. If a drawing was blown up n times, its n by n blocks are flat on one grid and not on the others.
python3 truedots.py sheet.json [name]   every entry of a sheet      python3 truedots.py shot.png k   a shot of the screen, k device pixels to a dot"""
import sys, json, os, numpy as np
from PIL import Image
def score(o, n):
    """0 for a true drawing, towards 1 for one enlarged n times (o: h,w,4 or h,w,3)."""
    o = np.array(o).astype(int); m = o[..., 3] > 0 if o.shape[2] == 4 else np.ones(o.shape[:2], bool); k = (o[..., 0] << 16 | o[..., 1] << 8 | o[..., 2]) * m + m * 1 - (~m) * 1
    h, w = k.shape
    if h < n * 5 or w < n * 5: return 0
    dx, dy = (k[:, 1:] != k[:, :-1]), (k[1:] != k[:-1]); r = []
    for d, ax in ((dx.sum(0), 1), (dy.sum(1), 0)):
        if d.sum() < 40: return 0
        s = np.array([d[i::n].sum() for i in range(n)]) / d.sum(); r.append((s.max() - 1 / n) / (1 - 1 / n))
    return min(r)
def worst(o, win=28):
    """The worst place in a drawing: (score, how many times, x, y). Looks at the whole and at every window, so one enlarged part can't hide."""
    o = np.array(o); best = max((score(o, n), n, 0, 0) for n in (2, 3, 4)); h, w = o.shape[:2]
    for y in range(0, max(1, h - win + 1), win // 2):
        for x in range(0, max(1, w - win + 1), win // 2):
            p = o[y:y + win, x:x + win]
            d = (p[:, 1:] != p[:, :-1]).any(2).sum()
            if d < 160: continue
            for n in (2, 3, 4):
                s = score(p, n) - .12
                if s > best[0]: best = (s, n, x, y)
    return best
LIMIT = .42
def cells(path):
    J = json.load(open(path)); root = os.path.dirname(path); pages = {}
    items = J.get('sprites', J.get('pics', J)); items = items.items() if isinstance(items, dict) else []
    for name, e in items:
        if not isinstance(e, dict) or 'q' not in e: continue
        p = os.path.join(root, e.get('src') or e.get('s') or os.path.basename(path)[:-5] + '.png'); p = p if os.path.exists(p) else p + '.png'
        if p not in pages: pages[p] = np.array(Image.open(p).convert('RGBA'))
        yield name, e, pages[p]
def sheet(path, only=''):
    bad = []; n = 0
    for name, e, a in cells(path):
        if only and only not in name: continue
        n += 1; w = (0, 0, 0, 0)
        for q in e['q'][:6]:
            sx, sy, sw, sh = q[:4]
            if sw and sh: w = max(w, worst(a[sy:sy + sh, sx:sx + sw]))
        if w[0] > LIMIT: bad.append((round(w[0], 2), name, '%dx at %d,%d' % w[1:]))
    return n, sorted(bad, reverse=True)
if __name__ == '__main__':
    p = sys.argv[1]
    if p.endswith('.json'):
        n, bad = sheet(p, *sys.argv[2:3]); print(os.path.basename(p), n, 'looked at,', len(bad), 'fail'); [print('  ', *b) for b in bad]
    else:
        a = np.array(Image.open(p).convert('RGB')); k = int(sys.argv[2]) if len(sys.argv) > 2 else 1; a = a[k // 2::k, k // 2::k]; print(os.path.basename(p), worst(a))

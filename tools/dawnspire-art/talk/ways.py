"""Three ways to stand while you talk, at phone size, for the owner to pick from. Not in the game.
`python3 ways.py SHOTS_DIR PLACE.png OUT.png`: SHOTS_DIR holds three pictures of the real talk screen at 2 px a dot
(now.png with the face, box.png the same box without it, slim.png the box made narrower), PLACE the map behind."""
import sys, os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '../lift'))
import numpy as np
from PIL import Image
from scipy import ndimage as nd
import charsys as C
from lift import redot, trim
W, H = 292, 614
rgb = lambda c: np.array([int(c[i:i + 2], 16) for i in (0, 2, 4)])
def shot(p): return np.array(Image.open(p).convert('RGB'))[::2, ::2][:H, :W]
def over(g, o, x, y, m=None):
    """o laid on g with its left top corner at x, y; whatever hangs outside is left out."""
    h, w = o.shape[:2]; m = (o[..., 3] > 0) if m is None else m; Y, X = np.where(m); q = (Y + y >= 0) & (Y + y < g.shape[0]) & (X + x >= 0) & (X + x < g.shape[1]); g[Y[q] + y, X[q] + x] = o[Y[q], X[q], :3]
def soft(g, k=.5, to='ffedc8'):
    """The place steps back: the same dots, paler, so that whoever talks is the darkest and clearest thing."""
    return np.round(g * (1 - k) + rgb(to) * k).astype(np.uint8)
def edge(o, c='2a0e18'):
    """One dark dot all round a cut-out, as the small figures have."""
    a = np.pad(o, ((1, 1), (1, 1), (0, 0))); m = a[..., 3] > 0; l, n = nd.label(m, np.ones((3, 3))); m = (np.bincount(l.ravel()) > 150)[l] & m; r = np.zeros_like(m)
    for d in ((0, 1), (1, 0), (0, -1), (-1, 0)): r |= np.roll(m, d, (0, 1))
    a[r & (a[..., 3] == 0)] = (*rgb(c), 255); return a
def witch(size):
    """The red witch from her own sheet, one dot for each `size` of its pixels: body and book apart, so the book can come up beside her face."""
    o = redot('108', (818, 472, 1459, 1579), own=[(size, 0, 0), (size, 0, 0)], k=60); h, w = o.shape[:2]; f = 3.68 / size; Y, X = np.mgrid[:h, :w]
    c = o[..., :3].astype(int); l, n = nd.label((np.abs(c - (58, 57, 59)).max(-1) < 9) & (o[..., 3] > 0) & ~((Y < 41 * f) & (X < 90 * f))); big = np.bincount(l.ravel()) >= 6; big[0] = False; o[big[l]] = 0     # the sheet's own grey, shut in between arm and side
    left = np.interp(Y, [0, 72 * f, 73 * f, 114 * f, 115 * f, 135 * f, 160 * f, 190 * f], [w, w, 131 * f, 131 * f, 112 * f, 112 * f, 121 * f, 126 * f]); b = (X > left) & (Y < 192 * f); body, book = o.copy(), o.copy(); body[b] = 0; book[~b] = 0
    for q, low in ((body, h), (book, 118 * f)):                                     # crumbs from the cutting
        l, n = nd.label(q[..., 3] > 0, np.ones((3, 3))); size_ = np.bincount(l.ravel())
        for i in range(1, n + 1):
            k = l == i; big = size_[i] == size_[1:].max()
            if not big and (Y[k].mean() > low or (q is body and size_[i] < 60 and Y[k].mean() > 75 * f)): q[k] = 0
    return body, book
def cut(g, x0, y0, x1, y1):
    m = np.ones((y1 - y0, x1 - x0), bool); m[[0, 0, -1, -1], [0, -1, 0, -1]] = False; o = g[y0:y1, x0:x1].astype(int); return g[y0:y1, x0:x1], m & ~((o[..., 1] > o[..., 0] + 25) & (o[..., 1] > o[..., 2] + 25))
def phones(shots, place):
    now, box, slim = [shot(os.path.join(shots, n + '.png')) for n in ('now', 'box', 'slim')]; g = np.array(Image.open(place).convert('RGB'))[::3, ::3][10:10 + H]; out = []
    B, Bm = cut(box, 21, 557, 271, 608); S, Sm = cut(slim, 110, 544, 286, 608)
    a = g.copy(); face = np.abs(now.astype(int) - box).sum(-1) > 0; face[561:] = False; face[:, 130:] = False; over(a, B, 21, 557, Bm); over(a, np.dstack([now, face * 255]).astype(np.uint8), 0, 0); a[557:561][face[557:561]] = now[557:561][face[557:561]]; out.append(a)
    a = soft(g); o = trim(C.final('side', 'cook', 1.3)[0]); x, y = 14, 606 - o.shape[0]; YY, XX = np.mgrid[:H, :W]; q = ((XX - x - 30) / 30.) ** 2 + ((YY - 604) / 4.) ** 2 < 1; a[q] = (a[q] * .72).astype(np.uint8); over(a, S, 110, 544, Sm); over(a, o, x, y); out.append(a)
    for size, x, y, bx, by in ((5., 60, 436, 4, -46), (3.68, 40, 392, 4, -66)):
        a = soft(g); body, book = witch(size); over(a, edge(book), x + bx, y + by); body[580 - y:] = 0; over(a, edge(body), x, y); over(a, B, 21, 557, Bm); out.append(a)
    return out
def sheet(P, up=2, gap=14, top=46):
    G = np.zeros((H + top + 8, len(P) * (W + gap) + gap, 3), np.uint8) + rgb('1c1a26').astype(np.uint8)
    from PIL import ImageFont, ImageDraw
    im = Image.fromarray(G); im = im.resize((im.width * up, im.height * up), 0); d = ImageDraw.Draw(im); F = ImageFont.truetype(FONT, 36 * up); f = ImageFont.truetype(FONT, 15 * up)
    for i, (p, (n, t)) in enumerate(zip(P, (('0', 'today'), ('1', 'stands beside'), ('2', 'first words'), ('2', 'moves closer')))):
        x = (gap + i * (W + gap)) * up; im.paste(Image.fromarray(p).resize((W * up, H * up), 0), (x, top * up)); d.text((x, 2 * up), n, (255, 226, 150), font=F); d.text((x + 30 * up, 20 * up), t, (240, 234, 222), font=f)
    return im
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
if __name__ == '__main__': sheet(phones(sys.argv[1], sys.argv[2])).save(sys.argv[3])

"""D, E and F as the screens show them. Picture, name, button and words all share one dot: 2 css pixels, on a phone and in a wide window. `python3 frames.py out-folder [old.png]`"""
import sys
import screens as Q
from screens import word, button, tag, up, F as FN
from dither import *
from PIL import Image
OUT = os.environ.get('OUT', '/home/claude/work/title')
INK, EDGE = (248, 240, 216), (24, 28, 56)
def name():
    """The name cut to a phone's width: the letters of our first title with the gold, rim and thickness of today's."""
    a = np.asarray(Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'name-letters.png')).convert('L')) > 0; h, w = a.shape; m = np.zeros((h + 7, w + 6), bool); m[2:2 + h, 3:3 + w] = a; o = np.zeros((*m.shape, 4), np.uint8); G = hx('fff4cc f8dc90 e8bc5c c88c3c a06428'); deep = m | np.roll(m, 1, 0) | np.roll(m, 2, 0) | np.roll(m, 3, 0); edge = nd.binary_dilation(deep, np.ones((3, 3)))
    o[edge] = (*hx('241430')[0].astype(int), 255); o[deep] = (*hx('6c3c1c')[0].astype(int), 255); y = np.arange(m.shape[0])[:, None] * np.ones(m.shape); top = 15; v = np.where(y < top, .3, np.interp(y, (top, top + 6, top + 12, top + 27), (.2, 1., 2., 3.3))); q = np.round((v % 1) * 8) / 8; t = np.tile(B4, (20, 60))[:m.shape[0], :m.shape[1]]; j = np.floor(v).astype(int) + (q > t); o[m, :3] = G[j.clip(0, 4)][m]; lt = m & ~np.roll(m, 1, 0); o[lt, :3] = G[0]; return Image.fromarray(o)
def pic(v): return Image.open(f'{OUT}/pic-{v}.png').convert('RGBA')
def put(s, im, x, y): s.alpha_composite(im, (int(x), int(y)))
def phone(v, css=844, p=None):
    """390 css wide: 195 dots."""
    h = css // 2; cut = 0 if css > 700 or v in 'def' else 16; s = (p or pic(v)).crop((308, 422 - h - cut, 503, 422 - cut)); n = name(); put(s, n, (195 - n.width) // 2, 34 if css > 700 else 5 if not cut else 3); b = button('Set off', 150, 26); y = h - 422 + 366 + cut * 3 // 8; put(s, b, (195 - b.width) // 2, y); q = tag('\u2190 the rest of the site'); put(s, q, (195 - q.width) // 2, y + 29 - cut // 4); w = word('Art by Mochi', FN['small', 12], INK, EDGE); put(s, w, 2, h - w.height); w = word('v0.7.0', FN['small', 12], INK, EDGE); put(s, w, 193 - w.width, h - w.height)
    if css > 700: q = tag('sound on'); put(s, q, 195 - q.width - 4, 4)
    return s
def wide(v, w=1180, h=700, p=None):
    """A window on a computer: the name in the sky, the button on the grass under the road."""
    a, b = w // 2, h // 2; x0 = max(0, min(640 - a, 430 - int(a * .68))); s = (p or pic(v)).crop((x0, 422 - b, x0 + a, 422)); put(s, Q.LOGO, 20, 26); k = button('Set off', 160, 26); mx = 20 + 136; put(s, k, mx - 80, b - 422 + 370); q = tag('\u2190 the rest of the site'); put(s, q, mx - q.width // 2, b - 422 + 399)
    for t, right in (('Art by Mochi', 0), ("v0.7.0 \u00b7 what's new", 1)): n = word(t, FN['small', 12], INK, EDGE); put(s, n, s.width - n.width - 3 if right else 3, b - n.height)
    q = tag('sound on'); put(s, q, s.width - q.width - 5, 5); return s
def pages(to, old):
    T = lambda t, k: up(word(t, FN['big', 15], INK), k); m = 30; W_ = 585 * 3 + m * 4; o = Image.new('RGBA', (W_, 120 + 1266 + 470), '#141a34')
    for i, (v, s) in enumerate(zip('def', ('late afternoon', 'dusk', 'moonlight'))): x = m + i * (585 + m); a = T(v.upper(), 6); put(o, a, x, 14); put(o, T(s, 2), x + a.width + 14, 62); o.paste(up(phone(v), 3), (x, 120))
    put(o, T('the title from Dec 22, for comparison', 2), m, 1400); im = Image.open(old).convert('RGB'); o.paste(im.resize((im.width * 380 // im.height, 380), Image.LANCZOS), (m, 1440)); o.convert('RGB').save(f'{to}/new-style-91-title-def.png', optimize=True)
    for v in 'def': a, b, c = up(phone(v), 6), up(phone(v, 660), 6), up(wide(v), 4); s = Image.new('RGB', (2400, a.height + c.height + 60), '#141a34'); s.paste(a, (20, 20)); s.paste(b, (1210, 20)); s.paste(c, (20, a.height + 40)); s.save(f'{to}/new-style-92-title-{v}.png', optimize=True)
if __name__ == '__main__': pages(*sys.argv[1:3])

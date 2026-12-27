"""The title as the screens show it: a phone in its browser, a phone with the whole screen, a wide window. Picture dots, button dots and text at the sizes the game uses."""
import os, sys, io
import numpy as np
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..', '..'); OUT = os.environ.get('OUT', '/home/claude/work/title')
def font(n, s):
    from fontTools.ttLib import TTFont
    f = TTFont(f'{ROOT}/assets/fonts/dawnspire-{n}.woff2'); f.flavor = None; b = io.BytesIO(); f.save(b); b.seek(0); return ImageFont.truetype(b, s)
F = {k: font(*k) for k in (('big', 15), ('small', 12))}
def word(t, f, ink, edge=None):
    """Text in whole dots, with the dark rim the game gives it."""
    b = f.getbbox(t); w, h = b[2] - b[0] + 4, b[3] - b[1] + 4; m = Image.new('1', (w, h)); d = ImageDraw.Draw(m); d.fontmode = '1'; d.text((2 - b[0], 2 - b[1]), t, fill=1, font=f); m = np.asarray(m); o = np.zeros((h, w, 4), np.uint8)
    if edge:
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1): o[np.roll(m, (dy, dx), (0, 1))] = (*edge, 255)
    o[m] = (*ink, 255); return Image.fromarray(o)
def button(t, w=150, h=27):
    o = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(o); d.rectangle([1, 0, w - 2, h - 1], fill='#1c1424'); d.rectangle([0, 1, w - 1, h - 2], fill='#1c1424'); d.rectangle([1, 1, w - 2, h - 2], fill='#8a5424'); d.rectangle([2, 1, w - 3, h - 4], fill='#c08038'); d.rectangle([3, 2, w - 4, 2], fill='#f0c878'); d.rectangle([4, 4, w - 5, h - 6], fill='#d8a448'); d.rectangle([4, 4, w - 5, 4], fill='#e8bc64')
    for x in (3, w - 4):
        for y in (3, h - 6): d.point((x, y), fill='#f0c878')
    q = word(t, F['big', 15], (28, 20, 36)); o.alpha_composite(q, ((w - q.width) // 2, (h - q.height) // 2 - 1)); return o
def tag(t, pad=(3, 1)):
    q = word(t, F['small', 12], (248, 240, 216)); o = Image.new('RGBA', (q.width + pad[0] * 2, q.height + pad[1] * 2), '#18203c'); o.alpha_composite(q, pad); return o
up = lambda im, k: im.resize((im.width * k, im.height * k), 0)
def pic(v): return Image.open(f'{OUT}/pic-{v}.png').convert('RGBA')
LOGO = Image.open(f'{ROOT}/assets/img/game/title-name.png').convert('RGBA')
CX = dict(a=400, b=400, c=404); TOP = dict(a=112, b=112, c=114)
def phone(v, css=664):
    """390 css wide, three real dots to a css pixel: the picture at 4, the button at 6."""
    H = css * 3 // 4; y0 = TOP[v] if css < 700 else max(0, 660 - H) if 660 - H < 40 else 24; s = up(pic(v).crop((CX[v] - 146, y0, CX[v] + 147, y0 + H + 1)), 4).crop((0, 0, 1170, css * 3)); lg = up(LOGO, 4); s.alpha_composite(lg, ((1170 - lg.width) // 2, (12 if css < 700 else 60) * 4))
    foot = (515 if v == 'c' else 511) - y0; y = (foot + (10 if css < 700 else 30)) * 4; b = up(button('Set off'), 6); s.alpha_composite(b, ((1170 - b.width) // 2, y)); q = up(tag('\u2190 the rest of the site'), 6); s.alpha_composite(q, ((1170 - q.width) // 2, y + b.height + (18 if css < 700 else 40)))
    n = up(word('Art by Mochi', F['small', 12], (248, 240, 216), (24, 32, 60)), 6); s.alpha_composite(n, (24, s.height - n.height - 4)); n = up(word("v0.7.0", F['small', 12], (248, 240, 216), (24, 32, 60)), 6); s.alpha_composite(n, (1170 - n.width - 24, s.height - n.height - 4)); t = up(tag('sound on'), 6); s.alpha_composite(t, (1170 - t.width - 24, 18)) if css > 700 else 0
    return s.convert('RGB')
def wide(v, w=1180, h=700):
    """A window on a computer, two real dots to a css pixel; the picture's dots are 2 css pixels."""
    W, H = w // 2, h // 2; x0 = 428 - int(W * .68); y0 = 178; s = up(pic(v).crop((x0, y0, x0 + W, y0 + H)), 4); s.alpha_composite(up(LOGO, 4), (22 * 4, 34 * 4)); mx = (22 + 136) * 4; b = up(button('Set off', 175), 4); s.alpha_composite(b, (mx - b.width // 2, 122 * 4)); q = up(tag('\u2190 the rest of the site'), 4); s.alpha_composite(q, (mx - q.width // 2, 158 * 4))
    for t, right in (('Art by Mochi', 0), ("v0.7.0 \u00b7 what's new", 1)): n = up(word(t, F['small', 12], (248, 240, 216), (24, 32, 60)), 4); s.alpha_composite(n, (s.width - n.width - 24 if right else 24, s.height - n.height - 4))
    t = up(tag('sound on'), 4); s.alpha_composite(t, (s.width - t.width - 20, 20)); return s.convert('RGB')
def sheets(to, today, old, first):
    """The three side by side at phone size with today's and the two that were loved small underneath; then each one full size."""
    T_ = lambda t, k, c=(248, 240, 216): up(word(t, F['big', 15], c), k); r = [phone(v).resize((585, 996), Image.BOX) for v in 'abc']; m, gap = 30, 30; W = 585 * 3 + gap * 2 + m * 2; o = Image.new('RGBA', (W, 1610), '#18203c')
    for i, (q, n, s) in enumerate(zip(r, 'ABC', ('bright morning', 'dawn, lamp lit', 'closer and simpler'))): x = m + i * (585 + gap); a = T_(n, 6); o.alpha_composite(a, (x, 14)); b = T_(s, 2); o.alpha_composite(b, (x + a.width + 14, 60)); o.paste(q, (x, 120))
    x = m; y = 1190
    for im, t in ((today, 'today'), (old, 'old title, Dec 22'), (first, 'first landing page')): im = im.convert('RGB'); im = im.resize((round(im.width * 380 / im.height), 380), Image.LANCZOS); o.paste(im, (x, y)); o.alpha_composite(T_(t, 2), (x, y - 46)); x += im.width + gap
    o.crop((0, 0, W, y + 380 + m)).convert('RGB').save(f'{to}/new-style-85-title-abc.png', optimize=True)
    for k, v in zip((86,) * 3, 'abc'): a, b, c = phone(v, 844), phone(v), wide(v); s = Image.new('RGB', (2400, a.height + c.height + 60), '#18203c'); s.paste(a, (20, 20)); s.paste(b, (1210, 20)); s.paste(c, (20, a.height + 40)); s.save(f'{to}/new-style-{k}-title-{v}.png', optimize=True)
if __name__ == '__main__' and len(sys.argv) > 4: sheets(sys.argv[1], *[Image.open(p) for p in sys.argv[2:5]])
elif __name__ == '__main__':
    r = [phone(v) for v in 'abc']; g = Image.new('RGB', (sum(i.width for i in r) + 80, r[0].height)); x = 0
    for i in r: g.paste(i, (x, 0)); x += i.width + 40
    g.resize((g.width // 2, g.height // 2), Image.BOX).save(OUT + '/look-phone.png'); r = [wide(v) for v in 'abc']; g = Image.new('RGB', (r[0].width, r[0].height * 3))
    for i, q in enumerate(r): g.paste(q, (0, i * q.height))
    g.resize((g.width // 2, g.height // 2), 0).save(OUT + '/look-wide.png')

"""The close-ups beside the artist's originals, at the same size."""
import pickle, sys; from features import *; import borrow
from PIL import ImageDraw, ImageFont
D = pickle.load(open('/tmp/scenes_busts.pkl', 'rb')); UP = 2; NAMES = {'hero-her': 'heroine', 'hero-him': 'boy', 'becalyn': 'princess', 'old-knight': 'old knight', 'hat-seller': 'hat seller', 'moth-seller': 'moth seller', 'guard-sword': 'guard, sword', 'guard-halberd': 'guard, halberd', 'guard-archer': 'guard, bow', 'guard-torch': 'guard, torch', 'bait-seller': 'bait seller', 'sand-merchant': 'sand merchant', 'net-mender': 'net mender', 'harbourmaster': 'harbour master', 'old-lord': 'windblown lord', 'lampsister': 'lantern bearer', 'osk': 'bard'}
BIG = {'queen': '75', 'king': '74', 'pip': '70', 'gardener': '73', 'old-lord': '76', 'guard': '69', 'nobleman': '67', 'farmer': '71', 'barrel': '72', 'fisher': '68', 'harbourmaster': '67', 'sweeper': '74', 'net-mender': '75', 'maid': '18', 'beekeeper': '18', 'bait-seller': '07', 'carpenter': '12.0', 'sand-merchant': '12.3'}
def orig(k):
    n = SPOT[k][0] if k in SPOT else BIG.get(k); 
    if n is None: return None, ''
    s, i = (n.split('.') + ['0'])[:2]; a = sheet(s)
    b = BOX[s][int(i)] if s in BOX else figures(s)[0]
    if s not in BOX: b = (b[0], b[1], b[2], b[1] + int((b[3] - b[1]) * (.55 if s not in ('72',) else 1)))
    im = Image.fromarray(a[b[1]:b[3], b[0]:b[2]]); h = 90 * UP; w = 100 * UP; f = min(h / im.height, w / im.width); return im.resize((int(im.width * f), int(im.height * f)), 3), s
order = [k for k in SPOT if k != 'dizzy'] + [k for k in borrow.ALLB] + ['barrel', 'owl']; cw, ch = 2 * 100 * UP + 14, 90 * UP + 26; C = 3; R = -(-len(order) // C)
c = Image.new('RGB', (C * cw + 10, R * ch + 34), (38, 46, 60)); d = ImageDraw.Draw(c); d.text((12, 10), 'Left: the new close-up. Right: the picture it comes from.', fill=(236, 230, 214))
for i, k in enumerate(order):
    x, y = i % C * cw + 10, i // C * ch + 32; b = Image.new('RGBA', (100, 90), (61, 75, 96, 255)); p_ = Image.fromarray(D[k]['idle']); b.paste(p_, (0, 0), p_); c.paste(b.resize((100 * UP, 90 * UP), 0).convert('RGB'), (x, y)); o, s = orig(k)
    if o: c.paste(o, (x + 100 * UP + 4, y + 90 * UP - o.height))
    d.text((x + 2, y + 90 * UP + 5), NAMES.get(k, k) + (f'   (picture {s})' if s else '   (ours)') + ('' if k in SPOT or not s else ', only small there' if s in ('67', '69', '70', '71', '73', '74', '75', '76') and k in ('queen', 'king', 'pip', 'gardener', 'old-lord', 'guard', 'nobleman', 'farmer') else ''), fill=(200, 206, 214))
c.save('/mnt/project-files/game-progress/new-style-40-close-ups-beside-the-artist.png', optimize=True); print(c.size)
M = ['idle', 'glad', 'laugh', 'sad', 'cry', 'shock', 'dizzy', 'tired', 'hit', 'cross', 'talk', 'blink']; W2 = 3 * 206 + 8
c = Image.new('RGB', (W2, 2 * (4 * 204 + 30)), (38, 46, 60)); d = ImageDraw.Draw(c)
for r, k in enumerate(('hero-her', 'hero-him')):
    for i, m in enumerate(M):
        x, y = i % 3 * 206 + 7, r * (4 * 204 + 30) + i // 3 * 204 + 10; b = Image.new('RGBA', (100, 90), (61, 75, 96, 255)); p_ = Image.fromarray(D[k][m]); b.paste(p_, (0, 0), p_); c.paste(b.resize((200, 180), 0).convert('RGB'), (x, y)); d.text((x + 4, y + 184), {'idle': 'calm', 'shock': 'shocked', 'hit': 'hurt', 'cry': 'crying', 'laugh': 'laughing', 'talk': 'talking', 'blink': 'blinking'}.get(m, m), fill=(200, 206, 214))
c.save('/mnt/project-files/game-progress/new-style-41-hero-moods.png', optimize=True); print(c.size)

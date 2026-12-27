"""G and H side by side, and each at a phone's full size. `python3 pages3.py out-folder`"""
import sys, frames
from frames import word, FN, INK, put, up, phone, wide
from PIL import Image
to = sys.argv[1]; T = lambda t, k: up(word(t, FN['big', 15], INK), k); m = 30; o = Image.new('RGBA', (585 * 2 + m * 3, 120 + 1266 + m), '#141a34')
for i, (v, s) in enumerate(zip('gh', ('day', 'dusk'))): x = m + i * (585 + m); a = T(v.upper(), 6); put(o, a, x, 14); put(o, T(s, 2), x + a.width + 14, 62); o.paste(up(phone(v), 3), (x, 120)); up(phone(v), 6).convert('RGB').save(f'{to}/new-style-95-title-{v}.png', optimize=True)
o.convert('RGB').save(f'{to}/new-style-94-title-gh.png', optimize=True)

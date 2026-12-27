"""The hero in the new fight drawing, and a summon's first standing frame, as the game has them."""
import sys, os, json; import numpy as np; from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); G = os.path.join(HERE, '..', '..', '..', 'assets', 'img', 'game')
def hero(who='her'):
    d = os.path.join(HERE, '..', 'lift'); was = os.getcwd(); sys.path.insert(0, d); os.chdir(d)
    try: import charsys as C; return C.final('fight', who)[0]
    finally: os.chdir(was)
def pal(who, n=0, name='n-pals'): j = json.load(open(f'{G}/{name}.json'))[f'wee/{who}']; x, y, w, h = j['q'][n][:4]; return np.array(Image.open(f"{G}/{j['s']}.png").convert('RGBA'))[y:y + h, x:x + w]

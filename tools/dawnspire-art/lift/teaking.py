"""The king with his tea: his talking picture, dot for dot, with the rest of him drawn on below it. Nothing's enlarged."""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from stages import *
from busts import poly
import big
from PIL import Image
R = os.path.dirname(os.path.abspath(__file__)) + '/../../../assets/img/game/'
RB, SK, GR = '0e1836 142452 1c3470 2a4a8c 4068a8 5c88c4', 'a85c3c d08050 f0a868 ffc484 ffdcac', '6a5054 947478 b4989a ccb4b4 dfccca f0e4e0'
def talking(i):
    e = json.load(open(R + 'n-busts.json'))['bust/king']; S = np.array(Image.open(R + e['s'] + '.png').convert('RGBA')); x, y, w, h, a, b = e['q'][i]; o = np.zeros((90, 100, 4), np.uint8); o[b:b + h, a:a + w] = S[y:y + h, x:x + w]; return o
def fingers(o, x, y, d):
    """A hand round the side of a cup, knuckles out. d: 1 for the one on the left."""
    P = lambda q: [(x + d * u, y + v) for u, v in q]; poly(o, P([(-9, -1), (-2, -5), (4, -4), (6, 3), (3, 9), (-5, 10), (-10, 6)]), SK, lambda u, v: .82 - v * .45, .3, '6a3020')
    for i, (a, b, n) in enumerate(((1, -4, 6), (2, -1, 6), (2, 2, 6), (1, 5, 5))):
        for j in range(n): X = x + d * (a + j); dots(o, ('ffdcac' if j < 3 else 'ffc484', X, y + b, 1, 2), ('b86c44', X, y + b + 2, 1, 1))
    return o
def king(i):
    b = talking(i); H_, W_ = 190, 150; o = np.zeros((H_, W_, 4), np.uint8); X0 = 25; Y, X = np.mgrid[:H_, :W_]; m = b[..., 3] > 0; mid = b[70:90]
    # the ermine and the brocade go on down, in their own hair and thread
    for y in range(88, H_):
        k = y - 88; src = mid[7 + k % 13]; hit = (np.arange(100) >= 10) & (np.arange(100) <= 86) & (src[..., 3] > 0); sh = [0, 1, -1, 1][k // 13 % 4]
        row = np.roll(src, sh, 0); hit &= np.roll(hit, sh); o[y, X0:X0 + 100][hit] = row[hit]
        o[y, X0 + 5:X0 + 10] = hexc('142452'); o[y, X0 + 86:X0 + 94] = hexc('0e1836')
    o[:90, X0:X0 + 100][m] = b[m]
    for s in (0, 1):                                                                # sleeves: out from the shoulder, round at the elbow, in to the cup
        f = (lambda q: q) if not s else (lambda q: [(149 - u + 1, v) for u, v in q])
        poly(o, f([(29, 84), (36, 90), (41, 101), (45, 113), (57, 117), (56, 137), (43, 143), (30, 141), (21, 132), (19, 117), (22, 100), (26, 88)]), RB, lambda u, v, s=s: np.clip((.92 - u * .5 if not s else .66 - (1 - u) * .34) - v * .28 + .10 * np.sin(v * 15 + u * 5), .04, .99), .3, '0a1028'); j = (np.abs(Y - 88) < 5) & ((X > 28) & (X < 38) if not s else (X > 112) & (X < 122)) & (o[..., :3] == np.array(hexc('0a1028')[:3])).all(-1); o[j] = hexc('2a4a8c' if not s else '142452')
        poly(o, f([(54, 114), (62, 113), (64, 140), (55, 143), (52, 128)]), GR, lambda u, v: .84 - v * .4 + .24 * np.sin(v * 19 + u * 4), .3, '4c3438')
    c = big.teacup(.9); stick(o, c, 75 - 17, 108); fingers(o, 62, 122, 1); fingers(o, 89, 122, -1); return o
if __name__ == '__main__': show([king(0), king(2)], '/tmp/tk.png', up=5, cols=2)

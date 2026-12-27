"""Everybody else as a minifigure, by minifig.py's build: the townspeople, the guests and two of the bosses. `python3 minicast.py` makes the pages."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import minifig as M
from minifig import *
M.WHO.update({
    'king':    ('92', (860, 535, 1462, 1488), 628, 768, 1060, 1085, [(1030, 13), (1200, 21), (1480, 35)], 14.5, 6),
    'owl':     ('94', (1257, 790, 1595, 1248), 798, 1000, 1415, 1420, [(1190, 19), (1245, 25)], 9.6, 3),
    'fisher':  ('95', (930, 754, 1344, 1580), 808, 960, 1058, 1078, [(1160, 11), (1250, 16), (1420, 25), (1562, 34)], 12.5, 4),
    'farmer':  ('96', (973, 414, 1539, 1312), 462, 640, 1240, 1250, [(890, 12), (1080, 20), (1165, 25), (1303, 34)], 13, 4),
    'noble':   ('97', (1019, 377, 1599, 1328), 398, 542, 1200, 1205, [(775, 12), (890, 18), (1075, 26), (1312, 36)], 14, 5),
    'captain': ('98', (1066, 493, 1498, 1280), 505, 657, 1258, 1265, [(865, 12), (1000, 19), (1195, 30), (1270, 35)], 12, 4),
    'priest':  ('102', (994, 425, 1545, 1309), 532, 664, 1240, 1240, [(850, 12), (1090, 22), (1272, 31), (1300, 33)], 13, 6),
    'sand':    ('103', (937, 438, 1523, 1313), 470, 640, 1215, 1260, [(850, 12), (960, 17), (1210, 29), (1307, 34)], 14, 4),
    'carp':    ('104', (1064, 447, 1421, 1298), 452, 648, 1215, 1215, [(865, 11), (1040, 20), (1190, 28), (1290, 34)], 10.8, 3),
    'green':   ('105', (869, 524, 1541, 1555), 595, 768, 1085, 1110, [(985, 11), (1150, 18), (1530, 33)], 15, 8),
    'purple':  ('106', (1146, 497, 1525, 1195), 548, 688, 1240, 1258, [(820, 12), (950, 20), (1070, 27), (1188, 33)], 10.5, 6),
    'dark':    ('107', (854, 565, 1462, 1572), 640, 778, 1062, 1095, [(1010, 13), (1200, 20), (1555, 33)], 15, 8),
    'net':     ('116', (196, 561, 878, 1571), 572, 752, 412, 430, [(1030, 12), (1140, 17), (1385, 27), (1565, 34)], 15, 4),
    'bee':     ('117', (950, 93, 1551, 1492), 160, 378, 1135, 1145, [(735, 12), (960, 19), (1230, 26), (1480, 34)], 16.5, 4),
    'sweep':   ('118', (152, 683, 844, 1562), 705, 893, 515, 560, [(1090, 12), (1330, 23), (1450, 28), (1550, 33)], 14, 4),
    'wind':    ('119', (993, 733, 1600, 1574), 756, 905, 1165, 1180, [(1110, 13), (1350, 25), (1570, 35)], 14.5, 4),
    'umber':   ('120', (898, 401, 1574, 1565), 440, 602, 1172, 1195, [(880, 14), (1200, 28), (1555, 45)], 14, 6),
    'asker':   ('121', (730, 704, 1442, 1579), 752, 908, 955, 965, [(1200, 20), (1430, 35), (1570, 45)], 14.5, 6),
    'inn':     ('19', (326, 376, 672, 1046), 392, 557, 497, 487, [(690, 11), (820, 18), (960, 26), (1042, 32)], 10.5, 5),
    'ped':     ('12', (1361, 345, 1772, 1045), 392, 562, 1463, 1482, [(740, 12), (960, 28), (1036, 34)], 11, 4),
    'spear':   ('69', (310, 741, 494, 1104), 826, 922, 395, 397, [(990, 13), (1046, 22), (1100, 34)], 5.2, 2),
    'garden':  ('73', (362, 876, 549, 1187), 878, 1002, 455, 455, [(1060, 10), (1158, 26), (1186, 32)], 5.7, 3),
    'barrel':  ('72', (139, 845, 445, 1153), 847, 1002, 288, 288, [(1150, 22)], 6.7, 3)})
M.CUT.update({'king': [(860, 535, 925, 960)], 'captain': [(1066, 960, 1168, 1100)], 'wind': [(993, 733, 1100, 775), (993, 860, 1015, 1000)], 'inn': [(326, 1000, 395, 1046), (570, 1000, 672, 1046)], 'ped': [(1562, 345, 1772, 508), (1630, 500, 1772, 585)],
              'priest': [(1385, 850, 1545, 1100)], 'sand': [(937, 438, 1050, 900)], 'fisher': [(1200, 754, 1344, 940)], 'farmer': [(1385, 414, 1539, 760)], 'bee': [(950, 1150, 1050, 1492), (1370, 280, 1440, 330), (950, 640, 990, 1100)],
              'net': [(196, 561, 330, 1200), (640, 780, 878, 1571)], 'umber': [(898, 401, 1050, 760), (898, 760, 960, 900)], 'asker': [(1180, 704, 1442, 1030), (730, 704, 890, 910)]})
M.SMALLHEAD.update({'king': 22, 'barrel': 23})
M.SQ.update({'fisher': (10, 2.0, -19, 1.2), 'farmer': (11, 2.0, -20, 1.2), 'bee': (11, 1.9, -20, 1.15), 'green': (11, 2.0, -19, 1.35), 'purple': (10, 2.0, -19, 1.3), 'dark': (11, 2.1, -19, 1.35), 'priest': (12, 1.6, -22, 1.5), 'captain': (13, 1.4, -23, 1.), 'wind': (12, 1.6, -21, 1.1), 'umber': (13, 1.5, -40, 1), 'king': (14, 1.3, -23, 1.35)})
CAST_ = ['king', 'captain', 'noble', 'wind', 'inn', 'baker', 'ped', 'spear', 'garden', 'priest', 'sand', 'sweep', 'fisher', 'farmer', 'carp', 'bee', 'net', 'green', 'purple', 'dark', 'owl', 'barrel', 'umber', 'asker']
M.PEN.update(h='34203e', H='5a3468', i='84508c', I='b47cb4', a='d8b4d8', y='9c7c58', A='3c2c28', D='5c4438', x='f8ecd0', X='d8bc8c')
CAST = np.concatenate([M.CAST, np.array([hexc(c)[:3] for c in '241630 34203e 4a2c56 5a3468 744680 84508c 9c68a4 b47cb4 d0a0d0 4a1a34 6a2844 8a3c58 a85470 2c2018 3c2c24 4c3a2e 645040'.split()], float)])   # the purple witch, the peddler's scarf, Umber's coat
#      as in minifig.py: skin, face from column to column, chin, lash row, the two eyes, iris, brow, mouth
M.SKIN.update({'tan': '6a3018 a8602c d08a48 eab06c'})
BRO = '5a3410 a87c2c'
M.FACE.update({
    'king': ('fair', 27, 38, 43, 35, 28, 34, '34404c 6c8494', '8c8890', 31), 'captain': ('warm', 28, 38, 45, 36, 29, 34, '24405c 5c88a8', '24242e', 32), 'noble': ('fair', 29, 39, 42, 32, 30, 35, '5a1c1c 9c4030', '18161e', 33),
    'wind': ('fair', 30, 40, 45, 37, 31, 36, '1c4a6c 58a0c8', '8c8890', 34), 'inn': ('fair', 24, 34, 47, 38, 25, 31, '1c5a1c 58a838', '6a3014', 28), 'ped': ('warm', 26, 35, 45, 37, 27, 32, '3a1c3e 7c4c84', '241630', 30),
    'garden': ('fair', 24, 36, 48, 39, 26, 32, '4a2c18 8c5c34', '2c2018', 30), 'priest': ('pale', 28, 39, 47, 38, 29, 35, '5a3c14 a87c30', 'a88c60', 33), 'sand': ('tan', 30, 40, 45, 36, 31, 36, '2c1808 6a3c14', '24140c', 34),
    'sweep': ('warm', 26, 36, 43, 34, 27, 32, '3c2c20 6c543c', '6c5c50', 30), 'fisher': ('warm', 28, 38, 45, 36, 29, 34, BRO, '6a3414', 32), 'farmer': ('warm', 27, 37, 45, 36, 28, 33, BRO, '6a3414', 31),
    'carp': ('warm', 28, 38, 45, 36, 29, 34, BRO, '6a3414', 32), 'bee': ('warm', 27, 37, 45, 36, 28, 33, BRO, '6a3414', 31), 'net': ('warm', 28, 38, 45, 36, 29, 34, '5a3410 a06c28', '4a2814', 32),
    'green': ('warm', 29, 39, 47, 38, 30, 35, '2c5a1c 6ca040', '4a1a14', 33), 'purple': ('fair', 30, 40, 46, 37, 31, 36, '4a2c6c 9068b8', '5a3468', 34), 'dark': ('pale', 29, 39, 47, 38, 30, 35, '3c3848 8c84a0', '6c6874', 33),
    'umber': ('pale', 29, 39, 34, 25, 30, 35, '6a340c d88c28', '18141a', 33)})
M.MEN = MEN + ('king', 'captain', 'noble', 'wind', 'ped', 'sand', 'sweep', 'fisher', 'farmer', 'carp', 'bee', 'net', 'umber')
smile = lambda x, y: [(x - 1, y), (x + 2, y)]; smirk = lambda x, y: [(x + 2, y)]
M.MOUTH.update({**{k: smile for k in ('inn', 'garden', 'priest', 'fisher', 'farmer', 'carp', 'bee', 'purple', 'king')}, **{k: smirk for k in ('noble', 'ped', 'sand', 'net', 'green', 'dark', 'umber', 'sweep')}})
#      where the old eyes and brows still show above the new ones
WIPE = {'king': (27, 30, 38, 35), 'captain': (28, 34, 37, 36), 'noble': (30, 29, 39, 32), 'wind': (31, 35, 40, 37), 'inn': (26, 36, 33, 38), 'ped': (28, 36, 34, 37), 'garden': (25, 36, 36, 39), 'priest': (30, 34, 38, 38), 'sand': (31, 33, 40, 36), 'sweep': (26, 29, 36, 34),
        'fisher': (29, 34, 37, 36), 'farmer': (27, 34, 36, 36), 'carp': (29, 34, 37, 36), 'bee': (28, 33, 36, 36), 'net': (29, 34, 37, 36), 'green': (30, 35, 37, 38), 'purple': (32, 34, 37, 37), 'dark': (30, 34, 38, 38), 'umber': (31, 20, 38, 25)}
CALM = {'fisher': 16, 'green': 15, 'umber': 13, 'asker': 13, 'sweep': 12, 'wind': 12, 'dark': 11, 'net': 13, 'farmer': 10, 'carp': 10, 'bee': 10, 'purple': 10, 'captain': 9, 'king': 8, 'priest': 9, 'ped': 9, 'barrel': 9, 'sand': 8, 'garden': 8, 'owl': 7, 'inn': 6, 'noble': 8, 'spear': 11}
def calmed(o, t):
    """What lies side by side and is nearly the same becomes the same, so cloth is cloth and not a speckle; an edge stays an edge."""
    o = o.copy(); m = o[..., 3] > 0; L = lab(o[..., :3]).astype(float)
    for _ in range(3):
        S = L * 1.; w = np.ones(m.shape)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                if dy or dx: q = np.roll(L, (dy, dx), (0, 1)); g = np.exp(-(((q - L) ** 2).sum(-1)) / (2 * (t * .62) ** 2)) * np.roll(m, (dy, dx), (0, 1)) * (1 if not (dy and dx) else .6); S += q * g[..., None]; w += g
        L = np.where(m[..., None], S / w[..., None], L)
    o[..., :3][m] = unlab(L)[m]; return o
def stroke(o, pts, cols, only=None):
    """A line through the points, as many dots thick as it has colours, top to bottom or left to right."""
    n = len(cols)
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        s = max(abs(x1 - x0), abs(y1 - y0), 1); flat = abs(x1 - x0) >= abs(y1 - y0)
        for i in range(s + 1):
            x, y = x0 + (x1 - x0) * i / s, y0 + (y1 - y0) * i / s
            for j, c in enumerate(cols):
                a, b = (int(round(x)), int(round(y)) + j) if flat else (int(round(x)) + j, int(round(y)))
                if 0 <= a < W and 0 <= b < H and c != '.' and (only is None or only[b, a]): o[b, a] = hexc(M.PEN.get(c, c))
    return o
SUN = ('G..G..G', '.gGgGg.', '.GYYYG.', 'GgYWYgG', '.GYYYG.', '.gGgGg.', 'G..G..G')
SUNLET = ('.G.G.', 'GYYYG', '.YWY.', 'GYYYG', '.G.G.')
def weave(o, b, a='t', c='B', d='b'):
    """Basket work: short bars, every other row shifted by half a bar."""
    for y in range(b[1], b[3] + 1):
        for x in range(b[0], b[2] + 1): r = (y - b[1]) // 2; q = (x + r % 2 * 2) % 4; o[y, x] = hexc(M.PEN[d if q == 3 else a if (y - b[1]) % 2 == 0 and q < 2 else c])
    return o
def rim(o, b):
    for x in range(b[0], b[2] + 1): o[b[1] - 1, x] = o[b[3] + 1, x] = hexc(INK)
    for y in range(b[1], b[3] + 1): o[y, b[0] - 1] = o[y, b[2] + 1] = hexc(INK)
    return o
def hand2(k, o):
    L_ = lab(o[..., :3]); hu = np.degrees(np.arctan2(L_[..., 2], L_[..., 1])); ch = np.hypot(L_[..., 1], L_[..., 2]); LL = L_[..., 0]; m = o[..., 3] > 0; dot = lambda c, *p: [o.__setitem__((y, x), hexc(M.PEN.get(c, c))) for x, y in p]
    if k in WIPE: x0, y0, x1, y1 = WIPE[k]; o[y0:y1, x0:x1 + 1] = hexc(M.SKIN[M.FACE[k][0]].split()[3])
    skin = lambda b: recolour(o, b & (LL > 55), ' '.join(M.SKIN[M.FACE[k][0]].split()[1:]))
    if k == 'king':
        o[box(18, 8, 52, 21)] = 0; o[box(40, 20, 50, 25) & (ch > 20)] = 0; P(o, 25, 13, '........GG........', '..g....GYYG....g..', '.GYG...gRRg...GYG.', '..g.g..gGGg..g.g..', '..GgYg.GYYG.gYgG..', '..GYGGgYGGYgGGYG..', '..gGRGGGvVGGGRGg..', '..gGGGYYGGYYGGGg..', '..kgggggggggggkk..')
        o[box(10, 54, 19, 80)] = 0; P(o, 13, 36, '...kk...', '..kGYk..', '.kGVvGk.', 'kGVvvUGk', 'kGvvvUgk', 'kgvUUugk', '.kgggGk.', '..kGgk..', '.kGYGgk.', '..kGgk..')
        for y in range(46, 78): dot('k', (15, y), (18, y)); dot('G', (16, y)); dot('g', (17, y))
        P(o, 14, 55, '.kkkkkk', 'kpppPok', 'kPpPPok', 'kpPPPok', '.kkkkwk'); dot('G', (29, 57), (30, 57), (29, 58), (30, 58)); dot('G', *[(27, y) for y in range(60, 77)]); dot('g', *[(31, y) for y in range(60, 77)]); dot('Y', (29, 66), (29, 68), (28, 67), (30, 67)); dot('G', (29, 67))
    if k == 'captain':
        o[box(18, 68, 23, 76)] = 0; P(o, 16, 62, *LAMP); P(o, 16, 58, 'KppPoK', 'KpPPoK', '.KKKK.'); dot('G', (36, 24), (36, 25), (36, 26), (35, 26), (37, 26), (34, 25), (38, 25)); dot('W', (31, 48), (31, 49), (32, 50)); dot('G', (28, 57), (29, 57), (28, 58), (29, 58)); dot('G', (27, 51), (27, 54), (34, 50), (35, 53))
        P(o, 34, 50, '.kkk....', 'kxXxk...', 'kXxXxk..', '.kxxxXk.', '..kxxXXk', '...kxXXk', '....kkk.'); P(o, 36, 56, '.KppPoK', '.KpPPoK', '..KKKK.')
        P(o, 26, 39, '87.', '898', '789', '.8.'); P(o, 39, 39, '.87', '798', '89.', '.8.')
    if k == 'noble':
        dot('G', (30, 47), (31, 48), (32, 49), (33, 48), (34, 47), (32, 50), (32, 51)); dot('Y', (32, 50)); dot('W', (31, 43), (32, 43), (33, 44), (34, 43)); dot('G', (30, 57), (31, 57), (30, 58), (31, 58)); P(o, 34, 55, '.kkkk.', 'kWWLLk', 'kWLLSk', '.kkkk.'); P(o, 21, 60, '.kkk', 'kWLk', 'kWLk', '.kk.')
    if k == 'wind':
        o[box(20, 17, 31, 22)] = 0; o[box(43, 36, 63, 54)] = 0; o[box(50, 54, 63, 64)] = 0; o[box(18, 70, 63, 80)] &= 0
        P(o, 42, 30, '.kkk....', 'k787kk..', '.k9887kk', '..k99887', 'kk8kk99k', '7878kkk.', '.99887k.', '..kk998k', '88kk.kk.', '.9988k..', '...99k..')
        stroke(o, [(36, 45), (43, 47), (49, 44), (55, 46), (61, 42)], 'kVvUk'[0:1] + 'aVvk'.replace('a', 'V')[0:4]); stroke(o, [(40, 48), (47, 50), (53, 53), (59, 51)], 'kVVvk'); P(o, 29, 45, 'kkkkkkkkkkkk', 'kVVvVVVvVVvk', '.kvVVVvVVvk.', '..kkvVvkkk..')
        P(o, 26, 68, '.kssskk.ksssk.', '.ksjsk..ksjsk.', '.kBBbk..kBBbk.', '.ktBbk..ktBbk.', '.kbbKk..kbbKk.', '.kbbKk..kbbKk.', '.kbbKk..kbbKk.', '.kbbKk..kbbKk.', 'kLbbKk..kLbbKk', 'kBbbKk..kBbbKk', 'kbbbKk..kbbbKk', 'kkkkkk..kkkkkk')
        P(o, 18, 60, *['.kNnn', '.kNNn', 'kNNnn', 'kNNnn', 'kNNnn', 'kmNnn', 'kNNNn', 'kmNnn', 'kNNnk', 'kLNnk', '.kkkk']); dot('L', *[(41 + i, 58 + i) for i in range(12)]); dot('W', (30, 48), (31, 49), (30, 50), (31, 51), (30, 52))
    if k == 'inn':
        o[box(39, 34, 40, 38)] = 0; P(o, 41, 38, '.WWWWW...', 'WWwWWWW..', 'kWWwWWk..', 'kGYGYgkkk', 'kGYGYgk.k', 'kGYGYgk.k', 'kGYGYgkk.', 'kgGGggk..'); P(o, 37, 46, 'kkkkkkkkkkkkkkkkk', 'ktttttttttttttBBk', '.kkBBBBBBBBBbbkk.', '...kkkkkkkkkkk...'); skin(box(19, 53, 24, 64) | box(35, 49, 42, 57) | box(26, 66, 36, 74))
        dot('d', (29, 61), (31, 62), (34, 62), (37, 61)); dot('G', *[(x, 64) for x in range(23, 41, 2)]); dot('W', *[(x, 65) for x in range(23, 41) if m[65, x]])
    if k == 'ped':
        o[box(53, 36, 63, 46)] = 0; hair = m & box(18, 18, 46, 46) & ~box(26, 36, 36, 45) & (LL < 48) & ~(box(40, 38, 60, 50)) & ~box(20, 40, 25, 50); recolour(o, hair, '1c1226 2c1a38 422a50 5a3468', 6, 40); P(o, 25, 44, '..hHHHiiHh...', '.hHiiHHHiiHh.', 'hHiIiiHHiiiHh', 'hHHiiIiiiiHHh', '.hHHHiiiHHhh.', '...hhHiiHh...', '....hHiHh....', '.....hHh.....')
        P(o, 41, 56, '.hhhhhh.', 'hHiiiihh', 'hiIaIihh', 'hiaHaihh', 'hiIaIihh', 'hHiiiihh', '.hhhhhh.'); P(o, 35, 62, '..kk..', '.kGGk.', 'kkGGkk', 'ktBBBk', 'kBBBbk', 'kBBbbk', '.kkkk.'); P(o, 35, 58, 'KppPoK', '.KpPoK')
    if k == 'spear':
        o[box(43, 0, 56, 80)] = 0; P(o, 43, 4, '...kk...', '..kWLk..', '..kWLk..', '.kWWSLk.', '.kWWSSk.', '.kWLSSk.', '.kWLSSk.', '.kWLSSk.', '.kWLSSk.', '.kLLSSk.', '..kLSk..', 'k.kLSk.k', 'kkkLSkkk', '.kSSssk.', '..kSsk..', '..kSsk..')
        for y in range(20, 79): dot('k', (45, y), (48, y)); dot('t' if y % 7 else 'B', (46, y)); dot('b', (47, y))
        dot('k', (46, 79), (47, 79)); P(o, 38, 46, 'kvvkk....', '.kvvUkk..', '.kVvvUUk.', '..kvvvUUk', '..kkBbbbk', '..kBBBbbk', '..ktBBBbk', '..kBtBBbk', '..kBBBbbk', '...kbbbk.', '....kkk..'); dot('L', (28, 38), (29, 38), (36, 38), (37, 38)); dot('V', (28, 39), (29, 39), (36, 39), (37, 39))
        recolour(o, box(26, 45, 40, 70) & (ch < 13) & (LL > 60), 'c4bcb4 ece4d8'); recolour(o, box(20, 20, 45, 45) & (LL > 25), '4a5060 6c7484 98a0b0 b8c0cc dce0e8'); [dot('W', (31, y)) for y in range(24, 32)]
    if k == 'garden':
        o[box(12, 60, 23, 72) & (ch < 12)] = 0; P(o, 14, 63, 'kLk..kLk.', '.kLkkLk..', '..kSSk...', '.kkssrrrk', 'krrkkrrk.', '.kk..kk..'); P(o, 19, 60, 'KppK', 'KpPK', '.KK.'); o[box(37, 65, 40, 69) & (ch < 8)] = hexc(M.PEN['E']); P(o, 41, 60, 'KpppoK', 'KppPoK', 'KpPPoK', '.KKKK.')
        for x, y in ((21, 29), (37, 31), (43, 35)): P(o, x - 1, y - 1, '.f.', 'fff', 'EfE', '.E.')
        for i in range(6): dot('d', (28 + i, 61)); dot('d', (28, 61 + i), (33, 61 + i)) if i < 5 else 0
        dot('d', *[(x, 65) for x in range(28, 34)])
    if k == 'priest':
        cloth = ['fff0d4', 'f0c890']; o[box(30, 16, 40, 24) & m] = hexc('fff0d4'); P(o, 31, 16, *SUN); P(o, 32, 50, *SUNLET); P(o, 32, 58, *SUNLET); o[box(44, 55, 52, 72)] = 0; P(o, 43, 55, '.KKKK', 'KppPK', 'KpPPK', '.KKK.'); dot('g', (45, 59), (45, 61), (46, 60), (46, 62), (45, 63)); P(o, 42, 64, '..kGk..', '.kGYGk.', 'kkgggkk', 'kGYGGgk', 'kGGGggk', '.kGggk.', '..kgk..', '.kgggk.'); dot('d4d0d8', (48, 60), (49, 59), (49, 58), (48, 57), (48, 56), (49, 55), (50, 54), (50, 53)); skin(box(20, 62, 26, 67))
        recolour(o, m & (ch < 22) & (LL < 74) & (LL > 34) & (Y_ < 60) & (Y_ > 28) & ~box(27, 33, 40, 48), 'a88c60 c8ac7c e0c8a0')
    if k == 'sweep':
        o[box(44, 24, 63, 50)] = 0; o[box(50, 48, 63, 60)] = 0; recolour(o, box(37, 38, 45, 60) & (LL > 60), 'c49c78 f0c890 fff0d4'); o[box(2, 62, 21, 80)] = 0
        t = o.copy(); q = np.zeros_like(o); [stroke(q, p, 'KB' if i % 2 else 'Kb') for i, p in enumerate([[(47, 40), (43, 29)], [(49, 40), (48, 27)], [(51, 40), (54, 28)], [(53, 40), (58, 31)], [(50, 40), (51, 31)], [(47, 40), (46, 33)]])]; P(q, 57, 29, '.f', 'fE'); P(q, 42, 27, 'f.', 'Ef'); weave(q, (44, 41, 55, 56)); rim(q, (44, 41, 55, 56)); [q.__setitem__((41, x), hexc(M.PEN['t'])) for x in range(44, 56)]; q[55:58, 44:46] = 0; q[55:58, 54:57] = 0; q[(t[..., 3] > 0)] = 0; k_ = q[..., 3] > 0; o[k_] = q[k_]
        P(o, 39, 41, '.kkkkk..', 'kwwwcdk.', 'kwwwccdk', 'kwtBcwdk', 'kwBtccdk', 'kwwwccdk', '.kwwccdk', '.kwwcddk', '..kkkkk.')
        stroke(o, [(26, 46), (24, 53), (18, 65)], 'kBbk'); P(o, 20, 57, '.KKKKK', 'KppPPK', 'KpPPoK', '.KKKK.'); P(o, 14, 63, '.kkkkkk.', 'kGgGggk.', 'kkkkkkk.')
        for i in range(12):
            y = 66 + i; l = int(round(13 - i * .75)); r = int(round(20 - i * .18))
            for x in range(l, r + 1): u = (x - l) / (r - l + 1e-6) * 5; o[y, x] = hexc(INK if x in (l, r) else M.PEN['tBbBb'[min(4, int(u))]] if int(u * 2) % 2 == 0 else M.PEN['K'])
        dot('k', *[(x, 78) for x in range(5, 19)]); o[78, 8] = 0; o[78, 12] = 0; o[78, 16] = 0; P(o, 33, 63, 'KKKK', 'OttK', 'tOtK', 'ttOK', 'KKKK')
        for b in (box(20, 76, 32, 80), box(36, 76, 46, 80)): recolour(o, m & b & (LL > 16), '6a3418 a05a28 cf8a48')
    if k == 'fisher':
        o[box(47, 20, 60, 34)] = 0; q = np.zeros_like(o); stroke(q, [(43, 27), (54, 11)], 'kBbk'); f = (o[..., 3] == 0) & (q[..., 3] > 0); o[f] = q[f]; dot('9c948e', *[(56, y) for y in range(12, 27)]); P(o, 55, 27, '.k.', 'kRk', 'kWk', '.k.'); stroke(o, [(22, 54), (15, 61)], 'ktBk'); P(o, 19, 50, '.KKKK.', 'KppPoK', 'KpPPoK', 'KPPooK', '.KKKK.')
        o[box(43, 50, 60, 68)] = 0; o[box(41, 60, 45, 66)] = 0; P(o, 44, 50, '....kk.kk', '....kVkSk', '.....kVSk', '....kVSk.', '...kVSsk.', '..kVLSsk.', '.kVLSSk..', '.kLLSsk..'); weave(o, (42, 59, 51, 66)); rim(o, (42, 59, 51, 66)); o[67, 41:43] = 0; o[66, 41] = 0; o[67, 51:53] = 0; o[66, 52] = 0; dot('t', *[(x, 59) for x in range(42, 52)]); P(o, 37, 57, 'KppPK', 'KppPK', 'KpPoK', 'KpPoK', '.KKK.')
        stroke(o, [(29, 47), (39, 58)], 'bB'); [dot('b', (x, 55)) for x in range(25, 38)]; dot('G', (28, 55), (29, 55)); recolour(o, m & (box(24, 61, 41, 72)) & (LL > 14), '202a3a 34445c 4c6480')
    if k == 'farmer':
        o[box(42, 48, 60, 80)] = 0; o[box(38, 46, 46, 55) & ~m] = 0
        for y in range(38, 79): dot('k', (47, y), (50, y)); dot('t' if y % 9 else 'B', (48, y)); dot('b', (49, y))
        dot('k', (48, 79), (49, 79)); P(o, 43, 24, '.kk..kk..kk.', '.Lk..Lk..Lk.', '.Sk..Sk..Sk.', '.Sk..Sk..Sk.', '.Sk..Sk..Sk.', '.Sk..Sk..Sk.', '.Sk..Sk..Sk.', '.Sk..Sk..Sk.', '.Ssk.Sk.kSk.', '..SssSssSk..', '...kkSskk...', '....kSsk....', '....kssk....', '....kkkk....')
        P(o, 38, 49, 'kwcdkk....', 'kwwcdkkKKK', '.kwwKppppPK', '..kkPpPPPoK', '....KKPPooK', '......KKKK.'); recolour(o, box(13, 46, 26, 56) & (LL > 62), 'c49c78 f0c890 fff0d4'); P(o, 14, 53, 'KpPPK', 'KpPPK', '.KpPPK', '..KpPPK', '...KKK.')
        for y, x, w_ in ((56, 13, 14), (58, 12, 15), (60, 12, 14)): [dot('Y' if i % 3 == 0 else 'G' if i % 3 == 1 else 'g', (x + i, y)) for i in range(w_)]
        o[box(26, 44, 34, 49) & (LL > 40) & (ch > 40)] = hexc('dc9468')
    if k == 'carp':
        skin(box(42, 57, 48, 63) | box(18, 58, 24, 63)); P(o, 42, 58, '.KppPoK', '.KpPPoK', '..KpPK.', 'KtttBbK'); P(o, 34, 60, '.kkkkkkk', 'kcccttBk', 'kcctttBk', 'kcctttBk', 'kccttBBk', '.kkkkkk.'); dot('Y', (27, 57), (27, 58), (27, 59)); dot('d', (27, 56)); dot('L', (32, 57), (32, 58), (34, 57), (34, 58)); dot('G', (29, 55), (30, 55)); P(o, 46, 36, '......kkkk', '.....kttBk', '....ktkkBk', '....ktkkBk', '...kkttBk.', '..kLktBk..', '.kLLLkk...', '.kLLSk....', 'kLLSk.....', 'kLSk......')
    if k == 'bee':
        for b in (box(19, 35, 26, 47), box(40, 36, 48, 46)):
            for y, x in zip(*np.where(b & m)):
                if LL[y, x] > 14 and not (hu[y, x] > 55 and LL[y, x] > 62 and b[y, x] and x > 40) : dot('X' if (x + y) % 2 else 'y', (x, y))
        o = outline(o); skin(box(39, 57, 45, 64)); P(o, 12, 62, '..kk.....', '.kSSkkk..', 'ktOtttkkk', '.kOttBBkk', '.ktOtBBk.', '.ktOtBBk.', '.ktttBbk.', '.kkkkkkk.'); P(o, 20, 61, 'KpPK', 'KpPK', '.KK.'); dot('d4d0d8', (13, 60), (12, 59), (12, 58), (13, 57), (14, 56), (14, 55)); [P(o, x, y, 'L.', 'Gk') for x, y in ((57, 42), (54, 38), (9, 47))]; dot('G', (31, 57), (32, 57), (31, 58), (32, 58)); [dot('b', *[(x, y) for x in range(47, 54) if m[y, x] and LL[y, x] > 25]) for y in (46, 49, 52, 55)]
    if k == 'net':
        o[box(40, 44, 63, 80) & ((X_ > 45) | (Y_ > 57) & (X_ > 41))] = 0; q = np.zeros_like(o); r = polym((41, 45), (47, 46), (53, 54), (57, 63), (56, 70), (52, 75), (46, 74), (43, 66), (42, 56)); e = r & ~nd.binary_erosion(r)
        for y, x in zip(*np.where(r)): q[y, x] = hexc(M.PEN['X'] if (x + y) % 6 == 0 or (x - y) % 6 == 0 else M.PEN['A'])
        q[e] = hexc(M.PEN['y']); w = o.copy(); keep = (w[..., 3] > 0) & ~((X_ > 44) & (Y_ > 46) & (Y_ < 56) & False); q[keep] = 0; f = q[..., 3] > 0; o[f] = q[f]; stroke(o, [(35, 46), (43, 49)], 'Xy'); P(o, 49, 64, '.kkk.', 'ktBbk', 'kttBk', '.kkk.')
        stroke(o, [(18, 44), (23, 57)], 'ktBk'); dot('k', (19, 43), (20, 43)); P(o, 19, 50, '.KKKKKkk', 'KppPPKwk', 'KpPPooKk', '.KKKKKk.'); recolour(o, m & box(23, 62, 43, 73) & (LL > 14), '202a3a 34445c 4c6480'); skin(box(30, 52, 44, 56) & (hu > 30) & (ch > 24))
    if k == 'green':
        P(o, 12, 45, '...kk..', '...ttk.', '..kWkk.', '..kVk..', '.kYffk.', 'kYWffEk', 'kfYffEk', 'kfffEEk', '.kkkkk.', '.KpPPoK', '..KKKKK'); [P(o, x, y, 'WW', 'qG') for x, y in ((41, 27), (45, 31))]; [P(o, x, y, '.W.', 'WGW') for x, y in ((21, 76), (45, 75), (52, 77))]; dot('G', (40, 45), (40, 46))
    if k == 'purple':
        hair = m & (box(26, 28, 44, 48) & ~box(30, 32, 41, 47) | box(41, 41, 60, 64)); recolour(o, hair & ~(box(41, 36, 56, 43) & (hu > -20) & (hu < 40) & (LL < 40)), '34203e 5a3468 84508c b47cb4 d8b4d8', 10, 58); P(o, 40, 26, '.GGg.', 'GYg..', 'Gg...', 'GYg.g', '.GGg.'); recolour(o, m & box(26, 65, 46, 74) & (LL < 40), '2c1c2c 4a343c 6a4c54'); recolour(o, m & box(26, 65, 41, 67) & (LL > 60), '6a2844 8a3c58'); dot('G', (40, 45), (40, 46), (39, 46), (41, 46), (40, 47))
    if k == 'dark':
        P(o, 37, 24, '..LWW.', '.LW...', 'LWk...', 'LWk..L', '.LWWWk', '..kkk.'); dot('L', (28, 50), (29, 51), (30, 52), (31, 51), (32, 50)); [dot('S', (x, y)) for x, y in ((25, 72), (39, 70), (43, 74), (22, 76), (41, 77), (36, 66))]
    if k == 'umber':
        fur = m & (box(18, 25, 29, 37) | box(38, 27, 58, 37) | box(43, 21, 57, 30)) & ~box(29, 17, 41, 36); recolour(o, fur, '241812 3c281c 5a3e2a 7a5638 9a744c')
        for y in range(38, 78):                                                     # the coat's two gold edges, straight down
            a, b_ = 35 + (y - 38) * 6 // 39, 27 - (y - 38) * 8 // 39
            for x in (a, b_):
                if m[y, x]: dot('G' if y % 5 else 'Y', (x, y)); dot('g', (x + 1, y))
        for x in range(12, 59):
            c = [y for y in range(70, 80) if m[y, x]]
            if c and x % 5 != 2 and o[c[-1] - 1, x, 3]: dot('g' if x % 3 else 'G', (x, c[-1] - 1))
        P(o, 36, 38, '.KKKK.', 'KppPPK', 'KpQPoK', 'KPPooK', '.KKKK.'); dot('Q', (39, 40)); P(o, 29, 34, 'gGgkgGGg', '.kGQGgk.'); dot('G', (30, 46), (31, 47), (32, 47), (33, 46), (32, 48)); dot('I', (32, 49)); o[box(8, 20, 19, 31) & (X_ < 19)] = 0
    if k == 'asker':
        o[box(18, 0, 29, 9)] = 0; e = ((X_ - 33.) / 6.6) ** 2 + ((Y_ - 24.) / 10) ** 2 < 1; o[box(26, 13, 41, 35) & ~e] = hexc('0c1418'); r = (X_ - 33) / 6.6 * .7 + (Y_ - 24) / 10 * .7
        for y, x in zip(*np.where(e)): o[y, x] = hexc('fff6e0' if r[y, x] < .25 else 'f0dcb8' if r[y, x] < .62 else 'c8a880')
        for x in (28, 34): P(o, x, 20, '.kk.', 'kkkk', 'kkkk', 'kkkk', 'kkkk', '.kk.')
        P(o, 11, 34, 'x.x.x...', 'xXxXx...', '.xXxxX..', '..xXxxkk', '...kxXNn', '....kkNn'); P(o, 31, 40, '.GGg.', 'G..Gg', '...Gg', '..Gg.', '..g..', '..G..')
        o[box(41, 45, 58, 70) & (hu > 40) & (LL > 45)] = 0; P(o, 42, 46, 'kkkkkkkkkkkk', 'gXxxxxxxxXXg', 'kkkkkkkkkkkk', '.kxxxxxxxXk.', '.kxxNNNxxXk.', '.kxNxxxNxXk.', '.kxxxxxNxXk.', '.kxxxxNxxXk.', '.kxxxNxxxXk.', '.kxxxxxxxXk.', '.kxxxNxxxXk.', '.kxxxxxxxXk.', '.kxxxxxxxXk.', '.kxxNNxxxXk.', '.kxxxxNxxXk.', '.kxxxNxxxXk.', '.kxxxxxxxXk.', '.kxxxNxxxXk.', 'kkkkkkkkkkkk', 'gXxxxxxxxXXg', 'kkkkkkkkkkkk'); P(o, 40, 43, 'xXxXk', 'xxXXk', 'kxkxk')
        for y in range(38, 78):
            x = 38 + (y - 38) * 9 // 40
            if m[y, x] and y > 44: dot('g' if y % 4 else 'G', (x, y))
    if k == 'owl':
        for x in (20, 31): P(o, x, 40, '.kKKk.', 'kKWkKk', 'kKkkKk', 'kKkkKk', 'kbkkbk', '.kbbk.')
        P(o, 26, 45, '.tt.', 'tOBB', '.BB.', '..b.'); dot('G', (38, 65), (38, 66))
    if k == 'barrel':
        for x in (24, 37): P(o, x, 53, '.kk.', 'kWkk', 'kkkk', 'kkkk', '.kk.')
        o[box(28, 56, 36, 61)] = hexc(M.PEN['cf8a48'] if 'cf8a48' in M.PEN else 'c07a34'); P(o, 29, 57, 'k.....k', '.k...k.', '..kkk..'); dot('d07a4c', (22, 58), (23, 58), (42, 58), (43, 58))
    return o
LINEN = '8c7850 b8a47c dccca4 f4ead0'
def mend(k, o):
    """After a stranger's look: linen that had turned to skin, trims that had sunk into the cloth, odd dots."""
    L_ = lab(o[..., :3]); ch = np.hypot(L_[..., 1], L_[..., 2]); hu = np.degrees(np.arctan2(L_[..., 2], L_[..., 1])); LL = L_[..., 0]; m = o[..., 3] > 0; dot = lambda c, *p: [o.__setitem__((y, x), hexc(M.PEN.get(c, c))) for x, y in p if m[y, x]]
    linen = lambda b, lo=50: recolour(o, b & m & (LL > lo), LINEN)
    if k == 'king':
        r = m & box(39, 20, 50, 28) & (ch > 5) & (hu > 30); recolour(o, r, '6c6870 8c8890 b0a8a8')
    if k == 'carp':
        linen(box(20, 45, 27, 56) | box(35, 45, 48, 55) | box(28, 46, 35, 48) & (Y_ > 46)); dot('B', *[(26, y) for y in range(47, 51)], *[(37, y) for y in range(47, 51)]); dot('c49c78', *[(x, 55) for x in range(41, 48)], *[(x, 56) for x in range(20, 25)])
    if k == 'bee':
        linen(box(24, 47, 39, 65) | box(39, 47, 47, 55)); dot('B', *[(27, y) for y in range(48, 57)], *[(38, y) for y in range(48, 57)]); dot('b', *[(28, y) for y in range(48, 57)], *[(39, y) for y in range(48, 57)]); dot('b', *[(x, 57) for x in range(25, 40)]); dot('B', *[(x, 58) for x in range(25, 40)]); dot('G', (31, 57), (32, 57), (31, 58), (32, 58)); dot('b8a47c', (33, 49), (33, 50), (33, 51), (33, 60), (34, 61), (34, 62))
    if k == 'net':
        linen((box(24, 47, 46, 61) & ~box(18, 50, 25, 54) & ~box(33, 54, 46, 57)), 38); cap = m & box(28, 21, 50, 36) & (Y_ < 26 + np.maximum(0, X_ - 32) * .75) & (LL > 14); recolour(o, cap, '2c3e4c 44606e 648490 8cacb4'); P(o, 31, 46, 'vuuuuuuv', '.uvvuu..', '..uuv...', '..uvu...', '...u....'); dot('b', *[(x, 58) for x in range(26, 42)]); dot('B', *[(x, 59) for x in range(26, 42)]); dot('G', (31, 58), (32, 58), (31, 59), (32, 59))
        for b in (box(23, 72, 32, 74), box(36, 72, 43, 74)): recolour(o, m & b & (LL > 14) & (ch > 5), '4c6480 7c98ac')
    if k == 'priest':
        hair = m & (box(17, 28, 27, 51) | box(38, 29, 45, 46) | box(27, 28, 39, 34)) & (LL > 34); recolour(o, hair, 'a08c70 c4b090 dccfb0 f0e8d0'); dot('G', *[(x, 27) for x in range(18, 42)]); dot('g', *[(x, 28) for x in range(18, 42)])
        dot('G', *[(31, y) for y in range(63, 76)], *[(38, y) for y in range(63, 76)]); dot('g', *[(x, 76) for x in range(31, 39)]); dot('G', *[(x, 57) for x in range(24, 32)], *[(x, 57) for x in range(37, 41)]); dot('G', *[(x, 54 + (26 - x) // 5) for x in range(19, 27)]); P(o, 33, 69, '.GG.', 'GYYG', '.GG.')
        for x in range(15, 43):
            c = [y for y in range(70, 78) if m[y, x] and LL[y, x] > 45]
            if c and not 30 < x < 39: dot('G' if x % 4 else 'Y', (x, c[-1]))
    if k == 'spear':
        o[box(20, 34, 44, 47) & (LL < 14) & m] = hexc('161a24'); e = ((X_ - 32) / 7.6) ** 2 + ((Y_ - 40.5) / 5.6) ** 2 < 1; o[box(23, 36, 42, 45) & ~e & (LL < 16) & m] = hexc('4a5060'); o[box(29, 33, 36, 35) & (LL < 16) & m] = hexc('6c7484'); o[e] = hexc('0c0e14')
        P(o, 28, 39, 'NN', 'mm'); P(o, 35, 39, 'NN', 'mm'); recolour(o, box(17, 46, 41, 69) & (ch > 8) & (hu < -60) & (LL > 25), '28406a 3c649c 5488c0'); recolour(o, box(18, 46, 41, 70) & (LL > 62) & (ch < 16) & m, 'c8b468 ece0a0'); dot('b', *[(x, 59) for x in range(25, 41)]); dot('B', *[(x, 58) for x in range(25, 41)]); P(o, 30, 57, 'gGGg', 'GkkG', 'gGGg')
        for b in (box(22, 70, 31, 80), box(33, 70, 42, 80), box(16, 55, 24, 65)): recolour(o, m & b & (LL > 14), '4a2814 6a3c1c 8c5428')
    if k == 'wind':
        o[box(0, 58, 21, 71)] = 0; c = m & (o[..., 2] > o[..., 0] + 40.) & (o[..., 2] > o[..., 1] + 20.) & box(26, 40, 63, 58); recolour(o, c, '3c6c6c 6ca09c a0ccc4')
        o[box(12, 59, 26, 72) & (X_ < 27) & (LL < 60)] = 0; o[box(40, 58, 63, 72)] = 0; q = np.zeros_like(o); teal = '10282c 164448 1c5c60 247478'                                # the coat's two sides, open and blown to the right, in front of nothing but the ground
        drape(q, [(57, 38, 49), (62, 39, 54), (67, 40, 58), (71, 43, 57), (74, 47, 53)], teal, (.3, .6), '0c1c20'); drape(q, [(57, 23, 28), (64, 21, 27), (70, 18, 26), (74, 17, 21)], teal, (.5,), '0c1c20')
        for a in range(39, 59):
            c = np.where(q[:, a, 3] > 0)[0]
            if len(c): q[c[-1], a] = hexc('dce0d8' if a % 4 else 'b4b8b0')
        for a in range(17, 28):
            c = np.where(q[:, a, 3] > 0)[0]
            if len(c): q[c[-1], a] = hexc('dce0d8' if a % 4 else 'b4b8b0')
        for i in range(14): q[58 + i, 39 + i // 3] = hexc('dce0d8')
        k_ = q[..., 3] > 0; leg = (o[..., 3] > 0) & box(26, 57, 40, 80) & ((lab(o[..., :3])[..., 2] > -1) | (Y_ > 67)); k_ &= ~leg; o[k_] = q[k_]
    if k == 'sweep': recolour(o, m & (box(19, 20, 44, 32) | box(19, 30, 25, 46) | box(37, 30, 44, 46)) & (LL < 56) & (LL > 16) & (Y_ < 44) & ~box(41, 24, 63, 60), GREY)
    if k == 'dark':
        recolour(o, m & box(26, 60, 38, 77) & (ch > 3) & (LL > 44), 'c08870 e8b898 ffe0c8'); recolour(o, m & box(40, 38, 46, 48) & (ch > 8), 'c08870 e8b898')
    if k == 'umber': f = m & (ch > 3.5) & (LL > 40) & ~nd.binary_dilation(m & (ch > 9) & (hu > 70) & (Y_ > 37), iterations=1) & (Y_ > 44) & (Y_ < 72); o[f] = hexc('3c2c24'); o[box(30, 34, 36, 36) & (hu < 40) & (ch > 30)] = hexc('a87c2c'); dot('i', (39, 40)); dot('a', (38, 40))
    if k == 'asker':
        o[box(33, 53, 38, 64) & (LL > 60)] = hexc('1c4a44'); e = ((X_ - 33.) / 6.6) ** 2 + ((Y_ - 24.) / 10) ** 2 < 1; f = ((X_ - 33.5) / 8.6) ** 2 + ((Y_ - 24.5) / 12.5) ** 2 < 1; b = box(24, 11, 43, 37)
        for y, x in zip(*np.where(b & ~e & ~f & m)):
            if LL[y, x] < 12: o[y, x] = hexc('1c4a44' if x < 33 else '16383a')
        ring = b & ~f & nd.binary_dilation(f) & m; o[ring] = hexc('2c6c60'); o[ring & (X_ > 35)] = hexc('1c4a44')
    return o
def after(k, o, kind):
    """What lies over the face: brows, beards, a lock of hair, painted lips."""
    dot = lambda c, *p: [o.__setitem__((y, x), hexc(M.PEN.get(c, c))) for x, y in p]
    if k not in M.FACE: return o
    sk, x0, x1, chin, ey, a, b, iris, brow, mo = M.FACE[k]; s = M.SKIN[sk].split()
    br = lambda *r: [dot(brow, (x, ey + d)) for x, d in zip((a - 1, a, a + 1, b, b + 1, b + 2), r)]
    if k in ('fisher', 'farmer', 'carp', 'bee', 'net', 'king', 'sweep', 'ped'): br(-2, -2, -2, -2, -2, -2)
    if k == 'captain': br(-3, -2, -1, -1, -2, -3)
    if k in ('noble', 'umber', 'sand'): br(-2, -2, -1, -1, -2, -2)
    if k == 'king':
        P(o, 26, 40, '87.....87.', '7877777787', '7777777788', '.77778878.', '.8787888..', '..88888...', '...888....'); dot('8c4a3c', (30, 42), (31, 42)); dot(s[1], (30, 39), (31, 39))
    if k == 'sweep':
        for y, x in ((41, 26), (41, 27), (42, 27), (42, 28), (43, 28), (43, 29), (43, 30), (43, 31), (43, 32), (42, 33), (42, 34), (41, 35), (41, 36), (44, 29), (44, 30), (44, 31), (44, 32), (42, 35), (40, 36), (43, 33), (43, 34)): o[y, x] = hexc('8a7668' if (x + y) % 2 else 'a89484')
        dot(s[1], (26, 38), (36, 38))
    if k == 'net': [dot('c07848', (x, chin)) for x in range(x0 + 3, x1 - 2)]; dot('c07848', (x0 + 2, chin - 1), (x1 - 3, chin - 1))
    if k == 'wind':
        P(o, 28, 33, '677778877677.', '6777.7788767.', '67778....877.', '6777788...78.', '677778.....8.', '67778......7.', '.6778........', '.678.........', '..67.........'); dot('9c2c2c', (33, chin - 2), (34, chin - 1), (35, chin - 1), (36, chin - 2)); dot('fff8ee', (34, chin - 2), (35, chin - 2))
    if k in ('inn', 'carp') and kind == 'B': dot('9c2c2c', (mo - 1, chin - 2), (mo, chin - 1), (mo + 1, chin - 1), (mo + 2, chin - 2)); dot('fff8ee', (mo, chin - 2), (mo + 1, chin - 2))
    if k in ('green', 'dark') and kind == 'B': dot('b02838' if k == 'green' else '7c3448', (mo, chin - 1), (mo + 1, chin - 1), (mo + 2, chin - 2))
    if k == 'purple': dot('b47cb4', (30, 34), (30, 35), (31, 35)); dot('84508c', (30, 36))
    if k == 'priest': [dot('c4b090' if x < 38 else 'd8a878', (x, y)) for y in (47, 48, 49) for x in range(26, 40) if o[y, x, 3] and o[y, x, :3].astype(int).sum() < 330]
    if k == 'wind' and kind == 'B':                                                # he laughs with his eyes shut
        for y in range(ey - 1, ey + 5): dot(s[3], *[(x, y) for x in range(b - 1, b + 3)])
        dot('k', (b - 1, ey + 2), (b, ey + 1), (b + 1, ey + 1), (b + 2, ey + 2)); dot(brow, (b, ey - 2), (b + 1, ey - 2))
    if k == 'captain' and kind == 'B': dot('8c4a34', (mo - 1, chin - 1), (mo + 2, chin - 1))
    return o
OCHRE, CREAM, RUST, TEAL, LEATHER = '6a3618 9a5a24 c47e34 e4a848', '5e3424 cca074 f2d6a6 fff4d8', '5a1a1a 8c2c24 b84832 d86c48', '10383e 1c6268 2c9490 74ccb8', '2a1410 4c2618 74421f 9c6834'
def sandman():
    """The sand merchant, set by hand in five cloths that part him from the sand: ochre, cream, rust, teal and leather. Each piece has its own dark edge, light from the left, and one or two folds."""
    o = np.zeros((H, W, 4), np.uint8); dot = lambda c, *p: [o.__setitem__((y, x), hexc(M.PEN.get(c, c))) for x, y in p]
    def piece(ramp, *pts, folds=(), lit=(.34, .72)):
        r = ramp.split(); m = polym(*pts); xs = np.where(m, X_, np.nan)
        for y in np.where(m.any(1))[0]:
            q = np.where(m[y])[0]; a, b = q[0], q[-1]
            for x in q: t = (x - a) / max(1, b - a); o[y, x] = hexc(r[3 if t < lit[0] else 2 if t < lit[1] else 1])
        for f in folds:
            q = np.zeros_like(o); stroke(q, f, 'k'); f = (q[..., 3] > 0) & m; o[f] = hexc(r[1])
        e = m & ~nd.binary_erosion(m, border_value=0); o[e] = hexc(r[0]); return m
    s = M.SKIN['tan']
    # the turban's long end, over his shoulder and down his back
    piece(CREAM, (42, 33), (47, 35), (51, 44), (54, 54), (56, 66), (50, 67), (48, 57), (45, 47), folds=([(45, 37), (50, 50), (53, 64)],)); piece(RUST, (49, 58), (55, 57), (56, 62), (50, 63)); P(o, 51, 66, '.kkkk.', '.kYGk.', 'kmNNnk', 'kmNNnk', 'kNNnnk', 'kNnNnk', 'k.kk.k')
    # boots, trousers, the coat's two skirts
    piece(LEATHER, (24, 71), (31, 71), (31, 79), (20, 79), (20, 77), (24, 75), folds=([(24, 74), (30, 74)],)); piece(LEATHER, (37, 71), (43, 71), (44, 76), (46, 78), (46, 79), (36, 79), folds=([(37, 74), (43, 74)],))
    piece(RUST, (24, 59), (29, 60), (27, 76), (19, 74)); piece(OCHRE, (26, 60), (39, 60), (36, 74), (24, 74), folds=([(31, 63), (29, 72)],), lit=(.5, .8)); q = piece(CREAM, (33, 60), (43, 60), (50, 74), (39, 78), folds=([(37, 63), (43, 74)],), lit=(.6, .85)) & (X_ > 34)
    q &= nd.binary_erosion(q, border_value=0); t = Y_ + (X_ - 39) * .36
    for y, x in zip(*np.where(q & (t > 70.4))): o[y, x] = hexc('2c9490' if t[y, x] < 71.6 else 'fff4d8' if t[y, x] < 72.7 else 'e88050' if x % 3 == 0 else 'b84832')
    # the arm at his side: a wide cream sleeve, teal round the wrist
    piece(CREAM, (42, 49), (47, 50), (50, 57), (44, 59)); piece(TEAL, (45, 58), (50, 57), (50, 61), (45, 61)); P(o, 45, 61, 'KpPPoK', 'KpPPoK', '.KPoK.', '..KK..')
    # shirt, coat and the shawl across it
    piece(CREAM, (29, 46), (38, 46), (36, 54), (31, 55)); piece(RUST, (23, 48), (30, 46), (33, 53), (34, 60), (25, 60), folds=([(28, 49), (30, 58)],)); piece(OCHRE, (37, 46), (44, 48), (46, 53), (44, 57), (27, 60), (25, 57), (33, 53), folds=([(41, 49), (28, 57)], [(43, 53), (31, 58)]), lit=(.55, .85))
    dot('N', (32, 48), (35, 49)); dot('m', (32, 47)); dot('R', (33, 49)); dot('Y', (34, 50)); dot('G', (34, 51))
    # sash, belt, purse and the three little bottles
    piece(TEAL, (25, 57), (44, 56), (44, 59), (25, 60), lit=(.3, .8)); piece(LEATHER, (25, 60), (44, 59), (44, 63), (25, 63)); P(o, 21, 60, '.kkkk.', 'ktBBbk', 'kBGYbk', 'kBgGbk', '.kbbk.', '..kk..')
    for x, a, b, c in ((28, 'm', 'N', 'n'), (33, 'Y', 'O', '5'), (38, 'I', 'i', 'H')): P(o, x, 61, '.kbk.', '.kWk.', 'kW' + a + b + 'k', 'k' + a + b + c + 'k', 'k' + b + c + c + 'k', '.kkk.')
    # the arm he holds out, and the scales hanging from his fist
    piece(CREAM, (26, 47), (29, 51), (25, 57), (18, 56), (19, 50), folds=([(24, 50), (22, 55)],)); piece(TEAL, (17, 50), (20, 50), (20, 55), (17, 55)); P(o, 11, 48, '.KKKKK', 'KppPPK', 'KpPPoK', 'KPpPoK', 'KpPooK', '.KKKK.')
    dot('g', *[(13, y) for y in (53, 54, 57)]); dot('k', *[(x, 56) for x in range(4, 23)], *[(x, 54) for x in range(4, 23) if x not in (12, 13, 14)]); dot('k', (3, 55), (23, 55)); dot('G', *[(x, 55) for x in range(4, 23)]); dot('Y', *[(x, 55) for x in range(4, 15)], (13, 54), (13, 56)); dot('g', (12, 54), (14, 54), (4, 56), (22, 56), (21, 55))
    for x in (4, 22):
        dot('g', (x, 57), (x - 1, 58), (x + 1, 58), (x - 2, 59), (x + 2, 59), (x - 2, 60), (x + 2, 60), (x - 3, 61), (x + 3, 61)); P(o, x - 4, 62, 'kYYYGGGGk', '.kGGGggk.', '..kkkkk..')
    # head: hair blown to the left, an ear, the turban wound in three cloths
    o[polym((32, 45), (39, 45), (39, 49), (33, 49))] = hexc(s.split()[1]); f = polym((29, 32), (41, 32), (41, 43), (38, 46), (32, 46), (29, 43)); o[f] = hexc(s.split()[3]); e = nd.binary_dilation(f) & ~f & (Y_ > 38); o[e] = hexc(s.split()[0])
    P(o, 23, 31, '...KjjjjK...', '..KjJjjJjK..', '.KjJjjJjK...', 'KjjJjjjK....', '.KKjjJjK....', '..KjJjK.....', '.KjjjjK.....', '.KKjjK......', '...KjK......', '....K.......')
    P(o, 40, 32, 'jjJjK', 'jjjjK', 'KjjK.', 'KjKK.', 'KKppK', '.KpoK', '.KPoK', '.KKK.')
    e = (((X_ - 35.) / 13.4) ** 2 + ((Y_ - 26.5) / np.where(Y_ < 26, 10.4, 10.)) ** 2 < 1) & (Y_ < 33 + .10 * (X_ - 34)); t = (Y_ - 26) + .42 * (X_ - 35) + .012 * (X_ - 35) ** 2
    for ramp, a, b in ((OCHRE, -99, -7.2), (CREAM, -7.2, -1.6), (RUST, -1.6, 4.2), (CREAM, 4.2, 99)):
        r = ramp.split(); q = e & (t >= a) & (t < b); v = -(X_ - 35) / 14.6 * .8 - (Y_ - 25) / 9. * .7
        for y, x in zip(*np.where(q)): o[y, x] = hexc(r[3 if v[y, x] > .05 else 2 if v[y, x] > -.62 else 1])
        o[q & (t < a + 1.0) & (a > -99)] = hexc(r[1] if ramp != RUST else r[0]); 
    f = e & (t > 8.2) & (t < 9.2); o[f] = hexc('d8b080'); e2 = e & ~nd.binary_erosion(e); o[e2] = hexc('4a2216')
    return o
def make(k, kind='B'):
    if k in M.ORDER or k == 'baker': return M.make(k, kind)
    if k == 'sand': return bits(after(k, face(sandman(), k, kind), kind))
    o = M.base(k); o = calmed(o, CALM.get(k, 8)); o = shift(o, np.full((H, W), 5.)) if k in ('umber', 'asker', 'dark') else o; o = light(o, chinof(k)); o = snap(o, CAST); o = specks(o); o = bits(outline(o)); o = mend(k, hand2(k, o))
    if k in M.FACE: o = face(o, k, kind)
    return bits(after(k, o, kind))
# ---- the same people from behind and from the side, standing
M.WHO.update({
    'inn_back':     ('19', (900, 25, 1055, 345), 30, 150, 978, 978, [(195, 14), (265, 23), (338, 32)], 5, 5),
    'priest_back':  ('102', (400, 150, 515, 398), 190, 258, 457, 457, [(300, 11), (390, 33)], 3.6, 5),
    'net_back':     ('116', (455, 30, 570, 212), 38, 112, 515, 520, [(142, 12), (165, 17), (185, 27), (207, 34)], 3.3, 4),
    'green_back':   ('105', (215, 128, 352, 364), 165, 217, 280, 285, [(250, 11), (285, 18), (360, 33)], 4, 6),
    'king_side':    ('92', (170, 675, 645, 1480), 740, 905, 335, 370, [(1060, 13), (1180, 21), (1468, 35)], 12, 6),
    'captain_side': ('98', (283, 607, 722, 1264), 625, 757, 440, 450, [(905, 12), (990, 19), (1210, 31), (1258, 35)], 10.5, 4),
    'spear_side':   ('69', (310, 30, 490, 630), 208, 312, 400, 405, [(420, 13), (530, 22), (623, 34)], 6.5, 3),
    'sweep_side':   ('118', (1180, 110, 1560, 825), 115, 272, 1262, 1362, [(430, 12), (630, 22), (750, 28), (818, 33)], 14, 5),
    'inn_side':     ('19', (535, 20, 705, 342), 28, 150, 640, 628, [(195, 14), (262, 23), (338, 32)], 5, 5),
    'priest_side':  ('102', (180, 625, 665, 1302), 745, 845, 430, 450, [(980, 12), (1292, 33)], 11, 6),
    'net_side':     ('116', (1080, 55, 1445, 832), 65, 215, 1215, 1240, [(400, 12), (480, 17), (690, 27), (826, 34)], 10.5, 4),
    'green_side':   ('105', (135, 700, 805, 1475), 770, 905, 320, 330, [(1010, 11), (1120, 18), (1465, 33)], 11, 8),
    'dark_side':    ('107', (250, 738, 690, 1436), 820, 945, 370, 385, [(1080, 12), (1190, 20), (1425, 33)], 10.5, 8),
    'fisher_side':  ('95', (300, 830, 740, 1562), 895, 1025, 440, 440, [(1180, 11), (1290, 16), (1430, 25), (1555, 34)], 10, 4),
    'farmer_side':  ('96', (200, 558, 585, 1302), 595, 738, 390, 405, [(940, 12), (1110, 20), (1190, 25), (1296, 34)], 10, 4),
    'carp_side':    ('104', (300, 505, 620, 1286), 512, 690, 440, 450, [(890, 11), (1060, 20), (1190, 28), (1278, 34)], 10, 3),
    'bee_side':     ('117', (130, 358, 600, 1112), 395, 530, 355, 390, [(700, 12), (840, 19), (980, 26), (1105, 34)], 10.5, 4),
    'wind_side':    ('119', (1000, 130, 1540, 768), 150, 280, 1090, 1110, [(430, 13), (610, 25), (760, 35)], 10, 4)})
M.SQ.update({'green_back': (11, 1.6, -19, 1.35), 'priest_back': (12, 1.3, -23, .72), 'captain_side': (12, 1.4, -23, 1.), 'priest_side': (12, 1.6, -22, 1.5), 'green_side': (11, 1.8, -19, 1.35), 'dark_side': (11, 1.8, -19, 1.35), 'fisher_side': (11, 1.8, -19, 1.2), 'farmer_side': (11, 1.8, -20, 1.2), 'bee_side': (11, 1.6, -20, 1.15), 'wind_side': (12, 1.5, -21, 1.1), 'king_side': (14, 1.3, -23, 1.35)})
def turned(k):
    """A view that has a drawing of its own."""
    o = M.base(k); o = calmed(o, CALM.get(k.split('_')[0], 8)); o = light(o, chinof(k)); o = snap(o, CAST); o = specks(o); o = bits(outline(o))
    if k == 'inn_side': o = np.roll(o[:, ::-1], 1, 1)                               # everybody looks left
    return bits(sidehand(k, o))
#        the eye's front column and lash row
SIDE_EYE = {'king': (28, 34), 'captain': (27, 34), 'sweep': (28, 34), 'inn': (28, 37), 'priest': (24, 33), 'net': (28, 36), 'green': (27, 35), 'dark': (27, 37), 'fisher': (28, 37), 'farmer': (27, 37), 'carp': (27, 36), 'bee': (27, 35), 'wind': (30, 37)}
FAIR_ = lambda k: M.SKIN[M.FACE[k][0]].split()
def sideeye(o, k):
    x, y = SIDE_EYE[k]; s = FAIR_(k); i0, i1 = M.FACE[k][7].split(); D = lambda c, *p: [o.__setitem__((b, a), hexc(M.PEN.get(c, c))) for a, b in p]
    for b in range(y - 2, y + 7): D(s[3], *[(a, b) for a in range(x - 1, x + 5)])
    D(s[2], *[(x + 5, b) for b in range(y, y + 6)]); D(M.FACE[k][8], (x, y - 2), (x + 1, y - 2), (x + 2, y - 2)); D('f4a08a', (x + 3, y + 5)); D('c8604c', (x - 1, y + 7))
    if k == 'wind': D(s[3], *[(a, y - 2) for a in range(x, x + 3)]); D('k', (x - 1, y + 1), (x, y), (x + 1, y), (x + 2, y + 1)); D('9c2c2c', (x - 1, y + 4), (x, y + 4), (x, y + 5), (x + 1, y + 5)); return o
    D('k', (x, y), (x + 1, y), (x + 2, y)); D(i0, (x, y + 1), (x + 1, y + 1), (x + 1, y + 2)); D(i1, (x, y + 2), (x, y + 3), (x + 1, y + 3)); D('W', (x + 1, y + 1)); k not in M.MEN and D('k', (x + 3, y + 1)); return o
def shaft(o, x, y0, y1):
    for y in range(y0, y1 + 1): o[y, x] = o[y, x + 3] = hexc(INK); o[y, x + 1] = hexc(M.PEN['t' if y % 7 else 'B']); o[y, x + 2] = hexc(M.PEN['b'])
    o[y1, x] = o[y1, x + 3] = 0; return o
SPEAR = ('...kk...', '..kWLk..', '..kWLk..', '.kWWSLk.', '.kWWSSk.', '.kWLSSk.', '.kWLSSk.', '.kWLSSk.', '.kWLSSk.', '.kLLSSk.', '..kLSk..', 'k.kLSk.k', 'kkkLSkkk', '.kSSssk.', '..kSsk..', '..kSsk..')
def mesh(o, r):
    e = r & ~nd.binary_erosion(r)
    for y, x in zip(*np.where(r)): o[y, x] = hexc(M.PEN['y'] if e[y, x] else M.PEN['X'] if (x + y) % 6 == 0 or (x - y) % 6 == 0 else M.PEN['A'])
    return o
def twigs(o, x, y):
    """A few strokes and a leaf, standing in a basket whose top left corner is x, y."""
    for i, (a, b, c) in enumerate(((3, 0, -10), (5, 4, -13), (7, 10, -12), (9, 14, -9), (6, 7, -9), (3, 2, -7))): stroke(o, [(x + a, y), (x + b, y + c)], 'KB' if i % 2 else 'Kb')
    P(o, x + 13, y - 11, '.f', 'fE'); P(o, x - 1, y - 12, 'f.', 'Ef'); return o
def basket(o, x0, y0, x1, y1):
    weave(o, (x0, y0, x1, y1)); rim(o, (x0, y0, x1, y1)); o[y0, x0:x1 + 1] = hexc(M.PEN['t']); o[y1 + 1, x0] = o[y1 + 1, x1] = 0; o[y1, x0] = o[y1, x1] = hexc(INK); return o
def broom(o, x, y):
    P(o, x - 3, y, '.kkkkkk.', 'kGgGggk.', 'kkkkkkk.')
    for i in range(FOOT - 1 - y - 3):
        l, r = int(round(x - 3 - i * .4)), int(round(x + 3 + i * .25))
        for a in range(l, r + 1): o[y + 3 + i, a] = hexc(INK if a in (l, r) else M.PEN['tBKBb'[(a - l) % 5]])
    for a in range(x - 8, x + 8):
        if o[FOOT - 2, a, 3]: o[FOOT - 1, a] = hexc(INK) if a % 4 else 0
    return o
def sidehand(k, o):
    who, view = k.split('_'); L_ = lab(o[..., :3]); ch = np.hypot(L_[..., 1], L_[..., 2]); hu = np.degrees(np.arctan2(L_[..., 2], L_[..., 1])); LL = L_[..., 0]; m = o[..., 3] > 0; dot = lambda c, *p: [o.__setitem__((y, x), hexc(M.PEN.get(c, c))) for x, y in p]
    linen = lambda b, lo=52: recolour(o, b & m & (LL > lo), LINEN); hand = lambda x, y: P(o, x, y, 'KppPoK', 'KpPPoK', '.KKKK.')
    if who == 'inn':
        hair = m & (Y_ < 56) & (hu < 62) & (ch > 4) & (LL < 66) & (LL > 18) & (view == 'back' or True) & ~((X_ > 24) & (X_ < 33) & (Y_ > 35) & (view == 'side')); recolour(o, hair, '4a1a14 7c3014 a84c18 cc6820 e0842c')
        if view == 'side':
            recolour(o, m & (Y_ > 66) & (LL > 60), 'e0a87c ffdfba')
        else:
            recolour(o, m & (Y_ > 71) & (Y_ < 76) & (LL > 60), 'e0a87c ffdfba'); nape(o, [(31, 27, 34), (40, 25, 35), (50, 27, 34)], '7c3014 a84c18 cc6820 e0842c'); P(o, 23, 27, 'EE....EE.', 'EffEEffE.', '.EfffFE..'.replace('F', 'f'), 'EffEEffE.', 'E.E..E.E.')
    if who == 'priest':
        hair = m & ((Y_ > 29) & (Y_ < 52) & ((X_ > 29) | (Y_ < 31)) if view == 'side' else (Y_ > 36) & (Y_ < 56)) & (LL > 34); recolour(o, hair, 'a08c70 c4b090 dccfb0 f0e8d0'); g = lambda y0, x0, y1, x1: stroke(o, [(x0, y0), (x1, y1)], 'Gg', m)
        if view == 'side':
            g(25, 22, 28, 46); g(57, 30, 57, 45); g(62, 28, 76, 34); g(75, 40, 76, 49); g(76, 24, 76, 42); o[box(0, 48, 20, 70)] = 0; P(o, 17, 53, '.KKKK', 'KppPK', 'KpPPK', '.KKK.'); dot('g', (19, 57), (19, 59), (18, 58), (18, 60)); P(o, 15, 61, '..kGk..', '.kGYGk.', 'kkgggkk', 'kGYGGgk', 'kGGGggk', '.kGggk.', '..kgk..', '.kgggk.'); dot('d4d0d8', (14, 58), (13, 57), (13, 56), (14, 55), (14, 54), (13, 53))
        else: [dot('G' if y % 2 else 'g', *[(x, y) for x in range(15, 48) if m[y, x]]) for y in (32, 33)]; dot('G', *[(x, 57) for x in range(21, 44) if m[57, x]], *[(x, 76) for x in range(20, 44) if m[76, x]]); [dot('c4b090' if j % 9 < 6 else 'a08c70', (x + (j > 9) * d, 37 + j)) for x, d, a, b in ((26, -1, 0, 14), (30, 0, 4, 19), (35, 0, 0, 12), (39, 1, 3, 18)) for j in range(a, b)]; dot('g', *[(x, 58) for x in range(21, 44) if m[58, x]])
    if who == 'net':
        cap = m & (Y_ < (39 if view == 'back' else 26 + np.maximum(0, X_ - 32) * .75)) & (LL > 14) & (ch < 7); recolour(o, cap, '2c3e4c 44606e 648490 8cacb4')
        if view == 'back': linen(box(19, 47, 40, 63) & (X_ > 21), 46); mesh(o, polym((22, 48), (17, 52), (12, 62), (12, 72), (16, 76), (21, 74), (24, 64), (26, 52)) & (X_ < 28)); stroke(o, [(26, 49), (36, 46)], 'Xy'); dot('b', *[(x, 62) for x in range(25, 40) if m[62, x]]); dot('B', *[(x, 63) for x in range(25, 40) if m[63, x]])
        else: linen(box(27, 46, 40, 57)); mesh(o, polym((40, 47), (45, 52), (49, 61), (49, 69), (45, 73), (41, 68), (39, 58))); stroke(o, [(36, 46), (41, 48)], 'Xy'); P(o, 16, 57, 'kkk.......', 'ktBkkk....', '.kttBBkkk.', '..kkttBBBk', '....kkkkk.'); hand(24, 60)
        recolour(o, m & box(22, 64, 41, 73) & (LL > 14) & (ch < 7) & ((X_ > 24) | (Y_ > 90)), '202a3a 34445c 4c6480')
    if who == 'king':
        o[box(0, 36, 20, 80) & (X_ < 21)] = 0; P(o, 13, 36, '...kk...', '..kGYk..', '.kGVvGk.', 'kGVvvUGk', 'kGvvvUgk', 'kgvUUugk', '.kgggGk.', '..kGgk..', '.kGYGgk.', '..kGgk..')
        for y in range(46, 79): dot('k', (15, y), (18, y)); dot('G', (16, y)); dot('g', (17, y))
        P(o, 14, 56, '.kkkkkkk', 'kpppPokk', 'kPpPPokk', 'kpPPPokk', '.kkkkkk.'); o[box(24, 8, 50, 25) & (hu > 40) & (ch > 4)] = 0; o[box(24, 8, 50, 21)] = 0; P(o, 25, 13, '........GG........', '..g....GYYG....g..', '.GYG...gRRg...GYG.', '..g.g..gGGg..g.g..', '..GgYg.GYYG.gYgG..', '..GYGGgYGGYgGGYG..', '..gGRGGGvVGGGRGg..', '..gGGGYYGGYYGGGg..', '..kgggggggggggkk..')
        for y in (22, 23, 24):
            for x in range(27, 43):
                if not o[y, x, 3]: dot('b0a8a8' if x < 34 else '8c8890', (x, y))
    if who == 'captain':
        o[box(16, 61, 29, 70) & (X_ < 27)] = 0; o[box(24, 68, 30, 72)] = hexc(M.PEN['b']); P(o, 20, 62, *LAMP); P(o, 20, 58, 'KppPoK', 'KpPPoK', '.KKKK.'); dot('G', (33, 24), (33, 25), (33, 26), (32, 26), (34, 26), (31, 25), (35, 25)); P(o, 34, 39, '78.', '898', '.97', '.8.')
    if who == 'spear':
        o[box(0, 0, 21, 80)] = 0; o[box(39, 20, 50, 37)] = 0; [dot('4a5060', (38, y)) for y in range(27, 38)]; o[box(21, 44, 24, 69) & (LL < 32)] = 0; o[box(21, 47, 24, 80) & (hu > 0) & (LL < 40)] = 0; P(o, 14, 4, *SPEAR); shaft(o, 16, 20, 79); P(o, 15, 50, '......kkkk..', '.kkkkkUuuukk', 'kBBBbkUUuuuk', 'ktBBBbkUUuuk', 'kBBBbbkkuukk', '.kkkkkk.kk..'); recolour(o, m & box(22, 46, 44, 69) & (hu < -60) & (ch > 2.5) & (LL > 25), '28406a 3c649c 5488c0'); recolour(o, m & box(24, 46, 44, 70) & (LL > 60), 'c8b468 ece0a0')
        recolour(o, m & (box(24, 71, 40, 80) | box(31, 57, 40, 64) & (hu > 0)) & (LL > 14), '4a2814 6a3c1c 8c5428'); P(o, 25, 39, 'NN', 'mm'); recolour(o, m & box(20, 22, 46, 45) & (LL > 25) & (hu > -180) & ~box(25, 39, 26, 40), '4a5060 6c7484 98a0b0 b8c0cc dce0e8')
    if who == 'sweep':
        recolour(o, m & box(26, 30, 35, 44) & (LL > 54), 'f4a876 ffca98'); recolour(o, m & box(20, 22, 44, 45) & (LL < 54) & (LL > 14), GREY); o[box(47, 25, 63, 80)] = 0; o[box(12, 40, 22, 62) & (X_ < 23)] = 0; q = o.copy(); twigs(o, 43, 42); basket(o, 43, 42, 54, 58); stroke(o, [(33, 47), (40, 52), (43, 55)], 'bB')
        linen(box(24, 45, 42, 57) & (np.abs(o[..., 3].astype(int)) > 0) & (X_ < 42), 50); stroke(o, [(35, 45), (38, 52), (43, 54)], 'BbK'); broom(o, 17, 65); shaft(o, 16, 44, 65); P(o, 15, 55, '.KKKKKKK', 'KppPPwwK', 'KpPPowdK', '.KKKKKKK')
    if who == 'green':
        if view == 'back': return o
        o[box(0, 40, 24, 62) & (X_ < 22)] = 0; P(o, 13, 48, '...kk..', '...ttk.', '..kWkk.', '..kVk..', '.kYffk.', 'kYWffEk', 'kfYffEk', 'kfffEEk', '.kkkkk.', '.KpPPoK', '..KKKKK'); o[box(59, 60, 63, 80)] = 0; o[box(56, 60, 63, 76)] = 0; [P(o, x, y, '.W.', 'WGW') for x, y in ((40, 71), (48, 74), (54, 76))]
        recolour(o, m & box(20, 62, 46, 80) & (ch > 5) & (hu < 60) & (LL > 50), 'd07a4c f4a876 ffca98')
    if who == 'dark': recolour(o, m & box(20, 58, 34, 80) & (LL > 44) & (ch > 3), 'c08870 e8b898 ffe0c8')
    if who == 'fisher':
        o[box(47, 8, 63, 48)] = 0; q = np.zeros_like(o); stroke(q, [(43, 29), (55, 12)], 'kBbk'); f = (o[..., 3] == 0) & (q[..., 3] > 0); o[f] = q[f]; dot('9c948e', *[(57, y) for y in range(13, 27)]); P(o, 56, 27, '.k.', 'kRk', 'kWk', '.k.'); o[box(12, 48, 23, 64) & (X_ < 24)] = 0; stroke(o, [(25, 50), (17, 59)], 'ktBk'); P(o, 20, 52, '.KKKK.', 'KppPoK', 'KpPPoK', '.KKKK.')
        P(o, 45, 51, '....kk.kk', '....kVkSk', '.....kVSk', '....kVSk.', '...kVSsk.', '..kVLSsk.', '.kVLSSk..', '.kLLSsk..'); basket(o, 42, 59, 51, 67); recolour(o, m & box(24, 63, 41, 73) & (LL > 14) & (X_ < 41), '202a3a 34445c 4c6480')
    if who == 'farmer':
        recolour(o, m & (box(23, 35, 36, 46) & (hu > 60) | box(12, 53, 28, 58)) & (LL > 58), 'd07a4c f4a876 ffca98'); o[box(8, 34, 19, 80) & (X_ < 20)] = 0; shaft(o, 14, 48, 79); P(o, 10, 35, '.kk..kk..kk.', '.Lk..Lk..Lk.', '.Sk..Sk..Sk.', '.Sk..Sk..Sk.', '.Sk..Sk..Sk.', '.Sk..Sk..Sk.', '.Sk..Sk..Sk.', '.Sk..Sk..Sk.', '.Ssk.Sk.kSk.', '..SssSssSk..', '...kkSskk...', '....kSsk....', '....kssk....'); P(o, 13, 54, '.KKKKKKK', 'KppPPpPK', 'KpPPopPK', '.KKKKKKK'); linen(box(28, 46, 40, 56))
        for y, x, w_ in ((52, 39, 8), (54, 38, 10), (56, 39, 9)): [dot('Y' if i % 3 == 0 else 'G' if i % 3 == 1 else 'g', (x + i, y)) for i in range(w_)]
    if who == 'carp': linen(box(28, 46, 39, 56)); P(o, 17, 61, '.kkkk.', 'kcctBk', 'kcctBk', 'kcctBk', 'kcctBk', '.kkkk.'); stroke(o, [(23, 63), (30, 61)], 'tB'); hand(28, 59)
    if who == 'bee':
        veil = m & (box(21, 36, 24, 47) | box(37, 34, 44, 47) & (Y_ > 25 + (X_ - 30) * .7)); [dot('X' if (x + y) % 2 else 'y', (x, y)) for y, x in zip(*np.where(veil))]; linen(box(26, 47, 39, 62) | box(26, 56, 30, 64)); o[box(6, 54, 21, 72)] = 0; P(o, 13, 60, '..kk.....', '.kSSkkk..', 'ktOtttkkk', '.kOttBBkk', '.ktOtBBk.', '.ktOtBBk.', '.ktttBbk.', '.kkkkkkk.'); hand(20, 60); dot('d4d0d8', (14, 58), (13, 57), (13, 56), (14, 55), (15, 54), (15, 53)); o[box(49, 38, 63, 80)] = 0; hive(o, 46, 53, 6.5, 11)
    if who == 'wind':
        o[box(43, 38, 63, 57)] = 0; o[box(54, 57, 63, 78)] = 0; o[box(0, 76, 63, 80)] = 0; recolour(o, m & box(27, 45, 42, 49) & (LL > 20), '3c6c6c 6ca09c a0ccc4'); stroke(o, [(38, 45), (45, 47), (51, 44), (57, 46), (61, 43)], 'kVVvk'); stroke(o, [(39, 49), (47, 51), (53, 54), (59, 52)], 'kVVvk'); q = m & (o[..., 2] > o[..., 0] + 40.) & (o[..., 2] > o[..., 1] + 20.) & box(26, 40, 63, 58); q = box(36, 42, 63, 58) & (o[..., 2] > o[..., 1] + 20.); recolour(o, q, '3c6c6c 6ca09c a0ccc4')
        P(o, 26, 68, '...kssskssk.', '...ksjskjsk.', '...kBBbkBbk.', '...ktBbkBbk.', '...kbbKkbKk.', '...kbbKkbKk.', '...kbbKkbKk.', '..kkbbKkbKk.', '.kBBbbKkbKk.', 'kLBbbbKkbKk.', 'kkkkkkkkkkk.')
        for x in range(40, 55):
            c = [y for y in range(60, 76) if o[y, x, 3] and lab(o[y:y + 1, x:x + 1, :3])[0, 0, 0] > 12]
            if c: dot('b4b8b0' if x % 5 else 'dce0d8', (x, c[-1]))
    if view == 'side' and who in SIDE_EYE: o = sideeye(o, who)
    if view == 'side' and who == 'king':
        P(o, 25, 39, '.87777', '8777778', '7777788', '.777888', '.878888', '..8888.'); dot('8c4a3c', (26, 41), (27, 41))
    if view == 'side' and who == 'sweep': P(o, 26, 39, '.y9y..y', 'y9y9y9y', '9y9y9y9', '.9y9y9.', '..y9y..'); recolour(o, box(26, 39, 32, 43) & (o[..., 3] > 0), '8a7668 a89484'); dot('b4604c', (27, 40))
    return o
GREY = '3c3028 5c4c40 7c6c5e a09080'
def hive(o, cx, cy, rx, ry):
    """A straw hive: bands of straw, lit from the left."""
    e = ((X_ - cx) / rx) ** 2 + ((Y_ - cy) / ry) ** 2; m = e < 1; r = m & ~nd.binary_erosion(m)
    for y, x in zip(*np.where(m)): t = (x - cx) / rx; o[y, x] = hexc(M.PEN['k' if r[y, x] else 'b' if (y - int(cy)) % 3 == 0 else 'g' if t > .35 else 'Y' if t < -.45 and (y - int(cy)) % 3 == 1 else 'G'])
    return o
def drape(o, pts, ramp, folds=(), line='K'):
    """Cloth or hair seen from behind: rows from (y, left, right) to the next, light on the left, folds as darker columns (share of the width)."""
    r = ramp.split(); n = len(r); ys, a, b = zip(*pts)
    for y in range(ys[0], ys[-1] + 1):
        l, h = int(round(np.interp(y, ys, a))), int(round(np.interp(y, ys, b)))
        for x in range(l, h + 1): t = (x - l) / max(1, h - l); i = n - 1 - int(t * (n - .01)); i -= any(abs(t - f) * (h - l) < .55 for f in folds); o[y, x] = hexc(M.PEN.get(line, line)) if x in (l, h) else hexc(r[max(0, i)])
    return o
def nape(o, pts, ramp, seed=0):
    """The back of a head of hair, over the face: lit from the upper left, locks that run from the crown, and an edge that isn't cut straight."""
    c = ramp.split(); n = len(c); ys, a, b = zip(*pts); tall = ys[-1] - ys[0]
    for x in range(int(min(a)), int(max(b)) + 1):
        for y in range(ys[0], ys[-1] + 5):
            v = (y - ys[0]) / tall; l, h = np.interp(y, ys, a), np.interp(y, ys, b); end = ys[-1] + (0, 1, 3, 2, 0, 2, 4, 1)[(x + seed) % 8]
            if not l - .5 <= x <= h + .5 or y > end: continue
            t = (x - l) / max(1, h - l); i = (1.12 - .62 * t - .5 * v) * n; f = t * 6 + .5 * np.sin(v * 3 + seed); i -= (f % 1 < .22) and (int(f) + int(v * 3)) % 3 != 0; i += .7 * ((f % 1 > .5) and .12 < v < .4 and t < .7)
            if y >= end or (x < l + .5 or x > h - .5) and ys[0] + 2 < y: i = 0
            o[y, x] = hexc(c[int(np.clip(i, 0, n - 1))])
    return o
def behind(k):
    """Standing with the back to us, for those who have no drawing of it: their own front turned over, the hat and the props kept, hair and cloth drawn over what only shows in front."""
    o = np.roll(make(k)[:, ::-1], 1, 1); dot = lambda c, *p: [o.__setitem__((y, x), hexc(M.PEN.get(c, c))) for x, y in p]; m = o[..., 3] > 0; sk = [hexc(c)[:3] for c in ' '.join(M.SKIN.values()).split()] + [hexc('f4a08a')[:3]]; NAVY = '141c34 1c2c4c 2a4068 3a5484'; HAIR = '4a2410 6e3c18 925426 b87434'
    f = np.zeros(m.shape, bool)
    for c in sk: f |= (o[..., :3] == c).all(-1)
    head = f & m & (Y_ > 28) & (Y_ < 48) & (X_ > 18) & (X_ < 46); o[head] = hexc({'captain': '201e28', 'king': '7c7880', 'sweep': '5c4c40'}.get(k, '6e3c18'))
    if k == 'spear':
        drape(o, [(34, 23, 42), (40, 22, 43), (43, 22, 43)], '4a5060 6c7484 98a0b0 b8c0cc', (.5,), '3a4050'); drape(o, [(44, 20, 45), (46, 21, 44)], '4a5060 6c7484 98a0b0', (), '2c303c'); drape(o, [(47, 24, 40), (57, 24, 40)], '28406a 3c649c 5488c0', (.5,), '1c2c4c'); stroke(o, [(26, 47), (38, 57)], 'bBb'); stroke(o, [(38, 47), (26, 57)], 'bBb')
        for x in range(23, 41): dot('B', (x, 58)); dot('b', (x, 59))
        drape(o, [(60, 23, 41), (67, 21, 43)], '28406a 3c649c 5488c0', (.3, .5, .72), '1c2c4c'); dot('ece0a0', *[(x, 67) for x in range(22, 43)]); dot('c8b468', *[(x, 68) for x in range(22, 43)])
    if k == 'captain':
        o[box(24, 23, 32, 27) & (lab(o[..., :3])[..., 1] > 1)] = hexc('2a4068'); o[box(14, 47, 24, 62) & (X_ < 24)] = 0
        drape(o, [(45, 27, 36), (47, 24, 39), (49, 22, 41), (57, 23, 41), (63, 21, 42), (74, 15, 43)], NAVY, (.3, .72), '0e1424'); drape(o, [(48, 20, 24), (51, 18, 23), (58, 17, 22)], NAVY, (), '0e1424'); P(o, 16, 58, 'kGGGgk.', 'KppPoK.', 'KpPPoK.', '.KKKK..'); dot('G', *[(x, 48) for x in range(27, 37)], *[(x, 47) for x in (25, 26, 37, 38)])
        dot('0e1424', *[(x, 57) for x in range(25, 40)]); dot('G', (27, 58), (36, 58), (27, 60), (36, 60)); dot('G', *[(30, y) for y in range(61, 74)]); dot('0e1424', *[(31, y) for y in range(61, 76)]); dot('G', *[(x, 74 - (x % 9 in (3, 4))) for x in range(16, 43)]); dot('141c34', *[(x, 75) for x in range(17, 43) if x % 9 not in (3, 4)])
        nape(o, [(31, 23, 41), (40, 22, 41), (44, 25, 38)], '14121a 201e28 302e3a 484654'); q = box(17, 31, 26, 47) & (lab(o[..., :3])[..., 0] > 55) & (o[..., 3] > 0); o[q] = hexc('201e28'); dot('8c8890', (22, 38), (22, 39), (21, 40), (42, 38), (42, 39), (43, 40))
    if k == 'sweep':
        o[box(0, 20, 18, 62)] = 0; o[box(19, 24, 22, 44) & (X_ < 22)] = 0; nape(o, [(23, 29, 36), (25, 25, 40), (30, 22, 43), (38, 22, 43), (42, 25, 39)], GREY, 3); drape(o, [(44, 25, 39), (46, 21, 43), (52, 19, 45), (58, 20, 44)], LINEN, (.12, .88), '5c4a30')
        for a, b in (((25, 45), (20, 34)), ((28, 45), (26, 36)), ((33, 45), (34, 35)), ((37, 45), (39, 37)), ((40, 45), (45, 33))): stroke(o, [a, b], 'Kbk')
        P(o, 19, 32, 'f.', 'Ef'); P(o, 45, 31, '.f', 'fE'); basket(o, 23, 45, 41, 60); stroke(o, [(24, 62), (40, 62)], 'Bb'); o[box(27, 63, 34, 68)] = hexc(M.PEN['b'])
    if k == 'fisher': nape(o, [(33, 24, 41), (41, 23, 41), (44, 25, 39)], HAIR); stroke(o, [(27, 48), (37, 58)], 'bB'); dot('b', *[(x, 55) for x in range(33, 38)])
    if k in ('farmer', 'carp'):
        nape(o, [(33, 24, 41), (40, 23, 42), (44, 25, 40)] if k == 'farmer' else [(23, 28, 35), (25, 24, 39), (29, 21, 42), (36, 20, 43), (41, 22, 42), (44, 25, 39)], HAIR if k == 'farmer' else '6e3c18 925426 b87434 d49444', 2); drape(o, [(48, 24, 41), (56, 25, 40)], LINEN, (.3, .72), '5c4a30'); stroke(o, [(26, 48), (38, 57)], 'bB'); stroke(o, [(38, 48), (26, 57)], 'bB'); [dot('b' if y == 58 else 'B', *[(x, y) for x in range(25, 41)]) for y in (57, 58)]; P(o, 29, 57, 'wd.wd.', '.wkwd.', 'wd.wd.', 'd...d.')
    if k == 'bee':
        nape(o, [(33, 24, 40), (45, 24, 40)], HAIR); q = box(26, 30, 38, 33) & (lab(o[..., :3])[..., 0] > 50); o[q] = hexc('6e3c18'); q = box(20, 35, 43, 46) & m
        for y, x in zip(*np.where(q)): dot('X' if (x + y) % 2 else 'y', (x, y)) if (x + y) % 2 or x < 25 or x > 39 else 0
        o[box(9, 38, 19, 58)] = 0; o[box(20, 47, 44, 66)] = 0; drape(o, [(47, 21, 43), (56, 20, 43), (65, 23, 41)], LINEN, (.1, .9), '5c4a30'); hive(o, 32, 55, 10.4, 12); P(o, 29, 60, '.kkkk.', 'kkkkkk', 'kkkkkk'); dot('b', *[(x, y) for y in (50, 51) for x in range(24, 41)]); dot('B', *[(x, 50) for x in range(24, 41)]); P(o, 31, 49, 'GGg', 'GkG', 'GGg')
    if k == 'king':
        o[box(8, 44, 46, 80) & (X_ < 46)] = 0; drape(o, [(50, 22, 44), (60, 18, 45), (70, 13, 45), (77, 9, 45)], '101c48 182c68 20408c 2c54a8', (.25, .5, .74), '0c1230'); drape(o, [(45, 24, 42), (47, 20, 45), (51, 20, 45)], 'b89c88 dcc4b0 f4e4d4', (.35, .7), '6c5444')
        for x in range(9, 46):
            t = 76 + (x % 11 in (4, 5, 6)); dot('g' if x % 4 == 0 else 'G', (x, t - 2)); dot('f4e4d4', (x, t), (x, t + 1)); dot('b89c88', (x, t + 2)); dot('6c5444', (x, t + 3)) if t == 76 else 0
        P(o, 28, 62, '..G..', '.GYG.', 'GYWYG', '.GYG.', '..G..'); nape(o, [(22, 25, 38), (26, 22, 42), (38, 19, 43), (46, 23, 40)], '5c5860 7c7880 9c969a bcb4b4', 1)
    return bits(o)
VIEWS = {'inn': 'bs', 'spear': 'bs', 'sweep': 'bs', 'captain': 'bs', 'king': 'bs', 'fisher': 'bs', 'farmer': 'bs', 'carp': 'bs', 'bee': 'bs', 'net': 'bs', 'priest': 'bs', 'green': 'bs', 'dark': 's', 'wind': 's'}
def view(k):
    """'inn', 'inn_back' or 'inn_side'."""
    if '_' not in k: return make(k)
    return turned(k) if k in M.WHO else behind(k.split('_')[0])
# ---- the pages
NAMES = {'king': 'King', 'captain': 'Captain', 'noble': 'Nobleman', 'wind': 'Windblown lord', 'inn': 'Innkeeper', 'baker': 'Baker', 'ped': 'Peddler', 'spear': 'Guard', 'garden': 'Gardener', 'priest': 'Priestess', 'sand': 'Sand merchant', 'sweep': 'Sweeper', 'fisher': 'Fisher', 'farmer': 'Farmer', 'carp': 'Carpenter', 'bee': 'Beekeeper', 'net': 'Net mender',
         'green': 'Green witch', 'purple': 'Purple witch', 'dark': 'Dark witch', 'owl': 'Owl', 'barrel': 'Walking barrel', 'umber': 'Lord Umber', 'asker': 'The Asker', 'her': 'Heroine', 'him': 'Hero', 'bec': 'Becalyn', 'smith': 'Smith', 'bard': 'Bard', 'red': 'Red witch', 'lamp': 'Lampsister', 'knight': 'Old knight', 'queen': 'Queen', 'maid': 'Maid', 'wiz': 'Wizard', 'pip': 'Pip'}
ALL36 = ['her', 'king', 'fisher', 'maid', 'purple', 'captain', 'inn', 'smith', 'priest', 'sweep', 'him', 'garden', 'bard', 'carp', 'dark', 'pip', 'farmer', 'queen', 'noble', 'red', 'ped', 'owl', 'bec', 'net', 'wiz', 'baker', 'spear', 'lamp', 'sand', 'bee', 'wind', 'green', 'knight', 'barrel', 'umber', 'asker']
def tags(ks, step=64, up=4, left=36, under=lambda k: 'from ' + M.WHO[k][0].lstrip('0')):
    c = Image.new('RGB', ((step * len(ks) + 6) * up, 62), BG)
    from PIL import ImageDraw, ImageFont
    p = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; d = ImageDraw.Draw(c); f, g = (ImageFont.truetype(p, s) for s in (22, 16))
    for i, k in enumerate(ks):
        for t, y, q in ((NAMES[k], 2, f), (under(k), 30, g)): d.text(((left + i * step) * up - d.textlength(t, font=q) / 2, y), t, fill=(240, 234, 216), font=q)
    return c
def pages():
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(4) as ex: R = dict(zip(ALL36, ex.map(make, ALL36)))
    rows = [ALL36[i:i + 6] for i in range(0, 36, 6)]; row = lambda r: rowof([R[k] for k in r], 64, 86)
    page([row(r) for r in rows], OUT_ + 'new-style-81-whole-cast-map-size.png'); page([x for r in rows for x in (row(r), tags(r))], OUT_ + 'new-style-81-marked.png')
    four = ['farmer', 'fisher', 'carp', 'bee']; f = lambda ks, up: rowof([R[k] for k in ks], 64, 84, up); small = f(four, 4); big = [x for q in (four[:2], four[2:]) for x in (f(q, 9), tags(q, 64, 9))]      # a phone's width is 1179 dots of glass, a game dot is 4 of them
    im = Image.new('RGB', (1179, 110 + small.height + sum(b.height for b in big)), BG); words(im, (30, 20), 'As big as in the game, on a phone', 28); im.paste(small, ((1179 - small.width) // 2, 60)); y = 90 + small.height
    for b in big: im.paste(b, ((1179 - b.width) // 2, y)); y += b.height
    im.save(OUT_ + 'new-style-81-brothers.png'); print(im.size)
    V = [k + e for k, w in VIEWS.items() for e in ('', '_side', '_back') if not e or e[1] in w]
    with ProcessPoolExecutor(4) as ex: Q = dict(zip(V, ex.map(view, V)))
    blocks = ['Standing: front, side, back']; ks = [k for k in VIEWS if VIEWS[k] == 'bs']
    for i in range(0, len(ks), 2):
        q = ks[i:i + 2]; blocks.append(rowof([Q[k + e] for k in q for e in ('', '_side', '_back')], 64, 84)); blocks.append(tags([k for k in q for _ in range(3)], under=lambda k: ' '))
    blocks += [rowof([Q[k + e] for k in ('dark', 'wind') for e in ('', '_side')], 64, 84), tags(['dark', 'dark', 'wind', 'wind'], under=lambda k: ' ')]; T = Image.new('RGB', (blocks[1].width, 36 * 14 + 120), BG)
    from PIL import ImageDraw, ImageFont
    ft = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22); d = ImageDraw.Draw(T); d.text((40, 20), 'Who has which view (yes: done, a dot: still to draw)', fill=(240, 234, 216), font=ft); had = {'her': 'bs', 'him': 'bs', **VIEWS}
    for j in range(3): [d.text((40 + j * 500 + dx, 66), t, fill=(200, 210, 206), font=ft) for t, dx in (('front', 210), ('side', 300), ('back', 380))]
    for i, k in enumerate(sorted(ALL36, key=lambda k: (-len(had.get(k, '')), ALL36.index(k)))):
        x, y = 40 + i // 12 * 500, 104 + i % 12 * 36; d.text((x, y), NAMES[k], fill=(240, 234, 216), font=ft)
        for dx, on in ((210, 1), (300, 's' in had.get(k, '')), (380, 'b' in had.get(k, ''))): d.text((x + dx, y), 'yes' if on else '\u00b7', fill=(190, 222, 150) if on else (150, 165, 168), font=ft)
    page(blocks + [T], OUT_ + 'new-style-81-views.png'); R.update(Q)
    import truedots; print('dots, fails above', truedots.LIMIT, sorted(((round(float(truedots.worst(o)[0]), 2), k) for k, o in R.items()), reverse=True)[:8])
if __name__ == '__main__': pages()

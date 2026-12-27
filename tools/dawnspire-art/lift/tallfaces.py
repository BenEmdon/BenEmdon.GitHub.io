"""The faces of the standing figures, each set by hand dot by dot beside the artist's own at that size. Last of all, after every other pass.
A face is a line of words: `w ROWS X0 X1` washes a stretch back to clean skin; `ROW X DOTS` lays dots from there to the right. Rows count up from the chin (-1 is the chin's own row), columns from the middle of the head.
K the lash, I the eye's one colour, i the same colour thinned under it, W the white, b brow, u mouth, p soft lips, L red lips, T teeth, R the red under them, v a dark mouth line, m t d skin from middle to deep, c cheek, g n grey brows."""
import numpy as np
from lift import hexc
from skimage.color import rgb2lab
def cie(a): a = np.asarray(a, float); return rgb2lab(np.clip(a.reshape(-1, 1, 3) / 255, 0, 1)).reshape(a.shape)
TONE = {'fair': 'f8d8b8 eab890 c88468 f4b49c', 'warm': 'f4c498 e0a070 b86c48 f0a07c', 'tan': 'e8b080 cc8858 a05c3c e08c68'}      # middle, shade, deep, cheek
SAME = dict(W='f8ece0', T='fff8ee', R='b84840', L='b43844', p='c86c64', v='8c4434', g='8c8480', n='6c6468')
#         lash    eye     brow
INK = {'her': ('3c2418', 'c0782c', 'b87828'), 'him': ('3c2418', 'b06c28', 'a86424'), 'becalyn': ('38201c', '4c9048', '9c5838'), 'smith': ('2c161a', '6c7040', '481c20'), 'bard': ('38201c', '2c8c88', 'a05424'), 'cook': ('381818', '9c5428', '8c3020'),
    'lamp': ('2c3038', '409c90', '8c889c'), 'knight': ('302624', '4c3c30', '8c8480'), 'queen': ('342c30', '80747c', '8c8480'), 'maid': ('38201a', '94582c', '84502c'), 'wizard': ('181820', 'e0582c', '181820'), 'pip': ('301a14', '94541c', '743c18'), 'baker': ('38201a', 'a05c28', '9c5424'),
    'king': ('302828', '5c5454', '8c8480'), 'fisher': ('301e16', '7c5028', '6c4424'), 'farmer': ('301e16', '6c8434', '7c4818'), 'nobleman': ('1e161e', '5c4850', '241c24'), 'captain': ('201a20', '5c6070', '2a2428'), 'priestess': ('34241c', '5c3c28', 'c0a074'), 'sand-merchant': ('281810', '7c4820', '3c2414'),
    'carpenter': ('301e16', '7c4c24', '9c6020'), 'witch': ('2c1614', '7c9444', '64241a'), 'hat-seller': ('301428', '9054ac', '7c3c70'), 'moth-seller': ('28242e', '6496b8', '6c6478'), 'net-mender': ('281810', '94601c', '482c18'), 'beekeeper': ('301e16', '8c5420', '7c4818'), 'sweeper': ('2c2018', '6c4c30', '6c5440'), 'windblown-lord': ('28242c', '3c8cb0', '9c8c8c'), 'umber': ('1c1414', 'e09830', '241a18')}
F = {
('side', 'her'): 'w -9 1 4; w -8:-3 -4 5; w -2 -2 4; -7 -3 KKK; -7 3 KKK; -6 -3 WII; -6 3 IIW; -5 -2 ii; -5 3 ii; -3 -3 c; -3 5 c; -2 0 uu; -3 2 u',
('side', 'him'): 'w -12:-9 0 2; w -9 -3 4; w -8:-4 -4 4; w -3 -3 3; w -2 -2 1; -10 1 bbb; -8 -4 KKK; -8 1 KKK; -7 -4 WII; -7 1 WII; -3 -1 uuu; -4 2 u',
('side', 'becalyn'): 'w -9:-8 -2 1; w -7:-3 -4 4; w -2 -3 3; -7 -4 KKK; -7 2 KKK; -6 -4 WII; -6 2 IIW; -5 -3 ii; -5 2 ii; -3 -4 c; -3 4 c; -2 -1 uuu; -3 2 u',
('side', 'smith'): 'w -9:-3 -3 4; w -2 -2 3; w -1 -1 2; -10 -3 bb; -9 -2 bbb; -9 3 bb; -7 -3 KKK; -7 3 KK; -6 -2 IW; -6 3 I; -5 1 t; -3 -1 uuu; -4 2 u',
('side', 'cook'): 'w -11:-8 -1 3; w -7:-5 -2 4; w -4:-2 -1 3; -10 -2 bbb; -7 -3 KKK; -7 3 KK; -6 -2 II; -6 3 I; -4 3 L; -3 2 LL; -2 3 L',
('side', 'lamp'): 'w -8 -2 1; w -7:-3 -2 5; w -2 -2 4; -7 -3 KKK; -7 3 KKK; -6 -3 WII; -6 3 IIW; -5 -2 ii; -5 3 ii; -3 -2 c; -3 5 c; -2 1 uu; -3 3 u',
('side', 'knight'): 'w -8:-5 -4 4; -8 -4 ggg; -8 1 ggg; -6 -4 KK; -6 1 KK; -5 -3 I; -5 1 I; -4 0 t; -1 0 pp',
('side', 'queen'): 'w -11:-3 -4 3; w -2 -2 2; -9 -4 gg; -9 1 ggg; -7 -4 KKK; -7 1 KKK; -6 -3 I; -6 1 II; -4 -2 t; -3 -1 pp',
('side', 'maid'): 'w -10:-9 -4 0; w -8:-3 -4 3; w -2 -3 3; w -1 -1 1; -7 -4 KKK; -6 -4 WII; -5 -3 ii; -7 1 KKK; -6 1 IIW; -5 1 ii; -4 -4 c; -4 3 c; -2 -2 uuu; -3 -3 u; -3 1 u',
('side', 'pip'): 'w -10 -1 0; w -9:-6 -3 3; w -5:-3 -4 4; w -2 -2 2; -10 1 bb; -8 -4 KK; -7 -4 WI; -6 -4 WI; -8 0 KKK; -7 0 WII; -6 1 II; -3 -2 uuu; -4 1 u; -4 -4 c; -4 4 c',
('side', 'bard'): 'w -12:-9 -3 1; w -8:-3 -4 3; w -2 -3 1; -11 0 bbb; -9 -4 KK; -8 -4 WI; -7 -3 I; -9 0 KKK; -8 0 WII; -7 1 I; -5 -3 v; -5 1 v; -4 -3 RTTR; -3 -2 RR',
('side', 'wizard'): 'w -11:-8 -2 4; w -7:-3 -3 5; w -2:-1 -1 4; -10 -2 b; -9 -1 bb; -10 1 bb; -11 3 bb; -8 -3 KK; -7 -3 KI; -8 2 KKK; -7 2 IIK; -5 -1 t; -2 -1 vv; -3 1 vv; -4 3 v; -5 4 v',
('side', 'baker'): 'w -9:-8 0 3; w -7:-3 -3 4; w -2 -3 3; w -1 -1 1; -7 -3 KKK; -7 2 KKK; -6 -3 WII; -6 2 IIW; -5 -2 ii; -5 2 ii; -4 -3 c; -4 4 c; -3 0 TTT; -2 0 RR',
('side', 'king'): 'w -11:-4 -3 6; w -3 -2 5; w -2:-1 -1 3; -10 -3 gg; -11 -1 g; -10 4 ggg; -11 3 g; -8 -3 KK; -8 3 KKK; -7 -3 I; -7 3 I; -5 -1 tt; -3 0 uuu; -4 3 u',
('side', 'fisher'): 'w -8:-3 -3 4; w -2 -2 2; -9 -4 KKK; -9 1 KKK; -8 -4 WI; -8 1 WI; -6 -2 t; -4 -1 uuu; -5 2 u',
('side', 'farmer'): 'w -9 0 3; w -8:-4 -4 4; w -3 -3 3; -9 -3 KKK; -8 -3 WI; -9 3 KK; -8 3 IW; -6 2 t; -4 -2 u; -3 -1 uuu; -4 2 u',
('side', 'nobleman'): 'w -13:-10 -4 1; w -9:-4 -5 3; w -3 -4 1; w -2:-1 -3 0; -12 -1 bbb; -11 -5 bb; -10 -1 KKK; -9 0 I; -9 -5 KK; -8 -4 I; -7 -4 t; -5 -3 uu; -6 -1 u',
('side', 'captain'): 'w -13:-6 -3 6; w -5:-3 -2 5; -12 -3 b; -11 -2 bb; -12 5 bb; -11 3 bb; -10 2 b; -10 -3 KK; -9 -3 WI; -10 3 KKK; -9 3 WI; -7 -1 t; -6 -1 tt; -4 1 vvv; -3 0 v; -3 4 v; -2 1 ttt',
('side', 'priestess'): 'w -12:-10 -2 3; w -9:-3 -5 4; w -2 -4 3; w -1 -3 2; -11 -4 bb; -11 3 bb; -9 -5 KKK; -8 -5 WKI; -7 -5 WII; -6 -4 ii; -9 2 KKK; -8 2 KIW; -7 2 IIW; -6 2 ii; -5 -5 c; -5 4 c; -3 0 pp; -5 0 t',
('side', 'sand-merchant'): 'w -13:-10 -2 1; w -9:-5 -4 4; w -4:-3 -3 3; -12 0 bbbb; -9 -5 KK; -8 -5 WI; -10 0 KKK; -9 0 WI; -6 -2 t; -4 -1 uu; -5 1 u; -6 2 u',
('side', 'carpenter'): 'w -11 0 1; w -10:-8 -3 4; w -7:-3 -4 4; w -2 -3 2; -11 1 bbb; -8 -4 KKK; -7 -4 WI; -9 1 KKK; -8 1 WI; -5 -1 t; -4 -1 TTT; -3 -1 uu; -5 2 u',
('side', 'witch'): 'w -13:-9 -5 0; w -8:-4 -6 2; w -3:-2 -4 1; -11 -1 bbb; -8 -6 KK; -7 -5 I; -9 -1 KKK; -8 -1 II; -3 -3 LLL; -2 -2 L; -4 -2 L',
('side', 'hat-seller'): 'w -13:-10 0 3; w -9:-3 -2 5; w -2 -1 3; -9 -3 KKK; -8 -3 WI; -7 -2 I; -8 3 K; -7 4 KK; -6 6 K; -5 5 c; -3 0 LLL; -2 1 L; -4 -1 u; -4 3 u',
('side', 'moth-seller'): 'w -14:-10 -5 0; w -9:-4 -6 3; w -3 -4 1; -12 1 bbb; -11 -6 bb; -9 -6 KKK; -8 -6 WII; -7 -5 i; -11 4 K; -10 1 KKK; -9 1 WII; -8 2 i; -6 -3 t; -4 -3 pLp; -3 -2 p',
('side', 'net-mender'): 'w -12:-9 -3 1; w -8:-4 -5 3; w -3:-2 -4 2; -11 -2 bbb; -8 -6 KK; -7 -6 WI; -9 -1 KKK; -8 -1 WI; -5 -4 t; -3 -3 uuu; -4 0 u',
('side', 'beekeeper'): 'w -11:-9 -3 1; w -8:-4 -5 2; w -3 -4 1; -11 -1 bbb; -9 -6 KKK; -8 -6 WI; -9 -1 KKK; -8 -1 WI; -6 -4 t; -4 -3 uuu; -5 0 u',
('side', 'sweeper'): 'w -13:-9 -2 3; w -8:-4 -2 4; -10 0 bbb; -9 -3 bb; -7 -3 KK; -8 1 KKK; -7 4 K; -5 -1 tt; -3 0 uuu; -4 3 u',
('side', 'windblown-lord'): 'w -12:-10 0 1; w -9:-6 -1 3; w -5:-2 -3 2; -11 1 bb; -9 0 KKK; -8 3 K; -5 -2 TTTT; -4 -2 RRR; -3 -1 RR',
('side', 'umber'): 'w -13:-9 -5 -1; w -8:-5 -6 0; w -4 -4 -2; -13 -5 K; -13 -2 bb; -11 -3 ttt; -11 -6 tt; -10 -6 KK; -9 -6 I; -10 -3 KKK; -9 -2 IW; -7 -5 t; -5 -4 vv; -6 -2 v',
('near', 'her'): 'w -12:-9 -1 6; w -8:-5 -3 7; w -4:-3 -2 6; w -2 -1 4; -9 -3 KKKK; -8 -3 WII; -7 -2 ii; -9 4 KKKK; -8 4 IIW; -7 4 ii; -11 4 bbb; -4 -3 c; -4 7 c; -5 1 t; -3 1 uu; -4 3 u',
('near', 'him'): 'w -13:-9 -4 5; w -8:-5 -5 6; w -4:-3 -4 4; w -2 -2 2; -12 1 bbbb; -11 -5 bbb; -10 -5 KKKK; -9 -4 WII; -10 2 KKKK; -9 2 WII; -8 -3 ii; -8 3 ii; -6 0 t; -4 -2 uuuu; -5 2 uu',
('near', 'becalyn'): 'w -11:-9 -3 3; w -8:-4 -5 6; w -3 -4 5; w -2:-1 -2 3; -8 -5 KKKK; -7 -5 WII; -6 -4 ii; -8 3 KKKK; -7 3 IIW; -6 3 ii; -4 -5 c; -4 6 c; -2 0 uuu; -3 3 u; -3 -1 u',
('near', 'smith'): 'w -11:-4 -4 5; w -3 -3 4; w -2 -2 3; -12 -5 bbb; -11 -3 bbb; -11 3 bb; -12 5 bb; -9 -4 KKKK; -8 -3 IIW; -9 3 KKK; -8 3 II; -6 1 tt; -3 -1 uuu; -4 2 uu',
('near', 'bard'): 'w -14:-11 -4 2; w -10:-4 -6 5; w -3 -4 3; w -2 -3 1; -13 0 bbb; -13 -6 bb; -11 -6 KKK; -10 -6 WII; -9 -5 II; -11 0 KKKK; -10 0 WII; -9 1 II; -8 -3 t; -6 -5 v; -6 1 v; -5 -4 RTTTR; -4 -3 RRR',
('near', 'cook'): 'w -13:-10 -2 4; w -9:-6 -3 6; w -5:-3 -2 6; w -2 -1 4; -12 -3 bbbb; -9 -3 KKKK; -8 -2 WII; -7 -1 ii; -9 4 KKK; -8 4 II; -6 5 t; -4 4 LL; -3 3 LLL; -2 4 L; -5 -2 c',
('near', 'lamp'): 'w -10 -2 6; w -9:-4 -3 8; w -3 -2 6; w -2:-1 -1 5; -9 -3 KKKK; -8 -2 WII; -7 -1 II; -6 -1 ii; -9 4 KKKK; -8 4 IIW; -7 4 II; -6 4 ii; -4 -2 c; -4 7 c; -2 0 uuu; -3 3 u',
('near', 'knight'): 'w -10:-6 -5 6; -10 -5 gggg; -10 1 gggg; -8 -4 KKK; -7 -3 I; -8 1 KKK; -7 2 I; -6 -1 cc; -5 -1 tt; -2 -1 pp',
('near', 'queen'): 'w -14:-10 -4 3; w -9:-4 -5 5; w -3 -3 3; w -2 -2 2; -11 -5 ggg; -12 1 gggg; -9 -5 KKK; -8 -4 II; -9 1 KKKK; -8 1 II; -5 -2 t; -3 -1 pp; -2 -1 p; -4 -5 c; -4 5 c',
('near', 'maid'): 'w -13:-11 -5 0; w -10:-4 -5 4; w -3:-2 -4 3; w -1 -2 1; -9 -5 KKK; -8 -5 WII; -7 -4 II; -6 -4 ii; -9 0 KKKK; -8 1 IIW; -7 1 II; -6 1 ii; -5 -5 c; -5 4 c; -2 -2 uuu; -3 -3 u; -3 1 uu',
('near', 'wizard'): 'w -14:-10 -4 5; w -9:-4 -4 6; w -3 -2 5; w -2:-1 -1 3; -12 -4 b; -11 -3 bb; -10 -1 b; -11 1 b; -12 2 bb; -13 4 bb; -9 -4 KKK; -8 -4 KII; -9 1 KKKK; -8 2 IIW; -7 -1 t; -6 -2 tt; -3 -1 vvv; -4 2 vv; -5 4 v; -6 5 v',
('near', 'pip'): 'w -12:-10 -3 3; w -9:-4 -5 5; w -3 -3 4; w -2 -2 2; -12 1 bbb; -10 -5 KKK; -9 -5 WII; -8 -5 WII; -7 -4 ii; -11 0 KKKK; -10 0 WII; -9 0 WII; -8 1 ii; -5 -5 c; -5 5 c; -4 -2 uuuu; -5 2 u',
('fight', 'her'): 'w -9 3 6; w -8:-4 2 7; w -3:-2 3 6; -8 3 KKKK; -7 4 WII; -6 5 ii; -4 3 c; -3 6 up',
('fight', 'him'): 'w -9:-4 0 4; w -3:-2 1 4; -10 1 bbb; -8 1 KKK; -7 1 WII; -6 2 ii; -3 4 uu; -4 3 u',
('fight', 'becalyn'): 'w -9:-3 0 6; w -2:-1 1 5; -8 2 KKKK; -7 2 WII; -6 3 II; -5 3 ii; -4 1 c; -3 5 up; -4 4 u',
('fight', 'smith'): 'w -9:-3 -3 4; w -2 -2 3; w -1 -1 2; -10 -3 bb; -9 -2 bbb; -9 3 bb; -7 -3 KKK; -7 3 KK; -6 -2 IW; -6 3 I; -5 1 t; -3 -1 uuu; -4 2 u',
('fight', 'bard'): 'w -11:-9 -2 1; w -8:-3 -3 4; w -2 -2 3; -11 -3 bbb; -9 -3 KKK; -8 -3 IIW; -7 -3 II; -9 2 KKK; -8 2 IIW; -7 2 II; -5 -2 v; -5 2 v; -4 -1 RTTR; -3 0 RR',
('fight', 'cook'): 'w -10:-7 0 4; w -6:-3 0 7; w -2 1 6; -9 0 bbb; -7 0 KKK; -6 1 II; -7 6 KK; -6 6 I; -3 5 LL; -2 5 L; -4 0 c',
('fight', 'lamp'): 'w -8 -3 2; w -7:-3 -4 4; w -2 -3 3; w -1 -1 1; -7 -4 KKK; -6 -4 WII; -5 -3 ii; -7 1 KKK; -6 1 IIW; -5 1 ii; -3 -4 c; -3 4 c; -2 -1 uu; -3 1 u',
('fight', 'knight'): 'w -7:-5 -2 2; -8 -1 ggg; -7 -1 KK; -6 0 I; -5 2 t',
('fight', 'queen'): 'w -10:-4 3 7; w -3 3 6; -10 3 ggg; -8 3 KKK; -7 4 KI; -6 4 KI; -4 7 p; -4 6 u',
('fight', 'maid'): 'w -7:-2 0 4; w -1 1 3; -7 1 KKK; -6 2 II; -5 2 II; -3 0 c; -3 4 u; -2 5 u',
('fight', 'wizard'): 'w -9:-7 -2 2; w -6:-2 -4 3; w -1 -1 2; -8 -2 bb; -7 -1 bbb; -6 -1 IIK; -5 -1 t; -8 3 b; -7 3 b; -6 3 I; -4 3 t; -2 1 vv; -3 -1 vv; -4 -2 v',
('fight', 'pip'): 'w -10:-9 4 6; w -8:-3 3 7; w -2 4 7; -8 4 KKK; -7 4 WIK; -6 4 WIK; -5 5 ii; -3 3 c; -2 6 u; -3 7 u'}
CLEAR = dict(her='f6cca8', him='f0bc8c', becalyn='fcd8a8', queen='f8d0a8', maid='fcd4a4', pip='f4bc88', wizard='fcdcb8', lamp='fcd8b0', cook='f4c8a0', smith='e4ac7c', bard='fcd49c', priestess='fcdcc4', fisher='f4c090', farmer='f0b47c')
def skin(o, m):
    """The face's own clean colour: the commonest skin in its lighter half."""
    q = o[m][:, :3]; L = cie(q); h = np.degrees(np.arctan2(L[:, 2], L[:, 1])); k = (L[:, 0] > 68) & (h > 35) & (h < 88) & (np.hypot(L[:, 1], L[:, 2]) > 12)
    if k.sum() < 6: return None
    q = q[k]; L = L[k][:, 0]; q = q[(L >= np.quantile(L, .45)) & (L < 91)] if (L < 91).sum() > 4 else q; u, n = np.unique(q, axis=0, return_counts=True); return u[n.argmax()]
def gold(o, up, half, scale):
    """Her crown in real gold, not brown."""
    o = o.copy(); Y = np.mgrid[:o.shape[0], :o.shape[1]][0] - up; L = cie(o[..., :3]); h = np.degrees(np.arctan2(L[..., 2], L[..., 1])); k = (o[..., 3] > 0) & (Y < -13 * scale) & (h > 50) & (h < 100) & (np.hypot(L[..., 1], L[..., 2]) > 14)
    if k.sum() < 8: return o
    r = np.array([hexc(c)[:3] for c in ('7c4c18', 'b87c24', 'e0a838', 'ffd45c', 'fff0a8')]); q = np.quantile(L[..., 0][k], [.16, .42, .74, .95]); o[..., :3][k] = r[np.searchsorted(q, L[..., 0][k])]; return o
USED = {}          # the colours each face came to: its own few, beside the shared list
def rows(t): a, _, b = t.partition(':'); return range(int(a), int(b or a) + 1)
def face(o, up, half, kind, who, scale=1.):
    k = ('near' if scale > 1.2 else kind, who)
    if scale < 1 or kind == 'back': return o                 # nobody has a face on the back of the head
    if who == 'queen': o = gold(o, up, half, scale)
    if k not in F: return o
    from charsys import WEARS
    o = o.copy(); T = [np.array(hexc(c)[:3]) for c in TONE[WEARS[who]].split()]; lash, eye, brow = INK[who]; C = {a: hexc(b)[:3] for a, b in SAME.items()}; W = []; D = []
    for w in F[k].split(';'):
        w = w.split()
        if w[0] == 'w': W += [(y, x) for y in rows(w[1]) for x in range(int(w[2]), int(w[3]) + 1)]
        else: D += [(int(w[0]), int(w[1]) + i, c) for i, c in enumerate(w[2])]
    q = np.zeros(o.shape[:2], bool)
    for y, x in W: q[up + y, half + x] = True
    s = skin(o, q); s = T[0] if s is None else s
    if who in CLEAR:                                                     # his lighter skin: the dots of the old tone round the face go with it
        n = np.array(hexc(CLEAR[who])[:3]); y0, y1, x0, x1 = min(y for y, x in W), max(y for y, x in W), min(x for y, x in W), max(x for y, x in W); a = (slice(up + y0 - 2, up + y1 + 2), slice(half + x0 - 1, half + x1 + 2)); L = cie(o[a][..., :3]); near = np.sqrt(((L - cie(np.array([s], float))[0]) ** 2).sum(-1)) < 9
        o[a][..., :3][near & (o[a][..., 3] > 0)] = n; s = n
    T = [np.array([s, *T[1:]][i]) for i in range(4)]; C |= dict(m=T[0], t=T[1], d=T[2], c=T[3], u=np.round(T[2] * .92 + T[1] * .08), K=hexc(lash)[:3], I=hexc(eye)[:3], i=np.round(np.array(hexc(eye)[:3]) * .62 + s * .38), b=hexc(brow)[:3])
    USED[k] = {tuple(int(v) for v in np.asarray(c).ravel()[:3]) for c in C.values()} | {tuple(int(v) for v in s)}
    for y, x in W:
        o[up + y, half + x] = [*s, 255]
    for y, x, c in D: o[up + y, half + x] = [*C[c], 255]
    return o

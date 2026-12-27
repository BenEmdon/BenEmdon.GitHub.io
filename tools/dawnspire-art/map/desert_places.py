"""The desert's places, brought to the map's dots from one big picture of a desert. `python3 desert_places.py PICTURE.png OUT_BASE [LOOK.png]`
Only numbers live here: rough outlines in the picture's own squares, what each thing is made of, and the parts that are drawn by hand."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from repixel import *
from PIL import ImageDraw, ImageFont
import desert_hand as H
RY = [1, 59, 117, 174, 231, 288, 345, 402, 458, 515, 571, 628, 685, 742, 800, 857, 914, 971, 1027, 1084, 1141, 1198, 1255, 1312, 1368, 1425, 1483, 1540, 1598]
RX = [1, 62, 124, 186, 247, 309, 370, 431, 493, 554, 615, 677, 738, 800, 861, 922, 984, 1045, 1107, 1168, 1229, 1291, 1352, 1414, 1476, 1537, 1598]
def ungrid(a):
    """The picture has a faint net of lines over it: every line gives way to what stands either side."""
    o = a.astype(float).copy()
    for turn, R in ((0, RY), (1, RX)):
        if turn: o = o.transpose(1, 0, 2).copy()
        L = o.mean(2)
        for y0 in R:
            up, dn = o[max(0, y0 - 5)].copy(), o[min(1599, y0 + 5)].copy(); near = np.abs(up - dn).mean(1) < 40
            for y in range(max(5, y0 - 3), min(1595, y0 + 4)):
                t = (y - (y0 - 5)) / 10.; w = up * (1 - t) + dn * t; d = w.mean(1) - L[y]; k = nd.binary_closing((d > 2) & (d < 34), iterations=2) & (d > 0) & near; o[y, k] = w[k]
        if turn: o = o.transpose(1, 0, 2).copy()
    return np.clip(np.round(o), 0, 255).astype(np.uint8)
rgb = lambda s: np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)])
# where the outlines were read off: enlarged twice, from these corners
O = dict(a=(40, 40), b=(670, 40), c=(860, 420), d=(20, 560), e=(20, 960), f=(960, 860), g=(1100, 0), h=(0, 1160))
def P(s, o): v = [int(q) for q in s.replace(';', ' ').replace(',', ' ').split()]; return [(v[i] / 2 + O[o][0], v[i + 1] / 2 + O[o][1]) for i in range(0, len(v), 2)]
def box(o, x0, y0, x1, y1): return P(f'{x0},{y0} {x1},{y0} {x1},{y1} {x0},{y1}', o)
def egg(o, x0, y0, x1, y1): return P(' '.join(f'{int((x0 + x1) / 2 + np.cos(t) * (x1 - x0) * .56)},{int((y0 + y1) / 2 + np.sin(t) * (y1 - y0) * .56)}' for t in np.linspace(0, 2 * np.pi, 13)[:-1]), o)
def stroke(o, s, wide):
    p = np.array(P(s, o)); q = []; r = []
    for i, (x, y) in enumerate(p): d = p[min(i + 1, len(p) - 1)] - p[max(i - 1, 0)]; d = d / (np.hypot(*d) + 1e-9) * wide / 4; q.append((x - d[1], y + d[0])); r.append((x + d[1], y - d[0]))
    return q + r[::-1]
# name: (made of, outline, foot, card)
R = {
 'palm-tall': ('green', P('322,170 340,130 385,80 460,96 500,62 580,70 632,155 615,215 600,262 545,335 505,330 500,400 502,452 470,458 432,446 442,385 462,310 430,338 345,308 340,240 322,205', 'a'), (1, 1), {}),
 'palm-lean': ('green', P('768,185 800,140 832,88 880,84 930,62 1042,95 1078,150 1088,240 1045,292 980,355 950,345 945,400 938,455 884,458 890,400 908,340 878,345 848,322 822,290 780,290 784,240', 'a'), (1, 1), {}),
 'palm-wide': ('green', P('86,490 105,438 140,412 200,392 218,366 268,374 300,415 372,436 378,462 355,490 402,545 400,580 380,610 362,640 346,668 310,660 284,650 276,716 280,752 236,745 222,712 226,650 176,664 140,632 98,580 96,520', 'a'), (1, 1), {}),
 'palm-young': ('green', P('990,620 1018,572 1080,550 1140,550 1198,578 1212,645 1200,682 1156,730 1112,744 1108,757 1070,754 1068,712 1040,724 1010,690 1016,650', 'a'), (1, 1), {}),
 'palm-small': ('green', P('958,845 1000,790 1050,780 1108,792 1122,852 1090,885 1050,892 1050,925 1024,932 1020,880 985,895', 'a'), (1, 1), {}),
 'bush-big': ('green', P('530,360 560,310 624,270 646,254 740,254 760,300 800,306 842,306 872,350 868,400 860,468 800,472 740,460 690,462 620,472 530,470 526,420', 'a'), (3, 1), {}),
 'bush-reedy': ('green', P('912,460 956,364 1040,352 1060,410 1120,444 1142,500 1100,580 1040,588 1000,560 940,565 908,530', 'a'), (2, 1), {}),
 'bush-left': ('green', P('105,740 130,710 180,695 215,720 222,765 290,762 320,800 305,850 260,850 180,860 130,885 80,870 82,840 110,800', 'a'), (2, 1), {}),
 'bush-small': ('green', P('838,1080 870,1030 940,1005 985,1030 1015,1100 990,1150 930,1165 850,1150', 'a'), (1, 1), {}),
 'reeds-tall': ('reed', P('1040,320 1080,316 1112,350 1150,370 1140,420 1110,452 1060,430 1044,380', 'a'), (1, 1), dict(low=True)),
 'reeds-water': ('reed', P('660,490 684,430 700,440 725,430 745,470 790,470 776,560 750,590 700,586 672,545', 'a'), (1, 1), dict(low=True)),
 'reeds-cattail': ('reed', P('410,860 436,806 460,806 468,828 490,826 495,850 520,848 542,890 526,985 470,985 420,930', 'a'), (1, 1), dict(low=True)),
 'stone-blue-1': ('blue', egg('a', 368, 468, 484, 542), (1, 1), {}), 'stone-blue-2': ('blue', egg('a', 387, 542, 484, 636), (1, 1), {}), 'stone-blue-3': ('blue', egg('a', 272, 833, 376, 922), (1, 1), {}),
 'stone-blue-4': ('blue', egg('a', 322, 918, 434, 1008), (1, 1), {}), 'stone-blue-5': ('blue', egg('a', 362, 990, 490, 1077), (1, 1), {}), 'stone-blue-6': ('blue', egg('a', 918, 733, 1002, 803), (1, 1), {}),
 'log': ('wood', P('588,1100 610,1092 712,1040 740,1060 738,1088 640,1152 606,1150', 'a'), (2, 1), dict(low=True)),
 'skull': ('bone', P('935,640 960,590 1010,555 1100,538 1160,555 1195,610 1228,650 1234,730 1205,772 1192,834 1140,848 1078,836 1068,796 1010,788 960,768 938,720', 'e'), (3, 1), {}),
 'bone-long': ('bone', P('490,622 548,610 550,560 610,551 637,575 637,640 700,698 790,786 850,838 935,832 948,900 890,926 888,962 830,962 803,926 806,882 760,834 690,764 600,694 560,714 502,706', 'e'), (4, 1), dict(low=True)),
 'rib-1': ('bone', stroke('e', '700,622 690,595 712,567 770,565 836,602 896,682', 40), (2, 1), {}), 'rib-2': ('bone', stroke('e', '697,540 692,498 738,471 820,492 892,546 954,606', 44), (3, 1), {}),
 'rib-3': ('bone', stroke('e', '742,462 736,412 788,393 862,410 932,452 984,504 1012,570', 46), (3, 1), {}), 'rib-4': ('bone', stroke('e', '814,384 820,345 870,331 952,350 1012,398 1052,460 1066,540', 46), (3, 1), {}),
 'rib-5': ('bone', stroke('e', '886,322 908,297 970,300 1042,334 1088,390 1112,450 1110,530', 44), (3, 1), {}), 'rib-stub': ('bone', stroke('e', '1104,330 1140,322 1176,362 1174,430 1146,498', 54), (1, 1), {}),
 'bone-bent': ('bone', stroke('e', '1230,382 1280,394 1304,440 1296,520 1272,582 1200,612', 58), (2, 1), {}), 'bone-hook': ('bone', stroke('e', '1392,580 1406,640 1402,720 1372,790 1312,834', 58), (2, 1), {}),
 **{f'bone-bit-{i + 1}': ('bone', egg('e', *b), (1, 1), dict(walk=True, low=True)) for i, b in enumerate(((765, 670, 858, 735), (842, 745, 895, 780), (548, 750, 645, 812), (1212, 815, 1290, 895), (1015, 895, 1110, 960), (1255, 645, 1308, 700), (1272, 720, 1335, 775), (662, 920, 735, 965)))},
 'wagon': ('camp', P('128,372 160,335 240,324 310,330 356,370 371,410 371,540 392,560 392,602 372,640 387,680 390,760 370,792 342,782 330,776 256,776 252,850 230,850 230,776 152,772 140,792 114,786 98,740 114,640 94,600 98,560 120,530 121,405', 'c'), (3, 2), {}),
 'crate': ('camp', P('411,738 475,680 539,718 531,777 470,810 414,772', 'c'), (1, 1), {}), 'crate-low': ('camp', P('1121,655 1175,621 1252,650 1247,702 1205,730 1123,697', 'c'), (2, 1), {}),
 'barrel-1': ('camp', P('1112,480 1150,455 1202,465 1204,550 1150,572 1111,545', 'c'), (1, 1), {}), 'barrel-2': ('camp', P('1170,545 1210,526 1259,535 1267,610 1215,640 1169,615', 'c'), (1, 1), {}),
 'jar-teal': ('camp', P('538,690 555,650 588,630 615,650 637,690 631,737 570,744 538,722', 'c'), (1, 1), {}), 'jar-brown': ('camp', P('632,740 640,700 655,680 688,680 706,735 700,768 660,778 634,765', 'c'), (1, 1), {}),
 'sack-teal': ('camp', P('534,770 560,742 610,738 638,765 630,800 580,811 540,798', 'c'), (1, 1), dict(low=True)), 'sack-plum': ('camp', P('1057,612 1080,585 1082,545 1132,545 1140,580 1157,600 1152,642 1120,665 1068,650', 'c'), (1, 1), {}),
 'pouch-plum': ('camp', P('917,715 930,678 948,678 965,715 960,745 925,745', 'c'), (1, 1), dict(low=True)), 'pot-pale': ('camp', P('862,690 870,660 920,660 926,690 915,722 870,722', 'c'), (1, 1), dict(low=True)), 'basket': ('camp', P('950,668 975,640 1020,642 1031,680 1020,715 965,718', 'c'), (1, 1), {}),
 'lantern': ('camp', P('667,500 680,478 698,478 712,505 712,555 666,560', 'c'), (1, 1), dict(low=True)),
 'column-1': ('ruin', P('283,79 386,79 388,165 373,182 373,250 388,262 388,341 282,341 282,255 296,245 296,178 283,166', 'b'), (2, 1), {}), 'column-2': ('ruin', P('890,79 993,79 993,165 977,180 977,255 993,265 993,336 887,332 887,255 904,245 904,178 890,162', 'b'), (2, 1), {}),
 'column-broken': ('ruin', P('649,130 705,78 716,60 737,78 727,110 720,222 740,245 740,302 631,297 631,235 649,218', 'b'), (2, 1), {}), 'column-stump': ('ruin', P('804,345 850,316 876,330 879,425 855,442 815,437 803,420', 'b'), (1, 1), {}),
 'column-fallen-1': ('ruin', P('129,565 240,478 277,488 277,520 185,612 133,600', 'b'), (3, 1), dict(low=True)), 'column-fallen-2': ('ruin', P('794,715 940,623 972,640 977,680 880,767 820,762 798,735', 'b'), (3, 1), dict(low=True)),
 **{f'rubble-{i + 1}': ('ruin', egg('b', *b), (1, 1), dict(walk=True, low=True)) for i, b in enumerate(((435, 340, 490, 376), (524, 430, 598, 476), (646, 658, 735, 710), (1108, 490, 1176, 547), (752, 640, 815, 672), (400, 294, 442, 330), (692, 604, 732, 640)))},
 'well': ('well', P('160,46 190,42 415,42 446,46 446,110 430,114 430,196 450,215 442,342 380,407 300,417 220,397 163,337 154,220 176,200 176,110 160,106', 'e'), (3, 2), dict(clear=1)),
 'cactus-1': ('cactus', P('532,240 565,212 600,235 602,370 612,368 612,320 632,306 654,325 650,385 604,415 600,465 568,480 536,465 534,372 495,365 478,310 500,278 520,300 522,340 534,342', 'g'), (1, 1), {}),
 'cactus-2': ('cactus', P('566,870 600,846 638,868 638,1036 648,1034 646,960 665,944 690,962 688,1048 640,1072 638,1122 605,1132 576,1116 568,1012 530,988 514,935 535,908 555,932 558,978 566,982', 'f'), (1, 1), {}),
 'cactus-3': ('cactus', P('136,40 168,16 200,38 202,155 212,152 208,100 230,88 248,104 246,170 202,190 196,235 160,242 138,232 136,160 100,142 90,90 110,64 128,82 130,122 136,122', 'd'), (1, 1), {}),
 'cactus-flower-1': ('cactus', P('414,1120 435,1088 450,1056 505,1052 520,1085 545,1110 545,1180 500,1214 455,1214 418,1180', 'f'), (1, 1), {}), 'cactus-flower-2': ('cactus', P('290,1310 320,1270 325,1242 380,1240 388,1270 405,1300 402,1350 370,1378 320,1376 294,1350', 'f'), (1, 1), {}),
 'agave': ('cactus', P('543,1210 548,1185 580,1168 605,1178 622,1210 612,1240 570,1246', 'f'), (1, 1), dict(low=True)),
 'boulder-1': ('rock', P('888,348 900,300 935,268 985,268 1024,300 1036,345 1024,382 980,396 930,390', 'f'), (2, 1), {}),
 'boulder-2': ('rock', P('1080,460 1092,420 1115,404 1150,408 1186,450 1190,490 1168,512 1110,508 1084,490', 'f'), (1, 1), {}), 'boulder-3': ('rock', P('172,1230 215,1165 245,1110 295,1076 345,1082 382,1130 414,1235 405,1262 300,1288 250,1286 180,1250', 'f'), (3, 1), {}),
 'boulder-4': ('rock', P('810,1050 818,1010 860,945 920,904 985,900 1040,935 1068,985 1080,1030 1065,1070 1020,1112 950,1126 890,1105', 'f'), (4, 1), {}), 'boulder-5': ('rock', P('670,1275 692,1210 720,1155 790,1144 850,1148 880,1195 910,1250 920,1300 890,1330 800,1346 720,1330 680,1305', 'f'), (3, 1), {}),
 'boulder-6': ('rock', P('412,1430 425,1405 440,1345 480,1306 520,1294 570,1335 582,1385 570,1415 495,1450 430,1455', 'f'), (2, 1), {}), 'boulder-7': ('rock', P('5,640 20,580 45,510 90,484 172,485 190,535 218,585 214,615 100,650 40,658', 'h'), (3, 1), {}),
 'boulder-8': ('rock', P('222,690 230,648 270,640 285,605 325,595 365,625 388,680 384,708 340,730 280,725 230,705', 'h'), (2, 1), {}), 'boulder-9': ('rock', P('82,215 100,165 125,146 185,144 215,175 250,205 246,235 200,240 150,252 100,240', 'a'), (2, 1), {}),
 'boulder-10': ('rock', P('392,650 405,622 450,617 485,630 496,675 460,695 420,688 398,672', 'h'), (1, 1), {}),
 'cliff-north': ('rock', P('32,-6 34,70 60,110 110,140 185,152 200,138 212,176 285,204 330,184 345,130 372,176 440,210 540,206 562,190 572,232 600,262 625,282 650,312 700,316 745,290 735,240 760,205 800,186 840,130 838,60 818,36 740,20 640,34 600,-6', 'g'), (9, 2), dict(edge='top')),
 'cliff-east': ('rock', P('742,300 800,300 850,322 900,345 940,345 1006,318 1006,770 965,772 960,820 900,832 848,800 846,720 880,700 830,704 765,684 760,662 690,630 676,602 716,545 698,500 720,440 760,405 704,390 700,345 742,300', 'g'), (4, 3), dict(edge='right')),
 'cliff-foot': ('rock', P('622,712 650,650 690,628 740,650 760,710 740,745 690,756 640,742', 'g'), (2, 1), {}),
}
# parts that are always the thing's own, whatever the colours say (tight outlines)
SURE = {'palm-tall': P('440,455 446,385 466,300 502,296 500,380 494,452', 'a'), 'palm-lean': P('888,452 892,395 916,310 946,302 942,380 934,452', 'a'), 'palm-wide': P('230,745 226,660 240,620 274,622 274,700 278,752', 'a'), 'palm-young': P('1074,752 1078,705 1110,705 1110,752', 'a'), 'palm-small': P('1028,930 1022,880 1048,880 1050,925', 'a'),
 'cactus-1': P('480,310 498,280 518,300 518,338 536,346 536,372 498,364', 'g'), 'cactus-2': P('518,935 535,915 552,935 554,975 572,985 572,1008 535,990', 'f'), 'cactus-3': P('92,92 110,70 126,84 128,122 140,126 140,156 104,140', 'd')}
PEB = [('e', (1250, 38, 1300, 78)), ('e', (1212, 84, 1255, 110)), ('e', (1046, 94, 1086, 118)), ('f', (610, 14, 645, 40)), ('f', (676, 96, 712, 140)), ('f', (690, 350, 724, 388)), ('f', (620, 1380, 666, 1420)), ('f', (124, 66, 162, 98)), ('g', (580, 812, 665, 868)), ('g', (656, 780, 702, 834)), ('g', (746, 772, 785, 805)), ('g', (604, 736, 672, 804)), ('f', (1010, 370, 1080, 432)), ('f', (888, 382, 968, 447)), ('f', (996, 455, 1064, 508)), ('b', (55, 640, 130, 700)), ('b', (375, 740, 420, 768))]
TUFT = [('g', (308, 192, 448, 306)), ('g', (230, 400, 335, 518)), ('g', (718, 818, 864, 920)), ('b', (500, 318, 612, 402)), ('b', (384, 394, 502, 492)), ('b', (304, 610, 458, 716)), ('h', (98, 204, 278, 334)), ('h', (202, 452, 392, 562)), ('f', (1018, 684, 1192, 810)), ('f', (4, 1290, 150, 1420))]
LINE = {k: tuple(rgb(v)) for k, v in dict(bone='4a3028', rock='3c2428', ruin='48282a', blue='22283c').items()}
N = dict(green=11, reed=9, blue=8, wood=9, bone=9, ruin=10, well=12, cactus=10, rock=9)
class Pic:
    def __init__(s, path): s.a = ungrid(np.asarray(Image.open(path).convert('RGB')))
    def piece(s, poly, tight=False):
        """The colours round a thing, and where it is."""
        p = np.array(poly); x0, y0 = np.maximum(0, np.floor(p.min(0)).astype(int) - 8); x1, y1 = np.minimum(1600, np.ceil(p.max(0)).astype(int) + 8)
        if not tight: return cut(s.a, (x0, y0, x1, y1), poly)
        q = np.zeros((y1 - y0, x1 - x0), np.uint8); cv2.fillPoly(q, [np.round(p - [x0, y0]).astype(np.int32)], 1); return s.a[y0:y1, x0:x1], q > 0
def at(poly, x, y, per=2.1): """Where a spot of the picture falls on a piece's dots, before it's trimmed."""; q = np.maximum(0, np.floor(np.array(poly).min(0)).astype(int) - 8); return (x - q[0]) / per, (y - q[1]) / per
def tent(pic):
    """The striped tent alone. What the jars and crates hid is carried on from the cloth above it, along the way the stripes run."""
    T = P('764,40 784,40 785,60 912,120 786,156 786,166 880,225 1000,262 1072,270 1062,330 1080,430 1112,522 1062,600 1030,642 988,668 640,672 560,668 520,632 470,592 435,570 413,530 445,470 470,380 472,270 560,245 680,200 755,165 762,150', 'c'); a = pic.a.copy(); src = pic.a
    for (h, sx, up) in ((P('450,572 520,578 545,600 545,668 510,640', 'c'), .26, 30), (P('536,628 640,618 640,676 536,676', 'c'), .12, 34), (P('936,636 1000,618 1034,644 990,672 936,672', 'c'), -.12, 34), (P('1040,520 1112,520 1062,604 1030,642', 'c'), -.30, 34), (P('855,645 930,645 930,676 855,676', 'c'), 0, 26)):
        q = np.zeros(a.shape[:2], np.uint8); cv2.fillPoly(q, [np.round(np.array(h)).astype(np.int32)], 1); ys, xs = np.where(q); top = ys.min(); k = np.ceil((ys - top + 1) / up) * up; a[ys, xs] = src[np.clip(ys - k, 0, 1599).astype(int), np.clip(xs + sx * k, 0, 1599).astype(int)]
    keep, pic.a = pic.a, a; c, m = pic.piece(T, True); pic.a = keep; o = repixel(c, m, 2.4, 16, flatten=(4, 9)); b = H.C(o.shape[1] + 30, o.shape[0] + 4); b.over(o, 15, 0); q = lambda x, y: (at(T, *P(f'{x},{y}', 'c')[0], 2.4)[0] + 15, at(T, *P(f'{x},{y}', 'c')[0], 2.4)[1])
    for u, v in ((q(1066, 285), q(1128, 440)), (q(472, 285), q(388, 480))):
        n = 30; pts = [(u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t + np.sin(np.pi * t) * 1.5) for t in np.linspace(0, 1, n)]
        for i, (x, y) in enumerate(pts): x, y = int(x), int(y); b.box(x, y, x + 2, y + 2, '4c3024' if i % 3 == 0 else 'dcb884' if i % 3 == 1 else 'a87c50')
        x, y = map(int, v); b.box(x - 1, y - 2, x + 3, y + 5, '3c1c18'); b.box(x, y - 1, x + 2, y + 4, 'a46e40'); b.box(x, y - 1, x + 1, y + 2, 'd8a868')
    return b.o
def statue(pic):
    """The old head, up to its chest in sand. Its broken lap lies in front; the drift is set by hand."""
    B = P('308,195 320,165 400,156 480,165 502,195 500,262 518,290 520,370 560,390 580,430 582,500 592,560 560,592 490,602 440,590 400,560 330,575 290,600 235,606 212,560 225,460 250,400 290,370 293,300 312,285', 'd'); L = P('300,572 420,556 520,596 440,660 300,740 270,752 140,752 180,690 250,640 312,620', 'd'); per = 2.1; W, HH = 184, 156; x0, y0 = 60, 630; c = H.C(W, HH)
    pal = tones(np.concatenate([pic.piece(B, True)[0][pic.piece(B, True)[1]], pic.piece(L, True)[0][pic.piece(L, True)[1]]]), 11); Q = lambda p: (np.maximum(0, np.floor(np.array(p).min(0)).astype(int) - 8) - [x0, y0]) / per
    m = pic.piece(B); o = repixel(*m, per, 11, pal, flatten=(4, 10), dark=tuple(rgb('5c3420'))); c.over(o, *np.round(Q(B)).astype(int)); S = H.SAND; X = np.arange(W)
    r = np.random.default_rng(4); w1 = nd.gaussian_filter1d(r.normal(size=W), 7) * 5; Y = np.mgrid[:HH, :W][0]; t = (X - 2) / (W - 6.)
    crest = 93 + 9 * np.abs(t - .47) ** 1.2 * 2 + w1 - 7 * np.exp(-((X - 34) / 15.) ** 2) - 6 * np.exp(-((X - 132) / 16.) ** 2); foot = 106 + 15 * np.clip(np.sin(np.pi * t), 0, 1) ** .6 + nd.gaussian_filter1d(r.normal(size=W), 6) * 4
    m = (t > 0) & (t < 1) & (Y >= crest) & (Y < foot); old = c.o[..., 3] > 0; c.o[(Y >= foot) & old] = 0; c.put(m, S[4]); stone = np.roll(old, 1, 0) | np.roll(old, 2, 0) | np.roll(old, 3, 0); c.put(m & (Y < crest + 1) & (w1 < 1.2), S[5])
    c.put(m & old & (Y < crest + 3 + w1 * .4) & (Y >= crest + 1), S[2]); c.put(m & old & (Y >= crest + 3 + w1 * .4) & (Y < crest + 6 + w1 * .6), S[3])
    for x1, x2, y0, d in ((8, 62, 106, 5), (100, 172, 104, 5), (50, 128, 115, 4)):
        q = (X > x1) & (X < x2); u = np.clip((X - x1) / (x2 - x1), 0, 1); yy = y0 - d * np.sin(np.pi * u) + 1.6 * np.sin(X * .16); c.put(m & q & (Y >= yy) & (Y < yy + 1), S[5]); c.put(m & q & (Y >= yy + 1) & (Y < yy + 1 + 2.6 * np.sin(np.pi * u)), S[3])
    return c.o
def build(path):
    pic = Pic(path); C = {}; S = Sheet()
    for n, (k, poly, foot, card) in R.items():
        thin = n.startswith('rib-') and n[-1] in '12345'; C[n] = pic.piece(poly, thin); a, m = C[n]; q0 = np.maximum(0, np.floor(np.array(poly).min(0)).astype(int) - 8)
        if thin: f = a.astype(int); L = f.mean(2); bone = ((f[..., 0] - f[..., 2] < 100) & (L > 120)) | (L < 118); m = m & nd.binary_closing(nd.binary_opening(bone, iterations=1), iterations=3); l, z = nd.label(m); m = l == 1 + int(np.argmax(nd.sum(m, l, range(1, z + 1)))); C[n] = (a, nd.binary_fill_holes(m))
        if n in SURE: q = np.zeros(m.shape, np.uint8); cv2.fillPoly(q, [np.round(np.array(SURE[n]) - q0).astype(np.int32)], 1); C[n] = (a, m | (q > 0))
        if n == 'well': q = np.zeros(m.shape, np.uint8); cv2.fillPoly(q, [np.round(np.array(P('207,111 397,111 397,172 372,152 330,138 270,138 236,148 207,176', 'e')) - q0).astype(np.int32)], 1); C[n] = (a, m & (q == 0))
    pal = {k: tones(np.concatenate([C[n][0][nd.binary_erosion(C[n][1], iterations=2)] for n in R if R[n][0] == k]), N[k]) for k in N}; pal['well'] = np.concatenate([pal['well'], [rgb('28609c'), rgb('3c86c4'), rgb('1f4c80')]]).astype(np.uint8)
    pal['green'] = np.array([rgb(q) for q in '1c2c24 26402a 34582c 48742e 609034 7cac3c 9cc44c c0dc6c'.split()], np.uint8); SKIP = ('rib-1', 'rib-2', 'rib-3', 'rib-4', 'rib-5', 'barrel-1', 'barrel-2', 'jar-teal', 'jar-brown', 'pot-pale', 'basket', 'agave', 'crate', 'crate-low')
    for n, (k, poly, foot, card) in R.items():
        if k == 'reed' or n in SKIP or n.startswith('rubble'): continue
        a, m = C[n]
        if k == 'green' and n[0] == 'p': f = a.astype(int); m = nd.binary_opening(m & ~((f[..., 0] > f[..., 1] + 14) & (f.mean(2) > 118)) & ~(f[..., 2] > f[..., 1] + 4), iterations=1); m = nd.binary_closing(m, iterations=2)
        o = repixel(a, m, 2.1, 14, pal.get(k), flatten=(5, 12) if k in pal else (3, 7), dark=LINE.get(k))
        if n == 'well': o = bucket(o, poly)
        if n.startswith('palm'):
            big = Image.new('1', (o.shape[1] * 4, o.shape[0] * 4)); ImageDraw.Draw(big).polygon([(u * 4, v * 4) for u, v in [at(poly, *q) for q in SURE[n]]], fill=1); t = np.array(big)[2::4, 2::4]; sm = nd.gaussian_filter(a.astype(float), (1.5, 1.5, 0)); gy, gx = [np.clip(((np.arange(z_) + .5) * 2.1).astype(int), 0, lim - 1) for z_, lim in ((o.shape[0], a.shape[0]), (o.shape[1], a.shape[1]))]; g_ = sm[gy][:, gx]; leaf = (o[..., 3] > 0) & (g_[..., 1] > g_[..., 0] - 2); t &= ~nd.binary_opening(leaf, iterations=1); t = nd.binary_closing(t, iterations=2); l, z = nd.label(t); t = l == 1 + int(np.argmax(nd.sum(t, l, range(1, z + 1)))); y0 = np.where(t.any(1))[0]; y0 = int(y0.min() + (y0.max() - y0.min()) * .45); w = np.arange(o.shape[0])[:, None] > y0; o[w & ~nd.binary_dilation(leaf & (np.arange(o.shape[0])[:, None] < y0 + 6), iterations=2) & ~t] = 0; o[(np.arange(o.shape[0])[:, None] > np.where(t.any(1))[0].max() - 8) & ~t] = 0; o = H.trunk(o, t)
        if card.get('edge') == 'top': o = o[int(np.where(o[..., 3].any(1))[0].min()) + 2:]
        if card.get('edge') == 'right': o = o[:, :int(np.where(o[..., 3].any(0))[0].max()) - 1]
        q0 = np.maximum(0, np.floor(np.array(poly).min(0)).astype(int) - 8); ys, xs = np.where(o[..., 3] > 0); S.add(n, o, foot=foot, home=[int(round(q0[0] / 2.1)) + int(xs.min()), int(round(q0[1] / 2.1)) + int(ys.min())], **card)
    S.add('tent', tent(pic), foot=(7, 2), door='middle'); S.add('statue', statue(pic), foot=(6, 2)); S.add('rug', H.rug(), foot=(2, 1), walk=True, low=True)
    lil = [(H.lily(16, 10, 0.), 40, 44), (H.lily(24, 13, .6), 118, 36), (H.lily(9, 6, -.8), 54, 57)]
    for i, o in enumerate(H.pond(pic, P, lil)): S.add(f'pond-{i}', o, home=[95, 133], foot=(7, 6), low=True, flat=True)
    for i in range(3): S.add(f'reeds-{i + 1}', H.reeds(21 + i, 9 + i, 36 - 4 * i, [2, 0, 1][i]), low=True)
    rg = H.ring(); Z = lambda q: [(x / 4.2, y / 4.2) for x, y in q]
    for i, (q, r0, r1) in enumerate((([(706, 628), (690, 590), (722, 562), (780, 568), (840, 606), (898, 684)], 4.2, 2.), ([(700, 545), (692, 498), (738, 471), (820, 490), (892, 545), (956, 608)], 4.6, 2.2), ([(744, 468), (736, 412), (788, 393), (862, 408), (932, 452), (984, 504), (1014, 574)], 5., 2.4), ([(816, 390), (820, 345), (870, 331), (952, 350), (1012, 398), (1052, 460), (1068, 544)], 5., 2.4), ([(884, 326), (908, 297), (970, 300), (1042, 334), (1088, 390), (1112, 450), (1112, 536)], 4.6, 2.4))): S.add(f'rib-{i + 1}', H.rib(Z(q), r0, r1), foot=(2 if i < 1 else 3, 1), home=[int(round((min(x for x, y in q) / 2 + 20) / 2.1 - r0)), int(round((min(y for x, y in q) / 2 + 960) / 2.1 - r0))])
    S.add('crate', H.crate()); S.add('crate-low', H.crate(18, 9, 8, False), foot=(2, 1), low=True); S.add('barrel-1', H.jar(24, 28, [.78, .9, .98, 1, .98, .9, .8], [(.12, .2, 'cream'), (.3, .46, 'blue'), (.46, .52, 'cream'), (.66, .82, 'blue')], 'brown', 'd8a860')); S.add('barrel-2', H.jar(26, 26, [.76, .9, 1, 1, .96, .84], [(.16, .24, 'blue'), (.36, .44, 'cream'), (.44, .62, 'blue'), (.62, .68, 'cream'), (.82, .9, 'blue')], 'brown', 'd8a860'))
    S.add('jar-teal', H.jar(24, 26, [.52, .44, .6, .9, 1, .98, .82, .56], [(.3, .36, 'cream'), (.4, .7, 'teal'), (.7, .76, 'cream')], 'clay')); S.add('jar-brown', H.jar(18, 24, [.62, .5, .74, .96, 1, .9, .62], [(.42, .5, 'cream'), (.56, .62, 'red')], 'brown')); S.add('pot-pale', H.jar(16, 14, [.7, .6, .92, 1, .96, .7], [(.44, .54, 'red')], 'pale'), low=True); S.add('basket', H.jar(20, 16, [.9, .96, 1, .96, .84], [(.3, .4, 'clay'), (.6, .7, 'clay')], 'brown', 'c85040')); S.add('agave', H.agave(), low=True)
    for i, (w, h) in enumerate(((14, 9), (19, 10), (22, 12), (16, 10), (11, 7), (9, 6), (25, 11))): S.add(f'rubble-{i + 1}', H.chip(300 + i, w, h), low=True, walk=True)
    for i in range(4): S.add(f'fire-{i}', H.firering(rg, i), foot=(3, 2), light=3)
    for i in range(6): S.add(f'whirl-{i}', H.whirl(i), ax=52, foot=(2, 1), walk=True)
    for k in ('run', 'end-left', 'end-right', 'corner-left', 'corner-right', 'down', 'worn'):
        for j in range(3 if k == 'run' else 1): S.add(f'wall-{k}' + (f'-{j + 1}' if k == 'run' else ''), H.wall(k, j), ax=12, foot=(1, 1))
    for i, (w, h, t) in enumerate(((34, 24, 0), (26, 18, 0), (40, 20, 0), (22, 26, 0), (30, 15, 1), (18, 12, 0), (36, 27, 0), (24, 14, 1))): S.add(f'tuft-{i + 1}', H.tuft(60 + i, w, h, t), low=True, walk=True)
    small = []
    for o_, b in PEB: a, m = pic.piece(egg(o_, *b)); o = repixel(a, m, 2.1, 7, pal['rock'], dark=LINE['rock']); ys, xs = np.where(o[..., 3] > 0); small.append(o[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
    for i, n in enumerate((2, 3, 4, 3, 5, 4, 1, 2)): S.add(f'pebbles-{i + 1}', H.heap(small, 80 + i, n), low=True, walk=True)
    return pic, pal, S
def bucket(o, poly):
    """The well's rope, bucket and glints, by hand."""
    c = H.C(o.shape[1], o.shape[0]); c.o[:] = o; x, y = [int(round(v)) for v in at(poly, *P('304,111', 'e')[0])]; wx, wy = [int(round(v)) for v in at(poly, *P('300,265', 'e')[0])]
    Y, X = np.mgrid[:c.h, :c.w]; w = ((X - wx) / 20.5) ** 2 + ((Y - wy) / 8.5) ** 2 <= 1; blue = (c.o[..., 2].astype(int) > c.o[..., 0].astype(int) + 14) & (c.o[..., 3] > 0) & (Y > wy - 12); c.put(blue, '28609c'); c.put(blue & (Y > wy + 1), '3072b0'); c.put(blue & ~np.roll(blue, 1, 0), '1f3c64')
    for dx, dy, l in ((-13, -1, 4), (-6, 4, 5), (6, 1, 4), (12, 4, 3), (-15, 3, 2)): c.put(blue & (Y == wy + dy) & (X >= wx + dx) & (X < wx + dx + l), 'a8d4ee')
    for i in range(12): c.box(x - 1, y + i, x + 1, y + i + 1, 'dcb884' if i % 3 else '7c5434')
    for q in ((x - 1, y + 9, x - 9, y + 20), (x, y + 9, x + 8, y + 20)): c.line([q[:2], q[2:]], '4c3024')
    b = [(x - 9, y + 19), (x + 9, y + 19), (x + 7, y + 34), (x - 7, y + 34)]; c.put(c.poly(b), '3c1c18'); c.put(c.poly([(x - 8, y + 20), (x + 8, y + 20), (x + 6, y + 33), (x - 6, y + 33)]), '9c5c34')
    for dx, col in ((-6, 'cc8c50'), (-5, 'cc8c50'), (-2, '6c3824'), (2, '6c3824'), (6, '6c3824'), (5, '7c4428')): c.line([(x + dx, y + 22), (x + int(dx * .8), y + 32)], col)
    c.box(x - 8, y + 24, x + 8, y + 26, '7c7078'); c.box(x - 8, y + 24, x - 2, y + 25, 'c0b8bc'); e = ((X - x + .5) / 9) ** 2 + ((Y - y - 19.5) / 3) ** 2 <= 1; c.put(e, '3c1c18'); e = ((X - x + .5) / 7.5) ** 2 + ((Y - y - 19.5) / 1.8) ** 2 <= 1; c.put(e, '5c3020'); return c.o
def look(S, path, bgs=((240, 200, 128),), up=3, wide=560):
    F = ImageFont.load_default(); it = sorted(S.P.items(), key=lambda t: -t[1][0].shape[0]) if hasattr(S, 'P') else list(S.items()); rows = []; x = y = 6; h = 0; at = []
    for n, (o, c) in it:
        w = max(o.shape[1], 26)
        if x + w > wide: x = 6; y += h + 10; h = 0
        at.append((n, o, x, y)); x += w + 6; h = max(h, o.shape[0])
    H = y + h + 12; out = []
    for bg in bgs:
        c = np.zeros((H, wide, 3), np.uint8) + np.array(bg, np.uint8)
        for n, o, x, y in at: k = o[..., 3] > 0; q = c[y:y + o.shape[0], x:x + o.shape[1]]; k = k[:, :q.shape[1]]; q[k] = o[:, :q.shape[1]][k][:, :3]
        im = Image.fromarray(np.repeat(np.repeat(c, up, 0), up, 1)); d = ImageDraw.Draw(im)
        for n, o, x, y in at: d.text((x * up, (y + o.shape[0]) * up + 1), n, fill=(60, 20, 20), font=F)
        out.append(im)
    W = Image.new('RGB', (wide * up, sum(i.height for i in out))); y = 0
    for i in out: W.paste(i, (0, y)); y += i.height
    W.save(path); print(path, W.size)
if __name__ == '__main__':
    pic, pal, S = build(sys.argv[1]); S.save(sys.argv[2])
    if len(sys.argv) > 3: look(S, sys.argv[3])

# Map people, drawn dot by dot. Cell 26x34, feet on row 30 (last boot row), centre x=12.5. Dirs: down, up, side (faces right).
from PIL import Image
W,H=34,38; OX,OY=4,4 # drawing coords are 26x34, moved by OX,OY into the cell; feet end at cell row 34, centre 17
def hx(s): return tuple(int(s[i:i+2],16) for i in (0,2,4))+(255,)
BASE=dict(k='3b2436',d='a8534a',a='ffdcb8',b='f2b58e',c='d98a6e',p='f59c8a',m='c25e5a',e='35202e',w='fff6ea',
 N='d9594c',M='a83a42',A='fff3da',B='e6cfae',C='b89a80',V='b98658',W='93603f',P='7a5060',Q='573a4c',R='5c3a38',S='452a30',T='c98a4e',U='94603c',G='ffd05c',g='d08f38',X='fff6e2',Y='dcc8b8')
BLOND={'1':'94552f','2':'d08f38','3':'efbe52','4':'fbdc7c','5':'fff4c0'}
BROWN={'1':'5a3034','2':'94593f','3':'bd8357','4':'dba877','5':'f8dcae'}
GREY={'1':'5c5070','2':'9a90a8','3':'c8c2d0','4':'e6e2ea','5':'ffffff'}
BLACK={'1':'231a30','2':'382c4a','3':'4c4064','4':'6c6088','5':'a49ac0'}
RED={'1':'5e2430','2':'9c3c34','3':'cc5c3c','4':'ea8850','5':'ffd090'}
ORC=dict(d='3c5a44',a='a4c47c',b='82a866',c='5c8452',p='c89a78',m='5a4a40')
GOB=dict(d='6a5424',a='d2c868',b='b2a44e',c='8a7a3c',p='e09a60',m='7a4a30')
FROG=dict(d='2c5a4c',a='84cc88',b='5eac74',c='3e8460',p='f0a088',m='2c5a4c')
def put(g,rows,x,y,flip=False,mp=None):
    for j,r in enumerate(rows):
        r=r[::-1] if flip else r
        for i,ch in enumerate(r):
            if mp: ch=mp.get(ch,ch)
            if ch=='_': g.pop((x+i,y+j),None)
            elif ch!='.' : g[(x+i,y+j)]=ch
def img(g,pal,w=W,h=H,shadow=8,flip=False,fy=33.4):
    p={k:hx(v) for k,v in {**BASE,**pal}.items()}; im=Image.new('RGBA',(w,h))
    for x in range(w):
        for y in range(h):
            if shadow and ((x-w/2+.5)/shadow)**2+((y-fy)/2.6)**2<=1: im.putpixel((x,y),(30,44,52,80))
    for (x,y),ch in g.items():
        x+=OX;y+=OY
        if 0<=x<w and 0<=y<h: im.putpixel((x,y),p[ch])
    return im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im
# ---------------- faces (12 wide), rows 8..15 of the head
FACE=["dbaaaaaaaabd","dbaaaaaaaabd","daeeaaaaeead","daweaaaaewad","daweaaaaewad","dppaaaaaappd",".cbaammaabc.","..dcbbbbcd.."]
FACE_L=["dbaaaaaaaabd","daeeaaaaeead","deeeaaaaeeed","dawtaaaatwad","dawtaaaatwad","dppaaaaaappd",".cbaammaabc.","..dcbbbbcd.."] # lashes, coloured eyes
EAR=["d...","dd..","dad.","dabd",".dbb","..dd"]
FACE_S=["..........ba..","........baaad.","......baaeead.","......aaaweaad","......aaaweaad","......baappad.",".......baaaad.","........cbbd.."]
FACE_SL=["..........ba..","........baaeed","......baaaeead","......aaawtaad","......aaawtaad","......baappad.",".......baaaad.","........cbbd.."]
EAR_S=["dd....","dadd..","dbaad.",".dbabd","..dbbd","...dd."]
# ---------------- hair, each (rows,x,y) from the top of the head
HAIR={
'boy':dict(down=[(["......111111......","....1133333211....","...133444333321...","..13445544333321..",".1344554433333221.",".1344443333323221.",".1334333323332221.",".1233332a23332221.","..132332ab2b3221..","..12b2baaaabb221..","..1............1.."],4,1),(["11.","331","1331"],13,0)],
 up=[(["......111111......","....1133333211....","...133444333321...","..13445544333321..",".1344554433333221.",".1344443333332221.",".1334333333332221.",".1333333333323221.","..13333233233221..","..13332333232221..","..12323323222211..","...123222322121...","....1212212211....",".....11.11.11....."],4,1),(["11.","331","1331"],11,0)],
 side=[(["......1111111.....","....113333333211..","...13344443333321.","..134455443333332.",".1344554433333332.",".13444433333233321",".1334333333323a321",".13333332332abab1.","..1333323322aa....","..123322b22b......","...12222..........","....112..........."],4,1),(["11.","331","1331"],11,0)]),
'plait':dict(down=[(["......111111......","....1133333311....","...133444433321...","..13445544333321..","..13455443333321..",".1334443332333221.",".1334333323333221.",".1333332b32333221.",".12332baab2333221.","133332baaaab32321.","1332..........2321","1331..........1321","1331..........1321","1321..........1231","1321..........1321",".131..........131.",".1.............1.."],4,1),([".111.","13431","12341","13421","12331","13431","11231",".NNN.",".1321","..11."],19,14)],
 up=[(["......111111......","....1133333311....","...133444433321...","..13445544333321..","..13455443333321..",".1334443333333221.",".1334333333333221.",".1333333333323221.",".1333323333323221.","133323333233232221","133332333323322221","133323323323232221",".1332232332232221.",".1322323222322211.","..112212221221111.","....111.11.111...."],4,1),([".13321.","1344321","1334321","1234431","1343321","1233431","1344321",".13321.",".NNNNN.","..1321.","...11.."],9,12)],
 side=[(["......1111111.....","....113333333211..","...13344443333321.","..134455443333332.",".1344554433333332.",".13444433333333321",".1334333333323a321",".1333333333baab21.",".133333333baa2....",".133333332bb......",".13333332.........",".13333321.........",".1233321..........",".1233221..........","..12321...........","...111............"],4,1),([".1331.","134321","133431","124321","133431","134321",".1331.",".NNN..",".1321.","..11.."],3,12)]),
'long':dict(down=[(["......111111......","....1133333311....","...133444444321...","..13455444554321..","..1345443344432 1.".replace(' ',''),".1344433bb33443 21".replace(' ',''),".134433baab334321.",".13433baaaab33221.",".1343baaaaaab3221.",".133b........b321.",".133..........321.",".133..........321.",".133..........321.","1332..........2321","1332..........2321","1343..........3421","1332..........2321",".1331........1321.",".1321........1321.","..121........121..","...1..........1..."],4,1)],
 up=[(["......111111......","....1133333311....","...133444433321...","..13445544333321..","..13455443333321..",".1334443333333221.",".1334333333333221.",".1333333333323221.",".1333323333323221.",".1333332332332221.",".1343323323322221.",".1343323323332221.",".1333323333332221.","133332333323322221","133433233323332221","134333233333232221","133333323323322221",".1343323323232221.",".1233233233222211.","..12332332322211..","...123213221121...","....11.11.1.1....."],4,1)],
 side=[(["......1111111.....","....113333333211..","...13344443333321.","..134455443333332.",".1344554433333332.",".13444433333333321",".1334333333323a321",".1333333333baab21.",".133333333baa21...",".13333333.bb......",".1343332.2........",".1343333.3........",".133343333........","1333334332........","1343333321........","1343323321........","133332332.........","13433232..........",".1332321..........",".123121...........","..11.1............"],4,1)]),
'none':dict(down=[(["......dddddd......","....ddaaaaaadd....","...daaaaaaaaabd...","...daaaaaaaaabd...","...daaaaaaaaabd...","...daaaaaaaaabd...","...daaaaaaaaabd..."],4,4)],
 up=[(["......dddddd......","....ddaaaaaadd....","...daaaaaaaabbd...","...daaaaaaaabbd...","...daaaaaaaabbd...","...daaaaaaaabbd...","...daaaaaaaabbd...","...dbaaaaaaabbd...","...dbbaaaabbbbd...","...dbbbbbbbbbbd...","...dbbbbbbbbbbd...","....dbbbbbbbbd....",".....dccccccd....."],4,4)],
 side=[([".......ddddd......",".....ddaaaaadd....","....daaaaaaaaad...","...daaaaaaaaaaad..","..daaaaaaaaaaaaad.","..dbaaaaaaaaaaaad.","..dbaaaaaaaaaa....","..dbbaaaaaaaa.....","..dbbbaaaaaaa.....","...dbbbaaaa.......","....dbbbbb........","......ddddb......."],4,4)]),
}
# ---------------- bodies 14 wide, 14 rows from the neck
def body(kind,d,f):
    st=f in(1,3)
    top={
     'down':["...kNNNNNNk...","..kNNNMMNNNk..",".kAANNNMNMABk.",".kABVNNMMWBBk.",".kABVVVVVWBBk.",".kABVVVVVWBBk.",".kbCWVVVWWCbk.",".kckUUTTUUkck."],
     'up':["...kNNNNNNk...","..kNNMNNMNNk..",".kAANNNNNMABk.",".kABVNNMMWBBk.",".kABVVVVVWBBk.",".kABVVVVVWBBk.",".kbCWVVVWWCbk.",".kckUUUUUUkck."]}
    if kind in('gown','coat','apron'):
        fr={'gown':["....aaaaaa....","..kkVaaaaVkk..",".kVVVVVVVVWVk.",".kVVVVVVVWWVk.",".kVWVVVVVWWVk.","kVVWVVVVVWkVWk","kVWkNNNGNMkWWk","kXbkVXXXYWkbYk",".k.kVXXXYWk.k.","..kVVXXXYWWk..","..kVVXXXYWWk..",".kVVWXXXYVWWk.",".kVVWXXXYVWWk.","..kkkkkkkkkk.."],
            'coat':["....NNNNNN....","..kkVNMMNVkk..",".kVVVVMVVVVWk.",".kVWVVVGVVWWk.",".kVWVVVVVVWWk.",".kVWVVVGVVWWk.",".kbkVVVVVVkbk.",".kckVVVGVWkck.","..kVVVVVVVWk..","..kVVWVVWVWk..","..kVVWVVWVWk..","..kkkkkkkkkk..","...kRSkkRSk...","...kkk..kkk..."],
            'apron':["....NNNNNN....","..kkVXNNXVkk..",".kVVVXXXXVVWk.",".kVWXXXXXXWWk.",".kVWXXXXXYWWk.",".kVWXXXXXYWWk.",".kbkXXXXXYkbk.",".kckUUUUUUkck.","..kPXXXXXYQk..","..kPXXXXXYQk..","...kXXXYYYk...","...kPQkkPQk...","...kRSkkRSk...","...kkk..kkk..."]}[kind]
        bk={'gown':["....VVVVVV....","..kkVVVVVVkk..",".kVVVVVVVVWVk.",".kVVVVVVVWWVk.",".kVWVVVVVWWVk.","kVVWVVVVVWkVWk","kVWkNNNNNMkWWk","kXbkVVVVVWkbYk",".k.kVVWVVWk.k.","..kVVVWVVWWk..","..kVVWVVWVWk..",".kVVWVVVWVWWk.",".kVVWVVVWVWWk.","..kkkkkkkkkk.."],
            'coat':["....NNNNNN....","..kkVVVVVVkk..",".kVVVVVVVVVWk.",".kVWVVVVVVWWk.",".kVWVVVVVVWWk.",".kVWVVVVVVWWk.",".kbkUUUUUUkbk.",".kckVVWVVWkck.","..kVVVWVVVWk..","..kVVVWVVVWk..","..kVVWWVVVWk..","..kkkkkkkkkk..","...kRSkkRSk...","...kkk..kkk..."],
            'apron':["....NNNNNN....","..kkVXVVXVkk..",".kVVVVXXVVVWk.",".kVWVVXXVVWWk.",".kVWVXVVXVWWk.",".kVWVVVVVVWWk.",".kbkUUXXUUkbk.",".kckPPXPPQkck.","..kPPXPXPPQk..","..kPPPPPPPQk..","...kPPPPPQk...","...kPQkkPQk...","...kRSkkRSk...","...kkk..kkk..."]}[kind]
        r=fr if d=='down' else bk
        if st:
            r=list(r)
            if kind=='gown': r[11]=(".kVWWVXXYVVWWk" if d=='down' else ".kVVVWVVWVVWk.")[:14].ljust(14,'.'); r[12]=("kVVWVXXYYVVWk." if f==1 else ".kVVWVXXYYVVWk"); r[12]=r[12] if d=='down' else r[12].replace('X','V').replace('Y','V')
            else:
                L=["...kPQkkRSk...","...kRSk.kkk...","...kkk........"]; r[11:]=([r[11]]+L[1:] if kind=='coat' else L); r[12]="...kRSk.kkk..."; r[13]="...kkk........"
                if f==3: r[12]="...kkk.kRSk..."; r[13]="........kkk..."
        return r
    r=list(top[d]); 
    if st: # arms swing: one hand drops, the other lifts
        a,b=(1,12) if f==1 else (12,1)
        def sw(row,i,ch): row=list(row); row[i]=ch; return ''.join(row)
        r[7]=sw(sw(r[7],a+(1 if a==1 else -1),'k'),a,'.')
        r[6]=sw(r[6],a+(1 if a==1 else -1),'b')
    T=["...kPPPPPQk...","...kPPQQPQk..."]
    if kind=='skirt':
        T=["..kPPPPPPPPQk..".strip()[:14],".kPPQPPPQPPQk.",".kPQPPQPPQPQk.","..kkkkkkkkkk.."] if not st else ["..kPPPPPPPPQk.",".kPPQPPPQPPQk.",(".kPQPPQPPQPQkk" if f==1 else "kkPPQPPQPPQQk."),"..kkkkkkkkkk.."]
        return r+T+({0:["...kRSkkRSk...","...kkk..kkk..."],1:["...kRSk.kkk...","...kkk........"],3:["...kkk.kRSk...","........kkk..."]}[f if st else 0])
    if not st: return r+T+["...kPPkkPQk...","...kPQkkPQk...","...kRSkkRSk...","...kkk..kkk..."]
    return r+T+(["...kPPkkPQk...","...kPQkkRSk...","...kRSk.kkk...","...kkk........"] if f==1 else ["...kPPkkPQk...","...kRSkkPQk...","...kkk.kRSk...","........kkk..."])
def side(kind,f):
    st=f in(1,3)
    B=["...kNNNNN...","..kNNNNNNk..","...kNNNMk...","...kWVVVk...","...kWVVVk...","...kWVVVk...","...kWVVVk...","...kUUUTk..."]
    if kind=='gown':
        B=["....aaaaa...","...kVVaak...","...kWVVVk...","...kWVVVk...","...kWVVVk...","...kWVVVk...","...kNNNGk...","...kWVVVXk..","..kWVVVVXk..","..kWVVVVXk..",".kWWVVVVXYk.",".kWVVWVVXYk.",".kWVVWVVXYk.","..kkkkkkkk.."]
        if st: B[11]="kWWVVWVVVXk."; B[12]="kWVVWVVVXYk."; B[13]=".kkkkkkkkk.."
    elif kind=='coat':
        B=B[:1]+["...kVVNNk..."]+["...kWVVVk..."]*4+["...kUUUGk...","...kWVVVk...","..kWWVVVk...","..kWWVVVk...","..kWVVVVk...","..kkkkkkk..."]
        B+=["...kRRSk....","...kkkk....."] if not st else ["..kRSkkRSk..","..kkk..kkk.."]
    elif kind=='apron':
        B=["....NNNNN...","...kVVXXk...","...kWVXXk...","...kWVXXk...","...kWVXXk...","...kWVXXk...","...kWVXXk...","...kUUUUk...","...kPPXXk...","...kPPXXk..."]+(["...kPPXYk...","...kPQQk....","...kRRSk....","...kkkk....."] if not st else ["..kPPkXYk...",".kPQk.kPQk..",".kRSk.kRSk..",".kkk...kkk.."])
    elif kind=='skirt':
        B+=["...kPPPPQk..","..kPPQPPQk..","..kPQPPQPk..","..kkkkkkkk.."]+(["....kRSk....","....kkk....."] if not st else ["..kRSk.kRSk.","..kkk...kkk."])
    else: B+=["...kPPPQk...","...kPPPQk..."]+(["...kPPQk....","...kPQQk....","...kRRSk....","...kkkkk...."] if not st else ["..kPPkPPk...",".kPQk.kPQk..",".kRSk..kRSk.",".kkk...kkk.."])
    return B
ARM={0:(["kAk","kAk","kBk","kBk","kbk",".k."],0),1:(["kAk..","kAAk.",".kBBk","..kbk","...k."],0),3:(["..kAk",".kAAk","kBBk.","kbk..",".k..."],-2)}
def person(d,f,hair,kind='trousers',face=None,ears='elf',extra=None,short=0,head=None):
    """d: down/up/side, f: 0 stand,1 step,2 stand,3 other step. extra(g,d,y) draws hats and tools last."""
    g={}; bob=1 if f in(1,3) else 0; y=1+bob+short; cut=lambda r:[q for i,q in enumerate(r) if i not in {0:(),3:(3,4,9),2:(3,4)}[short]]; lash=face=='lash'
    if d=='side':
        # hair that hangs behind goes first
        put(g,cut(side(kind,f)),7,16+short)
        A,dx=ARM[f if f in(1,3) else 0]; sw={'A':'V','B':'W'} if kind in('gown','coat','apron') else None
        put(g,A,10+dx,18+bob,mp=sw)
        if head: put(g,head['side'],*head.get('sxy',(6,y+1)) if 0 else (head['x'],y+head['y']))
        else: put(g,FACE_SL if lash else FACE_S,8,y+8)
        if not head:
            for r,x,yy in HAIR[hair]['side']: put(g,r,x,y+yy-1)
        if ears=='elf': put(g,EAR_S,8,y+8)
    else:
        put(g,cut(body(kind,d,f)),6,16+short)
        if head: put(g,head[d],head['x'],y+head['y'])
        elif d=='down': put(g,FACE_L if lash else FACE,7,y+8)
        else: put(g,["dbbbbbbbbbbd"]*7+["..dccccccd.."],7,y+8)
        if not head:
            for r,x,yy in HAIR[hair][d]: put(g,r,x,y+yy-1)
        if ears=='elf': put(g,EAR,3,y+7); put(g,EAR,19,y+7,True)
    if extra: extra(g,d,y,f)
    return g
def gear(fn,pal):
    S=Image.new('RGBA',(W*4,H*3))
    for j,d in enumerate(('down','up','side')):
        for f in range(4): g={}; fn(g,d,1+(1 if f in(1,3) else 0),f); S.alpha_composite(img(g,pal,shadow=0),(f*W,j*H))
    return S
def strip(spec):
    """all frames: rows down, up, side; columns stand, step, stand, step"""
    S=Image.new('RGBA',(W*4,H*3))
    for j,d in enumerate(('down','up','side')):
        for f in range(4): S.alpha_composite(img(person(d,f,**{k:v for k,v in spec.items() if k!='pal'}),spec['pal']),(f*W,j*H))
    return S
HERO=dict(him=dict(hair='boy',pal=BLOND),her=dict(hair='plait',kind='skirt',pal=BLOND))
def at(rows,x,y,dirs=('down','up','side'),sx=None,flip=False):
    return lambda g,d,yy,f: put(g,rows,(sx if d=='side' and sx is not None else x),yy+y,flip) if d in dirs else None
def many(*fs): return lambda g,d,y,f:[q(g,d,y,f) for q in fs]
def horns(g,d,y,f):
    if d=='side': put(g,[".kk.","khhk","kHkk","kHHk",".kk."],9,y-1)
    else: put(g,[".kk.","khhk","kHkh","kHHk",".kk."],4,y-1); put(g,[".kk.","khhk","kHkh","kHHk",".kk."],18,y-1,True)
def hornsB(g,d,y,f): horns(g,d,y+3,f)
def tusks(g,d,y,f):
    if d=='down': put(g,["w....w","w....w"],10,y+13)
    if d=='side': put(g,["w","w"],18,y+13)
BUN=at([".1111.","133331","134331","123321",".1111."],10,-3)
WITCH=many(at([".........kkk....","........kjjJk...",".......kjjJk....","......kjjjJk....","......kjjjJk....",".....kjjjjJJk...",".....kLLLLLLk...","kkkkkjjjjjJJkkkk","kjjjjjjjjJJJJJJk",".kkkkkkkkkkkkkk."],5,-3))
STRAW=at(["......kkkkkk......","....kkjjjjJJkk....","....kjljjjjJJk....","....kLLLLLLLLk....",".kkkjjljjjjjJJkkk.","kjjljjjjljjjJjJJJk",".kkJJJJJJJJJJJJkk.","...kkkkkkkkkkkk..."],4,0)
def four(g,d,y,f): put(g,["....kkkkk...","...kNNNMMk..","..kkkkkkkkk.","...kjjjJk...","..kkkkkkkkk.",".kLLLLllllk.","kkkkkkkkkkkk","kVVVVVVWWWWk","kkkkkkkkkkkk"],7,y-4)
CAP=at(["...kkkkkkkk...","..kjjjjjjJJk..",".kjjjjjjjjJJk.",".kLLLLGGLLLLk.","..kkkkkkkkkkkk"],6,0)
HELM=at(["....kkkkkk....","..kkjjljjJkk..",".kjjljjjjjJJk.",".kjjljjjjjJJk.",".kjjjjjjjjJJk.",".kkJkkkkkkJkk."],6,0)
PLUME=at(["..NNNN...",".NNNNNN..","NNNMMNNN.","NN..kMNN.","....k.MN."],8,-3)
COOK=at(["...kkkkkkkk...",".kkXXXXXXYYkk.","kXXXXXXXXXYYYk","kXXXYXXYXXYYYk",".kXXXXXXXXYYk.","..kXYXXYXXYk..","..kXXXXXXYYk..","..kkkkkkkkkk.."],6,-3)
CROWN=at(["G..GG..G","GGGGGGGG","gGgNNgGg"],9,0)
BEARD=many(at([".555555555.","55555455555","54555555545",".545555545.","..5555555..","...45554..."],7,13,('down',)),at(["..5555","555555","455555",".54555","..455."],14,13,('side',)))
def netted(g,d,y,f): put(g,["....kkkkkk....","..kkjJjJjJkk..",".kjJjJjJjJjJk.",".kJjJjJjJjJjk.","kjJjJjJjJjJjJk","J.J.J....J.J.J"],6,y)
VEIL=many(at(["......kkkkkk......","....kkjjjjJJkk....","....kjljjjjJJk....",".kkkjjljjjjjJJkkk.","kjjljjjjljjjJjJJJk",".kkkkkkkkkkkkkkkk."],4,1),at([".kJjJjJjJjJk.",".kjJjJjJjJjk.",".kJjJjJjJjJk.",".kjJjJjJjJjk.",".kJjJjJjJjJk.",".kjJjJjJjJjk.","..kJjJjJjJk..","...kkkkkkk..."],6,7,('up','side')),at([".kJ.J.J.J.Jk.",".kj.j.j.j.jk.",".kJ.J.J.J.Jk.",".k.........k.",".kj.j.j.j.jk.","..k.......k..","...kkkkkkk..."],6,7,('down',)))
def night(g,d,y,f): put(g,["......kkkk......","....kkjjjJkk....","...kjjjjjJJJkk..","..kjjjjjjJJJkXk.",".kLLLLLLLLLLkkk."],5,y)
def rod(g,d,y,f): put(g,["..........k",".........kC",".......kk.C","......k...C",".....k....C","....k.....C","...k......N","..k........",".k.........","k.........."],17 if d!='up' else 0,y+11,d=='up')
def tool(rows,x,y,sx=None): return lambda g,d,yy,f: put(g,rows,(sx or x) if d=='side' else x,yy+y) if d!='up' else None
HAMMER=tool([".kkkkkk.","kllllllk","kjjjjjJk","kjjjjJJk",".kkkkkk.","...kU...","...kU...","...kU...","...kU...","...kU..."],17,8,14)
TRAY=tool(["kkkkkkkkkk","kTTTTTTTUk",".kkkkkkkk."],8,21,15)
ROLLS=tool([".kk.kk.kk.","kTGkTGkTGk"],8,19,15)
SPOON=tool([".kkk.","kjjjk","kjJJk",".kkk.","..kU.","..kU.","..kU.","..kU.","..kU.","..kU."],19,9,16)
BROOM=tool(["...k...","..kUk..","..kUk..","..kUk..","..kUk..","..kUk..","..kUk..","..kUk..","..kUk..",".kkUkk.",".kjjJk.","kjljJJk","klJljJk","kljljJk","kkkkkkk"],19,15,16)
NETBAG=lambda g,d,y,f: put(g,["k.k.k..","XkXkXk.","kXkXkXk","XkXkXkk","kXkXkXk",".kXkXk.","..kkk.."],0 if d!='side' else 3,y+17)
SHEARS=tool(["k...k","lk.kl",".lkl.","..k..",".NkN.","N...N",".N.N."],19,15,16)
FLAG=lambda g,d,y,f: put(g,["kkkkkkkkkkk","kNNNNNNNNNk","kNNNGGNNNNk","kNNGGGGNMMk","kNNNGGNNMk.","kNNNNNNMk..","kMMMMMMk...","kkkkkkk....","kU.........","kU.........","kU.........","kU.........","kU.........","kU........."],19 if d!='side' else 16,y+1)
CLIP=tool(["kkkkkk","kUXXUk","kUYYUk","kUXXUk","kUYYUk","kkkkkk"],10,20,15)
PLANK=lambda g,d,y,f: put(g,["kkkkkkkkkkkkkkkkkkkkkkkkkk","kTTTTTTTUTTTTTTTTTTUTTTTTk","kUUUUUUUUUUUUUUUUUUUUUUUUk","kkkkkkkkkkkkkkkkkkkkkkkkkk"],0,y+19)
CANDLES=tool([".G.G.G.G.","wXwXwXwX.","wYwYwYwY.","wYwYwYwY."],8,18,14)
PACK=lambda g,d,y,f: put(g,["..kkkkkkkkkk..",".kVVVVVVVVWWk.","kVVVVTTVVVWWWk","kVVVVTTVVVWWWk","kNNNNNNNNNNMMk","kVVVVVVVVVWWWk","kVVVVVVVVWWWWk",".kkkkkkkkkkkk."],6,y+15) if d=='up' else (put(g,["..kkkkkk","kkVVVVWk","kVVVVVWk","kVTTVVWk","kNNNNNMk","kVVVVVWk","kVVVWWWk",".kkkkkk."],2,y+14) if d=='side' else put(g,["kk..............kk","VVk............kVW","VVk............kVW","NNk............kNM","VVk............kVW","kk..............kk"],4,y+15))
WINGS=lambda g,d,y,f: [put(g,["..kk..","kk5533k","k55433k","k54433k",".k5433k",".k4333k","..k433k","..k43k.","...kk.."],0 if d!='side' else 2,y+14)]+([put(g,["..kk..","kk5533k","k55433k","k54433k",".k5433k",".k4333k","..k433k","..k43k.","...kk.."],19,y+14,True)] if d!='side' else [])
ANT=at(["4......4","1......1",".1....1.",".1....1."],9,-3)
SCARF=at([".NNNNNNNNNN.","NNNMNNNMNNNN",".kMMkkkkkkk."],7,14)
# whole heads that aren't people faces
FROGH=dict(x=5,y=2,down=["..ddd......ddd..",".daaad....daaad.",".dawed....dewad.",".daeed....deead.",".daaadddddaaaad.","daaaaaaaaaaaaaad","daaaaaaaaaaaaabd","daaaabaaaabaaabd","dappaaaaaaaappbd","dmaaaaaaaaaaaamd",".dmmmmmmmmmmmmd.",".dbaaaaaaaaaabd.","..dcbbbbbbbbcd..","...dddddddddd..."],
 up=["..ddd......ddd..",".daaad....daaad.",".daaad....daaad.",".dabbd....dbbbd.",".daaadddddaaabd.","daaaaaaaaaaaaabd","daaaabaaaabaaabd","daaaaaaaaaaaabbd","daaabaaabaaaabbd","daaaaaaaaaaabbbd",".daaabaaaabbbbd.",".dbbbbbbbbbbbcd.","..dcccccccccc d.".replace(' ',''),"...dddddddddd..."],
 side=[".......dddd.....","......daaaad....","......daweed....","......daaeed....","...ddddaaaaadd..",".ddaaaaaaaaaaad.","daaaaaaaaaaaaaad","daabaaaaaaaaaabd","daaaaaabppaaaaad","dbabaaaaammmmmmd","dbbaaaaaaaaaaad.",".dbbbbaaaaaabd..","..dccbbbbbbcd...","...ddddddddd...."])
OWLH=dict(x=5,y=1,down=["...kk........kk.","..kVVkkkkkkkkVVk","..kVVVVVVVVVVWk.",".kVVVVVVVVVVVWWk",".kVVkkkkkkkkVWWk","kVVkXXXYYXXXkWWk","kVVkXeeXXeeXkWWk","kVkXewexxewexkWk".replace('x','X'),"kVkXeeeTTeeeXkWk","kVkXXeXTTXeXXkWk","kVkYXXXXUXXXYkWk","kVVkYXXXXXXYkWWk",".kVWkYYXXYYkWWk.",".kVVWkkkkkkWWWk.","..kkkkkkkkkkkk.."],
 up=["...kk........kk.","..kVVkkkkkkkkVVk","..kVVVVVVVVVVWk.",".kVVVVVVVVVVVWWk",".kVVVVVVVVVVVWWk","kVVVVVVVVVVVVWWk","kVVVVWVVVVWVVWWk","kVVVVWVVVVWVVWWk","kVVVVVVVVVVVWWWk","kVVVVVWVVWVVWWWk","kVVWVVVVVVVWWWWk","kVVVVVVVVVWWWWWk",".kVVWVVVWVWWWWk.",".kWWWWWWWWWWWWk.","..kkkkkkkkkkkk.."],
 side=[".....kk.........","....kVVkkkkk....","...kVVVVVVVWkk..","..kVVVVVVVVVWWk.",".kVVVVVVVkkkkkk.",".kVVVVVVkXXXXXk.","kVVVVVVVkXXeeXk.","kVVVWVVkXXewe Xk".replace(' ',''),"kVVVVVVkXXeeeTTk","kVVVVVVkXXXeXTUk","kVVWVVVkYXXXXXk.","kVVVVVVVkYXXXYk.",".kVVWVVWWkYYYk..",".kWWVVVWWWkkk...","..kkkkkkkkk....."])
def ermine(g,d,y,f):
    if d=='down': put(g,["NNNNNNNNNN","NNkNNNNkNN",".NNNNkNNN."],8,y+14); put(g,["NM","Nk","NM","NM","kM","NM","NM","Nk"],11,y+17)
    elif d=='up': put(g,["NNNNNNNNNN","NkNNNNNNkN","MNNNkNNNNM"],8,y+14)
    else: put(g,["NNNNNN","NkNNNN"],10,y+14)
C=lambda **k:k
def P(*ds,**k): 
    o={}; [o.update(d) for d in ds]; o.update(k); return o
CAST={'hero-him':HERO['him'],'hero-her':HERO['her'],
 'becalyn':C(hair='long',kind='gown',face='lash',pal=P(BROWN,t='2a9c94',V='2ea89a',W='1c7a84',N='c86e4c',M='8e483e'),extra=many(at([".G.","GgG",".G."],16,3,('down',)),at([".G.","GgG",".G."],13,3,('side',)))),
 'queen':C(hair='plait',kind='coat',face='lash',pal=P(GREY,t='6a5a9c',V='8a62a8',W='644684',N='f2ead8',M='c8bcc4',R='f0a8b8',S='d07890'),extra=CROWN),
 'lampsister':C(hair='long',kind='gown',face='lash',pal=P({'1':'8c7c9c','2':'c0b0c4','3':'e4d8e0','4':'fbf4f0','5':'ffffff'},t='c89030',V='fff8e8',W='dccfc8',N='ffd05c',M='d08f38',G='ffd05c',j='ffe9a0',J='f8a03c'),extra=at(['.G.','GgG','.G.'],16,3,('down',))),
 'king':C(hair='boy',kind='coat',pal=P(GREY,t='34589c',V='4870c0',W='30509c',N='f8f4f0',M='d0c8d4',G='ffd05c',g='d9594c',R='c8a060',S='94703c'),extra=many(ermine,CROWN,BEARD)),
 'baker':C(hair='none',kind='apron',ears='elf',pal=P(ORC,V='f0e2c8',W='c8b498',P='7a6a64',Q='5a4a4c',N='d8c8a8',U='c8b498'),extra=many(COOK,tusks,TRAY,ROLLS)),
 'guard':C(hair='boy',kind='coat',pal=P(BROWN,V='7c98b8',W='587498',N='c8d0d8',M='98a4b4',j='a8b4c4',l='dce4ec',J='7c8aa0'),extra=HELM),
 'pip':C(hair='boy',kind='coat',short=3,ears='elf',pal=P(GOB,{'1':'4a2c30','2':'74443c','3':'98604c','4':'bc8460','5':'d8a87c'},V='f0c040',W='c88c30',N='f0c040',M='c88c30',G='a86c28',h='f2e4c4',H='c4ac8c'),extra=horns),
 'smith':C(hair='none',kind='apron',short=2,pal=P(GOB,V='c8b498',W='9c8878',X='94603c',Y='70443a',P='5a4a54',Q='443844',N='5a4a54',h='f2e4c4',H='c4ac8c',j='8890a4',l='c0c8d8',J='5c6480'),extra=many(hornsB,HAMMER)),
 'osk':C(hair='boy',kind='coat',pal=P(ORC,BLACK,V='cc4444',W='943040',N='fff0d0',M='e0c89c'),extra=many(tusks,FLAG)),
 'umber':C(hair='long',kind='coat',pal=P(GREY,a='d8cce0',b='b8a8cc',c='9484ac',d='54446c',p='b8a8cc',m='6c5c84',V='38304c',W='241e34',N='4c4064',M='38304c',G='ffc85c')),
 'sand-merchant':C(hair='none',kind='coat',short=2,pal=P(GOB,V='f0dcb4',W='ccb088',N='c86e4c',M='94483e',G='ccb088',j='ecca7c',l='fff0b4',J='bc9048',L='c86e4c'),extra=STRAW),
 'hat-seller':C(hair='none',kind='coat',short=3,pal=P(GOB,V='c46a3c',W='964832',N='5c9c94',M='3c7074',j='5c8cb8',J='3c6494',L='fff0d0',l='d8c8a8'),extra=four),
 'owl':C(hair='none',kind='coat',ears='',head=OWLH,pal=dict(V='8494b0',W='5c6c90',N='d8dce4',M='a8b0c4',X='fff6e4',Y='d8ccc0',T='f0a848',U='c07838',R='f0a848',S='c07838',a='8494b0',b='5c6c90',c='44547c',d='3b2436',A='8494b0',B='5c6c90',G='ffd05c',j='ffe08c',J='f0a848'),extra=tool(["..kk..",".k..k.","kkkkkk","kGjjGk","kjXXjk","kGjjJk","kkkkkk"],18,15,17)),
 'fisher':C(hair='none',kind='coat',ears='',head=FROGH,pal=P(FROG,V='f0c44c',W='c89038',N='f0c44c',M='c89038',G='94603c',j='f0c44c',J='c89038',L='c89038'),extra=rod),
 'harbourmaster':C(hair='none',kind='coat',ears='',head=FROGH,pal=P(FROG,V='3c4c78',W='2c3658',N='fff6e2',M='d0c8c0',j='3c4c78',J='2c3658',L='fff6e2'),extra=many(at(["...kkkkkk...",".kkjjjjJJkk.",".kLLLGGLLLk.","kkkkkkkkkkkk"],7,-1),CLIP)),
 'bait-seller':C(hair='none',kind='apron',ears='',head=FROGH,pal=P(FROG,V='b8785c',W='8c5448',X='a8a8b4',Y='808498',P='5c5468',Q='443c50',N='b8785c',j='d8d0b8',J='a09880'),extra=lambda g,d,y,f:put(g,["..j.J.j.J.j...",".J.j.J.j.J.J..","j.J.j.J.j.J.j.",".J...........J"],6,y+1)),
 'net-mender':C(hair='none',kind='apron',ears='',head=FROGH,pal=P(FROG,V='e8a0a0',W='c06c78',X='5c8c9c',Y='3c647c',P='5c5468',Q='443c50',N='e8d8c0',j='e07888',J='a84c64',L='f8b0a8'),extra=lambda g,d,y,f:many(at(['...kkkkkk...','.kkjjjjjJkk.','kjjLLjjjJJJk','kkkkkkkkkkkk','....jjJJ....','....jJJJ....','....kJJk....'],7,-1),NETBAG)(g,d,y,f)),
 'sweeper':C(hair='none',kind='coat',short=2,pal=P(GOB,V='7ca4b0',W='547c94',N='f0d8a8',M='c4a478',h='f2e4c4',H='c4ac8c',j='a8744c',l='d8b46c',J='784c3c',L='f0d8a8'),extra=lambda g,d,y,f:many(hornsB,BROOM)(g,d,y,f)),
 'witch':C(hair='long',kind='coat',face='lash',pal=P(RED,t='7c5cb0',V='e8d8c8',W='e0808c',N='e0808c',M='b85870',G='e0808c',j='5c4888',J='443468',L='f0b84c'),extra=WITCH),
 'peddler':C(hair='none',kind='coat',short=2,pal=P(GOB,V='8c5ca0',W='64407c',N='f0c44c',M='c08c34',h='f2e4c4',H='c4ac8c',T='f0c44c'),extra=many(PACK,hornsB)),
 'old-knight':C(hair='none',kind='coat',short=2,pal=P(GREY,V='a8b0c0',W='78809c',N='cc4444',M='943040',G='dce0e8',j='b8c0d0',l='eef2f8',J='808aa4'),extra=many(HELM,PLUME,BEARD)),
 'beekeeper':C(hair='none',kind='coat',ears='',pal=P(ORC,V='f8f0e0',W='d0c4b8',N='f0c44c',M='c08c34',j='f8f0e0',l='ffffff',J='ccc0b4'),extra=VEIL),
 'carpenter':C(hair='boy',kind='apron',short=2,pal=P(GOB,RED,V='6c9c5c',W='487448',X='b0885c',Y='8c6848',N='6c9c5c',h='f2e4c4',H='c4ac8c',T='e8bc7c',U='bc8850'),extra=many(horns,PLANK)),
 'moth-seller':C(hair='boy',kind='coat',ears='',pal=P({'1':'6c6078','2':'a094a8','3':'c8bcc8','4':'e8dce0','5':'fff8f0'},a='f0e4dc',b='d4c4c4',c='a898a4',d='6c6078',p='f0b8a8',V='d8ccd0',W='a898a8',N='fff8f0',M='e0d4d4',G='f0b84c'),extra=many(WINGS,ANT)),
 'innkeeper':C(hair='none',kind='apron',pal=P(ORC,V='8c3c4c',W='642c40',N='fff6e2',**{'4':'d8d0d8','5':'fffaf2'}),extra=BEARD),
 'gardener':C(hair='boy',kind='apron',short=2,pal=P(GOB,V='d8c49c',W='b09874',X='5c9c54',Y='3c7444',N='5c9c54',j='ecca7c',l='fff0b4',J='bc9048',L='5c9c54',**{'1':'4a2c30','2':'74443c','3':'98604c','4':'bc8460','5':'d8a87c'}),extra=many(STRAW,SHEARS)),
 'cook':C(hair='none',kind='apron',pal=P(ORC,V='fff6e2',W='d4c8bc',P='6c7c94',Q='4c5874',N='6c7c94',j='b8c0d0',J='808aa4'),extra=many(COOK,tusks,SPOON)),
 'maid':C(hair='plait',kind='apron',short=2,pal=P(GOB,BLACK,V='38304c',W='241e34',P='38304c',Q='241e34',N='fff6e2',h='f2e4c4',H='c4ac8c'),extra=many(horns,CANDLES)),
 'old-lord':C(hair='none',kind='gown',pal=P(GREY,k='6c84b4',a='dceaf8',b='b8d0ec',c='98b4dc',d='6c84b4',p='c8d8f4',m='7c94c4',e='4c64a0',V='c4d8f4',W='a0bce4',N='dceaf8',M='b8d0ec',G='dceaf8',X='e8f2fc',Y='c4d8f4',j='c4d8f4',J='a0bce4',L='e8f2fc'),extra=many(night,BEARD)),
}
def cloak_front(g,d,y,f):
    st=1 if f==1 else -1 if f==3 else 0
    if d=='down': put(g,["kNNNMMNNNk"],8,y+15); put(g,["kNk","kNk","kNNk","kNNk","kNMk","kNMk","kNMk","kNMMk","kNMMk","kkkkk"],5-(st>0),y+16); put(g,["kNk..","kMk..","kMNk.","kMNk.","kMNk.","kMNk.","kMNk.","kMMNk","kMMNk","kkkkk"],18+(st<0),y+16)
    elif d=='up': put(g,["...kkNNNNNNkk...","..kNNNNNNNNNMk..",".kNNNNNNNNNNMMk.",".kNNNMNNNNMNMMk.",".kNNNMNNNNMNMMk.","kNNNNMNNNNMNNMMk","kNNNMNNNNNNMNMMk","kNNNMNNNNNNMNMMk","kNNNMNNNNNNMNMMk","kNNMMNNNNNMMNMMk","kMMMMMMMMMMMMMMk",".kkkkkkkkkkkkkk."],5+st,y+15)
    else: put(g,["....kNNNNk","...kNNNNMk","..kNNNMk..","..kNNNMk..",".kNNNNMk..",".kNNNMk...","kNNNNMk...","kNNNMMk...","kNNNMMk...","kMMMMk....",".kkkk....."],3-(st!=0),y+15)
def slippers(g,d,y,f):
    c="kjjk"
    if d=='side':
        if f in(1,3): put(g,["kjjJk","kkkkk"],8,28+0); put(g,["kjjJk","kkkkk"],15,28)
        else: put(g,[".kjjjk","kkkkkk"],10,28)
    else:
        L=f!=3; R=f!=1
        if L: put(g,["kjjJk",".kkk."],8,28)
        if R: put(g,["kjjJk",".kkk."],13,28)
def magic(g,d,y,f): put(g,["....kkkkkkkk....","....kjjjjjJk....","....kjljjjJk....","....kjljjjJk....","....kjljjjJk....","....kNNNNMMk....",".kkkkkkkkkkkkkk.","kjjjjjjjjjjjJJJk",".kkkkkkkkkkkkkk."],5,y-6)
def torch(g,d,y,f):
    x={'down':3,'up':21,'side':21}[d]; fl=[["..r..",".rGr.",".rgG.","rgygr","rgygr",".Gyg."],["...r.",".rGr.","rGgr.",".rgyr","rgygr",".Gyg."]][f%2]
    P0=[[c.replace('r','r').replace('y','X') for c in r] for r in fl]; put(g,[''.join(r) for r in P0]+[".kTk.",".kTk.",".kUk.",".kUk.","..k.."],x-2,y+9)
GEAR={'hat':(magic,dict(j='4c3c74',J='342854',l='8470b4',N='d9594c',M='a83a42')),'cloak':(cloak_front,{}),'slippers':(slippers,dict(j='e8c0a0',J='c08c78')),'torch':(torch,dict(r='e8643c',G='f8a03c',g='ffd05c',X='fff6d0'))}
if __name__=='__main__':
    import sys
    names=sys.argv[1:] or list(CAST); 
    n=len(names); c=9; T=Image.new('RGBA',(W*c*(3 if 1 else 1)//1,(H+2)*((n+c-1)//c)),(158,184,98,255))
    for i,nm in enumerate(names):
        s=strip(CAST[nm]); 
        for q,(f,r) in enumerate(((0,0),(1,2),(0,1))): T.alpha_composite(s.crop((f*W,r*H,f*W+W,r*H+H)),((i%c*3+q)*W,(i//c)*(H+2)+2))
    T.resize((T.width*3,T.height*3),0).save('cast.png'); print(T.size)

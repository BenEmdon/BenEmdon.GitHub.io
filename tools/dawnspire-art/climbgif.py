# the robot breaks, he climbs out: a film of it in the tower, before it's in the game
import sys; sys.path.insert(0,'/home/claude/work/map'); from wardens import *; import json
G='/home/claude/benemdon.github.io/assets/img/game/'; bg=Image.open(G+'stage-spire.png').convert('RGBA').crop((200,12,440,236)); GY=202
at=json.load(open(G+'atlas.json')); e=at['wee/hero-her']; sh=Image.open(G+e['s']+'.png').convert('RGBA')
def hero(act,i): a,n=e['acts'][act][:2]; x,y,w,h,dx,dy=e['q'][a+i%n]; o=Image.new('RGBA',(e['w'],e['h'])); o.paste(sh.crop((x,y,x+w,y+h)),(dx,dy)); return o
def put(S,im,ax,ay,x,y,clip=None):
    X,Y=int(x-ax),int(y-ay); q=im.crop((max(0,-X),max(0,-Y),im.width,im.height)); X,Y=max(0,X),max(0,Y)
    if clip is not None and Y+q.height>clip: q=q.crop((0,0,q.width,max(1,int(clip)-Y)))
    S.alpha_composite(q,(X,Y))
F=[]; D=[]; RX=158
def add(robot=None,wz=None,wx=None,wy=0,out=None,clip=None,d=110,shake=0,hact='idle',extra=None):
    S=Image.new('RGBA',bg.size,(10,8,26,255)); S.alpha_composite(bg); 
    if wx=='wreck': put(S,WB,166,206,RX,GY)
    if robot is not None: put(S,robot,166,206,RX,GY)
    if wz is not None and out is None: put(S,wz,94,146,RX-2,GY-4+wy,clip)
    if wx=='wreck': put(S,WF,166,206,RX,GY)
    if wz is not None and out is not None: put(S,wz,94,146,RX-2+out,GY+4+wy)
    if extra is not None: S.alpha_composite(extra)
    put(S,hero(hact,len(F)//2),e['ax'],e['ay'],26,GY+6)
    if shake: S=S.transform(S.size,Image.AFFINE,(1,0,shake,0,1,abs(shake)//2),fillcolor=(10,8,26,255))
    F.append(S); D.append(d)
WB,WF=wreck(0).im(),wreck(1).im()
if __name__=='__main__':
    for t in range(6): add(first(t/6).im(),d=140)
    add(first(0,'wind').im(),d=200)
    for k in range(4): add(first(k/4,'attack').im(),d=110,hact='hurt' if k in(1,2) else 'idle',shake=(0,3,-2,0)[k])
    for t in range(3): add(first(t/6).im(),d=130)
    add(first(0,'hurt').im(),hact='cast',d=140,shake=2)
    for k,b in enumerate((.05,.1,.16,.22,.28,.34)): add(first(0,'idle',b).im(),d=150,shake=(-1)**k)
    for k,b in enumerate((.40,.47,.54,.62,.70,.79,.88,1)): add(first(0,'idle',b).im(),d=95,shake=(-1)**k*(3 if k<5 else 1))
    # the dust goes, and there's what's left of it
    big=np.asarray(first(0,'idle',1).im()).copy(); B4_=np.tile(np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16+.03,(60,90))[:big.shape[0],:big.shape[1]]
    for q in(.75,.5,.25): a=big.copy(); a[B4_>q]=0; add(Image.fromarray(a),wx='wreck',d=110)
    for t in range(5): add(wx='wreck',d=170)
    rim=GY-19
    for y in(118,110,103,97): add(wx='wreck',wz=gloam(0,'climb').im(),wy=y,clip=rim+6,d=120)   # the hat first
    for t in range(6): add(wx='wreck',wz=gloam(0,'climb').im(),wy=96+(t in(2,3)),clip=rim+6,d=150)
    for y in(86,76,68,60,56): add(wx='wreck',wz=gloam(.0,'climb').im(),wy=y,clip=rim+6,d=110)
    for t in range(4): add(wx='wreck',wz=gloam((.34,.34,.67,.67)[t],'climb').im(),wy=55,clip=rim+6,d=190)
    for y in(44,32,22,14): add(wx='wreck',wz=gloam(.34,'climb').im(),wy=y,clip=rim+8,d=100)
    for x,y in((0,-16),(-10,-26),(-22,-22),(-30,-8),(-32,3),(-32,1)): add(wx='wreck',wz=gloam(.67 if y<0 else 0,'climb').im(),wy=y,out=x,d=80)
    for p in(0,.34,.34,.67): add(wx='wreck',wz=gloam(p,'trick').im(),out=-32,d=210)
    for t in range(8): add(wx='wreck',wz=gloam(t/8).im(),out=-32,d=130)
    add(wx='wreck',wz=gloam(0,'wind').im(),out=-32,d=260)
    for k in range(4): add(wx='wreck',wz=gloam(k/4,'attack').im(),out=-32-(6 if k in(1,2) else 0),d=110,hact='hurt' if k in(1,2) else 'idle')
    for t in range(4): add(wx='wreck',wz=gloam(t/8).im(),out=-32,d=140)
    K=[0,9,20,24,27,29,36,46,57,59,62,79]; S=Image.new('RGB',(4*244,3*228)); [S.paste(F[min(k,len(F)-1)].convert('RGB'),(j%4*244,j//4*228)) for j,k in enumerate(K)]; S=S.resize((S.width*2,S.height*2),0); S.save('/tmp/fx.png')
    R=[f.convert('RGB').resize((720,672),0) for f in F]; m=Image.new('RGB',(720*2,672)); m.paste(R[0]); m.paste(R[-8],(720,0)); P=m.quantize(200,Image.MEDIANCUT,dither=0); R=[r.quantize(palette=P,dither=0) for r in R]; o=sys.argv[1] if len(sys.argv)>1 else '/tmp/climb.gif'; R[0].save(o,save_all=True,append_images=R[1:],duration=D,loop=0); import os; print(len(F),sum(D)/1000,os.path.getsize(o)//1024,'KB')

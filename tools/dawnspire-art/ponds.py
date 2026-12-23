# The pond man for the big pictures: walking and asleep, in the light of each one
import big,boss3,sys,json,os; from exact import *; from multiprocessing import Pool
G='/home/claude/benemdon.github.io/assets/img/game/'
SETS={'scene/pond-night':('walk',.66,6,(.36,.44,.86),(10,14,40)),'scene/pond-dusk':('walk',.66,6,(.80,.66,.72),(22,8,24)),'scene/pond-gold':('walk',.66,6,(1.05,.84,.62),(6,0,0)),'scene/pond-far':('walk',.34,6,(.72,.58,.70),(26,14,36)),'scene/pond-sleep':('sleep',.72,4,(1,1,.96),(6,4,0))}
def one(j): n,i=j; act,k,c,_,_=SETS[n]; return big.pondman(i/c,act,1,k).im()
def grade(im,m,a):
    p=np.asarray(im).astype(float).copy(); on=p[...,3]>0; p[on,:3]=np.clip(p[on,:3]*np.array(m)+np.array(a),0,255); p[p[...,3]<255]=0; return Image.fromarray(p.astype(np.uint8))
if __name__=='__main__':
    J=[(n,i) for n,s in SETS.items() for i in range(s[2])]
    with Pool(4) as p: I=p.map(one,J,chunksize=1)
    F=[];M=[]
    for n,s in SETS.items():
        L=[grade(im,s[3],s[4]) for (m,_),im in zip(J,I) if m==n]; a=np.asarray(L[0])[...,3]; ys=np.nonzero(a.any(1))[0]; w,h=L[0].size; M.append((n,w,h,int(ys[-1]),len(F),len(L))); F+=L
    S,q=trimpack(F,768); savep(S,G+'scene-pond.png'); at=json.load(open(G+'atlas.json'))
    for n,w,h,ay,a,c in M: at[n]=dict(s='scene-pond',w=w,h=h,ax=w//2,ay=ay,f=c,k='b',acts=dict(idle=[0,c,5 if 'sleep' not in n else 2]),q=q[a:a+c])
    json.dump(at,open(G+'atlas.json','w'),separators=(',',':')); print(S.size,os.path.getsize(G+'scene-pond.png'),M); b=Image.new('RGBA',S.size,(120,130,170,255)); b.alpha_composite(S); b.resize((S.width*2,S.height*2),0).convert('RGB').save('/tmp/z.png')

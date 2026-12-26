exec(open('/home/claude/work/mid.py').read().rsplit("if __name__",1)[0])
import json, importlib.util
spec=importlib.util.spec_from_file_location('mapfig',D+'mapfig.py'); mf=importlib.util.module_from_spec(spec); spec.loader.exec_module(mf)
G='/home/claude/benemdon.github.io/assets/img/game/'
at0=json.load(open(G+'atlas.json'))
A=lambda im:np.asarray(im).copy()
def rgba(q,P): return A(pic2(q,P))
def down(a): b=np.zeros_like(a); b[1:]=a[:-1]; return b
def sink(a,row):  # everything over this row comes down one dot, and the row goes
    b=a.copy(); b[1:row+1]=a[:row]; b[0]=0; return b
def cell(a,w,h,ax,ay,cx,feet):  # her middle column cx and her last row feet go to ax, ay
    o=np.zeros((h,w,4),'uint8')
    for j,i in zip(*np.where(a[...,3]>0)):
        y,x=j+ay-feet,i+ax-cx
        if 0<=y<h and 0<=x<w: o[y,x]=a[j,i]
    return o
# --- close-ups
f0=fq[0]; T0,T1,B0=[patch(f0,p) for p in(TALK[0],TALK[1],BLINK)]
R=lambda q:rgba(q,FACE)
bust=[R(f0),down(R(f0)),R(T0),R(T1),R(B0)]+[g(R(q)) for q in fq[1:] for g in(lambda a:a,down)]
# --- story figures
GLAD={26:(36,'rtLLLrs'),27:(37,'stlrs')}
OPEN={25:(38,'tRt'),26:(37,'tNRNe'),27:(37,'tRlRs'),28:(38,'rLe')}
F=lambda k,*p:rgba(face2(bq[k],k,*p) if p else bq[k],BODY)
def st(k,*p):
    a=F(k,*p); r=np.where(a[...,3].any(1))[0]; return a,r[-1]
MID=[46,45,45,47]
MID=[(lambda a:int(np.where(a[-30:,:,3].any(0))[0].mean()))(F(k)) for k in range(4)]
print('mid',MID)
def body(k,*p,low=False):
    a,feet=st(k,*p)
    if low: a=sink(a,feet-22)
    return cell(a,100,170,48,165,MID[k],feet)
fight=[body(0),body(0),body(0,low=True),body(0,low=True),body(0,SAY[0]),body(0),body(0,SAY[1]),body(0,SAY[0]),
 body(0,GLAD),body(0,GLAD,low=True),body(0,SHUT),body(0,SHUT,low=True),body(0,OPEN),body(0,OPEN,low=True),body(0),body(0,SHUT),
 body(1),body(0,low=True),body(2),body(0,low=True),body(3),body(3,low=True)]
# --- fights
e=at0['wee/hero-her']; sh=Image.open(G+e['s']+'.png').convert('RGBA')
def old(k):
    q=e['q'][k]; o=Image.new('RGBA',(74,68)); o.paste(sh.crop((q[0],q[1],q[0]+q[2],q[1]+q[3])),(q[4],q[5])); return A(o)
def shade(k):
    a=old(k); m=(a[...,3]>0)&(a[...,3]<255); L_=np.zeros_like(m)
    for j in range(68):
        x=np.where(m[j])[0]
        if len(x): L_[j,x[0]:x[-1]+1]=1
    o=np.zeros((68,74,4),'uint8'); o[L_]=(24,20,48,92); return o
def over(a,b): o=a.copy(); m=b[...,3]>0; o[m]=b[m]; return o
W=[rgba(wee(k),BODY) for k in range(4)]
WF=[np.where(a[...,3].any(1))[0][-1] for a in W]; WM=[int(np.where(a[-12:,:,3].any(0))[0].mean()) for a in W]
def w(k,dx=0,low=False,lean=0):
    a=W[k]
    if low: a=sink(a,WF[k]-6)
    c=cell(a,74,68,35+dx,64,WM[k],WF[k])
    if lean:
        o=np.zeros_like(c)
        for j in range(68):
            s=int(round((64-j)*lean)); x=np.arange(74); k2=(x+s>=0)&(x+s<74); o[j,x[k2]+s]=c[j,x[k2]]
        c=o
    return over(shade(0),c)
def lying():
    c=np.rot90(W[0],1); y,x=np.where(c[...,3]>0); c=c[y.min():y.max()+1,x.min():x.max()+1]
    o=np.zeros((68,74,4),'uint8'); h,l=c.shape[:2]; o[66-h:66,36-l//2:36-l//2+l]=c
    s=np.zeros_like(o); s[62:67,10:66]=(24,20,48,92); s[61,16:60]=(24,20,48,92); return over(s,o)
weef=[w(0),w(0),w(0,low=True),w(0,low=True), w(1), w(2),w(3),w(3,low=True),w(3), w(0,-2,lean=-.10),w(0,-1,lean=-.05), w(3),w(3,low=True),w(3),w(3,low=True), w(0,lean=-.12),w(0,-2,lean=-.35),lying(),lying(), lying(),w(0,-2,lean=-.35),w(0,lean=-.12),w(0)]
# --- one sheet
def trim(fr):
    out=[]
    for a in fr:
        y,x=np.where(a[...,3]>0); out.append((a[y.min():y.max()+1,x.min():x.max()+1],int(x.min()),int(y.min())))
    return out
sets={'bust/elf':(bust,43,92,{'idle':[0,2,1.6],'talk':[2,2,6],'blink':[4,1],'glad':[5,2,1.6],'cross':[7,2,1.6],'shocked':[9,2,1.6]}),
 'fight/hero-her':(fight,48,165,{'idle':[0,4,2],'talk':[4,4,7],'glad':[8,2,2],'sad':[10,2,2],'surprised':[12,2,2],'worried':[14,2,2],'walk':[16,4,5],'lantern':[20,2,2]}),
 'wee/hero-her':(weef,36,62,e['acts'])}
W0=700; x=y=hh=0; put_=[]; atl={}; seen={}
for n,(fr,ax,ay,acts) in sets.items():
    q=[]
    for a,ox,oy in trim(fr):
        k=a.tobytes()+bytes(a.shape[0:1])
        if k not in seen:
            if x+a.shape[1]>W0: x=0;y+=hh+1;hh=0
            seen[k]=(x,y); put_.append((a,x,y)); x+=a.shape[1]+1; hh=max(hh,a.shape[0])
        q.append([*seen[k],a.shape[1],a.shape[0],ox,oy])
    atl[n]=dict(s='elf',w=fr[0].shape[1],h=fr[0].shape[0],ax=ax,ay=ay,f=len(fr),k='b',acts=acts,q=q)
y+=hh+1; m=A(mf.sheet())
S=np.zeros((y+114,W0,4),'uint8')
for a,i,j in put_: S[j:j+a.shape[0],i:i+a.shape[1]]=a
S[y:y+114,:136]=m; atl['map/hero-her']=dict(s='elf',x=0,y=y,w=34,h=38,ax=17,ay=33,f=4,k='p')
# her own proportions on the map: 42 dots tall in place of 27
def back(q):
    q=q.copy(); H4=[KW[c] for c in '6544332343345456']
    y0=np.where((q>=0).any(1))[0][0]; r=np.where(q[y0+5]>=0)[0]; c=(r[0]+r[-1])//2+1
    for j in range(y0+1,y0+25):
        half=4 if j<y0+10 else 5 if j<y0+21 else 4-(j-y0-21)
        for i in range(c-half,c+half+1):
            if q[j,i]<0 and j>y0+9: continue
            t=abs(i-c+1)+((i*7+j//5)%3==0); q[j,i]=KW['2' if t<2 and j<y0+7 else '3' if t<3 else '4' if t<5 else '5'] if (i+j//6)%4 else KW['4']
    return q
tall=[W[0],W[1],W[0],W[2]]; tf=[WF[0],WF[1],WF[0],WF[2]]; tm=[WM[0],WM[1],WM[0],WM[2]]
bk=[rgba(back(wee(k)),BODY) for k in(0,1,0,2)]
TS=np.zeros((180,176,4),'uint8')
def soft(c): o=np.zeros_like(c); o[51:56,11:33]=(0x1e,0x2c,0x34,0x80); o[50,14:30]=o[56,14:30]=(0x1e,0x2c,0x34,0x80); return over(o,c)
for f in range(4):
    r=cell(tall[f],44,60,22,54,tm[f],tf[f]); b=cell(bk[f],44,60,22,54,tm[f],tf[f])
    TS[0:60,f*44:f*44+44]=soft(r[:,::-1]); TS[60:120,f*44:f*44+44]=soft(b); TS[120:180,f*44:f*44+44]=soft(r)
S[y-0:y,:]=S[y-0:y,:]; S=np.vstack([S,np.zeros((70,W0,4),'uint8')]); S[y:y+180,200:376]=TS
atl['map/elf-tall']=dict(s='elf',x=200,y=y,w=44,h=60,ax=22,ay=54,f=4,k='p')
Image.fromarray(TS).resize((176*5,180*5),0).save(D+'tall.png')
im=Image.fromarray(S); n=len({tuple(p) for p in S.reshape(-1,4)}); print(S.shape,'colours',n)
if __name__=='__main__':
    im.save(G+'elf.png',optimize=True); json.dump(atl,open(G+'elf.json','w'),separators=(',',':'))
    im.save(D+'elf.png'); import os; print(os.path.getsize(G+'elf.png'))
    bad=[c for c in {tuple(int(v) for v in p) for p in S.reshape(-1,4) if p[3]==255} if c[2]>c[1]*1.25+12 and c[0]>c[1]*1.4 and c[2]>60]
    print('pinkish',bad, 'half see-through', {int(v) for v in np.unique(S[...,3])})

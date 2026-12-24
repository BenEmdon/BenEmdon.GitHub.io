# Everybody you meet on the map, from the very same bodies they have in a fight, only smaller: python3 mapfoes.py [names]
# eight frames each: stand 2, walk 4, spot 1, sleep 1. Writes beasts2.png and the map/ entries in atlas.json
import sys,json,os; from multiprocessing import Pool
import small,wee,big,boss3,crew1,newfoes,newbosses,wardens; from exact import *; import packwee as pw
G=pw.G; CACHE='/tmp/mapcache/'
HI={'vulture':24,'dune-ogre':33,'teapot-crab':19,'sand-golem':32,'jelly':17,'cave-wolf':22,'deadwood':30,'toadstool':18,'wood-wolf':22,'halberdier':31,'storm-crow':17,'torchbearer':25,'paperwork':19,'snuffer':25,'boiler-golem':32,'echo':24,'long-shadow':29,'night-watch':31,'lamp-moths':21,'skeleton':28,'skeleton-club':28,'hermit':20,'eel':27,'stag':33,'hayboar':21,'armour':32,'barrel':18,'sailor':31,'beetle':17,'acorns':19,'hive':26,'mirror':32,'ratking':30,'scree':18,'mossback':24,'idol':27,'menhir':34,'cat':18,'landlord':50,'tangle':50,'captain':49,'undertow':52,'umber':46}
WARD={'sweeper':36,'lamplighter':44,'bellringer':33,'doorkeeper':42,'firstwarden':66}; HI.update(WARD); HI['pond-man']=48
NEWB={'asker':42,'twokings':40,'strawking':44,'mill':52,'bookwyrm':46,'cellarmother':38}; HI.update(NEWB)
FN={'cat':'s_sphinx',**{k:'b_'+k for k in NEWB},**{k:'w_'+k for k in WARD},'firstwarden':'w_first',**pw.foes,**{k:pw.NF(k) for l_ in pw.WHERE.values() for k in l_},**{k:v[0] for k,v in pw.bosses.items()}}
FR=[('idle',0,0,0),('idle',.5,0,0),('idle',.0,0,0),('idle',.25,1,1),('idle',.5,0,0),('idle',.75,1,-1),('wind',.0,0,0),('sleep',.0,0,0)]
def fig(name,act,ph,k):
    fn=FN[name]
    if fn.startswith('n_'): return newfoes.im(fn[2:],ph,act,k)
    if fn.startswith('b_'): return newbosses.ALL[fn[2:]](ph,'hurt' if act=='sleep' else act,-1,k).im()
    if fn.startswith('w_'): return wardens.mini(fn[2:],k,ph,'hurt' if act=='sleep' else act)
    if fn=='pondman': return boss3.pondman(ph,act if act!='sleep' else 'sleep',-1,k).im()
    if fn=='undertow': return boss3.undertow(ph,act if act!='sleep' else 'idle',-1,k).im()
    if fn in('ogre','deadwood'):
        key,base=('KO',.40) if fn=='ogre' else ('KS',.46); v=getattr(crew1,key); setattr(crew1,key,base*k)
        try: return getattr(crew1,'ogre' if fn=='ogre' else 'stump')(ph,'hurt' if act=='sleep' else act).draw(ambient=.38).im()
        finally: setattr(crew1,key,v)
    if fn in('landlord','captain','tangle','umber') or fn.startswith('s_')==False:
        small.SC=k
        try: return (getattr(big,fn) if hasattr(big,fn) else getattr(wee,fn))(ph,act).im()
        finally: small.SC=1.
    n=fn[2:]; small.SC=wee.SIZE[n]*k
    try: return getattr(small,n)(ph,act,**(dict(d=-1) if n=='sphinx' else {})).im()
    finally: small.SC=1.
def ink(im): a=np.asarray(im)[...,3]==255; ys=np.nonzero(a.any(1))[0]; xs=np.nonzero(a.any(0))[0]; return xs[0],ys[0],xs[-1]+1,ys[-1]+1
def one(j):
    n,i=j; f=CACHE+f'{n}_{i}.png'
    if os.path.exists(f) and not(n in sys.argv[1:] or 'all' in sys.argv): return Image.open(f).convert('RGBA')
    c=Image.open(pw.CACHE+f'{n}_idle_0.png'); b=ink(c); k=HI[n]/(b[3]-b[1]); act,ph,up,le=FR[i]; im=fig(n,act,ph,k)
    if up: # a step: the body lifts a dot and leans, the shadow doesn't
        a=np.asarray(im).copy(); s=a[...,3]==255; o=a.copy(); o[s]=0; h=a.shape[0]; ys=np.nonzero(s.any(1))[0]; mid=(ys[0]+ys[-1])//2
        for y in range(ys[0],ys[-1]+1):
            dx=le if y<mid else 0; ty=y-1 if y<ys[-1]-2 else y; row=s[y]; xs=np.nonzero(row)[0]; xs=xs[(xs+dx>=0)&(xs+dx<a.shape[1])]; o[ty,xs+dx]=a[y,xs]
        c_=ys[-1]-3; m_=(o[c_,:,3]!=255)&s[c_]; o[c_,m_]=a[c_,m_]
        im=Image.fromarray(o)
    os.makedirs(CACHE,exist_ok=True); im.save(f); return im
if __name__=='__main__':
    J=[(n,i) for n in HI for i in range(8)]
    with Pool(4) as p: I=p.map(one,J,chunksize=1)
    F=[];M=[]
    for m,n in enumerate(HI):
        L=I[m*8:m*8+8]; W,H=L[0].size; L=[i if i.size==(W,H) else i.crop((0,0,W,H)) for i in L]; x0,y0,x1,y1=ink(L[0]); foot={'undertow':0}.get(n,0); M.append((n,W,H,W//2 if n not in('dune-ogre','deadwood') else (x0+x1)//2,y1-1-({'undertow':3}.get(n,1)),len(F),y1-y0,x1-x0)); F+=L
    S,q=trimpack(F,768); savep(S,G+'beasts2.png'); at=json.load(open(G+'atlas.json'))
    for n,w,h,ax,ay,a,hh,ww in M: at['map/'+{'sweeper':'broom-robot'}.get(n,n)]=dict(s='beasts2',w=w,h=h,ax=int(ax),ay=int(ay),f=8,k='s',acts=dict(stand=[0,2,2],walk=[2,4],spot=[6,1],sleep=[7,1]),q=q[a:a+8]); print(n,ww,hh,end=' | ')
    json.dump(at,open(G+'atlas.json','w'),separators=(',',':')); print(S.size,os.path.getsize(G+'beasts2.png'))

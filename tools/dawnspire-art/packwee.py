# Every small fight figure, every act, into sheets: python3 packwee.py [names]. Writes assets/img/game/wee-*.png and the wee/ entries in atlas.json
import sys,json,os; from multiprocessing import Pool
import wee,big,small,tall,plain,boss3,newfoes,newbosses,wardens,demon3; from exact import *; from clay import fall as falls
G='/home/claude/benemdon.github.io/assets/img/game/'
FOE=dict(idle=4,wind=2,attack=4,hurt=2,trick=3); US=dict(idle=4,attack=4,hurt=2)
ours=dict(hedgehog='s_bramblehog',cat='s_sphinx',imp='candle',flame='flame',gnome='s_cairnling',firefly='s_sprite',bat='s_duskwing',snowman='ice',cloud='s_whelp',squire='s_hollowsquire',gargoyle='s_gargoyle',bear='beast1'); ours['bear-1']='beast0'; ours['bear-3']='beast2'
foes={'vulture':'s_vulture','dune-ogre':'ogre','teapot-crab':'s_crab','sand-golem':'s_sandgolem','jelly':'s_jelly','cave-wolf':'s_cavewolf','deadwood':'deadwood','toadstool':'s_toad','wood-wolf':'s_woodwolf','halberdier':'s_halberd','storm-crow':'crow','torchbearer':'goblin','paperwork':'s_paper','snuffer':'s_snuffer','boiler-golem':'s_boiler','echo':'s_echo','long-shadow':'s_shadow','night-watch':'s_nightwatch','lamp-moths':'s_moths','leftover':'s_leftover','skeleton':'skel','skeleton-club':'skelclub'}
# the newer ones, a sheet for each part of the country, so a phone only fetches the ones it's about to meet
WHERE=dict(seaside=['hermit','sailor'],desert=['eel','beetle','ball','ball-2','ball-3'],forest=['stag','acorns'],field=['hayboar','hive','bee'],halls=['armour','mirror'],cellars=['barrel','ratking'],temples=['scree','mossback','idol','menhir']); NF=lambda k:'n_'+{'ball':'ball1'}.get(k,k.replace('-',''))
# the tower's: ax and ay by hand, because arms go a long way out
ROBOTS={'sweeper':(80,115),'lamplighter':(92,143),'bellringer':(56,89),'doorkeeper':(122,143)}; LAST={'firstwarden':(166,206),'gloam':(94,146),'wreck':(166,206)}; AT_={**ROBOTS,**LAST,'becalyn':(134,199)}
bosses={'landlord':('landlord',{**FOE,'ult':4,'indoors':2}),'tangle':('tangle',{**FOE,'ult':4}),'captain':('captain',{**FOE,'ult':4}),'undertow':('undertow',{**FOE,'ult':4}),'umber':('umber',{**FOE,'ult':4,'open':4,'dark':4}),'pond-man':('pondman',FOE)}
# the second lot of bosses, two or three to a sheet
NEWB=dict(bossdesert=['asker','twokings','twoking'],bossfield=['strawking','mill'],bosscastle=['bookwyrm','cellarmother','egg','hatchling']); MORE={'twokings':dict(fall=4,rise=4),'twoking':dict(fall=4,rise=4),'bookwyrm':dict(ult=4),'mill':dict(idle=12),'egg':dict(idle=4),'hatchling':dict(idle=4)}
EXTRA={'eel':dict(up=4),'sand-golem':dict(sleep=2),'boiler-golem':dict(sleep=2),'vulture':dict(up=4),'storm-crow':dict(up=4),'lamp-moths':dict(up=4),'paperwork':dict(up=4),'jelly':dict(split=3)}
JOB=[('ours',k,v,US) for k,v in ours.items()]+[('foes',k,v,{**FOE,**EXTRA.get(k,{})}) for k,v in foes.items()]+[(g_,k,NF(k),{**FOE,**EXTRA.get(k,{})}) for g_,l_ in WHERE.items() for k in l_]+[('boss',k,*v) for k,v in bosses.items()]+[(g_,k,'b_'+k,{**FOE,'idle':6,**MORE.get(k,{})}) for g_,l_ in NEWB.items() for k in l_]+[('robots',k,'w_'+k,{**FOE,'idle':6}) for k in ROBOTS]+[('last','firstwarden','w_first',{**FOE,'idle':6,'ult':4,'fall':14}),('last','gloam','w_gloam',{**FOE,'idle':6,'ult':4,'climb':3}),('last','wreck','w_wreck',dict(idle=1,back=1,front=1))]+[('her','becalyn','w_becalyn',demon3.ACTS)]+[('ours','hero-'+w,w,{a:len(p) for a,p in tall.POSES.items()}) for w in('her','him')]
CACHE='/tmp/weecache/'
def one(j):
    # figures named on the command line are drawn again, the rest come from last time
    f=CACHE+f'{j[1]}_{j[4]}_{j[5]}.png'
    if os.path.exists(f) and not(j[1] in sys.argv[1:] or 'all' in sys.argv): return Image.open(f).convert('RGBA')
    im=draw(j)
    if j[4]=='up' and j[1]!='eel': # off the ground: the shadow stays where it was, smaller
        a=np.asarray(im).copy(); f_=a[...,3]==255; top=np.nonzero(f_.any(1))[0][0]; up_=min(top,11+[0,2,3,1][j[5]%4]); b=np.zeros_like(a); s_=(a[...,3]>0)&~f_; ys,xs=np.nonzero(s_); c=xs.mean(); k_=np.abs(np.arange(a.shape[1])-c)<(xs.max()-xs.min())*.34; b[s_&k_]=a[s_&k_]; b[:a.shape[0]-up_][f_[up_:]]=a[up_:][f_[up_:]]; im=Image.fromarray(b)
    os.makedirs(CACHE,exist_ok=True); im.save(f); return im
def draw(j):
    g,name,fn,acts,act,i,n=j
    if name.startswith('hero-'): return tall.frame(fn,act,i,room=18)
    ph=i/n
    if fn=='w_becalyn': return demon3.frame(act,i,n)
    if fn=='w_wreck': return wardens.wreck(act=='front').im()
    if fn=='w_first' and act=='fall': return wardens.first(0,'idle',(i+1)/n).im()
    if fn[:2]=='w_': return getattr(wardens,fn[2:])(ph,act).im()
    if fn=='umber' and act=='dark': return big.umber(ph,'open',coat='dark').im()
    if fn in('ogre','deadwood','landlord','captain','undertow','umber','pondman'): return big.im(fn,ph,act)
    if fn[:2]=='b_': return newbosses.ALL[fn[2:]](ph,act).im()
    return getattr(newfoes if fn.startswith('n_') else wee,fn)(ph,act).im()
if __name__=='__main__':
    J=[(g,n,f,A,a,i,c) for g,n,f,A in JOB for a,c in A.items() for i in range(c)]
    with Pool(4) as p: I=p.map(one,J,chunksize=4)
    R={}
    for j,im in zip(J,I): R.setdefault(j[1],{}).setdefault(j[4],[]).append(im)
    at=json.load(open(G+'atlas.json')); at={k:v for k,v in at.items() if not k.startswith('wee/')}
    for g in('ours','foes',*WHERE,'boss',*NEWB,'robots','last','her'):
        F=[];M=[]
        for gg,n,fn,A in JOB:
            if gg!=g: continue
            r=R[n]; hero=n.startswith('hero-')
            if not hero and 'fall' not in r and 'hurt' in r: r['fall']=falls(r['hurt'][0])
            if n.startswith('skeleton'): r['rise']=[*r['fall'][::-1][:4],r['hurt'][0]]
            acts={}; s0=len(F)
            size=(max(i.width for a in r.values() for i in a),max(i.height for a in r.values() for i in a))
            for a,L in r.items(): acts[a]=[len(F)-s0,len(L)]+([10] if n=='firstwarden' and a=='fall' else [5] if n=='becalyn' and a in('idle','pull','shut') else [6] if n=='mill' and a=='idle' else [4] if n=='becalyn' and a=='fold' else [7] if a=='grow' else []); F+=L
            idle=np.asarray(r['idle'][0])[...,3]; ys=np.nonzero((idle==255).any(1))[0]; foot=6 if g=='boss' else 5
            foot={'pond-man':15,'undertow':14,'dune-ogre':None,'deadwood':None}.get(n,9 if (g=='boss' and n!='tangle') or (g in NEWB and n not in('egg','hatchling')) else 6 if n=='tangle' or fn[:2] in('s_','n_','b_') else 5); w,h=r['idle'][0].size
            ay=h-foot if foot else ys[-1]; ax=w//2 if foot else {'dune-ogre':104,'deadwood':78}[n]*w//{'dune-ogre':196,'deadwood':156}[n]
            if hero: ax,ay=w//2-1,62
            if n in AT_: ax,ay=AT_[n]
            M.append((n,w,h,ax,int(ay),acts,s0,len(F),dict(tall=int(ys[-1]-ys[0]+1))))
        S,q=trimpack(F,1024); savep(S,G+f'wee-{g}.png'); print(g,len(F),S.size,os.path.getsize(G+f'wee-{g}.png'))
        for n,w,h,ax,ay,acts,a,b,x in M: at['wee/'+n]=dict(s='wee-'+g,w=w,h=h,ax=ax,ay=ay,f=b-a,k='b',acts=acts,q=q[a:b]); print(n,w,h,ay,x['tall'],end=' | ')
    P=Image.new('RGBA',(18*len(plain.I),18)); [P.paste(plain.im(n),(i*18,0)) for i,n in enumerate(plain.I)]; savep(P,G+'wee-plain.png')
    for i,n in enumerate(plain.I): at['plain/'+n]=dict(s='wee-plain',x=i*18,y=0,w=18,h=18,ax=9,ay=16,f=1,k='s')
    Q=Image.open('signs7.png').convert('RGBA'); savep(Q,G+'wee-signs.png')
    for i,n in enumerate(('crush','pierce','fire','ice','lightning','dark','growth')): at['sign/'+n]=dict(s='wee-signs',x=i*22,y=0,w=22,h=22,ax=11,ay=20,f=1,k='s')
    json.dump(at,open(G+'atlas.json','w'),separators=(',',':'))

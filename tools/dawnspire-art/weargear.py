# What the hero wears in fights: each thing drawn on her and on him in every pose, and only the dots it changes kept.
import sys,json; from multiprocessing import Pool
import tall; from exact import *; from clay import fall as falls
G='/home/claude/benemdon.github.io/assets/img/game/'; ROOM=18
WEAR=('hat','crown','veil','cloak','bramble-cape','moth-cape','gloves','odd-gloves','slippers','torch')
ORDER=[(a,len(p)) for a,p in tall.POSES.items()]
def body(j): who,g=j; r={a:[tall.frame(who,a,i,gear=g,room=ROOM) for i in range(n)] for a,n in ORDER}; return [f for a in r.values() for f in a]
def only(full,bare):
    A,B=np.asarray(full).copy(),np.asarray(bare); same=(A==B).all(2); A[same]=0; A[(A[...,3]<255)]=0; return Image.fromarray(A)
def main():
    J=[(w,g) for w in('her','him') for g in(None,)+WEAR]
    with Pool(4) as p: R=dict(zip(J,p.map(body,J,chunksize=1)))
    F=[];M=[]
    for w in('her','him'):
        for g in WEAR: s=len(F); F+=[only(a,b) for a,b in zip(R[w,g],R[w,None])]; M.append((w+'-'+g,s,len(F)))
    S,q=trimpack(F,512); savep(S,G+'wee-gear.png'); print(S.size)
    at=json.load(open(G+'atlas.json')); at={k:v for k,v in at.items() if not k.startswith('wee-gear/')}; W,H=F[0].size; e=at['wee/hero-her']
    for n,a,b in M: at['wee-gear/'+n]=dict(s='wee-gear',w=W,h=H,ax=e['ax'],ay=e['ay'],f=b-a,k='b',acts=e['acts'],q=q[a:b])
    json.dump(at,open(G+'atlas.json','w'),separators=(',',':')); print(W,H,e['w'],e['h'])
if __name__=='__main__': main()

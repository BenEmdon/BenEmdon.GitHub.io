exec(open('/home/claude/work/mk2.py').read().split("if __name__")[0]); exec(open('/home/claude/work/hand.py').read())
def setup(P,I):
    for k,h in I.items():
        c=hx(h)[0]
        if not (P.c==c).all(1).any(): P.c=np.vstack([P.c,c]);P.f=np.append(P.f,'X')
    P.L=tolab(P.c)*WL
    return {k:int(np.where((P.c==hx(h)[0]).all(1))[0][0]) for k,h in I.items()}
K=setup(FACE,INKF)
def patch(q,p,K=K):
    q=q.copy()
    for j,(x,t) in p.items():
        for i,c in enumerate(t):
            if c!='.': q[abs(j),x+i]=K[c]
    return q
fq=[patch(q,p) for q,p in zip(fq,FACES)]
def at(x,y,rows): return {y+j:(x,r) for j,r in enumerate(rows)}
def jewels(q,s):
    for a,p in((0,CLIP),(2,DROP),(4,WEE)): q=patch(q,at(s[a],s[a+1],p))
    return q
def nored(q,P,y,x0,x1):
    for j,i in zip(*np.where(P.f[q]=='R')):
        if q[j,i]>=0 and j>y and (i<x0 or i>x1):
            k=np.where(P.f=='H')[0]; q[j,i]=k[np.abs(P.L[k,0]-P.L[q[j,i],0]).argmin()]
    return q
fq=[nored(jewels(q,s),FACE,40,22,72) for q,s in zip(fq,SPOT)]
fq[2:]=[np.pad(q,((0,0),(0,1)),constant_values=-1)[:,1:] for q in fq[2:]]
if __name__=='__main__':
    show([pic2(q,FACE) for q in fq],4,D+'f.png')
    src=Image.open('src.jpg'); S=161/92
    o=Image.new('RGB',(1300,2*500))
    for i,x in enumerate((5,161,322,481)):
        a=src.crop((round(x+20*S),round(227+20*S),round(x+70*S),round(227+60*S))).resize((320,256),0)
        b=pic2(fq[i],FACE).crop((20,20,70,60)).resize((300*2,240*2),0) 
        a=src.crop((round(x+20*S),round(227+20*S),round(x+70*S),round(227+60*S))).resize((300,240),0)
        b=pic2(fq[i],FACE).crop((20,20,70,60)).resize((300,240),0).convert('RGB')
        o.paste(a.resize((320,256),0),(i*325,0)); o.paste(b.resize((320,256),0),(i*325,260))
    for i in range(3):
        q=[patch(fq[0],TALK[0]),patch(fq[0],TALK[1]),patch(fq[0],BLINK)][i]
        o.paste(pic2(q,FACE).crop((20,20,70,60)).resize((400,320),0).convert('RGB'),(i*410,530))
    o.save(D+'fz.png')

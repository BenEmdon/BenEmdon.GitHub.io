exec(open('/home/claude/work/faces.py').read().rsplit("if __name__",1)[0])
KB=setup(BODY,INKB)
OFF=[(0,0),(1,0),(1,0),(4,13)]
def face2(q,k,*ps):
    for p in ps: q=patch(q,moved(p,*OFF[k]),KB)
    return q
def nored2(q,k):
    y=OFF[k][1]
    for j,i in zip(*np.where(BODY.f[q]=='R')):
        if q[j,i]<0: continue
        j2=j-y
        fam='H' if (j2<28 or (j2<70 and (i<26 or i>50+OFF[k][0]))) else 'L' if j2>97 else None
        if fam: f=np.where(BODY.f==fam)[0]; q[j,i]=f[np.abs(BODY.L[f,0]-BODY.L[q[j,i],0]).argmin()]
    return q
bq=[face2(nored2(q,k),k,EYES,REST,EAR,PIN) for k,q in enumerate(bq)]
if __name__=='__main__':
    show([pic2(q,BODY) for q in bq],5,D+'b.png')
    ims=[]; B=295.5/152
    src=Image.open('src.jpg')
    o=Image.new('RGB',(1680,880))
    for i,(x,y) in enumerate([(16,461),(160,461),(306,461),(452,435)]):
        a,b=OFF[i]; bx=(18+a,b,60+a,40+b)
        o.paste(src.crop(tuple(round(v) for v in(x+bx[0]*B,y+bx[1]*B,x+bx[2]*B,y+bx[3]*B))).resize((420,400),0),(i*420,0))
        o.paste(pic2(bq[i],BODY).crop(bx).resize((420,400),0).convert('RGB'),(i*420,410))
    o.save(D+'bz.png')

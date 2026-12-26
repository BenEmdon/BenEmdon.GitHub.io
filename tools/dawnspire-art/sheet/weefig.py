exec(open('/home/claude/work/small.py').read().rsplit("if __name__",1)[0])
KW=setup(BODY,{'k':'240c07','d':'401b0e','1':'fbe49c','2':'f6d380','3':'f2c169','4':'d3954b','5':'a45e30','6':'8e4c28','s':'f3c18a','S':'f9d2a0','r':'e4a072','t':'d3855b','z':'c99838','i':'f8e8a0','v':'85541a','L':'bc694a','o':'c07a24','w':'fbeedd'})
HEAD=['....5445...','..54322345.','.z432123235','dv432sss235','6643sssss35','rr43kSSkS35','.r43oSSoS35','.543SSSSr35','..44SSLSr4.','..454rsr54.']
LAMP=['dzzd','diiv','diiv','dzzd']
UPL=['..rr','..sr','..dd','.dzzd','.diid','.diid','.dzzd']
def clean(q): 
    q=q.copy(); q[(BODY.f[q]=='X')&(q>=0)]=int(np.where((BODY.c==hx('f6d599')[0]).all(1))[0][0]); return q
def get(k): return clean(small(k,42,3)[:,::-1])
def pad(q,l,t,r,b): return np.pad(q,((t,b),(l,r)),constant_values=-1)
def wee(k):
    q=pad(tidy(get(k),BODY.c,thr=.1,rounds=3),2,2,8,0)
    hy,hx0=[(0,0),(-1,0),(0,0),(3,0)][k]
    # old head off, new head on
    y,x=1+2+hy,5+2+hx0
    t=q[:y+9]; sel=np.zeros_like(q,bool); sel[:y+9,x:x+11]=1; q[sel]=-1
    q=patch(q,at(x,y,HEAD),KW)
    if k<3: q=patch(q,at([16,16,16][k],[24,23,24][k],LAMP),KW)
    else:
        q[4:12,21:]=-1; q[:,22:][:16]=-1
        q=patch(q,at(20,1,['.rs.','.rs.','.dd.','dzzd','diid','diid','dzzd']),KW); q=patch(q,{4:(19,'rs'),5:(19,'sr'),6:(18,'rs'),7:(18,'sr'),8:(18,'st'),9:(17,'ssr'),10:(17,'rs'),11:(17,'tr'),12:(17,'1SS'),13:(16,'S1SS'),14:(16,'SSS'),15:(16,'S1S'),16:(16,'SS')},KW)
    return q
if __name__=='__main__':
    ims=[pic2(wee(k),BODY) for k in range(4)]
    show(ims,9,D+'w.png'); show([pic2(get(3),BODY)],9,D+'w3.png')

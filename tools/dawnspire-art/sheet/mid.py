exec(open('/home/claude/work/weefig.py').read().rsplit("if __name__",1)[0])
def mid(k):
    f=fb(k); q0=raw(f's3_{k}_76',None,0,0,0,0,0); o,c=q0
    q=index2(o,c>=.5,BODY,edge=1,force=lambda j,i:f(j*2-3,i*2+(24 if k<3 else 14)))
    q=nored2_s(tidy(q,BODY.c,rounds=1)); return q
def nored2_s(q):
    return q
small(0,76,3)
if __name__=='__main__':
    ruled(pic2(mid(0),BODY).crop((0,0,64,30)),20,0,0).save(D+'m.png')

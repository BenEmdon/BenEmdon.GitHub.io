exec(open('/home/claude/work/bodies.py').read().rsplit("if __name__",1)[0])
R1=[(1,40,28,114,218),(2,198,29,276,217),(3,362,29,440,217),(4,516,32,608,218)]
def small(k,tall,row=1,box=None):
    if row==1: l,x0,y0,x1,y1=R1[k]; full=187.5
    else: l,x0,y0,x1,y1=[(10,40,462,158,758),(12,185,463,304,758),(11,332,462,450,758),(9,468,437,603,758)][k]; full=295.5
    s=full/tall; w=int((x1-x0)/s)+4; h=int((y1-y0)/s)+3
    o,c=raw(f's{row}_{k}_{tall}',[l],x0-1.5*s,y1-(h-1)*s,s,w,h)
    q=index2(o,c>=.5,BODY,edge=1,force=lambda j,i:None)
    return tidy(q,BODY.c,rounds=1)
if __name__=='__main__':
    show([pic2(small(k,42),BODY) for k in range(4)]+[pic2(small(k,42,3),BODY) for k in range(4)],7,D+'s42.png')
    show([pic2(small(0,t),BODY) for t in(60,76,94)]+[pic2(small(0,t,3),BODY) for t in(60,76,94)],5,D+'s60.png')

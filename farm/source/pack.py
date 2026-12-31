import sys,struct,json,gzip,base64,time
from beings import *;import world,quiet,soft
def enc(m):
    v=m['v'];lo=v.min(0);sz=float((v.max(0)-lo).max());n=len(v);a=np.zeros(n,dtype=[('p','<u2',3),('w','u1'),('ao','u1'),('n','i1',3),('m','u1'),('c','u1',3),('b','u1')])
    a['p']=np.round((v-lo)/sz*65535);a['w']=np.round(m['b'][:,2]*255);a['ao']=np.round(m['ao']*255);a['n']=np.round(m['n']*127);a['m']=m['m'];a['c']=np.round(np.clip(m['c'],0,1)*255);a['b']=(m['b'][:,0]+m['b'][:,1]*16).astype(int)
    i=m['i'].astype('<u4' if n>65535 else '<u2');return a.tobytes(),i.tobytes(),dict(n=n,t=int(i.size),lo=[round(float(x),4) for x in lo],s=round(sz,5),w=i.itemsize)
def reorder(m):
    """put vertices in the order the triangles use them, so the file squeezes and the phone draws faster"""
    i=m['i'].ravel();u,f=np.unique(i,return_index=True);o=u[np.argsort(f)];r=np.full(len(m['v']),-1);r[o]=np.arange(len(o));return {**{k:m[k][o] for k in('v','n','c','ao','b','m')},'i':r[m['i']]}
def pack(st):
    M=[]
    for w,nm in(('F','girl'),('M','boy')):m,J,D,P=(soft.human3(w) if st=='anime' else human(st,w));M.append((nm,m,J,D,P))
    A_=animals(st)
    if st=='anime':
        import hollow,wilds;A_.update(hollow.tiels());A_.update(wilds.beasts())
    for k,(m,J,D,P) in A_.items():M.append((k,m,J,D,P))
    for k,m in world.allw(st).items():M.append((k,m,[(0,0,0),(0,0,0)] if k=='sail' else [(0,1.60,0)],[],[-1,0]) if k in('sail','swingseat') else (k,m,None,None,None))
    H=[];body=b''
    for nm,m,J,D,P in M:
        a,i,h=enc(reorder(m));h['k']=nm;h['o']=len(body);body+=a+i+b'\0'*(-len(a+i)%4)
        if J:h['J']=[[round(float(x),4) for x in j] for j in J];h['P']=P;h['D']=[[k,[round(float(x),4) for x in c],[round(float(x),4) for x in s]] for k,c,s in D]
        H.append(h)
    j=json.dumps(H,separators=(',',':')).encode();j+=b' '*(-len(j)%4);raw_=struct.pack('<I',len(j))+j+body;z=gzip.compress(raw_,9);open(f'{st}.bin','wb').write(z)
    print(st,sum(len(m['i']) for _,m,*_ in M),len(raw_)//1024,'KB raw',len(z)//1024,'KB packed',{h['k']:h['n'] for h in H},flush=True)
if __name__=='__main__':
    t=time.time()
    for s in sys.argv[1:] or ST:pack(s)
    print(round(time.time()-t),'s')

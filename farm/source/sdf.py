"""A small sculpting kit: soft shapes that melt together, turned into meshes with colours, soft shadows and bones."""
import numpy as np
from skimage.measure import marching_cubes
def rot(e):
    x,y,z=e;cx,sx,cy,sy,cz,sz=np.cos(x),np.sin(x),np.cos(y),np.sin(y),np.cos(z),np.sin(z)
    X=np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]]);Y=np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]]);Z=np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]]);return Y@X@Z
class Pr:
    def __init__(s,f,lo,hi,bone=0):s.f=f;s.lo=np.array(lo,float);s.hi=np.array(hi,float);s.bone=bone
def E(c,r,e=(0,0,0),b=0):
    c=np.array(c,float);r=np.array(r if hasattr(r,'__len__') else (r,)*3,float);R=rot(e)
    def f(P):
        q=(P-c)@R;k0=np.linalg.norm(q/r,axis=1);k1=np.linalg.norm(q/(r*r),axis=1);return np.where(k0<1e-4,-r.min(),k0*(k0-1)/np.maximum(k1,1e-6))
    m=r.max();return Pr(f,c-m,c+m,b)
def C(a,bb,ra,rb=None,b=0):
    a=np.array(a,float);q=np.array(bb,float);rb=ra if rb is None else rb;d=q-a;L=d@d
    def f(P):
        t=np.clip((P-a)@d/L,0,1);return np.linalg.norm(P-a-t[:,None]*d,axis=1)-(ra+(rb-ra)*t)
    m=max(ra,rb);return Pr(f,np.minimum(a,q)-m,np.maximum(a,q)+m,b)
def B(c,h,rd=.02,e=(0,0,0),b=0):
    c=np.array(c,float);h=np.array(h,float);R=rot(e)
    def f(P):
        q=np.abs((P-c)@R)-h+rd;return np.linalg.norm(np.maximum(q,0),axis=1)+np.minimum(q.max(axis=1),0)-rd
    m=np.linalg.norm(h);return Pr(f,c-m,c+m,b)
def Cy(c,r,h,rd=.02,e=(0,0,0),b=0,r2=None):
    """upright cylinder or cone, half height h"""
    c=np.array(c,float);R=rot(e);r2=r if r2 is None else r2
    def f(P):
        q=(P-c)@R;l=np.hypot(q[:,0],q[:,2]);t=np.clip((q[:,1]+h)/(2*h),0,1);rr=r+(r2-r)*t;dx=(l-rr+rd)*(2*h/np.hypot(2*h,r-r2));dy=np.abs(q[:,1])-h+rd;return np.hypot(np.maximum(dx,0),np.maximum(dy,0))+np.minimum(np.maximum(dx,dy),0)-rd
    m=np.hypot(max(r,r2),h);return Pr(f,c-m,c+m,b)
def T(c,R0,r,e=(0,0,0),b=0,sy=1):
    c=np.array(c,float);R=rot(e)
    def f(P):
        q=(P-c)@R;return np.hypot(np.hypot(q[:,0],q[:,2])-R0,q[:,1]/sy)-r
    m=R0+r*max(1,sy);return Pr(f,c-m,c+m,b)
def tube(pts,ra,rb,b=0,n=8):
    """a tapered strand through the points"""
    P=np.array(pts,float);t=np.linspace(0,len(P)-1,n+1);o=[]
    def at(u):
        i=min(int(u),len(P)-2);k=u-i;g=lambda j:P[min(max(j,0),len(P)-1)];a,q,c,d=g(i-1),g(i),g(i+1),g(i+2);return .5*(2*q+(c-a)*k+(2*a-5*q+4*c-d)*k*k+(3*q-a-3*c+d)*k**3)
    Q=[at(u) for u in t]
    for i in range(n):o.append(C(Q[i],Q[i+1],ra+(rb-ra)*i/n,ra+(rb-ra)*(i+1)/n,b))
    return o
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def hexc(c):
    c=c.lstrip('#');return np.array([int(c[i:i+2],16) for i in(0,2,4)],float)/255
MATS=dict(plain=0,skin=1,hair=2,cloth=3,leaf=4,wood=5,fur=6,face=7,stone=8,glass=9,shine=10,wool=11,brick=12)
class G:
    """one coloured piece. pr melt together with k; cut is carved out; bump(P) pushes the surface."""
    def __init__(s,col,pr,k=.03,mat='plain',res=.02,cut=(),ck=.02,bump=None,col2=None,paint=None,wt=None):
        s.wt=wt
        s.col=col;s.pr=pr;s.k=k;s.mat=mat;s.res=res;s.cut=cut;s.ck=ck;s.bump=bump;s.col2=col2;s.paint=paint
    def f(s,P):
        d=None
        for p in s.pr:
            v=p.f(P);d=v if d is None else (smin(d,v,s.k) if s.k>0 else np.minimum(d,v))
        for p in s.cut:d=-smin(-d,p.f(P),s.ck)
        if s.bump is not None:d=d+s.bump(P)
        return d
    def bones(s,P):
        if s.wt is not None:return s.wt(P)
        D=np.stack([p.f(P) for p in s.pr],1);b=np.array([p.bone for p in s.pr]);u=np.unique(b)
        W=np.stack([np.exp(-np.maximum(D[:,b==i].min(1),0)/max(s.k,.012)*2.2) for i in u],1);W/=W.sum(1,keepdims=True)
        o=np.argsort(-W,1);a=u[o[:,0]];c=u[o[:,1]] if len(u)>1 else a;w0=np.take_along_axis(W,o[:,:1],1)[:,0];w1=np.take_along_axis(W,o[:,1:2],1)[:,0] if len(u)>1 else np.zeros(len(P))
        return a,c,w0/(w0+w1)
RK=[1.]
def mesh(groups,ao=1,aor=.16):
    if RK[0]!=1:
        for g in groups:g.res*=RK[0]
    V=[];N=[];Co=[];A=[];Bn=[];M=[];I=[];off=0
    allf=lambda P:np.min(np.stack([g.f(P) for g in groups],0),0)
    for g in groups:
        lo=np.min([p.lo for p in g.pr],0)-g.res*3;hi=np.max([p.hi for p in g.pr],0)+g.res*3;n=np.ceil((hi-lo)/g.res).astype(int)+1
        ax=[lo[i]+np.arange(n[i])*g.res for i in range(3)];Q=np.stack(np.meshgrid(*ax,indexing='ij'),-1).reshape(-1,3)
        d=np.concatenate([g.f(q) for q in np.array_split(Q,max(1,len(Q)//200000))]).reshape(n)
        if d.min()>0:continue
        v,t,_,_=marching_cubes(d,0,spacing=(g.res,)*3);v=v+lo
        def grad(v,e=g.res*.35):
            o=np.zeros_like(v)
            for i in range(3):
                h=np.zeros(3);h[i]=e;o[:,i]=g.f(v+h)-g.f(v-h)
            return o/(2*e)
        for _ in range(3):
            q=grad(v);l=np.maximum((q*q).sum(1),.15);v=v-q*np.clip(g.f(v)/l,-g.res,g.res)[:,None]
        nn=grad(v);nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-6)
        # thin slivers go away
        e=[np.linalg.norm(v[t[:,i]]-v[t[:,(i+1)%3]],axis=1) for i in range(3)];t=t[np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]).__pow__(2).sum(1)>1e-14]
        # face the right way
        fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);
        if (fn*nn[t[:,0]]).sum()<0:t=t[:,[0,2,1]]
        o=np.ones(len(v))
        if ao:
            s=np.zeros(len(v))
            for i,h in enumerate((.2,.45,.75,1.0)):
                h*=aor;s+=np.clip(h-allf(v+nn*h),0,None)/h*(.85**i)
            o=np.clip(1-s*.36*ao,.12,1)
        c=np.tile(hexc(g.col),(len(v),1))
        if g.col2 is not None:
            y=(v[:,1]-v[:,1].min())/max(np.ptp(v[:,1]),1e-6);c=c*(1-y[:,None])+hexc(g.col2)*y[:,None]
        if g.paint is not None:c=g.paint(v,nn,c)
        V.append(v);N.append(nn);Co.append(np.clip(c,0,1));A.append(o);Bn.append(np.stack(g.bones(v),1));M.append(np.full(len(v),MATS[g.mat]));I.append(t+off);off+=len(v)
    return dict(v=np.concatenate(V),n=np.concatenate(N),c=np.concatenate(Co),ao=np.concatenate(A),b=np.concatenate(Bn),m=np.concatenate(M),i=np.concatenate(I))
def raw(v,n,c,i,m='leaf',ao=None):
    v=np.array(v,float);k=len(v);return dict(v=v,n=np.array(n,float),c=np.array(c,float),ao=np.ones(k) if ao is None else np.array(ao,float),b=np.tile([0.,0.,1.],(k,1)),m=np.full(k,MATS[m]),i=np.array(i))
def join(*ms):
    o={k:np.concatenate([m[k] for m in ms]) for k in('v','n','c','ao','b','m')};q=0;I=[]
    for m in ms:I.append(m['i']+q);q+=len(m['v'])
    o['i']=np.concatenate(I);return o

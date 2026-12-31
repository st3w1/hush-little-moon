"""Umbrellas, branches for birds, stone footings, a weathervane."""
from sdf import *
import world
from home import bx
from quiet import crown,dark
PI=np.pi
def umbrella(c1,c2,dots=None):
    """opens around its stick; the handle is at the origin, the tip points up"""
    p=world.W['anime'];V=[];N=[];K=[];I=[];n=8;m=6;q=5;R=.56;H=.215
    def pt(a,t,g):
        r=R*np.sin(t*PI/2*.98)/np.sin(PI/2*.98);y=H*np.cos(t*PI/2*.98)
        s=np.cos(g*PI)*.0;sc=1-.055*(1-(2*g-1)**2)*t**2;return np.array([np.sin(a)*r*sc,.80+y-.030*(1-(2*g-1)**2)*0+.030*(1-(2*g-1)**2)*t**3,np.cos(a)*r*sc])
    for i in range(n):
        for j in range(m):
            for k in range(q):
                P=[];
                for t,g in((j/m,k/q),((j+1)/m,k/q),((j+1)/m,(k+1)/q),(j/m,(k+1)/q)):P.append(pt((i+g)*2*PI/n,t,g))
                nn=np.cross(P[1]-P[0],P[3]-P[0]);
                if np.linalg.norm(nn)<1e-9:nn=np.cross(P[2]-P[1],P[3]-P[1])
                nn=nn/np.linalg.norm(nn);nn=nn if nn[1]>0 else -nn;sm_=[np.array([v[0]*1.1,.42,v[2]*1.1]) for v in P];sm_=[v/np.linalg.norm(v)*.75+nn*.25 for v in sm_]
                b=len(V);V+=P;N+=sm_;col=hexc(c2 if j>=m-1 else c1);col=col*(1-.05*(i%2));K+=[np.clip(col,0,1)]*4;I+=[(b,b+1,b+2),(b,b+2,b+3)]
    g=[G(p['wood2'],[C((0,-.04,0),(0,1.06,0),.0115)],mat='wood',res=.0085),G(p['wood'],tube([(0,.02,0),(0,-.075,0),(0,-.110,.022),(0,-.098,.052),(0,-.070,.058)],.0170,.0150,0,8),k=.004,mat='wood',res=.0090),G('#d9c79a',[C((0,1.005,0),(0,1.075,0),.017,.006)],mat='shine',res=.0075)]
    for i in range(n):a=i*2*PI/n;g.append(G('#cdbb95',[E((np.sin(a)*R,.803,np.cos(a)*R),(.0105,.0105,.0105))],mat='shine',res=.0070))
    if dots:
        for i in range(n):
            a=(i+.5)*2*PI/n;t=.62;P=pt(a,t,.5);P=pt((i+.5)*2*PI/n,t,.5);d=np.array([np.sin(a)*np.sin(t*1.5),np.cos(t*1.5)*.6+.2,np.cos(a)*np.sin(t*1.5)]);d/=np.linalg.norm(d);g.append(G(dots,[E(tuple(P+d*.003),(.034,.010,.034),(np.arctan2(np.hypot(d[0],d[2]),d[1]),a,0))],mat='cloth',res=.0085))
    return join(raw(V,N,K,I,'cloth',[.95]*len(V)),mesh(g,aor=.05))
def sky():
    p=world.W['anime'];o={}
    o['umbrella']=umbrella(p['red'],'#f3e8da','#f6eee2');o['umbrella2']=umbrella('#efe4d2',p['red'])
    # a branch to sit on: the bird's feet are at the origin, the trunk is towards -z
    def branch(c0,c1,c2,n,sz,nd=False):
        tr=tube([(0,-.27,-1.30),(.03,-.13,-.80),(-.015,-.030,-.30),(0,-.013,.02),(.015,.012,.30)],.046,.011,0,9)+tube([(-.012,-.055,-.42),(.10,.03,-.24),(.17,.075,-.05)],.016,.006,0,4)+tube([(.0,-.012,.05),(-.085,.030,.19),(-.13,.065,.31)],.011,.005,0,4)
        a=mesh([G(p['bark'],tr,k=.012,mat='wood',res=.026,bump=lambda P:.003*np.sin(P[:,2]*60))],aor=.08)
        return join(a,crown([((.015,.035,.36),(.105,.050,.10)),((.18,.095,.0),(.095,.050,.10)),((-.145,.085,.36),(.090,.045,.085)),((.02,-.03,-.62),(.20,.13,.20))],n,sz,c0,c1,c2,3,'#fbf3f2' if c1==p['bloom'] else None,.16))
    o['twig_tree']=branch(dark(p['leaf'],(.70,.76,.82)),p['leaf'],p['leaf2'],190,.062);o['twig_cherry']=branch(dark(p['bloom'],(.87,.77,.84)),p['bloom'],p['bloom2'],200,.058);o['twig_pine']=branch(dark(p['pine'],(.72,.80,.88)),p['pine'],p['pine2'],230,.058)
    # footings: what stands on a steep slope stands on these
    st=p['stone'];r=np.random.RandomState(3)
    def foot(w,d):
        g=[bx((0,-.022,0),(w+.03,.024,d+.03),'#c6c3b7','stone',.05)]
        for lv in range(7):
            y=-.105-.125*lv;x=-w-(lv%2)*.12
            while x<w-.02:
                l=.22+.12*r.rand();a,b=max(x,-w),min(x+l,w)
                if b-a>.05:
                    for s in(-1,1):g.append(bx(((a+b)/2,y,s*(d-.07+.010*r.rand())),((b-a)/2-.006,.057,.07),st,'stone',.16,int(r.rand()*999)))
                x+=l
            z=-d+.14
            while z<d-.16:
                l=.20+.10*r.rand();b=min(z+l,d-.14)
                for s in(-1,1):g.append(bx((s*(w-.07),y,(z+b)/2),(.07+.006*r.rand(),.057,(b-z)/2-.006),st,'stone',.16,int(r.rand()*999)))
                z+=l
        g.append(bx((0,-.50,0),(w-.03,.46,d-.03),dark(st,(.62,.62,.66)),'stone'));return join(*g)
    o['footL']=foot(.70,.40);o['footS']=foot(.42,.40)
    # the weathervane: a pole with an arrow and a small bird
    g=[G(st,[Cy((0,.05,0),.17,.07,.03)],mat='stone',res=.022),G(p['wood2'],[C((0,0,0),(0,1.62,0),.030,.022)],mat='wood',res=.020)]
    for a in(0,PI/2):g.append(G('#8c97a0',[C((-np.cos(a)*.19,1.36,np.sin(a)*.19),(np.cos(a)*.19,1.36,-np.sin(a)*.19),.009)],mat='shine',res=.0095));g+=[G('#8c97a0',[E((q*np.cos(a)*.20,1.36,-q*np.sin(a)*.20),.018)],mat='shine',res=.009) for q in(-1,1)]
    o['vane']=mesh(g,aor=.12)
    ar='#c4616b';o['vaneT']=mesh([G('#8c97a0',[C((0,-.10,0),(0,.10,0),.013)],mat='shine',res=.0095),G(ar,[C((0,0,-.27),(0,0,.27),.012),B((0,0,.29),(.010,.050,.050),.006,(PI/4,0,0)),B((0,.0,-.28),(.008,.070,.060),.006)],k=.004,mat='shine',res=.0095),G('#f3e8da',[E((0,.105,-.01),(.020,.050,.075),(-.25,0,0)),E((0,.165,.055),(.018,.030,.032)),*tube([(0,.11,-.07),(0,.15,-.13),(0,.20,-.15)],.024,.010,0,5)],k=.022,mat='plain',res=.0095),G(ar,[E((0,.198,.060),(.007,.018,.022))],mat='cloth',res=.007),G('#e0c481',[C((0,.163,.08),(0,.158,.103),.007,.003)],mat='shine',res=.005)],aor=.05)
    return o

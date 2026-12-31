"""Trees at every age, and simpler ones for the distance."""
from sdf import *
import world
from quiet import crown,mixc,dark
PI=np.pi
def leafy(kind,age):
    """age 1: a knee-high sapling. age 2: a slim young tree"""
    p=world.W['anime'];ap=kind=='tree';c1,c2=(p['leaf'],p['leaf2']) if ap else (p['bloom'],p['bloom2']);c0=dark(c1,(.70,.76,.82) if ap else (.87,.77,.84))
    if age==1:
        tr=tube([(0,-.06,0),(.015,.18,.01),(-.012,.36,0),(.006,.52,0)],.022,.010,0,6)+[C((0,.26,.005),(.085,.38,.03),.010,.006),C((-.005,.33,0),(-.085,.43,-.02),.009,.006)]
        bl=[((0,.60,0),(.13,.10,.12)),((.115,.42,.035),(.085,.060,.080)),((-.115,.47,-.025),(.080,.058,.075))];n,s=420,.052
        g=[G(p['bark'],tr,k=.02,mat='wood',res=.0125),G(p['wood'],[C((.075,-.08,-.03),(.070,.50,-.03),.011)],mat='wood',res=.0125),G('#c4616b',[T((.037,.30,-.012),.040,.007,(0,0,.1))],mat='cloth',res=.0085)]
    else:
        tr=tube([(0,-.1,0),(.03,.35,.01),(-.03,.75,0),(.02,1.15,0),(0,1.55,0)],.070,.024,0,8)
        for a,b in(((.0,.80),(.34,1.32,.05)),((-.02,.90),(-.34,1.40,.03)),((.0,1.0),(.05,1.45,.30))):
            a=np.array([a[0],a[1],0]);b=np.array(b);tr+=tube([a,(a+b)/2+np.array([0,-.05,0]),b],.030,.012,0,4)
        bl=[((0,1.66,0),(.36,.27,.34)),((-.36,1.44,.04),(.26,.18,.24)),((.36,1.38,.05),(.27,.19,.25)),((.06,1.46,.32),(.25,.17,.21)),((-.04,1.46,-.30),(.26,.18,.22))];n,s=1500,.078
        g=[G(p['bark'],tr,k=.03,mat='wood',res=.026)]
    a=mesh(g+[G(c0,[E(c,np.array(q)*.78) for c,q in bl],k=.03*age,mat='leaf',res=.028 if age==1 else .055)],aor=.2*age)
    return join(a,crown(bl,n,s,c0,c1,c2,7,None if ap else '#fbf3f2',.16))
def pine(age):
    p=world.W['anime'];H={1:.55,2:1.55}[age];L={1:3,2:6}[age];g=[G(p['bark'],[C((0,-.08,0),(0,H,0),.020*age+.006,.010)],mat='wood',res=.016*age+.004)];r=np.random.RandomState(3);V=[];N=[];K=[];I=[];AO=[];k=0;c0=dark(p['pine'],(.72,.80,.88))
    for i in range(L):
        t=i/L;R_=(.20 if age==1 else .52)*(1-t)**.85+.05;y=H*(.20+.74*t);h=H*.30/L*2.4;g.append(G(c0,[Cy((0,y+h*.35,0),R_*.60,h*.5,.01,r2=.02)],mat='leaf',res=.022*age+.004))
        for j in range(int((12 if age==1 else 24)*(1-t*.5))):
            a=r.uniform(0,2*PI);l=R_*r.uniform(.82,1.10);d=np.array([np.sin(a),0,np.cos(a)]);b=np.array([d[2],0,-d[0]]);w=(.050 if age==1 else .11)*(1-.4*t)*r.uniform(.8,1.2);q0=np.array([0,y+h*.9,0])+d*l*.16;q1=np.array([0,y+h*.25,0])+d*l*.66;q2=np.array([0,y-h*.30,0])+d*l;n=d*.62+np.array([0,.72,0]);u=r.uniform(-.12,.12)+.35+.5*t
            V+=[q0,q1-b*w,q2,q1+b*w];N+=[n]*4;K+=[np.clip(mixc(c0,p['pine'],p['pine2'],z),0,1) for z in(u-.28,u+.05,u+.42,u+.05)];AO+=[.6,.88,1,.88];I+=[(k,k+1,k+2),(k,k+2,k+3)];k+=4
    return join(mesh(g,aor=.15),raw(V,N,K,I,'leaf',AO))
def far(kind):
    """the grown tree with an eighth of the leaves, each larger: for trees you see from a distance"""
    import quiet;p=world.W['anime']
    if kind=='pine':
        g=[G(p['bark'],[C((0,-.1,0),(0,1.0,0),.105,.08)],mat='wood',res=.09)];c0=dark(p['pine'],(.78,.86,.92))
        for i in range(6):t=i/6;R_=.95*(1-t)**.85+.10;y=.60+t*2.0;g.append(G(c0,[Cy((0,y+.14,0),R_,.26,.03,r2=.06)],mat='leaf',res=.150,col2=p['pine2'],bump=lambda P:.05*np.sin(np.arctan2(P[:,0],P[:,2])*7+P[:,1]*5)))
        return mesh(g,aor=.35)
    keep=quiet.crown;q0=[]
    def thin(bl,n,size,*a):return keep(bl,n//9,size*2.5,*a)
    quiet.crown=thin;m0=quiet.mesh
    def coarse(g,**k):
        for x in g:x.res*=2.0 if x.mat!='leaf' else 1.35
        return m0(g,**k)
    quiet.mesh=coarse
    try:return quiet.tree2(kind)
    finally:quiet.crown=keep;quiet.mesh=m0
def ages():
    o={}
    for k in('tree','cherry'):o[k+'_1']=leafy(k,1);o[k+'_2']=leafy(k,2);o[k+'L']=far(k)
    o['pine_1']=pine(1);o['pine_2']=pine(2);o['pineL']=far('pine');return o

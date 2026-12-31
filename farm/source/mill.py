"""The windmill you can enter: floor with the machinery, four curved walls, everything above the ceiling, door, turning stone, wheat, sack; and what the mill and the oven make."""
from sdf import *
import sdf,world
from quiet import dark
from home import bx
from hollow import loaf,T_
PI=np.pi;FLO=.04;TOP=1.755;RI=.90
R=lambda y:1.10-.48*(y+1.2)/5.7
def curve(a0,a1,y0,y1,ro,ri,col,mat,v=0,seed=0,inn=None):
    """a piece of a round wall between two angles and two heights"""
    if a1-a0<1e-3 or y1-y0<1e-3:return None
    r=np.random.RandomState(seed);n=max(1,int(np.ceil((a1-a0)/.085)));A=np.linspace(a0,a1,n+1);V=[];N=[];K=[];I=[];c=np.clip(hexc(col)*(1+v*(r.rand()-.5)),0,1);ci=c if inn is None else hexc(inn)
    def quad(P,nn,cc,flip=0):
        k=len(V);V.extend(P);N.extend(nn);K.extend([cc]*4);I.extend([(k,k+1,k+2),(k,k+2,k+3)] if not flip else [(k,k+2,k+1),(k,k+3,k+2)])
    pt=lambda a,r_,y:(np.sin(a)*r_,y,np.cos(a)*r_);d=lambda a,s=1:(s*np.sin(a),0,s*np.cos(a))
    for a,b in zip(A[:-1],A[1:]):
        quad([pt(a,ro(y0),y0),pt(b,ro(y0),y0),pt(b,ro(y1),y1),pt(a,ro(y1),y1)],[d(a),d(b),d(b),d(a)],c)
        quad([pt(a,ri,y0),pt(b,ri,y0),pt(b,ri,y1),pt(a,ri,y1)],[d(a,-1),d(b,-1),d(b,-1),d(a,-1)],ci,1)
        quad([pt(a,ro(y1),y1),pt(b,ro(y1),y1),pt(b,ri,y1),pt(a,ri,y1)],[(0,1,0)]*4,ci);quad([pt(a,ro(y0),y0),pt(b,ro(y0),y0),pt(b,ri,y0),pt(a,ri,y0)],[(0,-1,0)]*4,ci,1)
    for a,s in((a0,-1),(a1,1)):
        t=(s*np.cos(a),0,-s*np.sin(a));quad([pt(a,ro(y0),y0),pt(a,ri,y0),pt(a,ri,y1),pt(a,ro(y1),y1)],[t]*4,ci,s>0)
    return raw(V,N,K,I,mat)
def grow_to(m,s):
    """brick runs around the wall only when the whole piece is tall, so one invisible point makes it tall"""
    y=m['v'][:,1].min()+s;k=raw([(0,y,0)]*3,[(0,1,0)]*3,[(1,1,1)]*3,[(0,1,2)],'plain');return join(m,k)
def mill3():
    p=world.W['anime'];o={};wd,w2,st=p['wood'],p['wood2'],p['stone'];inn='#efe7dc';plank='#a8998f'
    # ---- floor, foot of the tower, steps, machinery that stands still
    g=[G(st,[Cy((0,-.62,0),1.17,.64,.05,r2=1.06)],mat='brick',res=.080)]
    g.append(G(st,[B((0,-.30,1.42),(.44,.34,.24),.04),B((0,-.42,1.74),(.50,.34,.20),.04)],k=0,mat='stone',res=.036))
    z=-.30
    g+=[G(wd,[Cy((0,.20,z),.40,.17,.02)],mat='wood',res=.030,bump=lambda P:.010*(np.abs(np.sin(np.arctan2(P[:,0],P[:,2]-z)*9))<.10)),G(w2,[T((0,.10,z),.405,.016),T((0,.31,z),.405,.016)],k=0,mat='wood',res=.018),G('#cfc9c0',[Cy((0,.39,z),.355,.035,.012)],mat='stone',res=.026)]
    # the hopper on its frame
    for q in(-1,1):
        g.append(G(w2,[C((q*.36,FLO,z-.10),(q*.33,1.02,z-.10),.026),C((q*.36,FLO,z+.20),(q*.33,1.02,z+.20),.026)],k=0,mat='wood',res=.022))
    g+=[G(w2,[C((-.35,1.02,z-.10),(.35,1.02,z-.10),.024),C((-.35,1.02,z+.20),(.35,1.02,z+.20),.024)],k=0,mat='wood',res=.022)]
    g+=[G(wd,[Cy((0,.98,z+.05),.10,.20,.01,r2=.30)],mat='wood',res=.024,cut=[Cy((0,1.02,z+.05),.075,.20,.01,r2=.285)],ck=.004)]
    # the spout where the flour comes out
    g+=[G(wd,[B((.33,.30,z+.33),(.075,.018,.15),.008,(.45,.75,0))],mat='wood',res=.016)]
    # sacks and a scoop against the wall
    for x,y,zz,s in((-.60,.0,-.40,1.),(-.66,.0,-.10,.9),(-.61,.27,-.26,.85)):g+=[G('#e6dac6',[E((x,FLO+.14*s+y,zz),(.15*s,.16*s,.15*s)),E((x,FLO+.29*s+y,zz),(.06*s,.04*s,.06*s))],k=.05,mat='cloth',res=.024),G('#c4616b',[T((x,FLO+.262*s+y,zz),.052*s,.012)],mat='cloth',res=.012)]
    f=mesh(g,aor=.22);n=9;b=[]
    for i in range(n):
        x=-RI+(i+.5)*2*RI/n;h=np.sqrt(max(RI**2-(abs(x)-RI/n*.2)**2,.02));b.append(bx((x,FLO-.012,0),(RI/n-.004,.012,min(h,1.0)),plank,v=.12,seed=i))
    b.append(bx((0,FLO-.012,1.0),(.275,.012,.14),w2));o['mF']=join(f,*b)
    # ---- the round wall in four quarters
    DA=.285;WY=(.72,1.24);foot=lambda y:1.055-.022*(y+.3);wall=lambda y:R(y)
    ops={'S':[(0.,DA,FLO-.3,1.08,1)],'E':[(1.78,.21,*WY,0)],'N':[],'W':[(-1.45,.21,*WY,0)]}
    for k,mid in(('S',0),('E',PI/2),('N',PI),('W',-PI/2)):
        a0,a1=mid-PI/4,mid+PI/4;P=[]
        def slab(s0,s1,y0,y1):
            for a,b_,low in((y0,min(y1,.66),1),(max(y0,.66),y1,0)):
                if b_-a<1e-3 or s1-s0<1e-3:continue
                P.append(curve(s0,s1,a,b_,foot if low else wall,RI,st if low else p['wall'],'brick' if low else 'plain',inn='#cfc4b8' if low else inn))
        x=a0
        for s,h,ya,yb,door in ops[k]:
            slab(x,s-h,-.32,TOP)
            if not door:slab(s-h,s+h,-.32,ya)
            slab(s-h,s+h,yb,TOP);x=s+h;M_=rot((0,s,0));at=lambda u,y,z_:tuple(M_@np.array([u,y,z_]))
            if door:
                P.append(mesh([G(st,[B((0,.40,1.00),(.40,.80,.11),.03),Cy((0,1.18,1.00),.40,.11,.03,(PI/2,0,0))],k=.03,mat='stone',res=.032,cut=[B((0,.40,1.0),(.272,.68,.4),.005),B((0,-.9,1.0),(.8,.85,.4),.005)],ck=.006),
                    G(p['roof'],[B((q*.25,1.70,1.10),(.34,.030,.32),.02,(0,0,-q*.55)) for q in(-1,1)],k=.02,mat='cloth',res=.030,col2=p['roof2']),
                    G(w2,[C((.56,1.30,.94),(.56,1.34,1.22),.018)],mat='wood',res=.016),G(p['yel'],[E((.56,1.24,1.22),(.055,.075,.055))],mat='glass',res=.016)],aor=.2))
            else:
                y=(ya+yb)/2;hy=(yb-ya)/2;r_=.965;hw=np.sin(h)*r_
                P.append(mesh([G(w2,[C(at(q*hw,ya,r_),at(q*hw,yb,r_),.030) for q in(-1,1)]+[C(at(-hw,v,r_),at(hw,v,r_),.030) for v in(ya,yb)],k=0,mat='wood',res=.022),G(w2,[C(at(0,ya,r_),at(0,yb,r_),.013),C(at(-hw,y,r_),at(hw,y,r_),.013)],k=0,mat='wood',res=.015)],aor=.1))
        slab(x,a1,-.32,TOP);P.append(curve(a0,a1,.655,.70,lambda y:foot(y)+.015,RI,st,'stone'));P.append(curve(a0,a1,TOP-.05,TOP+.001,lambda y:R(y)+.02,RI-.03,w2,'wood'))
        o['m'+k]=grow_to(join(*[q for q in P if q is not None]),4.6)
    # ---- everything above: upper tower, balcony, ladder, cap
    g=[G(p['wall'],[Cy((0,3.13,0),R(1.76),1.37,.02,r2=.62)],mat='plain',res=.085)]
    la=.95;ca,sa=np.cos(la),np.sin(la);gap=B((sa*1.27,2.10,ca*1.27),(.21,.42,.20),.01,(0,la,0))
    g.append(G(p['wood'],[Cy((0,1.80,0),1.33,.038,.018)],mat='wood',res=.042,bump=lambda P:.010*(np.abs(np.sin(np.arctan2(P[:,0],P[:,2])*26))<.10)))
    for i in range(10):a=i*PI/5+.3;g.append(G(p['wood2'],[C((np.sin(a)*(R(1.0)+.0),1.05,np.cos(a)*(R(1.0)+.0)),(np.sin(a)*1.20,1.77,np.cos(a)*1.20),.034)],mat='wood',res=.030))
    g.append(G(p['wood'],[T((0,2.24,0),1.27,.026),T((0,2.03,0),1.27,.023)],k=.004,mat='wood',res=.026,cut=[gap],ck=.004))
    for i in range(18):
        a=i*PI/9+.02
        if abs(((a-la+PI)%(2*PI))-PI)<.165:continue
        g.append(G(p['wood'],[C((np.sin(a)*1.27,1.80,np.cos(a)*1.27),(np.sin(a)*1.27,2.26,np.cos(a)*1.27),.024)],mat='wood',res=.022))
    lx=lambda r,s,y:(sa*r+ca*s,y,ca*r-sa*s)
    for s in(-.17,.17):g.append(G(p['wood2'],[C(lx(1.62,s,-.9),lx(1.36,s,2.36),.030)],mat='wood',res=.024))
    for i in range(16):y=-.62+i*.165;r=1.62-.26*(y+.9)/3.26;g.append(G(p['wood'],[C(lx(r,-.17,y),lx(r,.17,y),.022)],mat='wood',res=.021))
    for a,y in((0,2.75),(0,3.55),(1.9,2.75),(-1.9,2.75)):
        r=R(y);M_=rot((0,a,0));at=lambda x,yy,z:tuple(M_@np.array([x,yy,z]))
        g.append(G(p['wood2'],[E(at(0,y,r-.02),(.20,.25,.075),(0,a,0))],mat='wood',res=.032));g.append(G(p['glass'],[E(at(0,y,r+.012),(.150,.198,.070),(0,a,0))],mat='glass',res=.030));g.append(G(p['wood2'],[C(at(0,y-.19,r+.075),at(0,y+.19,r+.075),.019),C(at(-.14,y,r+.075),at(.14,y,r+.075),.019)],k=.004,mat='wood',res=.019))
    g.append(G(p['roof'],[Cy((0,4.98,0),.84,.52,.05,r2=.05)],mat='cloth',res=.062,col2=p['roof2'],bump=lambda P:-.02*np.abs(np.sin(P[:,1]*14))));g.append(G(p['wood2'],[Cy((0,4.47,0),.87,.045,.02)],mat='wood',res=.052));g.append(G(p['wood2'],[C((0,4.45,.40),(0,4.45,1.42),.070)],mat='wood',res=.042))
    sdf.RK[0]=1.32;o['mR']=mesh(g,aor=.4);sdf.RK[0]=1.
    # ---- door, hinged at its left edge
    w=.53;g=[bx((w/2,.54,0),(w/2,.50,.020),p['door'])]
    for y in(.20,.88):g.append(bx((w/2,y,0),(w/2-.008,.030,.027),wd))
    for i in range(1,4):g.append(bx((w*i/4,.54,0),(.005,.49,.022),dark(p['door'],(.8,.8,.82))))
    g.append(bx((w-.06,.55,0),(.016,.016,.05),p['yel'],'shine'));o['mD']=join(*g)
    # ---- the stone that turns, with its shaft and wheel
    g=[G('#ddd6cb',[Cy((0,.475,0),.335,.045,.018)],mat='stone',res=.024,bump=lambda P:.010*(np.abs(np.sin(np.arctan2(P[:,0],P[:,2])*5))<.12)*(P[:,1]>.5)),G(w2,[Cy((0,1.15,0),.040,.64,.01)],mat='wood',res=.022),G(wd,[T((0,1.52,0),.27,.030)],mat='wood',res=.024)]
    for i in range(4):a=i*PI/2;g.append(G(wd,[C((0,1.52,0),(np.sin(a)*.26,1.52,np.cos(a)*.26),.022)],mat='wood',res=.020))
    for i in range(12):a=i*PI/6;g.append(G(w2,[C((np.sin(a)*.27,1.52,np.cos(a)*.27),(np.sin(a)*.32,1.52,np.cos(a)*.32),.016)],mat='wood',res=.014))
    o['xRun']=mesh(g,aor=.12)
    o['xHeap']=mesh([G(p['whe'],[E((0,0,0),(.27,.11,.27))],mat='plain',res=.022,bump=lambda P:.010*np.sin(P[:,0]*70)*np.sin(P[:,2]*66))],aor=.06)
    o['xSack']=mesh([G('#eadfcb',[E((0,.17,0),(.165,.175,.155))],mat='cloth',res=.020,cut=[B((0,.40,0),(.3,.10,.3),.01)],ck=.02),G('#fbf7ee',[E((0,.275,0),(.125,.055,.118))],mat='cloth',res=.016),G('#c4616b',[E((0,.15,.150),(.045,.045,.012))],mat='cloth',res=.012)],aor=.08)
    # ---- the fire in the oven
    o['xFire']=mesh([G('#f7d9a8',[E((q*.10,.0,0),(.075,.10+.03*(q==0),.05)) for q in(-1,0,1)],k=.03,mat='glass',res=.022),G('#8a6f64',[C((-.18,-.07,.05),(.18,-.075,.02),.032),C((-.15,-.07,-.03),(.16,-.06,.07),.030)],k=0,mat='wood',res=.018)],aor=.05)
    # ---- flour and what is baked
    o['flour']=mesh([G('#eadfcb',[E((0,.105,0),(.105,.108,.098)),E((0,.205,0),(.050,.030,.048))],k=.04,mat='cloth',res=.014),G('#c4616b',[T((0,.186,0),.040,.010)],mat='cloth',res=.009),G('#fbf7ee',[E((.095,.020,.070),(.055,.022,.045))],mat='cloth',res=.010)],aor=.05)
    board=lambda:G(wd,[B((0,.010,0),(.17,.010,.11),.008)],mat='wood',res=.012)
    o['bread']=mesh([board(),*loaf((0,.068,0),1.0,.25)],aor=.05)
    cr='#d9b07c';o['tart']=mesh([G('#f2ede4',[Cy((0,.008,0),.150,.009,.006)],mat='shine',res=.013),G(cr,[Cy((0,.038,0),.105,.030,.012,r2=.128)],mat='plain',res=.0135,bump=lambda P:.006*np.sin(np.arctan2(P[:,0],P[:,2])*18)),G('#cf5a66',[Cy((0,.062,0),.104,.010,.006)],mat='shine',res=.012)]+[G('#d9606a',[E((np.sin(a)*r,.080,np.cos(a)*r),(.026,.024,.026))],mat='shine',res=.0095) for a,r in[(0,0)]+[(i*1.047,.066) for i in range(6)]],aor=.04)
    o['roll']=mesh([board()]+[q for i,(x,z_) in enumerate(((-.075,.02),(.075,.035),(.005,-.045))) for q in(G('#c99a68',[E((x,.055,z_),(.060,.042,.055))],mat='plain',res=.0115,col2='#e6c794'),G('#5d4b4a',[E((x+.022*np.cos(t),.094,z_+.020*np.sin(t)),(.0075,.005,.005)) for t in np.arange(5)*1.257],k=0,res=.0052,mat='shine'))],aor=.04)
    return o

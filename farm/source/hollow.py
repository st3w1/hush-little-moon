"""Real houses: floor, four walls with openings, roof and door are separate parts, so that a part can be left out when you are inside."""
from sdf import *
import sdf,world,quiet
from quiet import dark,mixc
from home import bx
PI=np.pi;T=.13;FY=.14
SPEC=dict(h=dict(W=2.2,D=1.85,top=2.05,door=.55,wins=dict(S=[(-1.02,.44)],N=[(-.95,.40),(1.0,.40)],E=[(.25,.42)],W=[(.25,.42)])),
          c=dict(W=1.95,D=1.65,top=1.98,door=0.,wins=dict(S=[(-1.22,.30),(1.22,.30)],N=[(.6,.36)],E=[(.1,.38)],W=[(.1,.38)])),
          b=dict(W=2.05,D=1.75,top=2.02,door=.95,wins=dict(S=[(-.62,.70)],N=[],E=[(.25,.40)],W=[(.25,.40)])))
Y0,Y1,DH,DT=.92,1.62,.42,1.68
def house2(q):
    p=world.W['anime'];c=SPEC[q];W,D,TOP=c['W'],c['D'],c['top'];hut=q=='c';bak=q=='b';o={};wd,w2,st=p['wood'],p['wood2'],p['stone'];RG=TOP+.75*W
    plas='#f3e6da' if bak else '#efe6d6' if not hut else '#b39a86';inn='#ebe5dc' if not hut else '#bfae9f'
    # ---- floor, foundation that goes down into the ground, front steps
    g=[bx((0,-.45,0),(W+.05,.50,D+.05),st,'brick'),bx((0,FY-.045,0),(W-.02,.035,D-.02),w2)];n=int(W*2/.27)
    for i in range(n):
        x=-W+T+(i+.5)*2*(W-T)/n;cut=[-.6,.5,-.1,.9][i%4]
        for a,b in((-D+T,cut),(cut,D-T)):g.append(bx((x,FY-.012,(a+b)/2),((W-T)/n-.006,.012,(b-a)/2-.006),'#a8998f',v=.12,seed=i))
    d=c['door'];g+=[bx((d,FY-.02,D-.03),(DH+.02,.02,T*.7),w2),bx((d,-.18,D+.22),(.56,.25,.20),st,'stone',v=.05),bx((d,-.34,D+.55),(.62,.33,.17),st,'stone',v=.05)]
    if bak:g+=oven(D,p)
    o[q+'F']=join(*g)
    # ---- walls. s runs along the wall, n outward
    GAB=[]
    def wall(k):
        L=W if k in'SN' else D-T;depth=D if k in'SN' else W;G_=[]
        def f(s,y,n,hs,hy,hn,col,mat='wood',v=0,seed=0):
            n=depth-T+n
            c_,h_={'S':((s,y,n),(hs,hy,hn)),'N':((-s,y,-n),(hs,hy,hn)),'E':((n,y,-s),(hn,hy,hs)),'W':((-n,y,s),(hn,hy,hs))}[k];G_.append(bx(c_,h_,col,mat,v,seed))
        op=sorted([(x,h,Y0,Y1,0) for x,h in c['wins'][k]]+([(d,DH,FY,DT,1)] if k=='S' else []))
        def slab(s0,s1,y0,y1):
            if s1-s0<.01 or y1-y0<.01:return
            for a,b,low in((y0,min(y1,.64),1),(max(y0,.64),y1,0)):
                if b-a<.01:continue
                m,hs,y,hy=(s0+s1)/2,(s1-s0)/2,(a+b)/2,(b-a)/2
                if hut:
                    f(m,y,T*.25,hs,hy,T*.25,inn)
                    k0=int(np.floor(a/.18));
                    for r_ in range(k0,int(np.ceil(b/.18))):
                        u0,u1=max(a,r_*.18),min(b,(r_+1)*.18)
                        if u1-u0>.02:f(m,(u0+u1)/2,T*.78+(.012 if r_%2 else 0),hs,(u1-u0)/2-.006,T*.30,'#a08470','wood',.10,r_)
                    f(m,y,T*.62,hs,hy,T*.15,'#7d685c')
                else:
                    f(m,y,T*.25,hs,hy,T*.25,inn if not low else '#a39489','plain' if not low else 'wood');f(m,y,T*.75+(.015 if low else 0),hs,hy,T*.25+(.015 if low else 0),st if low else plas,'brick' if low else 'plain')
        x=-L
        for s,h,a,b,door in op:
            slab(x,s-h,0,TOP);slab(s-h,s+h,0,a) if not door else None;slab(s-h,s+h,b,TOP);x=s+h
            # frame, sill and bars; the pane itself is open air
            for e in(-1,1):f(s+e*(h+.02),(a+b)/2,T*.5,.035,(b-a)/2+.03,T*.5+.03,w2 if not hut else wd)
            f(s,b+.02,T*.5,h+.055,.035,T*.5+.035,w2 if not hut else wd)
            if not door:f(s,a-.01,T*.5,h+.09,.028,T*.5+.07,wd);f(s,(a+b)/2,T*.5,.014,(b-a)/2,.014,wd);f(s,(a+b)/2+.02,T*.5,h,.014,.014,wd)
            if not door:
                for e in(-1,1):f(s+e*(h+.09),(a+b)/2-.02,-.03,.075,(b-a)/2+.09,.018,'#c4616b' if k in'SN' else '#8aa3b2','cloth',.05)
                f(s,b+.10,-.035,h+.20,.014,.014,w2)
        slab(x,L,0,TOP);f(0,TOP-.05,T*.5,L,.06,T*.5+.02,w2);f(0,FY+.04,-.012,L-T*.5,.045,.014,w2)
        if k in'SN':
            for e in(-1,1):f(e*(L-.055),TOP/2,T*.5,.075,TOP/2,T*.5+.035,w2 if not hut else '#8f7566')
            # the gable
            z0,z1=D-T,D;tri=[(-W,TOP),(W,TOP),(0,RG)];sg=1 if k=='S' else -1
            for z,nn,col in((z1,1,plas if not hut else '#a08470'),(z0,-1,inn)):GAB.append(raw([(x_,y_,sg*z) for x_,y_ in tri],[(0,0,sg*nn)]*3,[hexc(col)]*3,[(0,1,2)],'plain' if not hut else 'wood'))
            dec=[]
            if bak and k=='S':
                dec+=awn(c['wins']['S'][0][0],D,p,TOP,RG);GAB.append(mesh(sign(D,p,TOP),aor=.12))
            if k=='S' and not hut and not bak:
                y=TOP+.52;gd=[G(w2,[T_((0,y,D+.0),.27,.035)],mat='wood',res=.022),G(p['glass'],[E((0,y,D+.0),(.25,.25,.02))],mat='glass',res=.026),G(w2,[C((0,y-.25,D+.03),(0,y+.25,D+.03),.014),C((-.25,y,D+.03),(.25,y,D+.03),.014)],k=.004,mat='wood',res=.018)];GAB.append(mesh(gd,aor=.12))
                wx=c['wins']['S'][0][0];dec.append(G(wd,[B((wx,.74,D+.13),(.50,.075,.10),.03)],mat='wood',res=.028))
                for i in range(10):
                    x_=wx-.42+i*.093;dec.append(G(p['stem'],[E((x_,.85+.02*(i%2),D+.13+.04*((i*7)%3-1)),(.072,.066,.072))],mat='leaf',res=.028));dec.append(G([p['red'],p['wht'],p['bloom'],p['yel']][i%4],[E((x_,.92+.03*(i%2),D+.17+.03*((i*5)%3-1)),(.046,.042,.046))],res=.018))
            if k=='S':
                lx=d+.66;dec+=[G(w2,[C((lx,1.62,D),(lx,1.65,D+.17),.017),C((lx,1.65,D+.17),(lx,1.56,D+.17),.012),Cy((lx,1.56,D+.17),.072,.024,.01,r2=.02)],k=.01,mat='wood',res=.016),G(p['yel'],[E((lx,1.47,D+.17),(.054,.074,.054))],mat='glass',res=.016)]
            if k=='N':lz=-D+T;L0=1.30 if bak else 0;dec+=[G(w2,[C((L0,1.60,lz),(L0,1.63,lz+.14),.016),B((L0,1.60,lz+.01),(.05,.08,.012),.008)],k=.01,mat='wood',res=.016),G(p['yel'],[E((L0,1.50,lz+.15),(.060,.080,.060))],mat='glass',res=.016),G(w2,[Cy((L0,1.585,lz+.15),.070,.018,.008,r2=.03)],mat='wood',res=.014)]
            if dec:G_.append(mesh(dec,aor=.12))
            if k=='S' and not hut and not bak:G_.append(quiet.crown([((W-.02,.60,D+.02),(.20,.62,.18)),((W-.05,1.35,D+.04),(.15,.50,.13)),((W-.28,1.98,D+.05),(.34,.13,.12))],620,.070,dark(p['leaf'],(.70,.76,.82)),p['leaf'],p['leaf2'],9,p['wht'],.07))
        else:
            if k=='W' and not hut and not bak:G_.append(quiet.crown([((-W-.03,.50,-D+.35),(.13,.52,.34)),((-W-.03,1.2,-D+.2),(.10,.45,.22))],420,.070,dark(p['leaf'],(.70,.76,.82)),p['leaf'],p['leaf2'],7,p['wht'],.07))
        return join(*G_)
    for k in'SNEW':o[q+k]=wall(k)
    # ---- roof
    def moss(v,n,cc):
        q_=np.sin(v[:,0]*3.1+v[:,2]*2.2)+np.sin(v[:,2]*5.3-v[:,1]*4)+.6*np.sin(v[:,0]*9+v[:,2]*11);t=np.clip((q_-.35)*.9,0,.72)[:,None];return cc*(1-t)+hexc('#8f9d6c')*t
    XE=W+.36;sdf.RK[0]=1.25;g=[];tiles=roof_(W,D,RG,XE,'#c08a8c' if bak else '#7f97a6' if hut else p['roof'],'#d3a3a2' if bak else '#94aab6' if hut else '#98a3ad','#a87678' if bak else w2 if hut else p['roof2'],w2,moss=not hut and not bak)
    cx=0. if bak else -1.05 if not hut else -.95;cz=-D+.42 if bak else -.65;cw=.30 if bak else .20;g.append(G('#c9a59b' if bak else st,[B((cx,RG-.15+.25*bak,cz),(cw,.62+.2*bak,cw),.04),B((cx,RG+.46+.45*bak,cz),(cw+.06,.07,cw+.06),.04)],k=.01,mat='brick',res=.062))
    sdf.RK[0]=1.;m=mesh(g,aor=.35)
    # rafters you see from below
    r=[bx((0,RG-.06,0),(.05,.05,D+.2),w2)]
    o[q+'R']=join(m,*r,*tiles,*GAB)
    # ---- the door, hinged at its left edge
    w=DH*2-.02;g=[bx((w/2,(DT+FY)/2,0),(w/2,(DT-FY)/2-.012,.026),p['door'])]
    for y in(FY+.22,DT-.22):g.append(bx((w/2,y,.0),(w/2-.01,.045,.036),wd))
    for i in range(1,4):g.append(bx((w*i/4,(DT+FY)/2,0),(.006,(DT-FY)/2-.03,.029),dark(p['door'],(.8,.8,.82))))
    g+=[bx((w-.08,.86,0),(.022,.022,.075),p['yel'],'shine')];o[q+'D']=join(*g)
    return o
def awn(wx,D,p,TOP,RG):
    """a striped awning over the window, a sign with a loaf, a shelf of bread"""
    g=[]
    for i in range(8):
        x=wx-.77+i*.22;g.append(G('#c4616b' if i%2 else '#f6efe4',[B((x,1.72,D+.24),(.111,.018,.30),.012,(.50,0,0)),E((x,1.575,D+.49),(.108,.075,.022))],k=.02,mat='cloth',res=.026))
    g.append(G(p['wood'],[B((wx,.84,D+.13),(.74,.028,.13),.015)],mat='wood',res=.026))
    for i in range(4):x=wx-.5+i*.33;g+=loaf((x,.915,D+.13),.62,.5*(i%2))
    return g
def sign(D,p,TOP):
    y=TOP+.52;g=[G(p['wood2'],[Cy((0,y,D+.03),.40,.035,.02,(PI/2,0,0))],mat='wood',res=.030),G('#f6efe4',[Cy((0,y,D+.055),.345,.030,.015,(PI/2,0,0))],mat='plain',res=.030)]
    g+=[G('#c99a68',[E((0,y,D+.09),(.235,.120,.05))],mat='plain',res=.018,bump=lambda P:.012*(np.abs(np.sin(P[:,0]*22+P[:,1]*9))<.22),col2='#dcb585')];return g
def loaf(c,s=1.,a=0.,col='#c08f5e'):
    c=np.array(c,float);d=np.array([np.cos(a),0,-np.sin(a)]);e=[C(c-d*.085*s,c+d*.085*s,.058*s)]
    return [G(col,e,mat='plain',res=.0125*max(s,.7),col2='#e3bf8e',bump=lambda P:.0075*s*(np.abs(np.sin(((P-c)@d)*46/s+1.57))<.26))]
def oven(D,p):
    """a brick oven against the back wall: arch, ledge, dome; a counter and a shelf with pans"""
    z=-D+.13+.44;br='#c9a59b';b2='#b58f86'
    m=mesh([G(br,[B((0,.52,z),(.66,.52,.44),.04),E((0,1.02,z-.02),(.62,.48,.44)),B((0,1.45,z-.12),(.30,.55,.28),.03)],k=.05,mat='brick',res=.040,cut=[Cy((0,.92,z+.30),.27,.42,.02,(PI/2,0,0)),B((0,.80,z+.30),(.27,.14,.42),.02)],ck=.01),
        G('#efe4d6',[T_((0,.92,z+.45),.30,.045)],mat='stone',res=.024,cut=[B((0,.62,z+.45),(.6,.20,.3),.01)],ck=.005),G(p['stone'],[B((0,.64,z+.50),(.42,.035,.14),.02)],mat='stone',res=.026),G('#4a3a40',[B((0,.83,z+.02),(.27,.20,.02),.01)],res=.03),
        G(b2,[B((0,.17,z+.44),(.26,.14,.02),.01)],mat='brick',res=.025)],aor=.3)
    g=[m,bx((-1.42,.62,.35),(.36,.035,.80),p['wood']),bx((-1.42,.34,.35),(.32,.26,.76),'#c3aea0')]
    g.append(mesh([*loaf((-1.45,.71,.0),.9,.4),*loaf((-1.36,.71,.33),.9,-.3),G('#f6f1e6',[E((-1.42,.70,.78),(.15,.075,.13))],mat='cloth',res=.024),G(p['wood2'],[C((-1.60,.685,.58),(-1.24,.685,.62),.026)],mat='wood',res=.018)],aor=.1));return g
def T_(c,R0,r):return T__(c,R0,r)
def T__(c,R0,r):
    import sdf;return sdf.T(c,R0,r,(PI/2,0,0))
def tiels():
    """two cockatiels. bones 0 body 1 head 2 wingL 3 wingR 4 tail 5 legs 6 crest"""
    from beings import faceMarks
    o={}
    for nm,b1,face,wing,wing2,tail,crest in(('tiel','#f7efcf','#f6e384','#f4e6a6','#fbf6e2','#f1de92','#efd55c'),('tielG','#a3a5ad','#f3e08c','#8a8c96','#f4f2ec','#80828c','#ecd672')):
        bl=[E((0,.158,-.012),(.074,.098,.084),(-.35,0,0)),E((0,.205,.012),(.058,.070,.060),(-.2,0,0)),E((0,.285,.034),(.063,.060,.062),b=1),*tube([(0,.135,-.070),(0,.100,-.150),(0,.075,-.225)],.034,.018,4,4)]
        def pt(v,n,q,f=hexc(face),w=hexc('#fbf6e6'),b=hexc(b1),t=hexc(tail)):
            q=np.tile(b,(len(v),1));h=np.clip((v[:,1]-.248)/.022,0,1)[:,None];q=q*(1-h)+f*h;c=((v[:,1]-.150)/.075)**2+(v[:,0]/.050)**2<1;q[c&(v[:,2]>.02)&(v[:,1]<.235)]=mixc_(b,w,.55)
            tl=np.clip((-.085-v[:,2])/.03,0,1)[:,None];q=q*(1-tl)+t*tl
            ck=((np.abs(v[:,0])-.055)/.017)**2+((v[:,1]-.268)/.017)**2+((v[:,2]-.040)/.022)**2<1;q[ck]=hexc('#e58f99');return q
        g=[G(b1,bl,k=.040,mat='face',res=.0085,paint=pt),G('#b9b4b0',[C((0,.285,.090),(0,.276,.108),.0155,.010,1),C((0,.276,.108),(0,.262,.106),.010,.004,1)],k=.006,res=.0052,mat='shine')]
        g.append(G(tail,[*tube([(0,.085,-.20),(0,.062,-.28),(0,.052,-.365)],.017,.007,4,5),*tube([(-.012,.088,-.18),(-.018,.066,-.25),(-.016,.058,-.31)],.013,.006,4,4),*tube([(.012,.088,-.18),(.018,.066,-.25),(.016,.058,-.31)],.013,.006,4,4)],k=.008,mat='fur',res=.0075))
        for q,b in((-1,2),(1,3)):
            g.append(G(wing,[E((q*.068,.178,-.020),(.018,.068,.056),(-.42,0,q*.10),b),E((q*.058,.128,-.085),(.013,.030,.070),(-.55,0,q*.06),b)],k=.022,mat='fur',res=.0082));g.append(G(wing2,[E((q*.083,.172,-.012),(.008,.040,.020),(-.42,0,q*.10),b)],mat='fur',res=.0068))
            g.append(G('#c9a9a6',[C((q*.028,.070,.004),(q*.030,.012,.010),.0085,.0075,5),C((q*.030,.009,.010),(q*.024,.007,.040),.0070,.005,5),C((q*.030,.009,.010),(q*.042,.007,.038),.0070,.005,5),C((q*.030,.009,.010),(q*.032,.007,-.014),.0065,.005,5)],k=.005,res=.0062))
        for i,(dx,l) in enumerate(((0,1.),(-.010,.86),(.010,.86),(0,.68))):g.append(G(crest,tube([(dx*.6,.334,.050-.010*(i==3)),(dx*1.5,.334+.062*l,.040-.012*(i==3)),(dx*2.3,.334+.104*l,.012-.020*(i==3)),(dx*2.8,.334+.118*l,-.022-.02*(i==3))],.0095,.0035,6,6),k=.004,mat='fur',res=.0058))
        # plumper, with a bigger head and shorter legs
        def fat(p):
            p=np.array(p,float).reshape(-1,3);ss=lambda lo,hi:(lambda t:t*t*(3-2*t))(np.clip((p[:,1]-lo)/(hi-lo),0,1));k=ss(.215,.262)*(p[:,2]>-.06);up=ss(.02,.062);r=p.copy();hc=np.array([0,.262,.026])
            r[:,0]*=1+.20*up*(1-k);r[:,2]=np.where(p[:,2]>-.06,r[:,2]*(1+.12*up*(1-k)),r[:,2]-.0072*up);r+=(p-hc)*(.20*k)[:,None];r[:,1]-=.027*up;return r
        m=mesh(g,aor=.07);m['v']=fat(m['v']).astype(m['v'].dtype)
        o[nm]=(m,[tuple(fat(j)[0]) for j in[(0,.05,0),(0,.235,.012),(-.066,.225,0),(.066,.225,0),(0,.125,-.075),(0,.06,0),(0,.335,.044)]],faceMarks(tuple(fat((.046,.297,.074))[0]),(.0150,.0172)),[-1,0,0,0,0,0,1])
    return o
def mixc_(a,b,t):return a*(1-t)+b*t

def slope_(c,h,e,tilt,col,mat='plain',v=0,seed=0):
    """a crisp box lying on a roof side: h = half sizes across the slope, thick, along the ridge"""
    r=np.random.RandomState(seed%99991);a=.6435+tilt;d=np.array((e*np.cos(a),-np.sin(a),0.));n=np.array((e*np.sin(a),np.cos(a),0.));z=np.array((0,0,1.));A=[d,n,z];V=[];N=[];I=[];c=np.array(c,float)
    for ax in range(3):
        u,w=[i for i in range(3) if i!=ax]
        for s in(-1,1):
            k=len(V);q=[]
            for a_,b_ in((-1,-1),(1,-1),(1,1),(-1,1)):q.append(c+A[ax]*s*h[ax]+A[u]*a_*h[u]+A[w]*b_*h[w])
            nn=A[ax]*s;V+=q;N+=[nn]*4
            f=[(k,k+1,k+2),(k,k+2,k+3)]
            if np.dot(np.cross(q[1]-q[0],q[2]-q[0]),nn)<0:f=[t[::-1] for t in f]
            I+=f
    q=hexc(col)*(1+v*(r.rand()-.5));return[np.array(V),np.array(N),np.clip(q,0,1),I,mat]
def roof_(W,D,RG,XE,col,col2,cap,under,moss=1):
    """a closed slab on each side with overlapping tiles on it; everything sags together, so nothing can sink through anything else"""
    out=[];Z=D+.30;L=XE/.8+.05;sag=lambda z:.07*(1-np.clip(np.abs(z)/Z,0,1)**2);P=[]
    for e in(-1,1):
        d=np.array((e*.8,-.6,0.));n=np.array((e*.6,.8,0.));O=np.array((0,RG+.10,0.))
        for k in range(10):
            z=-Z+(k+.5)*Z/5;P.append(slope_(O+d*L/2+(0,0,z),(L/2,.065,Z/10),e,0,under))
        R=int(round((L+.02)/.29));pt=(L+.02)/R;nz=int(round(2*Z/.31))
        for i in range(R):
            for k in range(nz+i%2):
                w=Z/nz;a=-Z+(2*k-(i%2))*w;b=min(a+2*w,Z+.02);a=max(a,-Z-.02)
                if b-a<.05:continue
                rr=np.random.RandomState(i*131+k*17+(e+1)*999);x=(i+.5)*pt;zz=(a+b)/2;q=np.sin(x*e*2.5+zz*2.2)+np.sin(zz*5.3+x*2.4)+.5*np.sin(x*8+zz*7);t=.18+.5*rr.rand()**2
                c=hexc(col)*(1-t)+hexc(col2)*t
                if moss:m=float(np.clip((q-.55)*.55,0,.62));c=c*(1-m)+hexc('#8f9d6c')*m
                c='#%02x%02x%02x'%tuple(int(v*255) for v in np.clip(c,0,1))
                P.append(slope_(O+d*(x+.03)+n*(.084+.006*rr.rand())+(0,0,zz),(pt/2+.035,.017,(b-a)/2-.006),e,-.075,c,v=.10,seed=i*77+k))
        for k in range(int(2*Z/.34)):
            w=Z/int(2*Z/.34);z=-Z+(2*k+1)*w;P.append(slope_(np.array((e*.075,RG+.10+.105,z)),(.125,.030,w-.007),e,0,cap,v=.10,seed=k*5+3))
    for V,N,c,I,mat in P:
        V=V.copy();V[:,1]-=sag(V[:,2]);out.append(raw(V,N,[c]*len(V),I,mat))
    return out

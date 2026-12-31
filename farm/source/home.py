"""Houses you can enter and what stands in them, the crafting table, copper and crystal, better tools."""
from sdf import *
import world
from quiet import dark,mixc
PI=np.pi
def bx(c,h,col,mat='wood',v=0,seed=0):
    """a crisp box; v: how much each one differs in shade"""
    r=np.random.RandomState(seed+int(abs(c[0]*97+c[1]*31+c[2]*57)*10)%9999);c=np.array(c,float);h=np.array(h,float);V=[];N=[];I=[]
    for ax in range(3):
        for s in(-1,1):
            u,w=[i for i in range(3) if i!=ax];k=len(V)
            for a,b in((-1,-1),(1,-1),(1,1),(-1,1)):
                p=np.zeros(3);p[ax]=s;p[u]=a;p[w]=b;V.append(c+p*h);n=np.zeros(3);n[ax]=s;N.append(n)
            f=[(k,k+1,k+2),(k,k+2,k+3)]
            if (s>0)==(ax==1):f=[q[::-1] for q in f]
            I+=f
    q=hexc(col)*(1+v*(r.rand()-.5));return raw(np.array(V),N,[np.clip(q,0,1)]*len(V),I,mat)
HW,HD,HH=3.2,2.5,2.35
def home():
    p=world.W['anime'];o={};wd,w2,st=p['wood'],p['wood2'],p['stone'];end='#e6cfa6';steel='#aebac0';cop='#b97a8c';cry='#a9c4e6'
    # ---- the inside: a floor and four walls; a wall is left out when the camera stands behind it
    g=[bx((0,-.10,0),(HW+.10,.06,HD+.10),w2)]
    n=16
    for i in range(n):
        x=-HW+(i+.5)*2*HW/n;cut=[-.9,.7,-.2,1.3][i%4]
        for a,b in((-HD,cut),(cut,HD)):g.append(bx((x,-.02,(a+b)/2),(HW/n-.008,.02,(b-a)/2-.008),'#a8998f',v=.12,seed=i))
    g.append(bx((0,.010,HD-.36),(.46,.012,.27),'#8aa3b2','cloth'));g.append(bx((0,.013,HD-.36),(.40,.012,.21),'#f3ece0','cloth'));o['roomF']=join(*g)
    def wall(L,wins,door):
        g=[];holes=sorted(wins)
        plas='#e6e3df'
        # plaster in pieces around the windows
        x0=-L
        for wx in holes+[None]:
            x1=(wx-.42) if wx is not None else L
            g.append(bx(((x0+x1)/2,HH/2,-.05),((x1-x0)/2,HH/2,.05),plas,'plain'))
            if wx is not None:
                g+=[bx((wx,.50,-.05),(.42,.50,.05),plas,'plain'),bx((wx,(1.78+HH)/2,-.05),(.42,(HH-1.78)/2,.05),plas,'plain'),bx((wx,1.39,-.085),(.42,.39,.006),'#cfe2ea','glass')]
                g+=[bx((wx,1.00,.015),(.50,.030,.075),wd),bx((wx,1.79,.0),(.47,.030,.06),wd),bx((wx-.44,1.39,.0),(.030,.40,.06),wd),bx((wx+.44,1.39,.0),(.030,.40,.06),wd),bx((wx,1.39,-.05),(.016,.38,.02),wd),bx((wx,1.39,-.05),(.40,.016,.02),wd)]
                for q in(-1,1):g.append(bx((wx+q*.56,1.36,.045),(.115,.50,.022),'#c4616b' if L>3 else '#8aa3b2','cloth',v=.05))
                g.append(bx((wx,1.90,.05),(.72,.018,.018),w2));x0=wx+.42
        m=int(L*2/.30)
        for i in range(m):g.append(bx((-L+(i+.5)*2*L/m,.40,.012),(L/m-.008,.40,.016),'#a39489',v=.09,seed=i))
        g+=[bx((0,.815,.025),(L,.026,.032),w2),bx((0,.05,.028),(L,.05,.026),w2),bx((0,HH-.05,.03),(L,.06,.05),w2)]
        for q in(-1,1):g.append(bx((q*(L-.05),HH/2,.03),(.05,HH/2,.05),w2))
        if door:
            g+=[bx((0,.82,.035),(.42,.82,.03),w2),bx((0,.80,.055),(.35,.78,.03),p['door']),bx((0,.45,.09),(.33,.022,.012),wd),bx((0,1.20,.09),(.33,.022,.012),wd),bx((.25,.80,.11),(.03,.03,.03),p['yel'],'shine')]
        return join(*g)
    o['wallL']=wall(HW,[-1.55,1.55],0);o['wallD']=wall(HW,[],1);o['wallS']=wall(HD,[0.],0)
    # ---- a log cabin to build outside
    import sdf
    sdf.RK[0]=1.5
    g=[G(st,[B((0,-.42,0),(1.52,.56,1.27),.05)],mat='brick',res=.085)]
    logs=[]
    for i in range(7):
        y=.24+i*.205
        for z in(-1.12,1.12):logs.append(C((-1.52,y,z),(1.52,y,z),.112))
        for x in(-1.38,1.38):logs.append(C((x,y+.10,-1.27),(x,y+.10,1.27),.112))
    g.append(G('#a98468',logs,k=.004,mat='wood',res=.058,bump=lambda P:.006*np.sin(P[:,1]*60+np.sin(P[:,0]*3+P[:,2]*3))))
    g.append(G('#c9ab8b',[B((0,1.0,0),(1.36,.78,1.10),.02)],mat='wood',res=.08))
    for z in(-1.10,1.10):
        g.append(G('#a98468',[Pr_(z)],mat='wood',res=.055,bump=lambda P:.012*np.abs(np.sin(P[:,1]*15))))
    for q in(-1,1):g.append(G('#7f97a6',[B((q*.80,2.10,0),(1.10,.065,1.52),.05,(0,0,-q*.60))],mat='cloth',res=.052,bump=lambda P:-.022*((np.abs(P[:,0])*.565-P[:,1]*.825)/.26%1),col2='#94aab6'))
    g.append(G(w2,[C((0,2.68,-1.52),(0,2.68,1.52),.085)],mat='wood',res=.05))
    g.append(G(st,[B((-1.02,1.75,-.30),(.21,1.35,.24),.05),B((-1.02,3.10,-.30),(.26,.07,.29),.04)],k=.01,mat='brick',res=.062))
    f=1.24
    g.append(G(w2,[B((.0,.86,f),(.42,.66,.045),.03)],mat='wood',res=.032));g.append(G(p['door'],[B((0,.84,f+.04),(.335,.60,.04),.02)],mat='wood',res=.034,bump=lambda P:.006*np.abs(np.sin(P[:,0]*22))));g.append(G(p['yel'],[E((.22,.80,f+.10),.036)],mat='shine',res=.016));g.append(G(st,[B((0,.10,f+.30),(.55,.12,.26),.05),B((0,-.10,f+.62),(.62,.16,.22),.05)],k=.02,mat='stone',res=.04))
    for x in(-.90,.90):g.append(G(w2,[B((x,1.05,f-.01),(.27,.29,.05),.03)],mat='wood',res=.028));g.append(G(p['glass'],[B((x,1.05,f+.02),(.21,.23,.04),.02)],mat='glass',res=.028));g.append(G(w2,[B((x,1.05,f+.06),(.014,.23,.012),.005),B((x,1.05,f+.06),(.21,.014,.012),.005),B((x,.74,f+.07),(.30,.05,.08),.02)],k=.004,mat='wood',res=.018))
    g.append(G(w2,[C((.52,1.62,f),(.52,1.62,f+.18),.016)],mat='wood',res=.016));g.append(G(p['yel'],[E((.52,1.53,f+.18),(.050,.068,.050))],mat='glass',res=.016))
    o['cabin']=mesh(g,aor=.4)
    # ---- furniture
    sdf.RK[0]=1.45
    leg=lambda x,z,h,r=.045:G(w2,[C((x,0,z),(x,h,z),r)],mat='wood',res=.024)
    g=[G(wd,[B((0,.205,0),(.78,.075,1.00),.03)],mat='wood',res=.036),G(wd,[B((0,.52,-1.00),(.80,.36,.045),.04),B((0,.30,1.00),(.80,.20,.040),.04)],mat='wood',res=.034)]
    for x in(-.80,.80):
        for z,h in((-1.0,.96),(1.0,.58)):g.append(leg(x,z,h,.05));g.append(G(wd,[E((x,h+.03,z),.065)],mat='wood',res=.024))
    g.append(G('#f6f0e4',[B((0,.315,0),(.74,.075,.94),.06)],mat='cloth',res=.036));g.append(G('#c4616b',[B((0,.350,.30),(.77,.075,.66),.06)],mat='cloth',res=.032,bump=lambda P:.007*np.sin(P[:,0]*16)*np.sin(P[:,2]*16),paint=lambda v,n,c:np.where((v[:,2]<-.25)[:,None],hexc('#f3ece0'),c)))
    for q in(-1,1):g.append(G('#ffffff',[B((q*.36,.425,-.68),(.27,.065,.17),.06,(.18,0,0))],mat='cloth',res=.026))
    o['cot']=mesh(g,aor=.14)
    o['quilt']=mesh([G('#c4616b',[B((0,.10,.28),(.36,.115,.60),.10),E((0,.165,.18),(.345,.175,.56))],k=.07,mat='cloth',res=.028,bump=lambda P:.007*np.sin(P[:,0]*16)*np.sin(P[:,2]*16)),G('#f3ece0',[B((0,.125,-.30),(.35,.075,.075),.05)],mat='cloth',res=.024)],aor=.08)
    def rug(v,n,c):
        r=np.hypot(v[:,0]/1.25,v[:,2]/.85);out=np.tile(hexc('#8aa3b2'),(len(v),1));out[r<.86]=hexc('#f3ece0');out[r<.74]=hexc('#c4616b');out[r<.40]=hexc('#f3ece0');out[r<.28]=hexc('#8aa3b2');return out
    o['rug']=mesh([G('#ffffff',[E((0,.004,0),(1.25,.022,.85))],mat='cloth',res=.034,paint=rug)],aor=.03)
    g=[G(wd,[B((-.55,.66,0),(.03,.66,.17),.012),B((.55,.66,0),(.03,.66,.17),.012),B((0,.66,-.155),(.55,.65,.014),.008)]+[B((0,y,0),(.55,.022,.16),.010) for y in(.06,.46,.86,1.30)],k=.004,mat='wood',res=.030)]
    r=np.random.RandomState(3);cs=['#c4616b','#8aa3b2','#f3ece0','#7f9a78','#a98d9b','#d9c48a']
    for y in(.085,.485,.885):
        x=-.48
        while x<.30:
            w=.020+.014*r.rand();h=.13+.05*r.rand();g.append(G(cs[r.randint(6)],[B((x+w,y+h,.0),(w,h,.10),.006)],mat='cloth',res=.020));x+=2*w+.006
    g.append(G(p['cloth2'],[Cy((.42,1.385,0),.055,.06,.012,r2=.065)],mat='stone',res=.016));g+=[G(p['stem'],[E((.42+.05*np.sin(a),1.50+.03*(i%2),.05*np.cos(a)),(.030,.075,.018),(.4*np.cos(a),0,-.4*np.sin(a)))],mat='leaf',res=.016) for i,a in enumerate(np.arange(5)*1.257)]
    g.append(G('#d9c48a',[E((.40,.55,.02),(.055,.055,.055))],mat='shine',res=.016));o['shelf']=mesh(g,aor=.12)
    o['lamp']=mesh([G(w2,[Cy((0,.02,0),.13,.022,.012),C((0,.02,0),(0,.98,0),.016)],k=.02,mat='wood',res=.017),G('#ffe9bd',[Cy((0,1.05,0),.155,.105,.02,r2=.10)],mat='glass',res=.020),G('#c4616b',[T((0,.955,0),.150,.010),T((0,1.155,0),.100,.010)],mat='cloth',res=.011)],aor=.06)
    # ---- the crafting table
    sdf.RK[0]=1.
    g=[G(wd,[B((0,.46,0),(.58,.040,.30),.014)],mat='wood',res=.028,bump=lambda P:.004*(np.abs(np.sin(P[:,2]*24))<.12))]+[leg(x,z,.44,.040) for x in(-.48,.48) for z in(-.21,.21)]
    g.append(G(w2,[B((0,.15,0),(.50,.020,.23),.010),B((0,.38,.26),(.50,.030,.014),.006)],k=.004,mat='wood',res=.024))
    g+=[G(wd,[C((-.35,.520,.05),(-.12,.520,-.03),.013)],mat='wood',res=.012),G(steel,[B((-.10,.530,-.035),(.028,.024,.052),.008,(0,.33,0))],mat='shine',res=.012),G(steel,[B((.24,.505,.10),(.15,.003,.045),.002,(0,.3,0))],mat='shine',res=.012),G(w2,[B((.40,.515,.045),(.045,.014,.035),.010,(0,.3,0))],mat='wood',res=.012)]
    g+=[G(end,[C((-.28,.215,-.05),(.10,.215,-.05),.045),C((-.25,.215,.06),(.14,.215,.06),.045)],mat='wood',res=.018),G('#8aa3b2',[B((.33,.24,.0),(.10,.07,.12),.02)],mat='cloth',res=.020)]
    g+=[G('#f6f0e4',[B((.10,.504,-.13),(.12,.002,.085),.001,(0,-.2,0))],mat='plain',res=.012)];o['workbench']=mesh(g,aor=.12)
    # ---- copper and crystal in the rock
    def ore(c,seed,sharp):
        r=np.random.RandomState(seed);g=[G(dark(st,(.93,.92,.95)),[B((0,.20,0),(.29,.24,.23),.10,(.05,.6,.08)),B((-.26,.10,.08),(.16,.16,.16),.07,(0,.4,.1)),B((.24,.08,-.10),(.15,.13,.14),.06,(0,.7,-.1))],k=.03,mat='stone',res=.032,bump=lambda P:.014*np.sin(P[:,0]*15+seed)*np.sin(P[:,2]*17)*np.sin(P[:,1]*13))]
        for i in range(15 if not sharp else 13):
            a=i*2.4+r.rand()*.5;t=.15+1.35*((i+.5)/(15 if not sharp else 13))**.8;d=np.array([np.sin(a)*np.sin(t),np.cos(t),np.cos(a)*np.sin(t)]);q=np.array([0,.20,0])+d*np.array([.30,.25,.24])
            if sharp:g.append(G(c,[C(q-d*.05,q+d*(.10+.09*r.rand()),.040,.008)],mat='glass' if i%2 else 'shine',res=.018,col2='#d3e2f6'))
            else:g.append(G(c,[E(q,(.062+.03*r.rand(),.050,.060+.025*r.rand()),(a,0,t))],mat='shine',res=.017,col2='#dba9b8'))
        return mesh(g,aor=.18)
    o['copperN']=ore(cop,2,0);o['crystalN']=ore(cry,5,1)
    o['copper']=mesh([G(cop,[B((-.05,.055,0),(.10,.050,.060),.022,(0,.3,0)),B((.06,.055,.05),(.085,.045,.050),.020,(0,-.5,0)),B((.0,.145,.02),(.085,.042,.050),.020,(0,.9,.08))],k=.004,mat='shine',res=.014,col2='#dba9b8')],aor=.05)
    o['crystal']=mesh([G(cry,[C((0,.0,0),(.0,.24,0),.055,.010),C((.03,.0,.02),(.12,.16,.05),.040,.008),C((-.03,.0,.0),(-.11,.14,.04),.038,.008),C((0,.0,-.03),(.02,.12,-.11),.034,.007)],k=.008,mat='shine',res=.0125,col2='#d3e2f6')],aor=.05)
    # ---- better tools: same shape, richer heads
    for lv,hd,edge,grip in((2,cop,'#e8c6d0','#7f97a6'),(3,cry,'#e2edfb','#f3ece0')):
        m='shine'
        o['axe%d'%lv]=mesh([G(wd if lv<3 else w2,[C((0,-.12,0),(0,.36,0),.016,.014)],mat='wood',res=.012),G(grip,[C((0,-.12,0),(0,-.02,0),.019),T((0,.24,0),.017,.006)],k=.004,mat='cloth',res=.011),G(hd,[B((0,.31,.065),(.014,.048,.062),.008),B((0,.31,.115),(.010,.088,.024),.007),B((0,.31,-.045),(.012,.030,.030),.008)],k=.012,mat=m,res=.012),G(edge,[B((0,.31,.144),(.005,.089,.008),.004)],mat='shine',res=.009)],aor=.04)
        o['pickaxe%d'%lv]=mesh([G(wd if lv<3 else w2,[C((0,-.12,0),(0,.36,0),.016,.014)],mat='wood',res=.012),G(grip,[C((0,-.12,0),(0,-.02,0),.019),T((0,.28,0),.017,.006)],k=.004,mat='cloth',res=.011),G(hd,[C((0,.345,0),(0,.325,.12),.024,.018),C((0,.325,.12),(0,.265,.205),.018,.006),C((0,.345,0),(0,.325,-.12),.024,.018),C((0,.325,-.12),(0,.265,-.205),.018,.006)],k=.008,mat=m,res=.011,col2=edge)],aor=.04)
    return o
def Pr_(z):
    """the gable: a triangle of wall under the roof"""
    from world import Pr
    return Pr(lambda P:np.maximum(np.maximum((np.abs(P[:,0])*.565+(P[:,1]-2.62)*.825),np.abs(P[:,2]-z)-.055),1.55-P[:,1]),(-1.5,1.5,z-.1),(1.5,2.7,z+.1))

"""The second anime look: two original travellers-turned-farmers, natural trees, a stone cottage."""
from sdf import *
import world
PI=np.pi
sst=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def lock(pts,r0,b=1,n=9,flat=.62,tip=.0035,p=2.3,out=(0,1.17,-.01)):
    P=np.array(pts,float);o=[];Q=[]
    for u in np.linspace(0,len(P)-1,n+1):
        i=min(int(u),len(P)-2);k=u-i;q=lambda j:P[min(max(j,0),len(P)-1)];a,c,d,e=q(i-1),q(i),q(i+1),q(i+2);Q.append(.5*(2*c+(d-a)*k+(2*a-5*c+4*d-e)*k*k+(3*c-a-3*d+e)*k**3))
    for i in range(n):
        t0,t1=i/n,(i+1)/n;ra,rb=[tip+(r0-tip)*(1-t**p)*(.72+.28*min(1,t*3.2)) for t in(t0,t1)]
        A,Bq=Q[i],Q[i+1];m=(A+Bq)/2;nn=m-np.array(out);nn[1]*=.35;nn/=np.linalg.norm(nn)+1e-9
        def f(X,A=A,D=Bq-A,ra=ra,rb=rb,nn=nn):
            # squeeze along the direction that points away from the head
            v=X-A;h=np.clip((v@D)/(D@D+1e-12),0,1);w=v-h[:,None]*D;d=w@nn;w=w+(d*(1/flat-1))[:,None]*nn;return (np.linalg.norm(w,axis=1)-(ra+(rb-ra)*h))*flat**.5
        M=max(ra,rb);o.append(Pr(f,np.minimum(A,Bq)-M,np.maximum(A,Bq)+M,b))
    return o
def ab(a,b,w):return a.astype(float),b.astype(float),w
def human2(who):
    F=who=='F';g=[];R=.0118;sk='#f8dccb' if F else '#f0ceb8'
    # head: round skull, soft cheeks, small chin
    g.append(G(sk,[E((0,1.195,-.005),(.124,.125,.127),b=1),E((0,1.122,.020),(.103,.074,.098),b=1),C((0,1.095,.045),(0,1.064 if F else 1.060,.060),.060,.028 if F else .033,1),C((0,.965,-.010),(0,1.09,-.006),.034 if F else .040,None,1)]+[E((q*.122,1.135,-.008),(.013,.030,.020),b=1) for q in(-1,1)],k=.045,mat='face',res=.0105))
    g[-1].pr.append(E((0,1.112,.1335),(.0055,.0085,.0075),b=1))
    lk=lambda p,a,b_,bone=1,n=7:tube(p,a,b_,bone,n)
    if F:
        hc='#8b6d5e';y0,y1=1.06,.80
        def hw(P):t=sst(y0,y1,P[:,1]);return ab(np.ones(len(P)),np.full(len(P),6),1-t)
        g.append(G(hc,[E((0,1.206,-.020),(.137,.134,.140),b=1)],k=.02,mat='hair',res=R,cut=[E((0,1.095,.128),(.108,.140,.086))]))
        top=(.018,1.330,.004);fr=[]
        for x,e,z0,r0 in((-.112,1.090,.074,.026),(-.084,1.138,.110,.028),(-.050,1.156,.136,.029),(-.014,1.163,.148,.028),(.036,1.166,.146,.030),(.074,1.146,.120,.029),(.106,1.098,.080,.027)):
            sg=np.sign(x-.012);fr+=lock([top,(.018+x*.48,1.326,.066),(x*.92+.004,1.262,z0*1.02),(x*1.06,1.205,z0+.004),(x*1.05+.010*sg,e,z0-.002)],r0,1,10)
        g.append(G(hc,fr,k=.010,mat='hair',res=.0092,wt=hw,col2='#9b7d6c'))
        sd=[]
        for q in(-1,1):
            sd+=lock([(q*.050,1.322,.006),(q*.114,1.268,.052),(q*.134,1.170,.066),(q*.136,1.070,.064),(q*.122,.970,.082),(q*.118,.880,.094)],.037,1,14,.46,p=2.0)
            sd+=lock([(q*.060,1.318,-.02),(q*.124,1.250,.0),(q*.144,1.130,.004),(q*.150,1.010,-.004),(q*.146,.915,.010),(q*.150,.84,.004)],.042,1,13,.50,p=2.0)
        g.append(G(hc,sd,k=.010,mat='hair',res=.0098,wt=hw))
        bk=[]
        for i,a in enumerate(np.linspace(-1.72,1.72,11)):
            x,z=np.sin(a)*.134,-np.cos(a)*.138;j=.016*np.sin(i*2.3);w_=.030+.006*(i%2);y_=.60+.05*np.cos(i*1.9)
            bk+=lock([(x*.10,1.326,-.03+z*.10),(x*.66,1.306,z*.66-.012),(x*1.03,1.205,z*1.03-.012),(x*1.12,1.05,z*1.0-.026),(x*.92+j,.915,-.098+z*.26),(x*.52,.805,-.146),(x*.80+j,.71,-.158),(x*.66-j,y_,-.140)],w_,1,16,.66)
        bk+=tube([(0,1.18,-.055),(0,1.03,-.085),(0,.90,-.112),(0,.81,-.140)],.100,.036,1,6)
        g.append(G(hc,bk,k=.013,mat='hair',res=.0108,wt=hw))
        rb='#8fa7b8';g.append(G(rb,[T((0,.803,-.142),.050,.013,(.1,0,0),6,1.2)]+[E((q*.044,.812,-.196),(.040,.026,.013),(0,0,q*.35),6) for q in(-1,1)]+[C((q*.012,.795,-.198),(q*.034,.715,-.192),.012,.017,6) for q in(-1,1)]+[E((0,.806,-.200),(.014,.016,.012),b=6)],k=.007,mat='cloth',res=.0088))
        # small white flowers and leaves around the head
        for i,a in enumerate(np.linspace(-1.75,1.75,11)):
            x,z,y=np.sin(a)*.143,np.cos(a)*.146-.018,1.268+.034*(1-np.cos(a));n=np.array([np.sin(a),.35,np.cos(a)]);c=np.array([x,y,z])+n*.004
            if i%2==0:
                g.append(G('#fbf8f0' if i%4==0 else '#c9d3ea',[E(c+np.array([np.cos(t)*np.cos(a)*.0135,np.sin(t)*.0135,-np.cos(t)*np.sin(a)*.0135]),(.0115,.0115,.0070),(0,a,0),1) for t in np.arange(5)*2*PI/5],k=.004,res=.0058));g.append(G('#ecd58a',[E(c+n*.007,.0068,b=1)],res=.0045))
            else:g.append(G('#8ea478',[E(c+np.array([0,.004,0]),(.021,.0085,.007),(0,a,.35),1),E(c-np.array([0,.006,0]),(.019,.0075,.006),(0,a,-.30),1)],k=.003,mat='leaf',res=.0062))
        cream='#f4ecdd';dr='#b68b96'
        g.append(G(cream,[C((0,.80,0),(0,.92,0),.062,.070),C((-.066,.952,-.002),(.066,.952,-.002),.043)],k=.03,mat='cloth',res=R))
        for q,u,f in((-1,2,9),(1,3,10)):
            g.append(G(cream,[C((q*.090,.945,0),(q*.142,.835,.004),.038,.037,u),C((q*.142,.835,.004),(q*.176,.728,.022),.036,.031,f)],k=.02,mat='cloth',res=R));g.append(G(dr,[T((q*.177,.724,.023),.026,.0085,(.2,0,q*.32),f)],k=.004,mat='cloth',res=.0085))
            g.append(G(sk,[C((q*.176,.722,.022),(q*.188,.676,.032),.021,.021,f),E((q*.193,.655,.038),(.021,.030,.024),(.2,0,q*.2),f),C((q*.180,.662,.050),(q*.176,.642,.062),.0085,.0075,f)],k=.014,mat='skin',res=.0092))
        def fold(P):a=np.arctan2(P[:,0],P[:,2]);t=np.clip((.74-P[:,1])/.42,0,1);return -.0125*t*np.cos(a*11+.6*np.sin(a*3))
        def sw(P):t=sst(.66,.30,P[:,1]);s=sst(.0,.085,np.abs(P[:,0]));return ab(np.zeros(len(P)),np.where(P[:,0]<0,4,5),1-.62*t*s)
        def hem(v,n,c):y=v[:,1];o=c.copy();o[(y>.292)&(y<.304)]=hexc('#efe0d6');o[(y>.314)&(y<.320)]=hexc('#efe0d6');return o
        g.append(G(dr,[Cy((0,.525,0),.186,.262,.012,r2=.066)],mat='cloth',res=R,bump=fold,cut=[E((0,.235,0),(.172,.085,.172))],wt=sw,paint=hem))
        g.append(G('#8b6170',[Cy((0,.795,0),.074,.024,.010)],mat='cloth',res=.0095));g.append(G('#9a7d62',[B((.066,.760,.052),(.028,.031,.018),.010,(0,.75,0)),B((.066,.780,.054),(.031,.013,.021),.008,(0,.75,0))],k=.004,mat='cloth',res=.0085))
        def cw(P):t=.42*sst(.98,.84,P[:,1])*sst(.02,.11,np.abs(P[:,0]));return ab(np.zeros(len(P)),np.where(P[:,0]<0,2,3),1-t)
        def tr(v,n,c):o=c.copy();y=v[:,1];o[(y>.842)&(y<.852)]=hexc('#f1ead8');return o
        g.append(G('#93a68f',[Cy((0,.908,-.004),.166,.082,.012,r2=.060)],mat='cloth',res=.0108,cut=[C((0,.80,.185),(0,.985,.085),.052,.006),E((0,.815,-.004),(.152,.050,.152))],ck=.008,wt=cw,bump=lambda P:-.005*np.cos(np.arctan2(P[:,0],P[:,2])*13)*np.clip((.96-P[:,1])/.10,0,1)))
        g.append(G('#93a68f',[T((0,.983,-.006),.050,.016,(.18,0,0),sy=.8)],mat='cloth',res=.0092));g.append(G('#efe3c0',[E((0,.966,.062),(.013,.013,.007)),E((0,.944,.070),(.007,.012,.005))],k=.004,mat='shine',res=.0055))
        for q,u,f in((-1,4,7),(1,5,8)):
            x=q*.046;g.append(G('#efe6da',[C((x,.62,0),(x,.35,0),.050,.036,u),C((x,.35,0),(x,.20,-.004),.036,.032,f)],k=.02,mat='cloth',res=.014))
            g.append(G('#8a6f60',[C((x,.225,-.004),(x,.070,-.002),.038,.034,f),E((x,.036,.024),(.036,.037,.066),b=f)],k=.022,mat='cloth',res=.0108,cut=[B((x,-.05,0),(.2,.05,.2),.001)],ck=.008));g.append(G('#f1e7d8',[T((x,.232,-.004),.034,.010,(0,0,0),f)],k=.003,mat='cloth',res=.0085))
    else:
        hc='#5b5159';g.append(G(hc,[E((0,1.208,-.016),(.136,.134,.139),b=1)],k=.02,mat='hair',res=R,cut=[E((0,1.092,.130),(.112,.138,.088))],ck=.02));fr=[];top=(-.034,1.334,-.006)
        for x,e,z0,r0,sw_ in((-.116,1.128,.070,.025,-.006),(-.092,1.140,.102,.028,.004),(-.058,1.150,.132,.031,.016),(-.016,1.140,.150,.031,.024),(.030,1.158,.148,.030,.020),(.070,1.150,.122,.028,.014),(.108,1.124,.078,.025,.008)):
            fr+=lock([top,(-.030+x*.52,1.342,.068),(x*.90-.010,1.275,z0*1.05),(x*1.05-.004,1.212,z0+.008),(x*1.05+sw_,e,z0)],r0,1,10,.62)
        g.append(G(hc,fr,k=.010,mat='hair',res=.0092,col2='#6d6269'));bk=[]
        for i,a in enumerate(np.linspace(-1.95,1.95,12)):
            x,z=np.sin(a)*.134,-np.cos(a)*.138;sf=sst(.9,1.8,abs(a));j=.012*np.sin(i*3.1);bk+=lock([(x*.12-.01,1.334,z*.12-.02),(x*.72,1.318+j,z*.72-.01),(x*1.08,1.215,z*1.07),(x*1.10+j,1.135+.03*sf+j,z*1.05),(x*(1.04+.05*sf)+j*1.8,1.045+.062*sf+j*1.6,z*1.12)],.033,1,11,.66)
        for i,(a,l) in enumerate(((-1.2,.060),(-.3,.052),(.7,.058),(1.7,.050),(2.7,.062),(3.7,.055))):sx_,cz_=np.sin(a),np.cos(a);bk+=lock([(-.02,1.325,-.02),(-.01+.055*sx_,1.352,.055*cz_-.02),(.108*sx_,1.345,.108*cz_-.02),(.150*sx_,1.318-.01*(i%2),.150*cz_-.02)],.024,1,7,.66)
        g.append(G(hc,bk,k=.011,mat='hair',res=.0104))
        cr='#efe7d6';vs='#8d7a68';cl='#667d8c'
        g.append(G(cr,[C((0,.76,0),(0,.90,0),.072,.082),C((-.080,.950,-.002),(.080,.950,-.002),.046),T((0,.985,.004),.044,.013,(.22,0,0))],k=.028,mat='cloth',res=R))
        g.append(G(vs,[C((0,.74,0),(0,.90,0),.080,.089),C((-.052,.945,-.002),(.052,.945,-.002),.050)],k=.03,mat='cloth',res=.0108,cut=[C((0,.72,.11),(0,.985,.10),.020,.050)],ck=.008));g.append(G('#6f5c4e',[Cy((0,.725,0),.084,.015,.007)],mat='cloth',res=.0092));g.append(G('#e3d5a8',[B((0,.725,.082),(.015,.014,.008),.004)],mat='shine',res=.006));g.append(G('#9a7d62',[B((-.070,.690,.048),(.028,.032,.019),.010,(0,-.8,0)),B((-.070,.710,.050),(.031,.014,.022),.008,(0,-.8,0))],k=.004,mat='cloth',res=.0088))
        tp='#6b6a70';g.append(G(tp,[E((0,.665,0),(.084,.062,.074)),C((-.048,.655,0),(-.052,.350,0),.058,.044,4),C((.048,.655,0),(.052,.350,0),.058,.044,5),C((-.052,.350,0),(-.052,.22,-.004),.043,.040,7),C((.052,.350,0),(.052,.22,-.004),.043,.040,8)],k=.024,mat='cloth',res=R))
        for q,u,f,l in((-1,2,9,7),(1,3,10,8)):
            x=q*.052;g.append(G('#7b6354',[C((x,.262,-.004),(x,.075,-.002),.047,.040,l),E((x,.040,.026),(.041,.041,.074),b=l)],k=.024,mat='cloth',res=.0112,cut=[B((x,-.05,0),(.2,.05,.2),.001)],ck=.008));g.append(G('#927a68',[T((x,.268,-.004),.042,.012,(0,0,0),l)],k=.003,mat='cloth',res=.0092))
            g.append(G(cr,[C((q*.106,.942,0),(q*.156,.826,.004),.041,.038,u),C((q*.156,.826,.004),(q*.166,.796,.008),.039,.038,f)],k=.018,mat='cloth',res=R));g.append(G(cr,[T((q*.168,.792,.009),.031,.012,(.15,0,q*.34),f)],k=.004,mat='cloth',res=.0092))
            g.append(G(sk,[C((q*.166,.800,.008),(q*.200,.690,.028),.028,.022,f),E((q*.206,.662,.034),(.024,.034,.027),(.2,0,q*.2),f),C((q*.192,.670,.050),(q*.188,.648,.064),.0095,.0085,f)],k=.015,mat='skin',res=.0098))
        def cw(P):t=sst(.95,.62,P[:,1])*sst(.02,-.05,P[:,2]);return ab(np.zeros(len(P)),np.full(len(P),6),1-t)
        cf=lambda P:-.0085*np.cos(np.arctan2(P[:,0],-P[:,2])*8)*np.clip((.93-P[:,1])/.25,0,1)
        g.append(G(cl,[Cy((0,.735,-.022),.196,.232,.010,r2=.088)],mat='cloth',res=.0112,bump=cf,cut=[Cy((0,.715,-.020),.180,.236,.010,r2=.070),B((0,.70,.215),(.30,.30,.190),.02)],ck=.006,wt=cw,paint=lambda v,n,c:np.where(((v[:,1]>.532)&(v[:,1]<.542))[:,None],hexc('#d9dfe0'),c)))
        g.append(G(cl,[T((0,.978,-.012),.066,.026,(.30,0,0),sy=.85),E((0,.945,-.092),(.078,.056,.038),(-.35,0,0)),E((0,.905,-.112),(.040,.040,.026))],k=.03,mat='cloth',res=.0108));g.append(G('#e3dcc4',[E((.040,.955,.066),(.013,.013,.008))],mat='shine',res=.006))
    m=mesh(g,aor=.10);sx=.090 if F else .104;lx=.046 if F else .052;ex=.142 if F else .156
    J=[(0,.64,0),(0,1.04,-.006),(-sx,.948,0),(sx,.948,0),(-lx,.64,0),(lx,.64,0),(0,1.02,-.10) if F else (0,.95,-.07),(-lx,.35,0),(lx,.35,0),(-ex,.835,.004),(ex,.835,.004)]
    ey,ex_=1.1405,.0520;D=[('eye',(-ex_,ey,.106),(.0300,.0288)),('eye',(ex_,ey,.106),(.0300,.0288)),('cheek',(-.066,1.106,.095),(.026,.013)),('cheek',(.066,1.106,.095),(.026,.013)),('mouth',(0,1.0865,.112),(.0150,.0085)),('brow',(-ex_,1.181,.105),(.024,.0075)),('brow',(ex_,1.181,.105),(.024,.0075))]
    return m,J,D,[-1,0,0,0,0,0,1 if F else 0,4,5,2,3]
# ------------------------------------------------ land things
def crown(blobs,n,size,c0,c1,c2,seed,c3=None,p3=0):
    """leaf clumps: each ball is lit from above on its own, so the tree reads as big soft shapes"""
    r=np.random.RandomState(seed);A=[(np.array(c,float),np.array(q,float)) for c,q in blobs];w=np.array([q[0]*q[1] for _,q in A]);w/=w.sum();lo=min(c[1]-q[1] for c,q in A);hi=max(c[1]+q[1] for c,q in A);V=[];N=[];K=[];I=[];AO=[];k=0
    for (c,q),u in zip(A,w):
        tint=r.uniform(-.10,.10)
        for _ in range(int(n*u)):
            d=r.normal(size=3);d/=np.linalg.norm(d);p=c+d*q*(1+r.uniform(-.12,.10))
            if any((((p-a)/b)**2).sum()<.70 for a,b in A if a is not c):continue
            nn=d/q;nn/=np.linalg.norm(nn);nl=nn+np.array([0,.22,0])+r.normal(size=3)*.10;nl/=np.linalg.norm(nl);f=nn+r.normal(size=3)*.45;f/=np.linalg.norm(f);t=np.cross(f,r.normal(size=3));t/=np.linalg.norm(t);b=np.cross(f,t);s=size*r.uniform(.65,1.3)
            y=.62*(d[1]*.5+.5)+.38*(p[1]-lo)/(hi-lo)+tint+r.uniform(-.10,.10);col=mixc(c0,c1,c2,y)
            if c3 and r.rand()<p3 and y>.35:col=hexc(c3)
            V+=[p-t*s*.6,p-b*s*.42-t*s*.05,p+t*s*.72,p+b*s*.42-t*s*.05];N+=[nl]*4;K+=[np.clip(col,0,1)]*4;AO+=[np.clip(.50+.55*y,.4,1)]*4;I+=[(k,k+1,k+2),(k,k+2,k+3)];k+=4
    return raw(V,N,K,I,'leaf',AO)
def mixc(a,b,c,t):
    t=np.clip(t,0,1);return hexc(a)*(1-t*2)+hexc(b)*t*2 if t<.5 else hexc(b)*(2-t*2)+hexc(c)*(t*2-1)
def dark(c,k):return '#%02x%02x%02x'%tuple(int(x*255) for x in np.clip(hexc(c)*np.array(k),0,1))
def tree2(kind):
    p=world.W['anime'];rr=np.random.RandomState(5 if kind=='tree' else 11)
    if kind=='tree':bl=[((0,2.55,0),(.86,.66,.84)),((-.86,2.15,.10),(.66,.46,.60)),((.88,2.20,.02),(.68,.48,.62)),((.30,3.05,-.08),(.60,.46,.58)),((-.42,2.92,.10),(.56,.42,.54)),((.12,2.05,.72),(.62,.42,.50)),((-.15,2.12,-.72),(.66,.44,.52)),((-1.30,1.88,-.12),(.40,.28,.38)),((1.34,1.92,.14),(.40,.28,.38)),((.62,2.62,.46),(.46,.34,.42))]
    else:bl=[((.10,2.35,0),(.78,.48,.76)),((-.90,2.08,.12),(.62,.38,.56)),((1.02,2.16,.05),(.62,.38,.56)),((-.30,2.72,-.1),(.62,.40,.58)),((.58,2.70,.16),(.50,.34,.48)),((-.2,1.98,.70),(.50,.30,.42)),((.3,2.02,-.68),(.56,.34,.44)),((-1.42,1.82,-.05),(.36,.22,.34)),((1.52,1.88,.10),(.36,.22,.34)),((.45,2.05,.55),(.40,.26,.36))]
    tr=tube([(0,-.1,0),(.06,.5,.02),(-.05,1.05,.01),(.03,1.6,0),(0,2.3,0)],.175,.06,0,8)
    for q,b in((( .05,1.05),( .72,2.05,.05)),((-.04,.95),(-.74,2.00,.12)),((.0,1.4),(.30,2.6,-.05)),((.02,1.25),(.12,1.95,.62)),((-.02,1.3),(-.14,2.0,-.62)),((-.03,1.5),(-.40,2.7,.08))):
        a=np.array([q[0],q[1],0]);b=np.array(b);m_=(a+b)/2+np.array([(b[0]-a[0])*.12,-.10,(b[2]-a[2])*.12]);tr+=tube([a,m_,b],.070,.024,0,5)
    tr+=[C((0,.06,0),(np.sin(a)*.32,-.05,np.cos(a)*.32),.085,.030) for a in(.4,1.9,3.3,4.9)]
    g=[G(p['bark'],tr,k=.05,mat='wood',res=.044,bump=lambda P:.007*np.sin(np.arctan2(P[:,0],P[:,2])*9+P[:,1]*3))]
    c1,c2=(p['leaf'],p['leaf2']) if kind=='tree' else (p['bloom'],p['bloom2']);c0=dark(c1,(.70,.76,.82) if kind=='tree' else (.87,.77,.84))
    a=mesh(g+[G(c0,[E(c,np.array(q)*.80) for c,q in bl],k=.08,mat='leaf',res=.12)],aor=.5)
    m=join(a,crown(bl,4600,.112 if kind=='tree' else .098,c0,c1,c2,7,'#fbf3f2' if kind!='tree' else None,.16))
    if kind=='tree':
        o=[]
        for i in range(9):
            t=i*2.4;c,q=bl[i%len(bl)];d=np.array([np.sin(t)*.9,-.35,np.cos(t)*.9]);d/=np.linalg.norm(d);o.append(G(p['red'],[E(np.array(c)+d*np.array(q)*1.02,.052)],mat='shine',res=.024))
        m=join(m,mesh(o,ao=0))
    return m
def pine2():
    p=world.W['anime'];g=[G(p['bark'],[C((0,-.1,0),(0,2.7,0),.105,.03)],mat='wood',res=.05)];r=np.random.RandomState(3);V=[];N=[];K=[];I=[];AO=[];k=0;c0=dark(p['pine'],(.72,.80,.88))
    for i in range(9):
        t=i/9;R_=.92*(1-t)**.85+.10;y=.62+t*2.05;g.append(G(c0,[Cy((0,y+.10,0),R_*.62,.17,.02,r2=.05)],mat='leaf',res=.085))
        for j in range(int(34*(1-t*.55))):
            a=r.uniform(0,2*PI);l=R_*r.uniform(.82,1.08);d=np.array([np.sin(a),0,np.cos(a)]);b=np.array([d[2],0,-d[0]]);w=.17*(1-.4*t)*r.uniform(.8,1.2);q0=np.array([0,y+.30,0])+d*l*.16;q1=np.array([0,y+.06+r.uniform(-.03,.05),0])+d*l*.66;q2=np.array([0,y-.12+r.uniform(-.05,.04),0])+d*l
            n=d*.62+np.array([0,.72,0]);u=r.uniform(-.12,.12)+.25+.5*t;V+=[q0,q1-b*w,q2,q1+b*w];N+=[n]*4;K+=[np.clip(mixc(c0,p['pine'],p['pine2'],z),0,1) for z in(u-.28,u+.05,u+.42,u+.05)];AO+=[.55,.85,1,.85];I+=[(k,k+1,k+2),(k,k+2,k+3)];k+=4
    return join(mesh(g,aor=.35),raw(V,N,K,I,'leaf',AO))
def bush2():
    p=world.W['anime'];bl=[((0,.25,0),(.40,.28,.36)),((-.34,.18,.06),(.26,.20,.25)),((.36,.19,.02),(.28,.21,.27)),((.10,.18,.26),(.26,.17,.20))];c0=dark(p['leaf'],(.70,.76,.82));return join(mesh([G(c0,[E(c,np.array(q)*.82) for c,q in bl],k=.05,mat='leaf',res=.065)],aor=.25),crown(bl,900,.072,c0,p['leaf'],p['leaf2'],3,p['wht'],.07))
def stones(st,p,L=.55,H=.46,seed=1):
    r=np.random.RandomState(seed);g=[];y=0;soft=st=='clay'
    for row in range(3):
        x=-L-(.08 if row%2 else 0);h=.075-.008*row
        while x<L:
            w=r.uniform(.085,.15);c=mixc(dark(p['stone'],(.86,.86,.88)),p['stone'],p['wall'],r.uniform(.15,.72));g.append(('#%02x%02x%02x'%tuple(int(q*255) for q in c),B((x+w,y+h,r.uniform(-.015,.015)),(w*.98,h*1.02,.115-.012*row),.050 if soft else .036,(0,r.uniform(-.05,.05),r.uniform(-.05,.05)))));x+=2*w
        y+=2*h-.006
    return [G(c,[q],mat='stone',res=.030) for c,q in g]
def extras(st):
    p=world.W[st];o={};o['wall']=mesh(stones(st,p),aor=.10);soft=st=='clay'
    # a well
    g=[]
    for row in range(3):
        for i in range(9):
            a=(i+.5*(row%2))*2*PI/9;c=mixc(dark(p['stone'],(.86,.86,.88)),p['stone'],p['wall'],(.2+.5*((i*7+row*3)%5)/5));g.append(G('#%02x%02x%02x'%tuple(int(q*255) for q in c),[B((np.sin(a)*.34,.08+row*.145,np.cos(a)*.34),(.125,.078,.065),.034,(0,a,0))],mat='stone',res=.028))
    g.append(G(p['cloth2'],[Cy((0,.30,0),.30,.02,.008)],mat='glass',res=.034))
    for q in(-1,1):g.append(G(p['wood2'],[C((q*.36,.35,0),(q*.36,1.22,0),.036)],mat='wood',res=.026));g.append(G(p['roof'],[B((0,1.30,q*.17),(.50,.028,.235),.018,(q*.62,0,0))],mat='cloth',res=.030,col2=p['roof2']))
    g.append(G(p['wood'],[C((-.42,1.05,0),(.42,1.05,0),.030),Cy((0,1.05,0),.055,.12,.01,(0,0,PI/2))],mat='wood',res=.024));g.append(G(p['wood2'],[C((0,1.0,0),(0,.74,0),.008),Cy((0,.66,0),.060,.065,.010,r2=.078)],k=.004,mat='wood',res=.014));o['well']=mesh(g,aor=.15)
    # windmill tower; the sails are a separate piece that turns
    g=[G(p['wall'],[Cy((0,1.75,0),1.0,1.75,.06,r2=.66)],mat='plain',res=.085),G(p['stone'],[Cy((0,.40,0),1.06,.42,.06,r2=.98)],mat='brick',res=.075),G(p['roof'],[Cy((0,3.95,0),.86,.50,.05,r2=.06)],mat='cloth',res=.070,col2=p['roof2'],bump=lambda P:-.02*np.abs(np.sin(P[:,1]*14))),G(p['wood2'],[Cy((0,3.44,0),.90,.05,.02)],mat='wood',res=.06),G(p['door'],[B((0,.62,.93),(.26,.50,.10),.03),E((0,1.10,.90),(.26,.24,.10))],k=.02,mat='wood',res=.04)]
    for y,z in((1.95,.80),(2.85,.72)):g.append(G(p['wood2'],[E((0,y,z),(.19,.23,.10))],mat='wood',res=.035));g.append(G(p['glass'],[E((0,y,z+.04),(.14,.18,.09))],mat='glass',res=.03))
    g.append(G(p['wood2'],[C((0,3.55,.5),(0,3.55,1.12),.075)],mat='wood',res=.045));o['mill']=mesh(g,aor=.5)
    g=[G(p['wood2'],[E((0,0,0),(.13,.13,.10))],mat='wood',res=.04)]
    for i in range(4):
        a=i*PI/2+.4;c,s=np.cos(a),np.sin(a);g.append(G(p['wood2'],[C((0,0,0),(c*2.1,s*2.1,0),.060,.044)],mat='wood',res=.036))
        for t in np.linspace(.55,2.02,6):g.append(G(p['wood2'],[C((c*t,s*t,0),(c*t-s*.46,s*t+c*.46,.03),.028)],mat='wood',res=.024))
        m_=1.29;g.append(G(p['wht'],[B((c*m_-s*.235,s*m_+c*.235,-.022),(.76,.225,.034),.010,(0,0,a))],mat='cloth',res=.030))
    o['sail']=mesh(g,aor=.1);return o
def wild():
    """meadow flowers made of a few triangles each, so there can be thousands"""
    o={}
    for nm,c,c2,n,h,s in(('wf1','#f8f6ee','#e8cf7c',6,.19,.026),('wf2','#93a6d8','#f2edd2',5,.23,.027),('wf3','#e6b7c4','#f3e6b4',5,.17,.025),('wf4','#efe0a0','#d8bd68',5,.15,.022),('wf5','#b4a6d6','#efe8d4',5,.26,.022)):
        V=[];N=[];K=[];I=[]
        def q(a,col,nn):
            k=len(V);V.extend(a);N.extend([nn]*len(a));K.extend([hexc(z) for z in col]);I.extend([(k,k+i,k+i+1) for i in range(1,len(a)-1)])
        for e in((.0035,0),(0,.0035)):q([(-e[0],0,-e[1]),(e[0],0,e[1]),(e[0]*.7,h,e[1]*.7),(-e[0]*.7,h,-e[1]*.7)],['#7d9460']*2+['#9bb078']*2,(0,1,0))
        q([(0,.02,0),(.030,.075,.012),(.045,.11,.018),(.018,.070,.022)],['#7d9460','#93a86e','#a3b87c','#93a86e'],(0,1,0));q([(0,.03,0),(-.028,.08,.016),(-.040,.105,.022),(-.014,.072,.026)],['#7d9460','#93a86e','#a3b87c','#93a86e'],(0,1,0))
        heads=[(0,h,0)] if nm!='wf5' else [(0,h,0),(.012,h-.035,.006),(-.012,h-.055,-.006),(.008,h-.08,-.010)]
        for hx,hy,hz in heads:
            for i in range(n):
                a=i*2*PI/n;ti=.95 if nm!='wf5' else .6;ry=lambda x,y,z:np.array([x,y*np.cos(ti)-z*np.sin(ti)*-1*0+(-z)*np.sin(ti),y*np.sin(ti)+z*np.cos(ti)]);d=ry(np.cos(a),.30,np.sin(a));b=ry(-np.sin(a),0,np.cos(a));p0=np.array([hx,hy,hz]);q([p0,p0+d*s*.62-b*s*.36,p0+d*s*1.05,p0+d*s*.62+b*s*.36],[c]*4,(0,1,0))
            q([np.array([hx,hy,hz])+ry(s*.30*np.cos(a),s*.22,s*.30*np.sin(a)) for a in np.arange(5)*2*PI/5],[c2]*5,(0,1,0))
        o[nm]=raw(V,N,K,I,'leaf')
    return o

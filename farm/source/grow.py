"""The windmill, a ladder, and every plant at every age."""
from sdf import *
import world
from quiet import dark,mixc
from world import leafp
PI=np.pi
hx=lambda c:'#%02x%02x%02x'%tuple(int(q*255) for q in np.clip(c,0,1))
def mill2():
    p=world.W['anime'];R=lambda y:1.10-.48*(y+1.2)/5.7;o={};g=[]
    # tower and stone foot both go deep into the hill
    g.append(G(p['wall'],[Cy((0,1.65,0),1.10,2.85,.05,r2=.62)],mat='plain',res=.085));g.append(G(p['stone'],[Cy((0,-.28,0),1.17,.95,.05,r2=1.015)],mat='brick',res=.075))
    g.append(G(p['stone'],[Cy((0,.69,0),1.055,.045,.03)],mat='stone',res=.045))
    # a proper doorway: stone surround standing out from the wall, door set into it, steps
    g.append(G(p['stone'],[B((0,.40,1.00),(.42,.95,.22),.04),Cy((0,1.22,1.00),.42,.22,.04,(PI/2,0,0))],k=.03,mat='stone',res=.034))
    g.append(G(p['door'],[B((0,.42,1.205),(.275,.86,.035),.02),Cy((0,1.20,1.205),.275,.035,.015,(PI/2,0,0))],k=.015,mat='wood',res=.024,bump=lambda P:.008*(np.abs(np.sin(P[:,0]*PI/.138))<.16)))
    for y in(.36,1.02):g.append(G(p['wood2'],[B((-.09,y,1.245),(.17,.022,.010),.008)],mat='wood',res=.014))
    g.append(G(p['yel'],[E((.17,.68,1.262),(.030,.030,.022))],mat='shine',res=.012));g.append(G(p['stone'],[B((0,-.30,1.42),(.44,.34,.24),.04),B((0,-.42,1.74),(.50,.34,.20),.04)],k=0,mat='stone',res=.036))
    g.append(G(p['roof'],[B((q*.25,1.76,1.10),(.34,.035,.34),.02,(0,0,-q*.55)) for q in(-1,1)],k=.02,mat='cloth',res=.030,col2=p['roof2']))
    # lamp over the door
    g.append(G(p['wood2'],[C((.56,1.30,1.02),(.56,1.34,1.26),.018)],mat='wood',res=.016));g.append(G(p['yel'],[E((.56,1.24,1.26),(.055,.075,.055))],mat='glass',res=.016))
    # balcony all the way round, with a gap in the rail where the ladder comes up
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
    # windows with frames sitting on the wall
    for a,y in((0,2.75),(0,3.55),(1.9,2.75),(-1.9,2.75),(2.6,.95),(-1.25,1.05)):
        r=R(y);M_=rot((0,a,0));at=lambda x,yy,z:tuple(M_@np.array([x,yy,z]))
        g.append(G(p['wood2'],[E(at(0,y,r-.02),(.20,.25,.075),(0,a,0))],mat='wood',res=.032));g.append(G(p['glass'],[E(at(0,y,r+.012),(.150,.198,.070),(0,a,0))],mat='glass',res=.030));g.append(G(p['wood2'],[C(at(0,y-.19,r+.075),at(0,y+.19,r+.075),.019),C(at(-.14,y,r+.075),at(.14,y,r+.075),.019)],k=.004,mat='wood',res=.019))
    g.append(G(p['roof'],[Cy((0,4.98,0),.84,.52,.05,r2=.05)],mat='cloth',res=.062,col2=p['roof2'],bump=lambda P:-.02*np.abs(np.sin(P[:,1]*14))));g.append(G(p['wood2'],[Cy((0,4.47,0),.87,.045,.02)],mat='wood',res=.052));g.append(G(p['wood2'],[C((0,4.45,.40),(0,4.45,1.42),.070)],mat='wood',res=.042))
    import sdf
    sdf.RK[0]=1.32;o['mill']=mesh(g,aor=.4);sdf.RK[0]=1.
    # a ladder that leans on the side of the house
    g=[];f=lambda s,t:(.0,t*2.25-.12,.0)
    for s in(-.17,.17):g.append(G(p['wood2'],[C((s,-.15,.30),(s,2.18,0),.028)],mat='wood',res=.022))
    for i in range(11):t=(i+.8)/11.6;g.append(G(p['wood'],[C((-.17,-.15+2.33*t,.30*(1-t)),(.17,-.15+2.33*t,.30*(1-t)),.019)],mat='wood',res=.018))
    o['ladder']=mesh(g,aor=.08);return o
def ages():
    p=world.W['anime'];o={};st,lf,l2=p['stem'],p['leaf'],p['leaf2'];yg='#a9c176';pale='#c3d596'
    ref=lambda c,pr,res,mat='leaf',k=.010,**q:G(c,pr,k=k,mat=mat,res=res,**q)
    soil=[G(dark(p['soil'],(.86,.84,.84)),[E((0,.0,0),(.155,.062,.145))],mat='plain',res=.017,bump=lambda P:.009*np.sin(P[:,0]*60)*np.sin(P[:,2]*55),cut=[B((0,-.08,0),(.3,.07,.3),.001)])]
    # freshly sown: pale seeds pressed into the soil
    o['seeds']=mesh(soil+[G('#f0e2bd',[E((np.sin(a)*r,.053-r*.16,np.cos(a)*r),(.017,.011,.022),(0,a*2.3,0))],res=.0065,mat='shine') for a,r in((0,.0),(.6,.062),(1.9,.070),(3.1,.060),(4.2,.072),(5.4,.064))],aor=.05)
    # a little sign for each plant, in its own colour
    for k,c in dict(radish=p['rad'],tulip=p['red'],strawberry='#d9606a',wheat=p['whe'],cabbage=p['cab'],lavender=p['vio'],sunflower=p['yel']).items():
        o['tag_'+k]=mesh([G(p['wood'],[C((0,-.03,0),(0,.13,0),.0075)],mat='wood',res=.0095),G('#f2ead9',[B((0,.155,0),(.050,.034,.008),.008)],mat='wood',res=.0095),G(c,[E((0,.155,.009),(.022,.022,.006)),E((0,.155,-.009),(.022,.022,.006))],mat='cloth',res=.0065)],aor=.03)
    # two first leaves pushing up, bigger than before so you notice them
    o['sprout']=mesh([ref(st,[C((0,0,0),(.004,.10,0),.012,.010),E((.046,.122,0),(.048,.013,.026),(0,0,.45)),E((-.041,.130,.004),(.043,.012,.024),(0,0,-.55)),E((.004,.150,.026),(.016,.009,.030),(-.7,0,0))],.0082,col2=l2)],aor=.05)
    # radish: leaves first, the root shows when it is ready
    g=[]
    for i in range(5):a=i*1.257+.2;d=np.array([np.sin(a),0,np.cos(a)]);t=np.array([0,.01,0]);e=d*.095+np.array([0,.165+.03*(i%2),0]);g.append(ref(st,[C(t,e,.010),E(e,(.036,.012,.066),(-.95,a,0))],.0115,k=.012,col2=l2))
    o['radish_2']=mesh(g,aor=.07)
    # tulip: blades, then closed green buds
    bl=lambda s,n:[ref(st,[leafp(i*2.1+.4,.20*s,.026,.05,.16*s)],.0110,col2=yg) for i in range(n)]
    o['tulip_2']=mesh(bl(.95,4),aor=.06);g=bl(1.05,4)
    for x,z,h in((0,0,.28),(.10,.05,.23),(-.09,.06,.21),(.02,-.10,.25)):g+=[ref(st,[C((x*.4,0,z*.4),(x,h,z),.011)],.012),ref(yg,[E((x,h+.030,z),(.024,.044,.024))],.0105,col2=pale)]
    o['tulip_3']=mesh(g,aor=.06)
    # strawberry: leaves, white flowers, green berries, then red
    def sb(n,s,extra):
        g=[ref(st,[C((0,0,0),(0,.08,0),.016)],.014)]
        for i in range(n):
            a=i*2.4;l=(.18+.04*(i%3))*s;d=np.array([np.sin(a),0,np.cos(a)]);c=d*l*.72+np.array([0,(.11+.035*(i%3))*s,0]);g.append(ref(st if i%2 else lf,[C((0,.04,0),c,.009),*[E(c+np.array([np.sin(a+t)*.042,.004,np.cos(a+t)*.042]),(.036,.013,.052),(.15,a+t,0)) for t in(-1.1,0,1.1)]],.0150,k=.012))
        for i,a in enumerate((.3,1.5,2.7,4.2,5.4)):
            x,z=np.sin(a)*.20,np.cos(a)*.20
            if extra=='flower':g+=[G(p['wht'],[E((x+.022*np.cos(t),.185+.02*(i%2),z+.022*np.sin(t)),(.019,.008,.019)) for t in np.arange(5)*1.257],k=.005,res=.0085),G(p['yel'],[E((x,.193+.02*(i%2),z),.011)],res=.007)]
            if extra=='green':g+=[G('#cfd9a0',[E((x,.060,z),(.036,.036,.036)),E((x,.038,z),(.022,.028,.022))],k=.02,mat='shine',res=.0095),ref(st,[C((x,.09,z),(x*.6,.15,z*.6),.007)],.0095)]
        return mesh(g,aor=.06)
    o['strawberry_2']=sb(5,.80,'');o['strawberry_3']=sb(7,1.0,'flower');o['strawberry_4']=sb(8,1.0,'green')
    # wheat: green grass, green ears, gold
    def wh(n,h,c,ear):
        g=[];r=np.random.RandomState(1)
        for i in range(n):
            a=i*2.4;q=.10*np.sqrt(i/7);x,z=np.sin(a)*q*1.3,np.cos(a)*q*1.3;H=h*(1+.16*r.rand());g.append(ref(c,[C((x,0,z),(x*1.9,H,z*1.9),.0105,.007)],.0125))
            if ear:g.append(ref(ear,[E((x*1.9+.02*(1 if j%2 else -1),H+j*.034,z*1.9),(.019,.027,.018)) for j in range(5)],.0140,mat='plain',k=.006))
            else:g.append(ref(c,[leafp(a+1,.16,.013,h*.35,.10)],.0115))
        return mesh(g,aor=.08)
    o['wheat_2']=wh(8,.17,yg,None);o['wheat_3']=wh(7,.40,'#a4b96c','#bccb80')
    # cabbage: open leaves, then a small head
    def cb(n,s,head):
        g=[G(pale,[E((0,.10*s,0),(.085*s,.080*s,.085*s))],mat='leaf',res=.018)] if head else []
        for i in range(n):
            a=i*2.4;k=i/n;Rr=(.075+.075*k)*s;c=np.array([np.sin(a)*Rr,(.085-.03*k)*s,np.cos(a)*Rr]);g.append(G(p['cab'] if i%2 else l2,[E(c,(.066*s,.013,.082*s),(-(.90-.45*k),a,0))],mat='leaf',res=.0150))
        return mesh(g,aor=.07)
    o['cabbage_2']=cb(6,.85,0);o['cabbage_3']=cb(9,.98,1)
    # lavender: grey-green bush, then pale buds
    def lv(h,bud):
        g=[ref(st,[E((0,.055,0),(.095,.065,.095))],.0185,bump=lambda P:.010*np.sin(np.arctan2(P[:,0],P[:,2])*11))]
        for i in range(8):
            a=i*2.4;q=.07*np.sqrt(i/8);x,z=np.sin(a)*q,np.cos(a)*q;H=h+.04*(i%3);g.append(ref('#93a889',[C((x,0,z),(x*2.4,H,z*2.4),.0085)],.0120))
            if bud:g.append(ref('#b9b6d2',[E((x*2.4,H+j*.026,z*2.4),(.016,.016,.016)) for j in range(4)],.0120,mat='plain',k=.005))
        return mesh(g,aor=.06)
    o['lavender_2']=lv(.15,0);o['lavender_3']=lv(.27,1)
    # sunflower: the slow one, with the most to see
    def sf(H,leaves,bud):
        g=[ref(st,tube([(0,0,0),(.015,H*.4,-.01),(-.01,H*.8,0),(0,H,.02)],.014+.010*H,.011+.006*H,0,6),.0175)]
        for i in range(leaves):y=H*(.22+.66*i/max(1,leaves-1)) if leaves>1 else H*.7;s=.55+.45*min(1,H/.7);g.append(ref(lf,[leafp(.9+i*2.3,.25*s,.070*s,y,.05*s)],.0165))
        if bud==1:g.append(ref(yg,[E((0,H+.03,.03),(.060,.062,.055)),*[E((.045*np.cos(t),H+.05,.03+.045*np.sin(t)),(.020,.045,.020),(.3*np.sin(t),0,-.3*np.cos(t))) for t in np.arange(6)*1.047]],.0150,k=.018))
        if bud==2:
            c=np.array([0,H+.02,.06]);g.append(ref(yg,[E(c-np.array([0,0,.02]),(.078,.078,.045))],.0150));g.append(G('#8a6555',[E(c+np.array([0,0,.018]),(.050,.050,.026))],mat='wool',res=.0130))
            for i in range(11):a=i*2*PI/11;q=c+np.array([np.cos(a)*.078,np.sin(a)*.078,.030]);g.append(G(p['yel'],[E(q,(.040,.022,.016),(0,0,a))],res=.0130))
        return mesh(g,aor=.08)
    o['sunflower_2']=sf(.17,4,0);o['sunflower_3']=sf(.44,4,0);o['sunflower_4']=sf(.76,5,1);o['sunflower_5']=sf(.92,5,2);return o
def more():
    o=mill2();o.update(ages());return o

"""Things to build with, for the farm: hay, swing, picnic, table, mushrooms and so on."""
from sdf import *
import world
from quiet import dark,mixc
PI=np.pi
def things():
    p=world.W['anime'];o={};wd,w2=p['wood'],p['wood2'];hx=lambda c:'#%02x%02x%02x'%tuple(int(q*255) for q in np.clip(c,0,1))
    # a bale of hay with two bands
    st=lambda P:.012*np.sin(P[:,1]*70+4*np.sin(P[:,0]*9))*np.cos(P[:,0]*23+P[:,2]*31)
    o['hay']=mesh([G('#cdb981',[B((0,.21,0),(.42,.21,.27),.07)],mat='cloth',res=.030,bump=st,col2='#dccb96')]+[G('#a98d70',[B((x,.21,0),(.016,.222,.282),.05)],mat='cloth',res=.022) for x in(-.20,.20)],aor=.12)
    o['stepstone']=mesh([G(p['stone'],[Cy((0,.0,0),.24,.035,.03)],mat='stone',res=.024,bump=lambda P:.022*np.cos(np.arctan2(P[:,0],P[:,2])*5+1)),G(p['stone'],[Cy((.33,.0,.12),.13,.030,.026)],mat='stone',res=.022)],aor=.08)
    # picnic blanket: red and white squares
    def chk(v,n,c):
        k=(np.floor(v[:,0]/.15+100)+np.floor(v[:,2]/.15+100))%2;e=(np.abs(v[:,0])>.655)|(np.abs(v[:,2])>.505);q=np.where(k[:,None]>0,hexc('#f3ece0'),hexc('#c4616b'));return np.where(e[:,None],hexc('#f3ece0'),q)
    o['blanket']=mesh([G('#ffffff',[B((0,.012,0),(.70,.014,.55),.012)],mat='cloth',res=.022,paint=chk,bump=lambda P:-.006*np.sin(P[:,0]*7+1)*np.sin(P[:,2]*8)),G(wd,[Cy((.48,.10,-.33),.13,.085,.02,r2=.155)],mat='wood',res=.020,bump=lambda P:-.004*np.sin(P[:,1]*110)),G(wd,[T((.48,.19,-.33),.13,.012,(PI/2,.4,0))],mat='wood',res=.014)]+[G(p['red'],[E((.44+.07*i,.20,-.35+.05*(i%2)),.045)],mat='shine',res=.016) for i in range(2)],aor=.08)
    g=[G(wd,[Cy((0,.44,0),.43,.030,.018)],mat='wood',res=.026,bump=lambda P:.004*(np.abs(np.sin(P[:,0]*21))<.12)),G(w2,[C((0,.42,0),(0,.05,0),.050),C((0,.10,0),(.24,.02,.0),.035,.028),C((0,.10,0),(-.12,.02,.21),.035,.028),C((0,.10,0),(-.12,.02,-.21),.035,.028)],k=.03,mat='wood',res=.024),G(p['cloth2'],[Cy((.10,.50,.06),.045,.045,.010,r2=.055)],mat='stone',res=.012)]
    for i in range(5):a=i*1.257;g.append(G([p['bloom'],p['wht']][i%2],[E((.10+.035*np.cos(a),.57,.06+.035*np.sin(a)),(.026,.018,.026))],res=.010))
    o['table']=mesh(g,aor=.12)
    o['stool']=mesh([G(wd,[Cy((0,.255,0),.165,.025,.016)],mat='wood',res=.020),*[G(w2,[C((np.sin(a)*.09,.25,np.cos(a)*.09),(np.sin(a)*.13,.0,np.cos(a)*.13),.022)],mat='wood',res=.018) for a in(.3,2.4,4.5)]],aor=.09)
    # red mushroom you can bounce on, with two little ones
    def cap(c,r,h):
        g=[G('#f1e8d8',[C((c[0],-.03,c[1]),(c[0],h,c[1]),r*.36,r*.30)],mat='plain',res=max(.014,r*.075)),G('#bf5058',[E((c[0],h,c[1]),(r,r*.62,r))],mat='cloth',res=max(.013,r*.075),cut=[B((c[0],h-r*.52,c[1]),(r*1.2,r*.42,r*1.2),.02)],ck=.03,col2='#d0646a')]
        for i in range(8):
            a=i*2.4;t=.30+.085*i;d=np.array([np.sin(a)*np.sin(t),np.cos(t),np.cos(a)*np.sin(t)]);g.append(G('#f7f0e4',[E(np.array([c[0],h,c[1]])+d*np.array([r,r*.62,r])*.99,(r*.13,r*.075,r*.13))],res=max(.010,r*.045)))
        return g
    o['mushroom']=mesh(cap((0,0),.36,.32)+cap((.42,.16),.13,.15)+cap((.30,-.26),.09,.10),aor=.14)
    # a friendly scarecrow
    g=[G(w2,[C((0,0,0),(0,1.05,0),.035),C((-.46,.86,0),(.46,.86,0),.026)],k=.01,mat='wood',res=.024),G('#e9dcc2',[E((0,1.16,0),(.145,.150,.140))],mat='cloth',res=.018),G('#8aa3b2',[C((0,.60,0),(0,.86,0),.135,.105),C((-.36,.86,0),(.36,.86,0),.068)],k=.05,mat='cloth',res=.022),G('#c4616b',[T((0,1.02,0),.085,.030)],mat='cloth',res=.016),G('#dcc78a',[Cy((0,1.27,0),.27,.012,.010),Cy((0,1.36,0),.13,.09,.03,r2=.085)],k=.03,mat='cloth',res=.019),G('#c4616b',[T((0,1.30,0),.128,.016)],mat='cloth',res=.013)]
    for q in(-1,1):
        g.append(G('#4a3a3c',[E((q*.052,1.175,.128),(.014,.018,.010))],res=.0075));g.append(G('#d99a96',[E((q*.085,1.13,.112),(.020,.013,.010))],res=.009))
        for i in range(5):g.append(G('#dcc78a',[C((q*.42,.86,0),(q*.53,.86+.05*np.sin(i*1.3),.05*np.cos(i*1.3)),.011,.006)],res=.011))
    g.append(G('#4a3a3c',[C((-.03,1.105,.137),(0,1.095,.142),.006),C((0,1.095,.142),(.03,1.105,.137),.006)],k=.003,res=.006));o['scarecrow']=mesh(g,aor=.12)
    # little flags between two posts
    g=[]
    for q in(-1,1):g.append(G(w2,[C((q*.95,0,0),(q*.95,1.42,0),.032),E((q*.95,1.44,0),.05)],mat='wood',res=.024))
    sag=lambda x:1.38-.20*(1-(x/.95)**2);g.append(G('#efe6d6',tube([(x,sag(x),0) for x in np.linspace(-.95,.95,9)],.009,.009,0,18),k=.004,mat='cloth',res=.013))
    for i in range(7):
        x=-.78+i*.26;y=sag(x);c=['#c4616b','#f3ece0','#8aa3b2'][i%3];V=np.array([(x-.085,y,.006),(x+.085,y,.006),(x,y-.19,.006),(x-.085,y,-.006),(x+.085,y,-.006),(x,y-.19,-.006)]);fl=raw(V,[(0,0,1)]*3+[(0,0,-1)]*3,[hexc(c)]*6,[(0,2,1),(3,4,5)],'cloth');g.append(fl)
    o['bunting']=join(mesh([q for q in g if isinstance(q,G)],aor=.08),*[q for q in g if not isinstance(q,G)])
    # a swing wide enough for two: frame here, seat as its own piece
    g=[G(wd,[C((-1.0,1.62,0),(1.0,1.62,0),.055)],mat='wood',res=.032)]
    for q in(-1,1):
        for z in(-1,1):g.append(G(wd,[C((q*.84,1.62,0),(q*.92,0,z*.42),.046,.050)],mat='wood',res=.030))
        g.append(G(w2,[C((q*.88,.62,-.27),(q*.88,.62,.27),.026)],mat='wood',res=.022))
        for i in range(4):g.append(G([p['bloom'],p['wht'],p['bloom2']][i%3],[E((q*(.70+.09*i),1.69+.02*(i%2),.03*(-1)**i),(.045,.036,.045))],res=.020))
    o['swing']=mesh(g,aor=.15)
    g=[G(wd,[B((0,.355,0),(.56,.022,.15),.014)],mat='wood',res=.026),G(p['cloth'],[B((0,.385,0),(.46,.020,.125),.018)],mat='cloth',res=.024)]
    for q in(-1,1):g.append(G('#d9cdb4',[C((q*.52,.36,.10),(q*.52,.62,0),.011),C((q*.52,.36,-.10),(q*.52,.62,0),.011),C((q*.52,.62,0),(q*.52,1.60,0),.013)],k=.004,mat='cloth',res=.017))
    o['swingseat']=mesh(g,aor=.08)
    # farming bits
    o['mound']=mesh([G(p['soil'],[E((0,.0,0),(.16,.055,.15))],mat='plain',res=.016,bump=lambda P:.008*np.sin(P[:,0]*60)*np.sin(P[:,2]*55),cut=[B((0,-.08,0),(.3,.07,.3),.001)])],aor=.06)
    o['wet']=mesh([G(dark(p['soil'],(.62,.60,.62)),[E((0,.004,0),(.165,.056,.155))],mat='shine',res=.016,bump=lambda P:.008*np.sin(P[:,0]*60)*np.sin(P[:,2]*55),cut=[B((0,-.08,0),(.3,.07,.3),.001)])],aor=.06)
    o['sprout']=mesh([G(p['stem'],[C((0,0,0),(.004,.085,0),.010,.008),E((.038,.105,0),(.040,.011,.022),(0,0,.45)),E((-.034,.112,.004),(.036,.010,.020),(0,0,-.55)),E((.004,.13,.022),(.014,.008,.026),(-.7,0,0))],k=.010,mat='leaf',res=.0075,col2=p['leaf2'])],aor=.05)
    g=[G('#8aa3b2',[Cy((0,.09,0),.085,.085,.014,r2=.075),C((.0,.06,.07),(0,.15,.215),.017,.013),Cy((0,.158,.228),.034,.007,.004,(-.95,0,0))],k=.010,mat='stone',res=.011),G('#6f8a9a',[T((0,.15,-.045),.080,.011,(0,0,PI/2))],mat='stone',res=.010),G('#f3ece0',[T((0,.055,0),.086,.007)],res=.008)]
    o['can']=mesh(g,aor=.06)
    return o

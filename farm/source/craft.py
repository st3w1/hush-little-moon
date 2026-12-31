"""What you gather, the tools, stumps, a campfire, and the small signs for tree seeds."""
from sdf import *
import world
from quiet import dark,mixc
from world import leafp
PI=np.pi
def craft():
    p=world.W['anime'];o={};wd,w2,st=p['wood'],p['wood2'],p['stone'];end='#e6cfa6';clay='#b98f86';steel='#aebac0'
    def log(a,b,r,res=.017):
        a,b=np.array(a,float),np.array(b,float);d=(b-a)/np.linalg.norm(b-a)
        return [G(w2,[C(a,b,r)],mat='wood',res=res,bump=lambda P:.004*np.sin(P@np.array([61,47,53.]))),G(end,[C(a-d*r*.62,a-d*r*.98,r*.62),C(b+d*r*.62,b+d*r*.98,r*.62)],mat='wood',res=res*.8)]
    # ---- in the bag
    o['wood']=mesh(log((-.17,.065,-.07),(.17,.065,-.07),.062)+log((-.17,.065,.075),(.17,.065,.075),.062)+log((-.16,.175,0),(.18,.175,0),.062),aor=.06)
    o['stone']=mesh([G(st,[B((-.07,.075,0),(.085,.070,.080),.045,(0,.4,.15)),B((.095,.060,.03),(.070,.055,.065),.038,(0,1.1,0)),B((.02,.175,.01),(.065,.050,.060),.036,(.1,.2,.2))],k=.006,mat='stone',res=.014,bump=lambda P:.006*np.sin(P[:,0]*37)*np.sin(P[:,2]*41))],aor=.06)
    g=[G('#dcca92',[C((.018*np.sin(i*2.4)*np.sqrt(i),.0,.018*np.cos(i*2.4)*np.sqrt(i)),(.034*np.sin(i*2.4)*np.sqrt(i),.34+.02*(i%3),.034*np.cos(i*2.4)*np.sqrt(i)),.012,.009) for i in range(15)],k=.004,mat='cloth',res=.013,col2='#c9b377'),G('#a98d70',[T((0,.15,0),.075,.018)],mat='cloth',res=.012)]
    o['straw']=mesh(g,aor=.06)
    o['clay']=mesh([G(clay,[E((0,.075,0),(.135,.090,.115)),E((.085,.060,.055),(.070,.055,.065))],k=.04,mat='shine',res=.015,bump=lambda P:.007*np.sin(P[:,0]*24+1)*np.sin(P[:,1]*31))],aor=.06)
    o['wool']=mesh([G('#f4eee2',[E((0,.11,0),(.10,.095,.10)),*[E((.075*np.cos(t),.095+.035*np.sin(t*2),.075*np.sin(t)),.058) for t in np.arange(7)*.898],E((0,.18,0),.06)],k=.02,mat='wool',res=.015)],aor=.06)
    o['seedA']=mesh([G('#7d5a50',[E((-.045,.045,0),(.030,.050,.022),(0,0,.5)),E((.045,.040,.02),(.030,.050,.022),(0,0,-.6)),E((0,.040,-.045),(.030,.048,.022),(.4,0,.1))],mat='shine',res=.0095),G(p['leaf'],[leafp(.6,.09,.030,.085,.02)],mat='leaf',res=.0095)],aor=.04)
    o['seedB']=mesh([G('#a8606c',[E((-.045,.042,0),.040),E((.045,.040,.02),.038),E((0,.040,-.050),.036)],mat='shine',res=.0095),G(p['bloom'],[E((.030*np.cos(t),.105,.030*np.sin(t)),(.024,.009,.024)) for t in np.arange(5)*1.257],k=.004,res=.008)],aor=.04)
    o['seedP']=mesh([G('#84644f',[E((0,.085,0),(.055,.085,.055))]+[E((.050*np.sin(i*2.4)*(1-.10*(i//5)),.035+.028*(i//5)*1.0+.004*(i%5),.050*np.cos(i*2.4)*(1-.10*(i//5))),(.024,.014,.024)) for i in range(25)],k=.004,mat='wood',res=.0095,col2='#a4836a')],aor=.04)
    # ---- lying and growing around the world
    o['stick']=mesh([G(w2,[C((-.24,.022,-.02),(.05,.030,.02),.020,.017),C((.05,.030,.02),(.25,.022,-.03),.017,.011),C((.04,.030,.02),(.14,.040,.12),.012,.008),C((-.12,.030,0),(-.17,.036,.10),.011,.007)],k=.008,mat='wood',res=.012),G(p['leaf'],[E((.165,.052,.145),(.030,.008,.018),(0,.7,.2))],mat='leaf',res=.010),G(end,[E((-.255,.022,-.021),(.006,.016,.016))],mat='wood',res=.007)],aor=.04)
    o['pebble']=mesh([G(st,[E((0,.035,0),(.085,.052,.070),(0,.4,0)),E((.120,.022,.05),(.052,.034,.046)),E((-.09,.020,.085),(.044,.030,.040))],mat='stone',res=.013)],aor=.05)
    r=np.random.RandomState(4);g=[]
    for i in range(13):
        a=i*2.4;q=.055*np.sqrt(i/3);g.append(G('#b9b877' if i%3 else '#cfc88d',[leafp(a,.16+.05*r.rand(),.016,.34+.13*r.rand(),.10)],mat='leaf',res=.0135))
    for i in range(6):
        a=i*1.047+.3;x,z=np.sin(a)*.14,np.cos(a)*.14;h=.44+.05*(i%2);g.append(G('#cfc08a',[C((x*.25,0,z*.25),(x,h,z),.007)],mat='leaf',res=.0115));g.append(G('#e6d7a4',[E((x*(1+.05*j),h+j*.026,z*(1+.05*j)),(.015-.0015*j,.021,.015-.0015*j)) for j in range(4)],k=.006,res=.0105))
    o['tuft']=mesh(g,aor=.10)
    # a big stone with a paler broken face, so you can tell it from an ordinary rock
    o['ore']=mesh([G(st,[B((0,.20,0),(.30,.24,.24),.10,(.05,.3,.08)),B((.27,.10,.10),(.17,.16,.17),.07,(0,.9,.1)),B((-.24,.09,.13),(.15,.14,.14),.06,(0,.5,-.1))],k=.03,mat='stone',res=.030,bump=lambda P:.014*np.sin(P[:,0]*15+2)*np.sin(P[:,2]*17)*np.sin(P[:,1]*13)),G('#dfe3df',[B((.02,.27,.215),(.105,.075,.045),.022,(.2,.3,.3)),B((.28,.13,.255),(.055,.045,.030),.015,(.1,.5,0)),B((-.13,.40,.05),(.070,.030,.055),.016,(0,.4,.2))],k=.004,mat='shine',res=.017)],aor=.18)
    o['claypit']=mesh([G(clay,[E((0,.0,0),(.33,.095,.26)),E((.12,.045,.05),(.13,.075,.11)),E((-.12,.035,-.04),(.12,.065,.10))],k=.04,mat='shine',res=.024,bump=lambda P:.008*np.sin(P[:,0]*22+1)*np.sin(P[:,2]*19),cut=[B((0,-.12,0),(.5,.11,.5),.001)]),G('#d0aba2',[E((.14,.108,.06),(.050,.016,.040)),E((-.10,.090,-.03),(.045,.015,.036))],mat='shine',res=.014)],aor=.08)
    ring=lambda P:.0
    o['stump']=mesh([G(w2,[Cy((0,.10,0),.165,.13,.020,r2=.19),*[C((np.sin(a)*.13,.03,np.cos(a)*.13),(np.sin(a)*.29,-.03,np.cos(a)*.29),.045,.025) for a in(.4,1.9,3.2,4.9)]],k=.03,mat='wood',res=.022,bump=lambda P:.007*np.sin(np.arctan2(P[:,0],P[:,2])*17)),G(end,[Cy((0,.232,0),.140,.010,.006)],mat='wood',res=.016,bump=lambda P:-.004*(np.abs(np.sin(np.hypot(P[:,0],P[:,2])*70))<.25)),G(p['leaf'],[E((.15,.235,.06),(.030,.008,.020),(0,.4,.3)),E((.17,.215,.02),(.028,.008,.018),(0,-.3,-.2))],mat='leaf',res=.011)],aor=.10)
    # ---- tools: held at the origin, the handle runs up
    o['axe']=mesh([G(wd,[C((0,-.12,0),(0,.36,0),.016,.014)],mat='wood',res=.012),G('#c4616b',[C((0,-.12,0),(0,-.02,0),.019)],mat='cloth',res=.011),G(steel,[B((0,.31,.065),(.012,.045,.060),.008),B((0,.31,.115),(.009,.075,.022),.007)],k=.012,mat='shine',res=.012),G('#e6ecee',[B((0,.31,.142),(.005,.076,.008),.004)],mat='shine',res=.009)],aor=.04)
    o['pickaxe']=mesh([G(wd,[C((0,-.12,0),(0,.36,0),.016,.014)],mat='wood',res=.012),G('#8aa3b2',[C((0,-.12,0),(0,-.02,0),.019)],mat='cloth',res=.011),G(steel,[C((0,.345,0),(0,.325,.12),.020,.015),C((0,.325,.12),(0,.265,.20),.015,.006),C((0,.345,0),(0,.325,-.12),.020,.015),C((0,.325,-.12),(0,.265,-.20),.015,.006)],k=.008,mat='shine',res=.011)],aor=.04)
    o['hammer']=mesh([G(wd,[C((0,-.09,0),(0,.21,0),.014)],mat='wood',res=.011),G(w2,[B((0,.215,0),(.034,.036,.075),.012)],mat='wood',res=.012),G(end,[B((0,.215,.077),(.028,.030,.004),.003),B((0,.215,-.077),(.028,.030,.004),.003)],mat='wood',res=.009)],aor=.04)
    # pieces that fly off, and the mark an axe leaves
    o['chunk']=mesh([G(st,[B((0,.022,0),(.028,.020,.023),.010,(.2,.5,.3)),B((.018,.018,.012),(.016,.013,.018),.007,(0,.9,.2))],k=.004,mat='stone',res=.0085)],aor=.02)
    o['splint']=mesh([G(end,[B((0,.010,0),(.040,.007,.014),.004,(0,0,.12))],mat='wood',res=.0075),G(w2,[B((.004,.019,0),(.034,.004,.012),.003,(0,0,.12))],mat='wood',res=.0075)],aor=.02)
    o['notch']=mesh([G(end,[E((0,0,-.01),(.105,.048,.030)),E((0,.022,-.012),(.080,.040,.026))],k=.01,mat='wood',res=.0115),G(dark(end,(.72,.66,.62)),[C((-.085,-.004,.016),(.085,-.004,.016),.008)],mat='wood',res=.0085)],aor=.03)
    # ---- a campfire to sit around
    g=[]
    for i in range(9):a=i*2*PI/9;g.append(G(st if i%2 else dark(st,(.9,.9,.93)),[E((np.sin(a)*.31,.045,np.cos(a)*.31),(.085,.070,.070),(0,a,0))],mat='stone',res=.018))
    for i in range(5):a=i*1.257+.3;g+=log((np.sin(a)*.20,.05,np.cos(a)*.20),(np.sin(a+.3)*.02,.25,np.cos(a+.3)*.02),.035,.015)
    g.append(G('#ffd9a0',[E((0,.05,0),(.15,.045,.15))],mat='glass',res=.018));g.append(G('#5a4a4a',[E((0,.012,0),(.25,.025,.25))],res=.022))
    o['campfire']=mesh(g,aor=.12)
    for k,c in dict(apple=p['red'],blossom=p['bloom'],pine='#5f8078').items():
        o['tag_'+k]=mesh([G(p['wood'],[C((0,-.03,0),(0,.13,0),.0075)],mat='wood',res=.0095),G('#f2ead9',[B((0,.155,0),(.050,.034,.008),.008)],mat='wood',res=.0095),G(c,[E((0,.155,.009),(.022,.022,.006)),E((0,.155,-.009),(.022,.022,.006))],mat='cloth',res=.0065)],aor=.03)
    return o

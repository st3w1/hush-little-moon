from sdf import *
PI=np.pi
W=dict(
 story=dict(leaf='#8fae7a',leaf2='#b3c98f',pine='#6f9484',pine2='#94b39c',bloom='#e3a9b8',bloom2='#f3d0d4',bark='#8d7260',wall='#f6ecd8',roof='#7f9bb0',roof2='#6a86a0',wood='#a88a70',wood2='#8a6f5c',door='#c08a94',glass='#cfe0dc',stone='#b5ada6',soil='#8f7462',stem='#83a06c',red='#cf6f78',yel='#efd88a',vio='#a99ac6',whe='#e6cf8c',cab='#a9c79a',rad='#d487a0',wht='#fbf5e8',cloth='#dfa5b0',cloth2='#8fb0b8',r=.05),
 clay=dict(leaf='#5fcf8a',leaf2='#8be8a0',pine='#2fb59a',pine2='#62d8b4',bloom='#ff9ac6',bloom2='#ffc6e0',bark='#a5705f',wall='#fff3e2',roof='#ff7fa8',roof2='#ff6596',wood='#d9a07c',wood2='#b87d62',door='#4fb6e8',glass='#c8f2ff',stone='#b9b4cc',soil='#9a6658',stem='#4fc07a',red='#ff4f72',yel='#ffd94f',vio='#a88bff',whe='#ffe07a',cab='#8fe38a',rad='#ff6fa8',wht='#ffffff',cloth='#ffb3d0',cloth2='#7fd8f0',r=.10),
 anime=dict(leaf='#71905a',leaf2='#b0c07a',pine='#58796a',pine2='#8fa886',bloom='#dba6b6',bloom2='#f4dfe2',bark='#7d6a5b',wall='#efe7d6',roof='#808b98',roof2='#6b7582',wood='#a08872',wood2='#7a6655',door='#6f918c',glass='#c0d6d8',stone='#adaa9f',soil='#83705f',stem='#7f9a62',red='#c4616b',yel='#ead07f',vio='#8f94c6',whe='#dcc686',cab='#a6bd88',rad='#cd829c',wht='#f7f3ea',cloth='#cf9ba6',cloth2='#8aa3b2',r=.03),
 felt=dict(leaf='#7fa88a',leaf2='#a8c79a',pine='#5f8f8a',pine2='#86b0a4',bloom='#d495b4',bloom2='#eec4d4',bark='#8f7068',wall='#f0e4d2',roof='#9a86b8',roof2='#8672a6',wood='#b3927e',wood2='#947264',door='#c97f98',glass='#b8d4e0',stone='#a9a2b0',soil='#84665e',stem='#7a9f7c',red='#c9566f',yel='#ecd07a',vio='#8f82bc',whe='#e6cd8a',cab='#9fc295',rad='#c96f94',wht='#f8f1e4',cloth='#d9a3b6',cloth2='#7f9fc0',r=.07))
mix=lambda a,b,t:hexc(a)*(1-t)+hexc(b)*t
def cards(blobs,n,size,c1,c2,seed=0,shape='leaf',c3=None,p3=0,droop=.25):
    """many small leaves lying on the surface of soft balls"""
    r=np.random.RandomState(seed);A=[(np.array(c,float),np.array(q,float)) for c,q in blobs];w=np.array([(q[0]*q[1]) for _,q in A]);w/=w.sum()
    ctr=sum(c*u for (c,_),u in zip(A,w));lo=min(c[1]-q[1] for c,q in A);hi=max(c[1]+q[1] for c,q in A);V=[];N=[];C_=[];I=[];AO=[];k=0
    for (c,q),u in zip(A,w):
        for _ in range(int(n*u)):
            d=r.normal(size=3);d/=np.linalg.norm(d);p=c+d*q*(1+r.uniform(-.10,.07))
            if any(((p-c2_)/q2)@((p-c2_)/q2)<.72 for c2_,q2 in A if c2_ is not c):continue
            nn=d/q;nn/=np.linalg.norm(nn);g=p-ctr;g/=np.linalg.norm(g)+1e-6;nl=nn*.55+g*.45;nl/=np.linalg.norm(nl)
            f=nn+r.normal(size=3)*.38;f/=np.linalg.norm(f);t=np.cross(f,r.normal(size=3));t[1]-=droop;t-=f*(t@f);t/=np.linalg.norm(t);b=np.cross(f,t);s=size*r.uniform(.7,1.25);y=(p[1]-lo)/(hi-lo)
            col=mix(c1,c2,np.clip(y*.75+r.uniform(-.2,.35),0,1))
            if c3 and r.rand()<p3:col=hexc(c3)
            if shape=='leaf':vs=[p-t*s*.6,p-b*s*.38,p+t*s*.8,p+b*s*.38];ii=[(0,1,2),(0,2,3)]
            else:
                vs=[p+(t*np.cos(a)+b*np.sin(a)*.86)*s*.66*r.uniform(.86,1.1) for a in np.arange(6)*PI/3];ii=[(0,1,2),(0,2,3),(0,3,4),(0,4,5)]
            V+=vs;N+=[nl]*len(vs);C_+=[np.clip(col,0,1)]*len(vs);AO+=[.55+.45*y]*len(vs);I+=[(a+k,b_+k,e+k) for a,b_,e in ii];k+=len(vs)
    return raw(V,N,C_,I,'leaf',AO)
def tree(st,kind):
    p=W[st];rng=np.random.RandomState(3 if kind=='tree' else 8);B1,B2=(p['leaf'],p['leaf2']) if kind=='tree' else (p['bloom'],p['bloom2'])
    if kind=='tree':bl=[((0,2.25,0),(.95,.85,.95)),((-.62,1.85,.18),(.62,.55,.60)),((.66,1.92,.05),(.62,.58,.62)),((.12,2.75,-.08),(.66,.58,.66)),((.08,1.80,.55),(.55,.48,.45)),((-.1,1.9,-.55),(.6,.5,.5))]
    else:bl=[((.10,2.15,0),(.82,.62,.80)),((-.85,1.90,.12),(.66,.48,.62)),((.98,1.98,.05),(.64,.48,.60)),((-.25,2.55,-.1),(.68,.52,.64)),((.55,2.52,.18),(.52,.42,.50)),((-.2,1.78,.62),(.52,.38,.42)),((.3,1.85,-.6),(.6,.42,.45))]
    if st=='clay':bl=[(c,tuple(np.array(q)*1.04)) for c,q in bl[:4]]
    if st=='felt':bl=bl[:5]
    tr=tube([(0,-.1,0),(.05,.6,.02),(-.03,1.2,0),(0,1.9,0)],.19,.10,0,6)+[C((0,.05,0),(.22,-.04,.12),.09,.04),C((0,.05,0),(-.2,-.04,.14),.09,.04),C((0,1.1,0),(.6,1.85,.05),.075,.04),C((0,1.0,0),(-.65,1.75,.12),.075,.04)]
    g=[G(p['bark'],tr,k=.07,mat='wood',res=.05)]
    if st in('clay','felt'):
        for c,q in bl:g.append(G(B1,[E(c,q)],mat='wool' if st=='felt' else 'leaf',res=.092 if st=='felt' else .088,col2=B2))
        if kind=='tree':
            for i in range(11):
                a=i*2.4;c,q=bl[i%len(bl)];d=np.array([np.sin(a)*.86,-.18+.5*np.sin(i*1.7),np.cos(a)*.86]);d/=np.linalg.norm(d);x=np.array(c)+d*np.array(q)*1.0
                if all((((x-np.array(c2))/np.array(q2))**2).sum()>.9 for c2,q2 in bl if c2 is not c):g.append(G(p['red'],[E(x,.095)],mat='shine',res=.028))
        else:
            for i in range(30):
                a=i*2.399;c,q=bl[i%len(bl)];d=np.array([np.sin(a),.9*np.sin(i*1.3),np.cos(a)]);d/=np.linalg.norm(d);x=np.array(c)+d*np.array(q)
                if all((((x-np.array(c2))/np.array(q2))**2).sum()>.95 for c2,q2 in bl if c2 is not c):g.append(G(p['wht'],[E(x,.055)],res=.024))
        return mesh(g,aor=.5)
    a=mesh(g+[G(B1,[E(c,np.array(q)*.88) for c,q in bl],k=.12,mat='leaf',res=.10,col2=B2)],aor=.6)
    f=p['red'] if kind=='tree' else p['wht']
    m=join(a,cards(bl,1500 if st=='anime' else 900,.17 if st=='anime' else .25,B1,B2,5,'leaf' if st=='anime' else 'dab',f if kind!='tree' else p['leaf2'],.12))
    if kind=='tree':
        o=[]
        for i in range(12):
            t=i*2.4;c,q=bl[i%len(bl)];d=np.array([np.sin(t)*.86,-.25+.4*np.sin(i*1.7),np.cos(t)*.86]);d/=np.linalg.norm(d);o.append(G(f,[E(np.array(c)+d*np.array(q)*1.04,.075)],mat='shine',res=.026))
        m=join(m,mesh(o,ao=0))
    return m
def pine(st):
    p=W[st];g=[G(p['bark'],[C((0,-.1,0),(0,.7,0),.13,.11)],mat='wood',res=.05)];n=4 if st!='clay' else 3
    for i in range(n):
        t=i/n;r=.88*(1-t*.72);y=.62+t*1.75;h=.44
        bump=(lambda P,r=r:-.035*np.cos(np.arctan2(P[:,0],P[:,2])*9)*np.clip(np.hypot(P[:,0],P[:,2])/r,0,1)) if st in('story','anime') else None
        g.append(G(p['pine'],[Cy((0,y+h*.6,0),r,h,.09 if st in('clay','felt') else .035,r2=.05)],mat='wool' if st=='felt' else 'leaf',res=.085,col2=p['pine2'],bump=bump))
    return mesh(g,aor=.4)
def bush(st):
    p=W[st];bl=[((0,.24,0),(.40,.30,.36)),((-.32,.18,.06),(.26,.22,.25)),((.34,.19,.02),(.28,.23,.27))]
    if st in('clay','felt'):
        g=[G(p['leaf'],[E(c,q) for c,q in bl],k=.05,mat='wool' if st=='felt' else 'leaf',res=.04,col2=p['leaf2'])]
        for i in range(9):
            a=i*2.4;c,q=bl[i%3];d=np.array([np.sin(a)*.7,.6,np.cos(a)*.7]);d/=np.linalg.norm(d);g.append(G(p['bloom2'] if i%2 else p['wht'],[E(np.array(c)+d*np.array(q)*1.02,.042)],res=.016))
        return mesh(g,aor=.25)
    return join(mesh([G(p['leaf'],[E(c,np.array(q)*.88) for c,q in bl],k=.05,mat='leaf',res=.06)],aor=.25),cards(bl,330,.12 if st=='anime' else .16,p['leaf'],p['leaf2'],3,'leaf' if st=='anime' else 'dab',p['bloom2'],.14))
def house(st):
    p=W[st];r=p['r'];g=[];soft=st in('clay','felt');k=.055 if not soft else .06;R=.062
    w,d,h=1.35,1.10,.95
    g.append(G(p['stone'],[B((0,.08,0),(w+.06,.16,d+.06),r)],mat='stone',res=R))
    g.append(G(p['wall'],[B((0,h,0),(w,h,d),r*1.3)]+[Pr(lambda P:np.maximum(np.maximum((np.abs(P[:,0])*.80+(P[:,1]-2.95)*.60),np.abs(P[:,2])-d+.02),1.5-P[:,1]),(-w,1.5,-d),(w,2.95,d))],k=.02,mat='cloth' if st=='felt' else 'plain',res=R))
    if st=='anime':g.append(G(p['stone'],[B((0,.40,0),(w+.035,.40,d+.035),.03)],mat='brick',res=.06))
    def moss(v,n,c):
        if st!='anime':return c
        q=np.sin(v[:,0]*3.1+v[:,2]*2.2)+np.sin(v[:,2]*5.3-v[:,1]*4)+.6*np.sin(v[:,0]*9+v[:,2]*11);t=np.clip((q-.35)*.9,0,.72)[:,None];return c*(1-t)+hexc('#8f9d6c')*t
    # roof: two thick slabs, sagging a little
    sag=lambda P:(.10 if st!='anime' else .08)*(1-np.clip(np.abs(P[:,2])/1.4,0,1)**2)
    def shing(P):
        u=np.abs(P[:,0])*.80-(P[:,1]-3)*.60;o=sag(P)
        s=np.abs(P[:,0])*.6+(3-P[:,1])*.8;row=np.floor(s/.30);v=s/.30-row
        if st in('story','anime'):return o-.030*v-.008*np.cos((P[:,2]+row*.13)*24)
        return o-.030*np.abs(np.sin(PI*v))*np.abs(np.cos((P[:,2]+(row%2)*.17)*PI/.34))
    th=.085 if not soft else .13
    for q in(-1,1):g.append(G(p['roof'],[B((q*.80,2.42,0),(1.12,th,d+.30),r*1.2,(0,0,-q*.6435))],mat='cloth' if st=='felt' else 'plain',res=.050,paint=moss,bump=shing,col2=p['roof2']))
    g.append(G(p['roof2'],[C((0,3.02,-d-.28),(0,3.02,d+.28),.10 if not soft else .15)],mat='cloth',res=R,bump=sag))
    g.append(G(p['stone'],[B((-.72,2.95,-.45),(.19,.50,.19),r*.7),B((-.72,3.44,-.45),(.25,.07,.25),r*.7)],k=.01,mat='brick' if st=='anime' else 'stone',res=R))
    f=d+.0
    # door with a round top, steps, windows with frames and flower boxes
    g.append(G(p['wood2'],[B((.45,.68,f),(.37,.60,.05),.03),E((.45,1.24,f),(.37,.30,.05))],k=.02,mat='wood',res=.03));g.append(G(p['door'],[B((.45,.66,f+.05),(.29,.56,.045),.03),E((.45,1.20,f+.05),(.29,.25,.045))],k=.02,mat='wood',res=.034,bump=lambda P:.008*(np.abs(np.sin((P[:,0]-.45)*PI/.145))<.16)))
    g.append(G(p['yel'],[E((.64,.72,f+.12),.040)],mat='shine',res=.016));g.append(G(p['stone'],[B((.45,.10,f+.26),(.48,.10,.24),.05)],mat='stone',res=.035))
    def win(x,y,s,rd=False):
        fr=[E((x,y,f),(s*1.16,s*1.16,.06))] if rd else [B((x,y,f),(s*1.14,s*1.16,.055),.03)]
        g.append(G(p['wood2'] if st!='clay' else p['wht'],fr,mat='wood',res=.028));g.append(G(p['glass'],[E((x,y,f+.035),(s*.88,s*.88,.045))] if rd else [B((x,y,f+.03),(s*.88,s*.90,.045),.02)],mat='glass',res=.028))
        g.append(G(p['wood2'] if st!='clay' else p['wht'],[C((x,y-s*.9,f+.075),(x,y+s*.9,f+.075),.020),C((x-s*.9,y,f+.075),(x+s*.9,y,f+.075),.020)],k=.005,mat='wood',res=.026))
    win(-.62,1.05,.34);win(0,2.25,.25,True)
    g.append(G(p['wood'],[B((-.62,.60,f+.13),(.46,.08,.11),.03)],mat='wood',res=.028))
    for i in range(9):
        x=-.99+i*.092;g.append(G(p['stem'],[E((x,.72+.02*(i%2),f+.13+.04*((i*7)%3-1)),(.075,.070,.075))],mat='leaf',res=.028));g.append(G([p['red'],p['wht'],p['bloom'],p['yel']][i%4],[E((x,.80+.03*(i%2),f+.17+.03*((i*5)%3-1)),(.048,.044,.048))],res=.018))
    # lamp by the door
    g.append(G(p['wood2'],[C((.98,1.42,f),(.98,1.45,f+.18),.018),C((.98,1.45,f+.18),(.98,1.36,f+.18),.012),Cy((.98,1.36,f+.18),.075,.025,.01,r2=.02)],k=.01,mat='wood',res=.016));g.append(G(p['yel'],[E((.98,1.27,f+.18),(.055,.075,.055))],mat='glass',res=.016))
    # timber edges or ivy
    if st in('story','anime'):
        for q in(-1,1):g.append(G(p['wood2'],[B((q*w,.98,f),(.06,.86,.05),.02)],mat='wood',res=.035))
        g.append(G(p['wood2'],[B((0,1.80,f),(w,.06,.05),.02)],mat='wood',res=.035))
    m=mesh(g,aor=.35)
    if st=='anime':
        import quiet;iv=[((1.30,.55,.95),(.24,.60,.28)),((1.32,1.25,.98),(.16,.46,.20)),((1.22,1.80,1.02),(.28,.16,.18)),((.70,1.86,1.10),(.34,.09,.07)),((-1.32,.30,.95),(.28,.34,.28)),((-1.36,.95,.55),(.09,.55,.34))];m=join(m,quiet.crown(iv,1500,.070,quiet.dark(p['leaf'],(.70,.76,.82)),p['leaf'],p['leaf2'],9,p['wht'],.07))
    elif st in('story','anime'):m=join(m,cards([((1.28,.55,.95),(.26,.62,.30)),((1.30,1.25,.98),(.17,.46,.22)),((1.20,1.80,1.0),(.28,.18,.20)),((-1.30,.30,.95),(.28,.34,.28))],420,.10 if st=='anime' else .13,p['leaf'],p['leaf2'],9,'leaf' if st=='anime' else 'dab',p['bloom'],.13))
    elif st=='clay':m=join(m,mesh([G(p['wht'],[E((q*(.35+i*.33),2.98-(.35+i*.33)*.72+.02,-.55+((i*7+j*5)%5)*.33),(.085,.05,.085),(0,0,-q*.64))],res=.028) for q in(-1,1) for i in range(4) for j in range(2)],ao=0))
    return m
def props(st):
    p=W[st];soft=st in('clay','felt');rd=.045 if soft else .02;o={};wd=p['wood'] if st!='clay' else '#ffffff'
    g=[]
    for x in(-.5,.5):g.append(G(wd,[B((x,.30,0),(.055,.36,.055),rd)]+([E((x,.68,0),.085)] if soft else [C((x,.62,0),(x,.70,0),.05,.02)]),k=.02,mat='wood',res=.028))
    for y in(.22,.46):g.append(G(wd,[B((0,y,.02),(.56,.045,.028),rd*.6)],mat='wood',res=.028))
    o['fence']=mesh(g,aor=.12)
    g=[];n=11;ry=lambda t:.62*np.sin(t*PI)
    for i in range(n):
        t=(i+.5)/n;x=-1.5+3*t;a=np.arctan2(.62*PI*np.cos(t*PI),3);g.append(G(p['wood'] if i%2 else p['wood2'],[B((x,ry(t)+.04,0),(.125,.045,.58),rd*.7,(0,0,a))],mat='wood',res=.036))
    for z in(-.55,.55):
        g.append(G(wd,tube([(-1.55+3.1*t,ry(t)+.55 if 0<t<1 else .45,z) for t in np.linspace(0,1,7)],.045,.045,0,12),k=.02,mat='wood',res=.032))
        for t in(.02,.27,.5,.73,.98):g.append(G(wd,[C((-1.5+3*t,ry(t)-.05,z),(-1.5+3*t,ry(t)+.60,z),.045)],mat='wood',res=.030))
    o['bridge']=mesh(g,aor=.2)
    g=[G(p['wood'],[B((0,.34,.0+i*.13-.13),(.60,.030,.055),rd*.6)],mat='wood',res=.026) for i in range(3)]+[G(p['wood'],[B((0,.54+i*.15,-.24-i*.03),(.60,.055,.028),rd*.6,(-.2,0,0))],mat='wood',res=.026) for i in range(2)]
    for x in(-.5,.5):g.append(G(p['wood2'],[C((x,0,.16),(x,.33,.14),.038),C((x,0,-.18),(x,.36,-.18),.038),C((x,.36,-.18),(x,.78,-.29),.036)],k=.02,mat='wood',res=.026))
    g.append(G(p['cloth'],[B((-.32,.52,-.10),(.17,.16,.06),.055,(-.25,0,.12))],mat='cloth',res=.026));o['bench']=mesh(g,aor=.16)
    g=[G(p['wood2'],[C((0,0,0),(0,1.12,0),.045,.036),E((0,.03,0),(.11,.05,.11)),C((0,1.10,0),(.24,1.20,0),.026),C((.24,1.20,0),(.24,1.10,0),.012)],k=.02,mat='wood',res=.024),G(p['roof'],[Cy((.24,1.08,0),.115,.035,.012,r2=.03)],mat='plain',res=.018),G(p['yel'],[E((.24,.96,0),(.080,.100,.080))],mat='glass',res=.018),G(p['roof'],[Cy((.24,.86,0),.07,.016,.008)],res=.014)];o['lantern']=mesh(g,aor=.1)
    g=[G(p['cloth2'],[Cy((0,.15,0),.115,.15,.03,r2=.165),Cy((0,.28,0),.185,.030,.014)],k=.012,mat='stone',res=.020,cut=[E((0,.31,0),(.145,.05,.145))]),G(p['stem'],[E((0,.33,0),(.15,.08,.15))],mat='leaf',res=.024)]
    fl=[]
    for i in range(9):
        a=i*2.4;q=.13*np.sqrt((i+.3)/9);x,z=np.sin(a)*q*1.2,np.cos(a)*q*1.2;y=.395+.05*(1-i/9);g.append(G([p['bloom'],p['wht'],p['vio']][i%3],[E((x+.032*np.cos(t),y,z+.032*np.sin(t)),(.028,.018,.028)) for t in np.arange(5)*2*PI/5],k=.008,res=.012));g.append(G(p['yel'],[E((x,y+.012,z),.016)],res=.009))
    o['pot']=mesh(g,aor=.09)
    g=[G(p['wood2'],[C((0,0,0),(0,1.05,0),.045)],mat='wood',res=.024),G(p['wall'],[B((0,1.22,0),(.15,.17,.14),rd*.8)],mat='wood',res=.022,cut=[Cy((0,1.25,.14),.055,.06,.004,(PI/2,0,0))],ck=.006),G('#4a3a40',[E((0,1.25,.075),(.05,.05,.02))],res=.014),G(p['door'],[C((0,1.14,.13),(0,1.14,.21),.014)],res=.010)]
    for q in(-1,1):g.append(G(p['roof'],[B((q*.10,1.445,0),(.155,.026,.20),rd*.5,(0,0,-q*.72))],mat='cloth',res=.020))
    o['birdhouse']=mesh(g,aor=.1)
    ar=[(-.75,0,0),(-.76,.9,0),(-.62,1.55,0),(0,1.92,0),(.62,1.55,0),(.76,.9,0),(.75,0,0)];g=[G(wd,tube([(x,y,z+q) for x,y,z in ar],.040,.040,0,18),k=.02,mat='wood',res=.030) for q in(-.16,.16)]
    if soft:
        P0=tube(ar,.1,.1,0,26)
        for i,q in enumerate(P0):
            c=(q.lo+q.hi)/2;g.append(G([p['bloom'],p['bloom2'],p['wht'],p['leaf']][(i*3)%4],[E(c+np.array([0,0,.06*(-1)**i]),(.12,.11,.14))],mat='wool' if st=='felt' else 'plain',res=.032))
        o['arch']=mesh(g,aor=.16)
    elif st=='anime':
        import quiet;o['arch']=join(mesh(g,aor=.16),quiet.crown([((q.lo+q.hi)/2+np.array([0,.02*np.sin(i*3),.03*np.sin(i*2)]),(.15+.03*np.sin(i),.13,.21)) for i,q in enumerate(tube(ar,.1,.1,0,17))],2600,.058,quiet.dark(p['leaf'],(.72,.78,.84)),p['leaf'],p['leaf2'],4,p['bloom2'],.34))
    else:o['arch']=join(mesh(g,aor=.16),cards([((q.lo+q.hi)/2,(.17,.15,.22)) for q in tube(ar,.1,.1,0,15)],800,.085 if st=='anime' else .11,p['leaf'],p['bloom'],4,'leaf' if st=='anime' else 'dab',p['bloom2'],.4))
    g=[G(p['wood'],[Cy((0,.13,0),.17,.13,.03,r2=.215)],mat='wood',res=.022,cut=[Cy((0,.24,0),.16,.13,.02,r2=.19)],bump=lambda P:-.006*np.sin(P[:,1]*95)*np.sign(np.sin(np.arctan2(P[:,0],P[:,2])*14))),G(p['wood2'],tube([(-.20,.24,0),(-.17,.44,0),(0,.53,0),(.17,.44,0),(.20,.24,0)],.017,.017,0,12),k=.01,mat='wood',res=.015)]
    for i in range(7):a=i*2.4;q=.045*i**.5;g.append(G(p['red'] if i%2 else p['wht'],[E((np.sin(a)*q*1.3,.25+.03*(i%2),np.cos(a)*q*1.3),(.062,.056,.062))],mat='shine',res=.018))
    o['basket']=mesh(g,aor=.1)
    rr=np.random.RandomState(2);o['rock']=mesh([G(p['stone'],[E((0,.10,0),(.26,.19,.21)),E((.2,.06,.08),(.15,.11,.13)),E((-.15,.05,.12),(.11,.09,.1))],k=.03,mat='stone',res=.032,bump=None if soft else (lambda P:.012*np.sin(P[:,0]*21+P[:,1]*13)*np.sin(P[:,2]*17+3)))],aor=.15)
    o['bed']=mesh([G(p['soil'],[B((0,.045,0),(.56,.085,.40),.07)],mat='plain',res=.046,bump=lambda P:-.026*np.cos(P[:,0]*PI/.187)*np.clip(P[:,1]/.1,0,1))]+[G(p['wood'],[B(c,h,.02)],mat='wood',res=.044) for c,h in(((0,.06,.42),(.62,.075,.035)),((0,.06,-.42),(.62,.075,.035)),((.60,.06,0),(.035,.075,.42)),((-.60,.06,0),(.035,.075,.42)))],aor=.12)
    # duckweed: lily pads
    o['lily']=mesh([G(p['cab'],[Cy((0,.012,0),.17,.012,.008)],mat='leaf',res=.018,cut=[B((.12,.0,0),(.1,.1,.018),.002,(0,.0,0))]),G(p['bloom2'],[E((-.04+.045*np.cos(t),.055,.045*np.sin(t)),(.040,.018,.022),(0,-t,.7)) for t in np.arange(7)*2*PI/7],k=.008,res=.010),G(p['yel'],[E((-.04,.055,0),.022)],res=.008)],aor=.06)
    return o
def leafp(a,l,w,y0,rise,th=.012,b=0):
    d=np.array([np.sin(a),0,np.cos(a)]);m=d*l*.5+np.array([0,y0+rise,0]);return E(m,(w,th,l*.56),(-np.arctan2(rise,l*.5)*.9,a,0),b)
def plants(st):
    p=W[st];soft=st in('clay','felt');f=1.25 if soft else 1;o={}
    # wheat
    g=[];r=np.random.RandomState(1)
    for i in range(7 if not soft else 5):
        a=i*2.4;q=.10*np.sqrt(i/7);x,z=np.sin(a)*q*1.3,np.cos(a)*q*1.3;h=.52+.09*r.rand();tx,tz=x*1.9,z*1.9;g.append(G(p['whe'],[C((x,0,z),(tx,h,tz),.010*f,.008*f)],res=.011,col2=p['whe']))
        g.append(G(p['whe'],[E((tx+.022*f*np.cos(j*PI/1+a)*(1 if j%2 else -1)*.8,h+j*.036*f,tz+.010),(.021*f,.030*f,.020*f)) for j in range(6)],k=.006,mat='wool' if st=='felt' else 'plain',res=.0125))
        if i%2==0:g.append(G(p['cab'],[leafp(a,.20,.018*f,.10,.10)],res=.011))
    o['wheat']=mesh(g,aor=.1)
    # strawberry
    g=[G(p['stem'],[C((0,0,0),(0,.10,0),.018)],mat='leaf',res=.012)]
    for i in range(8):
        a=i*2.4;l=.20+.04*(i%3);d=np.array([np.sin(a),0,np.cos(a)]);c=d*l*.72+np.array([0,.13+.035*(i%3),0]);g.append(G(p['stem'] if i%2 else p['leaf'],[C((0,.05,0),c,.009*f),*[E(c+np.array([np.sin(a+t)*.045,.004,np.cos(a+t)*.045]),(.038,.012,.055),(0.15,a+t,0)) for t in(-1.1,0,1.1)]],k=.012,mat='leaf',res=.012))
    for i,a in enumerate((.3,1.5,2.7,4.2,5.4)):
        x,z=np.sin(a)*.21,np.cos(a)*.21;s=1.15*f if i<4 else .7
        def seeds(v,n,c,x=x,z=z):
            t=np.arctan2(v[:,0]-x,v[:,2]-z);u=np.round(v[:,1]/.019);k=(np.abs(((t*1.6+u*.5)%1)-.5)<.12)&(np.abs(v[:,1]/.019-u)<.24);return np.where(k[:,None],hexc(p['yel']),c)
        g.append(G(p['red'] if i<4 else p['wht'],[E((x,.062,z),(.044*s,.040*s,.044*s)),E((x,.036,z),(.028*s,.036*s,.028*s))],k=.03,mat='shine',res=.0075,paint=seeds));g.append(G(p['stem'],[E((x+.018*np.cos(t),.062+.038*s,z+.018*np.sin(t)),(.020,.006,.010),(0,-t,0)) for t in np.arange(5)*1.257]+[C((x,.10,z),(x*.6,.16,z*.6),.006)],k=.006,mat='leaf',res=.0075))
    o['strawberry']=mesh(g,aor=.06)
    # cabbage
    g=[G(p['cab'],[E((0,.125,0),(.115,.105,.115))],mat='leaf',res=.018,col2=p['wht'])]
    for i in range(13):
        a=i*2.4;inn=i<5
        if inn:el=.75-.10*i;d=np.array([np.sin(a)*np.cos(el),np.sin(el),np.cos(a)*np.cos(el)]);c=np.array([0,.115,0])+d*.108;e=(PI/2-el,a,0);r_=(.088,.012,.092)
        else:k=(i-5)/8;R_=.135+.045*k;c=np.array([np.sin(a)*R_,.105-.035*k,np.cos(a)*R_]);e=(-(.95-.40*k),a,0);r_=(.092+.012*k,.012,.100+.012*k)
        g.append(G(p['cab'] if i%2 else p['leaf2'],[E(c,r_,e)],mat='leaf',res=.0145,bump=lambda P:.005*np.sin(np.arctan2(P[:,0],P[:,2])*16)))
    o['cabbage']=mesh(g,aor=.09)
    # radish: pink root peeking out, tall leaves
    g=[G(p['rad'],[E((0,.045,0),(.095*f,.085,.095*f))],mat='shine',res=.014,paint=lambda v,n,c:c*(1-np.clip((.02-v[:,1])/.03,0,1))[:,None]+hexc(p['wht'])*np.clip((.02-v[:,1])/.03,0,1)[:,None])]
    for i in range(6):a=i*1.05+.2;d=np.array([np.sin(a),0,np.cos(a)]);t=np.array([0,.12,0]);e=d*.13+np.array([0,.31+.04*(i%2),0]);g.append(G(p['stem'],[C(t,e,.012),E(e,(.046*f,.014,.085*f),(-.95,a,0)),E(e-d*.03-np.array([0,.05,0]),(.030*f,.012,.045),(-.95,a,0))],k=.015,mat='leaf',res=.0125,col2=p['leaf2']))
    o['radish']=mesh(g,aor=.08)
    # sunflower
    hc=np.array([0,.98,.07]);R=rot((.35 if st!='story' else .2,0,0));pt=lambda a,q,z=0:hc+np.array([np.cos(a)*q,np.sin(a)*q,z])@R.T;g=[G(p['stem'],tube([(0,0,0),(.02,.4,-.01),(-.01,.8,0),tuple(hc)],.024*f,.018*f,0,7),k=.01,mat='leaf',res=.017)]
    for i,(y,a) in enumerate(((.28,.9),(.42,-1.3),(.60,2.0),(.70,-.4))):g.append(G(p['leaf'],[leafp(a,.26,.075,y,.05)],mat='leaf',res=.015))
    for lay,(n,q,s,z) in enumerate(((13,.158,.075,-.012),(13,.128,.062,.008))):
        for i in range(n):
            a=(i+lay*.5)*2*PI/n;g.append(G(p['yel'],[E(pt(a,q,z),(s,.030*f,.012),(.35 if st!='story' else .2,0,0) if False else (0,0,0))] if False else [Pr((lambda c,a: (lambda P:(lambda u:E((0,0,0),(s,.031*f,.012)).f(u))(((P-c)@R)@rot((0,0,a)))))(pt(a,q,z),a),pt(a,q,z)-.1,pt(a,q,z)+.1)],res=.0135))
    g.append(G('#7a5648' if st!='clay' else '#8a5a4a',[E(hc+np.array([0,0,.014])@R.T,(.098,.098,.040))],mat='wool',res=.0135,bump=lambda P:.004*np.sin(P[:,0]*170)*np.sin(P[:,1]*170)));o['sunflower']=mesh(g,aor=.08)
    # tulips and lavender
    g=[]
    for i,(x,z,h,c) in enumerate(((0,0,.40,p['red'] if st!='story' else p['bloom']),(.12,.05,.33,p['bloom2']),(-.11,.06,.30,p['vio']),(.02,-.11,.35,p['wht']))):
        g.append(G(p['stem'],[C((x*.4,0,z*.4),(x,h,z),.011*f)],mat='leaf',res=.012));g.append(G(p['stem'],[leafp(i*1.7,.20,.024*f,.08,.13)],mat='leaf',res=.012));g.append(G(c,[E((x+.024*np.cos(t),h+.045,z+.024*np.sin(t)),(.034*f,.058*f,.030*f),(-.12*np.sin(t),0,-.0),0) for t in np.arange(3)*2.094]+[E((x,h+.018,z),(.040*f,.032*f,.040*f))],k=.012,res=.0115,cut=[E((x,h+.10*f,z),(.022,.035,.022))]))
    o['tulip']=mesh(g,aor=.07)
    g=[]
    for i in range(8 if not soft else 6):
        a=i*2.4;q=.07*np.sqrt(i/8);x,z=np.sin(a)*q,np.cos(a)*q;h=.30+.05*(i%3);tx,tz=x*2.4,z*2.4;g.append(G(p['stem'],[C((x,0,z),(tx,h,tz),.008*f)],mat='leaf',res=.0105));g.append(G(p['vio'],[E((tx*(1+j*.05),h+j*.030,tz*(1+j*.05)),(.024*f*(1-j*.10),.020,.024*f*(1-j*.10))) for j in range(6)],k=.005,mat='wool' if st=='felt' else 'plain',res=.0115))
    g.append(G(p['stem'],[E((0,.06,0),(.10,.07,.10))],mat='leaf',res=.017,bump=lambda P:.010*np.sin(np.arctan2(P[:,0],P[:,2])*11)));o['lavender']=mesh(g,aor=.07)
    return o
def small(st):
    """meadow flowers, light enough to scatter"""
    p=W[st];o={};s=1.35 if st in('clay','felt') else 1
    for nm,c in(('fl1',p['wht']),('fl2',p['bloom']),('fl3',p['vio'])):
        o[nm]=mesh([G(p['stem'],[C((0,-.02,0),(.01,.17,0),.0095*s)],mat='leaf',res=.0125*s),G(c,[E((.01+.030*s*np.cos(t),.18,.030*s*np.sin(t)),(.030*s,.013*s,.030*s)) for t in np.arange(5)*2*PI/5],k=.008,res=.0165*s),G(p['yel'],[E((.01,.192,0),.017*s)],res=.0125*s)],ao=0)
    return o
def cloud(st):
    p=W[st];return mesh([G('#ffffff',[E((0,0,0),(1.1,.62,.6)),E((-.95,-.12,.05),(.72,.44,.48)),E((1.0,-.14,0),(.80,.46,.50)),E((.38,.34,.02),(.70,.52,.50)),E((-.45,.28,0),(.62,.48,.46))],k=.10,mat='wool',res=.10,cut=[B((0,-.95,0),(3,.5,3),.05)],ck=.12)],aor=.5)
def allw(st):
    import quiet,sdf
    A=st=='anime';o=dict(tree=quiet.tree2('tree') if A else tree(st,'tree'),cherry=quiet.tree2('cherry') if A else tree(st,'cherry'),pine=quiet.pine2() if A else pine(st),bush=quiet.bush2() if A else bush(st),**({} if A else dict(house=house(st))));o.update(props(st));o.update(plants(st));o.update(quiet.extras(st))
    if A:
        import things,grow,craft,home;o.update(quiet.wild());o.update(things.things());o.update(grow.more());o.update(craft.craft());o.update(home.home());import hollow;[o.pop(k) for k in('roomF','wallL','wallD','wallS','cabin')];o.update(hollow.house2('h'));o.update(hollow.house2('c'));o.update(hollow.house2('b'));import mill;o.pop('mill');o.update(mill.mill3());import trees;o.update(trees.ages());import wilds;o.update(wilds.places());import sky;o.update(sky.sky())
    else:o.update(small(st));o['cloud']=cloud(st)
    sdf.RK[0]=1.6;q=plants(st);sdf.RK[0]=1.;o.update({k+'F':q[k] for k in(q if A else('wheat','cabbage','radish'))});return o

from sdf import *
PI=np.pi
# ------------------------------------------------ the four looks
ST=dict(
 story=dict(head=(.215,.215,.205),hy=.86,leg=.115,w=.92,eye='dot',res=.0165,skin='#f7d3bd',skin2='#eec0a4',hairF='#5a4038',hairM='#3f3432',dress='#d98ea3',shirtF='#fbf3e4',over='#6f8fae',shirtM='#e9dfc6',boot='#8a6a5a',boot2='#5f5a66',hat='#ecd9a0',rib='#8fb0a0',chub=1.0),
 clay=dict(head=(.262,.245,.240),hy=.83,leg=.085,w=1.12,eye='gloss',res=.0175,skin='#ffd2bd',skin2='#f0b898',hairF='#6a3f3a',hairM='#40302f',dress='#ff7fa6',shirtF='#fff7ec',over='#4f8df0',shirtM='#ffe27a',boot='#b05a78',boot2='#5a4a78',hat='#ffe08a',rib='#58c8b0',chub=1.16),
 anime=dict(head=(.205,.212,.198),hy=.93,leg=.165,w=.86,eye='anime',res=.0160,skin='#ffe0cc',skin2='#f6c9ae',hairF='#6b4638',hairM='#33333f',dress='#f08fae',shirtF='#ffffff',over='#3f6fb8',shirtM='#f3f6ff',boot='#7a4f43',boot2='#4a4048',hat='#f7e6a8',rib='#e5617f',chub=1.16),
 felt=dict(head=(.255,.240,.232),hy=.82,leg=.085,w=1.08,eye='button',res=.0175,skin='#f2cdb6',skin2='#dfae95',hairF='#7a4a44',hairM='#54444a',dress='#c9779a',shirtF='#f6ecdc',over='#6c84b8',shirtM='#cfe0c0',boot='#8d5f78',boot2='#5c5674',hat='#e6d3a0',rib='#79a89a',chub=1.12))
def human(st,who):
    s=ST[st];hx,hh,hz=s['head'];Y=s['hy'];L=s['leg'];w=s['w'];F=who=='F';sk=s['skin'] if F else s['skin2'];R=s['res'];hc=s['hairF'] if F else s['hairM']
    hipy=.10+L;sh=Y-hh-.035;g=[]   # bones: 0 body 1 head 2 armL 3 armR 4 legL 5 legR 6 hair tail
    ax=.115*w;hand=[(q*(ax+.115*w),sh-.215,.035) for q in(-1,1)]
    # legs and boots
    for q,b in((-1,4),(1,5)):
        lx=.062*w*q
        g.append(G(sk if F else s['over'],[C((lx,hipy+.03,0),(lx,.085,0),.043*w if F else .054*w,.038*w if F else .050*w,b)],mat='skin' if F else 'cloth',res=R*1.15))
        g.append(G(s['boot'] if F else s['boot2'],[E((lx,.045,.022),(.058*w,.048,.085*w),b=b),C((lx,.05,-.004),(lx,.108,-.006),.050*w,.052*w,b)],k=.03,res=R,cut=[B((lx,-.05,0),(.2,.05,.2),.001)],ck=.012))
    # body
    if F:
        g.append(G(s['shirtF'],[C((0,sh-.13,0),(0,sh-.02,0),.098*w,.076*w),C((-ax*.72,sh-.03,0),(-ax-.045*w,sh-.085,.01),.052*w,.050*w,2),C((ax*.72,sh-.03,0),(ax+.045*w,sh-.085,.01),.052*w,.050*w,3)],k=.035,mat='cloth',res=R))
        hem=hipy-.035
        def fold(P,h=hem):a=np.arctan2(P[:,0],P[:,2]);return -.010*np.cos(a*9)*np.clip((sh-.12-P[:,1])/.18,0,1)
        g.append(G(s['dress'],[Cy((0,(hem+sh-.09)/2,0),.178*w,(sh-.09-hem)/2+.01,.03,r2=.094*w),B((0,sh-.075,.060*w),(.062*w,.055,.035),.02)],k=.03,mat='cloth',res=R,bump=fold,cut=[E((0,hem-.045,0),(.160*w,.06,.160*w))]))
        for q in(-1,1):g.append(G(s['dress'],[*tube([(q*.052*w,sh-.05,.098*w),(q*.070*w,sh+.018,.062*w),(q*.078*w,sh+.036,.0),(q*.068*w,sh+.010,-.066*w),(q*.045*w,sh-.09,-.100*w)],.017,.017,0,9)],k=.012,mat='cloth',res=.011))
        g.append(G('#ffffff' if st!='felt' else '#fff4e4',[E((q*.017,sh-.150,.128*w),(.022,.022,.014),(-.12,0,q*.5)) for q in(-1,1)]+[C((0,sh-.158,.130*w),(0,sh-.186,.138*w),.016,.005)],k=.010,mat='cloth',res=.0085))  # pocket
    else:
        g.append(G(s['shirtM'],[C((0,sh-.14,0),(0,sh-.02,0),.108*w,.086*w),C((-ax*.76,sh-.03,0),(-ax-.055*w,sh-.10,.01),.056*w,.052*w,2),C((ax*.76,sh-.03,0),(ax+.055*w,sh-.10,.01),.056*w,.052*w,3)],k=.035,mat='cloth',res=R))
        g.append(G(s['over'],[C((0,hipy+.055,0),(0,sh-.135,0),.112*w,.112*w),B((0,sh-.085,.064*w),(.070*w,.055,.042),.02)],k=.03,mat='cloth',res=R))
        for q in(-1,1):g.append(G(s['over'],[*tube([(q*.056*w,sh-.055,.100*w),(q*.074*w,sh+.018,.068*w),(q*.082*w,sh+.040,.0),(q*.072*w,sh+.012,-.074*w),(q*.05*w,sh-.10,-.112*w)],.017,.017,0,9)],k=.012,mat='cloth',res=.011));g.append(G('#ffe9a8',[E((q*.056*w,sh-.055,.111*w),(.014,.014,.008))],mat='shine',res=.007))
        g.append(G('#d8567a' if st!='story' else '#b86a78',[T((0,sh+.004,.008),.076*w,.027,(.16,0,0),sy=.85),C((.045,sh-.02,.085*w),(.06,sh-.085,.105*w),.022,.030)],k=.02,mat='cloth',res=.012)) # neckerchief
    for q,b,h in((-1,2,hand[0]),(1,3,hand[1])):
        g.append(G(sk,[C((q*(ax+.040*w),sh-.085,.01),h,.033*w,.031*w,b),E(h,(.040*w,.043*w,.040*w),b=b),C((h[0]-q*.012,h[1]+.008,h[2]+.02),(h[0]-q*.022,h[1]+.002,h[2]+.045),.014,.013,b)],k=.02,mat='skin',res=R*.9))
    # head
    fx=[E((0,Y,0),(hx,hh,hz),b=1),E((0,Y-hh*.36,hz*.10),(hx*.86,hh*.66,hz*.88),b=1),C((0,sh-.03,0),(0,Y-hh*.8,0),.045*w,.045*w,1)]+[E((q*hx*.985,Y-.03,-.005),(.030,.045,.032),b=1) for q in(-1,1)]
    if st!='anime':fx.append(E((0,Y-.045,hz*1.0),(.017,.014,.016),b=1))
    else:fx.append(E((0,Y-.055,hz*.985),(.008,.010,.011),b=1))
    g.append(G(sk,fx,k=.030,mat='face',res=R*.92))
    # hair
    HR=R*.95;cap=E((0,Y+.022,-.018),(hx*1.10,hh*1.085,hz*1.10),b=1);face=E((0,Y-.075,hz*.98),(hx*.90,hh*.98,hz*.86))
    lk=lambda pts,a,b_,bone=1,n=7:tube([(x*hx,Y+y*hh,z*hz) for x,y,z in pts],a,b_,bone,n)
    if F:
        pr=[cap];
        for q in(-1,1):
            pr+=lk([(q*.10,.84,.72),(q*.46,.66,.96),(q*.80,.24,.82),(q*.98,-.18,.50)],.052,.034)
            pr+=lk([(q*.02,.80,.80),(q*.20,.68,1.04),(q*.46,.44,1.07),(q*.66,.24,.95)],.042,.018)
        g.append(G(hc,pr,k=.026,mat='hair',res=HR,cut=[face],ck=.02))
        # two loose braids over the shoulders
        for q in(-1,1):
            p=[(q*.90,-.30,.10),(q*1.06,-.72,.30),(q*.98,-1.16,.52),(q*.86,-1.55,.58)];P=np.array([(x*hx,Y+y*hh,z*hz) for x,y,z in p]);o=[];n=6
            for i in range(n):
                t=i/(n-1)*(len(P)-1);j=min(int(t),len(P)-2);c=P[j]+(P[j+1]-P[j])*(t-j);r=.050-.0035*i;o.append(E(c+np.array([.012*(-1)**i,0,0]),(r,r*.92,r*.92),b=1 if i<2 else 6))
            g.append(G(hc,o,k=.012,mat='hair',res=HR));e=P[-1];g.append(G(s['rib'],[T((e[0],e[1]+.018,e[2]),.026,.012)],k=.01,mat='cloth',res=.009));g.append(G(hc,[E((e[0],e[1]-.022,e[2]),(.030,.040,.030),b=6)],mat='hair',res=.012))
        # a straw hat with a ribbon and flowers
        hy=Y+hh*.62
        g.append(G(s['hat'],[Cy((0,hy,-.03),hx*1.86,.010,.009,(-.13,0,0),1),E((0,hy+.02,-.038),(hx*1.20,hh*.78,hz*1.20),(-.13,0,0),1)],k=.035,mat='cloth',res=R,cut=[E((0,hy-.095,-.03),(hx*1.08,hh*.60,hz*1.08),(-.13,0,0))],ck=.01,bump=lambda P:.0022*np.cos(np.hypot(P[:,0],P[:,2]+.03)*190)))
        g.append(G(s['rib'],[T((0,hy+.045,-.042),hx*1.165,.018,(-.13,0,0),1,1.35)],k=.01,mat='cloth',res=.012))
        for i,(a,c) in enumerate(((.55,'#ffffff'),(.85,'#ffb3cc'),(1.12,'#ffffff'))):
            x,z=np.sin(a)*hx*1.21,np.cos(a)*hz*1.21-.042;g.append(G(c,[E((x+.020*np.cos(t),hy+.052+.020*np.sin(t),z+.012),(.017,.017,.010),(0,a,0),1) for t in np.arange(5)*2*PI/5],k=.006,res=.0075));g.append(G('#ffe27a',[E((x+.006,hy+.052,z+.022),(.011,.011,.008),b=1)],res=.006))
    else:
        pr=[cap]
        pass
        for a in np.linspace(-2.6,2.6,9):pr+=lk([(.25*np.sin(a),1.10,-.1+.25*np.cos(a)*-1),(.62*np.sin(a),1.22,-.10-.42*np.cos(a)),(1.02*np.sin(a),1.02,-.14-.88*np.cos(a))],.058,.014)
        for q in(-1,1):pr+=lk([(q*.97,.42,.20),(q*1.01,.05,.18),(q*.99,-.26,.16)],.030,.010)
        fr=[]
        for a,y,c,r0 in((-.86,.30,.64,.040),(-.58,.42,.86,.046),(-.24,.50,.99,.048),(.12,.52,1.02,.048),(.46,.46,.93,.046),(.78,.34,.72,.040)):fr+=lk([(a*.55+.16,.98,.42),(a*.85+.12,.84,c*.94),(a*1.0+.02,.62,c*1.07),(a*1.06-.10,y-.04,c*1.09)],r0,.012)
        g.append(G(hc,fr,k=.018,mat='hair',res=HR))
        for a in np.linspace(-.8,.8,5):pr+=lk([(a*.9,.1,-1.02),(a*.92,-.45,-1.06),(a*.86,-.78,-.95)],.060,.016)
        g.append(G(hc,pr,k=.024,mat='hair',res=HR,cut=[face],ck=.018))
    m=mesh(g);J=[(0,hipy,0),(0,sh+.01,0),(-ax*.9,sh-.035,0),(ax*.9,sh-.035,0),(-.062*w,hipy+.01,0),(.062*w,hipy+.01,0),(0,Y-.1,.05)]
    # face marks: kind, centre, half size
    ez=hz*.93;D=[('eye',(-hx*.44,Y-.030,ez)),('eye',(hx*.44,Y-.030,ez)),('cheek',(-hx*.64,Y-.090,hz*.80)),('cheek',(hx*.64,Y-.090,hz*.80)),('mouth',(0,Y-.098,hz*1.0)),('brow',(-hx*.44,Y+.040,ez)),('brow',(hx*.44,Y+.040,ez))]
    es=dict(dot=(.019,.023),gloss=(.034,.046),anime=(.043,.058),button=(.030,.030))[s['eye']]
    return m,J,[(k,c,es if k=='eye' else dict(cheek=(.036,.026),mouth=(.030,.018),brow=(.030,.010))[k]) for k,c in D],[-1,0,0,0,0,0,1]
def faceMarks(eyes,es,mouth=None,ms=(.02,.012),cheek=None,cs=(.03,.022)):
    D=[('eye',(q*eyes[0],eyes[1],eyes[2]),es) for q in(-1,1)]
    if cheek:D+=[('cheek',(q*cheek[0],cheek[1],cheek[2]),cs) for q in(-1,1)]
    if mouth:D.append(('mouth',mouth,ms))
    return D
def animals(st):
    c=ST[st]['chub'];an=st=='anime';R=.0125;o={};ey=dict(dot=.55,gloss=1.0,anime=1.0,button=.9)[ST[st]['eye']]
    P=dict(story=dict(b1='#7f9fc4',b2='#f4ead2',b3='#5f7fa6',duck='#fbf6e8',beak='#e8c25a',dog='#f3e6cf',dog2='#a9806a',wool='#fbf4e6',sheep='#8b7a7c',bun='#dcd0c8',bun2='#fbf5ee'),
      clay=dict(b1='#49b6ff',b2='#fff2c9',b3='#2f86e0',duck='#ffffff',beak='#ffcf3f',dog='#fff0d8',dog2='#c08a6a',wool='#fffaf0',sheep='#6f5a78',bun='#e8c9d6',bun2='#ffffff'),
     anime=dict(b1='#7f9cc4',b2='#f6eedc',b3='#5f7da8',duck='#faf6ec',beak='#dfbd62',dog='#f2e8d6',dog2='#a5866e',wool='#f8f3e6',sheep='#6d6168',bun='#c9b8a8',bun2='#f7f1e8'),
      felt=dict(b1='#7aa6cf',b2='#f6ead0',b3='#557fae',duck='#f8f1e2',beak='#e3bf5c',dog='#f0e2c8',dog2='#a87d68',wool='#f8f0e0',sheep='#78667a',bun='#cdb8c0',bun2='#f8f1e8'))[st]
    # bird. bones 0 body 1 head 2 wingL 3 wingR 4 tail 5 legs
    r=.105*c;y=.055+r
    g=[G(P['b1'],[E((0,y,-.01),(r,r*.98,r*1.12)),E((0,y+r*.92,.030),(r*.80,r*.76,r*.78),b=1),*tube([(0,y,-.08),(0,y-.005,-.16),(0,y+.02,-.235)],.036,.022,4,4)],k=.045,mat='face',res=R*.72,paint=lambda v,n,q:np.where((((v[:,0]/(r*.74))**2+((v[:,1]-y+.012)/(r*.95))**2<1)&(v[:,2]>0))[:,None],hexc(P['b2']),q)),
       G(P['beak'],[C((0,y+r*.86,.03+r*.72),(0,y+r*.80,.03+r*1.12),.020*c,.004,1)],res=.006,mat='shine')]
    for q,b in((-1,2),(1,3)):
        g.append(G(P['b3'],[E((q*r*.96,y+.012,-.012),(.022,r*.60,r*.80),(.35,0,q*.12),b),E((q*r*.98,y-.02,-.075),(.016,r*.34,r*.66),(.55,0,q*.1),b)],k=.02,mat='fur',res=R*.7));g.append(G(P['beak'],[C((q*.030,.055,.0),(q*.032,.012,.006),.008,.008,5),C((q*.032,.009,.006),(q*.032,.007,.040),.008,.006,5),C((q*.032,.009,.006),(q*.050,.007,.034),.008,.005,5)],k=.006,res=.0065))
    g.append(G(P['b3'],tube([(0,y+r*1.60,.02),(0,y+r*1.92,-.005),(.0,y+r*2.05,-.045)],.017,.006,1,4),k=.01,mat='fur',res=.007))
    hy=y+r*.92;hr=r*.80
    o['bird']=(mesh(g,aor=.08),[(0,.06,0),(0,y+r*.5,.01),(-r*.8,y+.05,0),(r*.8,y+.05,0),(0,y,-.08),(0,.05,0)],faceMarks((hr*.62,hy+.012,.03+hr*.70),(.020*ey+.004,.024*ey+.004),cheek=(hr*.80,hy-.026,.03+hr*.42),cs=(.018,.014)),[-1,0,0,0,0,0])
    # duck
    r=.150*c;y=.06+r*.95;nx=.105
    body=[E((0,y,-.02),(r*.98,r*.86,r*1.32)),E((0,y+.045,-r*1.22),(r*.42,r*.36,r*.42),(-.5,0,0),4),C((0,y+.06,.095),(0,y+.17,nx+.03),.070*c,.062*c,1),E((0,y+.225,nx+.045),(.090*c,.086*c,.088*c),b=1)]
    g=[G(P['duck'],body,k=.055,mat='face',res=R),G(P['beak'],[E((0,y+.205,nx+.142*c),(.043*c,.013,.052*c),(.12,0,0),1),E((0,y+.219,nx+.118*c),(.028*c,.018,.034*c),b=1)],k=.018,mat='shine',res=.008)]
    for q,b in((-1,2),(1,3)):g+=[G(P['duck'],[E((q*r*.95,y+.030,-.05),(.030,r*.52,r*.88),(.22,0,q*.14),b),E((q*r*.96,y+.05,-.155),(.022,r*.26,r*.46),(.6,0,q*.1),b)],k=.03,mat='fur',res=R*.85),G(P['beak'],[C((q*.055,.07,.0),(q*.057,.02,.004),.013,.012,5 if q<0 else 6),E((q*.060,.010,.035),(.036,.010,.045),b=5 if q<0 else 6)],k=.015,res=.0085,cut=[B((0,-.05,0),(.3,.05,.3),.001)],ck=.004)]
    hy=y+.225;o['duck']=(mesh(g,aor=.1),[(0,.06,0),(0,y+.07,.10),(-r*.8,y+.08,0),(r*.8,y+.08,0),(0,y+.02,-.15),(-.055,.08,0),(.055,.08,0)],faceMarks((.066*c,hy+.016,nx+.045+.052*c),(.017*ey+.004,.021*ey+.004),cheek=(.076*c,hy-.022,nx+.045+.030*c),cs=(.018,.014)),[-1,0,0,0,0,0,0])
    # dog
    y=.215;bx=.098*c;d2=hexc(P['dog2'])
    def dp(v,n,q):
        m=((v[:,2]<.02)&(v[:,1]>y-.035)&(v[:,2]>-.27))|((np.abs(v[:,0])>.045)&(v[:,1]>.385)&(v[:,2]>.10));return np.where(m[:,None],d2,q)
    hz=.215;hy=.385;hr=.128*c
    b=[C((0,y,-.13),(0,y+.012,.12),bx*1.05,bx*1.10),C((0,y+.05,.13),(0,hy-.05,hz-.03),.072*c,.075*c,1),E((0,hy,hz),(hr*1.02,hr*.92,hr*.90),b=1),E((0,hy-.045,hz+hr*.76),(hr*.50,hr*.40,hr*.46),b=1),*tube([(0,y+.04,-.21),(0,y+.12,-.27),(0,y+.20,-.25)],.034,.026,7,4)]
    for i,(x,z) in enumerate(((-1,.10),(1,.10),(-1,-.13),(1,-.13))):b+=[C((x*bx*.62,y-.03,z),(x*bx*.68,.045,z+.004),.046*c,.036*c,3+i),E((x*bx*.68,.030,z+.022),(.040*c,.030,.050*c),b=3+i)]
    g=[G(P['dog'],b,k=.045,mat='face',res=R*1.05,paint=dp,cut=[B((0,-.05,0),(.5,.05,.5),.001)],ck=.006)]
    for q,bn in((-1,2),(1,2)):g.append(G(P['dog2'],[E((q*hr*1.00,hy+.030,hz-.01),(.028,.075*c,.050*c),(0,0,q*.42),2),E((q*hr*.80,hy+hr*.70,hz-.01),(.034,.034,.042),b=1)],k=.03,mat='fur',res=R*.85))
    g.append(G('#3a2c34',[E((0,hy-.018,hz+hr*1.18),(.026*c,.019*c,.017*c),b=1)],mat='shine',res=.007));g.append(G('#d8567a',[T((0,hy-.115,hz-.045),.083*c,.014,(.55,0,0),1,1.2)],mat='cloth',res=.010));g.append(G('#ffe27a',[E((0,hy-.160,hz+.030),(.020,.022,.012),b=1)],mat='shine',res=.007))
    o['dog']=(mesh(g,aor=.12),[(0,y,0),(0,y+.06,.12),(0,hy+.07,hz-.01)]+[(x*bx*.62,y-.01,z) for x,z in((-1,.10),(1,.10),(-1,-.13),(1,-.13))]+[(0,y+.04,-.20)],faceMarks((hr*.46,hy+.018,hz+hr*.78),(.019*ey+.004,.024*ey+.004),mouth=(0,hy-.066,hz+hr*1.20),ms=(.028,.016),cheek=(hr*.72,hy-.030,hz+hr*.60),cs=(.024,.017)),[-1,0,1,0,0,0,0,0])
    # sheep
    y=.265;R2=.215*c;rng=np.random.RandomState(4);W=[E((0,y,-.03),(R2*.90,R2*.80,R2*1.18))]
    for i in range(46):
        t=np.arccos(1-2*(i+.5)/46);a=i*2.39996;n=np.array([np.sin(t)*np.cos(a),np.cos(t),np.sin(t)*np.sin(a)]);W.append(E(np.array([0,y,-.03])+n*np.array([R2*.82,R2*.74,R2*1.10]),.062*c*(.9+.25*rng.rand())))
    hz=.235*c+.02;hy=y+.105
    W2=[E((0,hy+.088*c,hz-.035),(.080*c,.050*c,.065*c),b=1)]+[E((.055*np.cos(a)*c,hy+(.098+.018*np.sin(a*2))*c,hz-.030+.045*np.sin(a)),.040*c,b=1) for a in np.arange(6)*PI/3]
    g=[G(P['wool'],W,k=.018,mat='wool',res=R*1.35),G(P['wool'],W2,k=.014,mat='wool',res=R),G(P['sheep'],[E((0,hy,hz),(.082*c,.098*c,.088*c),b=1),E((0,hy-.046,hz+.050*c),(.058*c,.050*c,.055*c),b=1),*[E((q*.108*c,hy+.030,hz-.030),(.052*c,.022,.030),(0,0,-q*.35),1) for q in(-1,1)]],k=.03,mat='face',res=R*.85)]
    for i,(x,z) in enumerate(((-1,.10),(1,.10),(-1,-.15),(1,-.15))):g.append(G(P['sheep'],[C((x*.085*c,.16,z),(x*.088*c,.028,z),.030*c,.027*c,2+i)],mat='skin',res=R))
    g.append(G('#ff9ab8' if st!='story' else '#c98a94',[T((0,hy-.085,hz-.075),.078*c,.013,(.75,0,0),1,1.2)],mat='cloth',res=.010));g.append(G('#ffe27a',[E((0,hy-.150,hz-.012),(.024,.026,.020),b=1)],mat='shine',res=.008))
    o['sheep']=(mesh(g,aor=.12),[(0,y,0),(0,y+.06,.16)]+[(x*.085*c,.17,z) for x,z in((-1,.10),(1,.10),(-1,-.15),(1,-.15))],faceMarks((.052*c,hy+.018,hz+.070*c),(.017*ey+.004,.022*ey+.004),mouth=(0,hy-.066,hz+.103*c),ms=(.020,.011),cheek=(.066*c,hy-.022,hz+.060*c),cs=(.018,.013)),[-1,0,0,0,0,0])
    # bunny
    r=.112*c;y=.125
    b=[E((0,y,-.045),(r,r*1.02,r*1.12)),E((0,y+.02,.03),(r*.80,r*.80,r*.72)),E((0,y+.125,.060),(r*.80,r*.74,r*.76),b=1)]
    for q in(-1,1):b+=[E((q*r*.72,.036,-.040),(.040*c,.034,.075*c)),C((q*.036,.10,.060),(q*.040,.026,.085),.027*c,.024*c),*tube([(q*.036,y+.175,.045),(q*.052,y+.255,.028),(q*.066,y+.335,.015)],.024*c,.020*c,2 if q<0 else 3,4)]
    g=[G(P['bun'],b,k=.030,mat='face',res=R*.85,cut=[B((0,-.05,0),(.5,.05,.5),.001)],ck=.006,paint=lambda v,n,q:np.where(((v[:,2]>.065)&(v[:,1]<y+.055)&(np.abs(v[:,0])<.055))[:,None],hexc(P['bun2']),q)),G(P['bun2'],[E((0,y-.005,-.175*c),.045*c)],mat='wool',res=.009),G('#f2a0b8',[E((0,y+.118,.060+r*.75),(.012,.009,.008),b=1)],res=.0055)]
    for q in(-1,1):g.append(G('#f6b8c8',[E((q*.055,y+.262,.046*1.0),(.012*c,.052*c,.008),(-.10,0,-q*.17),2 if q<0 else 3)],res=.007))
    hy=y+.125;o['bunny']=(mesh(g,aor=.09),[(0,.06,0),(0,y+.07,.04),(-.036,y+.175,.045),(.036,y+.175,.045)],faceMarks((r*.52,hy+.012,.060+r*.55),(.019*ey+.004,.024*ey+.004),mouth=(0,hy-.026,.060+r*.76),ms=(.015,.009),cheek=(r*.62,hy-.026,.060+r*.42),cs=(.020,.015)),[-1,0,1,1])
    return o

{'use strict';
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],cv=$('#c'),gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mx=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),TAU=Math.PI*2,rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(77);
const LOOK=[
 {k:'story',n:'Storybook',t:'Ink and watercolour on paper',sun:[.50,.72,.48],sunC:[1.04,1.0,.93],sky:[[.62,.78,.88],[.96,.93,.86]],fog:[.90,.91,.87],iris:[.25,.2,.25],ink:'#4b3b3f'},
 {k:'clay',n:'Clay',t:'A small world of soft, shiny clay',sun:[.42,.80,.44],sunC:[1.08,1.02,.96],sky:[[.62,.86,1.0],[1.0,.93,.95]],fog:[.90,.93,.98],iris:[.2,.12,.2],ink:'#5a3b62'},
 {k:'anime',n:'Anime',t:'A quiet countryside, painted light',sun:[.62,.56,.42],sunC:[1.09,1.04,.93],sky:[[.42,.62,.82],[.86,.91,.90]],fog:[.80,.87,.89],iris:[.33,.235,.215],ink:'#33403f'},
 {k:'felt',n:'Felt',t:'Wool, buttons and stitches',sun:[.45,.76,.48],sunC:[1.06,1.0,.92],sky:[[.62,.74,.86],[.88,.88,.92]],fog:[.80,.84,.90],iris:[.2,.15,.2],ink:'#4c4058'}];
// ------------------------------------------------------------------ the land
const spl=P=>{const o=[];for(let i=0;i<P.length-1;i++)for(let j=0;j<10;j++){const k=j/10,g=q=>P[cl(q,0,P.length-1)],a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);o.push([0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*k+(2*a[q]-5*b[q]+4*c[q]-d[q])*k*k+(3*b[q]-a[q]-3*c[q]+d[q])*k*k*k)))}o.push(P.at(-1));return o};
const PA=spl([[1.2,15],[.2,9.5],[1.0,5.5],[.2,2],[-1.5,-1.6],[-2.62,-4.9]]),PB=spl([[.9,5],[3,6.3],[5,6.9],[8.2,7.45],[13,9]]),PC=spl([[-1.2,-1],[.6,-2.2],[1.5,-3.4],[1.55,-5.6]]),STR=spl([[6.8,3.4],[7,5.4],[6.6,7.2],[7.5,10],[7,17]]);
const dl=(P,x,z)=>{let m=1e9;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],dx=b[0]-a[0],dz=b[1]-a[1],t=cl(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)),q=(x-a[0]-dx*t)**2+(z-a[1]-dz*t)**2;if(q<m)m=q}return Math.sqrt(m)};
const dPath=(x,z)=>Math.min(dl(PA,x,z)-.62,dl(PB,x,z)-.52,dl(PC,x,z)-.40),dWat=(x,z)=>{const e=Math.hypot((x-7.2)/2.9,(z-1.9)/2.0),p=(e-1)*2.2,s=dl(STR,x,z)-.55,h=cl(.5+.5*(s-p)/.8);return mx(s,p,h)-.8*h*(1-h)};
const WL=-.14,H0=[-3.2,-6.6],hill=(x,z)=>{const r=Math.hypot(x*.92,z+1),a=Math.atan2(x,z);return sm(16,40,r)*(5.2+2.4*Math.sin(a*3+1)+1.3*Math.sin(a*7))+.12*Math.sin(x*.36+1)*Math.cos(z*.31)*sm(4,9,Math.hypot(x-1,z+4))};
const hgt=(x,z)=>{const w=dWat(x,z);return hill(x,z)*sm(-.2,2.5,w)-.62*sm(.55,-.55,w)-.035*sm(.1,-.15,dPath(x,z))};
const BR={x:6.75,z:7.18,a:-.16};const onBr=(x,z)=>{const dx=x-BR.x,dz=z-BR.z,c=Math.cos(BR.a),s=Math.sin(BR.a),u=dx*c-dz*s,v=dx*s+dz*c;return Math.abs(u)<1.6&&Math.abs(v)<.55?.62*Math.sin((u/3+.5)*Math.PI)+.085:-1};
const foot=(x,z)=>Math.max(hgt(x,z),onBr(x,z)>-.5?Math.max(onBr(x,z),0):-9);
// ------------------------------------------------------------------ shaders
const COM=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DShadow;
uniform mat4 uVP,uSM;uniform vec3 uCam,uSun,uSunC,uFog,uIris;uniform float uT;uniform vec2 uRes;uniform float uS;
`;
const VS=COM+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aC;layout(location=3)in vec2 aW;layout(location=4)in uint aM;layout(location=5)in uint aB;layout(location=6)in vec4 iP;layout(location=7)in vec4 iR;
uniform vec3 uLo;uniform float uShell,uLen;uniform mat4 uB[12];
out vec3 vW,vN,vC,vB,vBn,vR;out float vA;flat out uint vM;
void main(){vec3 p=uLo+aP*uS;vB=p;vBn=aN;mat4 m=uB[aB&15u]*aW.x+uB[aB>>4u]*(1.-aW.x);p=(m*vec4(p,1.)).xyz;vec3 n=mat3(m)*aN;
float c=cos(iR.x),s=sin(iR.x);p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);n=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);p*=iP.w;
float w=sin(uT*1.7+iR.y+p.x*.8)*.6+sin(uT*2.9+iR.y*1.7+p.z)*.3;p.xz+=vec2(1.,.45)*w*iR.z*p.y*p.y;
if(aM==4u&&iR.z>0.)p+=n*sin(uT*3.1+aP.x*40.+aP.y*31.)*.012*step(.5,iP.w)*uS*.3;
p+=normalize(n+vec3(0.,-.4,0.)*uShell)*uShell*uLen;
vW=p+iP.xyz;vN=n;vC=aC*(1.+iR.w*.16);vA=aW.y;vM=aM;vR=iP.xyz;gl_Position=uVP*vec4(vW,1.);}`;
const FS=COM+`#define S __S__
uniform sampler2DShadow uShT;uniform sampler2D uNo,uMap;uniform float uCut,uShell,uId,uBlink,uHappy,uLOD;uniform int uNM;uniform vec4 uMC[8];uniform vec2 uMS[8];
in vec3 vW,vN,vC,vB,vBn,vR;in float vA;flat in uint vM;out vec4 o;
float no(vec2 p){return texture(uNo,p/64.).r;}
float no3(vec3 p){float i=floor(p.z),f=fract(p.z);f=f*f*(3.-2.*f);vec2 a=texture(uNo,(p.xy+i*vec2(37.,17.))/64.).rg,b=texture(uNo,(p.xy+(i+1.)*vec2(37.,17.))/64.).rg;return mix(a.x,b.x,f);}
float fb(vec2 p){return no(p)*.5+no(p*2.03+7.)*.28+no(p*4.1+3.)*.15+no(p*8.3)*.07;}
float shad(vec3 w,vec3 n){vec4 q=uSM*vec4(w+n*.035,1.);vec3 u=q.xyz*.5+.5;if(u.x<.01||u.y<.01||u.x>.99||u.y>.99||u.z>1.)return 1.;float s=0.;
#if S==2
float r=.7;
#else
float r=1.7;
#endif
for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)s+=texture(uShT,vec3(u.xy+vec2(i,j)*r/2048.,u.z-.0009));return mix(1.,s/9.,smoothstep(.5,.42,max(abs(u.x-.5),abs(u.y-.5))));}
float dash(float d,float t,float w,float l){return smoothstep(w,w*.55,abs(d))*smoothstep(.0,.08,abs(fract(t/l)-.5)-.17);}
vec3 ground(vec2 p,out float ed){vec4 m=texture(uMap,p/64.+.5);float dp=(m.r-.5)*4.,dw=(m.g-.5)*4.,fl=m.b;ed=0.;float n=fb(p*1.3),n2=fb(p*.32+9.);vec3 g,q,b;
#if S==0
g=mix(vec3(.70,.78,.56),vec3(.80,.84,.62),smoothstep(.3,.7,n2));g=mix(g,vec3(.62,.75,.62),smoothstep(.52,.72,n)*.55);q=vec3(.93,.86,.74)-.07*n;b=vec3(.80,.74,.62);dp+=(fb(p*3.)-.5)*.32;ed=smoothstep(.10,.0,abs(dp))*.5;
#elif S==1
g=mix(vec3(.50,.84,.56),vec3(.62,.90,.58),smoothstep(.35,.65,n2));q=vec3(1.,.90,.78);b=vec3(1.,.86,.72);
#elif S==2
float n3=fb(p*vec2(5.5,2.1)+n2*4.);g=mix(vec3(.50,.61,.37),vec3(.70,.74,.46),smoothstep(.30,.70,n2));g=mix(g,vec3(.44,.57,.41),smoothstep(.50,.72,n)*.55);g*=.90+.20*n3;q=mix(vec3(.80,.73,.60),vec3(.72,.65,.53),smoothstep(.4,.65,n3));b=vec3(.68,.65,.52);dp+=(fb(p*3.4)-.5)*.42+(no(p*9.)-.5)*.10;
#else
vec2 r=mat2(.83,.56,-.56,.83)*p*.42;r+=.16*vec2(no(p*.5),no(p.yx*.5+5.));vec2 c=floor(r),f=fract(r);float h=fract(sin(dot(c,vec2(12.98,78.2)))*43758.5);g=h<.33?vec3(.56,.70,.55):h<.6?vec3(.64,.76,.58):h<.85?vec3(.50,.66,.58):vec3(.70,.78,.62);
float sx=min(f.x,1.-f.x)/.42,sy=min(f.y,1.-f.y)/.42;ed=max(dash(sx-.09,p.x*.56-p.y*.83,.022,.26),dash(sy-.09,p.x*.83+p.y*.56,.022,.26))*step(.1,dp);g*=.80+.20*smoothstep(0.,.10,min(sx,sy));q=vec3(.90,.83,.72);b=vec3(.84,.76,.66);
#endif
float k=smoothstep(S==2?.16:.05,S==2?-.14:-.05,dp),s=smoothstep(.45,.18,dw+.12*n);
#if S==3
k=step(dp,0.);g*=1.-.35*smoothstep(.10,.0,dp)*step(0.,dp);ed=max(ed,dash(dp+.09,atan(p.y-3.,p.x+6.)*9.+p.y,.022,.26));
#endif
g=mix(g,b,s);g=mix(g,q,k);return g;}
void face(inout vec3 c,vec3 b,vec3 n,inout float gx){if(n.z<.04)return;for(int i=0;i<uNM;i++){vec4 m=uMC[i];vec2 q=(b.xy-m.xy)/uMS[i];if(abs(q.x)>1.9||abs(q.y)>1.9||abs(b.z-m.z)>.10)continue;int k=int(m.w);float sg=sign(m.x);
vec3 ink=S==2?vec3(.16,.13,.22):S==3?vec3(.24,.17,.26):S==1?vec3(.16,.08,.14):vec3(.27,.20,.22);
if(k==1){if(uHappy>.5){if(S==2&&uNM>6)q*=1.1;float d=abs(length(q*vec2(.95,1.)+vec2(0.,.62))-.98);if(S==2&&uNM>6)d*=1.7;c=mix(c,ink,smoothstep(.27,.15,d)*smoothstep(-.42,-.25,q.y));continue;}
float bl=1.-uBlink*.93;vec2 e=vec2(q.x,q.y/bl);
#if S==0
c=mix(c,ink,smoothstep(1.08,.84,length(e)));c=mix(c,vec3(1.),smoothstep(.34,.22,length(e-vec2(-.30,.38)))*bl);
#elif S==1
float a=smoothstep(1.04,.92,length(e));c=mix(c,ink,a);c=mix(c,vec3(1.),(smoothstep(.40,.31,length(e-vec2(-.28,.40)))+smoothstep(.19,.12,length(e-vec2(.36,-.42)))*.8)*bl);gx+=a;
#elif S==2
float hu=float(uNM>6),a2=length(vec2(e.x,e.y));if(hu<.5){vec3 ir=mix(ink*1.5,ink*.8,smoothstep(-.6,.4,e.y));c=mix(c,ir,smoothstep(1.03,.90,a2));c=mix(c,vec3(1.),(smoothstep(.36,.26,length(e-vec2(-.26,.40)))+smoothstep(.17,.10,length(e-vec2(.30,-.42)))*.6)*bl);}
else{float ox=e.x*sg,lid=(.86-.50*ox*ox+.04*ox)*bl-(1.-bl)*.35,low=-.96+.42*ox*ox;float in_=smoothstep(.05,-.05,q.y-lid)*smoothstep(-.06,.05,q.y-low*bl)*smoothstep(1.04,.96,abs(ox));
c=mix(c,vec3(.975,.97,.965),in_);vec2 ic=vec2((ox+.05)*1.27,(q.y+.04)*1.03);float ia=length(ic);vec3 ir=mix(uIris*1.55+.10,uIris*.62,smoothstep(-.62,.42,q.y));ir=mix(ir,uIris*.42,smoothstep(.80,.96,ia));ir=mix(ir,uIris*.24,smoothstep(.46,.34,length(vec2(ic.x,ic.y*.86))));ir+=vec3(.20,.18,.14)*smoothstep(.40,.0,length(ic-vec2(.0,-.52)));ir*=mix(1.,.72,smoothstep(.10,.62,q.y));
c=mix(c,ir,in_*smoothstep(1.,.93,ia));c=mix(c,vec3(1.),in_*(smoothstep(.29,.22,length(vec2(e.x+.26,(q.y-.34)*.9)))+smoothstep(.16,.10,length(vec2(e.x-.28,q.y+.42)))*.75));
c=mix(c,c*vec3(.80,.78,.86),in_*smoothstep(.34,.0,lid-q.y)*.55);
vec3 la=vec3(.27,.20,.21);float th=.075+.060*smoothstep(-.6,.9,ox);c=mix(c,la,smoothstep(th+.05,th-.03,abs(q.y-lid-th*.4))*smoothstep(1.24,1.04,ox)*smoothstep(-1.10,-.90,ox));
c=mix(c,la,smoothstep(.10,.03,abs(q.y-(lid-.30*(ox-.72)-.03)))*smoothstep(.72,.86,ox)*smoothstep(1.22,1.05,ox));
c=mix(c,la,smoothstep(.075,.02,abs(q.y-low*bl))*smoothstep(-.1,.7,ox)*smoothstep(1.0,.86,ox)*.65);
c=mix(c,c*vec3(.80,.66,.64),smoothstep(.05,.015,abs(q.y-lid-.27))*smoothstep(.9,.5,abs(ox))*.55*bl);}
#else
float r=length(e),a=smoothstep(1.05,.94,r);vec3 bt=ink*(r>.72?1.55:1.);bt=mix(bt,ink*.5,smoothstep(.10,.04,abs(r-.72)));bt=mix(bt,vec3(.96,.92,.86),smoothstep(.15,.08,abs(e.x-e.y))*step(r,.52)+smoothstep(.15,.08,abs(e.x+e.y))*step(r,.52));bt+=.35*smoothstep(.30,.0,length(e-vec2(-.55,.62)));c=mix(c*(1.-.35*smoothstep(1.5,1.,length(e+vec2(0.,.12)))),bt,a);gx+=a*.6;
#endif
}else if(k==2){vec3 pk=S==2?vec3(1.,.52,.55):S==1?vec3(1.,.52,.62):vec3(.90,.50,.52);float r=length(q);
#if S==3
c=mix(c,pk*vec3(1.,1.12,1.12),smoothstep(.95,.86,r)*.85);c=mix(c,vec3(.98,.90,.88),smoothstep(.10,.04,abs(r-.74))*step(.0,sin(atan(q.y,q.x)*7.))*step(r,.95));
#elif S==1
c=mix(c,pk,smoothstep(1.,.70,r)*.75);
#elif S==2
c=mix(c,vec3(.95,.60,.58),smoothstep(1.25,.1,r)*(uNM>6?.50:.45));
#else
c=mix(c,pk,smoothstep(1.35,.1,r+.5*(no(b.xy*160.)-.5))*.55);
#endif
}else if(k==3){float y=q.y+.55-q.x*q.x*(S==2?1.0:.75);float w=S==1?.30:S==2?.24:.22;if(uHappy>.5&&uMS[i].x>.022){float a=step(q.y,.35)*smoothstep(1.,.86,length(vec2(q.x*1.05,(q.y-.35)*.62)));c=mix(c,mix(vec3(.62,.20,.26),vec3(.95,.50,.54),smoothstep(-.35,-.65,q.y)),a);}else c=mix(c,S==1?vec3(.55,.22,.28):ink,smoothstep(w,w*.4,abs(y))*smoothstep(1.02,.86,abs(q.x))*(S==2?.72:.92));}
else if(k==4){float y=q.y-(.35-q.x*q.x*.6)-.0;c=mix(c,mix(ink,uIris*.0+vec3(.40,.26,.24),.6),smoothstep(.40,.16,abs(y))*smoothstep(1.,.6,abs(q.x))*(S==0?.55:S==1?.0:.55));}}}
void main(){int M=int(vM);vec3 c=vC,n=normalize(vN),V=normalize(uCam-vW);float dst=length(uCam-vW),gs=0.,em=0.,ao=vA,sp=0.;
if(M!=20&&M!=22&&dst<uCut)discard;if(M!=4&&M!=21&&dot(n,V)<-.25)n=-n;
#if S==3
if(uShell>0.){float h=no3(vB*uLOD)*.62+no3(vB*uLOD*2.1+5.)*.38;if(h<.26+.46*uShell||M==9||M==10)discard;c*=.90+.24*uShell;}
#endif
float ed=0.;
if(M==20){c=ground(vW.xz,ed);c*=mix(1.,.80,1.-vA);}
else if(M==21){float e2;vec3 g=ground(vR.xz,e2);float h=vC.r;
#if S==2
c=mix(g*.84,g*1.08+vec3(.075,.070,.02),h*h);
#elif S==0
c=mix(g*.97,g*vec3(.66,.74,.66),h);
#else
c=g*mix(.86,1.10,h);
#endif
n=normalize(mix(vec3(0.,1.,0.),n,S==1||S==3?.45:.12));ao=mix(.86,1.,h);}
else if(M==22){float dw=(texture(uMap,vW.xz/64.+.5).g-.5)*4.;vec2 p=vW.xz;float r1=fb(p*1.6+uT*.12),r2=fb(p*1.6-uT*.10+30.);
#if S==0
c=mix(vec3(.62,.78,.82),vec3(.78,.88,.88),smoothstep(-.1,-1.6,dw)*.0+r1);c=mix(c,vec3(.93,.95,.92),smoothstep(.05,.0,abs(dw+.10+.05*sin(uT+p.x*3.)))*.8);c*=.96+.08*r2;ed=.0;
#elif S==1
c=mix(vec3(.36,.78,.96),vec3(.55,.90,1.),smoothstep(-1.2,0.,dw));n=normalize(vec3((r1-.5)*.35,1.,(r2-.5)*.35));sp=1.6;c=mix(c,vec3(1.),smoothstep(.05,.02,abs(dw+.10))*.7);
#elif S==2
vec3 vv=normalize(uCam-vW);float fr=pow(1.-max(vv.y,0.),3.);c=mix(vec3(.30,.47,.49),vec3(.50,.64,.60),smoothstep(-1.3,.1,dw));c=mix(c,vec3(.78,.87,.90),fr*.75);float w=smoothstep(.55,.62,r1*.5+r2*.5+.04*sin(p.x*2.+uT));c=mix(c,vec3(.86,.92,.92),w*.30);c=mix(c,vec3(.95,.96,.93),smoothstep(.06,.02,abs(dw+.07+.04*sin(uT*1.1+p.x*2.+p.y*3.)))*.6);em=smoothstep(.71,.76,no(p*9.+uT*.5)*no(p*7.-uT*.4)+.18)*.45;
#else
c=vec3(.52,.68,.82)*(.92+.14*r1);ed=dash(fract(p.y*1.4+.16*sin(p.x*3.+uT*.6))-.5,p.x,.045,.30)*step(dw,-.25);ed=max(ed,dash(dw+.10,p.x+p.y,.022,.24));
#endif
}
if(M==7)face(c,vB,normalize(vBn),gs);if(uShell>0.&&gs>.05)discard;
float s=shad(vW,n);if(M==7)s=mix(s,1.,.65);if(M==7)ao=mix(ao,1.,.35);float nl=dot(n,uSun),nv=max(dot(n,V),0.);vec3 r;
#if S==0
float L=smoothstep(-.35,.75,nl)*mix(.35,1.,s);L=mix(L,floor(L*3.+.5+.5*(no3(vB*9.)-.5))/3.,.35);float bl=fb(M>=20?vW.xz*.9:vB.xy*5.+vB.z*3.);r=c*mix(vec3(.70,.68,.83),uSunC,L);r=mix(r,vec3(1.,.985,.95),max(bl-.42,-.12)*.42*(.25+.75*dot(c,vec3(.33))));r*=mix(vec3(.72,.66,.78),vec3(1.),ao);if(M==20)r=mix(r,r*vec3(.80,.72,.66),ed);
#elif S==1
vec3 bn=vec3(no3(vB*26.),no3(vB*26.+9.),no3(vB*26.+21.))-.5;if(M<20)n=normalize(n+bn*.16);nl=dot(n,uSun);float L=clamp(nl*.62+.38,0.,1.);L=L*mix(.42,1.,s);vec3 hv=normalize(uSun+V);float gsS=(M==10||M==9||M==22?1.:M==20||M==21||M==11?.12:.42)+gs+sp;r=c*mix(vec3(.52,.46,.68),uSunC,L)+c*c*vec3(.20,.09,.08)*smoothstep(.0,.35,L)*smoothstep(.75,.35,L);r+=vec3(1.,.97,.95)*pow(max(dot(n,hv),0.),46.)*gsS*.55*s;r+=c*vec3(.75,.85,1.)*pow(1.-nv,2.5)*.32;r*=mix(vec3(.46,.38,.55),vec3(1.),ao);
#elif S==2
bool fol=M==4||M==21||M==20;
if(M==12){vec3 an=abs(normalize(vBn));vec2 u=an.x>an.z?vB.zy:vB.xy;if(uS<5.5&&uS>4.2)u=vec2(atan(vB.x,vB.z)*1.0,vB.y);u=u*vec2(1.,1.);u+=.05*(vec2(no(u*3.),no(u*3.+9.))-.5);float row=floor(u.y/.155),fx=u.x/.30+row*.47+.3*fract(row*.37),ce=floor(fx);vec2 f=vec2(fract(fx),fract(u.y/.155));float rn=no(vec2(ce*7.3,row*11.1)),ed2=min(min(f.x,1.-f.x)*2.,min(f.y,1.-f.y));c*=.80+.36*rn;c=mix(c*vec3(.58,.56,.56),c,smoothstep(.03,.13,ed2+.05*no(u*22.)));c=mix(c,vec3(.56,.63,.42),smoothstep(.56,.72,fb(u*2.6))*.45);}
if(!fol&&M!=7&&M!=1&&M!=22)c*=.93+.15*fb(vB.xy*7.+vB.z*5.);
float gu=0.;if(M==20||M==21){vec2 gp=vW.xz*.10+vec2(-uT*.16,uT*.05);gu=smoothstep(.50,.70,fb(gp+.12*no(vW.xz*.5)));c+=vec3(.075,.070,.035)*gu;}
float sh=mix(1.,s,.97);float L=fol?smoothstep(-.12,.62,nl)*mix(.0,1.,smoothstep(.15,.85,sh)):smoothstep(.0,.15,nl)*smoothstep(.30,.70,sh);if(uNM>0&&M!=2)L=M==7&&uNM>6?1.-.55*smoothstep(.10,-.75,n.y+.25*nl):smoothstep(-.30,.42,nl)*mix(.25,1.,smoothstep(.2,.8,sh));if(uNM>0&&M==2)L=smoothstep(-.22,.38,nl)*mix(.35,1.,smoothstep(.2,.8,sh));if(M==20||M==21)L=smoothstep(.1,.9,sh)*(.80+.20*smoothstep(.55,.75,nl));
if(M==20||M==21||M==4){float cs=smoothstep(.47,.64,fb(vW.xz*.055+uT*.010));L*=1.-.55*cs;}
vec3 sc=M==1||M==7?(uNM>6?vec3(.90,.75,.77):vec3(.72,.73,.84)):fol?vec3(.58,.69,.76):M==2?vec3(.66,.63,.75):vec3(.67,.69,.83);
r=c*mix(sc,uSunC,L);if(uNM>0)r*=mix(1.,.90,smoothstep(.55,.95,dot(c,vec3(.3,.6,.1))));if(uNM>0)r+=c*vec3(.13,.045,.035)*smoothstep(.0,.4,L)*smoothstep(1.,.45,L)+c*vec3(.95,.97,1.)*pow(1.-nv,2.6)*.20;r*=mix(vec3(.74,.75,.84),vec3(1.),smoothstep(.15,.85,ao));
if(M==2){float hs=no(vec2(vB.x*150.+vB.z*110.,vB.y*7.));r*=.95+.09*smoothstep(.25,.75,hs);float b=abs(dot(n,normalize(vec3(0.,1.,0.)+V*.55))-.86+.010*sin(vB.x*52.));r+=c*vec3(1.,.96,.9)*smoothstep(.09,.02,b)*.26*mix(.3,1.,L);}
if(M<20&&M!=4)r+=c*uSunC*smoothstep(.60,.90,1.-nv)*max(dot(n,uSun)*.6+.4,0.)*.30*smoothstep(.3,.7,s);
if(M==4)r+=c*vec3(.55,.52,.18)*pow(max(dot(-V,uSun),0.),2.)*.45*L;
if(M==21)r+=c*vec3(.45,.42,.12)*pow(max(dot(-V,uSun),0.),2.)*.4*vC.r*L;r+=em;
#else
float L=clamp(nl*.55+.45,0.,1.)*mix(.45,1.,s);float fi=no3(vB*vec3(120.,34.,70.))*.5+no3(vB*vec3(30.,110.,60.))*.5;if(M>=20)fi=fb(vW.xz*14.);r=c*(.86+.30*fi)*mix(vec3(.62,.58,.74),uSunC*1.02,L);r+=c*pow(1.-nv,2.2)*.42;r*=mix(vec3(.52,.45,.58),vec3(1.),ao);r=mix(r,vec3(.97,.94,.88)*(.6+.4*L),ed*.85);if(gs>0.)r+=gs*.25*pow(max(dot(n,normalize(uSun+V)),0.),30.);
#endif
if(vB.y>-9.&&M==11&&vW.y>5.5)r=mix(r,vec3(1.,.99,.98),.55);if(M==9)r+=c*vec3(.22,.20,.12);
float f=1.-exp(-max(dst-9.,0.)*(S==2?.0165:S==0?.026:.018));vec3 fc=uFog;if(S==2)fc=mix(uFog,vec3(.99,.94,.84),pow(max(dot(-V,normalize(vec3(uSun.x,.15,uSun.z))),0.),3.)*.6);r=mix(r,fc,clamp(f,0.,S==2?.80:.86));o=vec4(r,uId);}`;
const SHV=VS,SHF=COM+`flat in uint vM;in vec3 vW;out vec4 o;void main(){o=vec4(1.);}`;
const QV=`#version 300 es
out vec2 v;void main(){v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,1.,1.);}`;
const SKF=COM+`#define S __S__
in vec2 v;out vec4 o;uniform mat4 uIV;uniform vec3 uK0,uK1;uniform sampler2D uNo;
float no(vec2 p){return texture(uNo,p/64.).r;}float fb(vec2 p){float a=0.,w=.5;for(int i=0;i<5;i++){a+=no(p)*w;p=p*2.03+7.3;w*=.5;}return a;}
void main(){vec4 a=uIV*vec4(v*2.-1.,1.,1.);vec3 d=normalize(a.xyz/a.w-uCam);float h=clamp(d.y,0.,1.);vec3 c=mix(uK1,uK0,pow(smoothstep(-.02,.62,h),.75));float az=atan(d.x,-d.z);
#if S==0
float n=fb(vec2(az*3.4+uT*.004,h*9.));float k=smoothstep(.49,.60,n+.10*sin(h*9.))*smoothstep(.02,.14,h);c=mix(c,vec3(1.,.985,.95),k*.85);c=mix(c,c*vec3(.86,.86,.93),smoothstep(.04,.0,abs(n+.10*sin(h*9.)-.47))*.35*smoothstep(.03,.12,h));c*=.96+.08*fb(vec2(az*9.,h*20.));
#elif S==1
float su=length(vec2(az-.55,h-.42));c=mix(c,vec3(1.,.93,.62),smoothstep(.085,.080,su));c+=vec3(.10,.07,.0)*smoothstep(.3,.08,su);
#elif S==2
c+=vec3(.16,.12,.05)*pow(max(dot(d,uSun),0.),6.);
for(int i=0;i<3;i++){float fi=float(i),k0=1.1+fi*.9;float X=az*k0+fi*17.+uT*(.0016+fi*.0012);float hb=.23-fi*.055,sz=.95-fi*.26;float T=(no(vec2(X*1.6,fi*9.+2.))*.62+no(vec2(X*4.1,fi*5.+7.))*.27-.34)*sz;vec2 p=vec2(X*5.2,h*k0*6.);float bi=abs(no(p*1.3)-.5)*1.1+abs(no(p*2.7+3.)-.5)*.6+abs(no(p*6.1+9.)-.5)*.28;float yy=h-hb;float top=T+(bi-.30)*.17*sz-yy;float k=smoothstep(.0,.014,top)*smoothstep(-.020-.03*no(p*.7),.012,yy);
float bi2=abs(no(p*1.3+vec2(.16,.30))-.5)*1.1+abs(no(p*2.7+3.+vec2(.2,.36))-.5)*.6;float li=clamp(.52+(bi2-(abs(no(p*1.3)-.5)*1.1+abs(no(p*2.7+3.)-.5)*.6))*1.5+.42*smoothstep(.16,.0,top)-.45*smoothstep(.06,-.01,yy),0.,1.);vec3 cc=mix(vec3(.70,.78,.87),vec3(1.,.985,.95),li);cc=mix(cc,c,.16+.17*fi);c=mix(c,cc,k*.97);}
float wi=fb(vec2(az*1.7+uT*.002,h*13.));c=mix(c,vec3(.97,.97,.95),smoothstep(.50,.72,wi)*smoothstep(.35,.6,h)*.45);
for(int i=0;i<3;i++){float fi=float(i),k0=2.2+fi*1.5;float R=(.215-fi*.050)+(.17-.035*fi)*(no(vec2(az*k0+fi*23.,3.+fi))-.5)+(.060)*(no(vec2(az*k0*3.1,9.+fi))-.5)+.022*(no(vec2(az*k0*8.3,1.+fi))-.5)+.008*(no(vec2(az*k0*21.,5.))-.5);float in_=smoothstep(.0025,-.0025,d.y-R);vec3 mc=mix(vec3(.62,.73,.83),vec3(.55,.67,.70),fi*.5);float fa=fb(vec2(az*k0*13.+d.y*9.,d.y*42.+fi))-fb(vec2(az*k0*13.+d.y*9.+.7,d.y*42.+fi+.5));mc*=1.+.55*clamp(fa,-.3,.3);if(i==0)mc=mix(mc,vec3(.95,.965,.97),smoothstep(.055,.0,R-d.y-.045*(no(vec2(az*34.,d.y*46.))))*.85);mc=mix(uFog,mc,smoothstep(-.02,.16,d.y)*.72+.16);c=mix(c,mc,in_);}
#else
float w=.5+.5*sin(v.x*uRes.x*.9)*sin(v.y*uRes.y*.9);c*=.965+.045*w;vec2 g=vec2(az*2.4,h*5.2);float l=abs(fract(g.x)-.5);c=mix(c,vec3(.96,.95,.93),smoothstep(.022,.012,l)*step(.35,fract(h*26.))*.35);float su=length(vec2(az-.55,h-.42));vec3 sc=vec3(.95,.84,.52)*(.93+.12*fb(vec2(az,h)*70.));c=mix(c,sc,smoothstep(.092,.088,su));c=mix(c,vec3(.98,.95,.86),smoothstep(.007,.003,abs(su-.078))*step(0.,sin(atan(h-.42,az-.55)*22.)));
#endif
c=mix(uFog,c,smoothstep(-.02,S==2?.03:.07,d.y));o=vec4(c,0.);}`;
const POF=COM+`#define S __S__
in vec2 v;out vec4 o;uniform sampler2D uCo,uDe,uNo;uniform vec2 uNF;uniform float uFoc,uDof;
float ld(vec2 u){float z=texture(uDe,u).r*2.-1.;return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-z*(uNF.y-uNF.x));}
float no(vec2 p){return texture(uNo,p/64.).r;}
void main(){vec2 px=1./uRes,u=v;vec3 c;float d=ld(u);
#if S==0
vec2 sp=gl_FragCoord.xy/uRes.y*340.;vec2 wb=(vec2(no(sp*.10),no(sp*.10+31.))-.5)*px*uRes.y/340.*1.6;u+=wb;d=ld(u);
#endif
c=texture(uCo,u).rgb;
#if S==2
float pa=smoothstep(5.,13.,d);if(pa>.02&&uDof<2.){vec2 s1=px*uRes.y/340.*(.62+.38*pa);vec3 bm=c;float bv=1e9;for(int k=0;k<4;k++){vec2 dr=vec2(k<2?1.:-1.,(k&1)==0?1.:-1.);vec3 m=vec3(0.),m2=vec3(0.);for(int i=0;i<5;i++){vec2 of=i==0?vec2(.3,.3):i==1?vec2(1.5,.3):i==2?vec2(.3,1.5):i==3?vec2(1.2,1.2):vec2(2.1,.9);vec3 t=texture(uCo,u+dr*of*s1).rgb;m+=t;m2+=t*t;}m/=5.;vec3 vr=m2/5.-m*m;float vv=vr.r+vr.g+vr.b;if(vv<bv){bv=vv;bm=m;}}c=mix(c,bm,pa);}
#endif
#if S==1
float co=clamp(abs(d-uFoc)/uFoc*1.0-.22,0.,1.)*uDof;if(co>.02){vec3 a=c;float w=1.;for(int i=0;i<14;i++){float t=float(i)*2.4,r=sqrt((float(i)+.5)/14.)*co*uRes.y*.011;vec2 q=u+vec2(cos(t),sin(t))*r*px;float dd=ld(q),cc=clamp(abs(dd-uFoc)/uFoc*1.15-.16,0.,1.);float k=dd<d-.4&&cc<.1?.08:1.;a+=textureLod(uCo,q,1.).rgb*k;w+=k;}c=a/w;}
c=mix(c,textureLod(uCo,u,5.).rgb,.10);c=(c-.5)*1.06+.51;c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,1.10);
#endif
#if S==0||S==2
float e=0.,w=uRes.y/340.*(S==0?.62:.34);float id=texture(uCo,u).a;for(int i=0;i<4;i++){vec2 q=(i==0?vec2(1,0):i==1?vec2(0,1):i==2?vec2(.7,.7):vec2(.7,-.7))*w*px;float a=ld(u+q),b=ld(u-q);if(S==2&&((texture(uCo,u+q).a<.28&&a<d)||(texture(uCo,u-q).a<.28&&b<d)))continue;float k=abs(a+b-2.*d)/d;e=max(e,smoothstep(.020,.055,k));float ia=texture(uCo,u+q).a,ib=texture(uCo,u-q).a;e=max(e,smoothstep(.05,.16,abs(ia-ib))*.9);}
if(id<(S==2?.28:.045))e=0.;e*=smoothstep(S==0?34.:12.,S==0?9.:3.,d);
#endif
#if S==0
float pr=no(sp*.33)*.6+.5;c=mix(c,vec3(.33,.25,.27),clamp(e*pr,0.,1.)*.74);float pp=no(sp*1.7)*.5+no(sp*3.9)*.5,bg=no(sp*.05)*.6+no(sp*.13)*.4;c=mix(c,vec3(1.,.985,.95),max(bg-.5,0.)*.36*dot(c,vec3(.33)));c*=.955+.085*pp;c=mix(c,c*c*(3.-2.*c),.18);vec2 b=abs(v-.5)*2.;float vg=smoothstep(.93,1.02,max(b.x+.03*(no(sp*.12)-.5)*3.,b.y+.05*(no(sp*.12+9.)-.5)*3.));c=mix(c,vec3(.985,.965,.92),vg);
#elif S==2
c=mix(c,c*vec3(.46,.36,.36),e*.62);vec3 g=textureLod(uCo,u,4.).rgb*.5+textureLod(uCo,u,6.).rgb*.5;c+=max(g-.66,0.)*vec3(.46,.42,.34);float lu=dot(c,vec3(.3,.6,.1));c=mix(c,c*vec3(.96,.99,1.06),smoothstep(.5,.0,lu));c=mix(c,c*vec3(1.025,1.005,.955),smoothstep(.5,1.,lu));c=c*.955+.030;c=mix(vec3(lu),c,1.06);
#elif S==3
vec2 w3=gl_FragCoord.xy/uRes.y*340.;c*=.975+.05*no(w3*2.6);c=mix(c,textureLod(uCo,u,5.).rgb,.10);float v3=length((v-.5)*vec2(1.1,1.));c=(c-.5)*1.08+.52;c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,1.16);c*=1.-.24*smoothstep(.45,.9,v3);
#endif
#if S==1
float v1=length((v-.5)*vec2(1.05,1.));c*=1.-.16*smoothstep(.45,.85,v1);
#endif
o=vec4(c,1.);}`;
const mk=(vs,fs)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(h)+'');gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const k=gl.getActiveUniform(p,i).name.replace('[0]','');u[k]=gl.getUniformLocation(p,k)}return{p,u}};
// ------------------------------------------------------------------ small maths
const m4=()=>{const m=new Float32Array(16);m[0]=m[5]=m[10]=m[15]=1;return m},mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
const persp=(f,a,n,r)=>{const t=1/Math.tan(f/2),m=new Float32Array(16);m[0]=t/a;m[5]=t;m[10]=(r+n)/(n-r);m[11]=-1;m[14]=2*r*n/(n-r);return m},orth=(w,h,n,f)=>{const m=m4();m[0]=1/w;m[5]=1/h;m[10]=-2/(f-n);m[14]=-(f+n)/(f-n);return m};
const nrm=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const look=(e,t)=>{const z=nrm([e[0]-t[0],e[1]-t[1],e[2]-t[2]]),x=nrm(crs([0,1,0],z)),y=crs(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])};
const inv=m=>{const a=Array.from(m),o=Array.from(m4());for(let i=0;i<4;i++){let p=i;for(let r=i;r<4;r++)if(Math.abs(a[i*4+r])>Math.abs(a[i*4+p]))p=r;for(let c=0;c<4;c++){[a[c*4+i],a[c*4+p]]=[a[c*4+p],a[c*4+i]];[o[c*4+i],o[c*4+p]]=[o[c*4+p],o[c*4+i]]}const d=a[i*4+i];for(let c=0;c<4;c++){a[c*4+i]/=d;o[c*4+i]/=d}for(let r=0;r<4;r++)if(r!=i){const f=a[i*4+r];for(let c=0;c<4;c++){a[c*4+r]-=f*a[c*4+i];o[c*4+r]-=f*o[c*4+i]}}}return new Float32Array(o)};
const joint=(p,rx=0,ry=0,rz=0,s=1,dx=0,dy=0,dz=0,sy=s)=>{const cx=Math.cos(rx),sx=Math.sin(rx),cy=Math.cos(ry),sy_=Math.sin(ry),cz=Math.cos(rz),sz=Math.sin(rz),m=m4();const R=[cy*cz+sy_*sx*sz,cx*sz,-sy_*cz+cy*sx*sz,-cy*sz+sy_*sx*cz,cx*cz,sy_*sz+cy*sx*cz,sy_*cx,-sx,cy*cx];const S=[s,sy,s];for(let c=0;c<3;c++)for(let r=0;r<3;r++)m[c*4+r]=R[c*3+r]*S[c];for(let r=0;r<3;r++)m[12+r]=p[r]+[dx,dy,dz][r]-(m[r]*p[0]+m[4+r]*p[1]+m[8+r]*p[2]);return m};
// ------------------------------------------------------------------ gpu bits
const tex=(w,h,i,f,t,d,o={})=>{const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,i,w,h,0,f,t,d);const P={MIN_FILTER:gl.LINEAR,MAG_FILTER:gl.LINEAR,WRAP_S:gl.CLAMP_TO_EDGE,WRAP_T:gl.CLAMP_TO_EDGE,...o};for(const k in P)gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+k],P[k]);return x};
const R_={WRAP_S:gl.REPEAT,WRAP_T:gl.REPEAT},noi=(()=>{const n=64,d=new Uint8Array(n*n*4);for(let i=0;i<d.length;i++)d[i]=rnd()*256;return tex(n,n,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,d,R_)})();
const MAP=(()=>{const n=512,d=new Uint8Array(n*n*4);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=(i+.5)/n*64-32,z=(j+.5)/n*64-32,k=(j*n+i)*4;d[k]=cl(dPath(x,z)/4+.5)*255;d[k+1]=cl(dWat(x,z)/4+.5)*255}return tex(n,n,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,d)})();
const SH=2048,shT=tex(SH,SH,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null,{COMPARE_MODE:gl.COMPARE_REF_TO_TEXTURE,COMPARE_FUNC:gl.LEQUAL}),shF=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,shF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shT,0);gl.drawBuffers([gl.NONE]);
const target=(w,h)=>{const o={w,h},rb=(f,a)=>{const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,MS,f,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,a,gl.RENDERBUFFER,r);return r},MS=Math.min(4,gl.getParameter(gl.MAX_SAMPLES));o.m=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,o.m);o.r=[rb(gl.RGBA8,gl.COLOR_ATTACHMENT0),rb(gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT)];
 o.c=tex(w,h,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,null,{MIN_FILTER:gl.LINEAR_MIPMAP_LINEAR});o.d=tex(w,h,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null,{MIN_FILTER:gl.NEAREST,MAG_FILTER:gl.NEAREST});o.f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,o.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,o.c,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,o.d,0);o.free=()=>{o.r.forEach(r=>gl.deleteRenderbuffer(r));gl.deleteTexture(o.c);gl.deleteTexture(o.d);gl.deleteFramebuffer(o.m);gl.deleteFramebuffer(o.f)};return o};
const ST_=16,vao=(vb,ib,off)=>{const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,vb);const A=(l,n,t,q,o)=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,t,q,ST_,off+o)},I=(l,o)=>{gl.enableVertexAttribArray(l);gl.vertexAttribIPointer(l,1,gl.UNSIGNED_BYTE,ST_,off+o)};A(0,3,gl.UNSIGNED_SHORT,true,0);A(3,2,gl.UNSIGNED_BYTE,true,6);A(1,3,gl.BYTE,true,8);I(4,11);A(2,3,gl.UNSIGNED_BYTE,true,12);I(5,15);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);const inst=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,inst);for(const[l,o]of[[6,0],[7,16]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,32,o);gl.vertexAttribDivisor(l,1)}gl.bindVertexArray(null);return{a,inst}};
const build=(V,I)=>{// V: [x,y,z,nx,ny,nz,r,g,b,ao,mat]
 const lo=[1e9,1e9,1e9];let hi=[-1e9,-1e9,-1e9];for(const v of V)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],v[k]);hi[k]=Math.max(hi[k],v[k])}const s=Math.max(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2]),b=new ArrayBuffer(V.length*ST_),d=new DataView(b);V.forEach((v,i)=>{const o=i*ST_;for(let k=0;k<3;k++){d.setUint16(o+k*2,(v[k]-lo[k])/s*65535,true);d.setInt8(o+8+k,v[3+k]*127);d.setUint8(o+12+k,v[6+k]*255)}d.setUint8(o+6,255);d.setUint8(o+7,v[9]*255);d.setUint8(o+11,v[10])});const vb=gl.createBuffer(),ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,b,gl.STATIC_DRAW);const m={...vao(vb,ib,0),lo,s,t:I.length,ty:gl.UNSIGNED_INT,io:0,n:0};gl.bindVertexArray(m.a);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(I),gl.STATIC_DRAW);gl.bindVertexArray(null);return m};
const setI=(m,L,dyn)=>{m.n=L.length;gl.bindBuffer(gl.ARRAY_BUFFER,m.inst);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(L.flat()),dyn?gl.DYNAMIC_DRAW:gl.STATIC_DRAW)};
// ground, water
const LAND=(()=>{const V=[],I=[],n=150,co=u=>Math.sign(u)*(Math.abs(u)*20+Math.pow(Math.abs(u),4)*42);for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=co(i/n*2-1),z=co(j/n*2-1),h=hgt(x,z),e=.12,a=[hgt(x-e,z)-hgt(x+e,z),2*e,hgt(x,z-e)-hgt(x,z+e)],q=nrm(a);V.push([x,h,z,...q,1,1,1,1-sm(.5,-.3,dWat(x,z))*.6,20]);if(i<n&&j<n){const k=j*(n+1)+i;I.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)}}const m=build(V,I);setI(m,[[0,0,0,1,0,0,0,0]]);return m})();
const WAT=(()=>{const V=[],I=[],n=40;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){V.push([2.5+i/n*10,WL,-1.5+j/n*20,0,1,0,1,1,1,1,22]);if(i<n&&j<n){const k=j*(n+1)+i;I.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)}}const m=build(V,I);setI(m,[[0,0,0,1,0,0,0,0]]);return m})();
const blade=(q,w,h,cnt,lean,fat)=>{const V=[],I=[];for(let b=0;b<cnt;b++){const a=b*2.4+q,ox=Math.sin(a)*.05*(cnt>1),oz=Math.cos(a)*.05*(cnt>1),hh=h*(1-.25*(b%3)/2),c=Math.cos(a*1.7),s=Math.sin(a*1.7),n=fat?5:4,k=V.length;if(fat){for(let r=0;r<=4;r++){const t=r/4,R=w*Math.sqrt(Math.max(0,1-(t*1.0)**2.2))*(.8+.4*Math.sin(t*3)),y=hh*t;for(let j=0;j<6;j++){const u=j/6*TAU;V.push([ox*1.5+Math.sin(u)*R+s*lean*t*t,y,oz*1.5+Math.cos(u)*R+c*lean*t*t,Math.sin(u)*.8,.5,Math.cos(u)*.8,t,0,0,1,21]);if(r<4)I.push(k+r*6+j,k+r*6+(j+1)%6,k+r*6+6+j,k+r*6+6+j,k+r*6+(j+1)%6,k+r*6+6+(j+1)%6)}}}else for(let r=0;r<n;r++){const t=r/(n-1),R=w*(1-t)**.8,y=hh*(t-.12*t*t);for(const e of[-1,1])V.push([ox+c*R*e+s*lean*t*t,y,oz-s*R*e+c*lean*t*t,s*.3,.95,c*.3,t,0,0,1,21]);if(r<n-1)I.push(k+r*2,k+r*2+1,k+r*2+2,k+r*2+2,k+r*2+1,k+r*2+3)}}return build(V,I)};
const GRASS=[blade(.3,.010,.20,5,.09),blade(.3,.030,.12,3,.03,1),blade(.3,.0125,.25,3,.11),blade(.3,.017,.11,4,.05,1)];
const FL=(()=>{const V=[],I=[];for(let i=0;i<3;i++){const a=i*TAU/6,c=Math.cos(a),s=Math.sin(a),k=V.length;for(const[u,v]of[[-1,-.55],[1,-.55],[1,.55],[-1,.55]])V.push([c*u*.016-s*v*.016,.02+s*u*.016+c*v*.016,(i-1)*.004,0,1,0,.99,.97,.93,1,4]);I.push(k,k+1,k+2,k,k+2,k+3)}return build(V,I)})(),FS_=Array.from({length:46},()=>[rnd(),rnd(),rnd(),rnd()]);const free=(x,z)=>dPath(x,z)>.16&&dWat(x,z)>.34&&!(x>1.7&&x<6.7&&z>-6.4&&z<-2.3)&&!(Math.abs(x-H0[0])<1.6&&Math.abs(z-H0[1])<1.5)&&!(x>-6.9&&x<-1.1&&z>7.1&&z<8.7);
GRASS.forEach((g,s)=>{const L=[],N=[10,1500,17000,10][s];let k=0;while(L.length<N&&k++<N*5){const r=(s==2?21:18)*Math.sqrt(rnd()),a=rnd()*TAU,x=Math.sin(a)*r,z=Math.cos(a)*r+1;if(!free(x,z))continue;if(s!=2&&Math.sin(x*1.1+Math.sin(z*.7)*2)+Math.cos(z*1.3)<rnd()*1.6-.6)continue;L.push([x,hgt(x,z)-.01,z,.75+rnd()*.6,rnd()*TAU,x*.4+z*.25,s==2?1.1:s==0?.7:.15,0])}setI(g,L)});
// ------------------------------------------------------------------ where everything stands
const BED=[['wheat',-5.7],['cabbage',-4.45],['radish',-3.2]],ROW=['strawberry','tulip','sunflower','lavender','wheat','cabbage','radish'],PN={strawberry:'Strawberry',tulip:'Tulips',sunflower:'Sunflower',lavender:'Lavender',wheat:'Wheat',cabbage:'Cabbage',radish:'Radish'};
const place={},put=(k,x,z,s=1,a=0,sw=0,tint=0,y)=>(place[k]=place[k]||[]).push([x,y??hgt(x,z),z,s,a,x*1.3+z,sw,tint]);
put('house',H0[0],H0[1],1,.12,0,0,0);
for(const[k,z]of BED)for(const x of[2.65,4.15,5.65]){put('bed',x,z);for(let i=0;i<(k=='wheat'?6:k=='radish'?6:3);i++){const n=k=='cabbage'?3:3,r=k=='cabbage'?0:(i/3|0)-.5;put(k+'F',x-.36+(i%3)*.36,z+r*.36,(k=='cabbage'?1:.92)*(.9+rnd()*.2),rnd()*TAU,.10,rnd()-.5,hgt(x,z)+.10)}}
for(let i=0;i<4;i++)put('fence',2.55+i*1.08,-6.75);for(let i=0;i<4;i++)put('fence',6.85,-6.2+i*1.08,1,Math.PI/2);
for(let i=0;i<5;i++)put('fence',-6.2+i*1.1,7.30);ROW.forEach((k,i)=>{const x=-6.3+i*.78;put(k,x,7.95,k=='sunflower'?.92:1.08,.2*Math.sin(i*3),.05,0,hgt(x,7.95)+.09)});for(let i=0;i<5;i++)put('bed',-6.2+i*1.1,7.95,1,0,0,0,hgt(-4,7.95)-.005);
place.bed.at(-1);[[-6.9,-2.3,1.12,.4],[9.7,-2.4,.95,2]].forEach(a=>put('cherry',a[0],a[1],a[2],a[3],.006));
[[.7,-9.4,1.2,0],[-7.8,-8.2,1.3,1],[10.4,-7.2,1.15,2],[-10.4,3.8,1.2,3],[11.6,4.6,1.05,1.2],[-9.6,11,1.1,2.2],[4.4,-11,1.25,.6]].forEach(a=>put('tree',a[0],a[1],a[2],a[3],.005,rnd()-.5));
for(let i=0;i<26;i++){const a=i*.62+.4*Math.sin(i*5),r=17.5+5*rnd(),x=Math.sin(a)*r,z=Math.cos(a)*r;if(dPath(x,z)>1.5&&dWat(x,z)>1.4&&(i*7)%5>1&&Math.hypot(x-5.6,z+17)>4)put(i%3?'pine':'tree',x,z,1.15+rnd()*.7,rnd()*TAU,.004,rnd()-.5)}
[[-5.2,-5.1,1],[-1.2,-7.6,1.1],[-9,-3.8,1.2],[8.8,-4.8,1.1],[3.3,3.4,.8],[10.6,2.8,1.1],[-8.3,6.8,1.1],[3.4,9.4,1],[-3.4,11.6,1.2],[-.7,-8.6,.9]].forEach(a=>put('bush',a[0],a[1],a[2],a[0]*3,.02,rnd()-.5));
[[-9.2,.2,.25],[-9.0,1.35,.25],[-8.75,2.5,.2],[2.95,1.25,Math.PI/2],[2.98,.16,Math.PI/2+.03],[3.0,-.93,Math.PI/2],[-3.9,9.8,.12],[-5.0,9.95,.12],[-2.8,9.65,.12],[9.2,9.0,-.2],[10.3,9.25,-.25]].forEach(a=>put('wall',a[0],a[1],1,a[2]));put('well',-6.6,-5.4,1,.5);const MI=[11,-27,1.55,-.27];put('mill',...MI);
const WF=['wf1','wf2','wf3','wf4','wf5'];for(let i=0,n=0;i<30000&&n<3000;i++){const r=1.5+19*Math.pow(rnd(),.62),a=rnd()*TAU,x=Math.sin(a)*r,z=Math.cos(a)*r;const d1=Math.sin(x*.55+1.3)*Math.cos(z*.48-.6)+.5*Math.sin(x*1.1-z*.9);if(!free(x,z)||d1<.34+rnd()*.30)continue;const h=Math.sin(x*.31+z*.22+2)+.6*Math.cos(z*.4-x*.2);put(WF[(h>.6?1:h>-.1?0:h>-.8?4:2)*(rnd()<.78)||(rnd()*4|0)],x,z,1.35+rnd()*.7,(rnd()-.5)*2.6,.40,rnd()*.4-.2);n++}
put('bridge',BR.x,BR.z,1,BR.a,0,0,-.02);put('bench',-5.55,-1.55,1,.75);put('arch',-.32,.55,1.12,.42);put('lantern',1.15,1.7,1,-.6);put('lantern',-2.2,-2.6,1,2.6);put('lantern',4.75,6.15,1,.3);put('pot',-1.75,-5.05,1);put('pot',-3.5,-5.05,1,1);put('pot',2.0,.9,1.1,2);put('birdhouse',-4.3,-2.9,1.1,.5);put('basket',1.75,-2.55,1,.5);
[[4.3,3.1,1.1],[9.9,.3,1.3],[5.3,.1,.9],[8.1,5.3,.9],[5.7,9,1],[-8.3,.6,1.2]].forEach(a=>put('rock',a[0],a[1],a[2],a[0]*2));[[6.2,1.2],[8.4,2.5],[8.7,1.6],[5.9,2.6]].forEach((a,i)=>put('lily',a[0],a[1],1+.3*(i%2),i*2,0,0,WL));
for(let i=0;i<150;i++){const r=3+14*Math.sqrt(rnd()),a=rnd()*TAU,x=Math.sin(a)*r,z=Math.cos(a)*r;if(free(x,z)){const g=(Math.sin(x*.8)+Math.cos(z*.9+x*.3)>0?1:3)%4;put('fl'+(1+(i*g)%3),x,z,.85+rnd()*.5,rnd()*TAU,.6,0)}}
[[-7,6.5,3.2,.5],[6,8.5,1.8,3],[17,7.2,-20,2],[-15,8.0,-24,.6],[3,9.2,-30,.2],[-24,9,2,1],[22,9,6,2.2]].slice(2).forEach(a=>put('cloud',a[0],a[2],1.7+rnd()*.8,Math.atan2(-a[0],-a[2]),0,0,a[1]));
const SOLID=[[...H0,1.75]];for(const[k,r]of[['tree',.35],['cherry',.35],['pine',.4],['bush',.45],['wall',.5],['well',.55],['bed',.62],['bench',.5],['birdhouse',.2],['lantern',.16],['pot',.25],['rock',.3]])for(const p of place[k])SOLID.push([p[0],p[2],r*p[3]]);
// ------------------------------------------------------------------ actors
const girl={k:'girl',x:.45,z:6.3,a:Math.PI,cs:[-1.35,4.05,.50],ph:0,v:0},boy={k:'boy',x:-1.1,z:3.6,a:.3,cs:[-.55,4.1,.18],ph:2,v:0,ai:1};
const AN=[{k:'bird',n:'Pip',s:1.0,x:1.75,z:4.3,cs:[-3.80,3.45],r:.22,v0:.5},{k:'bunny',n:'Clover',s:1,x:-3.6,z:5.2,cs:[-4.62,3.4],r:.30,v0:.6},{k:'dog',n:'Biscuit',s:1,x:-.9,z:5.6,cs:[-5.42,3.32],r:.42,v0:1},{k:'sheep',n:'Button',s:1.12,x:-4.9,z:1.4,cs:[-6.30,3.2],r:.45,v0:.4},{k:'duck',n:'Puddle',s:1,x:6.5,z:1.9,cs:[-2.98,3.4],r:.28,v0:.35,sw:1}];
AN.forEach((a,i)=>{a.a=.3*i;a.v=0;a.ph=i*1.7;a.hap=0;a.love=[3,2,5,1,2][i];a.t=rnd()*3;a.hx=a.x;a.hz=a.z;a.lean=0});
const sail={k:'sail',x:MI[0]+Math.sin(MI[3])*1.13*MI[2],z:MI[1]+Math.cos(MI[3])*1.13*MI[2],a:MI[3],s:MI[2],fy:hgt(MI[0],MI[1])+3.55*MI[2],v:0,ph:0};const ACT=[girl,boy,...AN,sail];ACT.forEach((a,i)=>a.id=.30+.09*i);
// ------------------------------------------------------------------ loading a look
let cur=-1,want=0,PK=[],PR=[],busy=0,view='world';const sP=mk(SHV,SHF);
async function load(i){if(PK[i])return PK[i];const L=LOOK[i],r=await fetch('./'+L.k+'.bin');if(!r.ok)throw Error('file '+r.status);const tot=+r.headers.get('content-length')||4e6,rd=r.body.getReader(),ch=[];let n=0;for(;;){const{done,value}=await rd.read();if(done)break;ch.push(value);n+=value.length;if(want==i)$('#ld i').style.width=Math.min(100,n/tot*100)+'%'}
 let ab=await new Blob(ch).arrayBuffer();const h=new Uint8Array(ab,0,2);if(h[0]==31&&h[1]==139)ab=await new Response(new Blob([ab]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 const jl=new DataView(ab).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,4,jl))),base=4+jl,M={};
 for(const h of H){const vb=gl.createBuffer(),ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(ab,base+h.o,h.n*ST_),gl.STATIC_DRAW);const m=M[h.k]={...vao(vb,ib,0),lo:h.lo,s:h.s,t:h.t,ty:h.w==4?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,J:h.J,P:h.P,D:h.D,k:h.k,n:0};gl.bindVertexArray(m.a);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint8Array(ab,base+h.o+h.n*ST_,h.t*h.w),gl.STATIC_DRAW);gl.bindVertexArray(null);if(place[h.k])setI(m,place[h.k])}
 if(!PR[i]){const s=q=>q.replace('__S__',i);PR[i]={m:mk(VS,s(FS)),s:mk(QV,s(SKF)),p:mk(QV,s(POF))}}
 return PK[i]=M}
async function go(i){want=i;$$('#st button').forEach((b,j)=>b.setAttribute('aria-pressed',+b.dataset.i==i));if(!PK[i]){$('#ld i').style.width='4%';$('#ld').hidden=false}
 try{await load(i)}catch(e){$('#ld').hidden=false;$('#ld b').textContent='This style could not load. '+(e.message||'');console.error(e);return}
 if(want!=i)return;cur=i;for(const k in PK[i])if(place[k])setI(PK[i][k],place[k]);$('#ld').hidden=true;document.body.className='s'+i;$('#cap b').textContent=LOOK[i].n;$('#cap span').textContent=LOOK[i].t;$('#cap').classList.remove('on');void $('#cap').offsetWidth;$('#cap').classList.add('on');if(view=='menu')menu();try{history.replaceState(null,'','#'+LOOK[i].k)}catch{}}
// ------------------------------------------------------------------ drawing
const ID=Array(12).fill(0).map(m4),IDf=new Float32Array(ID.flatMap(m=>[...m]));let T_=null,W_=0,H_=0,cam={e:[0,2,9],t:[0,1,0],f:.75,VP:m4()};
const bones=a=>{const m=PK[cur][a.k],J=m.J,L=pose(a,J),o=[];for(let i=0;i<12;i++)o.push(i<J.length?(m.P[i]<0?L[i]:mul(o[m.P[i]],L[i])):m4());const f=a.bf||(a.bf=new Float32Array(192));o.forEach((x,i)=>f.set(x,i*16));return f};
function pose(a,J){const t=a.time,w=a.v,p=a.ph,s=Math.sin(p),c=Math.cos(p),b=Math.sin(t*2.1+a.id*20),h=a.hap>0?1:0;a.li=mx(a.li||0,h,.12);const li=a.li,k=a.k;if(k=='sail')return[joint(J[0],0,0,t*.32),m4()];if(J.length>8)return pose2(a,J,t,w,p,s,c,b);
 if(k=='girl'||k=='boy'){const wv=a.wave||0,kn=a.kneel||0;return[joint(J[0],kn*.32+w*.05,0,s*.035*w,1,0,Math.abs(c)*.028*w+.004*b-kn*.10,0),joint(J[1],-w*.03+.02*b-kn*.10+(a.nod||0),(a.turn||0)+.05*Math.sin(t*.7),-s*.03*w+.03*Math.sin(t*.9+a.id*9)),joint(J[2],-s*.85*w+.05*b,0,-.10-.03*b-.12*w),joint(J[3],s*.85*w+.04*b-kn*(1.0+.16*Math.sin(t*9))-wv*.25,0,.10+.03*b+.12*w+wv*(2.35+.28*Math.sin(t*9))),joint(J[4],s*.80*w-kn*.3,0,0),joint(J[5],-s*.80*w+kn*.1,0,0),joint(J[6],.10*s*w-.18*w+.03*b,0,.05*Math.sin(t*1.6))]}
 if(k=='bird'){const hop=Math.abs(s)*w,fl=Math.max(w>.1?Math.max(0,s)*.7:0,li*(.35+.35*Math.sin(t*22))),pk=a.act==1?Math.max(0,Math.sin(t*7))*.9:0;return[joint(J[0],pk*.7,0,li*.05*Math.sin(t*14),1,0,hop*.10,0),joint(J[1],pk*.3-li*.18,(a.turn||0)+.35*Math.sign(Math.sin(t*.9))*(1-li)*.6,li*.34+.12*Math.sign(Math.sin(t*1.3))*(1-li),1),joint(J[2],0,0,-fl*1.5),joint(J[3],0,0,fl*1.5),joint(J[4],.12*Math.sin(t*3)-li*.3,0,0),joint(J[5])]}
 if(k=='duck')return[joint(J[0],a.sw?0:.0,0,a.sw?.03*b:s*.13*w+li*.06*Math.sin(t*12),1,0,a.sw?-.045+.008*b:Math.abs(c)*.012*w,0),joint(J[1],.05*b-li*.22+w*.05*Math.sin(p*2),(a.turn||0)+.3*Math.sin(t*.6)*(1-li),li*.25),joint(J[2],0,0,-li*(.5+.4*Math.sin(t*18))),joint(J[3],0,0,li*(.5+.4*Math.sin(t*18))),joint(J[4],0,.25*Math.sin(t*9)*(li+.15),0),joint(J[5],s*.6*w,0,0),joint(J[6],-s*.6*w,0,0)];
 if(k=='dog')return[joint(J[0],0,li*.05*Math.sin(t*11),li*.04*Math.sin(t*11),1,0,Math.abs(c)*.020*w+.003*b,0),joint(J[1],-li*.16+.03*b,(a.turn||0)+.18*Math.sin(t*.5)*(1-li),li*.22+.10*Math.sin(t*.8)*(1-li)),joint(J[2],0,0,.0+.03*Math.sin(t*3),1,0,w*.012*s,0),joint(J[3],s*.7*w,0,0),joint(J[4],-s*.7*w,0,0),joint(J[5],-s*.7*w,0,0),joint(J[6],s*.7*w,0,0),joint(J[7],0,Math.sin(t*(5+li*13))*(.35+li*.4),0)];
 if(k=='sheep'){const g=a.act==1?.75:0;a.gz=mx(a.gz||0,g*(1-li),.05);return[joint(J[0],0,0,s*.02*w,1+.008*b,0,Math.abs(c)*.012*w,0),joint(J[1],a.gz+.05*Math.sin(t*6)*a.gz-li*.12,(a.turn||0)+.12*Math.sin(t*.6),li*.20,1,0,-a.gz*.10,0),joint(J[2],s*.5*w,0,0),joint(J[3],-s*.5*w,0,0),joint(J[4],-s*.5*w,0,0),joint(J[5],s*.5*w,0,0)]}
 const hp=Math.max(0,s)*w;return[joint(J[0],-hp*.25+Math.max(0,-s)*w*.12,0,0,1,0,hp*.14,0,1+.012*b),joint(J[1],-li*.15+.04*b,(a.turn||0)+.25*Math.sin(t*.8)*(1-li),li*.2),joint(J[2],.12*Math.sin(t*2.2)-hp*.5-li*.5,0,.08+li*.12+.10*Math.max(0,Math.sin(t*1.1))),joint(J[3],.12*Math.sin(t*2.0+1)-hp*.5-li*.5,0,-.08-li*.12)]}
function pose2(a,J,t,w,p,s,c,b){const wv=a.wave||0,kn=a.kneel||0,g=a.k=='girl',am=g?.46:.58,br=Math.sin(t*1.5+a.id*9),L=x=>-x*am*w,kneeF=x=>(.12+.85*Math.max(0,x))*w,cs=Math.cos(p),wi=Math.sin(t*1.7)*.6+Math.sin(t*2.9)*.3;
 return[joint(J[0],kn*.20+w*.045,0,s*.022*w,1,0,Math.abs(c)*.022*w-.012*w-kn*.235,0),joint(J[1],-w*.02+.015*br+kn*.16+(a.nod||0),(a.turn||0)+.07*Math.sin(t*.43+a.id*5)*(1-w),.028*Math.sin(t*.61+a.id*9)-wv*.07,1,0,.0015*br,0),
 joint(J[2],-s*.55*w+.03*b-kn*.35,0,-.02-.02*b-.05*w),joint(J[3],s*.55*w+.03*b-kn*(1.15+.13*Math.sin(t*8))-wv*.25,0,.02+.02*b+.05*w+wv*1.95),
 joint(J[4],L(s)-kn*1.36,0,0),joint(J[5],-L(s)-kn*1.36,0,0),joint(J[6],g?.04+.10*w+.035*b+.03*wi:.06+.30*w+.04*wi+.05*Math.sin(p*2)*w-kn*.1,0,g?.04*Math.sin(t*1.3)+.05*s*w+.02*wi:.02*wi+.04*s*w),
 joint(J[7],kneeF(-cs)*.9+kn*2.2,0,0),joint(J[8],kneeF(cs)*.9+kn*2.2,0,0),joint(J[9],-.12-.35*w-kn*.5,0,0),joint(J[10],-.12-.35*w-kn*.25,0,wv*(.75+.32*Math.sin(t*8)))]}
const draw1=(P,m,id=0)=>{gl.uniform3fv(P.u.uLo,m.lo);gl.uniform1f(P.u.uS,m.s);if(P.u.uId)gl.uniform1f(P.u.uId,id);if(!m.n)return;window.__tr=(window.__tr||0)+m.t/3*m.n;gl.bindVertexArray(m.a);gl.drawElementsInstanced(gl.TRIANGLES,m.t,m.ty,0,m.n)};
const bindT=(P,k,u,t)=>{if(P.u[k]){gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(P.u[k],u)}};
const common=(P,L,VP,SM,e)=>{const u=P.u,s=nrm(L.sun);gl.useProgram(P.p);u.uVP&&gl.uniformMatrix4fv(u.uVP,false,VP);u.uSM&&gl.uniformMatrix4fv(u.uSM,false,SM);u.uCam&&gl.uniform3fv(u.uCam,e);u.uSun&&gl.uniform3fv(u.uSun,s);u.uSunC&&gl.uniform3fv(u.uSunC,L.sunC);u.uFog&&gl.uniform3fv(u.uFog,L.fog);u.uIris&&gl.uniform3fv(u.uIris,L.iris);u.uT&&gl.uniform1f(u.uT,time);u.uRes&&gl.uniform2f(u.uRes,W_,H_);u.uB&&gl.uniformMatrix4fv(u.uB,false,IDf);u.uShell&&gl.uniform1f(u.uShell,0);u.uNM&&gl.uniform1i(u.uNM,0);bindT(P,'uNo',0,noi);bindT(P,'uMap',1,MAP);bindT(P,'uShT',2,shT)};
const marks=(P,m,a)=>{const D=m.D;gl.uniform1i(P.u.uNM,D.length);const c=new Float32Array(32),s=new Float32Array(16);D.forEach((d,i)=>{c.set([...d[1],{eye:1,cheek:2,mouth:3,brow:4}[d[0]]],i*4);s.set(d[2],i*2)});gl.uniform4fv(P.u.uMC,c);gl.uniform2fv(P.u.uMS,s);gl.uniform1f(P.u.uBlink,a.blink||0);gl.uniform1f(P.u.uHappy,a.hap>0?1:0);gl.uniform3fv(P.u.uIris,a.k=='boy'&&cur==2?[.34,.44,.56]:LOOK[cur].iris)};
const actor=(P,a,mk_,sh)=>{const m=PK[cur][a.k];gl.uniformMatrix4fv(P.u.uB,false,a.bf);if(mk_)marks(P,m,a);if(sh==null)setI(m,[[a.x,a.y,a.z,a.s||1,a.a,0,0,0]],1);draw1(P,m,a.id)};
const STA=()=>Object.keys(place).filter(k=>PK[cur][k]&&!(k=='cloud'&&!(cur&1)));
let time=0;
function frame(dt){const L=LOOK[cur],M=PK[cur],S=PR[cur];const dpr=Math.min(devicePixelRatio||1,window.__q||2),w=Math.round(innerWidth*dpr*Q),h=Math.round(innerHeight*dpr*Q);if(!T_||T_.w!=w||T_.h!=h){T_&&T_.free();cv.width=W_=w;cv.height=H_=h;T_=target(w,h)}
 ACT.forEach(bones);const fw=nrm([cam.t[0]-cam.e[0],cam.t[1]-cam.e[1],cam.t[2]-cam.e[2]]),rt=nrm(crs(fw,[0,1,0])),tx=Math.tan(cam.f/2)*w/h*1.05,E=cam.e;const seen=(m,q,sh)=>{const R=m.s*q[3],a=q[0]-E[0],b=q[1]+R*.4-E[1],c=q[2]-E[2],l=Math.hypot(a,b,c);if(cam.cut&&l+R*.1<cam.cut)return 0;if(sh)return Math.hypot(q[0]-cam.t[0],q[2]-cam.t[2])<cam.ext*1.45+R;const z=a*fw[0]+b*fw[1]+c*fw[2];return z>-R&&Math.abs(a*rt[0]+c*rt[2])<Math.max(z,0)*tx+R*1.3};const pick=(k,sh)=>{const m=M[k];setI(m,place[k].filter(q=>seen(m,q,sh)),1);return m};const s=nrm(L.sun),c=cam.t,ext=cam.ext,st=ext*2/SH*4,ce=c.map(x=>Math.round(x/st)*st),SV=look([ce[0]+s[0]*30,ce[1]+s[1]*30,ce[2]+s[2]*30],ce),SM=cam.lite&&cam.SM&&cam.sk++%3?cam.SM:(cam.fresh=1,cam.SM=mul(orth(ext,ext,4,62),SV));
 gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);if(cam.fresh){cam.fresh=0;gl.bindFramebuffer(gl.FRAMEBUFFER,shF);gl.viewport(0,0,SH,SH);gl.clear(gl.DEPTH_BUFFER_BIT);common(sP,L,SM,SM,cam.e);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);for(const k of STA())if(k!='cloud'&&!k.startsWith('fl')&&!k.startsWith('wf'))draw1(sP,pick(k,1));for(const a of ACT)actor(sP,a,0);gl.disable(gl.POLYGON_OFFSET_FILL)}
 const asp=w/h,P=persp(cam.f,asp,.12,140),V=look(cam.e,cam.t),VP=cam.VP=mul(P,V);cam.iv=inv(VP);
 gl.bindFramebuffer(gl.FRAMEBUFFER,T_.m);gl.viewport(0,0,w,h);gl.clear(gl.DEPTH_BUFFER_BIT);
 const p=S.m;common(p,L,VP,SM,cam.e);gl.uniform1f(p.u.uCut,cam.cut||0);let id=.62;for(const k of STA()){draw1(p,pick(k),k.startsWith('fl')||k[0]=='w'&&k[1]=='f'?0:k=='bed'?.12:id);id=id>.96?.62:id+.055}
 for(const a of ACT)actor(p,a,1);gl.uniform1i(p.u.uNM,0);gl.uniformMatrix4fv(p.u.uB,false,IDf);draw1(p,GRASS[cur],0);if(cur==2){setI(FL,FS_.map(f=>{const w=9,q=(v,o)=>((v-o)%w+w)%w-w/2+o,x=q(f[0]*w+time*(.35+.25*f[3]),cam.t[0]),z=q(f[1]*w+time*.12+Math.sin(time*.7+f[2]*9)*.4,cam.t[2]);return[x,hgt(x,z)+.25+f[2]*1.9+.22*Math.sin(time*.9+f[3]*20),z,.5+.6*f[3],time*.8+f[0]*9,0,0,0]}),1);draw1(p,FL,0)}draw1(p,LAND,0);draw1(p,WAT,.06);
 if(cur==3){const N=5;for(let i=1;i<=N;i++){gl.uniform1f(p.u.uShell,i/N);gl.uniform1f(p.u.uLOD,190);gl.uniform1f(p.u.uLen,.014);for(const a of ACT)if(Math.hypot(a.x-cam.e[0],a.z-cam.e[2])<6.5)actor(p,a,1,1);gl.uniformMatrix4fv(p.u.uB,false,IDf);if(i<4){gl.uniform1f(p.u.uShell,i/3);gl.uniform1f(p.u.uLOD,34);gl.uniform1f(p.u.uLen,.055);for(const k of['tree','cherry','bush']){if(i==1)setI(M[k],place[k].filter(q=>Math.hypot(q[0]-E[0],q[2]-E[2])<13&&seen(M[k],q)),1);draw1(p,M[k],.7)}}}gl.uniform1f(p.u.uShell,0)}
 gl.depthFunc(gl.LEQUAL);common(S.s,L,VP,SM,cam.e);gl.uniformMatrix4fv(S.s.u.uIV,false,cam.iv);gl.uniform3fv(S.s.u.uK0,L.sky[0]);gl.uniform3fv(S.s.u.uK1,L.sky[1]);gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthFunc(gl.LESS);
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,T_.m);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,T_.f);gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);gl.bindTexture(gl.TEXTURE_2D,T_.c);gl.generateMipmap(gl.TEXTURE_2D);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.DEPTH_TEST);const q=S.p;common(q,L,VP,SM,cam.e);bindT(q,'uCo',3,T_.c);bindT(q,'uDe',4,T_.d);q.u.uNF&&gl.uniform2f(q.u.uNF,.12,140);q.u.uFoc&&gl.uniform1f(q.u.uFoc,Math.hypot(cam.e[0]-cam.t[0],cam.e[1]-cam.t[1],cam.e[2]-cam.t[2]));q.u.uDof&&gl.uniform1f(q.u.uDof,view=='world'?.75:1);gl.drawArrays(gl.TRIANGLES,0,3)}
// small pictures of the real models, for the menus
const TH=[{},{},{},{}];let tf=null;
function thumb(k){const c=TH[cur];if(c[k])return c[k];const n=176,m=PK[cur][k],a=ACT.find(q=>q.k==k),p=PR[cur].m,L=LOOK[cur];tf=tf||target(n,n);let hi=m.s,ct=[m.lo[0]+m.s*.5,m.lo[1]+m.s*.5,m.lo[2]+m.s*.5];ct[0]=0;if(k!='basket')ct[2]=0;const portrait=a&&k!='bird'&&k!='bunny'&&k!='duck';const R=portrait?({girl:.42,boy:.42,dog:.26,sheep:.34}[k]):hi*.53,y=portrait?({girl:.86,boy:.84,dog:.36,sheep:.34}[k]):ct[1];const e=[ct[0]+R*1.5,y+R*.75,ct[2]+(portrait&&a.k!='girl'&&a.k!='boy'?.15:0)+R*4.2],t=[ct[0],y,ct[2]+(portrait&&a.k!='girl'&&a.k!='boy'?.10:0)],VP=mul(persp(.46,1,.05,60),look(e,t)),far=mul(orth(1,1,1,2),look([0,900,0],[0,899,.1]));
 gl.enable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,tf.m);gl.viewport(0,0,n,n);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);common(p,L,VP,far,e);gl.uniform1f(p.u.uCut,0);const keep=place[k];if(a){gl.uniformMatrix4fv(p.u.uB,false,IDf);marks(p,m,{k,hap:0})}setI(m,[[0,0,0,1,0,0,0,0]]);draw1(p,m,1);if(cur==3&&(a||k=='tree'||k=='cherry'||k=='bush'))for(let i=1;i<6;i++){gl.uniform1f(p.u.uShell,i/5);gl.uniform1f(p.u.uLOD,a?190:34);gl.uniform1f(p.u.uLen,a?.014:.055);draw1(p,m,1)}gl.uniform1f(p.u.uShell,0);if(keep)setI(m,keep);
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,tf.m);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,tf.f);gl.blitFramebuffer(0,0,n,n,0,0,n,n,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.FRAMEBUFFER,tf.f);const d=new Uint8Array(n*n*4);gl.readPixels(0,0,n,n,gl.RGBA,gl.UNSIGNED_BYTE,d);const x=document.createElement('canvas');x.width=x.height=n;const g=x.getContext('2d'),im=g.createImageData(n,n);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const s=((n-1-j)*n+i)*4,o=(j*n+i)*4,A=d[s+3]/255;for(let q=0;q<3;q++)im.data[o+q]=A?Math.min(255,d[s+q]/A):0;im.data[o+3]=d[s+3]}g.putImageData(im,0,0);return c[k]=x.toDataURL()}
// ------------------------------------------------------------------ sound: small and soft
let AC=null;const wake=()=>{try{AC=AC||new(window.AudioContext||webkitAudioContext)();AC.state!='running'&&AC.resume()}catch{}};
const tone=(f0,f1,d,g,ty='sine',at=0,vib=0)=>{if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),a=AC.createGain(),l=AC.createBiquadFilter();l.type='lowpass';l.frequency.value=2600;o.type=ty;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);if(vib){const v=AC.createOscillator(),k=AC.createGain();v.frequency.value=vib;k.gain.value=f0*.06;v.connect(k).connect(o.frequency);v.start(t);v.stop(t+d)}a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+.02);a.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(l).connect(a).connect(AC.destination);o.start(t);o.stop(t+d+.02)};
const say=k=>{if(k=='bird')for(let i=0;i<3;i++)tone(2300+i*260,3000-i*180,.10,.09,'sine',i*.13);else if(k=='duck')for(let i=0;i<2;i++)tone(420,300,.15,.10,'sawtooth',i*.19);else if(k=='dog'){tone(300,520,.11,.13,'triangle');tone(330,560,.12,.12,'triangle',.18)}else if(k=='sheep')tone(410,350,.55,.10,'sawtooth',0,9);else{tone(900,1250,.08,.07);tone(1100,1500,.08,.06,'sine',.1)}};
// ------------------------------------------------------------------ petting
const heart=a=>{const p=proj([a.x,a.y+(a.r||.3)*2.1,a.z]);if(!p)return;const e=document.createElement('i');e.className='ht';e.style.left=p[0]+(Math.random()-.5)*46+'px';e.style.top=p[1]+'px';e.style.setProperty('--d',(Math.random()-.5)*50+'px');$('#fx').append(e);setTimeout(()=>e.remove(),1300)};
const proj=w=>{const m=cam.VP,x=m[0]*w[0]+m[4]*w[1]+m[8]*w[2]+m[12],y=m[1]*w[0]+m[5]*w[1]+m[9]*w[2]+m[13],q=m[3]*w[0]+m[7]*w[1]+m[11]*w[2]+m[15];return q<.1?null:[(x/q*.5+.5)*innerWidth,(.5-y/q*.5)*innerHeight,q]};
function pet(a){const n=a.hap<=0;a.hap=2.2;if(n){say(a.k);if(a.love<10)a.love+=1;a.met=1;if(view=='world'&&Math.hypot(a.x-girl.x,a.z-girl.z)<9)girl.go=a}for(let i=0;i<(n?4:1);i++)setTimeout(()=>heart(a),i*140);lab()}
const hit=(x,y)=>{let b=null,q=1e9;for(const a of AN){const p=proj([a.x,a.y+a.r*.8,a.z]);if(!p)continue;const R=Math.max(30,a.r*1.15/p[2]/Math.tan(cam.f/2)*innerHeight/2),d=Math.hypot(p[0]-x,p[1]-y);if(d<R&&p[2]<q){q=p[2];b=a}}return b};
// ------------------------------------------------------------------ input
const keys={},J={id:null,x:0,y:0},D_={id:null};let yaw=0,pit=.15,zoom=1,oy=0,op=0,moved=0;
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=1});addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=0});
cv.addEventListener('pointerdown',e=>{wake();cv.setPointerCapture(e.pointerId);const a=hit(e.clientX,e.clientY);if(a){D_.id=e.pointerId;D_.pet=a;D_.x=e.clientX;D_.y=e.clientY;pet(a);return}if(view=='world'&&e.clientX<innerWidth*.45&&J.id==null&&e.pointerType!='mouse'){J.id=e.pointerId;J.ox=e.clientX;J.oy=e.clientY;J.x=J.y=0;$('#joy').hidden=false;$('#joy').style.transform=`translate(${J.ox-46}px,${J.oy-46}px)`;$('#joy i').style.transform='';return}D_.id=e.pointerId;D_.pet=null;D_.x=e.clientX;D_.y=e.clientY});
cv.addEventListener('pointermove',e=>{if(e.pointerId==J.id){let x=e.clientX-J.ox,y=e.clientY-J.oy,l=Math.hypot(x,y),k=l>44?44/l:1;x*=k;y*=k;J.x=x/44;J.y=y/44;$('#joy i').style.transform=`translate(${x}px,${y}px)`}else if(e.pointerId==D_.id){const dx=e.clientX-D_.x,dy=e.clientY-D_.y;if(D_.pet){moved+=Math.hypot(dx,dy);if(moved>46){moved=0;pet(D_.pet)}}else if(view=='world'){yaw-=dx*.006;pit=cl(pit+dy*.004,.06,.95)}else{oy=cl(oy-dx*.005,-1.3,1.3);op=cl(op+dy*.004,-.10,.6)}D_.x=e.clientX;D_.y=e.clientY}});
const up=e=>{if(e.pointerId==J.id){J.id=null;J.x=J.y=0;$('#joy').hidden=true}if(e.pointerId==D_.id)D_.id=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('wheel',e=>{e.preventDefault();zoom=cl(zoom*(1+e.deltaY*.001),.55,1.7)},{passive:false});
document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('dblclick',e=>e.preventDefault());
// ------------------------------------------------------------------ life
const ok=(x,z,r)=>{if(Math.hypot(x,z)>15.5)return 0;if(dWat(x,z)<.18&&onBr(x,z)<-.5)return 0;for(const s of SOLID)if((x-s[0])**2+(z-s[1])**2<(s[2]+r)**2)return 0;return 1};
const walk=(a,x,z,sp,dt)=>{const l=Math.hypot(x,z);a.v=mx(a.v,Math.min(1,l),1-Math.exp(-dt*9));if(l>.05){const ta=Math.atan2(x,z);let d=((ta-a.a+Math.PI)%TAU+TAU)%TAU-Math.PI;a.a+=d*(1-Math.exp(-dt*10));const nx=a.x+x*sp*dt,nz=a.z+z*sp*dt,r=.16;if(ok(nx,nz,r)||!ok(a.x,a.z,r)){a.x=nx;a.z=nz}else if(ok(nx,a.z,r))a.x=nx;else if(ok(a.x,nz,r))a.z=nz;else a.st=1}a.ph+=dt*a.v*(a.k=='girl'||a.k=='boy'?10.5:12)};
const face=(a,x,z,dt,k=4)=>{const ta=Math.atan2(x-a.x,z-a.z);let d=((ta-a.a+Math.PI)%TAU+TAU)%TAU-Math.PI;a.a+=d*(1-Math.exp(-dt*k))};
function life(dt){time+=dt;const V=view=='menu'?back:view,line=V=='animals',ppl=V=='people';
 for(const a of ACT){a.time=time+a.id*7;const b=(time*.31+a.id*3.7)%1;a.blink=b<.045?Math.sin(b/.045*Math.PI):0;a.hap=Math.max(0,(a.hap||0)-dt)}
 // her
 if(ppl){girl.x=mx(girl.x,girl.cs[0],.2);girl.z=mx(girl.z,girl.cs[1],.2);girl.v*=.8;face(girl,girl.x+.35,girl.z+3,dt);girl.kneel=0;girl.wave=mx(girl.wave||0,time%7<2.4?1:0,.1)}
 else{girl.wave=(girl.wave||0)*.9;let x=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+J.x,y=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)+J.y;if(Math.hypot(x,y)>.1&&V=='world'&&view!='menu'){girl.go=null;const l=Math.max(1,Math.hypot(x,y)),c=Math.cos(yaw),s=Math.sin(yaw);walk(girl,(x*c+y*s)/l,(-x*s+y*c)/l,2.35,dt)}
  else if(girl.go&&V=='world'){const g=girl.go,dx=g.x-girl.x,dz=g.z-girl.z,l=Math.hypot(dx,dz),R=g.r+.36;if(l>R&&(girl.gt=(girl.gt||0)+dt)<4){walk(girl,dx/l,dz/l,2.6,dt);g.hap=Math.max(g.hap,.4)}else{girl.v*=.7;face(girl,g.x,g.z,dt,9);if(g.hap<=0){girl.go=null;girl.gt=0}else if(Math.random()<dt*2)heart(g)}}
  else walk(girl,0,0,0,dt);girl.kneel=mx(girl.kneel||0,girl.go&&girl.v<.2&&girl.go.hap>0?1:0,.12)}
 // him: strolls, waves
 if(ppl){boy.x=mx(boy.x,boy.cs[0],.2);boy.z=mx(boy.z,boy.cs[1],.2);boy.v*=.8;face(boy,boy.x-.25,boy.z+3,dt);boy.wave=mx(boy.wave||0,(time+3.5)%7<2?1:0,.1)}
 else{const d=Math.hypot(girl.x-boy.x,girl.z-boy.z);boy.t=(boy.t||0)-dt;if(d>4.2){boy.tx=girl.x;boy.tz=girl.z;boy.m=1}else if(boy.t<0){boy.t=3+Math.random()*4;boy.m=Math.random()<.5?1:0;const q=Math.random()*TAU;boy.tx=girl.x+Math.sin(q)*2.2;boy.tz=girl.z+Math.cos(q)*2.2}const l=Math.hypot(boy.tx-boy.x,boy.tz-boy.z);if(boy.m&&l>(d>4.2?2:.3)&&!boy.st)walk(boy,(boy.tx-boy.x)/l,(boy.tz-boy.z)/l,d>5?2.3:1.3,dt);else{boy.st=0;boy.m=0;walk(boy,0,0,0,dt);if(d<3.4)face(boy,girl.x,girl.z,dt,2)}{const q=Math.hypot(girl.x-boy.x,girl.z-boy.z)||.01;if(q<.85){const e=(.85-q)*Math.min(1,dt*6),nx=boy.x+(boy.x-girl.x)/q*e,nz=boy.z+(boy.z-girl.z)/q*e;if(ok(nx,nz,.16)){boy.x=nx;boy.z=nz}}}boy.wave=mx(boy.wave||0,!boy.m&&d<3.4&&time%9<1.7?1:0,.1)}
 for(const a of AN){a.sw=a.k=='duck'&&!line&&dWat(a.x,a.z)<-.1;if(line){a.x=mx(a.x,a.cs[0],.16);a.z=mx(a.z,a.cs[1],.16);a.v*=.8;a.act=0;face(a,a.x+(-4.6-a.x)*.35,a.z+3,dt,6);continue}
  if(a.hap>0){a.v*=.8;if(girl.go==a)face(a,girl.x,girl.z,dt,5);continue}if(ppl&&a.k!='duck'){a.v*=.8;face(a,cam.e[0],cam.e[2],dt,3);continue}a.t-=dt;if(a.t<0){a.t=1.5+Math.random()*3.5;a.m=Math.random()<.55;a.act=!a.m&&Math.random()<.6?1:0;const q=Math.random()*TAU,r=a.k=='duck'?1.1:1.9,f=a.k=='dog'?girl:{x:a.hx,z:a.hz};a.tx=f.x+Math.sin(q)*r;a.tz=f.z+Math.cos(q)*r}
  const l=Math.hypot(a.tx-a.x,a.tz-a.z);if(a.k=='duck'){if(a.m&&l>.2&&dWat(a.tx,a.tz)<-.5){a.x+=(a.tx-a.x)/l*.35*dt;a.z+=(a.tz-a.z)/l*.35*dt;face(a,a.tx,a.tz,dt,2)}if(dWat(a.x,a.z)>-.3){a.x=mx(a.x,a.hx,.1);a.z=mx(a.z,a.hz,.1)}a.v=0}
  else if(a.m&&l>.15&&!a.st)walk(a,(a.tx-a.x)/l,(a.tz-a.z)/l,a.v0*(a.k=='dog'&&l>2.5?2.2:1),dt);else{a.st=0;a.m=0;walk(a,0,0,0,dt)}}
 for(const a of ACT)a.y=a.fy??(a.sw?WL:foot(a.x,a.z));
 // camera
 const por=innerWidth<innerHeight*1.05,V2=V;let t,e,f=.74,ex=11,cut=0;if(V2=='world'){const d=(por?5.4:4.5)*zoom,pp=cur==2?pit-.075:pit,c=Math.cos(pp);t=[girl.x+Math.sin(yaw)*-.6,girl.y+(cur==2?1.32:1.12),girl.z-Math.cos(yaw)*.6];e=[t[0]+Math.sin(yaw)*c*d,t[1]+Math.sin(pp)*d,t[2]+Math.cos(yaw)*c*d];f=por?.98:cur==2?.86:.80;ex=13}
 else{const P={people:[[-.93,cur==2?.62:.60,4.0],cur==2?2.95:2.9,.10,.08,2.9],animals:[[-4.62,.16,3.3],4.15,.0,.15,3.6],plants:[[-3.96,.36,7.95],5.2,.10,.20,3.8]}[V2],d=Math.max(P[1],{people:cur==2?1.9:2.2,animals:4.5,plants:5.7}[V2]/(.6406*innerWidth/innerHeight))*zoom,A=P[2]+oy,B=P[3]+op;t=[P[0][0],hgt(P[0][0],P[0][2])+P[0][1],P[0][2]];e=[t[0]+Math.sin(A)*Math.cos(B)*d,t[1]+Math.sin(B)*d,t[2]+Math.cos(A)*Math.cos(B)*d];f=.62;ex=P[4]+3;cut=d-(V2=='people'?1.3:V2=='plants'?1.05:1.2)}
 const g=hgt(e[0],e[2])+.22;if(e[1]<g)e[1]=g;const k=snap?1:1-Math.exp(-dt*(V2=='world'?9:6));snap=0;cam.e=cam.e.map((q,i)=>mx(q,e[i],k));cam.t=cam.t.map((q,i)=>mx(q,t[i],k));cam.f=mx(cam.f,f,k);if(window.__cam){const q=window.__cam;cam.t=q.slice(0,3);cam.e=q.slice(3,6);cam.f=q[6]||.6;cut=0}cam.ext=ex;cam.cut=cut;labs()}
let snap=1,back='world',Q=1,vw0='world';
// ------------------------------------------------------------------ labels, views, menus
const LB=$('#lb');let LS=[];function lab(){const V=view;LS=V=='animals'?AN.map(a=>({t:a.n,h:a.love,p:()=>[a.x,a.y-.03,3.72]})):V=='plants'?ROW.map((k,i)=>({t:PN[k],p:()=>[-6.3+i*.78,hgt(-4,8)+.02,8.44]})):[];LB.replaceChildren(...LS.map(l=>{const e=document.createElement('span');const b=document.createElement('b');b.textContent=l.t;e.append(b);if(l.h!=null){const u=document.createElement('u');u.innerHTML='<i class="h1"></i>'.repeat(Math.ceil(l.h/2))+'<i class="h0"></i>'.repeat(5-Math.ceil(l.h/2));e.append(u)}l.e=e;return e}))}
const labs=()=>{const P=LS.map(l=>proj(l.p())),my=Math.max(...P.map(p=>p?p[1]:0));for(let i=0;i<LS.length;i++){const l=LS[i],p=P[i];if(p&&innerWidth>innerHeight&&Math.abs(oy)<.12)p[1]=my;else if(p&&innerWidth<innerHeight&&LS.length>4&&i%2)p[1]+=LS.length>5?34:50;l.e.style.transform=p?`translate(${p[0]}px,${p[1]}px) translate(-50%,0)`:'translateY(-999px)'}};
function show(v){if(v=='menu'){if(view!='menu')back=view=='menu'?back:view;view='menu';menu()}else{view=back=v;oy=op=0;zoom=1;snap=1;if(v=='people'){for(const a of[girl,boy]){a.x=a.cs[0];a.z=a.cs[1];a.a=0;a.v=0}AN.forEach((a,i)=>{const q=[[.35,4.45],[-3.6,3.0],[-2.12,4.3],[-3.2,1.2],[6.5,1.9]][i];a.x=q[0];a.z=q[1];a.a=.1;a.m=0;a.v=0})}if(v=='animals')for(const a of AN){a.x=a.cs[0];a.z=a.cs[1];a.a=0;a.v=0}if(v=='world'&&vw0!='world'){girl.x=.45;girl.z=6.3;girl.a=Math.PI;boy.x=-1.1;boy.z=3.6;for(const a of AN){a.x=a.hx;a.z=a.hz}}vw0=v}$('#mn').hidden=view!='menu';document.body.dataset.v=view;$$('#vw button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==view));lab()}
const DE=[['arch','Flower arch'],['bench','Garden bench'],['lantern','Lantern'],['pot','Flower pot'],['birdhouse','Birdhouse'],['fence','Fence'],['bush','Bush'],['cherry','Blossom tree'],['tree','Apple tree'],['rock','Rock']],SD=[['strawberry',12],['tulip',8],['sunflower',5],['lavender',9],['wheat',20],['cabbage',6],['radish',11],['basket',1]],LI={bird:'Likes seeds and your shoulder',bunny:'Likes cabbage and quiet',dog:'Follows you everywhere',sheep:'Likes to be brushed',duck:'Likes rain'};let tab='decor';
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
function menu(){if(!PK[cur])return;$$('#mt button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t==tab));const L=[],im=k=>{const i=el('img');i.src=thumb(k);i.alt='';return i};
 if(tab=='decor')for(const[k,n]of DE){const b=el('button','it');b.append(im(k),el('b','',n));b.onclick=()=>drop(k);L.push(b)}
 else if(tab=='friends')for(const a of AN){const d=el('div','fr'),q=el('div');const h=el('u');h.innerHTML='<i class="h1"></i>'.repeat(Math.ceil(a.love/2))+'<i class="h0"></i>'.repeat(5-Math.ceil(a.love/2));q.append(el('b','',a.n),h,el('span','',LI[a.k]));d.append(im(a.k),q);L.push(d)}
 else for(const[k,n]of SD){const d=el('div','it');d.append(im(k),el('b','',PN[k]||'Basket'),el('em','',n));L.push(d)}
 $('#ml').className=tab=='friends'?'fl':'';$('#ml').replaceChildren(...L);$('#mh').textContent={decor:'Tap something to place it in front of you',friends:'They remember who pets them',bag:'Seeds and harvest'}[tab]}
const pops=[];function drop(k){wake();const s=Math.sin(girl.a),c=Math.cos(girl.a),big=k=='tree'||k=='cherry'?2.4:1.35;back='world';show('world');const x=girl.x+s*big,z=girl.z+c*big,p=[x,hgt(x,z),z,.01,k=='tree'||k=='cherry'?0:girl.a+Math.PI,0,0,0];place[k].push(p);pops.push({p,k,t:0});tone(520,900,.16,.10,'triangle')}
$$('#st button').forEach(b=>b.onclick=()=>{wake();go(+b.dataset.i)});$$('#vw button').forEach(b=>b.onclick=()=>{wake();show(b.dataset.v)});$$('#mt button').forEach(b=>b.onclick=()=>{tab=b.dataset.t;menu();$('#ml').scrollTop=0});$('#mx').onclick=()=>show(back);
// ------------------------------------------------------------------ run
let last=0,slow=0,cnt=0;function loop(t){if(!window.__stop)requestAnimationFrame(loop);const raw=(t-last)/1000,dt=Math.min(.05,raw||0);last=t;if(cur<0||gl.isContextLost())return;step(dt);if(raw<.2){slow=slow*.95+raw*.05;if(++cnt>90&&slow>.027&&Q>.62&&!window.__q){Q=Math.max(.6,Q-.12);if(Q<.75){cam.lite=1;cam.sk=0}cnt=0}}}
function step(dt){for(let i=pops.length;i--;){const q=pops[i];q.t+=dt;const u=Math.min(1,q.t/.45);q.p[3]=u<1?Math.max(.01,1-Math.pow(1-u,3)*Math.cos(u*9)):1;setI(PK[cur][q.k],place[q.k],1);if(u>=1)pops.splice(i,1)}life(dt);frame(dt)}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();setTimeout(()=>location.reload(),400)});
window.__farm={tris:()=>{let n=0,o={};for(const k of STA()){const m=PK[cur][k];o[k]=m.t/3*m.n|0;n+=o[k]}for(const a of ACT)n+=PK[cur][a.k].t/3;return[n|0,GRASS[cur].t/3*GRASS[cur].n,LAND.t/3,Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,8).join(' ')]},go,show,step,girl,boy,AN,cam,pet,get cur(){return cur},set tab(t){tab=t;menu()},snap(){snap=1},set yaw(v){yaw=v},set pit(v){pit=v},drop};
const h0=location.hash=='#clay'?1:2;show('world');go(h0);requestAnimationFrame(loop);
}

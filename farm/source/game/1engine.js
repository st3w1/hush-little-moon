{'use strict';
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)],cv=$('#c'),gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mx=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),TAU=Math.PI*2,rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(77);
const L={sun:[.62,.56,.42],sunC:[1.09,1.04,.93],sky:[[.42,.62,.82],[.86,.91,.90]],fog:[.80,.87,.89],iris:[.33,.235,.215]};
// ------------------------------------------------------------------ shaders

const COM=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DShadow;
uniform mat4 uVP,uSM;uniform vec3 uCam,uSun,uSunC,uFog,uIris;uniform float uT;uniform vec2 uRes;uniform float uS,uGu;
// a gust: fronts that roll over the land with the wind, in patches
const vec2 WD=vec2(.912,.410);
float gust(vec2 p){float a=dot(p,WD),b=dot(p,vec2(-WD.y,WD.x)),s=a*.30-uT*1.75+1.5*sin(b*.17+uT*.13)+.9*sin(b*.061+2.)+.5*sin(a*.11),g=pow(max(0.,sin(s)),4.);return g*smoothstep(-.45,.55,sin(b*.23-uT*.21+1.3*sin(a*.05)))*uGu;}
`;
const VS=COM+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aC;layout(location=3)in vec2 aW;layout(location=4)in uint aM;layout(location=5)in uint aB;layout(location=6)in vec4 iP;layout(location=7)in vec4 iR;uniform float uW;
uniform vec3 uLo;uniform float uShell,uLen;uniform mat4 uB[12];uniform vec4 uPu[8];
out vec3 vW,vN,vC,vB,vBn,vR;out float vA,vFd,vG;flat out uint vM;
void main(){vec3 p=uLo+aP*uS;vB=p;vBn=aN;mat4 m=uB[aB&15u]*aW.x+uB[aB>>4u]*(1.-aW.x);p=(m*vec4(p,1.)).xyz;vec3 n=mat3(m)*aN;
float c=cos(iR.x),s=sin(iR.x);p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);n=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);p*=iP.w;
if(iR.z<-5.)p.y+=p.x*iR.y+p.z*(iR.z+10.);
vG=iR.z>0.?gust(iP.xz):0.;float w=sin(uT*1.15+iR.y+p.x*.8)*.6+sin(uT*1.9+iR.y*1.7+p.z)*.3;p.xz+=vec2(1.,.45)*(w*(.24+.42*uW)+uW*.40)*max(iR.z,0.)*p.y*p.y;
if(vG>.002){if(aM==21u){float tl=aC.g>.5?1.:0.;p.xz+=WD*vG*p.y*mix(.68,.88,tl);p.y*=1.-vG*mix(.22,.38,tl);}else p.xz+=WD*vG*min(iR.z*2.6,.5)*p.y*p.y;}
if(aM==4u&&iR.z>0.)p+=n*sin(uT*3.1+aP.x*40.+aP.y*31.)*.012*step(.5,iP.w)*uS*.3;
if(iR.z>.045)for(int i=0;i<8;i++){vec2 d=iP.xz-uPu[i].xz;float l=length(d),R=uPu[i].w;if(l<R&&abs(iP.y-uPu[i].y)<.35){float k=1.-l/R;k*=k*(3.-2.*k);p.xz+=d/(l+.03)*k*p.y*.95;p.y*=1.-.62*k;}}
vW=p+iP.xyz;vN=n;vFd=iR.w>19.?iR.w-20.:0.;vC=aC*(1.+(iR.w>19.?0.:iR.w)*.16);vA=aW.y;vM=aM;vR=iP.xyz;gl_Position=uVP*vec4(vW,1.);}`;
const FS=COM+`#define S 2
uniform sampler2DShadow uShT;uniform sampler2D uNo,uMap;uniform vec3 uAmb;uniform float uNi;uniform vec4 uPL[8];uniform float uOv,uWe,uFl,uMi,uRa,uWt;uniform float uCut,uShell,uId,uBlink,uHappy,uLOD;uniform int uNM;uniform vec4 uMC[8];uniform vec2 uMS[8];
in vec3 vW,vN,vC,vB,vBn,vR;in float vA,vFd,vG;flat in uint vM;out vec4 o;
float no(vec2 p){return texture(uNo,p/64.).r;}
float no3(vec3 p){float i=floor(p.z),f=fract(p.z);f=f*f*(3.-2.*f);vec2 a=texture(uNo,(p.xy+i*vec2(37.,17.))/64.).rg,b=texture(uNo,(p.xy+(i+1.)*vec2(37.,17.))/64.).rg;return mix(a.x,b.x,f);}
float fb(vec2 p){return no(p)*.5+no(p*2.03+7.)*.28+no(p*4.1+3.)*.15+no(p*8.3)*.07;}
float shad(vec3 w,vec3 n){vec4 q=uSM*vec4(w+n*.035,1.);vec3 u=q.xyz*.5+.5;if(u.x<.01||u.y<.01||u.x>.99||u.y>.99||u.z>1.)return 1.;float s=0.;
float r=.7;
for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)s+=texture(uShT,vec3(u.xy+vec2(i,j)*r/2048.,u.z-.0009));return mix(1.,s/9.,smoothstep(.5,.42,max(abs(u.x-.5),abs(u.y-.5))));}
float dash(float d,float t,float w,float l){return smoothstep(w,w*.55,abs(d))*smoothstep(.0,.08,abs(fract(t/l)-.5)-.17);}
// rings that drops leave on water
float rings(vec2 p){float o=0.;for(int i=0;i<2;i++){vec2 q=p*(2.3+1.4*float(i))+float(i)*5.7,c=floor(q);float h=no(c*3.7+float(i)*9.),t=fract(uT*(.85+.3*h)+h*7.),d=length(fract(q)-.5-(vec2(no(c*2.1+3.),no(c*4.3+8.))-.5)*.5);o+=smoothstep(.055,.015,abs(d-t*.42))*(1.-t);}return o;}
vec3 ground(vec2 p,out float ed){vec4 m=texture(uMap,p/128.+.5);float dp=(m.r-.5)*4.,dw=(m.g-.5)*4.,fl=m.b;ed=0.;float n=fb(p*1.3),n2=fb(p*.32+9.);vec3 g,q,b;
float n3=fb(p*vec2(5.5,2.1)+n2*4.);g=mix(vec3(.50,.61,.37),vec3(.70,.74,.46),smoothstep(.30,.70,n2));g=mix(g,vec3(.44,.57,.41),smoothstep(.50,.72,n)*.55);g=mix(g,mix(vec3(.66,.65,.42),vec3(.77,.74,.50),n3),fl*.80);g*=.90+.20*n3;q=mix(vec3(.80,.73,.60),vec3(.72,.65,.53),smoothstep(.4,.65,n3));b=vec3(.68,.65,.52);dp+=(fb(p*3.4)-.5)*.42+(no(p*9.)-.5)*.10;
float k=smoothstep(S==2?.16:.05,S==2?-.14:-.05,dp),s=smoothstep(.45,.18,dw+.12*n);
g=mix(g,b,s);g=mix(g,q,k);ed=k;return g;}
void face(inout vec3 c,vec3 b,vec3 n,inout float gx){if(n.z<.04)return;for(int i=0;i<uNM;i++){vec4 m=uMC[i];vec2 q=(b.xy-m.xy)/uMS[i];if(abs(q.x)>1.9||abs(q.y)>1.9||abs(b.z-m.z)>.10)continue;int k=int(m.w);float sg=sign(m.x);
vec3 ink=S==2?vec3(.16,.13,.22):S==3?vec3(.24,.17,.26):S==1?vec3(.16,.08,.14):vec3(.27,.20,.22);
if(k==1){if(uHappy>.5){if(S==2&&uNM>6)q*=1.1;float d=abs(length(q*vec2(.95,1.)+vec2(0.,.62))-.98);if(S==2&&uNM>6)d*=1.7;c=mix(c,ink,smoothstep(.27,.15,d)*smoothstep(-.42,-.25,q.y));continue;}
float bl=1.-uBlink*.93;vec2 e=vec2(q.x,q.y/bl);
float hu=float(uNM>6),a2=length(vec2(e.x,e.y));if(hu<.5){vec3 ir=mix(ink*1.5,ink*.8,smoothstep(-.6,.4,e.y));c=mix(c,ir,smoothstep(1.03,.90,a2));c=mix(c,vec3(1.),(smoothstep(.36,.26,length(e-vec2(-.26,.40)))+smoothstep(.17,.10,length(e-vec2(.30,-.42)))*.6)*bl);}
else{float ox=e.x*sg,lid=(.86-.50*ox*ox+.04*ox)*bl-(1.-bl)*.35,low=-.96+.42*ox*ox;float in_=smoothstep(.05,-.05,q.y-lid)*smoothstep(-.06,.05,q.y-low*bl)*smoothstep(1.04,.96,abs(ox));
c=mix(c,vec3(.975,.97,.965),in_);vec2 ic=vec2((ox+.05)*1.27,(q.y+.04)*1.03);float ia=length(ic);vec3 ir=mix(uIris*1.55+.10,uIris*.62,smoothstep(-.62,.42,q.y));ir=mix(ir,uIris*.42,smoothstep(.80,.96,ia));ir=mix(ir,uIris*.24,smoothstep(.46,.34,length(vec2(ic.x,ic.y*.86))));ir+=vec3(.20,.18,.14)*smoothstep(.40,.0,length(ic-vec2(.0,-.52)));ir*=mix(1.,.72,smoothstep(.10,.62,q.y));
c=mix(c,ir,in_*smoothstep(1.,.93,ia));c=mix(c,vec3(1.),in_*(smoothstep(.29,.22,length(vec2(e.x+.26,(q.y-.34)*.9)))+smoothstep(.16,.10,length(vec2(e.x-.28,q.y+.42)))*.75));
c=mix(c,c*vec3(.80,.78,.86),in_*smoothstep(.34,.0,lid-q.y)*.55);
vec3 la=vec3(.27,.20,.21);float th=.075+.060*smoothstep(-.6,.9,ox);c=mix(c,la,smoothstep(th+.05,th-.03,abs(q.y-lid-th*.4))*smoothstep(1.24,1.04,ox)*smoothstep(-1.10,-.90,ox));
c=mix(c,la,smoothstep(.10,.03,abs(q.y-(lid-.30*(ox-.72)-.03)))*smoothstep(.72,.86,ox)*smoothstep(1.22,1.05,ox));
c=mix(c,la,smoothstep(.075,.02,abs(q.y-low*bl))*smoothstep(-.1,.7,ox)*smoothstep(1.0,.86,ox)*.65);
c=mix(c,c*vec3(.80,.66,.64),smoothstep(.05,.015,abs(q.y-lid-.27))*smoothstep(.9,.5,abs(ox))*.55*bl);}
}else if(k==2){vec3 pk=S==2?vec3(1.,.52,.55):S==1?vec3(1.,.52,.62):vec3(.90,.50,.52);float r=length(q);
c=mix(c,vec3(.95,.60,.58),smoothstep(1.25,.1,r)*(uNM>6?.50:.45));
}else if(k==3){float y=q.y+.55-q.x*q.x*(S==2?1.0:.75);float w=S==1?.30:S==2?.24:.22;if(uHappy>.5&&uMS[i].x>.022){float a=step(q.y,.35)*smoothstep(1.,.86,length(vec2(q.x*1.05,(q.y-.35)*.62)));c=mix(c,mix(vec3(.62,.20,.26),vec3(.95,.50,.54),smoothstep(-.35,-.65,q.y)),a);}else c=mix(c,S==1?vec3(.55,.22,.28):ink,smoothstep(w,w*.4,abs(y))*smoothstep(1.02,.86,abs(q.x))*(S==2?.72:.92));}
else if(k==4){float y=q.y-(.35-q.x*q.x*.6)-.0;c=mix(c,mix(ink,uIris*.0+vec3(.40,.26,.24),.6),smoothstep(.40,.16,abs(y))*smoothstep(1.,.6,abs(q.x))*(S==0?.55:S==1?.0:.55));}}}
void main(){if(vFd>0.){vec2 fq=mod(gl_FragCoord.xy,4.);if(fract(dot(floor(fq),vec2(.7548,.5698)))<vFd*1.02)discard;}int M=int(vM);vec3 c=vC,n=normalize(vN),V=normalize(uCam-vW);float dst=length(uCam-vW),gs=0.,em=0.,ao=vA,sp=0.;
if(M!=20&&M!=22&&dst<uCut)discard;if(M==4&&dst<2.1&&uId>.3&&uId<.99&&vW.y>vR.y+1.2){vec2 fp=mod(gl_FragCoord.xy,4.);float di=fract(dot(floor(fp),vec2(.7548,.5698)));if(dst<.8+1.3*di)discard;}if(M!=4&&M!=21&&dot(n,V)<-.25)n=-n;
float ed=0.;
if(M==20){c=ground(vW.xz,ed);c*=mix(1.,.80,1.-vA);
if(uWe>.01){c*=mix(vec3(1.),mix(vec3(.84,.88,.90),vec3(.70,.70,.74),ed),uWe);float pn=fb(vW.xz*.62+4.)+.10*(no(vW.xz*3.)-.5)+ed*.045-.022*(1.-ed),pu=smoothstep(.605-.03*uWe,.635-.03*uWe,pn)*smoothstep(.965,.992,n.y)*smoothstep(.12,.7,uWe);if(pu>.01){vec3 sk=mix(vec3(.62,.72,.80),vec3(.80,.87,.90),smoothstep(.25,.0,V.y)*.8+.35*no(vW.xz*1.4+uT*.10));sk=mix(sk,vec3(.93,.96,.97),rings(vW.xz)*uRa*.9);c=mix(c,sk,pu*.82);em=-.0;ed=2.;}}}
else if(M==21){float e2;vec3 g=ground(vR.xz,e2);float h=vC.r;
c=mix(g*.84,g*1.08+vec3(.075,.070,.02),h*h);if(vC.g>.5)c=mix(mix(vec3(.47,.51,.31),vec3(.70,.69,.42),h),vec3(.90,.85,.62),smoothstep(.62,1.,h)*.8);
n=normalize(mix(vec3(0.,1.,0.),n,S==1||S==3?.45:.12));ao=mix(.86,1.,h);}
else if(M==22){vec4 wm=texture(uMap,vW.xz/128.+.5);float dw=(wm.g-.5)*4.,ed3=(wm.a-.5)/1.2;vec2 p=vW.xz;float r1=fb(p*1.6+uT*.12),r2=fb(p*1.6-uT*.10+30.);
vec3 vv=normalize(uCam-vW);float fr=pow(1.-max(vv.y,0.),3.);c=mix(vec3(.30,.47,.49),vec3(.50,.64,.60),smoothstep(-1.3,.1,dw));c=mix(c,vec3(.78,.87,.90),fr*.75);float w=smoothstep(.55,.62,r1*.5+r2*.5+.04*sin(p.x*2.+uT));c=mix(c,vec3(.86,.92,.92),w*.30);c=mix(c,vec3(.95,.96,.93),smoothstep(.030,.010,abs(ed3+.030+.018*sin(uT*1.1+p.x*2.+p.y*3.)))*.6);em=smoothstep(.71,.76,no(p*9.+uT*.5)*no(p*7.-uT*.4)+.18)*.45*(1.-uOv*.8);if(uRa>.02)c=mix(c,vec3(.90,.95,.96),rings(p)*uRa*.75);
}
if(M==7)face(c,vB,normalize(vBn),gs);if(uShell>0.&&gs>.05)discard;
float s=shad(vW,n);if(M==7)s=mix(s,1.,.65);if(M==7)ao=mix(ao,1.,.35);float nl=dot(n,uSun),nv=max(dot(n,V),0.);vec3 r;
bool fol=M==4||M==21||M==20;
if(M==12){vec3 an=abs(normalize(vBn));vec2 u=an.x>an.z?vB.zy:vB.xy;if(uS<5.5&&uS>4.2)u=vec2(atan(vB.x,vB.z)*1.0,vB.y);u=u*vec2(1.,1.);u+=.05*(vec2(no(u*3.),no(u*3.+9.))-.5);float row=floor(u.y/.155),fx=u.x/.30+row*.47+.3*fract(row*.37),ce=floor(fx);vec2 f=vec2(fract(fx),fract(u.y/.155));float rn=no(vec2(ce*7.3,row*11.1)),ed2=min(min(f.x,1.-f.x)*2.,min(f.y,1.-f.y));c*=.80+.36*rn;c=mix(c*vec3(.58,.56,.56),c,smoothstep(.03,.13,ed2+.05*no(u*22.)));c=mix(c,vec3(.56,.63,.42),smoothstep(.56,.72,fb(u*2.6))*.45);}
if(!fol&&M!=7&&M!=1&&M!=22)c*=.93+.15*fb(vB.xy*7.+vB.z*5.);
if((M==20||M==21)&&ed<1.5){float gu=M==21?vG*vC.r:gust(vW.xz),tl=M==21?step(.5,vC.g):texture(uMap,vW.xz/128.+.5).b;c+=mix(vec3(.075,.075,.045),vec3(.17,.16,.10),tl)*gu;}
float sh=mix(1.,s,.97);float L=fol?smoothstep(-.12,.62,nl)*mix(.0,1.,smoothstep(.15,.85,sh)):smoothstep(.0,.15,nl)*smoothstep(.30,.70,sh);if(uNM>0&&M!=2)L=M==7&&uNM>6?1.-.55*smoothstep(.10,-.75,n.y+.25*nl):smoothstep(-.30,.42,nl)*mix(.25,1.,smoothstep(.2,.8,sh));if(uNM>0&&M==2)L=smoothstep(-.22,.38,nl)*mix(.35,1.,smoothstep(.2,.8,sh));if(M==20||M==21)L=smoothstep(.1,.9,sh)*(.80+.20*smoothstep(.55,.75,nl));
if(M==20||M==21||M==4){float cs=smoothstep(.47,.64,fb(vW.xz*.055+uT*.010));L*=1.-.55*cs;}
L=mix(L,.36+.24*max(n.y,0.),uOv*.74);
vec3 sc=M==1||M==7?(uNM>6?vec3(.90,.75,.77):vec3(.72,.73,.84)):fol?vec3(.58,.69,.76):M==2?vec3(.66,.63,.75):vec3(.67,.69,.83);
r=c*mix(sc,uSunC,L);if(uNM>0)r*=mix(1.,.90,smoothstep(.55,.95,dot(c,vec3(.3,.6,.1))));if(uNM>0)r+=c*vec3(.13,.045,.035)*smoothstep(.0,.4,L)*smoothstep(1.,.45,L)+c*vec3(.95,.97,1.)*pow(1.-nv,2.6)*.20;r*=mix(vec3(.74,.75,.84),vec3(1.),smoothstep(.15,.85,ao));
if(M==2){float hs=no(vec2(vB.x*150.+vB.z*110.,vB.y*7.));r*=.95+.09*smoothstep(.25,.75,hs);float b=abs(dot(n,normalize(vec3(0.,1.,0.)+V*.55))-.86+.010*sin(vB.x*52.));r+=c*vec3(1.,.96,.9)*smoothstep(.09,.02,b)*.26*mix(.3,1.,L);}
if(M<20&&M!=4)r+=c*uSunC*smoothstep(.60,.90,1.-nv)*max(dot(n,uSun)*.6+.4,0.)*.30*smoothstep(.3,.7,s);
if(M==4)r+=c*vec3(.55,.52,.18)*pow(max(dot(-V,uSun),0.),2.)*.45*L;
if(M==21)r+=c*vec3(.45,.42,.12)*pow(max(dot(-V,uSun),0.),2.)*.4*vC.r*L;r+=em;
if(vB.y>-9.&&M==11&&vW.y>5.5)r=mix(r,vec3(1.,.99,.98),.55);if(M==9)r+=c*vec3(.22,.20,.12);
if(uWt>.01&&M<20){float hr=(M==1||M==7)?.18:1.;r*=mix(vec3(1.),vec3(.66,.68,.76),uWt*hr);r+=vec3(.70,.82,.92)*(pow(1.-nv,2.2)*.30+smoothstep(.90,.985,dot(n,normalize(V+vec3(0.,1.3,0.))))*.24)*uWt;vec2 dq=vec2(atan(vB.x,vB.z)*7.,vB.y*15.+uT*(.5+.6*no(vec2(floor(atan(vB.x,vB.z)*7.),3.))));r+=vec3(.75,.85,.92)*smoothstep(.17,.06,length((fract(dq)-.5)*vec2(1.,.62)))*step(.74,no(floor(dq)*1.7))*uWt*.55;}
r*=uAmb;r+=c*vec3(.62,.68,.92)*uFl*(.35+.65*max(n.y,0.));if(uNi>.01){vec3 wl=vec3(0.);for(int i=0;i<8;i++){if(uPL[i].w<=0.)continue;vec3 q=uPL[i].xyz-vW;float d2=dot(q,q);wl+=vec3(1.,.87,.62)*uPL[i].w*exp(-d2*.42)*(.45+.55*max(dot(n,normalize(q)),0.));}r+=c*wl*uNi*1.25;if(M==9)r=mix(r,vec3(1.,.90,.66)*1.05,uNi*(uId>.99?0.:.92));if(M==22)r+=vec3(.10,.13,.18)*uNi*smoothstep(.62,.80,no(vW.xz*2.4+uT*.25));}
float f=1.-exp(-max(dst-9.+uMi*6.,0.)*.0165*(1.+uRa*.9+uMi*3.6*smoothstep(7.,-1.,vW.y-uCam.y)));vec3 fc=uFog;if(S==2)fc=mix(uFog,vec3(.99,.94,.84)*uAmb,pow(max(dot(-V,normalize(vec3(uSun.x,.15,uSun.z))),0.),3.)*.6*(1.-uOv));r=mix(r,fc,clamp(f,0.,S==2?.80:.86));o=vec4(r,uId);}`;
const SHV=VS,SHF=COM+`flat in uint vM;in vec3 vW;out vec4 o;void main(){o=vec4(1.);}`;
const QV=`#version 300 es
out vec2 v;void main(){v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,1.,1.);}`;
const SKF=COM+`#define S 2
in vec2 v;out vec4 o;uniform mat4 uIV;uniform vec3 uK0,uK1,uAmb,uMoon;uniform float uNi,uRa;uniform vec3 uSd;uniform sampler2D uNo,uCl,uMt;uniform float uOv,uSt,uFl,uRb,uMi;uniform vec4 uBo;uniform vec3 uSs;
float no(vec2 p){return texture(uNo,p/64.).r;}float fb(vec2 p){float a=0.,w=.5;for(int i=0;i<5;i++){a+=no(p)*w;p=p*2.03+7.3;w*=.5;}return a;}
// the ranges on the horizon: their shape is worked out once, the light on them is worked out here
vec4 range(float az,float y){return textureLod(uMt,vec2(az/6.28318+.5,y/.40),0.);}
void main(){vec4 a=uIV*vec4(v*2.-1.,1.,1.);vec3 d=normalize(a.xyz/a.w-uCam);float h=clamp(d.y,0.,1.);vec3 c=mix(uK1,uK0,pow(smoothstep(-.02,.62,h),.75));float az=atan(d.x,-d.z);
c+=vec3(.10,.08,.04)*pow(max(dot(d,uSd),0.),5.);
vec2 cu=vec2(az/6.28318+.5+uT*.00016,h/.62);vec4 ct=h<.615?textureLod(uCl,cu,0.):vec4(0.);float lit=ct.r+.05*(no(vec2(az*60.,h*150.))-.5),cov=ct.g*.98;vec3 cc=mix(vec3(.66,.75,.87),vec3(.83,.89,.95),smoothstep(.22,.42,lit));cc=mix(cc,vec3(.985,.985,.975),smoothstep(.47,.60,lit));cc=mix(cc,vec3(1.05,1.02,.96),smoothstep(.66,.78,lit));cc=mix(cc,c,ct.b);cc*=mix(vec3(1.),mix(vec3(.80,.84,.90),vec3(.50,.54,.64),uSt),uOv);c=mix(c,cc,cov);
// a lid of cloud: folds lit from above, with the blue showing through until it closes
if(uOv>.01){vec2 p=d.xz/(h+.16);p=vec2(p.x*.8+p.y*.3,p.y*1.15-p.x*.2)*1.25+uT*vec2(.011,.005);float w1=fb(p*.8+3.),q1=fb(p*1.15+w1*1.6),q2=fb(p*1.15+w1*1.6+vec2(.16,-.22)),re=smoothstep(-.10,.13,q1-q2)+.10*(no(vec2(az*60.,h*170.))-.5);
vec3 lo=mix(vec3(.56,.63,.72),vec3(.27,.30,.40),uSt),hi=mix(vec3(.84,.88,.90),vec3(.55,.58,.67),uSt),oc=mix(lo,hi,smoothstep(.25,.40,re)*.55+smoothstep(.62,.74,re)*.45);oc=mix(oc,hi*vec3(1.02,1.02,1.),smoothstep(.28,.0,h)*.55);float cv=smoothstep(.70-uOv*.62,.80-uOv*.60,q1+.10*q2);c=mix(c,oc,cv*smoothstep(.02,.35,uOv)*.98);cov=max(cov,cv*uOv);
c=mix(c,mix(lo,hi,.55),smoothstep(.30,.02,h)*smoothstep(.42,.70,no(vec2(az*9.+h*3.,uT*.03)))*uRa*.55);}
vec2 wq=d.xz/(h+.22);float wi=fb(vec2(wq.x*.9+wq.y*.5+uT*.003,(wq.y*.9-wq.x*.5)*3.2));c=mix(c,vec3(.97,.97,.95),smoothstep(.50,.74,wi)*smoothstep(.30,.55,h)*.38*(1.-cov));
if(uRb>.01){float an=acos(clamp(dot(d,-uSd),-1.,1.)),k=(an-.690)/.052;vec3 rb=clamp(vec3(smoothstep(.35,.95,k)+.45*smoothstep(.28,.0,k),1.-abs(k-.52)*2.3,smoothstep(.62,.12,k)),0.,1.);float bw=smoothstep(-.05,.18,k)*smoothstep(1.08,.85,k),k2=(an-.885)/.085,b2=smoothstep(0.,.3,k2)*smoothstep(1.,.7,k2);c+=(rb*vec3(.80,.72,.80)*bw*.34+vec3(.10,.09,.12)*b2*.5+vec3(.05)*smoothstep(.70,.55,an))*uRb*smoothstep(-.02,.10,d.y);}
if(uBo.z>.01){float bx=mod(az-uBo.x+3.14159,6.28318)-3.14159,q=h*30.+uBo.y*17.;float jx=(no(vec2(q*.35,uBo.y))-.5)*.16+(no(vec2(q*1.1,uBo.y+3.))-.5)*.060+(no(vec2(q*3.1,uBo.y+7.))-.5)*.022,dx=abs(bx-jx*smoothstep(.62,.30,h)-.02),fk=abs(bx-jx-(.34-h)*.42*sign(uBo.y-.5)-.012*no(vec2(q*2.7,2.))),top=smoothstep(.66,.55,h);float glw=exp(-dx*55.)*.55+smoothstep(.0050,.0018,dx)*1.3+smoothstep(.0032,.0008,fk)*step(h,.34)*step(.17,h)*.9;c+=vec3(.86,.88,1.)*glw*uBo.z*top;}
c+=vec3(.42,.45,.62)*uFl*(.35+.65*cov);
vec4 mt=range(az,d.y);if(d.y<.40&&mt.a>.03){float in_=smoothstep(.05,.13,mt.a),hf=clamp((mt.a-.18)/.82,0.,1.);vec3 mn=vec3(mt.r*2.-1.,0.,mt.g*2.-1.);mn.y=sqrt(max(1.-mn.x*mn.x-mn.z*mn.z,.02));vec2 bq=vec2(az*46.,d.y*120.);float br=fb(bq)+.5*(no(bq*vec2(2.,1.3)+9.)-.5),li=dot(mn,normalize(vec3(uSd.x,max(uSd.y,.22),uSd.z)))+.34*(br-.5),l1=smoothstep(.10,.20,li),l2=smoothstep(.42,.54,li);
vec3 fo=mix(mix(vec3(.33,.45,.47),vec3(.47,.60,.50),l1),vec3(.62,.70,.52),l2),ro=mix(mix(vec3(.36,.44,.60),vec3(.53,.59,.70),l1),vec3(.71,.72,.75),l2),sn=mix(mix(vec3(.55,.66,.86),vec3(.76,.85,.95),l1),vec3(.97,.97,.955),l2);float sl=hf+.26*(mn.y-.66)+.13*(br-.5);vec3 mc=mix(fo,ro,smoothstep(.20,.30,sl+.10*(1.-mn.y)));mc=mix(mc,sn,smoothstep(.43,.50,sl));
mc=mix(mc,mix(vec3(.68,.80,.91),uFog,.25),.10+.42*mt.b);float mist=smoothstep(.13,.015,d.y)*.72+.35*smoothstep(.50,.72,fb(vec2(az*5.+uT*.004,d.y*26.)))*smoothstep(.22,.06,d.y);mc=mix(mc,mix(uFog/max(uAmb,.2),vec3(.95,.97,.97),.35),clamp(mist+uMi*.5,0.,.93));mc=mix(mc,mix(vec3(.66,.73,.80),vec3(.36,.40,.50),uSt),uOv*(.32+.40*mt.b+.55*smoothstep(.12,.30,d.y)));mc+=vec3(.25,.28,.42)*uFl;c=mix(c,mc,in_);cov=max(cov,in_);}
c=mix(c,vec3(dot(c,vec3(.33)))*vec3(.90,.95,1.02),uRa*.35);c*=mix(uAmb,vec3(1.),.10*(1.-uNi));if(uNi>.01){vec2 sg=vec2(az*34.,h*52.);vec2 sc_=floor(sg);float sr=no(sc_*1.7+.5),st_=step(.74,sr);vec2 sf=fract(sg)-.5-(vec2(no(sc_*2.3+3.5),no(sc_*3.1+9.5))-.5)*.6;c+=vec3(.95,.97,1.)*st_*smoothstep(.13,.0,length(sf))*(.6+.4*sin(uT*1.5+sr*90.))*uNi*smoothstep(.10,.32,h)*(1.-uOv)*(1.-cov)*step(dot(d,uMoon),.9975);if(uNi>.5&&uSs.z>0.){vec2 sp=vec2(az,h)-uSs.xy,sv=normalize(vec2(.86*sign(sin(uSs.x*9.)),-.42));float al=dot(sp,sv),ac=abs(dot(sp,vec2(-sv.y,sv.x))),hd=uSs.z*.62,tl=hd-al;c+=vec3(.95,.97,1.)*smoothstep(.0032,.0006,ac)*step(0.,tl)*exp(-tl*13.)*step(0.,al)*sin(3.14159*uSs.z)*(1.-uOv)*(1.-cov);}}
{float op=(1.-cov)*max(1.-uOv*1.35,0.),sd=dot(d,uSd),day=1.-uNi;// the sun: a clear disc in a wide soft glow
c+=vec3(1.,.93,.76)*(pow(max(sd,0.),14.)*.10+pow(max(sd,0.),420.)*.30)*day*(1.-uOv*.9)*(1.-.45*cov);c=mix(c,vec3(1.10,1.06,.94),smoothstep(.99900,.99918,sd)*day*op);
// the moon, with its seas and a soft ring of light
float md=dot(d,uMoon);vec3 mr=normalize(cross(vec3(0.,1.,0.),uMoon)),mu=cross(uMoon,mr);vec2 mp=vec2(dot(d,mr),dot(d,mu))/.060;float ml=length(mp),ms=smoothstep(.42,.62,no(mp*2.6+11.)*.65+no(mp*5.7+4.)*.35);c+=vec3(.42,.52,.72)*(pow(max(md,0.),60.)*.16+pow(max(md,0.),500.)*.30)*uNi*(1.-uOv*.75);
c=mix(c,mix(vec3(.99,.98,.92),vec3(.80,.83,.88),ms*.75)*(1.-.12*smoothstep(.6,1.,ml)),smoothstep(1.,.95,ml)*step(0.,md)*smoothstep(.15,.7,uNi)*op);}
c=mix(uFog,c,smoothstep(-.02,.03+uMi*.10,d.y));o=vec4(c,0.);}`;
const POF=COM+`#define S 2
in vec2 v;out vec4 o;uniform sampler2D uCo,uDe,uNo;uniform vec2 uNF;uniform float uFoc,uDof;
float ld(vec2 u){float z=texture(uDe,u).r*2.-1.;return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-z*(uNF.y-uNF.x));}
float no(vec2 p){return texture(uNo,p/64.).r;}
void main(){vec2 px=1./uRes,u=v;vec3 c;float d=ld(u);
c=texture(uCo,u).rgb;
float pa=smoothstep(5.,13.,d);if(pa>.02&&uDof<2.){vec2 s1=px*uRes.y/340.*(.62+.38*pa);vec3 bm=c;float bv=1e9;for(int k=0;k<4;k++){vec2 dr=vec2(k<2?1.:-1.,(k&1)==0?1.:-1.);vec3 m=vec3(0.),m2=vec3(0.);for(int i=0;i<5;i++){vec2 of=i==0?vec2(.3,.3):i==1?vec2(1.5,.3):i==2?vec2(.3,1.5):i==3?vec2(1.2,1.2):vec2(2.1,.9);vec3 t=texture(uCo,u+dr*of*s1).rgb;m+=t;m2+=t*t;}m/=5.;vec3 vr=m2/5.-m*m;float vv=vr.r+vr.g+vr.b;if(vv<bv){bv=vv;bm=m;}}c=mix(c,bm,pa);}
float e=0.,w=uRes.y/340.*(S==0?.62:.34);float id=texture(uCo,u).a;for(int i=0;i<4;i++){vec2 q=(i==0?vec2(1,0):i==1?vec2(0,1):i==2?vec2(.7,.7):vec2(.7,-.7))*w*px;float a=ld(u+q),b=ld(u-q);if(S==2&&((texture(uCo,u+q).a<.28&&a<d)||(texture(uCo,u-q).a<.28&&b<d)))continue;float k=abs(a+b-2.*d)/d;e=max(e,smoothstep(.020,.055,k));float ia=texture(uCo,u+q).a,ib=texture(uCo,u-q).a;e=max(e,smoothstep(.05,.16,abs(ia-ib))*.9);}
if(id<(S==2?.28:.045))e=0.;e*=smoothstep(S==0?34.:12.,S==0?9.:3.,d);
c=mix(c,c*vec3(.46,.36,.36),e*.62);vec3 g=textureLod(uCo,u,4.).rgb*.5+textureLod(uCo,u,6.).rgb*.5;c+=max(g-.66,0.)*vec3(.46,.42,.34);float lu=dot(c,vec3(.3,.6,.1));c=mix(c,c*vec3(.96,.99,1.06),smoothstep(.5,.0,lu));c=mix(c,c*vec3(1.025,1.005,.955),smoothstep(.5,1.,lu));c=c*.955+.030;c=mix(vec3(lu),c,1.06);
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
const SH=2048,shT=tex(SH,SH,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null,{COMPARE_MODE:gl.COMPARE_REF_TO_TEXTURE,COMPARE_FUNC:gl.LEQUAL}),shF=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,shF);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shT,0);gl.drawBuffers([gl.NONE]);
const target=(w,h)=>{const o={w,h},rb=(f,a)=>{const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,MS,f,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,a,gl.RENDERBUFFER,r);return r},MS=Math.min(4,gl.getParameter(gl.MAX_SAMPLES));o.m=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,o.m);o.r=[rb(gl.RGBA8,gl.COLOR_ATTACHMENT0),rb(gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT)];
 o.c=tex(w,h,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,null,{MIN_FILTER:gl.LINEAR_MIPMAP_LINEAR});o.d=tex(w,h,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null,{MIN_FILTER:gl.NEAREST,MAG_FILTER:gl.NEAREST});o.f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,o.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,o.c,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,o.d,0);o.free=()=>{o.r.forEach(r=>gl.deleteRenderbuffer(r));gl.deleteTexture(o.c);gl.deleteTexture(o.d);gl.deleteFramebuffer(o.m);gl.deleteFramebuffer(o.f)};return o};
const ST_=16,vao=(vb,ib,off)=>{const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,vb);const A=(l,n,t,q,o)=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,t,q,ST_,off+o)},I=(l,o)=>{gl.enableVertexAttribArray(l);gl.vertexAttribIPointer(l,1,gl.UNSIGNED_BYTE,ST_,off+o)};A(0,3,gl.UNSIGNED_SHORT,true,0);A(3,2,gl.UNSIGNED_BYTE,true,6);A(1,3,gl.BYTE,true,8);I(4,11);A(2,3,gl.UNSIGNED_BYTE,true,12);I(5,15);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);const inst=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,inst);for(const[l,o]of[[6,0],[7,16]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,32,o);gl.vertexAttribDivisor(l,1)}gl.bindVertexArray(null);return{a,inst}};
const build=(V,I)=>{// V: [x,y,z,nx,ny,nz,r,g,b,ao,mat]
 const lo=[1e9,1e9,1e9];let hi=[-1e9,-1e9,-1e9];for(const v of V)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],v[k]);hi[k]=Math.max(hi[k],v[k])}const s=Math.max(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2]),b=new ArrayBuffer(V.length*ST_),d=new DataView(b);V.forEach((v,i)=>{const o=i*ST_;for(let k=0;k<3;k++){d.setUint16(o+k*2,(v[k]-lo[k])/s*65535,true);d.setInt8(o+8+k,v[3+k]*127);d.setUint8(o+12+k,v[6+k]*255)}d.setUint8(o+6,255);d.setUint8(o+7,v[9]*255);d.setUint8(o+11,v[10])});const vb=gl.createBuffer(),ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,b,gl.STATIC_DRAW);const m={...vao(vb,ib,0),lo,s,t:I.length,ty:gl.UNSIGNED_INT,io:0,n:0};gl.bindVertexArray(m.a);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(I),gl.STATIC_DRAW);gl.bindVertexArray(null);return m};
const setF=(m,F)=>{m.n=F.length/8;gl.bindBuffer(gl.ARRAY_BUFFER,m.inst);gl.bufferData(gl.ARRAY_BUFFER,F,gl.DYNAMIC_DRAW)};
const setI=(m,L,dyn)=>{if(m.parts){for(const k of m.parts)setI(M[k],L,dyn);return}m.n=L.length;gl.bindBuffer(gl.ARRAY_BUFFER,m.inst);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(L.flat()),dyn?gl.DYNAMIC_DRAW:gl.STATIC_DRAW)};
// ------------------------------------------------------------------ clouds: each one is a heap of balls on balls on balls, lit from the upper right, flat underneath
const CLOUD=(()=>{const t0=performance.now(),W=4096,H=512,A=new Uint8Array(W*H*4);let sd=4177;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;const N=new Float32Array(4096);for(let i=0;i<4096;i++)N[i]=R();const no=(x,y)=>{const X=Math.floor(x),Y=Math.floor(y);let u=x-X,v=y-Y;u=u*u*(3-2*u);v=v*v*(3-2*v);const g=(a,b)=>N[((a&63)+(b&63)*64)];return(g(X,Y)*(1-u)+g(X+1,Y)*u)*(1-v)+(g(X,Y+1)*(1-u)+g(X+1,Y+1)*u)*v};
 const lx=.50,ly=.72,lz=.48;
 function cloud(cx,by,w,h,haze){by=Math.round(by);const x0=Math.floor(cx-w*.62-h*.3),x1=Math.ceil(cx+w*.62+h*.3),bw=x1-x0,bh=Math.ceil(h*1.35)+16,z=new Float32Array(bw*bh).fill(-1e9),li=new Float32Array(bw*bh),al=new Float32Array(bw*bh);
  const ball=(x,y,r,d,px,py,pr)=>{const rx=r*.86;for(let j=Math.max(0,Math.floor(y-r));j<Math.min(bh,y+r);j++)for(let i=Math.max(0,Math.floor(x-rx));i<Math.min(bw,x+rx);i++){const n=1+.20*(no((i+x0)*.085,j*.085)-.5)+.12*(no((i+x0)*.23,j*.23)-.5);let u=(i-x)/rx*n,v=(j-y)/r*n;const q=u*u+v*v;if(q>=1)continue;const e=Math.sqrt(1-q),Z=d+r*e,k=j*bw+i,a=Math.min(1,(1-q)*r*.28);if(a>al[k])al[k]=a;if(Z<=z[k])continue;z[k]=Z;let U=(i-px)/(pr*.86),V=(j-py)/pr;const Q=Math.min(.98,U*U+V*V),E=Math.sqrt(1-Q);const own=u*lx+v*ly+e*lz,big=U*lx+V*ly+E*lz;li[k]=own*.50+big*.50}};
  // a ball with smaller ones over its upper side, and smaller ones again on those
  const heap=(X,Y,r,D,m)=>{ball(X,Y,r,D,X,Y,r);for(let c=0;c<m;c++){const a=-.35+(Math.PI+.7)*(c+R()*.8)/m,r2=r*(.26+.24*R()),X2=X+Math.cos(a)*r*.80*.9,Y2=Y+Math.sin(a)*r*.82,D2=D+r*(.05+.5*R());ball(X2,Y2,r2,D2,X,Y,r*1.25);if(r2>4)for(let g=0;g<5;g++){const b=a+(g/4-.5)*2.8+(R()-.5)*.4,r3=r2*(.28+.26*R());ball(X2+Math.cos(b)*r2*.80*.9,Y2+Math.sin(b)*r2*.84,r3,D2+r2*(.15+.4*R()),X2,Y2,r2*1.3)}}for(let c=0;c<m*.6;c++){const a=R()*TAU,q=Math.sqrt(R())*.62,r2=r*(.20+.20*R());ball(X+Math.cos(a)*r*q*.86,Y+Math.sin(a)*r*q,r2,D+r*(.62+.22*R()),X,Y,r*1.1)}};
  // the outline: one or two shoulders that swell out of a long low bank
  const pk=[[(R()-.5)*.5,1,.20+.10*R()],[(R()<.5?-1:1)*(.45+.3*R()),.45+.3*R(),.20+.12*R()],[(R()-.5)*1.6,.30+.2*R(),.25]],top=u=>{let t=.16;for(const[c,g,q]of pk)t=Math.max(t,g*Math.exp(-Math.pow(Math.abs(u-c)/q,2.2)*.9));return t*(1-.85*Math.pow(Math.abs(u),5))};
  const st=h*.17/(w*.5);for(let u=-1;u<=1;u+=st*(.8+.5*R())){const t=top(u)*h*(.88+.2*R());if(t<h*.05)continue;let y=0;while(y<t){const left=t-y,r=Math.max(h*.045,Math.min(h*(.15+.09*R()),left*.62,t*.55));heap(cx-x0+u*w*.5+(R()-.5)*r*.8,y+r*.55,r,(R()-.5)*r-y*.12+h*.1*(1-Math.abs(u)),r>9?7:5);y+=r*(.85+.3*R())}}
  for(let j=0;j<bh;j++)for(let i=0;i<bw;i++){const k=j*bw+i;if(al[k]<=0)continue;const y=by+j;if(y<0||y>=H)continue;const wob=h*.07*no((i+x0)*.035,3.3)+h*.035*no((i+x0)*.12,8.1),und=cl((j-wob)/(h*.045+2)),t=j/h;const a=al[k]*und;if(a<=.003)continue;const X=((x0+i)%W+W)%W,o=(y*W+X)*4;/* underside in shade, the crowns catch the light */const L=cl(.27+.55*li[k]-.30*(1-sm(0,.50,t))+.07*sm(.4,1,t)),b=A[o+1]/255,q=a+b*(1-a);A[o]=(L*a+A[o]/255*b*(1-a))/q*255;A[o+2]=(haze*a+A[o+2]/255*b*(1-a))/q*255;A[o+1]=q*255}}
 // far ones low on the horizon, then the great ones, then a few small ones high up
 for(let i=0;i<13;i++)cloud((i+R()*.7)*W/13,88+R()*36,230+R()*230,40+R()*36,.42);
 for(let i=0;i<7;i++)cloud((i+.15+R()*.6)*W/7,112+R()*34,430+R()*300,120+R()*105,.10+R()*.08);
 for(let i=0;i<12;i++)cloud((i+R()*.8)*W/12,262+R()*150,110+R()*190,20+R()*26,.16);
 const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,A);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);window.__cloudms=performance.now()-t0;return t})();

// ------------------------------------------------------------------ mountains: a real relief of ridges, seen from the farm, kept as slopes, distance and height
const RANGE=(()=>{const t0=performance.now(),N=1024,H=new Float32Array(N*N);let sd=90731;const R=()=>(sd=(sd*16807)%2147483647)/2147483647,T=new Float32Array(65536);for(let i=0;i<65536;i++)T[i]=R();
 // ridged noise that repeats at the edge: sharp crests, and finer ridges only where the coarse ones stand up
 const W=new Float32Array(N*N).fill(1);let amp=.52,sum=0;for(let o=0,f=5;o<6;o++,f*=2){const X0=new Int32Array(N),X1=new Int32Array(N),U=new Float32Array(N);for(let i=0;i<N;i++){const x=i/N*f,a=Math.floor(x),u=x-a;X0[i]=a%f;X1[i]=(a+1)%f;U[i]=u*u*u*(u*(u*6-15)+10)}for(let j=0;j<N;j++){const v=U[j],a=X0[j]*157+o*41,b=X1[j]*157+o*41;for(let i=0;i<N;i++){const u=U[i],p=T[(a*256+X0[i]*3+a)&65535],q=T[(a*256+X1[i]*3+a)&65535],r=T[(b*256+X0[i]*3+b)&65535],s=T[(b*256+X1[i]*3+b)&65535],n=(p+(q-p)*u)*(1-v)+(r+(s-r)*u)*v;let g=1-Math.abs(2*n-1);g*=g;const k=j*N+i;H[k]+=g*W[k]*amp;W[k]=Math.min(1,g*1.7)}}sum+=amp;amp*=.50}
 const M=4.2,smp=(x,z)=>{x=x/M+4096.5;z=z/M+4096.5;const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,a=i&1023,b=(i+1)&1023,c=(j&1023)*N,d=((j+1)&1023)*N;return(H[c+a]*(1-u)+H[c+b]*u)*(1-v)+(H[d+a]*(1-u)+H[d+b]*u)*v};
 // three belts: wooded foothills, a middle range, and the high snow peaks, which open into passes here and there
 const hgtM=(x,z)=>{const r=Math.hypot(x,z),a=Math.atan2(x,z),n0=smp(x*1.35,z*1.35),n=n0*.86+.17*smp(x*3.3+500,z*3.3)*(.35+n0),g=(c,w)=>Math.exp(-(((r-c)/w)**2)),pk=.72+.30*Math.sin(a*2+.6)+.20*Math.sin(a*5+2)+.12*Math.sin(a*9+4);return g(820,190)*(38+95*n)+g(1330,250)*(30+330*n)*(.80+.25*Math.sin(a*3+4))+(q=>780*(1-Math.exp(-q/780)))(g(2080,520)*(20+1330*Math.pow(n,1.55))*Math.max(.30,pk))-9};
 const w=4096,h=256,A=new Uint8Array(w*h*4),VM=.40,rs=[];for(let r=560;r<2700;r*=1.0125)rs.push(r);
 for(let i=0;i<w;i++){const az=(i+.5)/w*TAU-Math.PI,sx=Math.sin(az),sz=-Math.cos(az);let top=0,pj=0;for(const r of rs){const x=sx*r,z=sz*r,y=hgtM(x,z),v=y/Math.hypot(r,y)/VM*h;if(v<=top)continue;const e=5,nx=hgtM(x-e,z)-hgtM(x+e,z),nz=hgtM(x,z-e)-hgtM(x,z+e),l=Math.hypot(nx,2*e,nz),J=Math.min(h-1,Math.floor(v));for(let j=pj;j<=J;j++){const k=(j*w+i)*4;A[k]=(nx/l*.5+.5)*255;A[k+1]=(nz/l*.5+.5)*255;A[k+2]=cl((r-600)/1900)*255;A[k+3]=(.18+.82*cl(y/640))*255}pj=J+1;top=v}
  // carry the colour of the crest a little further up, so that the edge stays clean
  if(pj>0&&pj<h){const k=((pj-1)*w+i)*4,q=(pj*w+i)*4;A[q]=A[k];A[q+1]=A[k+1];A[q+2]=A[k+2];A[q+3]=(top-pj+1)*.13*255}}
 const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,A);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);window.__rangems=performance.now()-t0;return t})();

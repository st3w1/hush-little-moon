// ------------------------------------------------------------------ the land

const spl=P=>{const o=[];for(let i=0;i<P.length-1;i++)for(let j=0;j<10;j++){const k=j/10,g=q=>P[cl(q,0,P.length-1)],a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);o.push([0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*k+(2*a[q]-5*b[q]+4*c[q]-d[q])*k*k+(3*b[q]-a[q]-3*c[q]+d[q])*k*k*k)))}o.push(P.at(-1));return o};
const PA=spl([[1.0,33],[2.4,24],[1.2,15],[.2,9.5],[1.0,5.5],[.2,2],[-1.5,-1.6],[-2.62,-4.9]]),PB=spl([[.9,5],[3,6.3],[5,6.9],[8.2,7.45],[13,9],[21,8],[33,12]]),PC=spl([[-1.2,-1],[.6,-2.2],[1.5,-3.4],[1.55,-5.6]]),STR=spl([[6.8,3.4],[7,5.4],[6.6,7.2],[7.5,10],[7,17],[9,25],[8,36]]),PD=spl([[1.55,-5.2],[2.3,-8.5],[2.7,-12],[6,-17],[9.2,-21.5],[10.3,-24.2]]);
for(const P of[PA,PB,PC,PD,STR])P.bb=[Math.min(...P.map(q=>q[0])),Math.max(...P.map(q=>q[0])),Math.min(...P.map(q=>q[1])),Math.max(...P.map(q=>q[1]))];
const dl=(P,x,z)=>{const b=P.bb;if(x<b[0]-5||x>b[1]+5||z<b[2]-5||z>b[3]+5)return 9;let m=1e9;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],dx=b[0]-a[0],dz=b[1]-a[1],t=cl(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)),q=(x-a[0]-dx*t)**2+(z-a[1]-dz*t)**2;if(q<m)m=q}return Math.sqrt(m)};
const dPath=(x,z)=>Math.min(dl(PA,x,z)-.62,dl(PB,x,z)-.52,dl(PC,x,z)-.40,dl(PD,x,z)-.46),dWat=(x,z)=>{const e=Math.hypot((x-7.2)/2.9,(z-1.9)/2.0),p=(e-1)*2.2,s=dl(STR,x,z)-.55,h=cl(.5+.5*(s-p)/.8);return mx(s,p,h)-.8*h*(1-h)};
const WL=-.14,H0=[-3.29,-7.34],hill=(x,z)=>{const r=Math.hypot(x*.92,z+1),a=Math.atan2(x,z);return sm(16,40,r)*(5.2+2.4*Math.sin(a*3+1)+1.3*Math.sin(a*7))+.12*Math.sin(x*.36+1)*Math.cos(z*.31)*sm(4,9,Math.hypot(x-1,z+4))};
const MI=[11,-27,1.55,-.27],MH=hill(11,-27)-.1;const hgt=(x,z)=>{const w=dWat(x,z),mr=Math.hypot(x-MI[0],z-MI[1]),hh=mr<7.5?mx(MH,hill(x,z),sm(3.5,7.5,mr)):hill(x,z);return hh*sm(-.2,2.5,w)-.62*sm(.55,-.55,w)-.035*sm(.1,-.15,dPath(x,z))};
const BR={x:6.75,z:7.18,a:-.16};const onBr=(x,z)=>{const dx=x-BR.x,dz=z-BR.z,c=Math.cos(BR.a),s=Math.sin(BR.a),u=dx*c-dz*s,v=dx*s+dz*c;return Math.abs(u)<1.6&&Math.abs(v)<.55?.62*Math.sin((u/3+.5)*Math.PI)+.085:-1};
const MAP=(()=>{const n=512,d=new Uint8Array(n*n*4);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=(i+.5)/n*64-32,z=(j+.5)/n*64-32,k=(j*n+i)*4;d[k]=cl(dPath(x,z)/4+.5)*255;d[k+1]=cl(dWat(x,z)/4+.5)*255}return tex(n,n,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,d)})();
// ground, water
const LAND=(()=>{const V=[],I=[],n=210,co=u=>Math.sign(u)*(Math.abs(u)*31+Math.pow(Math.abs(u),4)*31);for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=co(i/n*2-1),z=co(j/n*2-1),h=hgt(x,z),e=.12,a=[hgt(x-e,z)-hgt(x+e,z),2*e,hgt(x,z-e)-hgt(x,z+e)],q=nrm(a);V.push([x,h,z,...q,1,1,1,1-sm(.5,-.3,dWat(x,z))*.6,20]);if(i<n&&j<n){const k=j*(n+1)+i;I.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)}}const m=build(V,I);setI(m,[[0,0,0,1,0,0,0,0]]);return m})();
const WAT=(()=>{const V=[],I=[],n=40;for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){V.push([2.5+i/n*11,WL,-1.5+j/n*38,0,1,0,1,1,1,1,22]);if(i<n&&j<n){const k=j*(n+1)+i;I.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)}}const m=build(V,I);setI(m,[[0,0,0,1,0,0,0,0]]);return m})();
const blade=(q,w,h,cnt,lean,fat)=>{const V=[],I=[];for(let b=0;b<cnt;b++){const a=b*2.4+q,ox=Math.sin(a)*.05*(cnt>1),oz=Math.cos(a)*.05*(cnt>1),hh=h*(1-.25*(b%3)/2),c=Math.cos(a*1.7),s=Math.sin(a*1.7),n=fat?5:4,k=V.length;if(fat){for(let r=0;r<=4;r++){const t=r/4,R=w*Math.sqrt(Math.max(0,1-(t*1.0)**2.2))*(.8+.4*Math.sin(t*3)),y=hh*t;for(let j=0;j<6;j++){const u=j/6*TAU;V.push([ox*1.5+Math.sin(u)*R+s*lean*t*t,y,oz*1.5+Math.cos(u)*R+c*lean*t*t,Math.sin(u)*.8,.5,Math.cos(u)*.8,t,0,0,1,21]);if(r<4)I.push(k+r*6+j,k+r*6+(j+1)%6,k+r*6+6+j,k+r*6+6+j,k+r*6+(j+1)%6,k+r*6+6+(j+1)%6)}}}else for(let r=0;r<n;r++){const t=r/(n-1),R=w*(1-t)**.8,y=hh*(t-.12*t*t);for(const e of[-1,1])V.push([ox+c*R*e+s*lean*t*t,y,oz-s*R*e+c*lean*t*t,s*.3,.95,c*.3,t,0,0,1,21]);if(r<n-1)I.push(k+r*2,k+r*2+1,k+r*2+2,k+r*2+2,k+r*2+1,k+r*2+3)}}return build(V,I)};
const GRASS=blade(.3,.0125,.25,3,.11);
const FL=(()=>{const V=[],I=[];for(let i=0;i<3;i++){const a=i*TAU/6,c=Math.cos(a),s=Math.sin(a),k=V.length;for(const[u,v]of[[-1,-.55],[1,-.55],[1,.55],[-1,.55]])V.push([c*u*.016-s*v*.016,.02+s*u*.016+c*v*.016,(i-1)*.004,0,1,0,.99,.97,.93,1,4]);I.push(k,k+1,k+2,k,k+2,k+3)}return build(V,I)})(),FS_=Array.from({length:46},()=>[rnd(),rnd(),rnd(),rnd()]);const free=(x,z)=>Math.hypot(x-11,z+27)>1.9&&dPath(x,z)>.16&&dWat(x,z)>.34&&!(x>1.7&&x<6.7&&z>-6.4&&z<-2.3)&&!(Math.abs(x-H0[0])<1.6&&Math.abs(z-H0[1])<1.5)&&!(x>-6.9&&x<-1.1&&z>7.1&&z<8.7);
// ------------------------------------------------------------------ where everything stands

const BED=[['wheat',-5.7],['cabbage',-4.45],['radish',-3.2]],ROW=['strawberry','tulip','sunflower','lavender','wheat','cabbage','radish'],PN={strawberry:'Strawberry',tulip:'Tulips',sunflower:'Sunflower',lavender:'Lavender',wheat:'Wheat',cabbage:'Cabbage',radish:'Radish'};
const place={},put=(k,x,z,s=1,a=0,sw=0,tint=0,y)=>(place[k]=place[k]||[]).push([x,y??hgt(x,z),z,s,a,x*1.3+z,sw,tint]);
put('house',H0[0],H0[1],1,.12,0,0,0);
for(const[k,z]of BED)for(const x of[2.65,4.15,5.65])put('bed',x,z);
for(let i=0;i<4;i++)put('fence',2.55+i*1.08,-6.75);for(let i=0;i<4;i++)put('fence',6.85,-6.2+i*1.08,1,Math.PI/2);
for(let i=0;i<5;i++)put('fence',-6.2+i*1.1,7.30);for(let i=0;i<5;i++)put('bed',-6.2+i*1.1,7.95,1,0,0,0,hgt(-4,7.95)-.005);
place.bed.at(-1);[[-6.9,-2.3,1.12,.4],[9.7,-2.4,.95,2]].forEach(a=>put('cherry',a[0],a[1],a[2],a[3],.006));
[[.7,-9.4,1.2,0],[-7.8,-8.2,1.3,1],[10.4,-7.2,1.15,2],[-10.4,3.8,1.2,3],[11.6,4.6,1.05,1.2],[-9.6,11,1.1,2.2],[4.4,-11,1.25,.6]].forEach(a=>put('tree',a[0],a[1],a[2],a[3],.005,rnd()-.5));
for(let i=0;i<26;i++){const a=i*.62+.4*Math.sin(i*5),r=17.5+5*rnd(),x=Math.sin(a)*r,z=Math.cos(a)*r;if(dPath(x,z)>1.5&&dWat(x,z)>1.4&&(i*7)%5>1&&Math.hypot(x-5.6,z+17)>4)put(i%3?'pine':'tree',x,z,1.15+rnd()*.7,rnd()*TAU,.004,rnd()-.5)}
[[-5.2,-5.1,1],[-1.2,-7.6,1.1],[-9,-3.8,1.2],[8.8,-4.8,1.1],[3.3,3.4,.8],[10.6,2.8,1.1],[-8.3,6.8,1.1],[3.4,9.4,1],[-3.4,11.6,1.2],[-.7,-8.6,.9]].forEach(a=>put('bush',a[0],a[1],a[2],a[0]*3,.02,rnd()-.5));
[[-9.2,.2,.25],[-9.0,1.35,.25],[-8.75,2.5,.2],[2.95,1.25,Math.PI/2],[2.98,.16,Math.PI/2+.03],[3.0,-.93,Math.PI/2],[-3.9,9.8,.12],[-5.0,9.95,.12],[-2.8,9.65,.12],[9.2,9.0,-.2],[10.3,9.25,-.25]].forEach(a=>put('wall',a[0],a[1],1,a[2]));put('well',-6.6,-5.4,1,.5);put('mill',...MI);put('ladder',-5.800,-6.685,1.07,-1.4508,0,0,0);
put('bridge',BR.x,BR.z,1,BR.a,0,0,-.02);put('bench',-5.55,-1.55,1,.75);put('arch',-.32,.55,1.12,.42);put('lantern',1.15,1.7,1,-.6);put('lantern',-2.2,-2.6,1,2.6);put('lantern',4.75,6.15,1,.3);put('pot',-1.75,-5.05,1);put('pot',-3.5,-5.05,1,1);put('pot',2.0,.9,1.1,2);put('birdhouse',-4.3,-2.9,1.1,.5);put('basket',1.75,-2.55,1,.5);
[[4.3,3.1,1.1],[9.9,.3,1.3],[5.3,.1,.9],[8.1,5.3,.9],[5.7,9,1],[-8.3,.6,1.2]].forEach(a=>put('rock',a[0],a[1],a[2],a[0]*2));[[6.2,1.2],[8.4,2.5],[8.7,1.6],[5.9,2.6]].forEach((a,i)=>put('lily',a[0],a[1],1+.3*(i%2),i*2,0,0,WL));
for(let i=0;i<34;i++){const a=i*1.13+.3*Math.sin(i*3),r=24+8*rnd(),x=Math.sin(a)*r,z=Math.cos(a)*r;if(dPath(x,z)>1.6&&dWat(x,z)>1.6&&Math.hypot(x-11,z+27)>5)put(i%4?'pine':'tree',x,z,1.0+rnd()*.7,rnd()*TAU,.004,rnd()-.5)}
[[5.1,-18.6,.9],[8.0,-22.8,1.1],[13.4,-24.6,1.0]].forEach(a=>put('rock',a[0],a[1],a[2],a[0]*2));put('bench',8.35,-25.6,1,.95);put('lantern',9.0,-23.2,1,2.4);put('fence',13.6,-23.1,1,-.5);put('fence',14.55,-22.55,1,-.52);put('bush',13.2,-29.2,1.2,1,.02,0);
const sail={k:'sail',x:MI[0]+Math.sin(MI[3])*1.46*MI[2],z:MI[1]+Math.cos(MI[3])*1.46*MI[2],a:MI[3],s:MI[2],fy:hgt(MI[0],MI[1])+4.45*MI[2],v:0,ph:0};
// grass and flowers live in 4 m squares; only the squares around you are drawn
const CELL=4,CR=34,CEL=new Map(),WF=['wf1','wf2','wf3','wf4','wf5'];
{const N=Math.ceil(CR/CELL);for(let i=-N;i<N;i++)for(let j=-N;j<N;j++){const cx=(i+.5)*CELL,cz=(j+.5)*CELL,R=Math.hypot(cx,cz);if(R>CR+2)continue;const g=[],f=WF.map(()=>[]),n=R<20?200:120;
 for(let k=0;k<n;k++){const x=(i+rnd())*CELL,z=(j+rnd())*CELL;if(free(x,z))g.push(x,hgt(x,z)-.01,z,.75+rnd()*.6,rnd()*TAU,x*.4+z*.25,1.1,0)}
 for(let k=0;k<60;k++){const x=(i+rnd())*CELL,z=(j+rnd())*CELL,d1=Math.sin(x*.55+1.3)*Math.cos(z*.48-.6)+.5*Math.sin(x*1.1-z*.9);if(d1<.30+rnd()*.35||!free(x,z))continue;const h=Math.sin(x*.31+z*.22+2)+.6*Math.cos(z*.4-x*.2);f[(h>.6?1:h>-.1?0:h>-.8?4:2)*(rnd()<.78)||(rnd()*4|0)].push(x,hgt(x,z),z,1.35+rnd()*.7,(rnd()-.5)*2.6,x*1.3+z,.40,rnd()*.4-.2)}
 const c={cx,cz,g0:new Float32Array(g),f0:f.map(q=>new Float32Array(q)),n:0};c.g=c.g0;c.f=c.f0;CEL.set(i+','+j,c)}}
let celK='';
function mow(cuts){const by=new Map();for(const q of cuts)for(let i=Math.floor((q[0]-q[2])/CELL);i<=Math.floor((q[0]+q[2])/CELL);i++)for(let j=Math.floor((q[1]-q[2])/CELL);j<=Math.floor((q[1]+q[2])/CELL);j++){const k=i+','+j;if(!by.has(k))by.set(k,[]);by.get(k).push(q)}
 const cut=(F,Q)=>{const o=[];for(let i=0;i<F.length;i+=8){let ok=1;for(const q of Q){const dx=F[i]-q[0],dz=F[i+2]-q[1];if(dx*dx+dz*dz<q[2]*q[2]){ok=0;break}}if(ok)for(let k=0;k<8;k++)o.push(F[i+k])}return new Float32Array(o)};
 for(const[k,c]of CEL){const Q=by.get(k),h=Q?Q.map(q=>q.map(v=>v.toFixed(1))).join(';'):'';if(h===c.h)continue;c.h=h;if(!Q){c.g=c.g0;c.f=c.f0}else{c.g=cut(c.g0,Q);c.f=c.f0.map(F=>cut(F,Q))}celK=''}}
const join_=A=>{let n=0;for(const a of A)n+=a.length;const o=new Float32Array(n);n=0;for(const a of A){o.set(a,n);n+=a.length}return o};
function squares(M,x,z,R){const k=Math.round(x/2)+','+Math.round(z/2)+','+R;if(k==celK)return;celK=k;const near=[...CEL.values()].filter(c=>Math.hypot(c.cx-x,c.cz-z)<R);setF(GRASS,join_(near.map(c=>c.g)));WF.forEach((n,i)=>setF(M[n],join_(near.map(c=>c.f[i]))))}
// ------------------------------------------------------------------ things you bump into, stand on and sit on
const SOL=[],PL=[];// SOL: x,z,r (tall)   PL: boxes with a top you can stand on
const rotb=(x,z,a,lx,lz)=>[x+Math.cos(a)*lx+Math.sin(a)*lz,z-Math.sin(a)*lx+Math.cos(a)*lz];
const box=(p,lx,lz,hw,hd,top,kind,extra={})=>{const[x,z]=rotb(p[0],p[2],p[4],lx,lz);PL.push({x,z,a:p[4],c:Math.cos(p[4]),s:Math.sin(p[4]),hw,hd,base:p[1],top:p[1]+top,sx:p.sl?p.sl[0]:0,sz:p.sl?p.sl[1]:0,kind,...extra})};
// what belongs to the land stays; everything else can be moved by the players
const MOVE=['fence','wall','bench','lantern','pot','birdhouse','arch','basket','rock','bush','bed','cherry','tree','hay','stepstone','blanket','table','stool','mushroom','scarecrow','bunting','swing','campfire','workbench','cabin','cot','rug','shelf','lamp','bakery','bread','tart','roll'],FIX={},OB0={};
// how the ground leans under a thing; its picture and its top lean the same way
const lean_=(x,z,a,e=.45)=>{const c=Math.cos(a),s=Math.sin(a),g=(X,Z)=>Math.max(hgt(X,Z),WL-.3),wx=cl((g(x+e,z)-g(x-e,z))/(2*e),-.6,.6),wz=cl((g(x,z+e)-g(x,z-e))/(2*e),-.6,.6);return{w:[wx,wz],l:[c*wx-s*wz,s*wx+c*wz]}};
for(const k of['seeds','sprout',...MOVE])place[k]=place[k]||[];
{let n=0;for(const k of MOVE){FIX[k]=[];for(const p of place[k]){if((k=='tree'||k=='rock'||k=='bush')&&Math.hypot(p[0],p[2])>14)FIX[k].push(p);else OB0['d'+n++]={k,x:+p[0].toFixed(3),y:+p[1].toFixed(3),z:+p[2].toFixed(3),a:+p[4].toFixed(3),s:+p[3].toFixed(3),u:0}}}}
const PL0={};{let n=0;const pl=(k,x,z)=>PL0['q'+n++]={k,x:+x.toFixed(3),z:+z.toFixed(3),a:+(n*2.4%6.28).toFixed(2),t:0,w:0,b:1,u:0};for(const[k,z,X]of[['wheat',-5.7,[2.65,4.15,5.65]],['radish',-3.2,[2.65,4.15]]])for(const x of X)for(let i=0;i<6;i++)pl(k,x-.36+i%3*.36,z+((i/3|0)-.5)*.36);['strawberry','tulip','strawberry','radish','strawberry','tulip','strawberry'].forEach((k,i)=>pl(k,-6.3+i*.78,7.95))}
const TALL={tree:.25,cherry:.26,pine:.18,bush:.36,well:.44,birdhouse:.09,lantern:.10,scarecrow:.10,campfire:.34,lamp:.12};
// k: what, p: [x,y,z,size,turn]
function solid(k,p){const S=p[3];if(TALL[k]){SOL.push([p[0],p[2],TALL[k]*S,p[1]-1.5,p[1]+(k=='tree'||k=='cherry'||k=='pine'?1.7:k=='bush'?.42:1.25)]);return}const post=(q,z,R)=>{const[x,y]=rotb(p[0],p[2],p[4],q,z);SOL.push([x,y,R,p[1]-1.5,p[1]+1.4])};
 if(k=='arch'){post(-.84,0,.16);post(.84,0,.16)}else if(k=='bunting'){post(-.95,0,.05);post(.95,0,.05)}
 else if(k=='swing'){for(const q of[-.88,.88])for(const z of[-.30,.30])post(q,z,.07);box(p,0,0,.56,.13,.385,'swing',{sit:1,id:p.id})}
 else if(k=='wall')box(p,0,0,.60,.13,.385,'wall',{sit:1});else if(k=='fence')box(p,0,0,.56,.05,.52,'fence');else if(k=='bed')box(p,0,0,.63,.46,.13,'bed');
 else if(k=='bench'){box(p,0,.02,.60,.20,.375,'bench',{sit:1});box(p,0,-.27,.60,.04,.80,'back')}
 else if(k=='rock')box(p,0,0,.20*S,.16*S,.285*S,'rock',{sit:S>.95});else if(k=='hay')box(p,0,0,.41,.26,.42,'hay',{sit:1});else if(k=='table')box(p,0,0,.36,.36,.47,'table');else if(k=='stool')box(p,0,0,.14,.14,.28,'stool',{sit:1});
 else if(k=='cot'){box(p,0,0,.80,1.0,.38,'cot');box(p,0,-1.0,.80,.05,.90,'back')}else if(k=='shelf')box(p,0,0,.57,.17,1.33,'shelf');else if(k=='workbench')box(p,0,0,.58,.30,.50,'workbench');
 else if(k=='mushroom')box(p,0,0,.29,.29,.50,'mushroom');else if(k=='pot')box(p,0,0,.17,.17,.31,'pot');else if(k=='basket')box(p,0,0,.17,.17,.24,'basket')}
const inB=(P,x,z,e=0)=>{const dx=x-P.x,dz=z-P.z,u=dx*P.c-dz*P.s,v=dx*P.s+dz*P.c;return Math.abs(u)<P.hw+e&&Math.abs(v)<P.hd+e};
const STEP=.24;
// the top of a thing, following its slope
const tp=(P,x,z)=>P.top+(P.sx||P.sz?(x-P.x)*P.sx+(z-P.z)*P.sz:0);
// the house roof and the windmill balcony are places to walk
const HR={x:H0[0],z:H0[1],c:Math.cos(.12),s:Math.sin(.12)},roofUV=(x,z)=>{const dx=x-HR.x,dz=z-HR.z;return[dx*HR.c-dz*HR.s,dx*HR.s+dz*HR.c]};
const roof=(x,z)=>{const[u,v]=roofUV(x,z);return Math.abs(u)<2.52&&Math.abs(v)<2.12?3.88-.75*Math.abs(u):-9};
const DECK=()=>place.mill[0][1]+1.838*MI[2],onDeck=(x,z)=>{const r=Math.hypot(x-MI[0],z-MI[1]);return r<1.34*MI[2]};
const ground=(x,z,y=99)=>{let g=hgt(x,z);const b=onBr(x,z);if(b>-.5&&b<=y+STEP+.08)g=Math.max(g,b);for(const P of PL)if(P.top<=y+STEP+.3&&inB(P,x,z,.05)){const t=tp(P,x,z);if(t<=y+STEP&&t>g)g=t}const q=roof(x,z);if(q>g&&q<=y+STEP+.14)g=q;if(onDeck(x,z)){const d=DECK();if(d<=y+STEP&&d>g)g=d;const f=MFY();if(Math.hypot(x-MI[0],z-MI[1])<1.63&&f<=y+STEP&&f>g)g=f}return g};
// the mill is round: you walk through its door, everywhere else there is wall
const MFY=()=>place.mill[0][1]+.062,MRI=1.385,MRO=1.625,MDU=.405;
function millWall(o,r){if(o.y>DECK()-.5||o.y<MFY()-1.5)return;const h=HOUSES.find(h=>h.q=='m');if(!h)return;let[u,v]=local(h,o.x,o.z);const q=Math.hypot(u,v)||.01;if(v>0&&q>1.5&&q<MRO+r+.22&&Math.abs(u)<.80&&Math.abs(u)>.12){u*=.90;[o.x,o.z]=world(h,u,v)}if(q>MRO+r||q<MRI-r)return;if(v>0&&Math.abs(u)<MDU-.02){const l=MDU-r*.8;if(Math.abs(u)>l){u=Math.sign(u)*l;[o.x,o.z]=world(h,u,v)}return}const n=q<1.5?MRI-r:MRO+r;[o.x,o.z]=world(h,u/q*n,v/q*n);o.bump=1}
const onWhat=(x,z,y)=>{if(Math.abs(roof(x,z)-y)<.12)return'stone';if(onDeck(x,z)&&Math.abs(DECK()-y)<.1)return'wood';if(onBr(x,z)>-.5&&y>onBr(x,z)-.1)return'wood';for(const P of PL)if(Math.abs(tp(P,x,z)-y)<.06&&inB(P,x,z,.05))return P.kind=='wall'||P.kind=='rock'||P.kind=='step'||P.kind=='oven'?'stone':P.kind=='bed'||P.kind=='hay'||P.kind=='mushroom'?'grass':'wood';if(y<WL-.02&&dWat(x,z)<.2)return'water';return dPath(x,z)<0?'dirt':'grass'};
// push a round body out of everything solid; returns the low thing it leans against, if any
function push(o,r,up=STEP){let lean=null;for(let n=0;n<2;n++){for(const s of SOL){if(o.y<s[3]||o.y>s[4])continue;const dx=o.x-s[0],dz=o.z-s[1],R=s[2]+r,d=dx*dx+dz*dz;if(d<R*R){const l=Math.sqrt(d)||.01;o.x=s[0]+dx/l*R;o.z=s[1]+dz/l*R;o.bump=1}}
  for(const P of PL){if(P.top<=o.y+up||P.base>o.y+1.25)continue;const dx=o.x-P.x,dz=o.z-P.z;if(dx*dx+dz*dz>(P.hw+P.hd+r+.3)**2)continue;const u=dx*P.c-dz*P.s,v=dx*P.s+dz*P.c,pu=P.hw+r-Math.abs(u),pv=P.hd+r-Math.abs(v);if(pu>-.02&&pv>-.02&&(!lean||P.top>lean.top))lean=P;if(pu>0&&pv>0){let nu=u,nv=v;if(pu<pv)nu+=Math.sign(u||1)*pu;else nv+=Math.sign(v||1)*pv;o.x=P.x+nu*P.c+nv*P.s;o.z=P.z-nu*P.s+nv*P.c;o.bump=1}}}
 if(Math.abs(o.x-MI[0])<2.2&&Math.abs(o.z-MI[1])<2.2)millWall(o,r);if(lean&&lean.top-o.y>1.32)lean=null;
 // bridge rails, and the edge of the world
 const dx=o.x-BR.x,dz=o.z-BR.z,c=Math.cos(BR.a),s=Math.sin(BR.a),u=dx*c-dz*s,v=dx*s+dz*c,dk=.62*Math.sin((u/3+.5)*Math.PI)+.085;if(Math.abs(u)<1.55&&Math.abs(Math.abs(v)-.55)<.05+r*.7&&o.y>dk-.35&&o.y<dk+.42){const nv=Math.sign(v)*(Math.abs(v)<.55?.50-r*.7:.60+r*.7);o.x=BR.x+u*c+nv*s;o.z=BR.z-u*s+nv*c}
 if(onDeck(o.x,o.z)||Math.hypot(o.x-MI[0],o.z-MI[1])<1.5*MI[2]){const d=DECK(),qx=o.x-MI[0],qz=o.z-MI[1],q=Math.hypot(qx,qz),lim=1.27*MI[2];if(o.y>d-.3&&o.y<d+.5&&Math.abs(q-lim)<r*.7+.03){const an=Math.atan2(qx,qz)-MI[3]-.95,g=Math.abs(((an+Math.PI)%TAU+TAU)%TAU-Math.PI)<.13;if(!g||1){const n=q<lim?lim-r*.7-.03:lim+r*.7+.03;o.x=MI[0]+qx/q*n;o.z=MI[1]+qz/q*n}}}
 const R=Math.hypot(o.x,o.z);if(R>32){o.x*=32/R;o.z*=32/R}return lean}

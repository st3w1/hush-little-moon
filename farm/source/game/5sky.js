// ------------------------------------------------------------------ the weather: by the clock, so it is the same for both of you
// Every nine minutes the sky draws a new card: clear, cloudy, rain, or a thunderstorm. A weathervane can ask for one.
const WTH={clear:0,cloudy:1,rain:2,storm:3},WNAME=['clear sky','clouds','rain','a thunderstorm'];
function weatherNow(m){const w=S&&S.made.wx||0,since_=m-Math.floor(w/10)/10,forced=w>0&&since_>=-1&&since_<8;let k,q;if(forced){k=w%10;q=Math.max(0,since_)+1.0}else{const bl=Math.floor(m/9),h=Math.abs(Math.sin(bl*127.1+3.7)*43758.5)%1;q=m-bl*9;k=h<.09?3:h<.30?2:h<.50?1:0}
 if(window.__wx!=null){k=window.__wx;q=window.__wq??3.5}
 const f=(a,b,c,d)=>sm(a,b,q)*(1-sm(c,d,q));return{k,ra:k>=2?f(1.5,2.3,5.4,6.3):0,ov:k?f(.2,1.4,6.4,7.8)*(k==1?.66:1):0,st:k==3?f(.6,1.8,5.6,7.0):0,rb:k>=2?sm(5.7,6.6,q)*(1-sm(7.6,8.8,q)):0}}
let thT=0,thK=-1,BOLTS=[];
function weather(dt,m,t,ni){const w=weatherNow(m),e=ease(dt,1.1),wet=WET;SKY.ra=mx(SKY.ra,wet??w.ra,ease(dt,1.5));SKY.ov=mx(SKY.ov,wet!=null?wet:w.ov,e);SKY.st=mx(SKY.st,wet!=null?0:w.st,e);SKY.rb=mx(SKY.rb,wet!=null?0:w.rb*(1-ni)*(t<.70||t>.97?1:0)*sm(.03,.3,SKY.sd[1]),e);SKY.wk=w.k;
 SKY.we=cl(SKY.we+(SKY.ra>.12?dt*SKY.ra/26:-dt/75));const dawn=t>.93?1-(t-.93)/.07:t<.10?1:0,bl=Math.floor(m/DAY);SKY.mi=mx(SKY.mi,(t>.93?sm(.93,.985,t):1-sm(.04,.11,t))*(Math.abs(Math.sin(bl*91.7)*9173.3)%1<.45?1:.25)*(1-SKY.ov*.6)*.62,ease(dt,.6));
 SKY.gu=mx(SKY.gu,.08+.92*Math.max(WIND.v,.9*SKY.st),e);
 // a falling star now and then
 {const T=Date.now()/1000,n=Math.floor(T/13),h=x=>Math.abs(Math.sin(n*x)*43758.5)%1,u=(T-n*13)/.9;SKY.ss=ni>.5&&h(12.9)<.55&&u<1?[h(78.2)*6.28-3.14,.34+h(37.7)*.2,u]:[0,0,0]}
 // lightning: seen at once, heard after a while
 SKY.fl*=Math.exp(-dt*7);const b=SKY.bo;b[2]=Math.max(0,b[2]-dt*3.4);if(SKY.st>.35){const T=(Date.now()+(S&&S.made.skip||0))/1000,n=Math.floor(T/6.5),h=x=>Math.abs(Math.sin(n*x+1.3)*43758.5)%1;if(n!=thK&&T-n*6.5>h(3.3)*4){thK=n;if(h(12.9)<.72){const near=h(5.1);BOLTS.push({t:0,az:h(78.2)*6.28-3.14,sd:h(41.3),near})}}}
 for(let i=BOLTS.length;i--;){const o=BOLTS[i],p=o.t;o.t+=dt;const at=x=>p<=x&&o.t>x;if(at(.001)||at(.13)||at(.24)){SKY.fl=Math.max(SKY.fl,(.45+.55*o.near)*(p<.05?1:p<.2?.55:.85)*SKY.st);SKY.bo=[Math.atan2(Math.sin(o.az),Math.cos(o.az)),o.sd,1,0]}const w=.35+(1-o.near)*2.3;if(at(w)){SFX.play(o.near>.62?'thunder':'rumble',(.40+.55*o.near)*(inHouse(me)?.55:1));thT=time+5+o.near*4}if(o.t>5)BOLTS.splice(i,1)}
 wetting(dt);umbrellas(dt);landing(dt)}
SFX.MAKE.thunder=()=>SFX.buf(3.4,(o,k,a)=>{a(o,0,.10,700,9000,2.6);a(o,.05,.35,350,4200,2.2,u=>Math.exp(-4*u)*(.5+.5*Math.sin(u*47+4*Math.sin(u*17))));for(let i=0;i<34;i++){const t=.05+Math.random()*Math.random()*2.7,g=1-t/3.2;a(o,t,.16+Math.random()*.30,150,520+900*g*Math.random(),1.5*g);k(o,t,[170+Math.random()*120,330+Math.random()*160],[.10,.06],[.30*g,.22*g])}});
SFX.MAKE.rumble=()=>SFX.buf(3.8,(o,k,a)=>{for(let i=0;i<30;i++){const t=.1+Math.random()*2.9,g=Math.sin(Math.PI*Math.min(1,t/3.3+.12));a(o,t,.28+Math.random()*.4,140,420+260*Math.random(),1.3*g);if(i%3==0)k(o,t,[180+Math.random()*90,310],[.12,.07],[.22*g,.12*g])}});
SFX.MAKE.cloth=()=>SFX.buf(.32,(o,k,a)=>{a(o,0,.05,500,3000,1.6);a(o,.07,.20,900,5200,1.1,u=>Math.sin(Math.PI*u));k(o,.20,[520,880],[.03,.02],[.5,.3])});
SFX.MAKE.shake=()=>SFX.buf(.8,(o,k,a)=>{for(let t=0;t<.72;t+=.085)a(o,t,.075,900,5200,1.2*Math.sin(Math.PI*(t+.05)/.8),u=>Math.sin(Math.PI*u))});
// ---------- wet and dry again
const roofed=o=>!!(inHouse(o)||houseAt(o.x,o.z)&&o.y<houseAt(o.x,o.z).y+1.6||onDeck(o.x,o.z)&&o.y<DECK()-.8),umbOn=()=>!!S.made.umbrella&&(S.made.umbN||0)%2==1;
const dryFire=o=>place.campfire.some(p=>Math.hypot(p[0]-o.x,p[2]-o.z)<2.6)||(h=>h&&h.q=='b')(inHouse(o));
function wetting(dt){for(const o of[girl,boy,...AN]){const person=o==girl||o==boy,h=o.by||o;let w=o.wet||0;const in_=roofed(h),um=umbOn()&&(person||o.by);if(o.k=='duck'){o.wet=0;continue}
  if(person&&(o.wa||0)>.55&&!o.seat)w=Math.min(1,w+dt/2.5);else if(SKY.ra>.12&&!in_&&!um)w=Math.min(1,w+dt*SKY.ra/(TREES.some(t=>Math.abs(t.x-o.x)<1&&Math.abs(t.z-o.z)<1)?40:13));else w=Math.max(0,w-dt/(dryFire(h)?5:in_?16:SKY.ra>.12?40:26));
  if(person&&w>.9&&!S.made.wet1&&o==me){S.made.wet1=1;toast(null,'You are wet through','A roof, a fire or a little sun dries you. An umbrella keeps you both dry.')}
  // a wet dog does what wet dogs do
  if(!person&&!o.by&&!(o.shk>0)&&w>.55&&(in_||SKY.ra<.1)&&o.hap<=0){o.shk=1.0;o.m=0;o.t=1.6;if(dist(o,me)<12)SFX.play('shake',.30*near_(o.x,o.z,12))}
  if(o.shk>0){o.shk-=dt;w=Math.max(0,w-dt*.75);o.v*=.7;if(Math.random()<dt*46){const a=Math.random()*TAU;bit('drop',o.x+Math.sin(a)*o.r*.7,o.y+o.r*1.5,o.z+Math.cos(a)*o.r*.7,Math.sin(a)*(1.4+Math.random()),.9+Math.random()*1.2,Math.cos(a)*(1.4+Math.random()),.5,.7)}}
  // drops that run off hems and hair
  if(w>.35&&Math.random()<dt*(person?3.2:1.4)*w&&dist(o,me)<12){const a=Math.random()*TAU,R=person?.15:o.r*.6;bit('drop',o.x+Math.sin(a)*R,o.y+(o.off||0)+(person?.35+Math.random()*.4:o.r*.7),o.z+Math.cos(a)*R,0,0,0,.45,.55)}o.wet=w}}
// ---------- the umbrella: one button, and you both have it up
function umbToggle(){if(!S.made.umbrella)return;S.made.umbN=(S.made.umbN||0)+1;SFX.play('cloth',.5);touch();umbButton()}
function umbButton(){const b=$('#um');if(!b)return;b.hidden=!(S&&S.made.umbrella);b.setAttribute('aria-pressed',umbOn());b.setAttribute('aria-label',umbOn()?'Close the umbrella':'Open the umbrella')}
let umW=null;
function umbrellas(dt){const on=S&&umbOn();if(on!==umW){if(umW!==null)SFX.play('cloth',.4);umW=on;umbButton()}
 const share_=HOLD&&dist(me,mate)<.75,lead=FOL||LEAD?mate:me;for(const o of[me,mate]){const busy=o.clm||HUG||o.has||o.seat&&o.seat.kind=='lie'||o.toilT>0||o.go&&o.petT>0||inHouse(o)||(o.wa||0)>.9||share_&&o!=lead;o.um=mx(o.um||0,on&&!busy?1:0,ease(dt,busy?14:9));if(o.um<.004)o.um=0;
  if(o.um>.6&&SKY.ra>.2){if(Math.random()<dt*15*SKY.ra&&o.umT){const a=Math.random()*TAU,r=Math.sqrt(Math.random())*.50;bit('drop',o.umT[0]+Math.sin(a)*r,o.umT[1]-.17*r*r*3,o.umT[2]+Math.cos(a)*r,Math.sin(a)*.8,.7+Math.random()*.6,Math.cos(a)*.8,.32,.55)}if(o==me&&Math.random()<dt*22*SKY.ra)hiss(1500+Math.random()*1300,2.6,.030,.026)}}}
function umbDraw(p){for(const o of[girl,boy]){if(!(o.um>0)||!o.bf)continue;const pair=HOLD&&dist(me,mate)<.75,sd=o.w.hold>.3&&(o.side||0)>0?-1:1,B_=sd>0?10:9,b=o.bf.subarray(B_*16,B_*16+16),h=[.183*sd,.545,.012],H=[0,1,2].map(r=>b[r]*h[0]+b[4+r]*h[1]+b[8+r]*h[2]+b[12+r]);
  let T=[.105*sd*(1-(pair?1:0)),1.40+(o.pdy||0)*1,.045+.05*cl((o.v||0)/3)];if(pair){const O=o==me?mate:me,dx=O.x-o.x,dz=O.z-o.z,c=Math.cos(o.a),s=Math.sin(o.a);T=[(c*dx-s*dz)*.26+H[0]*.30,1.52,(s*dx+c*dz)*.26+.06]}
  const sw=.022*Math.sin(time*2.3+o.id*9)+.05*SKY.gu*Math.sin(time*1.3);T[0]+=sw;const up=nrm([T[0]-H[0],T[1]-H[1],T[2]-H[2]]),x=nrm(crs(up,[0,0,1])),z=crs(x,up),u=o.um,op=(.13+.87*sm(.25,1,u))*(pair?1.34:1),L=(pair?1.02:.98)*(.75+.25*u),m=new Float32Array(IDf);
  // opening: the cloth spreads while the stick stays as it is
  m[0]=x[0]*op;m[1]=x[1]*op;m[2]=x[2]*op;m[4]=up[0]*L;m[5]=up[1]*L;m[6]=up[2]*L;m[8]=z[0]*op;m[9]=z[1]*op;m[10]=z[2]*op;m[12]=H[0];m[13]=H[1];m[14]=H[2];
  {const k=1.0*L,q=[H[0]+up[0]*k,H[1]+up[1]*k,H[2]+up[2]*k],c=Math.cos(o.a),s=Math.sin(o.a);o.umT=[o.x+(q[0]*c+q[2]*s)*o.s,o.y+q[1]*o.s,o.z+(q[2]*c-q[0]*s)*o.s]}
  one(p,o==girl?'umbrella':'umbrella2',[o.x,o.y,o.z,o.s,o.a,0,0,0],m,.93)}}
// ---------- rain that lands: a small crown where each drop meets something
BM.splash=(()=>{const V=[],I=[],n=9;for(let i=0;i<n;i++){const a=i/n*TAU,x=Math.cos(a),z=Math.sin(a),k=V.length;V.push([x*.052,.004,z*.052,0,1,0,.90,.95,.97,1,3],[x*.066,.005,z*.066,0,1,0,.90,.95,.97,1,3]);const j=(i+1)%n;I.push(i*2,i*2+1,j*2,j*2,i*2+1,j*2+1)}for(let i=0;i<5;i++){const a=i*1.257+.4,r=.050+.014*(i%2),h=.050+.026*((i*2)%3),k=V.length,x=Math.cos(a)*r,z=Math.sin(a)*r,w=.0085;V.push([x-w,h,z,0,1,0,.93,.97,.98,1,3],[x+w,h,z,0,1,0,.93,.97,.98,1,3],[x,h+w*1.3,z,0,1,0,.95,.98,.99,1,3],[x,h-w*1.8,z,0,1,0,.90,.95,.97,1,3]);I.push(k,k+1,k+2,k,k+3,k+1)}return build(V,I)})();
const SPL=[];function landing(dt){const want=SKY.ra>.06?Math.round(84*SKY.ra*(1+.5*SKY.st)):0;while(SPL.length<want)SPL.push({t:9,T:.1});if(SPL.length>want)SPL.length=want;const hm=inHouse(me),fx=cam.t[0]-cam.e[0],fz=cam.t[2]-cam.e[2],l=Math.hypot(fx,fz)||1;
 for(const s of SPL){s.t+=dt;if(s.t<s.T)continue;s.t=-Math.random()*.10;s.T=.22+Math.random()*.10;const a=Math.random()*TAU,r=Math.sqrt(Math.random())*6.2,x=cam.t[0]+fx/l*2.2+Math.sin(a)*r,z=cam.t[2]+fz/l*2.2+Math.cos(a)*r,h=houseAt(x,z);if(h&&(h==hm||h.q!='h')||onDeck(x,z)&&Math.hypot(x-MI[0],z-MI[1])<1.7){s.off=1;continue}s.off=0;s.x=x;s.z=z;s.y=h?roof(x,z):ground(x,z,me.y+2.4);s.s=.75+Math.random()*.7;s.a=a;if(s.y<WL&&!h){s.y=WL+.01;s.s*=1.3}
  // on your own shoulders and hair too
  if(Math.random()<.10&&!hm&&!umbOn()){const o=Math.random()<.5?me:mate,q=Math.random()*TAU;if(!roofed(o)){s.x=o.x+Math.sin(q)*.10;s.z=o.z+Math.cos(q)*.10;s.y=o.y+(o.off||0)+(o.pdy||0)+1.13*o.s;s.s=.55}}}}
const DR_=Array.from({length:460},()=>[Math.random(),Math.random(),Math.random(),.75+Math.random()*.5]);
BM.rain=(()=>{const V=[],I=[],w=.0034;V.push([-w,0,0,0,1,0,.86,.92,.96,1,3],[w,0,0,0,1,0,.86,.92,.96,1,3],[w*.4,.40,0,0,1,0,.80,.88,.95,1,3],[-w*.4,.40,0,0,1,0,.80,.88,.95,1,3]);I.push(0,1,2,0,2,3);return build(V,I)})();
function rainDraw(p){if(SKY.ra<.04)return;const cy=Math.atan2(cam.e[0]-cam.t[0],cam.e[2]-cam.t[2]),w=11,X=cam.e[0]*.35+cam.t[0]*.65,Z=cam.e[2]*.35+cam.t[2]*.65,Y=cam.t[1]-1.5,n=DR_.length*SKY.ra*(.62+.38*SKY.st)|0,H=5.4,hm=inHouse(me),sl=.10+.42*SKY.gu,vx=.912*sl,vz=.410*sl,L=[];
 for(let i=0;i<n;i++){const f=DR_[i],y=H-((f[2]*H+time*9.4*f[3])%H),x=X+(((f[0]*w+y*-vx-X)%w+w)%w)-w/2,z=Z+(((f[1]*w+y*-vz-Z)%w+w)%w)-w/2,d=Math.hypot(x-cam.e[0],z-cam.e[2]);if(d<1.5||hm&&houseAt(x,z)==hm)continue;L.push([x,Y+y,z,f[3]*(.8+.03*d),cy,0,0,d<2.6?20.5:0])}
 const m=new Float32Array(IDf);m[4]=-(vx*Math.cos(cy)-vz*Math.sin(cy));gl.uniformMatrix4fv(p.u.uB,false,m);setI(BM.rain,L,1);draw1(p,BM.rain,0);gl.uniformMatrix4fv(p.u.uB,false,IDf);
 const S_=SPL.filter(s=>!s.off&&s.t>0).map(s=>{const u=s.t/s.T;return[s.x,s.y+.004+.03*u,s.z,s.s*(.35+.95*Math.sqrt(u)),s.a,0,0,u>.55?20+(u-.55)*1.6:0]});if(S_.length){setI(BM.splash,S_,1);draw1(p,BM.splash,0)}}
// ---------- branches for the birds: on every second tree there are two of them, and only there do birds sit
const TWIG={tree:.26,cherry:.24,pine:.20};
function twigs(){for(const k in TWIG)place['twig_'+k]=[];for(const t of TREES){t.tw=null;if(!TWIG[t.k]||t.s<=.6||(t.f??1)<.95)continue;let h=7;for(const c of t.id)h=(h*31+c.charCodeAt(0))%99991;if(h%2)continue;const P=PERCH[t.k],a=t.e[4],c=Math.cos(a),s=Math.sin(a);t.tw=[0,1].map(j=>{const p=P[(h+j*(P.length>>1))%P.length],l=Math.hypot(p[0],p[2]),q=(l+TWIG[t.k])/l,X=p[0]*q,Z=p[2]*q,x=t.x+(X*c+Z*s)*t.s,z=t.z+(-X*s+Z*c)*t.s,y=t.y+(p[1]-.06)*t.s,r=[x,y,z,Math.min(1.15,.62+.25*t.s),Math.atan2(x-t.x,z-t.z),0,0,0];place['twig_'+t.k].push(r);return r})}}
// ---------- furniture on a steep slope stands level, on a footing of stone
const LEVEL={bench:'footL',table:'footS',stool:'footS',workbench:'footL',campfire:'footS',swing:'footL',birdbath:'footS',stonelamp:'footS',beehive:'footS',barrow:'footS',vane:'footS'};
function footing(o){const w=o.k=='swing'?.95:LEVEL[o.k]=='footL'?.60:.34,d=.34,L=[[w,d],[-w,d],[w,-d],[-w,-d],[0,0]].map(([u,v])=>hgt(...rotb(o.x,o.z,o.a,u,v))),hi=Math.max(...L),lo=Math.min(...L);return hi-lo>.17?hi+.012:null}
// ---------- the weathervane
function vaneActs(C){for(const p of place.vane){if(Math.hypot(p[0]-me.x,p[2]-me.z)>1.15||Math.abs(p[1]-me.y)>1)continue;const k=((SKY.wk||0)+1)%4;C.push([.05,['wind','Ask for '+WNAME[k],()=>{const T=Math.floor((Date.now()+(S.made.skip||0))/6e3),o=S.made.wx||0,O=Math.floor(o/10);S.made.wx=Math.max(T,O+(k<=o%10?1:0))*10+k;toil(.5);VT=time+3;tone(520,780,.3,.05,'triangle');toast('vane','The arrow turns',['The clouds move off.','Clouds are coming.','It smells of rain.','Something rumbles far away.'][k]);touch()}]]);return}}
let VT=0,vA=0;function skyDraw2(p){umbDraw(p);rainDraw(p);if(place.vane.length){vA=VT>time?vA+.35*(VT-time)/3:mx(vA,1.148+.35*Math.sin(time*.7)*(.3+WIND.v),.03);const L=place.vane.map(q=>[q[0],q[1]+1.66*q[3],q[2],q[3],vA,0,0,0]);setI(M.vaneT,L,1);draw1(p,M.vaneT,.8)}}

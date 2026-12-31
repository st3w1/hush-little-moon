// ------------------------------------------------------------------ who is here
const W0=()=>({air:0,land:0,pet:0,carry:0,hold:0,wave:0,hug:0,sit:0,wade:0,idle:0,climb:0,toil:0});
const girl={k:'girl',x:.45,z:6.3,a:Math.PI,s:1},boy={k:'boy',x:-.9,z:5.0,a:.6,s:1.05};for(const o of[girl,boy])Object.assign(o,{y:0,vx:0,vz:0,vy:0,v:0,ph:0,gr:1,w:W0(),still:0,r:.17,t:0});
const AN=[{k:'bird',n:'Pip',s:1,x:1.9,z:4.6,r:.20,v0:.6,low:1},{k:'bunny',n:'Clover',s:1,x:-3.6,z:5.2,r:.24,v0:.9,low:1},{k:'dog',n:'Biscuit',s:1,x:-1.9,z:6.0,r:.34,v0:1.3,low:.72},{k:'sheep',n:'Button',s:1.12,x:-4.9,z:1.4,r:.42,v0:.5,low:.22},{k:'duck',n:'Puddle',s:1,x:6.5,z:1.9,r:.26,v0:.45,low:1}];
AN.forEach((a,i)=>Object.assign(a,{a:.3*i,v:0,ph:i*1.7,hap:0,love:0,t:rnd()*3,hx:a.x,hz:a.z,y:0,rest:0,vy:0}));
// three wild birds that perch around the place and fly off if you run at them
const SPOT=[[2.98,.2],[3.0,-.9],[-9.0,1.4],[-3.9,9.8],[-5,9.95],[9.2,9],[2.55,-6.75],[4.7,-6.75],[6.85,-4.0],[-5.1,7.3],[-1.8,7.3],[13.6,-23.1],[2.2,-12.5],[.6,10.5],[-1.6,-1.0],[4.2,6.7],[6.75,7.18],[-6.6,-3.6],[1.0,1.2],[8.8,-21]];
const WILD=[0,3,8].map((i,n)=>({k:'bird',s:.72,x:SPOT[i][0],z:SPOT[i][1],a:n*2,v:0,ph:0,hap:0,t:n,y:0,rest:0,wild:1,r:.15}));
const ACT=[girl,boy,...AN,...WILD,sail];ACT.forEach((a,i)=>{a.id=.30+.045*i;a.w=a.w||W0()});
let me=girl,mate=boy,HOLD=0,HUG=null,LEAD=null;const me_=()=>me,mate_=()=>mate,SWING={};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),ad=(a,b)=>((a-b+Math.PI)%TAU+TAU)%TAU-Math.PI,ease=(d,k)=>1-Math.exp(-d*k);
const turn=(o,a,k)=>{o.a+=ad(a,o.a)*k},face=(o,x,z,k)=>turn(o,Math.atan2(x-o.x,z-o.z),k);
// ------------------------------------------------------------------ dust, drops and ripples
const disc=(n,r,c,ring)=>{const V=[],I=[];for(let i=0;i<n;i++){const a=i/n*TAU,x=Math.cos(a),y=Math.sin(a);if(ring){V.push([x*r,0,y*r,0,1,0,...c,1,3],[x*r*.90,0,y*r*.86,0,1,0,...c,1,3]);const j=(i+1)%n;I.push(i*2,i*2+1,j*2,j*2,i*2+1,j*2+1)}else{V.push([x*r,y*r,0,0,1,0,...c,1,3]);if(i>1)I.push(0,i-1,i)}}if(!ring)V.push([0,0,.001,0,1,0,...c,1,3]);return build(V,I)};
const BM={dust:disc(12,.034,[.80,.74,.62]),leaf:disc(4,.024,[.60,.70,.40]),drop:disc(7,.024,[.90,.96,.97]),ring:disc(26,.5,[.93,.97,.96],1)},BT=[];
const bit=(k,x,y,z,vx,vy,vz,T,s=1)=>{if(BT.length<140)BT.push({k,x,y,z,vx,vy,vz,t:0,T,s,q:Math.random()*6})};
function puff(o,n,k){for(let i=0;i<n;i++){const a=Math.random()*TAU,v=.5+Math.random()*.9;bit(k=='water'?'drop':k=='grass'&&i%2?'leaf':'dust',o.x+Math.sin(a)*.10,o.y+.04,o.z+Math.cos(a)*.10,Math.sin(a)*v,k=='water'?1.4+Math.random()*1.6:.5+Math.random()*.7,Math.cos(a)*v,k=='water'?.55:.42+Math.random()*.2,.7+Math.random()*.8)}}
const ripple=(x,z,s=1)=>bit('ring',x,WL+.012,z,0,0,0,1.1,s);
function bits(p){const L_={dust:[],leaf:[],drop:[],ring:[],star:[]},cy=Math.atan2(cam.e[0]-cam.t[0],cam.e[2]-cam.t[2]);for(const b of BT){const u=b.t/b.T;L_[b.k].push([b.x,b.y,b.z,b.k=='ring'?b.s*(.25+.95*Math.sqrt(u))*(u>.8?1:1):b.s*(b.k=='dust'?(.5+1.3*u)*(1-u*u):1-u*u*.6),b.k=='ring'?0:cy+(b.k=='leaf'?b.q+b.t*8:0),0,0,0])}for(const k in L_)if(L_[k].length){setI(BM[k],L_[k],1);draw1(p,BM[k],0)}}
function bitsT(dt){for(let i=BT.length;i--;){const b=BT[i];b.t+=dt;if(b.t>=b.T){BT.splice(i,1);continue}if(b.k=='ring')continue;b.vy-=(b.k=='star'?.4:b.k=='dust'?1.2:b.k=='leaf'?3:8)*dt;const f=Math.exp(-dt*(b.k=='dust'?4:1));b.vx*=f;b.vz*=f;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt}}
// ------------------------------------------------------------------ sound
let AC=null,OUT=null,NB=null,mute=false;try{mute=localStorage.farmMute=='1'}catch{}
const wake=()=>{try{if(!AC){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}AC=new(window.AudioContext||webkitAudioContext)();OUT=AC.createGain();OUT.gain.value=mute?0:1;OUT.connect(AC.destination);NB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  // a soft wind that breathes
  const n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),l=AC.createOscillator(),lg=AC.createGain();n.buffer=NB;n.loop=true;f.type='lowpass';f.frequency.value=420;g.gain.value=.020;l.frequency.value=.09;lg.gain.value=.011;l.connect(lg).connect(g.gain);n.connect(f).connect(g).connect(OUT);n.start();l.start()}
 if(AC.state!='running')AC.resume()}catch{}};
const tone=(f0,f1,d,g,ty='sine',at=0,vib=0)=>{if(!AC||AC.state!='running')return;const t=AC.currentTime+at,o=AC.createOscillator(),a=AC.createGain(),l=AC.createBiquadFilter();l.type='lowpass';l.frequency.value=2600;o.type=ty;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);if(vib){const v=AC.createOscillator(),k=AC.createGain();v.frequency.value=vib;k.gain.value=f0*.06;v.connect(k).connect(o.frequency);v.start(t);v.stop(t+d)}a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+.02);a.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(l).connect(a).connect(OUT);o.start(t);o.stop(t+d+.02)};
const hiss=(f,q,d,g,ty='bandpass')=>{if(!AC||AC.state!='running')return;const t=AC.currentTime,n=AC.createBufferSource(),b=AC.createBiquadFilter(),a=AC.createGain();n.buffer=NB;b.type=ty;b.frequency.value=f*(.88+Math.random()*.24);b.Q.value=q;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+.008);a.gain.exponentialRampToValueAtTime(.0006,t+d);n.connect(b).connect(a).connect(OUT);n.start(t,Math.random());n.stop(t+d+.02)};
const stepS=(k,v)=>k=='water'?hiss(900,1.2,.20,.10*v):k=='wood'?(tone(170,120,.07,.10*v,'triangle'),hiss(700,2,.05,.05*v)):k=='stone'?hiss(2100,1.6,.05,.075*v):k=='dirt'?hiss(1100,.9,.08,.075*v):hiss(3000,.7,.10,.050*v);
const say=k=>{if(k=='bird')for(let i=0;i<3;i++)tone(2300+i*260,3000-i*180,.10,.07,'sine',i*.13);else if(k=='duck')for(let i=0;i<2;i++)tone(420,300,.15,.08,'sawtooth',i*.19);else if(k=='dog'){tone(300,520,.11,.11,'triangle');tone(330,560,.12,.10,'triangle',.18)}else if(k=='sheep')tone(410,350,.55,.08,'sawtooth',0,9);else{tone(900,1250,.08,.06);tone(1100,1500,.08,.05,'sine',.1)}};
const chord=()=>[523,659,784,1047].forEach((f,i)=>tone(f,f*1.001,.9,.045,'sine',i*.11));
// ------------------------------------------------------------------ moving about
const G_=13.5;
function hop(o,vy){if(!o.gr)return;o.gr=0;o.vy=vy;o.y+=.02;o.w.land=0;const k=onWhat(o.x,o.z,o.y);puff(o,5,k);if(o==me||dist(o,me)<8){tone(300,520,.12,.045,'sine');stepS(k,.8)}}
const want0=(x,z)=>Math.hypot(x,z)<.1?17:11;
function stand(o){if(!o.seat)return;o.phi=0;o.sx_=o.sz_=0;const s=o.seat;o.seat=null;o.still=0;if(s.y-ground(s.x,s.z,s.y)>=-.05&&s.kind!='ground'){const q=s.kind=='swing'||s.kind=='hay'?.50:.36;o.x=s.x+Math.sin(s.a)*q;o.z=s.z+Math.cos(s.a)*q;o.y=ground(o.x,o.z,o.y+.1)}o.vx=o.vz=0}
// wx, wz: the way you want to go, in metres a second
function go(o,wx,wz,dt){if(o.clm){climbing(o,dt);return}const wa=o.gr&&dWat(o.x,o.z)<.25?cl((WL-hgt(o.x,o.z))/.42)*(o.y<WL):0;o.wa=mx(o.wa||0,wa,ease(dt,8));const k=1-.55*o.wa;wx*=k;wz*=k;const f=ease(dt,o.gr?want0(wx,wz):2.6);o.vx=mx(o.vx,wx,f);o.vz=mx(o.vz,wz,f);const want=Math.hypot(wx,wz),px=o.x,pz=o.z;
 if(want>.15)turn(o,Math.atan2(wx,wz),ease(dt,o.gr?11:5));
 o.x+=o.vx*dt;o.z+=o.vz*dt;o.bump=0;const lean=push(o,o.r,o.gr?STEP:.06);
 // walking into a low wall or rock: hop up on it
 if(lean&&o.gr&&want>.6&&!o.has&&lean.kind!='back'&&lean.kind!='swing'){const nx=Math.sin(o.a),nz=Math.cos(o.a);o.push=inB(lean,o.x+nx*.32,o.z+nz*.32,.04)?(o.push||0)+dt:0;const up=lean.top-o.y;if(up<.62?o.push>.10:o.push>.22){o.push=0;if(up<.62)hop(o,Math.sqrt(2*G_*(up+.15)));else{const fx=Math.sin(o.a),fz=Math.cos(o.a);o.clm={t:0,T:.42+up*.32,y0:o.y,y1:lean.top,x0:o.x,z0:o.z,x1:o.x+fx*.40,z1:o.z+fz*.40};o.vx=o.vz=0;tone(260,390,.14,.04)}}}else o.push=0;
 const g=ground(o.x,o.z,o.y),was=o.y;
 if(o.gr){if(g<o.y-.27){o.gr=0;o.vy=0}else o.y=g}
 if(!o.gr){o.vy-=G_*dt;o.y+=o.vy*dt;if(o.vy<=0&&o.y<=g){const im=-o.vy;o.y=g;o.gr=1;o.vy=0;if(im>1.6){o.w.land=cl(im/5,.3,1);const k=onWhat(o.x,o.z,o.y);puff(o,k=='water'?16:7+im*1.5|0,k);const mu=PL.find(P=>P.kind=='mushroom'&&Math.abs(P.top-o.y)<.03&&inB(P,o.x,o.z,.05));if(mu&&im>1.8){o.gr=0;o.vy=Math.min(7.2,im*.55+3.6);o.w.land=.5;tone(190,520,.24,.10,'sine');tone(380,780,.18,.04,'sine',.03);o.bnc=(o.bnc||0)+1}
  else if(k=='water'){ripple(o.x,o.z,1.5);hiss(700,.8,.45,.16)}else{tone(130,70,.10,.10,'sine');stepS(k,1.3)}}}}
 // small steps up and down are smoothed for the eye
 o.off=mx((o.off||0)+(o.gr?was-o.y:0),0,ease(dt,14));if(Math.abs(o.off)>.4)o.off=0;
 const real=Math.hypot(o.x-px,o.z-pz)/Math.max(dt,.001);o.v=mx(o.v,o.gr?Math.min(real,5):0,ease(dt,12));const rn=sm(2.1,3.4,o.v),old=o.ph;o.ph+=TAU*o.v*dt/mx(.92,1.95,rn);
 if(o.gr&&o.v>.5&&Math.floor(old/Math.PI+.5)!=Math.floor(o.ph/Math.PI+.5)){const k=onWhat(o.x,o.z,o.y),near=o==me?1:cl(1-dist(o,me)/9)*.55;stepS(k,(.55+.6*rn)*near);if(k=='water'){ripple(o.x,o.z,.8);puff(o,3+rn*4|0,k)}else if(rn>.5)puff(o,2,k)}
 o.still=want<.1&&o.v<.2&&o.gr?o.still+dt:0}
// up something taller than a hop: hands first, then the rest
function climbing(o,dt){const c=o.clm;c.t+=dt;const u=Math.min(1,c.t/c.T),r=sm(0,.78,u),f=sm(.55,1,u);o.y=mx(c.y0,c.y1,r);o.x=mx(c.x0,c.x1,f);o.z=mx(c.z0,c.z1,f);o.gr=1;o.v=0;o.still=0;if(u>=1){o.clm=null;o.y=c.y1;o.w.land=.25;stepS(onWhat(o.x,o.z,o.y),1)}}
// where could you sit from here?
function seatFor(o){let b=null,q=1.05;for(const P of PL){if(!P.sit||P.top-o.y<.12||P.top-o.y>.62||PL.some(q=>q!=P&&q.kind!='back'&&q.base>=P.top-.05&&q.base<P.top+.5&&inB(q,P.x,P.z,-.05)))continue;const dx=o.x-P.x,dz=o.z-P.z,u=dx*P.c-dz*P.s,v=dx*P.s+dz*P.c;if(P.kind=='bench'&&v<-.15)continue;const d=Math.hypot(Math.max(0,Math.abs(u)-P.hw),Math.max(0,Math.abs(v)-P.hd));if(d>.55||d>q)continue;q=d;const sg=P.kind=='bench'?1:Math.sign(v||1),lu=P.kind=='rock'||P.kind=='stool'?0:P.kind=='bench'||P.kind=='swing'?Math.sign(u||1)*(P.kind=='swing'?.235:.27):P.kind=='hay'?cl(u,-.22,.22):cl(u,-.40,.40),lv=P.kind=='bench'?.03:P.kind=='rock'?P.hd*.35*sg:P.kind=='hay'?.10*sg:P.kind=='stool'||P.kind=='swing'?0:.02*sg,at=l=>rotb(P.x,P.z,P.a,l,lv),A=at(lu),B=at(P.kind=='bench'||P.kind=='swing'?-lu:P.kind=='hay'?(lu>0?-.2:.2):lu>0?lu-.46:lu+.46);b={x:A[0],z:A[1],y:P.top,a:P.a+(sg>0?0:Math.PI),kind:P.kind,id:P.id,mate:P.kind=='rock'||P.kind=='stool'?null:{id:P.id,x:B[0],z:B[1],y:P.top,a:P.a+(sg>0?0:Math.PI),kind:P.kind}}}
 if(b)return b;
 // the water's edge, feet in
 const w=dWat(o.x,o.z);if(w>.05&&w<1.15&&onBr(o.x,o.z)<-.5&&o.y<.4){const e=.05,gx=dWat(o.x+e,o.z)-dWat(o.x-e,o.z),gz=dWat(o.x,o.z+e)-dWat(o.x,o.z-e),l=Math.hypot(gx,gz)||1,nx=gx/l,nz=gz/l,m=.25-w,x=o.x+nx*m,z=o.z+nz*m,a=Math.atan2(-nx,-nz),mk_=s=>{const X=x+Math.cos(a)*.46*s,Z=z-Math.sin(a)*.46*s;return{x:X,z:Z,y:hgt(X,Z)+.02,a,kind:'shore'}};return{x,z,y:hgt(x,z)+.02,a,kind:'shore',mate:mk_(1)}}
 return null}
const seatHere=o=>{const y=o.y,a=o.a,s=e=>({x:o.x+Math.cos(a)*.50*e,z:o.z-Math.sin(a)*.50*e,y,a,kind:'ground'});return{x:o.x,z:o.z,y,a,kind:'ground',mate:s(1)}};
function sit(o,s){o.seat=s;o.sitT=0;o.vx=o.vz=0;o.go=null;if(HOLD)HOLD=0}
function seated(o,dt){const s=o.seat,k=ease(dt,9);o.sitT+=dt;o.x=mx(o.x,s.x,k);o.z=mx(o.z,s.z,k);turn(o,s.a,k);const fx=s.x+Math.sin(s.a)*.27,fz=s.z+Math.cos(s.a)*.27;o.y=mx(o.y,s.kind=='ground'?s.y:s.kind=='shore'?s.y-.32:Math.min(ground(fx,fz,o.y),s.y-.05),k);o.v*=1-k;o.gr=1;o.off=0;o.still+=dt;if(s.kind=='swing'){const f=SWING[s.id]||0;o.phi=mx(o.phi||0,f,k);const R=1.22;o.x+=0;o.sx_=Math.sin(s.a)*R*Math.sin(f);o.sz_=Math.cos(s.a)*R*Math.sin(f);o.off=R*(1-Math.cos(f))}if(s.kind=='shore'&&Math.random()<dt*.8)ripple(s.x+Math.sin(s.a)*.36+(Math.random()-.5)*.2,s.z+Math.cos(s.a)*.36,.5)}
// ------------------------------------------------------------------ petting, carrying, hugging
const proj=w=>{const m=cam.VP,x=m[0]*w[0]+m[4]*w[1]+m[8]*w[2]+m[12],y=m[1]*w[0]+m[5]*w[1]+m[9]*w[2]+m[13],q=m[3]*w[0]+m[7]*w[1]+m[11]*w[2]+m[15];return q<.1?null:[(x/q*.5+.5)*cv.clientWidth,(.5-y/q*.5)*cv.clientHeight,q]};
const heart=(x,y,z)=>{const p=proj([x,y,z]);if(!p)return;const e=document.createElement('i');e.className='ht';e.style.left=p[0]+(Math.random()-.5)*46+'px';e.style.top=p[1]+'px';e.style.setProperty('--d',(Math.random()-.5)*50+'px');$('#fx').append(e);setTimeout(()=>e.remove(),1300)};
const hearts=(a,n)=>{for(let i=0;i<n;i++)setTimeout(()=>heart(a.x,a.y+(a.r||.3)*1.9+(a.k=='girl'||a.k=='boy'?1.0:0),a.z),i*150)};
function pet(a){if(HUG)return;if(HOLD)HOLD=0;stand(me);me.go=a;me.goT=0}
function petting(o,a,dt){face(o,a.x,a.z,ease(dt,9));o.low=a.low;const was=a.hap;a.hap=Math.max(a.hap,.5);a.v*=.8;a.m=0;face(a,o.x,o.z,ease(dt,3));o.petT=(o.petT||0)+dt;if(was<=0){say(a.k);hearts(a,3)}if(Math.random()<dt*1.5)hearts(a,1);if(o.petT>2.6){o.go=null;o.petT=0;a.hap=1.6;loved(a,1)}}
function carry(a){me.go=null;me.has=a;a.by=me;a.rest=0;a.hap=1.2;say(a.k);hearts(a,2)}
function putDown(){const a=me.has;if(!a)return;me.has=null;a.by=null;a.x=me.x+Math.sin(me.a)*.42;a.z=me.z+Math.cos(me.a)*.42;a.y=ground(a.x,a.z,me.y);a.t=2;a.m=0;a.hx=a.x;a.hz=a.z;hearts(a,1)}
function hug(){if(HUG)return;if(me.has)putDown();stand(me);stand(mate);HOLD=0;me.go=mate.go=null;HUG={p:0,t:0}}
function hugging(dt){const A=me,B=mate,H=HUG;H.t+=dt;if(H.p==0){const d=dist(A,B);face(A,B.x,B.z,ease(dt,8));if(d>.62){const dx=(A.x-B.x)/d,dz=(A.z-B.z)/d,v=d>2.2?3.4:1.5;go(B,dx*v,dz*v,dt);go(A,d<1.6?-dx*.7:0,d<1.6?-dz*.7:0,dt);if(H.t>7)HUG=null;return}if(!A.gr||!B.gr){go(A,0,0,dt);go(B,0,0,dt);return}H.p=1;H.t=0;H.x=(A.x+B.x)/2;H.z=(A.z+B.z)/2;H.a=Math.atan2(B.x-A.x,B.z-A.z)}
 if(H.p==1){const k=ease(dt,7),f=.142,l=.072,ca=Math.cos(H.a),sa=Math.sin(H.a);for(const[o,s]of[[A,-1],[B,1]]){o.x=mx(o.x,H.x+sa*f*s+ca*l*s,k);o.z=mx(o.z,H.z+ca*f*s-sa*l*s,k);turn(o,H.a+(s>0?Math.PI:0),k);o.v*=1-k;o.y=mx(o.y,ground(o.x,o.z,o.y),k);o.hap=.3;o.hs=1;o.ph=0}
  if(!H.s&&H.t>.45){H.s=1;chord();for(let i=0;i<6;i++)setTimeout(()=>heart(H.x,A.y+1.35,H.z),i*260)}if(H.t>3.6||(H.t>.8&&H.out)){H.p=2;H.t=0}return}
 // step back again
 const ca=Math.cos(H.a),sa=Math.sin(H.a);go(A,-sa*.8,-ca*.8,dt);go(B,sa*.8,ca*.8,dt);face(A,B.x,B.z,.4);face(B,A.x,A.z,.4);if(H.t>.38)HUG=null}
// ------------------------------------------------------------------ the other one
function walkTo(o,x,z,stop,dt,fast){const dx=x-o.x,dz=z-o.z,d=Math.hypot(dx,dz);if(d<stop){go(o,0,0,dt);return true}let v=fast||(d>3.2?3.7:1.55);v=Math.min(v,.5+d*2.2);let ux=dx/d,uz=dz/d;if(o.bump&&o.v<.5*v)o.stk=(o.stk||0)+dt;else o.stk=Math.max(0,(o.stk||0)-dt*.5);if(o.stk>.35){o.side_=o.side_||(Math.random()<.5?1:-1);const q=o.side_;[ux,uz]=[ux*.25+uz*q,uz*.25-ux*q];if(o.stk>2){o.stk=.36;o.side_*=-1}}else o.side_=0;go(o,ux*v,uz*v,dt);return false}
function other(dt){const o=mate,d=dist(o,me);
 if(o.seat){if(me.seat&&me.seat.kind){seated(o,dt);return}if((o.up=(o.up||0)+dt)<.5){seated(o,dt);return}stand(o)}o.up=0;
 if(me.seat&&me.sitT>.7){const s=me.seat.mate;if(s&&Math.hypot(s.x-o.x,s.z-o.z)<9){const fx=s.kind=='ground'?s.x:s.x+Math.sin(s.a)*.42,fz=s.kind=='ground'?s.z:s.z+Math.cos(s.a)*.42;if(s.kind=='shore'?walkTo(o,s.x,s.z,.24,dt):walkTo(o,fx,fz,.22,dt)||Math.hypot(s.x-o.x,s.z-o.z)<.45){sit(o,{...s});o.still=0}return}}
 if(d>16){const a=yaw+(Math.random()-.5);o.x=me.x+Math.sin(a)*7;o.z=me.z+Math.cos(a)*7;o.y=ground(o.x,o.z)}
 o.t-=dt;if(d>2.7||o.chase){o.chase=d>1.55;walkTo(o,me.x,me.z,1.5,dt,me.v>2.4&&d>1.9?Math.max(3.4,me.v*1.06):0);return}
 if(o.t<0){o.t=2.5+Math.random()*4;o.m=me.v<.4&&me.still<12&&Math.random()<.4;const q=Math.random()*TAU;o.tx=me.x+Math.sin(q)*1.15;o.tz=me.z+Math.cos(q)*1.15;if(!o.m&&Math.random()<.35)o.wv=1.7}
 if(o.m){if(walkTo(o,o.tx,o.tz,.25,dt)||(o.stk||0)>1)o.m=0}else{go(o,0,0,dt);if(o.still>.4)face(o,me.x,me.z,ease(dt,3))}
 if(d<.62&&!o.m){const k=(.62-d)*ease(dt,6)/(d||.1);o.x+=(o.x-me.x)*k;o.z+=(o.z-me.z)*k;push(o,o.r)}}
function together(dt){// hand in hand: one leads, the other comes along
 const me=LEAD?mate_():me_(),o=LEAD?me_():mate_(),s=LEAD?-HOLD:HOLD,D=.405,tx=me.x+Math.cos(me.a)*D*s,tz=me.z-Math.sin(me.a)*D*s,px=o.x,pz=o.z,far=Math.hypot(tx-o.x,tz-o.z),k=Math.min(ease(dt,me.v>.3?18:9),(me.v+3.2)*dt/Math.max(far,.001));if(me.gr==0&&o.gr&&me.vy>2)hop(o,me.vy);o.x=mx(o.x,tx,k);o.z=mx(o.z,tz,k);push(o,o.r*.8,o.gr?STEP:.06);const vx=(o.x-px)/dt,vz=(o.z-pz)/dt,x=o.x,z=o.z;turn(o,me.a,ease(dt,14));const a=o.a;go(o,0,0,dt);o.x=x;o.z=z;o.a=a;o.vx=vx;o.vz=vz;o.v=me.v;o.ph=me.ph+Math.PI;o.still=0;o.y=o.gr?ground(x,z,o.y):o.y;o.far=dist(o,me)>.85?(o.far||0)+dt:0;if(o.far>1.3){HOLD=0;LEAD=null;o.far=0}}
// ------------------------------------------------------------------ animals
const awet=(x,z)=>dWat(x,z)<.18&&onBr(x,z)<-.5;
function step1(a,x,z,sp,dt){const dx=x-a.x,dz=z-a.z,l=Math.hypot(dx,dz)||1;turn(a,Math.atan2(dx,dz),ease(dt,8));const px=a.x,pz=a.z;a.x+=dx/l*sp*dt;a.z+=dz/l*sp*dt;if(a.k!='duck'&&awet(a.x,a.z)){a.x=px;a.z=pz;a.m=0}a.y=a.y||0;push(a,a.r*.55,.15);a.v=mx(a.v,cl(sp/1.1,.35,1.15),ease(dt,9));a.ph+=dt*(5+sp*5.2);if(Math.hypot(a.x-px,a.z-pz)<sp*dt*.25)a.stk=(a.stk||0)+dt;else a.stk=0;if(a.stk>.6){a.m=0;a.stk=0}}
function fly(a,x,z,y){const d=Math.hypot(x-a.x,z-a.z);a.air={t:0,T:.55+d*.17,x0:a.x,y0:a.y,z0:a.z,x,y,z,h:.5+d*.16};a.rest=0;a.m=0}
function flying(a,dt){const f=a.air;f.t+=dt;const u=Math.min(1,f.t/f.T),e=u*u*(3-2*u);a.x=mx(f.x0,f.x,e);a.z=mx(f.z0,f.z,e);a.y=mx(f.y0,f.y,e)+f.h*Math.sin(Math.PI*Math.min(1,u*1.05))*(u<.95?1:.6);turn(a,Math.atan2(f.x-f.x0,f.z-f.z0),ease(dt,9));a.v=0;if(u>=1){a.air=null;a.y=f.y;a.t=1.5}}
const top=(x,z)=>{let g=Math.max(hgt(x,z),onBr(x,z));for(const P of PL)if(P.kind!='house'&&inB(P,x,z,.02))g=Math.max(g,P.kind=='fence'?P.top+.13:P.top);return g};
function flee(a){let b=null,q=-1;for(const s of SPOT){const d=Math.hypot(s[0]-me.x,s[1]-me.z);if(d<3.5||WILD.some(w=>w!=a&&Math.hypot((w.air?w.air.x:w.x)-s[0],(w.air?w.air.z:w.z)-s[1])<1))continue;const v=Math.random()*6-Math.hypot(s[0]-a.x,s[1]-a.z)*.5;if(!b||v>q){q=v;b=s}}if(b){fly(a,b[0],b[1],top(b[0],b[1]));if(dist(a,me)<9){hiss(1500,1,.22,.05);tone(2600,3100,.08,.04)}}}
function beasts(dt){const run=Math.max(me.v,dist(me,mate)<6?mate.v:0)>2.5,sitting=me.seat&&me.sitT>4&&me.seat.kind;
 AN.forEach((a,i)=>{a.hap=Math.max(0,a.hap-dt);if(a.by){const o=a.by,c=Math.cos(o.a),s=Math.sin(o.a);a.rest=1;a.v=0;a.hap=Math.max(a.hap,time%5<1.4?.1:0);if(a.k=='bird'){a.x=o.x-s*.02;a.z=o.z-c*.02;a.y=o.y+(o.off||0)+1.195*o.s+(o.pdy||0);a.a=o.a}else{const f=.205,u=.455+(o.pdy||0);a.x=o.x+s*f;a.z=o.z+c*f;a.y=o.y+(o.off||0)+u;a.a=o.a+.5}return}
  if(a.air){flying(a,dt);return}
  const wet=a.k=='duck'&&dWat(a.x,a.z)<-.1;a.sw=wet;const d=dist(a,me);
  if(me.go==a&&d<1.6){a.v*=.8;a.rest=Math.max(0,a.rest-dt*3)}
  // sit still for a while and they come to you
  else if(sitting&&a.k!='duck'&&d<13&&me.sitT>4+i*1.6){const an=me.a+[-.75,-1.35,.95,2.3][i],R=[.46,.62,.78,1.15][i],x=me.x+Math.sin(an)*R,z=me.z+Math.cos(an)*R,l=Math.hypot(x-a.x,z-a.z),okp=!awet(x,z);if(okp&&l>.16&&!(a.setl&&l<.6)){a.rest=Math.max(0,a.rest-dt*3);if(a.k=='bird'&&l>2.5)fly(a,x,z,ground(x,z,me.y));else step1(a,x,z,Math.min(a.v0*2.2,.4+l*1.4),dt)}else{if(!a.setl){a.setl=1;if(okp){a.hap=1.4;hearts(a,1)}}a.v*=.85;a.rest=Math.min(1,a.rest+dt*1.2);face(a,me.x+Math.sin(me.a)*.8,me.z+Math.cos(me.a)*.8,ease(dt,1.6))}}
  else{a.setl=0;if(!sitting||a.k=='duck')a.rest=Math.max(0,a.rest-dt*1.5);
   if((a.k=='bird'||a.k=='bunny')&&run&&d<2.1&&a.hap<=0&&!(a.sc>0)){a.sc=2.5;const q=Math.atan2(a.x-me.x,a.z-me.z)+(Math.random()-.5);let x=a.x+Math.sin(q)*3,z=a.z+Math.cos(q)*3;if(awet(x,z)){x=a.hx;z=a.hz}if(a.k=='bird'){fly(a,x,z,ground(x,z,.3));hiss(1500,1,.2,.05)}else{a.tx=x;a.tz=z;a.m=1;a.t=1.4;a.fast=3.1}}
   a.sc=(a.sc||0)-dt;a.t-=dt;
   if(a.k=='dog'&&me.v>2.2&&d<9&&d>1.3){step1(a,me.x+Math.cos(me.a)*.9*(HOLD<0?1:-1)*(HOLD?1:1),me.z-Math.sin(me.a)*.9*(HOLD<0?1:-1),Math.min(4.6,me.v*.75+d*.8),dt);a.m=0;a.t=1}
   else if(a.t<0){a.t=1.6+Math.random()*3.6;a.m=Math.random()<.55;a.fast=0;a.act=!a.m&&Math.random()<.6?1:0;const q=Math.random()*TAU,r=a.k=='duck'?1.1:2,f=a.k=='dog'?me:{x:a.hx,z:a.hz};a.tx=f.x+Math.sin(q)*r;a.tz=f.z+Math.cos(q)*r}
   else if(a.m&&Math.hypot(a.tx-a.x,a.tz-a.z)>.18&&!(a.k=='duck'&&dWat(a.tx,a.tz)>-.4)){step1(a,a.tx,a.tz,a.fast||a.v0*(a.k=='dog'&&d>3?2.2:1),dt);if(wet&&Math.random()<dt*1.2)ripple(a.x,a.z,.7);if(wet)a.v=0}else{a.m=0;a.v=mx(a.v,0,ease(dt,9))}}
  a.y=a.sw?WL:mx(a.y,a.k=='bird'?ground(a.x,a.z,a.y+.2):ground(a.x,a.z,a.y),ease(dt,18))});
 for(const a of WILD){a.hap=0;if(a.air){flying(a,dt);continue}const d=dist(a,me);a.t-=dt;if((d<2.6&&run)||d<.8||dist(a,mate)<.5)flee(a);else if(a.t<0){a.t=1+Math.random()*3;a.act=Math.random()<.6?1:0;if(Math.random()<.5)a.a+=(Math.random()-.5)*2;if(Math.random()<.04)flee(a);if(d<7&&Math.random()<.10)say('bird')}a.y=a.y||top(a.x,a.z)}}
// ------------------------------------------------------------------ what you can do right now
let ACTS=[null,null],akey='',HELD=null;
const IC={pet:'<path d="M7 13V7.5a1.5 1.5 0 0 1 3 0V12m0-5.500a1.500 1.500 0 0 1 3 0V12m0-4.500a1.500 1.500 0 0 1 3 0V13m0-3a1.500 1.500 0 0 1 3 0v5c0 3.500-2.500 6-6 6-3 0-4.500-1.300-6-4l-2.300-3.800c-.8-1.400 1-2.600 2-1.400z"/>',hug:'<path d="M12 20s-7-4.300-7-9.500C5 7.700 7 6 9 6c1.400 0 2.400.8 3 2 .6-1.200 1.600-2 3-2 2 0 4 1.700 4 4.500C19 15.700 12 20 12 20z"/>',hold:'<path d="M8 4a2 2 0 1 1 0 .01M16 4a2 2 0 1 1 0 .01M8 9v5l-2 6M8 14l2 6M16 9v5l-2 6M16 14l2 6M8 10l4 3 4-3M8 10l-3 4M16 10l3 4"/>',sit:'<path d="M9 4.500a2 2 0 1 1 0 .01M9 9v6h6l1.500 5M9 11.500h5M5 9v8h6"/>',up:'<path d="M12 19V6M6.500 11.500 12 6l5.500 5.500"/>',stand:'<path d="M12 4.500a2 2 0 1 1 0 .01M12 9v6l-2.500 6M12 15l2.500 6M12 10.500l-4 3M12 10.500l4 3"/>',carry:'<path d="M4 13c0 4.500 3.500 7 8 7s8-2.500 8-7M8 11a4 4 0 0 1 8 0c0 2.500-1.800 4-4 4s-4-1.500-4-4z"/>',plant:'<path d="M12 20v-8M12 12c0-4-2.500-6-7-6 0 4 2.500 6 7 6zM12 14c0-3 2-5 6-5 0 3.500-2 5-6 5z"/>',water:'<path d="M12 4c3.500 4.500 5.500 7 5.500 10a5.500 5.500 0 0 1-11 0C6.500 11 8.500 8.500 12 4z"/>',pick:'<path d="M5 11h14l-1.500 8h-11zM8 11c0-4 1.500-6 4-6s4 2 4 6"/>',look:'<path d="M12 4l1.800 6.200L20 12l-6.200 1.800L12 20l-1.800-6.200L4 12l6.200-1.800z"/>',turn:'<path d="M18.500 12a6.500 6.500 0 1 1-2-4.700M17 3.500V7.500h-4"/>',put:'<path d="M12 4v10M7.500 9.500 12 14l4.500-4.500M5 19h14"/>',move:'<path d="M12 4v16M4 12h16M12 4l-2.500 2.500M12 4l2.500 2.500M12 20l-2.500-2.500M12 20l2.500-2.500M4 12l2.500-2.500M4 12l2.500 2.500M20 12l-2.500-2.500M20 12l-2.500 2.500"/>',lead:'<path d="M4 18c3 0 3-6 7-6s4-6 8-6M15.500 3.500 19 6l-2.500 3.500"/>',feed:'<path d="M5 12h14a7 7 0 0 1-14 0zM9 9c0-2 1-3 3-3M13 9c0-1.500.8-2.500 2.500-3"/>',bag:'<path d="M6 9h12l1 11H5zM9 9V7a3 3 0 0 1 6 0v2"/>',x:'<path d="M7 7l10 10M17 7L7 17"/>',swap:'<path d="M5 9h13l-3.500-3.500M19 15H6l3.500 3.500"/>',snd:'<path d="M5 10v4h3l4 3.500v-11L8 10zM15.500 9.500a3.500 3.500 0 0 1 0 5M18 7a7 7 0 0 1 0 10"/>',mut:'<path d="M5 10v4h3l4 3.500v-11L8 10zM16 10l4 4M20 10l-4 4"/>',full:'<path d="M5 9V5h4M15 5h4v4M19 15v4h-4M9 19H5v-4"/>'};
const ic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
function grab(){if(HOLD||HUG)return;stand(mate);const c=Math.cos(me.a)*(mate.x-me.x)-Math.sin(me.a)*(mate.z-me.z);HOLD=c>=0?1:-1;tone(660,880,.18,.05);hearts(mate,1);mate.wv=0}
const doIt=i=>{wake();const a=ACTS[i];if(a&&a[2]&&!HUG&&!me.clm)a[2]()};
const jump=()=>{wake();if(HUG||me.clm)return;if(me.seat){stand(me);return}LEAD=null;me.go=null;if(me.gr)hop(me,4.35)};
// ------------------------------------------------------------------ hands on the screen
const keys={},JS={id:null,x:0,y:0},DR={id:null};let yaw=0,pit=.13,zoom=1,drag=0,snap=1,Q=1,used=0;
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();if(e.repeat)return;keys[k]=1;if(k==' ')jump();if(k=='e'||k=='enter'&&document.activeElement==document.body)doIt(0);if(k=='q')doIt(1)});addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
const xy=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
const hit=(x,y)=>{let b=null,q=1e9;for(const a of[...AN,mate]){const p=proj([a.x,a.y+(a==mate?.7:a.r*.8),a.z]);if(!p)continue;const R=Math.max(26,(a==mate?.55:a.r*1.1)/p[2]/Math.tan(cam.f/2)*cv.clientHeight/2);if(Math.hypot(p[0]-x,p[1]-y)<R&&p[2]<q){q=p[2];b=a}}return b};
cv.addEventListener('pointerdown',e=>{wake();try{cv.setPointerCapture(e.pointerId)}catch{}const[x,y]=xy(e);if(e.pointerType!='mouse'&&x<cv.clientWidth*.46&&JS.id==null){JS.id=e.pointerId;JS.ox=cl(x,58,1e4);JS.oy=cl(y,58,cv.clientHeight-58);JS.x=JS.y=0;JS.t=time;JS.sx=x;JS.sy=y;const j=$('#joy');j.hidden=false;j.style.transform=`translate(${JS.ox-54}px,${JS.oy-54}px)`;$('#joy i').style.transform='';return}if(DR.id==null){DR.id=e.pointerId;DR.x=DR.sx=x;DR.y=DR.sy=y;DR.t=time;DR.far=0}});
cv.addEventListener('pointermove',e=>{const[x,y]=xy(e);if(e.pointerId==JS.id){let dx=x-JS.ox,dy=y-JS.oy,l=Math.hypot(dx,dy),k=l>50?50/l:1;dx*=k;dy*=k;l=Math.min(1,l/50);JS.x=dx/50;JS.y=dy/50;$('#joy i').style.transform=`translate(${dx}px,${dy}px)`;if(l>.3)used=1}else if(e.pointerId==DR.id){const dx=x-DR.x,dy=y-DR.y;DR.far+=Math.hypot(dx,dy);yaw-=dx*.0058;pit=cl(pit+dy*.0038,-.06,.95);drag=1.6;DR.x=x;DR.y=y}});
const up_=e=>{const[x,y]=xy(e);if(e.pointerId==JS.id){if(time-JS.t<.28&&Math.hypot(x-JS.sx,y-JS.sy)<9)tap(x,y);JS.id=null;JS.x=JS.y=0;$('#joy').hidden=true}if(e.pointerId==DR.id){if(time-DR.t<.35&&DR.far<9)tap(x,y);DR.id=null}};cv.addEventListener('pointerup',up_);cv.addEventListener('pointercancel',up_);
function tap(x,y){const a=hit(x,y);if(!a||me.has||HUG)return;if(a==mate)hug();else if(!a.air)pet(a)}
cv.addEventListener('wheel',e=>{e.preventDefault();zoom=cl(zoom*(1+e.deltaY*.001),.55,1.8)},{passive:false});for(const k of['gesturestart','dblclick','contextmenu'])document.addEventListener(k,e=>e.preventDefault());
// ------------------------------------------------------------------ every moment
function you(dt){let x=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+JS.x,y=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)+JS.y;const l=Math.hypot(x,y),o=me;let m=l<.16?0:Math.min(1,l);if(keys.shift)m*=.5;
 if(HUG){if(m>.4&&HUG.p==1)HUG.out=1;if(m>.4&&HUG.p==0&&HUG.t>.4)HUG=null;else{hugging(dt);return}}
 if(o.seat){if(m>.35&&o.sitT>.4)stand(o);else{seated(o,dt);return}}
 if(LEAD){if(m>.45||!HOLD)LEAD=null;else{leading(dt);return}}
 if(o.toilT>0){o.toilT-=dt;go(o,0,0,dt);if(m>.5&&o.toilT<.18)o.toilT=0;return}
 if(m>0){o.go=null;o.petT=0;const top_=o.has?3.0:HOLD?3.5:4.1,v=m<.62?mx(.5,1.65,m/.62):mx(1.65,top_,(m-.62)/.38),c=Math.cos(yaw),s=Math.sin(yaw);x/=l;y/=l;go(o,(x*c+y*s)*v,(-x*s+y*c)*v,dt);yaw-=x*dt*.62*Math.min(1,v/2)*(drag>0?0:1);if(o.still==0)used=1}
 else if(o.go){const a=o.go,d=dist(a,o),R=a.r+.34;o.goT+=dt;if(a.sw&&d<1.6||d<R){go(o,0,0,dt);petting(o,a,dt)}else if(o.goT>7||a.air){o.go=null;go(o,0,0,dt)}else walkTo(o,a.x,a.z,R*.9,dt,d>2.5?3.4:1.7)}
 else go(o,0,0,dt)}
function weights(o,dt){const w=o.w,e=(k,v,s)=>{w[k]=mx(w[k],v,ease(dt,s))};e('air',o.gr?0:1,o.gr?16:14);w.land=Math.max(0,w.land-dt*4.6);const pt=o==me&&o.go&&o.petT>0;e('pet',pt?1:0,7);e('carry',o.has?1:0,8);e('hold',HOLD&&dist(me,mate)<.62?1:0,8);o.side=o==me?HOLD:-HOLD;o.wv=Math.max(0,(o.wv||0)-dt);e('wave',o.wv>0&&o.v<.5&&!HOLD&&!o.seat&&!HUG?1:0,7);e('hug',HUG&&HUG.p==1&&HUG.t>.12?1:0,6);e('sit',o.seat?1:0,7);e('climb',o.clm?1:0,14);e('toil',o.toilT>0?1:0,13);e('wade',o.gr&&o.wa>.45?1:0,5);
 // left alone, they stretch or warm their hands
 const c=o.still%15;const id=o.still>6&&!HOLD&&!o.has&&!o.seat&&!o.go&&!HUG&&c>6.5&&c<8.8;if(id&&w.idle<.02)o.idle=Math.random()<.6?'stretch':'hands';e('idle',id?1:0,5);
 const by=me.seat&&mate.seat&&dist(me,mate)<.62&&Math.min(me.sitT,mate.sitT)>3.2;if(by){const c_=Math.cos(o.a)*((o==me?mate:me).x-o.x)-Math.sin(o.a)*((o==me?mate:me).z-o.z);o.lean=mx(o.lean||0,Math.sign(c_),ease(dt,1.4));o.hap=o==girl&&time%13<3.5?.2:o.hap}else o.lean=mx(o.lean||0,0,ease(dt,4));
 o.gaze=o.seat&&o.seat.kind!='bench'?.10*Math.sin(time*.3+o.id*9):0;
 const b=(time*.31+o.id*3.7)%1;o.blink=b<.045?Math.sin(b/.045*Math.PI):0;o.hap=Math.max(0,(o.hap||0)-dt);if(o==me&&w.pet>.5)o.hap=.15;
 o.pdy=o.seat?w.sit*(o.seat.y-o.y+.078-.44):0;if(!o.seat)o.phi=(o.phi||0)*Math.exp(-dt*8)}
const tall=(x,z)=>{for(const l of[place.tree,place.cherry])for(const p of l)if(Math.abs(x-p[0])<.45&&Math.abs(z-p[2])<.45)return 1;const h=place.house[0],dx=x-h[0],dz=z-h[2],c=Math.cos(h[4]),s=Math.sin(h[4]);if(Math.abs(dx*c-dz*s)<1.7&&Math.abs(dx*s+dz*c)<1.5)return 1;return Math.hypot(x-MI[0],z-MI[1])<1.9};
function camera(dt){drag=Math.max(0,drag-dt);const o=me,por=cv.clientWidth<cv.clientHeight*1.05,rn=sm(2.2,3.8,o.v),S=o.w.sit,H=o.w.hug;let d=(por?5.3:4.4)*zoom*(1+.10*rn-.16*S-.24*H),fx=o.x,fz=o.z,fy=o.y+(o.off||0)+1.18-.42*S*(o.seat&&o.seat.kind=='ground'?1:.4);if(HUG||HOLD){fx=mx(o.x,mate.x,.5);fz=mx(o.z,mate.z,.5)}
 if(!o.gr)fy=mx(cam.fy??fy,fy,.35);cam.fy=cam.fy==null||snap?fy:mx(cam.fy,fy,ease(dt,8));
 if((o.seat&&o.sitT>2.2||HUG&&HUG.p==1)&&drag<=0)yaw+=dt*(HUG?.22:.045);
 const pp=pit-.02,c=Math.cos(pp),t=[fx-Math.sin(yaw)*.35*(1-H),cam.fy+.10,fz-Math.cos(yaw)*.35*(1-H)];let k=1;for(let i=3;i<=10;i++){const q=i/10*d;if(tall(t[0]+Math.sin(yaw)*c*q,t[2]+Math.cos(yaw)*c*q)){k=Math.max(.32,(i-1)/10);break}}cam.k=snap?k:mx(cam.k??1,k,ease(dt,k<(cam.k??1)?10:2.2));d*=cam.k;
 const e=[t[0]+Math.sin(yaw)*c*d,t[1]+Math.sin(pp)*d,t[2]+Math.cos(yaw)*c*d];const g=Math.max(hgt(e[0],e[2]),WL)+.24;if(e[1]<g)e[1]=g;const f=snap?1:ease(dt,14);snap=0;cam.e=cam.e.map((q,i)=>mx(q,e[i],f));cam.t=cam.t.map((q,i)=>mx(q,t[i],f));cam.f=mx(cam.f,(por?.98:.84)+.07*rn,ease(dt,4));cam.ext=13;cam.cut=0;if(window.__cam){const q=window.__cam;cam.t=q.slice(0,3);cam.e=q.slice(3,6);cam.f=q[6]||.6}}
function life(dt){time+=dt;for(const a of ACT)a.time=time+a.id*7;you(dt);if(!HUG)HOLD?together(dt):other(dt);farm(dt);if(HOLD&&(me.has||me.seat)){HOLD=0;LEAD=null}weights(girl,dt);weights(boy,dt);beasts(dt);for(const a of[...AN,...WILD]){const b=(time*.31+a.id*3.7)%1;a.blink=b<.045?Math.sin(b/.045*Math.PI):0}sail.y=sail.fy;bitsT(dt);
 if(Math.random()<dt*.05&&AC)tone(2100+Math.random()*900,2600+Math.random()*500,.12,.012);
 const pu=[girl,boy,AN[2],AN[3],AN[1],AN[4],AN[0],WILD[0]];pu.forEach((o,i)=>{const hi=i<2;PU.set([o.x,hi&&!o.gr?o.y-9:o.y,o.z,o.by||o.air?0:hi?(o.seat?.62:.40):o.r*1.25],i*4)});
 for(const o of[girl,boy]){o.y0=o.y;o.x0_=o.x;o.z0_=o.z}camera(dt);acts()}
// ------------------------------------------------------------------ buttons
const small=()=>{$('#sw').innerHTML=ic('swap');$('#so').innerHTML=ic(mute?'mut':'snd');$('#so').setAttribute('aria-label',mute?'Turn sound on':'Turn sound off');$('#fu').innerHTML=ic('full')};
$('#a1').onclick=()=>doIt(0);$('#a2').onclick=()=>doIt(1);
for(const[q,f]of[['#a1',()=>{doIt(0);HELD=[0,time+.55]}],['#a2',()=>{doIt(1);HELD=[1,time+.45]}],['#jb',jump]]){const e=$(q);e.onclick=null;e.addEventListener('pointerdown',v=>{v.preventDefault();v.stopPropagation();e.classList.add('on');f()});for(const k of['pointerup','pointercancel','pointerleave'])e.addEventListener(k,()=>{e.classList.remove('on');HELD=null});e.addEventListener('keydown',v=>{if(v.key=='Enter'){v.stopPropagation();f()}})}
$('#sw').onclick=()=>{wake();if(HUG)return;if(me.has)putDown();stand(me);stand(mate);HOLD=0;LEAD=null;hand(null);me.go=null;me.petT=0;[me,mate]=[mate,me];mate.t=3;mate.m=0;mate.chase=0;yaw=me.a+Math.PI;try{localStorage.farmWho=me.k}catch{}};
$('#so').onclick=()=>{wake();mute=!mute;if(OUT)OUT.gain.value=mute?0:1;try{localStorage.farmMute=mute?'1':'0'}catch{}small()};
const FULL=document.documentElement.requestFullscreen;const alone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;$('#fu').hidden=!FULL||alone;$('#fu').onclick=async()=>{wake();try{if(document.fullscreenElement)await document.exitFullscreen();else{await document.documentElement.requestFullscreen();try{await screen.orientation.lock('landscape')}catch{}}}catch{}};
$('#jb').innerHTML=ic('up')+'<b>Jump</b>';small();try{if(localStorage.farmWho=='boy')[me,mate]=[boy,girl]}catch{}

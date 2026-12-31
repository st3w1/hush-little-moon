// ------------------------------------------------------------------ the farm: what is planted, built and found
const MIN=60000,GROW={radish:{n:'Radish',m:3,s:.92},tulip:{n:'Tulips',m:4,s:1},strawberry:{n:'Strawberry',m:5,s:1.02,re:.55},wheat:{n:'Wheat',m:6,s:.92},cabbage:{n:'Cabbage',m:8,s:1},lavender:{n:'Lavender',m:10,s:1,re:.55},sunflower:{n:'Sunflower',m:480,s:.92}};
const THING={fence:'Fence',bench:'Bench',pot:'Flower pot',stepstone:'Stepping stone',hay:'Hay bale',bed:'Garden bed',lantern:'Lantern',birdhouse:'Birdhouse',wall:'Stone wall',arch:'Flower arch',mushroom:'Bouncy mushroom',blanket:'Picnic blanket',table:'Little table',stool:'Stool',scarecrow:'Scarecrow',bunting:'Flags',swing:'Swing for two',bush:'Bush',cherry:'Blossom tree',tree:'Apple tree',rock:'Rock',basket:'Basket'};
const START_S=['radish','strawberry','tulip','wheat'],START_T=['fence','bench','pot','stepstone','hay','bed'];
// hidden in the world: what, and where
const FIND=[['cabbage',5.4,9.4],['lavender',-4.5,-9.2],['sunflower',9.0,-29.3],['lantern',7.4,-24.6],['birdhouse',-15.5,-12],['wall',-20,6],['arch',2.6,21],['mushroom',17,-14],['blanket',16.5,1.6],['table',-9.7,-6.6],['scarecrow',7.7,-5.9],['bunting',10.3,7.9],['swing',24,9.4],['bush',-12.6,9.4],['cherry',-22,-9.5],['tree',3.6,27.5],['rock',8.9,16],['basket',-3.9,9.8]].map(([k,x,z],i)=>({i,k,x,z,y:0}));
const LIKES={bunny:'cabbage',sheep:'wheat',bird:'strawberry',dog:'radish',duck:'wheat'};
let S=null,LATE=0,dirty=0;const now=()=>Date.now()+LATE,uid=()=>Date.now().toString(36).slice(-6)+Math.random().toString(36).slice(2,5);
const fresh=()=>({v:1,ob:structuredClone(OB0),pl:structuredClone(PL0),dead:{},inv:{},found:{},love:{girl:{},boy:{}}});
const knows=k=>START_S.includes(k)||START_T.includes(k)||FIND.some(f=>S.found[f.i]&&(f.k==k||f.k=='table'&&k=='stool'));
const progress=p=>{const g=GROW[p.k],t=now(),w=p.w&&p.w<t?p.w:0;return Math.min(1,(p.b||0)+(((w||t)-p.t)*.5+(w?t-w:0))/(g.m*MIN))};
// ------------------------------------------------------------------ putting the saved farm into the world
const FAT={bed:.60,hay:.40,blanket:.62,table:.26,stepstone:.30,mushroom:.20,wall:.22,pot:.16,basket:.16,rock:.2,stool:.12};
function under(x,z,lim){let g=Math.max(hgt(x,z),onBr(x,z)>-.5?onBr(x,z):-9);for(const P of PL)if(P.top>g&&P.top<=lim&&['hay','wall','rock','table','bed','step','pot','stool'].includes(P.kind)&&inB(P,x,z,.02))g=P.top;return g}
function rebuild(){SOL.length=PL.length=0;for(const k of MOVE)place[k]=FIX[k].slice();
 for(const p of place.house){box(p,0,0,1.44,1.18,9,'house');box(p,.45,1.36,.48,.26,.20,'step')}for(const k of['pine','well'])for(const p of place[k])solid(k,p);for(const k of MOVE)for(const p of FIX[k])solid(k,p);SOL.push([MI[0],MI[1],1.06*MI[2]+.05]);
 const cuts=[],L=Object.entries(S.ob).sort((a,b)=>a[1].y-b[1].y||(a[0]<b[0]?-1:1));SEATS.length=0;
 for(const[id,o]of L){if(!M[o.k])continue;const y=under(o.x,o.z,o.y+.07),p=[o.x,y+(o.k=='blanket'?.012:0),o.z,o.s,o.a,o.x*1.3+o.z,{bush:.02,cherry:.006,tree:.005}[o.k]||0,0];p.id=id;o.y=+y.toFixed(3);place[o.k].push(p);solid(o.k,p);if(FAT[o.k])cuts.push([o.x,o.z,FAT[o.k]*o.s]);if(o.k=='swing'){let s=SW_.get(id);if(!s){s={k:'swingseat',v:0,ph:0,hap:0,w:W0(),id:.55,time:0};SW_.set(id,s)}s.x=o.x;s.y=y;s.z=o.z;s.a=o.a;s.s=o.s;s.oid=id;SEATS.push(s)}}
 for(const p of Object.values(S.pl))cuts.push([p.x,p.z,.17]);mow(cuts);for(let i=ACT.length;i--;)if(ACT[i].k=='swingseat')ACT.splice(i,1);ACT.push(...SEATS);
 for(const f of FIND){const o={x:f.x,z:f.z,y:hgt(f.x,f.z)};if(f.k!='basket')push(o,.2);f.px=o.x;f.pz=o.z;f.y=ground(o.x,o.z,9)}grow(1)}
const SEATS=[],SW_=new Map();
let growT=0;function grow(force){const K=Object.keys(GROW);for(const k of K)place[k+'F']=[];place.mound=[];place.wet=[];place.sprout=[];for(const p of Object.values(S.pl)){const g=GROW[p.k],f=progress(p),bed=PL.find(P=>P.kind=='bed'&&inB(P,p.x,p.z,0)),y=bed?bed.top-.030:hgt(p.x,p.z);p.f=f;p.y=y;p.bed=!!bed;const wet=p.w&&f<1;if(!bed||wet)place[wet?'wet':'mound'].push([p.x,y-(bed?.010:0),p.z,bed?.72:1,p.a,0,0,0]);
  if(f>=.10&&f<.38)place.sprout.push([p.x,y+.030,p.z,mx(.75,1.5,(f-.10)/.28),p.a,p.x*1.3,.4,0]);else if(f>=.38)place[p.k+'F'].push([p.x,y+.012,p.z,g.s*mx(.42,1,(f-.38)/.62)*(p.pop?1+.18*Math.sin(p.pop*9):1),p.a,p.x*1.3+p.z,.10,0])}}
// ------------------------------------------------------------------ doing things
const touch=()=>{dirty=now();saveSoon()},front=(d=.42)=>[me.x+Math.sin(me.a)*d,me.z+Math.cos(me.a)*d];
const toil=(t,pour)=>{me.toilT=t;me.pour=pour;me.still=0};
function near(q,d=.95){let b=null,v=9;for(const[id,p]of Object.entries(S.pl)){if(!q(p))continue;const dx=p.x-me.x,dz=p.z-me.z,l=Math.hypot(dx,dz);if(l>d||Math.abs((p.y||0)-me.y)>.7)continue;const w=l-.35*Math.cos(ad(Math.atan2(dx,dz),me.a));if(w<v){v=w;b={id,p,l,w}}}return b}
const room=(x,z)=>{if(dWat(x,z)<.18||onBr(x,z)>-.5||Math.hypot(x,z)>31)return false;for(const p of Object.values(S.pl))if(Math.hypot(p.x-x,p.z-z)<.30)return false;for(const s of SOL)if(Math.hypot(s[0]-x,s[1]-z)<s[2]+.10)return false;for(const P of PL)if(P.kind!='bed'&&inB(P,x,z,.08))return false;return true};
// the nearest free place, a little in front of you; in a garden bed the rows line up by themselves
function plantAt(){const[x,z]=front();for(const P of PL)if(P.kind=='bed'&&inB(P,x,z,.16)){let b=null,q=9;for(let i=-1;i<2;i++)for(let j=0;j<2;j++){const[X,Z]=rotb(P.x,P.z,P.a,i*.36,(j-.5)*.36),d=Math.hypot(X-x,Z-z);if(d<q&&room(X,Z)){q=d;b=[X,Z]}}if(b)return b}
 for(const r of[0,.16,.30])for(let i=0;i<(r?8:1);i++){const X=x+Math.sin(i*.785)*r,Z=z+Math.cos(i*.785)*r;if(room(X,Z))return[X,Z]}return null}
function dig(k){const q=plantAt();if(!q)return false;const id=uid();S.pl[id]={k,x:+q[0].toFixed(3),z:+q[1].toFixed(3),a:+(Math.random()*6.28).toFixed(2),t:now(),w:0,b:0,u:now()};face(me,q[0],q[1],.8);toil(.42);puff({x:q[0],y:hgt(q[0],q[1])+.05,z:q[1]},6,'dirt');stepS('dirt',1.2);tone(330,440,.10,.05,'sine',.12);rebuild();touch();return true}
function doWater(n){const p=n.p;p.w=now();p.u=now();face(me,p.x,p.z,.9);toil(.55,1);me.canT=.6;for(let i=0;i<12;i++)setTimeout(()=>{const c=canAt();bit('drop',c[0]+(Math.random()-.5)*.10,c[1],c[2]+(Math.random()-.5)*.10,(p.x-c[0])*1.6,.1,(p.z-c[2])*1.6,.5,.8)},i*32);hiss(1700,.8,.42,.09);grow(1);touch()}
function doPick(n){const p=n.p,g=GROW[p.k];face(me,p.x,p.z,.9);toil(.36);S.inv[p.k]=(S.inv[p.k]||0)+1;fly1(p.k,p.x,(p.y||0)+.4,p.z);if(g.re){p.t=now();p.w=0;p.b=g.re;p.u=now()}else{delete S.pl[n.id];S.dead[n.id]=now()}puff({x:p.x,y:(p.y||0)+.05,z:p.z},5,'grass');tone(520,780,.10,.07,'triangle');tone(780,1040,.12,.05,'sine',.08);g.re?grow(1):rebuild();touch()}
function loved(a,n){const L=S.love[me.k];L[a.k]=(L[a.k]||0)+n;touch()}
function feed(a){const k=LIKES[a.k];if(!(S.inv[k]>0))return;S.inv[k]--;me.go=null;face(me,a.x,a.z,.9);toil(.5);a.hap=2.6;a.v=0;a.m=0;a.t=3;say(a.k);hearts(a,6);loved(a,3);tone(660,990,.16,.05,'sine',.2)}
// ------------------------------------------------------------------ building
function hand(h){if(me.hand&&me.hand.from&&(!h||h.from!=me.hand.from)&&!me.hand.done){S.ob[me.hand.from]=me.hand.o;rebuild()}me.hand=h;const c=$('#hd');c.hidden=!h;if(h){c.querySelector('b').textContent=h.type=='move'?'Moving things':(h.type=='seed'?GROW[h.k].n.replace(/s$/,'')+' seeds':THING[h.k]);const i=c.querySelector('img');i.hidden=h.type=='move';if(h.k)i.src=thumb(h.k)}}
const ENDS={fence:.54,wall:.575};
function ghost(){const h=me.hand;if(!h||h.type!='build')return null;const d=.62+({bench:.3,blanket:.6,arch:.3,swing:.55,cherry:.8,tree:.8,bed:.45,bunting:.3,table:.35,hay:.25}[h.k]||.12);let[x,z]=front(d),a=h.a;
 if(ENDS[h.k]){const L=ENDS[h.k],E=[-1,1].map(q=>rotb(x,z,a,q*L,0));let b=null,v=.34;for(const o of Object.values(S.ob))if(o.k==h.k)for(const q of[-1,1]){const e=rotb(o.x,o.z,o.a,q*L,0);for(const m of E){const l=Math.hypot(e[0]-m[0],e[1]-m[1]);if(l<v){v=l;b=[e[0]-m[0],e[1]-m[1]]}}}if(b){x+=b[0];z+=b[1]}}
 if(h.k=='hay')for(const o of Object.values(S.ob))if(o.k=='hay'&&Math.hypot(o.x-x,o.z-z)<.30){x=o.x;z=o.z;a=Math.abs(ad(a,o.a))<.5||Math.abs(ad(a,o.a+Math.PI))<.5?o.a:a}
 const y=under(x,z,me.y+1.35),h0=place.house[0];let ok=Math.hypot(x,z)<31.5&&!(Math.abs(x-h0[0])<1.7&&Math.abs(z-h0[2])<1.6)&&Math.hypot(x-MI[0],z-MI[1])>2.1&&(onBr(x,z)<-.5||h.k=='lantern'||h.k=='pot');if((h.k=='tree'||h.k=='cherry')&&dWat(x,z)<.2)ok=false;return{x,y,z,a,ok,s:h.s||1}}
function placeIt(){const h=me.hand,g=ghost();if(!g||!g.ok)return;const id=h.from||uid();h.done=1;S.ob[id]={k:h.k,x:+g.x.toFixed(3),y:+g.y.toFixed(3),z:+g.z.toFixed(3),a:+g.a.toFixed(3),s:g.s,u:now()};delete S.dead[id];POP.set(id,0);rebuild();touch();puff(g,9,'dirt');tone(180,120,.12,.12,'sine');tone(520,700,.14,.05,'triangle',.05);
 // do not stay stuck inside what you just built
 push(me,me.r);if(h.from)hand({type:'move'});else me.hand={type:'build',k:h.k,a:h.a,s:h.s}}
function nearThing(){let b=null,v=9;const[x,z]=front(.45);for(const[id,o]of Object.entries(S.ob)){const l=Math.hypot(o.x-x,o.z-z)-(FAT[o.k]||.2);if(l<.75&&l<v&&Math.abs(o.y-me.y)<1.5){v=l;b={id,o}}}return b}
function pickUp(n){const o=n.o;delete S.ob[n.id];rebuild();hand({type:'build',k:o.k,a:o.a,s:o.s,from:n.id,o});tone(420,600,.12,.06,'triangle')}
function putAway(n){delete S.ob[n.id];S.dead[n.id]=now();rebuild();touch();puff(n.o,8,'dirt');tone(500,320,.14,.06,'triangle')}
const POP=new Map();
// ------------------------------------------------------------------ finding things
function found(f){S.found[f.i]=now();touch();toil(.5);chord();for(let i=0;i<14;i++){const a=i*.45;bit('star',f.px,f.y+.4,f.pz,Math.sin(a)*1.1,1.4+Math.random(),Math.cos(a)*1.1,.9,1)}const seed=GROW[f.k];toast(f.k,seed?'You found '+seed.n.toLowerCase().replace(/s$/,'')+' seeds':'You can now build: '+THING[f.k].toLowerCase()+(f.k=='table'?' and stool':''),`${Object.keys(S.found).length} of ${FIND.length} found`)}
let toT=0;function toast(k,a,b){const e=$('#ts');e.querySelector('img').src=thumb(k);e.querySelector('b').textContent=a;e.querySelector('span').textContent=b;e.hidden=false;clearTimeout(toT);toT=setTimeout(()=>e.hidden=true,4200)}
const fly1=(k,x,y,z)=>{const p=proj([x,y,z]);if(!p)return;const i=document.createElement('img');i.className='fl';i.src=thumb(k);i.style.left=p[0]+'px';i.style.top=p[1]+'px';$('#fx').append(i);setTimeout(()=>i.remove(),900)};
// ------------------------------------------------------------------ let the other one lead
const ND={h:[.6,6],m:[.2,2.2],c:[-1.2,-1.1],k:[-4.6,-.75],d:[.6,-2.3],e:[1.6,-4.4],f:[2.3,-8.5],g:[2.7,-12],i:[6,-17],j:[8.9,-21.5],w:[8.75,-24.9],l:[3.1,6.3],s:[3.95,4.1],q:[4.55,1.75],p:[1.3,12.5]},LK='h-m m-c c-k c-d d-e e-f f-g g-i i-j j-w h-l l-s s-q h-p'.split(' ').map(s=>s.split('-'));
const GOAL=[['w','the windmill'],['q','the pond'],['k','the blossom tree']];
function leadOn(to){if(!HOLD)return;const nr=(x,z)=>Object.keys(ND).reduce((a,b)=>Math.hypot(ND[a][0]-x,ND[a][1]-z)<Math.hypot(ND[b][0]-x,ND[b][1]-z)?a:b),s=nr(me.x,me.z),G=GOAL.filter(g=>Math.hypot(ND[g[0]][0]-me.x,ND[g[0]][1]-me.z)>4),g=to?GOAL.find(q=>q[0]==to):G[Math.random()*G.length|0],P={[s]:null},Q=[s];while(Q.length){const n=Q.shift();for(const[a,b]of LK)for(const[u,v]of[[a,b],[b,a]])if(u==n&&!(v in P)){P[v]=n;Q.push(v)}}const W=[];for(let n=g[0];n;n=P[n])W.unshift(ND[n]);if(W.length>1&&Math.hypot(W[1][0]-me.x,W[1][1]-me.z)<Math.hypot(W[1][0]-W[0][0],W[1][1]-W[0][1]))W.shift();LEAD={W,i:0,name:g[1],t:0};hearts(mate,1);tone(660,880,.16,.05)}
// the best place to sit around here: a bench or a swing first, else the water's edge
function spotNear(o){let b=null,q=2.6;for(const P of PL)if(P.kind=='bench'||P.kind=='swing'){const d=Math.hypot(P.x-o.x,P.z-o.z);if(d<q){q=d;const[x,z]=rotb(P.x,P.z,P.a,.2,.42);b=seatFor({x,z,y:P.base})}}if(b)return b;const w=dWat(o.x,o.z);if(w<3){const e=.05,gx=dWat(o.x+e,o.z)-dWat(o.x-e,o.z),gz=dWat(o.x,o.z+e)-dWat(o.x,o.z-e),l=Math.hypot(gx,gz)||1,x=o.x-gx/l*(w-.6),z=o.z-gz/l*(w-.6);return seatFor({x,z,y:hgt(x,z)})}return null}
function leading(dt){const L=LEAD,o=mate,w=L.W[L.i];L.t+=dt;const end=L.i==L.W.length-1;if(walkTo(o,w[0],w[1],end?.35:.8,dt,2.05)){if(!end)L.i++;else{LEAD=null;const s=spotNear(o)||seatFor(o);HOLD=0;if(s){sit(o,s);if(s.mate){const m={...s.mate,mate:null};sit(me,m)}else sit(me,seatHere(me))}else sit(me,seatHere(me));me.led=1}}else if(L.t>70||(o.stk||0)>1.9){LEAD=null}}
// ------------------------------------------------------------------ the two buttons
function acts(){let A=null,B=null;const d=dist(me,mate),H=me.hand;
 if(HUG||me.clm){}
 else if(H&&H.type=='seed'&&!me.seat){const w=near(p=>!p.w&&p.f<1),q=near(p=>p.f>=1,.7),ok=plantAt();A=q?['pick','Pick '+GROW[q.p.k].n.toLowerCase(),()=>doPick(q),1]:ok?['plant','Plant',()=>dig(H.k),1]:['plant','No room here',null];if(w)B=['water','Water',()=>doWater(w),1]}
 else if(H&&H.type=='build'){const g=ghost();A=g&&g.ok?['put','Place',placeIt]:['put','Not here',null];B=['turn','Turn',()=>{H.a+=Math.PI/12},2]}
 else if(H&&H.type=='move'){const n=nearThing();MARK=n;if(n){A=['move','Move '+THING[n.o.k].toLowerCase(),()=>pickUp(n)];B=['x','Put away',()=>putAway(n)]}else A=['move','Walk up to something',null]}
 else if(me.seat)A=['stand','Stand up',()=>stand(me)];
 else if(me.has){A=['carry','Put down',putDown];if(d<1.3)B=['hug','Hug',hug]}
 else if(LEAD)A=['stand','Stop here',()=>{LEAD=null}];
 else{const ahead=o=>.45*Math.cos(ad(Math.atan2(o.x-me.x,o.z-me.z),me.a)),C=[];
  const f=FIND.find(f=>!S.found[f.i]&&Math.hypot(f.px-me.x,f.pz-me.z)<.95&&Math.abs(f.y-me.y)<1);if(f)C.push([-5,['look','Look',()=>found(f)]]);
  const r=near(p=>p.f>=1),w=near(p=>!p.w&&p.f<1);if(r)C.push([r.w-.35,['pick','Pick '+GROW[r.p.k].n.toLowerCase(),()=>doPick(r),1]]);if(w)C.push([w.w-.25,['water','Water',()=>doWater(w),1]]);
  for(const n of AN){if(n.air||n.by)continue;const l=dist(n,me)-n.r;if(l>.95)continue;const v=l-ahead(n)+(n.k=='dog'?.25:0),fav=LIKES[n.k];C.push([v,['pet','Pet '+n.n,()=>pet(n)],S.inv[fav]>0&&(n.fedT||0)<time?['feed','Give '+GROW[fav].n.toLowerCase(),()=>{n.fedT=time+20;feed(n)}]:n.k=='bird'||n.k=='bunny'?['carry','Carry',()=>{me.go=null;carry(n)}]:null])}
  const s=seatFor(me),sB=s&&['sit',s.kind=='shore'?'Dip your feet':s.kind=='swing'?'Swing':'Sit',()=>sit(me,s)];
  if(sB&&(s.kind=='swing'||s.kind=='bench'))C.push([Math.hypot(s.x-me.x,s.z-me.z)<.62?-.75:.2,sB]);
  if(HOLD){B=['hold','Let go',()=>{HOLD=0;mate.t=2;mate.m=0}];A=sB||['lead',mate==boy?'Let him lead':'Let her lead',()=>leadOn()];if(f)A=C[0][1]}
  else{if(d<1.35)C.push([d-.45-ahead(mate),['hug','Hug',hug],['hold','Hold hands',grab]]);C.sort((a,b)=>a[0]-b[0]);if(C[0]){A=C[0][1];B=C[0][2]||(C[1]&&C[1][1])||sB||null;if(sB&&!C[0][2]&&!C[1])B=sB}else A=sB||['sit','Sit down',()=>sit(me,seatHere(me))]}}
 ACTS=[A,B];const k=(A?A[0]+A[1]+!!A[2]:'')+'|'+(B?B[0]+B[1]:'');if(k!=akey){akey=k;[['#a1',A],['#a2',B]].forEach(([q,v])=>{const e=$(q);e.hidden=!v;if(v){e.innerHTML=ic(v[0])+'<b></b>';e.lastChild.textContent=v[1];e.classList.toggle('no',!v[2])}})}
 // keep a finger on the button and it carries on along the row
 if(HELD&&time>HELD[1]){const a=ACTS[HELD[0]];if(a&&a[3]&&a[2]){if(!(me.toilT>0)||a[3]==2){a[2]();HELD[1]=time+(a[3]==2?.09:.12)}}}}
let MARK=null;
// ------------------------------------------------------------------ every moment, on the farm
const canAt=()=>[me.x+Math.sin(me.a)*.36-Math.cos(me.a)*.0,me.y+.44,me.z+Math.cos(me.a)*.36];
function farm(dt){growT-=dt;if(growT<0){growT=1.2;grow()}me.canT=Math.max(0,(me.canT||0)-dt);
 for(const s of SEATS){const on=[girl,boy].filter(o=>o.seat&&o.seat.id==s.oid),T=on.length?Math.max(...on.map(o=>o.sitT)):0;s.amp=mx(s.amp??.03,on.length?.05+.30*sm(.3,5,T):.03,ease(dt,on.length?1.2:.8));s.phi=s.amp*Math.sin(time*2.05);SWING[s.oid]=-s.phi;s.phi=-SWING[s.oid];if(on.length&&s.amp>.2&&Math.sign(Math.cos(time*2.05))!=s.sg){s.sg=Math.sign(Math.cos(time*2.05));tone(210,190,.16,.018,'triangle')}}
 for(const[id,t]of POP){const o=S.ob[id],p=o&&place[o.k].find(q=>q.id==id),u=t+dt;if(!p||u>.5){if(p)p[3]=o.s;POP.delete(id);continue}POP.set(id,u);const v=u/.5;p[3]=o.s*Math.max(.05,1-Math.pow(1-v,3)*Math.cos(v*9))}
 if(!me.hand||me.hand.type!='move')MARK=null;else if(MARK&&Math.random()<dt*9){const o=MARK.o,a=Math.random()*TAU,r=(FAT[o.k]||.25)+.15;bit('star',o.x+Math.sin(a)*r,o.y+.1+Math.random()*.6,o.z+Math.cos(a)*r,0,.35,0,.6,.7)}
 for(const f of FIND)if(!S.found[f.i]){const d=Math.hypot(f.px-me.x,f.pz-me.z);if(d<7&&Math.random()<dt*.5)tone(1500+Math.random()*900,2400,.3,.020*(1-d/7));if(d<14&&Math.random()<dt*3)bit('star',f.px+(Math.random()-.5)*.5,f.y+.15,f.pz+(Math.random()-.5)*.5,0,.45+Math.random()*.3,0,1.1,.7)}
 for(const p of Object.values(S.pl))if(p.f>=1&&Math.random()<dt*.05&&Math.hypot(p.x-me.x,p.z-me.z)<9)bit('star',p.x+(Math.random()-.5)*.2,(p.y||0)+.35,p.z,0,.3,0,.8,.55);
 if(localT>0&&(localT-=dt)<=0)saveLocal()}
BM.star=(()=>{const V=[],I=[],R=.045;for(let i=0;i<8;i++){const a=i*TAU/8,r=i%2?R*.26:R;V.push([Math.cos(a)*r,Math.sin(a)*r,0,0,1,0,1,.96,.78,1,9])}V.push([0,0,0,0,1,0,1,.98,.86,1,9]);for(let i=0;i<8;i++)I.push(8,i,(i+1)%8);return build(V,I)})();
function farmDraw(p){const cy=Math.atan2(cam.e[0]-cam.t[0],cam.e[2]-cam.t[2]),L_=[];for(const f of FIND)if(!S.found[f.i]&&Math.hypot(f.px-me.x,f.pz-me.z)<15)L_.push([f.px,f.y+.42+.05*Math.sin(time*2+f.i),f.pz,2.6+.5*Math.sin(time*3+f.i),cy,0,0,0]);if(L_.length){setI(BM.star,L_,1);draw1(p,BM.star,0)}
 const h=me.hand;if(h&&h.type=='build'){const g=ghost();if(g){const m=M[h.k],b=.03+.02*Math.sin(time*5);setI(m,[[g.x,g.y+b,g.z,g.s*(g.ok?1:.92),g.a,0,0,g.ok?1.2:-3.5]],1);draw1(p,m,.9);if(h.k=='swing'){const q=M.swingseat;setI(q,[[g.x,g.y+b,g.z,g.s,g.a,0,0,1.2]],1);draw1(p,q,.9)}const R=BM.ring;setI(R,[[g.x,g.y+.03,g.z,Math.max(.7,2.1*(FAT[h.k]||.3)),0,0,0,g.ok?0:-4]],1);draw1(p,R,0)}}
 if(h&&h.type=='seed'&&!me.seat){const q=plantAt();if(q){const R=BM.ring;setI(R,[[q[0],Math.max(hgt(q[0],q[1]),(PL.find(P=>P.kind=='bed'&&inB(P,q[0],q[1]))||{top:-9}).top)+.03,q[1],.34+.03*Math.sin(time*5),0,0,0,0]],1);draw1(p,R,0)}}
 if(me.canT>0){const c=canAt();setI(M.can,[[c[0]-Math.sin(me.a)*.17,c[1]-.02,c[2]-Math.cos(me.a)*.17,1,me.a,0,0,0]],1);draw1(p,M.can,.8)}}
// ------------------------------------------------------------------ keeping it: on this phone at once, in the sheet a moment later
let localT=0,cloudT=0,LINK=null,VER=0,busy=false,lastOK=0,cloudE='',lastSent='';
const pack_=()=>JSON.stringify({v:1,ob:S.ob,pl:Object.fromEntries(Object.entries(S.pl).map(([k,p])=>[k,{k:p.k,x:p.x,z:p.z,a:p.a,t:p.t,w:p.w,b:p.b,u:p.u}])),dead:S.dead,inv:S.inv,found:S.found,love:S.love});
const saveSoon=()=>{localT=.6;clearTimeout(cloudT);cloudT=setTimeout(sync,5000)};
function saveLocal(){if(me.hand&&me.hand.from)return;try{localStorage.farm1=pack_();localStorage.farmV=VER}catch{}}
// two people may change the farm at the same time: for each thing the latest change wins, and nothing found is ever lost
function merge(A,B){const o={v:1,ob:{},pl:{},dead:{},inv:{},found:{...A.found,...B.found},love:{girl:{},boy:{}}};for(const k of new Set([...Object.keys(A.dead||{}),...Object.keys(B.dead||{})]))o.dead[k]=Math.max(A.dead?.[k]||0,B.dead?.[k]||0);
 for(const t of['ob','pl'])for(const k of new Set([...Object.keys(A[t]),...Object.keys(B[t])])){const a=A[t][k],b=B[t][k],n=!a?b:!b?a:(b.u||0)>(a.u||0)?b:a;if((o.dead[k]||0)>(n.u||0))continue;if(o.dead[k])delete o.dead[k];o[t][k]=n}
 for(const k of new Set([...Object.keys(A.inv),...Object.keys(B.inv)]))o.inv[k]=Math.max(A.inv[k]||0,B.inv[k]||0);for(const w of['girl','boy'])for(const k of new Set([...Object.keys(A.love?.[w]||{}),...Object.keys(B.love?.[w]||{})]))o.love[w][k]=Math.max(A.love?.[w]?.[k]||0,B.love?.[w]?.[k]||0);
 const old=now()-40*864e5;for(const k in o.dead)if(o.dead[k]<old&&!k.startsWith('d')&&!k.startsWith('q'))delete o.dead[k];return o}
const good=d=>{try{const q=typeof d=='string'?JSON.parse(d):d;return q&&q.ob&&q.pl&&q.inv&&q.found?{dead:{},love:{girl:{},boy:{}},...q}:null}catch{return null}};
const ask=async o=>{const c=new AbortController,k=setTimeout(()=>c.abort(),30000);try{const r=await fetch(LINK.url||'https://script.google.com/macros/s/'+LINK.id+'/exec',{method:'POST',body:JSON.stringify({...o,code:LINK.code}),headers:{'Content-Type':'text/plain;charset=utf-8'},signal:c.signal,credentials:'omit'});return JSON.parse(await r.text())}finally{clearTimeout(k)}};
const take=d=>{const q=good(d);if(!q)return;const h=me.hand;if(h&&h.from)hand(null);S=merge(S,q);rebuild();saveLocal()};
async function sync(){if(!LINK||busy||!S)return;if(me.hand&&me.hand.from){clearTimeout(cloudT);cloudT=setTimeout(sync,4000);return}busy=true;try{let sent=pack_();if(sent==lastSent){const r=await ask({do:'load'});if(r.ok&&r.found&&r.version!=VER){VER=r.version;take(r.data);sent=pack_()}if(!r.ok)throw Error(r.why||'no answer');if(r.ok&&!r.found)lastSent=''}
  for(let i=0;i<4&&sent!=lastSent;i++){const r=await ask({do:'save',version:VER,data:sent});if(!r.ok)throw Error(r.why||'no answer');VER=r.version;if(r.saved){lastSent=sent;break}take(r.data);sent=pack_()}
  lastOK=Date.now();cloudE='';try{localStorage.farmV=VER}catch{}}catch(e){cloudE=e.name=='AbortError'?'no answer':e instanceof SyntaxError?'wrong link':e.message||'no connection'}finally{busy=false;note()}
 if(cloudE){clearTimeout(cloudT);cloudT=setTimeout(sync,20000)}}
const readLink=s=>{const m=String(s).match(/#(AKfy[\w-]{20,200})\.([a-z0-9]{10,24})/);return m?{id:m[1],code:m[2]}:null};
function connect(l){LINK=l;VER=0;lastSent='';try{localStorage.farmLink=JSON.stringify(l)}catch{}sync()}
addEventListener('hashchange',()=>{const l=readLink(location.hash);if(l)connect(l)});setInterval(()=>{if(LINK&&document.visibilityState=='visible'&&!me.toilT)sync()},40000);
document.addEventListener('visibilitychange',()=>{if(!S)return;if(document.visibilityState=='hidden'){saveLocal();if(LINK&&pack_()!=lastSent)sync()}else if(LINK)sync()});addEventListener('pagehide',()=>S&&saveLocal());
function farmStart(){let d=null;try{d=good(localStorage.farm1);VER=+localStorage.farmV||0}catch{}S=d||fresh();const l=readLink(location.hash);let k=null;try{k=JSON.parse(localStorage.farmLink||'null')}catch{}LINK=l||k;if(l&&(!k||k.code!=l.code)){VER=0;try{localStorage.farmLink=JSON.stringify(l)}catch{}}rebuild();if(LINK)sync();bagSetup()}
// ------------------------------------------------------------------ the bag
let tab='seeds';const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},ago=t=>{const s=(Date.now()-t)/1000|0;return s<8?'just now':s<90?s+' seconds ago':(s/60|0)+' minutes ago'};
function note(){const e=$('#sv');if(e)e.textContent=!LINK?'Saved on this device only.':cloudE?'Saved on this device. The sheet could not be reached ('+cloudE+'). It tries again by itself.':lastOK?'Saved in your Google sheet, '+ago(lastOK)+'.':'Connecting to your Google sheet.'}
function bag(){$$('#tb button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t==tab));const L=[],card=(k,n,c,f,off)=>{const b=el('button','it'+(off?' q':''));if(off)b.append(el('i','','?'));else{const i=el('img');i.src=thumb(k);i.alt='';b.append(i)}b.append(el('b','',off?'Not found yet':n));if(c)b.append(el('em','',c));if(f)b.onclick=f;else b.disabled=true;return b};
 const w=$('#tw');if(tab=='seeds'){w.textContent='Seeds never run out. Watered plants grow twice as fast.';for(const k in GROW){const g=GROW[k],on=knows(k);L.push(card(k,g.n,on?(g.m>=60?'overnight':g.m+' min'):'',on&&(()=>{shut();hand({type:'seed',k})}),!on))}}
 else if(tab=='build'){w.textContent='Take as many as you like. Hay bales can be stacked and climbed.';const m=el('button','it mv');m.innerHTML=ic('move');m.append(el('b','','Move or remove things'));m.onclick=()=>{shut();hand({type:'move'})};L.push(m);for(const k in THING){const on=knows(k);L.push(card(k,THING[k],'',on&&(()=>{shut();stand(me);hand({type:'build',k,a:me.a+Math.PI,s:k=='cherry'?.95:k=='tree'?1.0:1})}),!on))}}
 else if(tab=='have'){const K=Object.keys(S.inv).filter(k=>S.inv[k]>0&&GROW[k]);w.textContent=K.length?'Animals have a favourite. Walk up to one with it in your bag.':'Nothing picked yet. Ready plants twinkle.';for(const k of K)L.push(card(k,GROW[k].n,'× '+S.inv[k]));const n=Object.keys(S.found).length;L.push(el('p','',`${n} of ${FIND.length} hidden things found. They twinkle, and you can hear them when you are close.`))}
 else{w.textContent='';const s=el('p','');s.id='sv';L.push(s);if(LINK){const b=el('button','bt','Save now');b.onclick=()=>{b.textContent='Saving';sync().then(()=>{b.textContent='Save now'})};L.push(b)}const p=el('p','',LINK?'Everyone who opens the game with your farm link shares this farm.':'To keep it in your Google sheet and share it, paste your farm link here.');L.push(p);const f=el('form'),i=el('input');i.id='lk';i.placeholder='Farm link';i.setAttribute('aria-label','Farm link');i.autocomplete='off';const b=el('button','bt','Connect');f.append(i,b);f.onsubmit=e=>{e.preventDefault();const l=readLink(i.value.trim());if(!l){i.value='';i.placeholder='That is not a farm link';return}connect(l);bag()};if(!LINK)L.push(f)}
 $('#tl').className=tab=='save'?'sv':'';$('#tl').replaceChildren(...L);note()}
const openBag=t=>{if(!S)return;if(t)tab=t;$('#tr').hidden=false;bag();document.body.classList.add('bag')},shut=()=>{$('#tr').hidden=true;document.body.classList.remove('bag')};
function bagSetup(){$('#ba').innerHTML=ic('bag');$('#ba').onclick=()=>{wake();$('#tr').hidden?openBag():shut()};$$('#tb button').forEach(b=>b.onclick=()=>{tab=b.dataset.t;bag();$('#tl').scrollTop=0});$('#tx').innerHTML=ic('x');$('#tx').onclick=shut;$('#hd').onclick=()=>{hand(null)};$('#hd i').innerHTML=ic('x')}

// ------------------------------------------------------------------ houses you walk into: walls, windows and a door that opens, all in the one world
// W, D: half its size; du: where the door is along the front; wins: windows as [along, half width]
const HOUSE={h:{W:2.2,D:1.85,top:2.05,du:.55},c:{W:1.95,D:1.65,top:1.98,du:0},b:{W:2.05,D:1.75,top:2.02,du:.95},m:{W:1.6,D:1.6,top:2.7,du:0,r:1.5,sc:1.55}},BLD={cabin:'c',bakery:'b'},HT=.13,HFY=.14,HDH=.42;
const HOUSES=[],HST=new Map(),HPART=['F','S','N','E','W','R','D'];for(const q of'hcbm')for(const k of HPART)place[q+k]=[];
const local=(h,x,z)=>{const dx=x-h.x,dz=z-h.z;return[dx*h.c-dz*h.s,dx*h.s+dz*h.c]},world=(h,u,v)=>[h.x+u*h.c+v*h.s,h.z-u*h.s+v*h.c];
const houseAt=(x,z,e=0)=>HOUSES.find(h=>{const[u,v]=local(h,x,z);return h.r?Math.hypot(u,v)<h.r-e:Math.abs(u)<h.W-e&&Math.abs(v)<h.D-e})||null;
const inHouse=o=>{const h=houseAt(o.x,o.z);return h&&o.y<h.y+(h.r?2.2:1.7)&&o.y>h.y-.6?h:null};
function addHouse(q,p,id){const H=HOUSE[q],h={...H,q,id,x:p[0],y:p[1],z:p[2],a:p[4],c:Math.cos(p[4]),s:Math.sin(p[4])};HOUSES.push(h);if(!HST.has(id))HST.set(id,{F:0,S:0,N:0,E:0,W:0,R:0,D:0,open:0,o1:0});const{W,D,top,du}=H,m=HT/2;
 for(const k of HPART){const e=k=='D'?[...world(h,du-HDH+.01,D-HT*.5),p[4]]:[p[0],p[2],p[4]],r=[e[0],p[1],e[1],H.sc||1,e[2],0,0,0];place[q+k].push(r);h['p'+k]=r}
 if(q=='m'){h.pD[0]=world(h,-.41,1.50)[0];h.pD[2]=world(h,-.41,1.50)[1];box(p,0,2.09,.68,.47,.062,'step');box(p,0,2.70,.775,.31,-.124,'step');return}
 if(q=='b'){box(p,0,-D+.57,.66,.47,1.35,'oven');box(p,-1.42,.35,.36,.80,.655,'table')}
 box(p,0,0,W-.02,D-.02,HFY,'floor');box(p,du,D+.22,.56,.20,.07,'step');box(p,du,D+.55,.62,.17,-.01,'step');
 const w=(u,v,hw,hd)=>box(p,u,v,hw,hd,top,'wallh');w(0,-D+m,W,m);w(-W+m,0,m,D);w(W-m,0,m,D);const l=(du-HDH+W)/2;w(-W+l,D-m,l,m);const r=(W-du-HDH)/2;w(W-r,D-m,r,m)}
// what is left out so that you can see yourself: the roof, and the walls the camera looks through
function housesNow(dt){const mine_=inHouse(me);for(const h of HOUSES){const f=HST.get(h.id),IN=h==mine_,[eu,ev]=local(h,cam.e[0],cam.e[2]),t={R:IN,S:IN&&ev>h.D-.5,N:IN&&ev<-h.D+.5,E:IN&&eu>h.W-.5,W:IN&&eu<-h.W+.5};if(h.r){const l=Math.hypot(eu,ev)||1,q=.42;t.S=IN&&ev/l>q;t.N=IN&&ev/l<-q;t.E=IN&&eu/l>q;t.W=IN&&eu/l<-q}t.D=t.S;for(const k in t)f[k]=cl(f[k]+(t[k]?1:-1)*dt*5);
  let near=9;for(const o of[me,mate,...AN]){const[u,v]=local(h,o.x,o.z);if(Math.abs(o.y-h.y)<1&&Math.abs(u-h.du)<.8)near=Math.min(near,Math.abs(v-h.D)*(o==me||o==mate?1:1.5))}
  const op=near<1.05?1:near>1.35?0:f.o1;if(op!=f.o1){f.o1=op;if(Math.hypot(h.x-me.x,h.z-me.z)<9)SFX.play(op?'door':'put',op?.30:.22)}f.open=mx(f.open,f.o1,ease(dt,7));
  h.pD[4]=h.a+f.open*1.75;for(const k of HPART)if(k!='F')h['p'+k][7]=f[k]>0?20+f[k]:0}}
// a way through the door for those who walk by themselves
function via(o,x,z){const A=houseAt(o.x,o.z,.02),B=houseAt(x,z,.02);if(A==B)return null;const h=A||B,[u,v]=local(h,o.x,o.z),out=world(h,h.du,h.D+.62),in_=world(h,h.du,h.D-.62),lined=Math.abs(u-h.du)<.26;if(A)return lined&&v>h.D-.95?out:in_;if(lined&&v>0&&v<h.D+1.0)return in_;
 if(v<h.D+.25){const s=u>h.du?1:-1;if(v<h.D-.1||Math.abs(u)<h.W+.2)return v<-h.D-.1&&Math.abs(u)<h.W+.25?world(h,s*(h.W+.55),-h.D-.4):world(h,s*(h.W+.55),h.D+.75)}return out}
// things that stood in the old separate room come back as materials; the bed and the crafting table move into the house
function settle(){for(const[id,o]of Object.entries(S.ob))if(o.x>60){S.got['m_'+id]={...COST[o.k]};delete S.ob[id];S.dead[id]=Math.max(S.dead[id]||0,(o.u||0)+1)}
 if(!S.made.map2){S.made.map2=1;[['bench',4.5,42.8,.9],['bench',45.2,-3.9,.62],['lantern',2.1,45.3,.4],['lantern',-3.4,-41.2,1.2],['campfire',44.3,-10.6,0]].forEach(([k,x,z,a],i)=>{if(!S.ob['e'+i])S.ob['e'+i]={k,x,y:+hgt(x,z).toFixed(3),z,a,s:1,u:1}})}
 if(S.made.home2)return;S.made.home2=S.made.home=1;const h={...HOUSE.h,x:H0[0],z:H0[1],c:Math.cos(.12),s:Math.sin(.12)};
 for(const l of[S.ob,S.pl])for(const o of Object.values(l)){const[u,v]=local(h,o.x,o.z),e=.38;if(Math.abs(u)<h.W+e&&Math.abs(v)<h.D+e&&!(l==S.ob&&o.y>1.5)){let U=u,V=v;const d=[h.W+e-u,h.W+e+u,h.D+e+v];const k=v>h.D-.2?3:d.indexOf(Math.min(...d));if(k==0)U=h.W+e+.05;else if(k==1)U=-h.W-e-.05;else if(k==2)V=-h.D-e-.05;else{V=h.D+e+.05;if(Math.abs(U-h.du)<.85)U=h.du+(U>h.du?1.05:-1.05)}const[x,z]=world(h,U,V);o.x=+x.toFixed(3);o.z=+z.toFixed(3);o.u=(o.u||0)+1}}
 for(const o of Object.values(S.ob))if(o.k=='lantern'&&Math.hypot(o.x+2.2,o.z+2.6)<.05){o.x=-1.15;o.a=.3;o.u=(o.u||0)+1}
 for(const[id,k,u,v,a]of[['i0','cot',-1.22,-.66,0],['i1','workbench',1.72,-.55,-Math.PI/2]]){const[x,z]=world(h,u,v);S.ob[id]={k,x:+x.toFixed(3),y:.2,z:+z.toFixed(3),a:+(a+.12).toFixed(3),s:1,u:1}}}
let FADE=0;function fade(f,ms=260,t=''){const e=$('#fd');e.hidden=false;e.textContent=t;requestAnimationFrame(()=>requestAnimationFrame(()=>e.classList.add('on')));FADE=1;setTimeout(()=>{f();setTimeout(()=>{e.classList.remove('on');setTimeout(()=>{e.hidden=true;FADE=0},300)},90)},ms)}
// ------------------------------------------------------------------ the bed: it saves, and when everyone sleeps the night is over
const clock=()=>{const m=(Date.now()+(S&&S.made.skip||0))/6e4;return(m%DAY)/DAY},isNight=()=>{const t=TOD??clock();return t>.70||t<.035};
function bedFor(o){let b=null,q=.75;for(const P of PL){if(P.kind!='cot')continue;const dx=o.x-P.x,dz=o.z-P.z,u=dx*P.c-dz*P.s,v=dx*P.s+dz*P.c,d=Math.hypot(Math.max(0,Math.abs(u)-P.hw),Math.max(0,Math.abs(v)-P.hd));if(d>q||Math.abs(o.y-P.base)>.6)continue;q=d;const m=s=>{const[x,z]=rotb(P.x,P.z,P.a,.36*s,.17);return{x,z,y:P.top+.02,a:P.a,kind:'lie',id:P.id,side:s}};let s=u>=0?1:-1;if(mate.seat&&mate.seat.id==P.id&&mate.seat.side==s||mate.seat&&mate.seat.kind=='lie'&&Math.hypot(mate.seat.x-m(s).x,mate.seat.z-m(s).z)<.3)s=-s;b={...m(s),mate:m(-s)}}return b}
let NAP=null;function sleeping(dt){const s=me.seat;if(!s||s.kind!='lie'){NAP=null;return}if(!NAP){NAP={t:0,p:0};saveLocal();sync()}NAP.t+=dt;if(NAP.t>1.3&&Math.random()<dt*.5)bubbleZ(me);if(NAP.p)return;
 if(NAP.t<2.2)return;if(!isNight()){if(!NAP.said){NAP.said=1;toast(null,'A little rest',(LINK&&!cloudE?'Your farm is saved.':'Your farm is saved on this device.')+' At night you can sleep until morning.')}return}
 const both=!LIVE||mate.seat&&mate.seat.kind=='lie';if(!both){if(!NAP.wait){NAP.wait=1;toast(null,'Good night',(mate==boy?'He':'She')+' can lie down too. When you both sleep, morning comes.')}return}
 if(!LIVE||boss()){const t=clock(),k=(S.made.skip||0)+Math.round(((1.045-t)%1)*DAY*6e4);if(LIVE)Net.tell({Z:k});morning(k)}}
function bubbleZ(o){BUB[o==me?'me':'mate']={t:time+1.6,s:'z z z'}}
function morning(k){if(NAP)NAP.p=1;SFX.play('sleep',.3);fade(()=>{S.made.skip=Math.max(S.made.skip||0,k);touch();setTimeout(()=>{const f=[659,784,988,1175];f.forEach((q,i)=>tone(q,q*1.001,1.0,.045,'sine',i*.16));for(let i=0;i<3;i++)setTimeout(()=>say('bird'),900+i*700);if(NAP)NAP.p=2;sync().then(()=>toast(null,'Good morning',LINK&&!cloudE?'Your farm is saved in your Google sheet.':'Your farm is saved on this device.'))},500)},1700,'Good night')}
// ------------------------------------------------------------------ tools wear, are mended, and get better
const TIER={1:{hp:60,tree:5,ore:4,copper:6,more:0,m:{wood:1,stone:1}},2:{hp:140,tree:4,ore:3,copper:4,crystal:6,more:1,m:{wood:2,stone:2}},3:{hp:320,tree:2,ore:2,copper:3,crystal:4,more:2,m:{wood:3,stone:3}}};
const level=b=>S.made[b+'3']?3:S.made[b+'2']?2:S.made[b]?1:0,hpOf=b=>have('hp'+b),hpMax=b=>TIER[level(b)||1].hp,anyHp=b=>Object.values(S.got).some(q=>q['hp'+b]),fill=b=>{const n=hpMax(b)-hpOf(b);if(n>0)tally('got','hp'+b,n)};
const wear=b=>{tally('use','hp'+b);if(hpOf(b)<1){SFX.play('snap',.6);const n=TOOL[b+(level(b)>1?level(b):'')].n.toLowerCase(),c=TIER[level(b)].m;QUE=0;setTimeout(()=>toast(b+(level(b)>1?level(b):''),'The '+n+' is worn out',`Mend it with ${c.wood} wood and ${c.stone} stone, right where you are.`),250)}};
function mend(b){const c=TIER[level(b)].m;if(canMake(c)<1)return;pay(c);fill(b);stand(me);toil(.8,0,'hammer');for(const d of[.15,.42,.68])SFX.play('tap',.42,d);setTimeout(()=>SFX.play('pop',.25),760);touch();pinned()}
// the button for a tool: use it, mend it, or say what is missing
function toolAct(b,lv,label,f,id,ic_){const l=level(b);if(!l)return[ic_,b=='axe'?'Needs an axe':'Needs a pickaxe',()=>openBag('build')];if(l<lv)return[ic_,lv==2?'Needs a copper pickaxe':'Needs an axe',()=>openBag('craft')];const h=hpOf(b);if(h<1){const c=TIER[l].m,no=lack(c);return no?['ham',no,()=>openBag('build')]:['ham','Mend it',()=>mend(b)]}return[ic_,label,f,1,Math.max(.04,Math.min(1,h/hpMax(b)))]}
const benchNear=()=>PL.some(P=>P.kind=='workbench'&&Math.hypot(P.x-me.x,P.z-me.z)<1.9&&Math.abs(P.base-me.y)<1);

// ------------------------------------------------------------------ rooms: each house has its own, far away from the meadow
// inside(x): are we in one; rooms are numbered, 0 is the house that was always there
const RW=3.2,RDP=2.5,inside=x=>x>60,slotAt=(x,z)=>Math.round((x-150)/24)+8*Math.max(0,Math.round(z/24)),slotXZ=k=>[150+(k%8)*24,(k>>3)*24],doorOf=k=>{if(!k){const h=place.house[0],[x,z]=rotb(h[0],h[2],h[4],.45,1.78);return{x,z,a:h[4]}}for(const o of Object.values(S.ob))if(o.k=='cabin'&&o.n==k){const[x,z]=rotb(o.x,o.z,o.a,0,2.10);return{x,z,a:o.a}}return null};
// where someone is on the map, also when they are indoors
const outPos=o=>{if(!inside(o.x))return o;const d=doorOf(slotAt(o.x,o.z));return d?{x:d.x,z:d.z,y:hgt(d.x,d.z)}:{x:0,z:0,y:0}};
const WALLS=[];for(const k of['roomF','wallL','wallD','wallS'])place[k]=[];
function rooms(){for(const k of['roomF','wallL','wallD','wallS'])place[k]=[];WALLS.length=0;const L=[0];for(const o of Object.values(S.ob))if(o.k=='cabin')L.push(o.n);for(const n of L){const[X,Z]=slotXZ(n);place.roomF.push([X,0,Z,1,0,0,0,0]);for(const[k,x,z,a]of[['wallL',0,-RDP,0],['wallD',0,RDP,Math.PI],['wallS',-RW,0,Math.PI/2],['wallS',RW,0,-Math.PI/2]]){const p=[X+x,0,Z+z,1,a,0,0,0];place[k].push(p);WALLS.push([p,Math.sin(a),Math.cos(a)])}}}
function wallsNow(){if(!inside(cam.t[0]))return;for(const[p,nx,nz]of WALLS)p.hide=(cam.e[0]-p[0])*nx+(cam.e[2]-p[2])*nz<.25?1:0}
// the edge of the room; you cannot walk through it
const roomEdge=(o,r)=>{const[X,Z]=slotXZ(slotAt(o.x,o.z));o.x=X+cl(o.x-X,-RW+r+.04,RW-r-.04);o.z=Z+cl(o.z-Z,-RDP+r+.04,RDP-r-.04)};
const FURN=[['cot',-2.28,-1.38,0],['rug',.35,.25,0],['shelf',.05,-2.28,0],['lamp',-1.05,-2.12,0],['table',1.75,-1.1,.2],['stool',1.0,-1.0,0],['stool',2.42,-1.35,0],['pot',2.75,1.9,1],['workbench',2.35,.75,-Math.PI/2]];
function furnish(){if(S.made.home)return;S.made.home=1;FURN.forEach(([k,x,z,a],i)=>{S.ob['h'+i]=S.ob['h'+i]||{k,x:150+x,y:0,z,a:+a.toFixed(3),s:1,u:1}})}
let FADE=0;function fade(f,ms=260,t=''){const e=$('#fd');e.hidden=false;e.textContent=t;requestAnimationFrame(()=>requestAnimationFrame(()=>e.classList.add('on')));FADE=1;setTimeout(()=>{f();setTimeout(()=>{e.classList.remove('on');setTimeout(()=>{e.hidden=true;FADE=0},300)},90)},ms)}
function goIn(k,led){if(FADE)return;if(me.has)putDown();if(LIVE&&HL&&!FOL&&!led)Net.tell({I:k});doorT=.45;SFX.play('door',.45);const bring=!LIVE&&dist(me,mate)<9;fade(()=>{const[X,Z]=slotXZ(k);HOLD=0;LEAD=null;for(const[o,dx]of bring?[[me,.0],[mate,.55]]:[[me,led?.55:0]]){stand(o);o.clm=null;o.x=X+dx;o.z=Z+RDP-.75;o.y=0;o.a=Math.PI;o.gr=1;o.vx=o.vz=0;o.off=0}yaw=0;pit=.34;snap=1;cam.fy=null})}
function goOut(e,led){if(FADE)return;if(LIVE&&HL&&!FOL&&!led)Net.tell({I:-1});doorT=.45;const d=doorOf(slotAt(me.x,me.z))||{x:0,z:3,a:0};SFX.play('door',.45);const bring=!LIVE&&inside(mate.x);if(me.has)putDown();fade(()=>{HOLD=0;LEAD=null;for(const[o,s]of bring?[[me,0],[mate,.55]]:[[me,led?.55:0]]){stand(o);o.clm=null;o.x=d.x+Math.cos(d.a)*s+Math.sin(d.a)*.1;o.z=d.z-Math.sin(d.a)*s+Math.cos(d.a)*.1;o.y=ground(o.x,o.z,99>0?hgt(o.x,o.z)+.6:0);o.a=d.a;o.gr=1;o.vx=o.vz=0;o.off=0}yaw=d.a+Math.PI;pit=.13;snap=1;cam.fy=null})}
// every door outdoors: the house and its wall, how far to the side the door is, and the room behind it
const doors=()=>{const h=place.house[0],D=[{x:h[0],z:h[2],y:h[1],a:h[4],u:.45,v:1.33,k:0}];for(const o of Object.values(S.ob))if(o.k=='cabin')D.push({x:o.x,z:o.z,y:o.y,a:o.a,u:0,v:1.43,k:o.n});return D};
const atDoor=(d,o)=>{const dx=o.x-d.x,dz=o.z-d.z,c=Math.cos(d.a),s=Math.sin(d.a);return[dx*c-dz*s-d.u,dx*s+dz*c-d.v]};
function doorNear(){if(me.seat||me.clm)return null;if(inside(me.x)){const[X,Z]=slotXZ(slotAt(me.x,me.z));return Math.abs(me.x-X)<.95&&me.z-Z>RDP-1.15?['door','Go outside',goOut]:null}
 for(const d of doors()){const[u,v]=atDoor(d,me);if(Math.abs(u)<1.05&&v>-.25&&v<1.25&&me.y<d.y+1.1)return['door','Go inside',()=>goIn(d.k)]}return null}
// or simply walk into it
let PUSH=null,pushT=0,doorT=0;function doorway(dt){doorT-=dt;const w=PUSH;PUSH=null;let hit=null;if(w&&!FADE&&doorT<0&&!me.seat&&!me.clm&&!FOL&&!me.hand){if(inside(me.x)){const[X,Z]=slotXZ(slotAt(me.x,me.z));if(Math.abs(me.x-X)<.62&&me.z-Z>RDP-.34&&w[1]>.55)hit=goOut}else for(const d of doors()){const[u,v]=atDoor(d,me);if(Math.abs(u)<.62&&v<.24&&v>-.3&&me.y<d.y+.8&&-(w[0]*Math.sin(d.a)+w[1]*Math.cos(d.a))>.5)hit=()=>goIn(d.k)}}
 pushT=hit?pushT+dt:0;if(pushT>.13){pushT=0;hit()}
}
// a small sign over the door when you come near
function doorSign(){
 const e=$('#dl');let D=null,m=4.6;if(!inside(me.x)&&!FADE&&!me.seat&&$('#tr').hidden)for(const d of doors()){const[u,v]=atDoor(d,me),l=Math.hypot(u,v);if(v>-.3&&l<m){m=l;D=d}}
 const q=D&&(()=>{const[x,z]=rotb(D.x,D.z,D.a,D.u,D.v-.1);return proj([x,D.y+1.78+.03*Math.sin(time*3),z])})();if(!q||q[0]<40||q[0]>cv.clientWidth-40||q[1]<70){e.hidden=true;return}e.hidden=false;e.onclick=()=>{wake();goIn(D.k)};e.style.transform=`translate(${q[0]}px,${q[1]}px) translate(-50%,-100%)`}
const freeSlot=()=>{const u=new Set(Object.values(S.ob).map(o=>o.n));let k=1+Math.random()*62|0;while(u.has(k))k=1+k%62;return k};
// a house that is taken down gives back what stood in it, too
function emptyRoom(n){const c={};for(const[id,o]of Object.entries(S.ob))if(inside(o.x)&&slotAt(o.x,o.z)==n){for(const k in COST[o.k])c[k]=(c[k]||0)+COST[o.k][k];delete S.ob[id];S.dead[id]=now()}for(const k in c)tally('got',k,c[k]);return c}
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

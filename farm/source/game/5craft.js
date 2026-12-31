// ------------------------------------------------------------------ gathering and making
// m: what it is called, from: where it comes from
const MAT={wood:{n:'Wood',from:'trees and sticks'},stone:{n:'Stone',from:'pebbles and big stones'},straw:{n:'Straw',from:'tall grass'},clay:{n:'Clay',from:'the stream bank'},wool:{n:'Wool',from:'brushing the sheep'},seedA:{n:'Apple seeds',from:'apple trees'},seedB:{n:'Blossom seeds',from:'blossom trees'},seedP:{n:'Pine cones',from:'pines'}};
const TOOL={axe:{n:'Axe',w:'Fells trees',c:{wood:2,stone:1}},pickaxe:{n:'Pickaxe',w:'Breaks big stones',c:{wood:2,stone:3}}};
const COST={fence:{wood:1},bench:{wood:4},pot:{clay:2},stepstone:{stone:1},hay:{straw:4},bed:{wood:3},campfire:{wood:3,stone:4},lantern:{wood:2,stone:2},birdhouse:{wood:3,straw:1},wall:{stone:3},arch:{wood:4,tulip:3},mushroom:{clay:3,strawberry:2},blanket:{wool:3},table:{wood:4,tulip:1},stool:{wood:2},scarecrow:{wood:2,straw:4,wool:1},bunting:{wood:2,wool:2},swing:{wood:6,straw:3,wool:1},bush:{straw:3},rock:{stone:4},basket:{straw:4},tree:{seedA:1},cherry:{seedB:1}};
const NOBUILD=new Set(['tree','cherry']),nameOf=k=>(MAT[k]||GROW[k]).n;
const canMake=c=>{let n=99;for(const k in c)n=Math.min(n,Math.floor(have(k)/c[k]));return n},pay=(c,s=1)=>{for(const k in c)tally(s>0?'use':'got',k,c[k])};
const lack=c=>{for(const k in c)if(have(k)<c[k])return`Needs ${c[k]-have(k)} ${nameOf(k).toLowerCase()}`;return''};
// ---------- what lies around: it is taken, and after a while there is more
const NODE={stick:{n:18,m:6,g:{wood:1},v:'Pick up'},pebble:{n:15,m:6,g:{stone:1},v:'Pick up'},tuft:{n:24,m:5,g:{straw:2},v:'Cut grass'},ore:{n:9,m:10,g:{stone:4},hit:4,tool:'pickaxe',v:'Break stone'},claypit:{n:6,m:7,g:{clay:3},v:'Dig clay'}};
const REGROW=45,NODES=[];for(const k in NODE)place[k]=[];place.stump=[];
FIX.pine=place.pine.slice();for(const p of FIX.rock)p[1]-=.13*p[3];
{let s=77;const R=()=>(s=(s*16807)%2147483647)/2147483647,clear=(x,z,r)=>{for(const o of Object.values(OB0))if(Math.hypot(o.x-x,o.z-z)<r+(FAT[o.k]||.3))return 0;for(const k of['tree','rock','bush','pine'])for(const p of FIX[k])if(Math.hypot(p[0]-x,p[2]-z)<r+.35)return 0;for(const n of NODES)if(Math.hypot(n.x-x,n.z-z)<r+(n.k=='tuft'?.35:.7))return 0;for(const f of FIND)if(Math.hypot(f.x-x,f.z-z)<1)return 0;return dPath(x,z)>.30&&Math.hypot(x-H0[0],z-H0[1])>2.7&&Math.hypot(x-MI[0],z-MI[1])>3.4};
 const near={stick:[[2.3,7.6],[-1.9,8.9],[-2.6,3.6],[1.7,4.1]],pebble:[[1.5,8.6],[-1.7,4.7],[-2.9,1.9]],tuft:[[2.4,10.6],[-7.6,9.4],[-4.6,3.4]],ore:[[-11.6,1.6],[7.2,-9.6]]};
 for(const k in NODE){const N=NODE[k];let i=0,t=0;while(i<N.n&&t++<6000){const P=near[k]&&near[k][i];let x,z;if(P&&t<4000){[x,z]=P;x+=(R()-.5)*(t%40)*.04;z+=(R()-.5)*(t%40)*.04}else{const a=R()*TAU,r=k=='ore'?9+R()*17:k=='claypit'?R()*24:4+R()*(k=='tuft'?24:19);x=Math.sin(a)*r;z=Math.cos(a)*r}
  const w=dWat(x,z);if(k=='claypit'?!(w>.16&&w<.42&&onBr(x,z)<-.5&&clear(x,z,.9)&&NODES.every(n=>n.k!='claypit'||Math.hypot(n.x-x,n.z-z)>4)):!(w>.45&&clear(x,z,k=='ore'?1.1:.35)))continue;if(k=='ore'&&!P&&NODES.some(n=>n.k=='ore'&&Math.hypot(n.x-x,n.z-z)<5))continue;
  NODES.push({id:k+i,k,x,z,a:R()*TAU,s:k=='ore'?.95+R()*.35:.92+R()*.25});i++;t=0}}
 FIX.rock.forEach((p,i)=>NODES.push({id:'rock'+i,k:'ore',rock:p,x:p[0],z:p[2],a:p[4],s:p[3]}))}
const since=id=>(now()-(S.cut[id]||0))/MIN,ready=n=>since(n.id)>=NODE[n.k].m;
// ---------- trees: the wild ones grow back by themselves, the ones you plant are yours
const TREES=[],WILDT=[];for(const k of['tree','pine'])FIX[k].forEach((p,i)=>WILDT.push({id:k+i,k,p}));
const YIELD={tree:{wood:5,seedA:2},pine:{wood:5,seedP:2},cherry:{wood:4,seedB:2}},HIT=new Map(),FALL=[];
let nodeKey='',NEED=0;
const nodeState=()=>NODES.map(n=>ready(n)?1:0).join('')+WILDT.map(t=>S.cut[t.id]?Math.min(14,Math.floor(since(t.id)/REGROW*14)):'').join('.');
function wilds(){nodeKey=nodeState();for(const k in NODE)place[k]=[];place.stump=[];
 const cov=(x,z)=>PL.some(P=>P.kind!='house'&&P.kind!='step'&&inB(P,x,z,.10));
 for(const n of NODES){n.on=ready(n)&&!cov(n.x,n.z);if(!n.on)continue;if(n.rock){place.rock.push(n.rock);n.y=n.rock[1];solid('rock',n.rock);continue}const l=lean_(n.x,n.z,n.a),y=n.y=hgt(n.x,n.z)-(n.k=='ore'?.04:0),p=[n.x,y,n.z,n.s,n.a,n.k=='tuft'?n.x*1.3+n.z:l.w[0],n.k=='tuft'?.35:-10+l.w[1],0];place[n.k].push(p);n.e=p;if(n.k=='ore'){p.sl=l.w;box(p,0,0,.30*n.s,.25*n.s,.42*n.s,'rock',{sit:0});SOL.push([n.x+Math.cos(n.a)*.27*n.s,n.z-Math.sin(n.a)*.27*n.s,.16*n.s,-9,y+.2])}}
 for(const t of WILDT){const f=S.cut[t.id]?since(t.id)/REGROW:1,p=t.p;if(f>=1){place[t.k].push(p);solid(t.k,p);TREES.push({id:t.id,src:'w',k:t.k,x:p[0],y:p[1],z:p[2],s:p[3],e:p});continue}place.stump.push([p[0],p[1],p[2],Math.min(1.3,p[3]),p[4],0,0,0]);SOL.push([p[0],p[2],.17,-9,p[1]+.3]);if(f>.25){const q=p.slice();q[3]=p[3]*mx(.14,.9,(f-.25)/.75);q[0]+=.16;place[t.k].push(q)}}}
function mark(list,k,id,src,f=1){const p=list[list.length-1];TREES.push({id,src,k,x:p[0],y:p[1],z:p[2],s:p[3],e:p,f})}
// ---------- picking things up, chopping, breaking
let BLOW=null;const chips=(x,y,z,n,k)=>{for(let i=0;i<n;i++){const a=Math.random()*TAU,v=.7+Math.random()*1.3;bit(k=='stone'?'chipS':'chipW',x,y,z,Math.sin(a)*v,1.2+Math.random()*1.6,Math.cos(a)*v,.6,.9)}};
const thunk=(k,g=1)=>{if(k=='stone'){hiss(3200,3,.06,.10*g);tone(1500,1250,.09,.05*g,'triangle');tone(240,150,.08,.10*g)}else{tone(190,95,.12,.17*g,'triangle');hiss(900,1.4,.07,.13*g)}};
function give(c,x,y,z){let i=0;for(const k in c){tally('got',k,c[k]);const n=c[k];for(let j=0;j<Math.min(3,n);j++)setTimeout(()=>fly1(k,x+(Math.random()-.5)*.5,y+.25,z+(Math.random()-.5)*.5),i++*90)}gain(c);tone(520,780,.10,.07,'triangle');tone(780,1040,.12,.05,'sine',.08)}
let gT=0;function gain(c){const e=$('#gt');e.replaceChildren(...Object.keys(c).map(k=>{const d=el('div'),i=el('img');i.src=thumb(k);i.alt='';d.append(i,el('b','','+'+c[k]),el('span','',nameOf(k)+', you have '+have(k)));return d}));e.hidden=false;clearTimeout(gT);gT=setTimeout(()=>e.hidden=true,2600);pinned()}
function gather(n){const N=NODE[n.k];face(me,n.x,n.z,.9);if(N.hit){strike({...n,need:N.hit,tool:N.tool});return}toil(.42);S.cut[n.id]=now();if(n.k=='tuft'){hiss(2600,.8,.22,.12);puff({x:n.x,y:n.y+.2,z:n.z},9,'grass')}else if(n.k=='claypit'){tone(160,90,.16,.12,'sine');puff({x:n.x,y:n.y+.05,z:n.z},8,'dirt')}else stepS(n.k=='stick'?'wood':'stone',1.4);give(N.g,n.x,n.y,n.z);rebuild();touch()}
function strike(t){face(me,t.x,t.z,.9);toil(.55,0,t.tool);BLOW={t:.30,g:t}}
// one blow lands: seen and heard on both devices
function blow(id,n,x,y,z,k,o){const h=HIT.get(id)||{n:0};h.n=n??h.n+1;h.t=time;h.w=1;const d=Math.hypot(x-o.x,z-o.z)||1;h.dx=(x-o.x)/d;h.dz=(z-o.z)/d;HIT.set(id,h);const g=cl(1.2-dist(o,me)/12);thunk(k,o==me?1:g*.7);chips(x-h.dx*.18,y+(k=='stone'?.25:.45),z-h.dz*.18,7,k);if(k!='stone')for(let i=0;i<4;i++)bit('leaf',x+(Math.random()-.5),y+1.6+Math.random()*.5,z+(Math.random()-.5),0,-.2,0,1.3,1.6);return h}
function landed(t){const st=t.tool=='pickaxe',old=HIT.get(t.id);if(old&&time-old.t>25)HIT.delete(t.id);const h=blow(t.id,null,t.x,t.y,t.z,st?'stone':'wood',me),live=NODES.find(n=>n.id==t.id&&n.on)||TREES.find(q=>q.id==t.id);if(!live){HIT.delete(t.id);return}if(LIVE)Net.tell({C:[t.id,0]});if(h.n<t.need)return;HIT.delete(t.id);
 if(st){S.cut[t.id]=now();if(LIVE)Net.tell({C:[t.id,1]});burst(t);give(NODE.ore.g,t.x,t.y,t.z)}
 else{const e=live.f<1?null:YIELD[t.k];if(live.src=='w')S.cut[t.id]=now();else{const b=live.src=='o'?S.ob:S.pl;delete b[t.id];S.dead[t.id]=now()}if(LIVE)Net.tell({C:[t.id,1,r2(h.dx),r2(h.dz)]});timber(live,h.dx,h.dz);const c=e||{wood:1,[Object.keys(YIELD[t.k])[1]]:1};setTimeout(()=>{give(c,t.x+h.dx*.8,t.y,t.z+h.dz*.8);touch()},live.f<1?200:1150)}
 rebuild();touch()}
function burst(t){thunk('stone',.9);chips(t.x,t.y+.2,t.z,14,'stone');puff({x:t.x,y:t.y+.05,z:t.z},10,'dirt')}
function timber(t,dx,dz){FALL.push({k:t.k,p:t.e.slice(),dx,dz,t:0});tone(120,70,.5,.10,'sawtooth')}
const byId=id=>NODES.find(n=>n.id==id)||TREES.find(t=>t.id==id);
function mateHit(c){const t=byId(c[0]);if(!t)return;const st=!t.src;if(!c[1]){blow(t.id,null,t.x,t.y??hgt(t.x,t.z),t.z,st?'stone':'wood',mate);return}HIT.delete(t.id);if(st)burst({x:t.x,y:t.y||0,z:t.z});else timber(t,num(c[2])?c[2]:0,num(c[3])?c[3]:1)}
// ---------- each moment
function crafting(dt){if(BLOW&&(BLOW.t-=dt)<=0){const g=BLOW.g;BLOW=null;landed(g)}if(NEED||growT<.06&&nodeKey!=nodeState()){NEED=0;rebuild()}
 for(const h of HIT.values())h.w=Math.max(0,h.w-dt*2.2);
 for(let i=FALL.length;i--;){const f=FALL[i];f.t+=dt;if(!f.hit&&f.t>.95){f.hit=1;const s=f.p[3],g=cl(1.3-Math.hypot(f.p[0]-me.x,f.p[2]-me.z)/16);tone(85,45,.35,.30*g,'triangle');hiss(700,.7,.45,.22*g);for(let j=0;j<22;j++){const r=.3+Math.random()*1.7*s;bit(j%2?'leaf':'dust',f.p[0]+f.dx*r+(Math.random()-.5)*.7,f.p[1]+.25+Math.random()*.4,f.p[2]+f.dz*r+(Math.random()-.5)*.7,(Math.random()-.5)*1.6,.6+Math.random()*1.4,(Math.random()-.5)*1.6,.9,1.7)}}if(f.t>1.75)FALL.splice(i,1)}
 for(const n of NODES)if(n.on&&(n.k=='stick'||n.k=='pebble')&&Math.random()<dt*.10&&Math.hypot(n.x-me.x,n.z-me.z)<8)bit('star',n.x,n.y+.12,n.z,0,.3,0,.8,.5);
 for(const o of Object.values(S.ob))if(o.k=='campfire'&&Math.hypot(o.x-me.x,o.z-me.z)<16){if(Math.random()<dt*5){const a=Math.random()*TAU;bit('fire',o.x+Math.sin(a)*.08,o.y+.30,o.z+Math.cos(a)*.08,(Math.random()-.5)*.3,.7+Math.random()*.6,(Math.random()-.5)*.3,.9,.28)}if(Math.random()<dt*5)hiss(1500+Math.random()*2500,4,.03,.05*cl(1.2-Math.hypot(o.x-me.x,o.z-me.z)/8))}}
for(const[k,n,r,c]of[['chipW',4,.026,[.86,.72,.52]],['chipS',5,.024,[.80,.82,.82]],['fire',7,.085,[.99,.74,.66]],['fire2',7,.080,[1,.93,.74]]])BM[k]=disc(n,r,c);
// flames: leaf shapes that always face you, each licking at its own pace
const FLM=[[.115,.46,[.93,.55,.53]],[.082,.33,[.99,.80,.60]],[.050,.21,[1,.96,.82]]].map(([w,h,c])=>{const V=[],I=[],n=9;for(let r=0;r<=n;r++){const t=r/n,R=w*Math.pow(Math.sin(Math.PI*Math.min(1,.16+t*.84)),.9)*(1-t*.35)*(r==n?0:1),y=h*t;for(const e of[-1,1])V.push([R*e+.035*h*Math.sin(t*4),y,0,0,.6,.8,...c.map(v=>v*(1-.10*t)),1,9]);if(r<n)I.push(r*2,r*2+1,r*2+2,r*2+2,r*2+1,r*2+3)}return build(V,I)});
function flames(p){for(let l=0;l<3;l++){const L=[];for(const q of place.campfire){const cy=Math.atan2(cam.e[0]-q[0],cam.e[2]-q[2]),c=Math.cos(cy),s=Math.sin(cy);for(let i=0;i<4-l;i++){const o=(i-(3-l)/2)*(l?.075:.095),f=.86+.17*Math.sin(time*(7.3+i*1.9)+i*2.1+l+q[0])+.09*Math.sin(time*13.7+i*4+q[2]),d=.02*l+.004*i,big=1-Math.abs(o)*2.6;L.push([q[0]+c*(o+.012*Math.sin(time*5+i))+s*d,q[1]+.055,q[2]-s*o+c*d,f*big*1.05*q[3],cy+(i%2?Math.PI*0:0),0,0,0])}}if(L.length){setI(FLM[l],L,1);draw1(p,FLM[l],0)}}}
// a matrix that tips something over, in the direction it is hit
const tip=(p,dx,dz,an)=>{const c0=Math.cos(p[4]),s0=Math.sin(p[4]),x=c0*dx-s0*dz,z=s0*dx+c0*dz,c=Math.cos(an),s=Math.sin(an),t=1-c,ax=z,az=-x;/* around (z,0,-x) */const m=new Float32Array(IDf);m[0]=t*ax*ax+c;m[1]=s*az;m[2]=t*ax*az;m[4]=-s*az;m[5]=c;m[6]=s*ax;m[8]=t*ax*az;m[9]=-s*ax;m[10]=t*az*az+c;m[3]=m[7]=m[11]=0;m[15]=1;return m};
const one=(p,k,q,m,id)=>{gl.uniformMatrix4fv(p.u.uB,false,m);setI(M[k],[q],1);draw1(p,M[k],id);gl.uniformMatrix4fv(p.u.uB,false,IDf)};
function craftDraw(p){flames(p);for(const f of FALL){const u=Math.min(1,f.t/.95),b=f.t>.95?Math.sin(Math.min(1,(f.t-.95)/.3)*Math.PI)*.07:0,an=1.50*Math.pow(u,2.6)-b,q=f.p.slice();q[6]=q[6]<-5?0:q[6];if(q[6]==0)q[5]=0;q[7]=0;q[3]*=1-sm(1.35,1.75,f.t);one(p,f.k,q,tip(q,f.dx,f.dz,an),.7)}
 for(const[id,h]of HIT){const t=TREES.find(q=>q.id==id);if(t)t.e.hide=h.w>.01?1:0;if(t&&h.w>.01)one(p,t.k,t.e,tip(t.e,h.dx,h.dz,.055*h.w*Math.sin((1-h.w)*17)),.7)}
 for(const o of[me,mate])if(o.toilT>0&&o.tool&&M[o.tool]&&o.bf){const m4_=o.bf.subarray(160,176),m=new Float32Array(IDf),L=new Float32Array(16),hx=.183,hy=.540,hz=.012;/* in the right hand, blade forward */const a=1.45,c=Math.cos(a),s=Math.sin(a);L.set([1,0,0,0,0,c,s,0,0,-s,c,0,hx,hy,hz,1]);m.set(mul(m4_,L),0);one(p,o.tool,[o.x,o.y,o.z,o.s*1.25,o.a,0,0,0],m,.9)}}
// ---------- what you are saving up for, kept on the screen
let PIN=null;try{PIN=localStorage.farmPin||null}catch{}
const setPin=k=>{PIN=k;try{k?localStorage.farmPin=k:localStorage.removeItem('farmPin')}catch{}pinned()};
const costOf=k=>TOOL[k]?TOOL[k].c:COST[k],chipsOf=(c,few)=>{const r=el('span','co');for(const k in c){const h=have(k),s=el('span',h<c[k]?'lo':''),i=el('img');i.src=thumb(k);i.alt=nameOf(k);s.append(i,few?Math.min(h,c[k])+'/'+c[k]:''+c[k]);r.append(s)}return r};
function pinned(){if(!S||!M)return;const k=PIN&&!(TOOL[PIN]&&S.made[PIN])?PIN:!S.made.axe?'axe':!S.made.pickaxe?'pickaxe':null,e=$('#pn');if(!k||!costOf(k)){e.hidden=true;return}const c=costOf(k),ok=canMake(c)>0;e.hidden=false;e.classList.toggle('ok',ok);const i=el('img','pi');i.src=thumb(k);i.alt='';e.replaceChildren(i,el('b','',ok?'Make the '+(TOOL[k]||{n:THING[k]}).n.toLowerCase():(TOOL[k]||{n:THING[k]}).n),chipsOf(c,1));e.onclick=()=>{wake();if(ok)make(k);else openBag('build')}}
function make(k){shut();const c=costOf(k);if(canMake(c)<1){setPin(k);return}if(TOOL[k]){pay(c);S.made[k]=now();stand(me);toil(1.1,0,'hammer');chord();setTimeout(()=>toast(k,'You made the '+TOOL[k].n.toLowerCase(),TOOL[k].w+'. It lasts forever, and you both have it.'),500);if(PIN==k)setPin(null);touch();pinned();return}if(PIN==k)setPin(null);stand(me);hand({type:'build',k,a:me.a+Math.PI,s:1})}

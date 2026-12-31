// ------------------------------------------------------------------ the two of you, live
// Public relays introduce the two devices (they meet under a scrambled form of the farm link), then they talk directly if they can.
const rid=()=>Math.random().toString(36).slice(2,10).padEnd(8,'0');
const Net=(()=>{
  const RELAYS=window.__relays||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'],D=RELAYS.length,enc=new TextEncoder,dec=new TextDecoder,now=()=>performance.now();
  const str=s=>{const b=enc.encode(s);return[b.length>>8,b.length&255,...b]},pack=(h,body)=>{const l=[];let n=body.length;do{let d=n%128;n=Math.floor(n/128);l.push(n?d|128:d)}while(n);const u=new Uint8Array(1+l.length+body.length);u[0]=h;u.set(l,1);u.set(body,1+l.length);return u};
  // the relays are public: the meeting place is named after a slow hash of the code, and the devices' addresses are sent encrypted
  let turn=0,key=null;const hex=u=>[...u].map(b=>b.toString(16).padStart(2,'0')).join('');
  const derive=async c=>{try{const S=crypto.subtle,k=await S.importKey('raw',enc.encode(c),'PBKDF2',false,['deriveBits']),b=new Uint8Array(await S.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode('meadow, two'),iterations:200000},k,384));return[hex(b.slice(0,16)),await S.importKey('raw',b.slice(16),'AES-GCM',false,['encrypt','decrypt'])]}catch{return[c,null]}};
  const seal=async o=>{const iv=crypto.getRandomValues(new Uint8Array(12)),d=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify(o)))),u=new Uint8Array(12+d.length);u.set(iv);u.set(d,12);let s='';for(const b of u)s+=String.fromCharCode(b);return btoa(s)};
  const unseal=async s=>{const u=Uint8Array.from(atob(s),c=>c.charCodeAt(0));return JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},key,u.slice(12))))};
  let topic='',relays=[],timer=0,ep='',peer=null,code='',full=0;const me=(()=>{try{return sessionStorage.farmme||=rid()}catch{return rid()}})(),seen=new Set;
  const N={onMsg(){},onLive(){},onJoin(){},onPeer(){},onBye(){},live:()=>null,info:()=>0,
    get on(){return!!topic},get code(){return code},get peer(){return peer},get me(){return me},get ready(){return relays.some(r=>r.up)},get full(){return full>now()},
    get rtt(){const r=best();return r<0||!peer?0:Math.round(med(peer.r[r].rtt)||0)},get direct(){return best()===D},silent:()=>peer?now()-peer.heard:0,
    open(c){this.close();code=c;ep=rid();seen.clear();const my=++turn;derive(c).then(([name,k])=>{if(my!==turn)return;topic='hush-little-moon/meadow/'+name;key=k;relays=RELAYS.map((_,i)=>new Relay(i));timer=setInterval(pump_,100)})},
    close(){if(peer)raw({bye:1},-1);turn++;clearInterval(timer);for(const r of relays)r.stop();relays=[];peer?.pc?.close();peer=null;topic=''},
    // must arrive
    tell(b){if(!peer)return;peer.out.push({n:++peer.n,b,t:0,c:0});if(peer.out.length>400){peer.out=[];peer.n=0;ep=rid();N.onJoin()}post()},
    // may get lost, the next one is newer anyway
    now(o){post(o)}};
  class Relay{constructor(i){this.i=i;this.up=false;this.tries=0;this.dead=false;this.open()}
    stop(){this.dead=true;this.up=false;try{this.ws?.close()}catch{}}
    open(){if(this.dead)return;this.tries++;let ws,buf=new Uint8Array(0),done=false,beat=0;const end=()=>{if(done)return;done=true;clearInterval(beat);clearTimeout(slow);this.up=false;try{ws?.close()}catch{}if(!this.dead)setTimeout(()=>this.open(),Math.min(12000,1200*this.tries))},slow=setTimeout(end,12000);
      try{ws=new WebSocket(RELAYS[this.i],'mqtt')}catch{return end()}this.ws=ws;ws.binaryType='arraybuffer';ws.onclose=ws.onerror=end;ws.onopen=()=>ws.send(pack(0x10,[...str('MQTT'),4,2,0,30,...str('hlm'+rid()+rid())]));
      ws.onmessage=e=>{const a=new Uint8Array(e.data),b=new Uint8Array(buf.length+a.length);b.set(buf);b.set(a,buf.length);buf=b;
        for(;;){if(buf.length<2)return;let n=0,m=1,p=1,d;do{if(p>=buf.length)return;d=buf[p++];n+=(d&127)*m;m*=128}while(d&128);if(buf.length<p+n)return;const kind=buf[0]>>4,q=buf[0]>>1&3,body=buf.slice(p,p+n);buf=buf.slice(p+n);
          if(kind===2){if(body[1])return end();ws.send(pack(0x82,[0,1,...str(topic),0]))}
          else if(kind===9){clearTimeout(slow);this.up=true;this.tries=1;beat=setInterval(()=>{try{ws.send(new Uint8Array([0xC0,0]))}catch{}},20000);hello()}
          else if(kind===3){const tl=body[0]*256+body[1];hear_(this.i,dec.decode(body.slice(2+tl+(q?2:0))))}}}}
    send(s){if(!this.up||this.ws.readyState!==1)return false;try{this.ws.send(pack(0x30,[...str(topic),...enc.encode(s)]));return true}catch{return false}}}
  const med=a=>a.length?[...a].sort((x,y)=>x-y)[a.length>>1]:0,open_dc=()=>peer?.dc?.readyState==='open';
  // the best way right now: the direct line if it is alive, else the quicker relay
  const best=()=>{if(!peer)return-1;const t=now();if(open_dc()&&t-peer.r[D].heard<2600)return D;let b=-1,v=1e9;for(let i=0;i<D;i++){const R=peer.r[i];if(relays[i]?.up&&t-R.heard<9000){const m=med(R.rtt)||900;if(m<v){v=m;b=i}}}return b};
  const raw=(o,r)=>{const s=JSON.stringify({f:me,e:ep,v:VER,...(peer?{to:peer.id,k:[peer.ep,peer.in]}:{}),...o});if(r===D){if(open_dc())try{peer.dc.send(s);return}catch{}r=-1}if(r>=0&&relays[r]?.up)relays[r].send(s);else for(const q of relays)q.send(s)};
  const hello=()=>{if(!peer)raw({hi:1},-1)};
  const post=(o={})=>{if(!peer)return;const t=now(),rto=Math.max(450,2.2*(N.rtt||400)),due=peer.out.filter(m=>!m.t||t-m.t>rto).slice(0,6);let again=false;for(const m of due){m.t=t;if(++m.c>2)again=true}if(due.length)o.r=due.map(m=>[m.n,m.b]);peer.ack=false;raw(o,due.length&&(again||!open_dc())?-1:best())};
  let beats=0;const pump_=()=>{beats++;const t=now();if(!peer){if(beats%14===0)hello();return}
    const L=N.live();if(L)post(L);else if(peer.ack||peer.out.some(m=>!m.t||t-m.t>Math.max(450,2.2*(N.rtt||400))))post();
    if(beats%10===0){const b=best(),all=beats%40===0||b<0||t-peer.heard>2500;for(let i=0;i<=D;i++)if((i===b||all||i===D)&&(i===D?open_dc():relays[i]?.up)){const R=peer.r[i];R.n++;R.wait.set(R.n,t);if(R.wait.size>20)R.wait.delete(R.wait.keys().next().value);raw({p:R.n,i:N.info()},i)}}
    if(peer.dc&&t-peer.r[D].heard>9000&&t-peer.dt>9000){peer.pc?.close();peer.dc=null}
    if(key&&me<peer.id&&!peer.dc&&t>peer.next&&relays.some(r=>r.up)){peer.next=t+Math.min(40000,9000*++peer.tries);offer(peer)}};
  const newPeer=(id,e)=>({id,ep:e,in:0,n:0,out:[],hold:new Map,heard:now(),ack:false,r:Array.from({length:D+1},()=>({heard:-1e9,n:0,rtt:[],wait:new Map})),pc:null,dc:null,g:0,tries:0,next:now()+800,dt:0,info:0});
  const hear_=(r,s)=>{let m;try{m=JSON.parse(s)}catch{return}if(!m||typeof m.f!=='string'||m.f===me||m.f.length>12||typeof m.e!=='string'||m.to&&m.to!==me)return;
    if(m.busy&&!peer){full=now()+6000;return}
    if(m.bye){if(peer&&peer.id===m.f){peer.pc?.close();peer=null;N.onBye()}return}
    if(!peer||peer.id!==m.f){
      // already together with someone: a third device has to wait until that one has gone quiet
      if(peer&&now()-peer.heard<7000){if(m.hi)for(const q of relays)q.send(JSON.stringify({f:me,e:ep,to:m.f,busy:1}));return}
      peer?.pc?.close();peer=newPeer(m.f,m.e);N.onPeer();N.onJoin();raw({p:0},-1)}
    else if(peer.ep!==m.e){peer.ep=m.e;peer.in=0;peer.hold.clear();peer.out=[];peer.n=0;peer.pc?.close();peer.dc=null;peer.next=now()+800;peer.tries=0;N.onJoin()}
    const P=peer,R=P.r[r],t=now();P.heard=R.heard=t;P.v=m.v;
    if(Array.isArray(m.k)){if(m.k[0]===ep)P.out=P.out.filter(q=>q.n>m.k[1])}
    if(m.p)raw({pa:m.p},r);if(m.pa&&R.wait.has(m.pa)){R.rtt.push(t-R.wait.get(m.pa));if(R.rtt.length>12)R.rtt.shift();R.wait.delete(m.pa)}if(m.i!==undefined)P.info=m.i;
    if(m.w&&typeof m.u==='string'&&!seen.has(m.u)){seen.add(m.u);if(key&&typeof m.w==='string')unseal(m.w).then(w=>peer===P&&signal(P,w)).catch(()=>{})}
    if(Array.isArray(m.r)){P.ack=true;for(const q of m.r)if(q[0]>P.in&&q[0]<P.in+500)P.hold.set(q[0],q[1]);while(P.hold.has(P.in+1)){const b=P.hold.get(++P.in);P.hold.delete(P.in);try{N.onMsg(b)}catch(e){console.error(e)}if(peer!==P)return}}
    if(m.z)try{N.onLive(m)}catch(e){console.error(e)}};
  /* the direct line */
  const tell=async w=>{const s=await seal(w);if(peer)raw({u:rid(),w:s},-1)};
  const line=p=>{p.pc?.close();const pc=p.pc=new RTCPeerConnection({iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}]});p.dc=null;return pc},wire=(p,dc)=>{p.dc=dc;p.dt=now();dc.onmessage=e=>{if(peer===p)hear_(D,e.data)};dc.onopen=()=>{p.tries=0;p.r[D].heard=now()};dc.onclose=()=>{if(p.dc===dc)p.dc=null}};
  const gathered=pc=>new Promise(q=>{if(pc.iceGatheringState==='complete')return q();pc.addEventListener('icegatheringstatechange',()=>pc.iceGatheringState==='complete'&&q());setTimeout(q,3000)});
  const offer=async p=>{if(!window.RTCPeerConnection)return;try{const pc=line(p),g=++p.g;wire(p,pc.createDataChannel('m',{ordered:false,maxRetransmits:0}));await pc.setLocalDescription(await pc.createOffer());await gathered(pc);if(p.g===g&&peer===p)tell({g,o:pc.localDescription.sdp})}catch{}};
  const signal=async(p,w)=>{if(typeof w.o==='string'&&me>p.id&&window.RTCPeerConnection){const pc=line(p);pc.ondatachannel=e=>wire(p,e.channel);await pc.setRemoteDescription({type:'offer',sdp:w.o});await pc.setLocalDescription(await pc.createAnswer());await gathered(pc);if(p.pc===pc&&peer===p)tell({g:w.g,a:pc.localDescription.sdp})}
    else if(typeof w.a==='string'&&w.g===p.g&&p.pc?.signalingState==='have-local-offer')await p.pc.setRemoteDescription({type:'answer',sdp:w.a})};
  return N})();
const TOOLS=['axe','pickaxe','hammer'];let LIVE=0,FOL=0,FOLT=0,HL=0,ASKO=null,ASKI=null,SAY=null,saw=0;const BUF=[],DLY={off:1e9,d:.35,late:[],lastT:-1};const r2=v=>Math.round(v*100)/100,r3=v=>Math.round(v*1000)/1000;
const DEV=(()=>{try{return localStorage.farmDev||=rid()}catch{return rid()}})();
const boss=()=>!LIVE||!Net.peer||Net.me<Net.peer.id;
// which animals I am moving: the ones I touch, and on one of the two devices all the others
const mine=a=>a.by==me||me.go==a||(a.own||0)>time,ours=a=>!LIVE||(boss()?!(a.rem>time)||mine(a):mine(a));
let lastS=0,lastA=0;
Net.live=()=>{if(!S||document.hidden)return null;const t=performance.now()/1000,still=me.v<.05&&me.still>1&&!me.clm&&!(me.toilT>0)&&me.gr;if(t-lastS<(still?.5:Net.direct?.095:.17))return null;lastS=t;const o=me,c=o.clm,s=o.seat;
 const z=[r3(t),r2(o.x),r2(o.y),r2(o.z),r2(((o.a%TAU)+TAU)%TAU),(o.gr?1:0)|(o.toilT>0?2:0)|(o.pour&&o.toilT>0?4:0)|(ASKO?ASKO.k=='hug'?8:16:0)|(HL&&!FOL?32:0)|(o.wv>0?64:0)|(o.eatT>0?128:0),c?[c.long?1:0,c.lad?1:0,r2(c.ph||c.t*7.5),r2(c.ot||0)]:0,s?[s.kind,r2(s.x),r2(s.y),r2(s.z),r2(s.a),s.id||0]:0,o.has?AN.indexOf(o.has):-1,o.go&&o.petT>0?AN.indexOf(o.go):-1,me.k=='girl'?0:1,o.toilT>0&&o.tool?1+TOOLS.indexOf(o.tool):0];
 const m={z};if(t-lastA>(Net.direct?.16:.33)){lastA=t;const L=[];AN.forEach((a,i)=>{if(ours(a))L.push([i,r2(a.x),r2(a.y),r2(a.z),r2(((a.a%TAU)+TAU)%TAU),r2(a.v),r2(a.rest||0),(a.hap>0?1:0)|(a.zz?2:0)|(a.act?4:0)|(a.air?8:0)|(a.sw?16:0)|(mine(a)?32:0)])});if(L.length)m.n=L}{const w=wildNet(t);if(w)m.wl=w}return m};
const num=v=>typeof v=='number'&&isFinite(v);
Net.onLive=m=>{const z=m.z;if(!Array.isArray(z)||!z.slice(0,6).every(num)||Math.hypot(z[1],z[3])>900)return;const t=performance.now()/1000,o=t-z[0];
 // the two clocks: the quickest message seen lately, and how late the others are
 DLY.late.push([t,o]);while(DLY.late.length>60||DLY.late.length&&t-DLY.late[0][0]>8)DLY.late.shift();const L=DLY.late.map(q=>q[1]).sort((a,b)=>a-b);DLY.off=L[0];DLY.want=cl((L[Math.floor(L.length*.94)]-L[0])+(Net.direct?.10:.19),.12,.95);
 if(!BUF.length||z[0]>BUF[BUF.length-1][0]){BUF.push(z);if(BUF.length>40)BUF.shift()}else{const i=BUF.findIndex(q=>q[0]>=z[0]);if(i>=0&&BUF[i][0]!=z[0])BUF.splice(i,0,z)}
 if(!LIVE)enter();
 if(Array.isArray(m.wl)&&!boss())wildHear(m.wl);
 if(Array.isArray(m.n))for(const q of m.n){const a=AN[q[0]];if(!a||!q.every(num)||mine(a)||a.by==me)continue;a.to=q;if(q[7]&32)a.rem=time+1.2;else if(boss())continue;if(q[7]&1&&!(a.was&1)&&dist(a,me)<12){say(a.k);hearts(a,2)}a.was=q[7]}};
function enter(){LIVE=1;DLY.d=DLY.want||.4;if(HOLD||LEAD||HUG){HOLD=0;LEAD=null;HUG=null}mate.clm=null;stand(mate);mate.go=null;mate.err=null;chord();toast(null,(mate==boy?'He':'She')+' is here','You are in the meadow together now.');$('#em').hidden=false;note()}
function leave(why){if(!LIVE)return;LIVE=0;BUF.length=0;DLY.late.length=0;if(FOL||HL)HOLD=0;FOL=HL=0;ASKO=ASKI=null;HUG=null;if(mate.has){mate.has.by=null;mate.has=null}mate.clm=null;stand(mate);mate.gr=1;mate.toilT=0;mate.y=ground(mate.x,mate.z,mate.y+.3);mate.t=2;mate.m=0;for(const a of AN){a.to=null;a.rem=0;if(!a.air){a.hx=a.x;a.hz=a.z}}$('#em').hidden=$('#es').hidden=true;if(why)toast(null,(mate==boy?'He':'She')+' has gone','Everything you did together is kept.');note()}
Net.onPeer=()=>{SENT.clear();saw=0};
// a device has joined, or came back with an empty memory: tell each other who is who, and compare the two farms
let upAt=0;Net.onJoin=()=>{SENT.clear();if(!S)return;upAt=Math.round(performance.now());Net.tell({W:me.k,n:Net.me,up:upAt});share()};
Net.onBye=()=>leave(1);
// ---------- one farm on two devices: only what changed goes over the line
const SENT=new Map();function share(){if(!Net.peer||!S)return;const P=[],add=(t,k,v,u)=>{if(SENT.get(t+k)===u)return;SENT.set(t+k,u);P.push([t,k,v])};
 for(const k in S.ob)add('ob',k,S.ob[k],S.ob[k].u||0);for(const k in S.pl){const p=S.pl[k];add('pl',k,{k:p.k,x:p.x,z:p.z,a:p.a,t:p.t,w:p.w,b:p.b,u:p.u},p.u||0)}for(const k in S.dead)add('dead',k,S.dead[k],S.dead[k]);for(const k in S.found)add('found',k,S.found[k],1);for(const k in S.inv)add('inv',k,S.inv[k],S.inv[k]);for(const t of['cut','made'])for(const k in S[t])add(t,k,S[t][k],S[t][k]);
 for(const t of['got','use'])for(const d in S[t])add(t,d,{...S[t][d]},JSON.stringify(S[t][d]));for(const d in S.love)add('love',d,{...S.love[d]},JSON.stringify(S.love[d]));
 for(let i=0;i<P.length;i+=18)Net.tell({F:P.slice(i,i+18)})}
const BAD=new Set(['__proto__','constructor','prototype']);
function patch(P){const q={ob:{},pl:{},dead:{},inv:{},found:{},love:{girl:{},boy:{}},got:{},use:{},cut:{},made:{}},N=[];for(const e of P){if(!Array.isArray(e)||!q[e[0]]||BAD.has(e[1]))continue;const[t,k,v]=e;if(t=='ob'&&!(v&&THING[v.k]&&num(v.x)&&num(v.y)&&num(v.z)&&num(v.a)&&num(v.s))||t=='pl'&&!(v&&GROW[v.k]&&num(v.x)&&num(v.z)&&num(v.t)))continue;q[t][k]=v;SENT.set(t+k,t=='ob'||t=='pl'?v.u||0:t=='dead'||t=='inv'||t=='cut'||t=='made'?v:t=='found'?1:JSON.stringify(v))}
 const was=S,h=me.hand;if(h&&h.from&&(q.ob[h.from]||q.dead[h.from]))hand(null);S=merge(S,q);if(saw)for(const k in q.found)if(!was.found[k]){const f=FIND[k];if(f)toast(f.k,(mate==boy?'He':'She')+' found '+(GROW[f.k]?GROW[f.k].n.toLowerCase().replace(/s$/,'')+' seeds':NOBUILD.has(f.k)?'tree seeds':'something to build: '+THING[f.k].toLowerCase()),`${Object.keys(S.found).length} of ${FIND.length} found`)}
 if(saw)for(const k in q.ob)if(S.ob[k]===q.ob[k]&&S.ob[k].u!=was.ob[k]?.u){POP.set(k,0);if(Math.hypot(q.ob[k].x-me.x,q.ob[k].z-me.z)<10)tone(180,120,.12,.07,'sine')}
 if(saw)for(const k in q.made)if(TOOL[k]&&!was.made[k])toast(k,(mate==boy?'He':'She')+' made the '+TOOL[k].n.toLowerCase(),TOOL[k].w+'. You both have it.');rebuild();pinned();saveSoon()}
Net.onMsg=b=>{if(!b||!S)return;
 if(b.W&&(b.W=='girl'||b.W=='boy')){if(b.W==me.k&&(b.now||upAt<b.up||upAt==b.up&&Net.me>b.n)){swapWho();toast(null,'You are '+(me==girl?'her':'him')+' now','The arrows at the top swap you both.')}setTimeout(()=>saw=1,2500)}
 else if(Array.isArray(b.F))patch(b.F);
 else if(Array.isArray(b.C))mateHit(b.C);
 else if(b.Q=='hug'||b.Q=='hold'){ASKI={k:b.Q,t:time+14};tone(660,880,.18,.05);hearts(mate,1)}
 else if(b.Q==='')ASKI=null;
 else if(b.N)ASKO=null;
 else if(Array.isArray(b.B)&&WB[b.B[0]]&&num(b.B[1])){const a=WB[b.B[0]];a.held=time+b.B[1];a.hap=2;a.m=0;a.act=0}
 else if(FOOD.has(b.A)){me.eatT=2.4;me.eatK=b.A;me.warm=time+150;hearts(mate,3);chord();toast(b.A,(mate==boy?'He':'She')+' shared '+THING[b.A].toLowerCase()+' with you','You both feel warm, and run a little faster for a while.')}
 else if(num(b.Z))morning(b.Z);
 else if(b.Y=='hug'&&ASKO){ASKO=null;hug()}
 else if(b.Y=='hold'&&ASKO){ASKO=null;hands(0);Net.tell({K:HOLD})}
 else if(b.K&&FOL)HOLD=b.K>0?-1:1
 else if(b.G){HOLD=0;FOL=HL=0}
 else if(b.X){if(HUG)HUG.out=1}
 else if(typeof b.E=='number'&&EMO[b.E]){bubble(mate,b.E);if(b.E==2&&num(b.x)&&num(b.z))LOOK={x:b.x,z:b.z,t:time+12}}};
// ---------- hugs and hands: one asks, the other takes it
function wish(k){if(!LIVE){k=='hug'?hug():grab();return}if(ASKI&&ASKI.k==k){Net.tell({Y:k});ASKI=null;ASKO=null;k=='hug'?hug():hands(1);return}ASKO={k,t:time+14};Net.tell({Q:k});tone(520,660,.14,.05)}
function hands(fol){if(HUG)return;stand(mate);if(!fol)stand(me);const c=Math.cos(me.a)*(mate.x-me.x)-Math.sin(me.a)*(mate.z-me.z);HOLD=fol?(HL=1,FOL=1,FOLT=0,c>=0?1:-1):(HL=1,FOL=0,c>=0?1:-1);me.go=null;tone(660,880,.18,.05);hearts(mate,2)}
// ---------- the other one, as the line tells it: shown a moment late, so that it moves smoothly
function sample(T){const n=BUF.length;if(!n)return null;let i=n-1;while(i>0&&BUF[i][0]>T)i--;const A=BUF[i],B=BUF[i+1];if(!B&&i>0&&T>A[0]){const P=BUF[i-1],h=A[0]-P[0],e=Math.min(T-A[0],.22);if(h>.03&&h<.7&&Math.hypot(A[1]-P[1],A[3]-P[3])<6*h)return{x:A[1]+(A[1]-P[1])/h*e,y:A[2],z:A[3]+(A[3]-P[3])/h*e,a:A[4],q:A}}if(!B||T<=A[0])return{x:A[1],y:A[2],z:A[3],a:A[4],q:A};const u=(T-A[0])/(B[0]-A[0]);if(Math.hypot(B[1]-A[1],B[3]-A[3])>4)return{x:B[1],y:B[2],z:B[3],a:B[4],q:B};return{x:mx(A[1],B[1],u),y:mx(A[2],B[2],u),z:mx(A[3],B[3],u),a:A[4]+ad(B[4],A[4])*u,q:A}}
function remote(dt){const o=mate;DLY.d=mx(DLY.d,DLY.want||.3,ease(dt,DLY.want>DLY.d?3:.35));const s=sample(performance.now()/1000-DLY.off-DLY.d);if(!s)return;const q=s.q,f=q[5];
 if(o.k!=(q[10]?'boy':'girl'))return;
 const w=q[8]>=0?AN[q[8]]:null;if(o.has&&o.has!=w){const a=o.has;a.by=null;a.x=o.x+Math.sin(o.a)*.42;a.z=o.z+Math.cos(o.a)*.42;a.y=ground(a.x,a.z,o.y);a.hx=a.x;a.hz=a.z;a.t=2;a.m=0;o.has=null}if(w&&!w.by){w.by=o;o.has=w;w.rest=0}
 o.go=q[9]>=0?AN[q[9]]:null;o.petT=o.go?1:0;if(o.go)o.low=o.go.low;
 if(f&4&&!(o.toilT>0)&&dist(o,me)<14){o.canT=.6;for(let i=0;i<10;i++)setTimeout(()=>{const c=canAt(o);bit('drop',c[0],c[1],c[2],Math.sin(o.a)*.5+(Math.random()-.5)*.3,.1,Math.cos(o.a)*.5,.5,.8)},i*35);hiss(1700,.8,.42,.05)}if(f&2&&!(o.toilT>0))o.tA=0;o.toilT=f&2?.2:0;o.tool=TOOLS[q[11]-1]||null;o.pour=!!(f&4);if(f&64&&!(o.wv>0))o.wv=1.5;if(f&128)o.eatT=Math.max(o.eatT||0,.3);
 if(q[7]){const e=q[7];if(o.seat&&o.seat.kind=='lie')o.err=null;if(!o.seat||o.seat.x!=e[1]||o.seat.z!=e[3]){o.clm=null;o.err=null;sit2(o,{kind:e[0],x:e[1],y:e[2],z:e[3],a:e[4],id:e[5]||undefined})}seated(o,dt);return}
 if(o.seat){stand(o);o.err=null}
 if(!o.err){o.err=[o.x-s.x,o.y-s.y,o.z-s.z,0];if(Math.hypot(o.err[0],o.err[2])>5)o.err=[0,0,0,0]}const k=Math.exp(-dt*6);for(let i=0;i<3;i++)o.err[i]*=k;
 const px=o.x,pz=o.z,g0=o.gr;{// never faster than a quick run, unless it is truly somewhere else
  let dx=s.x+o.err[0]-px,dz=s.z+o.err[2]-pz;const d=Math.hypot(dx,dz),k=d>5?1:Math.min(ease(dt,16),5.4*dt/Math.max(d,1e-4));o.x=px+dx*k;o.z=pz+dz*k;o.y=d>5?s.y:mx(o.y,s.y+o.err[1],ease(dt,o.gr?16:30))}turn(o,s.a,ease(dt,18));o.off=0;const real=Math.hypot(o.x-px,o.z-pz)/Math.max(dt,.001);o.vx=(o.x-px)/dt;o.vz=(o.z-pz)/dt;
 if(q[6]){const c=q[6],n=o.clm||(o.clm={});n.long=c[0];n.lad=c[1];n.ph=mx(n.ph??c[2],c[2],ease(dt,10));n.ot=c[3];n.t=c[1]?.5+.5*c[3]:c[2]/7.5;n.T=c[1]?1:c[0]?1e3:1;o.v=0;o.gr=1;return}o.clm=null;
 o.gr=f&1;if(g0&&!o.gr){puff(o,4,onWhat(o.x,o.z,o.y));if(dist(o,me)<8)tone(300,520,.12,.03,'sine')}if(!g0&&o.gr){o.w.land=.6;puff(o,6,onWhat(o.x,o.z,o.y))}
 o.wa=o.gr&&dWat(o.x,o.z)<.25?cl((WL-hgt(o.x,o.z))/.42)*(o.y<WL):0;gait(o,dt,real)}
const sit2=(o,s)=>{o.seat=s;o.sitT=0;o.v=0;o.still=0};
function follow(a,dt){const q=a.to;if(!q)return;const d=Math.hypot(q[1]-a.x,q[3]-a.z),k=d>5?1:ease(dt,5);a.x=mx(a.x,q[1],k);a.y=mx(a.y,q[2],k);a.z=mx(a.z,q[3],k);turn(a,q[4],ease(dt,7));a.v=mx(a.v,q[5],ease(dt,6));a.ph+=dt*(a.v>.08?5+a.v*5.7:0);a.rest=mx(a.rest||0,q[6],ease(dt,5));const f=q[7];if(f&1)a.hap=Math.max(a.hap,.3);a.zz=f&2?1:0;a.act=f&4?1:0;a.air=f&8?a.air||{r:1}:null;a.sw=!!(f&16);if(a.sw&&a.v>.1&&Math.random()<dt)ripple(a.x,a.z,.7)}
function online(dt){sleeping(dt);housesNow(dt);
 if(LIVE&&(!Net.peer||Net.silent()>6500))leave(1);
 if(ASKO&&(time>ASKO.t||me.v>2.4)){ASKO=null;if(LIVE)Net.tell({Q:''})}if(ASKI&&time>ASKI.t)ASKI=null;
 if(HUG||HOLD&&!FOL)mate.err=null;
 if(LIVE&&HL&&!HOLD){HL=0;FOL=0;Net.tell({G:1})}
 if(LIVE&&HUG&&HUG.out&&!HUG.told){HUG.told=1;Net.tell({X:1})}
 if(LOOK&&time>LOOK.t)LOOK=null;if(LOOK&&Math.random()<dt*14)bit('star',LOOK.x+(Math.random()-.5)*.5,hgt(LOOK.x,LOOK.z)+.1,LOOK.z+(Math.random()-.5)*.5,0,1.1+Math.random(),0,1,.9)}
// ---------- a few words without typing, and where the other one is
const EMO=['Hello','Come here','Look at this','Thank you','I love it','Wait for me'];let LOOK=null;const BUB={me:null,mate:null};
function bubble(o,i){BUB[o==me?'me':'mate']={t:time+4.5,s:EMO[i]};tone(o==me?620:740,o==me?760:930,.12,.05);if(i==0||i==1)o.wv=1.7;if(i==4)hearts(o,3)}
function emote(i){$('#es').hidden=true;bubble(me,i);if(LIVE){const f=front(.8);Net.tell({E:i,x:r2(f[0]),z:r2(f[1])})}}
$('#es').replaceChildren(...EMO.map((t,i)=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>emote(i);return b}));$('#em').innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-7l-5 4v-4H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/></svg>';$('#em').onclick=()=>{wake();$('#es').hidden=!$('#es').hidden};
const over=(e,o,s)=>{const q=s&&proj([o.x,o.y+(o.off||0)+(o.seat?1.12:1.55)*o.s,o.z]);if(!q){e.hidden=true;return}e.hidden=false;if(e.textContent!=s)e.textContent=s;e.style.transform=`translate(${cl(q[0],70,cv.clientWidth-70)}px,${Math.max(60,q[1])}px) translate(-50%,-100%)`};
function signs(){for(const k of['me','mate'])if(BUB[k]&&time>BUB[k].t)BUB[k]=null;over($('#b1'),me,BUB.me?BUB.me.s:ASKO?(ASKO.k=='hug'?'Asking for a hug':'Reaching out a hand'):'');over($('#b2'),mate,BUB.mate?BUB.mate.s:ASKI?(ASKI.k=='hug'?'Wants a hug':'Wants to hold hands'):'');
 // an arrow at the edge when the other one is out of sight
 const w=$('#wh'),T=mate,d=dist(me,T);if(!LIVE||d<5){w.hidden=true;return}const q=proj([T.x,T.y+1,T.z]),W=cv.clientWidth,H=cv.clientHeight;if(q&&q[0]>30&&q[0]<W-30&&q[1]>20&&q[1]<H-20&&d<22){w.hidden=true;return}
 const a=Math.atan2(T.x-me.x,T.z-me.z),r=ad(yaw+Math.PI,a),X=Math.sin(r),Y=-Math.cos(r),k=Math.min((W/2-46)/Math.max(Math.abs(X),.01),(H/2-52)/Math.max(Math.abs(Y),.01));w.hidden=false;w.style.transform=`translate(${W/2+X*k}px,${H/2+Y*k}px) translate(-50%,-50%)`;w.firstElementChild.style.transform=`rotate(${r}rad)`;w.lastElementChild.textContent=Math.round(d)+' m'}
// ---------- open the line while the farm is on the screen
function liveOn(){if(!LINK||!S||!window.WebSocket||window.__nolive)return;if(!Net.on||Net.code!=LINK.code)Net.open(LINK.code)}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(me.has)putDown();Net.close();leave(0)}else liveOn()});addEventListener('pagehide',()=>Net.close());

// ---------- two people never share one spot: if both took the same place in the same moment, one of them moves over
let CLASH=0;function untangle(dt){const A=me.seat,B=mate.seat;
 if(A&&B){const d=Math.hypot(A.x-B.x,A.z-B.z);if(!LIVE||d>=.36||Math.abs(A.y-B.y)>.6){CLASH=0;return}CLASH+=dt;if(me!=boy&&CLASH<2.5||CLASH<.12)return;CLASH=0;const o=A.mate,ok=o&&Math.hypot(o.x-B.x,o.z-B.z)>.36;if(ok)me.seat={...o,mate:{...A,mate:null}};else stand(me);return}
 CLASH=0;const o=LIVE||B?me:mate,O=o==me?mate:me;if(o.seat||HOLD||HUG||o.clm||O.clm||o.go||O.go||ASKO||ASKI||Math.abs(me.y-mate.y)>.9)return;
 const dx=o.x-O.x,dz=o.z-O.z,d=Math.hypot(dx,dz),R=.42;if(d>=R)return;const a=d>.01?Math.atan2(dx,dz):o.a+Math.PI+(o==boy?.4:-.4),k=Math.min((R-d),2.2*dt);o.x+=Math.sin(a)*k;o.z+=Math.cos(a)*k;push(o,o.r)}

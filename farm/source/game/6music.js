// ------------------------------------------------------------------ quiet music, played here from written notes; it comes and goes
const MUS=(()=>{let bus=null,wet=null,on=true,next=0,cur=null,bar=0,t0=0,rest=6,last='';try{on=localStorage.farmMusic!='0'}catch{}
 const hz=m=>440*Math.pow(2,(m-69)/12),PB={},LB={},R=Math.random;
 // a felt piano: soft partials that fade at their own speed, and a little wood
 const piano=(c,m)=>{const q=Math.round(m/3)*3;if(!PB[q]){const sr=c.sampleRate,n=sr*3.6|0,b=c.createBuffer(1,n,sr),d=b.getChannelData(0),f=hz(q),A=[1,.46,.24,.13,.07,.04],T=[1.5,1.0,.62,.4,.26,.18],s=Math.pow(2,(60-q)/22);for(let k=0;k<A.length;k++){const w=TAU*f*(k+1)*(1+.00035*(k+1)*(k+1))/sr;if(w>2.6)break;const e=Math.exp(-1/(T[k]*s*sr));let g=A[k];for(let i=0;i<n;i++){d[i]+=Math.sin(w*i)*g;g*=e}}let l=0;for(let i=0;i<sr*.03;i++){l+=.10*(R()*2-1-l);d[i]+=l*.55*(1-i/(sr*.03))}for(let i=0;i<n;i++)d[i]*=.42*Math.min(1,i/(sr*.006))*Math.min(1,(n-i)/(sr*.2));PB[q]=b}return[PB[q],Math.pow(2,(m-q)/12)]};
 // a plucked string
 const pluck=(c,m)=>{const q=Math.round(m/3)*3;if(!LB[q]){const sr=c.sampleRate,n=sr*2.4|0,b=c.createBuffer(1,n,sr),d=b.getChannelData(0),p=Math.round(sr/hz(q)),r=new Float32Array(p);let l=0;for(let i=0;i<p;i++){l+=.38*(R()*2-1-l);r[i]=l}let k=0;for(let i=0;i<n;i++){const a=r[k],z=r[(k+1)%p];d[i]=a*Math.min(1,(n-i)/(sr*.3));r[k]=(a*.5+z*.5)*.9965;k=(k+1)%p}LB[q]=b}return[LB[q],Math.pow(2,(m-q)/12)]};
 const note=(c,out,w,src,t,g,pan=0)=>{const n=c.createBufferSource(),a=c.createGain();n.buffer=src[0];n.playbackRate.value=src[1];a.gain.value=g;n.connect(a);if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=pan;a.connect(p);p.connect(out);p.connect(w)}else{a.connect(out);a.connect(w)}n.start(Math.max(t,c.currentTime))};
 const pad=(c,out,w,ms,t,d,g)=>{const f=c.createBiquadFilter(),a=c.createGain();f.type='lowpass';f.frequency.value=760;f.Q.value=.3;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+d*.42);a.gain.linearRampToValueAtTime(0,t+d*1.25);f.connect(a);a.connect(out);a.connect(w);for(const m of ms)for(const e of[-4,4]){const o=c.createOscillator();o.type='triangle';o.frequency.value=hz(m);o.detune.value=e;o.connect(f);o.start(t);o.stop(t+d*1.3)}};
 const room_=c=>{const n=c.sampleRate*2.1|0,b=c.createBuffer(2,n,c.sampleRate);for(let h=0;h<2;h++){const d=b.getChannelData(h);let l=0;for(let i=0;i<n;i++){const u=i/n;l+=(.55-.45*u)*(R()*2-1-l);d[i]=l*Math.pow(1-u,2.6)*(i<400?i/400:1)}}const v=c.createConvolver();v.buffer=b;return v};
 // chords: [bass, the other notes]; melody: [note or 0, beats] for each bar
 const D=[38,[57,62,66]],Bm=[47,[57,62,66]],G=[43,[59,62,64]],A=[45,[57,61,64]],Fs=[42,[57,61,64]],Em=[40,[55,59,62]],A7=[45,[55,61,64]],D7=[38,[57,60,66]],Gm=[43,[58,62,64]],DF=[42,[57,62,66]],B7=[47,[57,63,66]];
 const a1=[[[78,2],[81,1]],[[78,1.5],[76,.5],[74,1]],[[71,1],[74,1],[79,1]],[[76,3]]],
 SONG={
  day:{bpm:78,beats:3,ch:[D,Bm,G,A,Fs,Bm,Em,A7, D,Bm,G,A,G,A7,D,D, G,A,Fs,Bm,Em,A7,D,D7, G,Gm,DF,B7,Em,A7,D,D, D,Bm,G,A,G,A7,D,D],
   me:[...a1,[[73,1],[76,1],[81,1]],[[78,2],[74,1]],[[79,1],[78,.5],[76,.5],[71,1]],[[73,2],[0,1]], ...a1,[[74,1],[79,1],[83,1]],[[81,2],[76,1]],[[78,1.5],[76,.5],[74,1]],[[74,3]],
    [[83,2],[81,1]],[[81,1.5],[79,.5],[76,1]],[[78,2],[73,1]],[[74,3]],[[76,1],[79,1],[83,1]],[[81,2],[79,1]],[[78,1],[81,1],[86,1]],[[84,3]],
    [[83,2],[79,1]],[[82,2],[79,1]],[[78,2],[81,1]],[[75,2],[78,1]],[[79,1.5],[78,.5],[76,1]],[[73,1],[76,1],[79,1]],[[78,3]],[[74,3]],
    ...a1,[[74,1],[79,1],[83,1]],[[81,2],[76,1]],[[78,1.5],[76,.5],[74,1]],[[74,3]]],lead:'piano',arp:'pluck',pad:.016,from:32},
  night:{bpm:58,beats:4,ch:[[36,[55,59,64]],[45,[55,60,64]],[41,[57,60,64]],[43,[59,62,64]],[40,[55,59,62]],[45,[55,60,64]],[38,[57,60,65]],[43,[57,60,62]],[36,[55,59,64]],[45,[55,60,64]],[41,[57,60,64]],[43,[59,62,64]],[40,[55,59,62]],[45,[55,60,64]],[43,[57,59,65]],[36,[55,60,64]]],
   me:[[[76,2],[79,2]],[[84,3],[83,1]],[[81,2],[76,2]],[[74,4]],[[79,2],[83,2]],[[81,3],[79,1]],[[77,2],[76,1],[74,1]],[[74,2],[67,2]],[[76,1],[79,1],[84,2]],[[88,3],[86,1]],[[84,2],[81,2]],[[83,4]],[[79,1],[81,1],[83,2]],[[84,4]],[[81,2],[77,1],[74,1]],[[72,4]]],lead:'piano',arp:'slow',pad:.024,from:99},
  cozy:{bpm:69,beats:4,ch:[[41,[57,60,64]],[40,[55,60,64]],[38,[57,60,65]],[46,[58,62,65]],[45,[55,60,64]],[38,[57,60,65]],[43,[58,62,65]],[36,[58,62,65]],[41,[57,60,64]],[40,[55,60,64]],[38,[57,60,65]],[46,[58,62,65]],[45,[55,60,64]],[38,[57,60,65]],[43,[58,62,65]],[41,[57,60,65]]],
   me:[[[81,1.5],[79,.5],[77,2]],[[79,3],[76,1]],[[77,1],[81,1],[84,2]],[[82,2],[77,2]],[[84,2],[81,2]],[[81,1],[79,1],[77,2]],[[74,1],[77,1],[82,2]],[[79,4]],[[81,1.5],[79,.5],[77,2]],[[79,3],[76,1]],[[77,1],[81,1],[84,2]],[[82,2],[77,2]],[[81,2],[84,2]],[[86,2],[81,2]],[[82,1],[81,1],[79,1],[74,1]],[[77,4]]],lead:'piano',arp:'piano',pad:.014,from:99}};
 // one bar, written into any context, so that it can also be checked without a loudspeaker
 function play1(c,out,w,s,i,t){const q=60/s.bpm,[b,ch]=s.ch[i],end=i>=s.ch.length-1,h=()=>(R()-.5)*.022;const P=m=>piano(c,m),L=m=>pluck(c,m);
  note(c,out,w,P(b+12),t+h(),.20,-.15);note(c,out,w,P(b+24>62?b+12:b+24),t+h(),.07,-.15);
  const seq=s.beats==3?[[.5,ch[0]],[1,ch[1]],[1.5,ch[2]],[2,ch[1]],[2.5,ch[2]]]:s.arp=='slow'?[[1,ch[0]],[2,ch[1]],[3,ch[2]]]:[[.5,ch[0]],[1,ch[1]],[1.5,ch[2]],[2.5,ch[1]],[3,ch[2]],[3.5,ch[1]]];
  if(!end)for(const[k,m]of seq)note(c,out,w,s.arp=='pluck'?L(m+12):P(m),t+k*q+h(),(s.arp=='pluck'?.17:.075)*(.85+.3*R()),.22);else for(const m of ch)note(c,out,w,P(m),t+.05+h(),.09,.1);
  let k=0;for(const[m,d]of s.me[i]){if(m){note(c,out,w,P(m),t+k*q+h(),.25*(k?.88:1),.05);if(i>=s.from)note(c,out,w,L(m),t+k*q+h(),.08,-.25)}k+=d}
  if(s.pad&&!(i%1))pad(c,out,w,ch,t,s.beats*q,s.pad);return s.beats*q}
 const start=()=>{bus=AC.createGain();bus.gain.value=on?.85:0;const w=AC.createGain();w.gain.value=.34;const v=room_(AC);w.connect(v).connect(bus);wet=w;bus.connect(OUT);next=AC.currentTime+rest};
 return{SONG,play1,room_,get on(){return on},get now(){return cur?last+' '+bar:'-'},set(v){on=v;try{localStorage.farmMusic=v?'1':'0'}catch{}if(bus)bus.gain.linearRampToValueAtTime(v?.85:0,AC.currentTime+.6)},
  tick(){if(!AC||AC.state!='running'||!S)return;if(!bus)start();if(!on||mute){if(!cur)next=Math.max(next,AC.currentTime+4);else{cur=null;next=AC.currentTime+5}return}const c=AC.currentTime;if(!cur){if(c<next-.5)return;const k=isNight()?'night':inside(me.x)||SKY.ra>.4?'cozy':last=='day'&&R()<.35?'cozy':'day';cur=SONG[k];last=k;bar=0;t0=Math.max(next,c+.1)}
   while(cur&&t0<c+.7){t0+=play1(AC,bus,wet,cur,bar,t0);if(++bar>=cur.ch.length){cur=null;next=t0+28+R()*34}}if(cur&&t0<c-.5)t0=c+.1}}})();
setInterval(()=>{try{MUS.tick()}catch(e){console.error(e)}},220);

// ------------------------------------------------------------------ sounds made here, with their weight where a phone can play it (above 400 Hz)
const SFX=(()=>{const R=Math.random,B={};let sr=44100;
 const buf=(d,f)=>{const n=Math.ceil(d*sr),o=new Float32Array(n);f(o,n);let m=0;for(const v of o)m=Math.max(m,Math.abs(v));if(m>0)for(let i=0;i<n;i++)o[i]*=.9/m*Math.min(1,(n-i)/(sr*.012));return o};
 // something solid being struck: a handful of ringing tones that die away
 const knock=(o,at,F,D,A,g=1)=>{const s=at*sr|0;F.forEach((f,k)=>{const w=f*TAU/sr,q=Math.exp(-1/(D[k]*sr)),p=R()*.6;let e=A[k]*g;for(let i=s;i<o.length&&e>1e-4;i++){o[i]+=Math.sin((i-s)*w+p)*e*Math.min(1,(i-s)/24);e*=q}})};
 // a burst of air or grit between two pitches
 const air=(o,at,d,lo,hi,g,env)=>{const s=at*sr|0,n=d*sr|0,a=1-Math.exp(-TAU*hi/sr),b=1-Math.exp(-TAU*lo/sr);let l=0,h=0;for(let i=0;i<n&&s+i<o.length;i++){const u=i/n;l+=a*(R()*2-1-l);h+=b*(l-h);o[s+i]+=(l-h)*g*(env?env(u):Math.exp(-5*u))*Math.min(1,i/30)}};
 const v=(q=.08)=>1+(R()-.5)*2*q;
 const MAKE={
  chop:()=>buf(.34,o=>{const f=v();knock(o,0,[430*f,770*f,1190*f*v(.03),1880*f,2700*f],[.060,.050,.034,.020,.012],[.9,.8,.6,.4,.25]);knock(o,0,[210*f],[.07],[.5]);air(o,0,.022,1200,7500,2.6);for(let i=0;i<5;i++)air(o,.03+R()*.12,.012,1800,7000,.5*R())}),
  rock:()=>buf(.50,o=>{const f=v();knock(o,0,[1720*f,2610*f*v(.02),3890*f,5230*f],[.13,.10,.06,.04],[.75,.6,.45,.3]);knock(o,0,[520*f,860*f],[.045,.035],[.7,.5]);air(o,0,.016,1500,9000,2.4);for(let i=0;i<13;i++){const t=.03+R()*R()*.34;knock(o,t,[900+R()*2600],[.008+R()*.010],[.24*(1-t)]);air(o,t,.010,1500,8000,.5*(1-t*1.6))}}),
  crumble:()=>buf(1.0,o=>{air(o,0,.05,300,6000,2);for(let i=0;i<46;i++){const t=R()*R()*.85,g=(1-t)*(.3+R()*.7),f=420+R()*1900;knock(o,t,[f,f*1.71],[.012+R()*.03,.010],[.55*g,.3*g]);air(o,t,.02+R()*.02,500,6500,.8*g)}knock(o,.02,[240,410,640],[.12,.09,.05],[.8,.7,.5])}),
  creak:()=>buf(1.02,o=>{let t=0;while(t<1){const u=t,g=.25+.75*u*u;knock(o,t,[470*v(.05)*(1-.15*u),930*v(.05),1620*v(.06)],[.016,.012,.007],[.8*g,.65*g,.4*g]);if(R()<.10+.25*u){knock(o,t,[760*v(.3),1900*v(.3)],[.02,.01],[g,g]);air(o,t,.012,1500,8000,2.2*g)}t+=(.030-.017*u)*v(.35)}air(o,.45,.57,700,5200,.9,u=>u*u)}),
  crash:()=>buf(1.7,o=>{knock(o,0,[135,232,338,515,790],[.22,.20,.15,.10,.06],[.9,1,.95,.8,.6]);knock(o,.13,[180,410,690],[.12,.09,.05],[.4,.45,.35]);air(o,0,.12,250,3000,2.6);air(o,0,1.6,900,7500,1.9,u=>Math.exp(-3.2*u)*(.55+.45*Math.sin(u*70+3*Math.sin(u*23))));for(let i=0;i<20;i++){const t=R()*R()*1.1,g=1-t*.8;knock(o,t,[900+R()*1800,2200+R()*2000],[.014,.008],[.5*g,.35*g]);air(o,t,.010,2000,9000,1.3*g)}}),
  swish:()=>buf(.20,o=>air(o,0,.20,600,3200,1,u=>Math.sin(Math.PI*u)**2)),
  cut:()=>buf(.36,o=>{for(const t of[0,.07,.15])air(o,t,.10,2200,9000,1.2*v(.3),u=>Math.sin(Math.PI*Math.min(1,u*1.6))*(1-u));air(o,.03,.30,900,4000,.5)}),
  dig:()=>buf(.40,o=>{knock(o,0,[290*v(),470],[.05,.035],[.8,.6]);air(o,0,.16,350,2600,1.9);for(let i=0;i<9;i++)knock(o,.09+R()*.20,[380+R()*420],[.020],[.28])}),
  soil:()=>buf(.30,o=>{for(const t of[0,.13]){knock(o,t,[340*v(),560],[.035,.025],[.7,.4]);air(o,t,.09,400,3400,1.4)}}),
  pluck:()=>buf(.20,o=>{knock(o,0,[640*v(),980],[.030,.02],[.8,.4]);air(o,0,.14,1600,7500,1.1)}),
  pop:()=>buf(.13,o=>{let p=0;for(let i=0;i<o.length;i++){const u=i/o.length;p+=TAU*(620+760*Math.sqrt(u))/sr;o[i]=Math.sin(p)*Math.exp(-4.5*u)*Math.min(1,i/60)}}),
  pour:()=>buf(.75,o=>{for(let i=0;i<54;i++){const s=(R()*.60)*sr|0,d=(.018+R()*.035)*sr|0,f=650+R()*1700;let p=0;for(let k=0;k<d&&s+k<o.length;k++){const u=k/d;p+=TAU*f*(1+.35*u)/sr;o[s+k]+=Math.sin(p)*Math.sin(Math.PI*u)*(.2+.5*R())*.5}}air(o,0,.72,1500,7000,.30,u=>Math.sin(Math.PI*u))}),
  tap:()=>buf(.16,o=>{const f=v();knock(o,0,[720*f,1240*f,2050*f],[.032,.024,.014],[.8,.6,.35]);air(o,0,.010,1500,8000,1.6)}),
  put:()=>buf(.26,o=>{knock(o,0,[250,430*v(),690],[.06,.05,.03],[.8,.9,.5]);air(o,0,.07,350,2600,1.3)}),
  snap:()=>buf(.40,o=>{air(o,0,.02,1500,9000,3);knock(o,0,[980,1730,2900],[.05,.035,.02],[1,.7,.5]);knock(o,.07,[620,1150],[.05,.03],[.5,.4])}),
  door:()=>buf(.75,o=>{let t=0;while(t<.38){const g=.35*Math.sin(Math.PI*t/.38);knock(o,t,[620*v(.05)*(1+t),1240*v(.05)*(1+t)],[.010,.007],[g,.7*g]);t+=.014*v(.3)}knock(o,.42,[230,410*v(),760,1300],[.07,.06,.04,.02],[.7,.9,.6,.4]);air(o,.42,.05,300,4000,1.4);knock(o,.47,[1450,2300],[.02,.012],[.3,.2])}),
  sleep:()=>buf(1.6,o=>{air(o,0,1.6,300,1800,1,u=>Math.sin(Math.PI*u)**2)}),
  bubble:()=>buf(.16,o=>{let p=0;for(let i=0;i<o.length;i++){const u=i/o.length;p+=TAU*(420+700*u*u)/sr;o[i]=Math.sin(p)*Math.sin(Math.PI*u)}})};
 return{MAKE,B,buf:(d,f)=>buf(d,o=>f(o,knock,air)),rate(s){sr=s},play(k,g=.5,at=0,rate=1){if(!AC||AC.state!='running'||!MAKE[k]||g<.004)return;sr=AC.sampleRate;const L=B[k]||(B[k]=[]);let b;if(L.length<(k=='creak'||k=='crash'||k=='pop'?1:3)){const d=MAKE[k]();b=AC.createBuffer(1,d.length,sr);b.copyToChannel(d,0);L.push(b)}else b=L[R()*L.length|0];const n=AC.createBufferSource(),a=AC.createGain();n.buffer=b;n.playbackRate.value=rate*(1+(R()-.5)*.10);a.gain.value=g;n.connect(a).connect(OUT);n.start(AC.currentTime+at)}}})();
const near_=(x,z,r=16)=>cl(1.15-Math.hypot(x-me.x,z-me.z)/r);

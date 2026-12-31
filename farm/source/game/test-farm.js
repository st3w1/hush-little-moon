async(p,shot,st)=>{const ev=f=>p.evaluate(f),run=n=>p.evaluate(n=>{for(let i=0;i<n;i++)__g.life(1/30)},n),js=(x,y)=>p.evaluate(([x,y])=>{__g.JS.x=x;__g.JS.y=y},[x,y]),nc=()=>ev(()=>{window.__cam=null;__g.snap()});
 const near=(o,dx,dz,h=.75,f=.62,dy=.35)=>p.evaluate(([o,dx,dz,h,f,dy])=>{const g=__g[o],c=Math.cos(g.a),s=Math.sin(g.a);window.__cam=[g.x,g.y+h,g.z,g.x+c*dx+s*dz,g.y+h+dy,g.z-s*dx+c*dz,f]},[o,dx,dz,h,f,dy]);
 const put=(x,z,a)=>p.evaluate(([x,z,a])=>{const g=__g.me;g.x=x;g.z=z;g.y=0;g.vx=g.vz=0;g.a=a;__g.yaw=a+Math.PI;__g.snap()},[x,z,a]);const acts=()=>ev(()=>__g.acts().join(' | '));
 await ev(()=>{document.querySelector('#hi').remove();__g.mate.x=-1;__g.mate.z=6});
 // plant a bed by holding the button and walking
 await put(5.65,-2.55,Math.PI);await ev(()=>__g.hand({type:'seed',k:'tulip'}));await run(2);console.log('1',await acts());for(let i=0;i<9;i++){await ev(()=>{if(__g.acts()[0]=='Plant')__g.doIt(0)});await run(14);await ev(()=>{__g.me.x+=(Math.random()-.5)*.1;__g.me.z=-2.75+Math.random()*.3})}
 const cnt=()=>ev(()=>{const v=Object.values(__g.farm().pl);return v.filter(p=>p.k=='tulip'&&p.u>0).length});console.log('tulips planted',await cnt());await near('girl',1.6,1.2);await ev(()=>__g.doIt(1));await st(6);await near('girl',1.3,1.5,.5);await st(0);await shot('water');await run(20);for(let i=0;i<10;i++){await ev(()=>{const a=__g.acts();if(a[1]=='Water')__g.doIt(1)});await run(18)}
 console.log('watered',await ev(()=>Object.values(__g.farm().pl).filter(p=>p.k=='tulip'&&p.w).length));await nc();await ev(()=>__g.hand(null));await ev(()=>__g.late(80e3));await st(1);await near('girl',.9,2.0,.3);await st(0);await shot('grow1');await ev(()=>__g.late(60e3));await st(1);await shot('grow2');await ev(()=>__g.late(170e3));await st(1);await shot('grow3');console.log('ready',await ev(()=>Object.values(__g.farm().pl).filter(p=>p.k=='tulip'&&p.f>=1).length));
 await nc();await put(5.65,-2.55,Math.PI);await run(2);console.log('2',await acts());for(let i=0;i<14;i++){await ev(()=>{const a=__g.acts();if(/^Pick/.test(a[0]))__g.doIt(0)});await run(13)}console.log('bag',await ev(()=>JSON.stringify(__g.farm().inv)));
 // plant out in the meadow
 await put(-3,3.5,1);await ev(()=>__g.hand({type:'seed',k:'strawberry'}));await run(1);console.log('3',await acts());await ev(()=>__g.doIt(0));await run(20);await ev(()=>__g.hand(null));
 // find something
 await put(7.7,-6.6,0);await ev(()=>{const f=__g.FIND.find(f=>f.k=='scarecrow');__g.me.x=f.px;__g.me.z=f.pz-.8;__g.me.a=0;__g.yaw=Math.PI});await st(4);await shot('find1');console.log('4',await acts());await ev(()=>__g.doIt(0));await st(5);await shot('find2');
 // feed the bunny, needs cabbage
 await ev(()=>{__g.farm().inv.cabbage=2;const b=__g.AN[1],g=__g.me;b.x=-3;b.z=5.6;g.x=-3.5;g.z=5.3;g.a=1;__g.yaw=1+Math.PI;__g.snap()});await run(1);console.log('5',await acts());await ev(()=>__g.doIt(1));await run(8);console.log('love',await ev(()=>JSON.stringify(__g.farm().love)));
 console.log('thinking ms',await ev(()=>{const t=performance.now();for(let i=0;i<300;i++)__g.life(1/60);return((performance.now()-t)/300).toFixed(2)}),'rebuild ms',await ev(()=>{const t=performance.now();for(let i=0;i<10;i++)__g.rebuild();return((performance.now()-t)/10).toFixed(1)}));
}

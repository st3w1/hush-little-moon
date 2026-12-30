async(p,shot,st)=>{
 const near=(o,dx,dz,h=.75,f=.62,dy=.35)=>p.evaluate(([o,dx,dz,h,f,dy])=>{const g=__g[o],c=Math.cos(g.a),s=Math.sin(g.a);window.__cam=[g.x,g.y+h,g.z,g.x+c*dx+s*dz,g.y+h+dy,g.z-s*dx+c*dz,f]},[o,dx,dz,h,f,dy]);
 const js=(x,y)=>p.evaluate(([x,y])=>{__g.JS.x=x;__g.JS.y=y},[x,y]),ev=f=>p.evaluate(f);
 await ev(()=>{__g.boy.x=30;__g.boy.z=0;__g.girl.x=.6;__g.girl.z=9;__g.girl.a=Math.PI;__g.yaw=0});
 await js(0,-.5);await st(30);await near('girl',2.2,.6);await st(0);await shot('walk');await st(5);await near('girl',2.2,.6);await shot('walk2');
 await js(0,-1);await ev(()=>window.__cam=null);await st(24);await near('girl',2.2,.6);await st(1);await shot('run');await st(4);await near('girl',2.2,.6);await st(0);await shot('run2');
 await ev(()=>{window.__cam=null;__g.jump()});await st(5);await near('girl',2.0,1.2);await st(0);await shot('jump1');await st(9);await near('girl',2.0,1.2);await st(0);await shot('jump2');await st(6);await near('girl',2.0,1.2);await st(0);await shot('land');
 await js(0,0);await st(10);
 // wall: run at it, get on, sit
 await ev(()=>{window.__cam=null;const g=__g.girl;g.x=1.7;g.z=.2;g.y=0;g.vx=g.vz=0;__g.yaw=-Math.PI/2});await js(0,-.7);await st(14);console.log('on wall?',await ev(()=>[__g.girl.x.toFixed(2),__g.girl.y.toFixed(2),__g.girl.gr]));await js(0,0);await st(10);console.log(await ev(()=>[__g.girl.x.toFixed(2),__g.girl.y.toFixed(2),__g.acts().join()]));await near('girl',1.6,1.8);await st(0);await shot('onwall');
 await ev(()=>{const g=__g.girl;g.x=2.55;g.z=.2;g.y=0;__g.sit(g,__g.seatFor(g))});await st(40);await near('girl',1.0,1.9);await st(0);await shot('sitwall');
 // bench together
 await ev(()=>{window.__cam=null;__g.stand(__g.girl);const g=__g.girl,b=__g.boy;g.x=-5.0;g.z=-1.1;g.y=0;b.x=-4;b.z=0;b.y=0;__g.sit(g,__g.seatFor(g))});await st(200);await near('girl',-.5,2.4);await st(0);await shot('bench');console.log('boy sits',await ev(()=>[!!__g.boy.seat,__g.boy.x.toFixed(2),__g.boy.z.toFixed(2)]));
 // ground, animals come
 await ev(()=>{window.__cam=null;__g.stand(__g.girl);__g.stand(__g.boy);const g=__g.girl,b=__g.boy;g.x=-3.2;g.z=3.2;g.a=.2;b.x=-2.4;b.z=3.4});await st(8);await ev(()=>{const g=__g.girl;g.a=.2;__g.sit(g,__g.seatHere(g))});await st(420);await near('girl',.4,2.7,.45);await st(0);await shot('ground');
 // feet in the water
 await ev(()=>{window.__cam=null;__g.stand(__g.girl);__g.stand(__g.boy);const g=__g.girl,b=__g.boy;g.x=4.0;g.z=2.0;g.y=0;b.x=3.6;b.z=1.2});await st(6);console.log(await ev(()=>__g.acts().join()));await ev(()=>__g.sit(__g.girl,__g.seatFor(__g.girl)));await st(150);await near('girl',1.5,1.9,.4);await st(0);await shot('shore');
}

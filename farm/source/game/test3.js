async(p,shot,st)=>{
 const near=(o,dx,dz,h=.75,f=.62,dy=.35)=>p.evaluate(([o,dx,dz,h,f,dy])=>{const g=__g[o],c=Math.cos(g.a),s=Math.sin(g.a);window.__cam=[g.x,g.y+h,g.z,g.x+c*dx+s*dz,g.y+h+dy,g.z-s*dx+c*dz,f]},[o,dx,dz,h,f,dy]);
 const js=(x,y)=>p.evaluate(([x,y])=>{__g.JS.x=x;__g.JS.y=y},[x,y]),ev=f=>p.evaluate(f),nc=()=>ev(()=>{window.__cam=null;__g.snap()});await ev(()=>document.querySelector('#hi').remove());
 // wall: run into it
 await ev(()=>{const g=__g.girl;g.x=1.6;g.z=.2;g.y=0;g.a=Math.PI/2;g.vx=g.vz=0;__g.boy.x=0;__g.boy.z=3});let mxy=0;for(let i=0;i<36;i++){await ev(()=>{__g.yaw=-Math.PI/2;__g.JS.x=0;__g.JS.y=-.6});await p.evaluate(()=>__g.life(1/30));const q=await ev(()=>[__g.girl.x,__g.girl.y]);if(q[0]>2.85&&q[0]<3.1){await js(0,0);await p.evaluate(()=>{for(let k=0;k<12;k++)__g.life(1/30)});break}}await st(0);console.log('wall',await ev(()=>[__g.girl.x.toFixed(2),__g.girl.y.toFixed(2),__g.girl.gr,__g.acts().join()]));await near('girl',1.6,1.8);await st(0);await shot('onwall');
 // hug
 await nc();await ev(()=>{const g=__g.girl,b=__g.boy;g.x=-.2;g.z=4.4;g.y=0;g.a=1;b.x=.9;b.z=5.0;b.y=0;b.a=-2;__g.life(.02)});console.log('buttons',await ev(()=>__g.acts().join()));await ev(()=>__g.hug());await st(28);await shot('hug0');await near('girl',2.0,.9,.80,.6,.2);await st(18);await near('girl',2.0,.9,.80,.6,.2);await st(0);await shot('hug1');await near('girl',-1.6,1.4,.80,.6,.2);await st(5);await shot('hug2');await nc();await st(70);console.log('after hug',await ev(()=>[!!__g.hugging,Math.hypot(__g.girl.x-__g.boy.x,__g.girl.z-__g.boy.z).toFixed(2)]));
 // hold hands
 await ev(()=>__g.grab());await js(0,-.55);await ev(()=>{__g.yaw=.2});await st(40);await near('girl',.2,2.4);await st(0);await shot('hold1');await nc();await st(2);await shot('hold2');await js(0,-1);await st(20);await near('girl',.3,-2.4);await st(0);await shot('hold3');await ev(()=>{window.__cam=null;__g.jump()});await st(9);await near('girl',.2,2.6);await st(0);await shot('hold4');await js(0,0);await nc();await st(20);console.log('still holding',await ev(()=>__g.hold));
 await ev(()=>{__g.doIt(1)});
 // carry
 await ev(()=>{const g=__g.girl,b=__g.AN[1];g.x=-3;g.z=5;g.y=0;b.x=-3.3;b.z=5.3;__g.life(.02)});console.log(await ev(()=>__g.acts().join()));await ev(()=>__g.doIt(1));await js(0,-.5);await st(24);await near('girl',.7,2.0);await st(0);await shot('bunny');await js(0,0);await ev(()=>{__g.doIt(0);const g=__g.girl,b=__g.AN[0];b.x=g.x+.3;b.z=g.z;b.air=null});await st(2);await ev(()=>__g.carry(__g.AN[0]));await st(30);await near('girl',.7,2.0,.9);await st(0);await shot('bird');
 // pet dog
 await nc();await ev(()=>{__g.doIt(0);const g=__g.girl,d=__g.AN[2];g.x=-2;g.z=5;d.x=-1.2;d.z=5.6;__g.pet(d)});await st(50);await near('girl',-1.6,1.6);await st(0);await shot('pet');console.log('dog love',await ev(()=>[__g.AN[2].love,__g.girl.w.pet.toFixed(2)]));
}

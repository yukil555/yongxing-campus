;(()=>{
"use strict";
const OPEN_WITH_FRIENDS=false;
;
// Fixed-step football, SI units. Shoe coordinates are at the end of this tick.
// +Y up. Spin in radians/s. The state object is never replaced.
function makeBallPhysics() {
  'use strict';
  const R=.11, mass=.43, k=.62, invKr=1/(k*R), tangentMass=k/(1+k);
  const halfLength=75.5/1.75, halfWidth=49.5/1.75;
  const goalX=6.5/1.75, goalY=4.35/1.75, frameR=.067;
  const cap=.054, shaft=.137-cap, g=9.81, eps=1e-7;
  const min=Math.min, max=Math.max, abs=Math.abs, sqrt=Math.sqrt;
  const clamp=(a,l,h)=>max(l,min(a,h));
  const b={x:0,y:R,z:0,vx:0,vy:0,vz:0,wx:0,wy:0,wz:0};
  let dead=false;
  function place(x,y,z,vx=0,vy=0,vz=0){
    Object.assign(b,{x,y:max(R,y),z,vx,vy,vz,wx:0,wy:0,wz:0});
    dead=false;
    return b;
  }
  function reset(x=0,z=0){ return place(x,R,z); }

  // Impulse divided by mass. n points into the ball, so the lever arm is -Rn.
  // The sliding constraint uses the actual velocity at the contact patch.
  function friction(nx,ny,nz,sx,sy,sz,budget){
    const ux=b.vx-sx+R*(b.wz*ny-b.wy*nz);
    const uy=b.vy-sy+R*(b.wx*nz-b.wz*nx);
    const uz=b.vz-sz+R*(b.wy*nx-b.wx*ny);
    const un=nx*ux+ny*uy+nz*uz;
    const tx=ux-nx*un, ty=uy-ny*un, tz=uz-nz*un;
    const slip=sqrt(tx*tx+ty*ty+tz*tz);
    if(slip<1e-9 || budget<=0) return 0;
    const scale=-min(tangentMass,budget/slip);
    const jx=tx*scale,jy=ty*scale,jz=tz*scale;
    b.vx+=jx; b.vy+=jy; b.vz+=jz;
    b.wx-=(ny*jz-nz*jy)*invKr;
    b.wy-=(nz*jx-nx*jz)*invKr;
    b.wz-=(nx*jy-ny*jx)*invKr;
    return -scale*slip;
  }
  function pole(x,y,z){
    const dx=b.x-x,dy=b.y-y,dz=b.z-z,d2=dx*dx+dy*dy+dz*dz;
    if(d2>=(R+frameR)**2) return false;
    const d=sqrt(d2), nx=d>eps?dx/d:0, ny=d>eps?dy/d:0;
    const nz=d>eps?dz/d:(b.z<0?1:-1);
    const sep=R+frameR-d;
    b.x+=nx*sep; b.y+=ny*sep; b.z+=nz*sep;
    const incoming=-(b.vx*nx+b.vy*ny+b.vz*nz);
    if(incoming<=0) return false;
    const normal=incoming*(incoming<.16?1:1.72);
    b.vx+=normal*nx; b.vy+=normal*ny; b.vz+=normal*nz;
    friction(nx,ny,nz,0,0,0,.31*normal);
    return incoming>.12;
  }
  // A separate vertical torso capsule and head sphere leave the space
  // around the knees open. Only relative motion can send the ball away.
  function bodyHit(x,y,z,body,radius,e){
    const dx=b.x-x,dy=b.y-y,dz=b.z-z,d2=dx*dx+dy*dy+dz*dz;
    if(d2>=(R+radius)**2) return;
    const d=sqrt(d2), nx=d>eps?dx/d:0,ny=d>eps?dy/d:0,nz=d>eps?dz/d:-1;
    const dep=R+radius-d;
    b.x+=nx*dep; b.y+=ny*dep; b.z+=nz*dep;
    const approach=(body.vx-b.vx)*nx+(body.vy-b.vy)*ny+(body.vz-b.vz)*nz;
    if(approach<=0) return;
    const push=approach*(1+e*min(1,approach/2));
    b.vx+=nx*push; b.vy+=ny*push; b.vz+=nz*push;
    friction(nx,ny,nz,body.vx,body.vy,body.vz,.35*push);
    return mass*push;
  }
  function step(dt,shoes=[],body=null){
    let event='', touch=-1, impulse=0, knee=false;
    const v=Math.hypot(b.vx,b.vy,b.vz);
    let fastest=body?Math.hypot(body.vx,body.vy,body.vz):0;
    for(const s of shoes) fastest=max(fastest,Math.hypot(s.vx,s.vy,s.vz));
    if(body?.knees)for(const k of body.knees)fastest=max(fastest,Math.hypot(k.vx,k.vy,k.vz));
    // Resolve the entire sweep, including fast toes crossing between ticks.
    const n=clamp(Math.ceil((v+fastest)*dt/.026),1,40), h=dt/n;
    for(let tick=1;tick<=n;tick++){
      const startX=b.x,startY=b.y,startZ=b.z;
      const vx=b.vx,vy=b.vy,vz=b.vz;
      const speed=sqrt(vx*vx+vy*vy+vz*vz);
      const grounded=b.y<=R+eps && vy<=0;
      const drag=.013*speed;
      const spin=sqrt(b.wx*b.wx+b.wy*b.wy+b.wz*b.wz);
      const lift=(grounded?.00022:.0041)/(1+spin*.005);
      b.vx+=h*(-drag*vx+lift*(b.wy*vz-b.wz*vy));
      b.vy+=h*(-g-drag*vy+(grounded?0:lift*(b.wz*vx-b.wx*vz)));
      b.vz+=h*(-drag*vz+lift*(b.wx*vy-b.wy*vx));
      const decay=Math.exp(-.24*h);
      b.wx*=decay; b.wz*=decay; b.wy*=grounded?Math.exp(-2.1*h):decay;
      b.x+=b.vx*h; b.y+=b.vy*h; b.z+=b.vz*h;
      if(b.y<R) b.y=R;
      // Cancel static support before solving the foot. Otherwise gravity
      // registers as a false kick each frame beside a motionless shoe.
      const support=grounded && b.vy<0 ? -b.vy : 0;
      b.vy+=support;
      const lag=(n-tick)*h;
      if(body && b.y>body.y+.50){
        const bx=body.x-body.vx*lag,by=body.y-body.vy*lag,bz=body.z-body.vz*lag;
        bodyHit(bx,clamp(b.y,by+.89,by+1.36),bz,body,.19,.32);
        bodyHit(bx,by+1.63,bz,body,.12,.48);
      }
      if(body?.knees && b.y>body.y+.17)for(const k of body.knees){
        const push=bodyHit(k.x-k.vx*lag,k.y-k.vy*lag,k.z-k.vz*lag,k,.075,.30);
        if(push>.002&&push>impulse){impulse=push;touch=k.i;knee=true}
      }
      let soleLoad=0;
      for(const s of shoes){
        const dx=b.x-s.x+s.vx*lag,dy=b.y-s.y+s.vy*lag,dz=b.z-s.z+s.vz*lag;
        if(dx*dx+dy*dy+dz*dz>(R+.138)**2) continue;
        const along=clamp(dx*s.fx+dy*s.fy+dz*s.fz,-shaft,shaft);
        const ax=dx-along*s.fx, ay=dy-along*s.fy, az=dz-along*s.fz;
        const d2=ax*ax+ay*ay+az*az;
        if(d2>=(R+cap)**2) continue;
        const d=sqrt(d2), dep=R+cap-d;
        const nx=d>eps?ax/d:s.fx, ny=d>eps?ay/d:s.fy, nz=d>eps?az/d:s.fz;
        const sole=ny<-.72 && b.y<=R+.006;
        const stiff=clamp(s.stiff??.5,0,1);
        const closing=max(0,(s.vx-b.vx)*nx+(s.vy-b.vy)*ny+(s.vz-b.vz)*nz);
        // A trapped sole cannot push the ball through the pitch. Its small
        // compression raises available friction only. No lateral attraction.
        const pressure=sole?min(145,dep*(5500+4500*stiff))*h:0;
        if(!sole){
          if(b.y<=R+eps && abs(ny)<.90 && (ny<=0 || closing<.025)){
            const lateral=sqrt(ax*ax+az*az);
            const off=sqrt(max(0,(R+cap)**2-ay*ay))-lateral;
            if(lateral>eps){b.x+=ax*off/lateral; b.z+=az*off/lateral;}
          }else{
            b.x+=nx*dep; b.y+=ny*dep; b.z+=nz*dep;
          }
        }
        const e=sole?0:(.04+(.14+.37*stiff)*clamp((closing-.4)/7,0,1));
        const jn=closing*(1+e);
        b.vx+=nx*jn; b.vy+=ny*jn; b.vz+=nz*jn;
        const jt=friction(nx,ny,nz,s.vx,s.vy,s.vz,(sole?.84:.42+.14*stiff)*(jn+pressure));
        soleLoad+=pressure;
        const p=mass*sqrt(jn*jn+jt*jt);
        if(p>.002 && p>impulse){ touch=s.i; impulse=p; knee=false; }
      }
      if(abs(abs(b.z)-halfLength)<frameR+R && b.y<goalY+frameR+R){
        const goalZ=b.z<0?-halfLength:halfLength;
        const upright=pole(b.x<0?-goalX:goalX,clamp(b.y,0,goalY),goalZ);
        const bar=pole(clamp(b.x,-goalX,goalX),goalY,goalZ);
        if((upright||bar) && !dead) event='post';
      }
      if(b.y<=R+eps){
        b.y=R;
        const arrival=max(0,-b.vy);
        const bounce=arrival>.55 && !soleLoad;
        const normal=arrival*(bounce?1+clamp(.64-.007*arrival,.45,.63):1);
        if(bounce && !event && !dead) event='bounce';
        b.vy+=normal;
        friction(0,1,0,0,0,0,.52*(support+normal+soleLoad));
        // Dissipate rolling energy without letting the pitch reverse velocity.
        if(!bounce && abs(b.vx+R*b.wz)+abs(b.vz-R*b.wx)<1e-5){
          const u=sqrt(b.vx*b.vx+b.vz*b.vz);
          const scale=u>eps?max(0,1-h*(.69+.027*u)/u):0;
          b.vx*=scale; b.vz*=scale;
          b.wx=b.vz/R; b.wz=-b.vx/R;
        }
      }
      if(!dead && (abs(b.x)>halfWidth+R || abs(b.z)>halfLength+R)){
        // The full sphere must cross the line. Interpolate at the crossing
        // so the substep's final Y cannot turn a crossbar miss into a goal.
        const dz=b.z-startZ, plane=Math.sign(b.z)*(halfLength+R);
        const t=dz?(plane-startZ)/dz:-1;
        const goal=abs(b.z)>halfLength+R && t>=0 && t<=1 &&
          abs(startX+t*(b.x-startX))+R<goalX &&
          startY+t*(b.y-startY)+R<goalY;
        event=goal?'goal':'out';
        dead=true;
      }
    }
    return knee?{event,touch,impulse,knee}:{event,touch,impulse};
  }
  return {b,reset,step,place};
}
if(typeof module!=='undefined' && module.exports) module.exports=makeBallPhysics;

;
// Pitch coordinates in metres. -Z faces the south goal. All clocks here use simulated seconds.
function createTouchGame(){
 const dt=1/120, pi=Math.PI, {sin,cos,atan2,hypot,abs,max,min,sqrt}=Math;
 const clamp=(x,l,r)=>max(l,min(r,x)),blend=(a,b,k)=>a+(b-a)*clamp(k,0,1);
 const ball=makeBallPhysics(),b=ball.b;
 const keys=new Set(), held=[];
 const s={time:0,goals:0,outs:0,total:0,angle:0,look:0,speed:0,air:0,index:8,shoes:[],feet:[],manual:-1,b,info:'',flash:0,idle:0};
 let burst=1,stamina=20,legs=[1,1],touchWait=0,auto=null,prevSide=1,pending=0,notice=0,runCooldown=0,gesture=0;
 const controllers=[{},{ }];
 // Mouse samples retain their real spacing in the simulation. E.g. a 100 ms
 // sweep takes 100 simulated ms at every rate, preserving contact velocity.
 const samples=[];
 let lastSample=-1,scheduled=0,tail=0,keepLock=false;
 function clearStroke(){samples.length=0;lastSample=-1;scheduled=tail=0;keepLock=false}
 function motion(dx,dy,ctrl,stamp){
   if(s.manual<0||s.over)return;
   const gap=stamp-lastSample;
   if(lastSample<0||gap>.065)scheduled=max(s.time,scheduled);
   else scheduled=max(s.time,scheduled+max(0,gap));
   lastSample=stamp;
   // Bound latency on continuous drags. Coalesce high-rate samples inside a tick.
   scheduled=min(scheduled,s.time+.165);
   const last=samples.at(-1);
   if(last&&last.ctrl===ctrl&&abs(last.at-scheduled)<.0001){last.dx+=dx;last.dy+=dy}
   else samples.push({dx,dy,ctrl,at:scheduled});
 }
 function playStroke(){
   while(samples.length&&samples[0].at<s.time-1e-7){
     const a=samples.shift();steer(a.dx,a.dy,a.ctrl)
   }
   if(tail>0 && s.time>=tail){clearStroke();grab(-1)}
 }
 const setMessage=(m,t=.65)=>{s.info=m;notice=s.time+t};
 const side=i=>i===0?-1:1;
 const rel=(x,z)=>[x*cos(s.yaw)+z*sin(s.yaw),x*sin(s.yaw)-z*cos(s.yaw)];
 function clear(){clearStroke();keys.clear();held.length=0;if(s.manual>=0)s.release=.24;s.manual=-1;pending=0;gesture=0;auto=null}
 function reset(full=false,where='penalty'){
   clear();
   if(full){stamina=20;burst=legs[0]=legs[1]=1;s.goals=s.outs=s.total=0;runCooldown=0}
   Object.assign(s,{x:0,z:where==='mid'?0:where==='close'?-35:-29.5,y:0,vy:0,vx:0,vz:0,look:0,yaw:0,speed:0,lean:0,drive:0,phase:0,air:0,manual:-1,held:0,mode:0,locked:false,settle:0,release:0,cool:0,over:'',wait:0,flash:0,info:'',swing:0,auto:-1,stamina,burst,legs,cap:3,effort:0,touches:0,lastFoot:-1,impact:0,ballSpeed:0});
   s.feet=[0,1].map(i=>({x:.132*side(i),f:.087,h:.003,angle:.047*side(i),pitch:0,dx:0,df:0,dh:0}));
   s.knees=[];s.contactPart='';s.juggles=0;s.juggleReady=false;s.best=full?0:s.best||0;s.serveSide=null;s.preparing=false;
   s.shoes=[];touchWait=0;auto=null;prevSide=1;
   ball.reset(0,s.z-.61);
   for(let i=0;i<2;i++)shoe(i);
   notice=0
 }
 function grab(i){
   if(i===s.manual||s.over)return;
   s.manual=i;gesture=0;s.held=0;auto=null;
   if(i<0){pending=0;s.release=.24;return}
   const f=s.feet[i];
   Object.assign(controllers[i],{x:f.x,f:f.f,h:.027,angle:0,pitch:0});
   // A planted foot cannot be picked up until the weight has moved.
   pending=(f.h<.029?.084:.026)+.052*max(0,side(i)*s.lean)+.057*(1-legs[1-i]);
   s.settle=pending;s.release=0
 }
 function press(i,down){
   const n=held.indexOf(i);
   if(n>=0)held.splice(n,1);
   if(down)held.push(i);
   if(!down&&!held.length&&samples.length&&!s.over){
     tail=scheduled+.024;keepLock=s.locked||keys.has('KeyF');return
   }
   const next=held.length?held[held.length-1]:-1;
   if(next!==s.manual||tail)clearStroke();
   grab(next)
 }
 function steer(dx,dy,rotate=false){
   if(s.manual===-1||s.over)return;
   const q=controllers[s.manual];
   if(rotate){
     q.angle=clamp(q.angle+dx*.011,-1.42,1.42);
     q.pitch=clamp(q.pitch-dy*.0055,-.46,.64);
   }else{
     q.x=clamp(q.x+dx*.00345,-.54,.54);q.f=clamp(q.f-dy*.00345,-.5,.69)
   }
   gesture=1
 }
 function lift(t){
   if(s.manual<0)return;
   const q=controllers[s.manual];q.h=clamp(q.h+t*.046,0,.74);gesture=1
 }
 // A loose ball released from a fixed point in front of the stationary player.
 // The drop has no tracking and no initial impulse or spin.
 function serveJuggle(prepare=false){
   if(s.over||s.speed>.15||s.y>.001){setMessage('先停稳再放球');return}
   const i=s.manual<0?1:s.manual,x=.132*side(i),f=.564,c=cos(s.yaw),t=sin(s.yaw);
   ball.place(s.x+x*c+f*t,.99,s.z+x*t-f*c);
   s.serveSide=i;s.juggles=0;s.juggleReady=true;s.ballSpeed=0;s.flash=0;touchWait=0;auto=null;
   s.preparing=prepare;
   setMessage(prepare?'':'自由落球 · '+(i?'右':'左')+'脚前',.28)
 }
 function jump(){
   if(s.y>.001||s.vy>0||burst<.075||s.over)return;
   s.vy=2.95*(.74+.26*burst);burst=max(0,burst-.085);auto=null
 }
 function shoe(i){
  const f=s.feet[i],a=s.yaw,dir=a+f.angle,t=f.pitch;
  const x=s.x+f.x*cos(a)+f.f*sin(a),z=s.z+f.x*sin(a)-f.f*cos(a),y=s.y+f.h+.053+.084*abs(sin(t));
  const o=s.shoes[i]||(s.shoes[i]={x,z,y,i});
  Object.assign(o,{vx:(x-o.x)/dt,vy:(y-o.y)/dt,vz:(z-o.z)/dt,x,z,y,fx:sin(dir)*cos(t),fz:-cos(dir)*cos(t),fy:sin(t),stiff:i===s.manual?(s.locked?1:.17):.06});
 }
 function body(){
  let l=+(keys.has('KeyD')||keys.has('ArrowRight'))- +(keys.has('KeyA')||keys.has('ArrowLeft'))+(s.stickX||0);
  let f=+(keys.has('KeyW')||keys.has('ArrowUp'))- +(keys.has('KeyS')||keys.has('ArrowDown'))+(s.stickF||0);
  const m=max(1,hypot(l,f));l/=m;f/=m;
  const manual=s.manual>=0,request=keys.has('ShiftLeft')||keys.has('ShiftRight');
  const turn=+keys.has('KeyE')- +keys.has('KeyQ');
  s.look+=turn*dt*2.48;
  let diff=atan2(sin(s.look-s.yaw),cos(s.look-s.yaw));
  const lim=dt*(manual?2.72:5.12)/(1+s.speed*.044);
  s.yaw+=clamp(diff*(1-Math.exp(-dt*13)),-lim,lim);
  if(burst<.018)runCooldown=1;
  if(burst>.24)runCooldown=0;
  const fast=request&&!runCooldown;
  const ux=l*cos(s.look)+f*sin(s.look),uz=l*sin(s.look)-f*cos(s.look),amount=hypot(l,f);
  const base=fast?7:3,top=base+(manual?2:0);
  const cap=(top*(.69+.31*stamina/20))*(fast?.79+.21*burst:1)*(.75+.25*min(...legs))*(1-.22*max(0,-f)-.105*abs(l));
  s.mode=(fast?2:0)+(manual?1:0);s.cap=cap;s.locked=manual&&(keys.has('KeyF')||keepLock);
  // The desired direction may reverse instantly. Momentum and support forces cannot.
  const vx0=s.vx,vz0=s.vz,speed=hypot(vx0,vz0),brake=amount<.01||ux*vx0+uz*vz0<-.15;
  const [bx,bf]=rel(vx0,vz0),weight=manual?-side(s.manual)*.24:0;
  const load=clamp(l-bx*.098+weight,-1,1);
  s.lean=blend(s.lean,load,dt*12);
  s.drive=blend(s.drive,clamp(f-bf*.082,-1,1),dt*10);
  const balance=clamp(.98-.24*abs(load-s.lean)-.12*abs(s.lean)-(pending>0?.18:0),.42,1);
  const capacity=(brake?9.6:fast?7.5:6.35)*(.72+.28*stamina/20)*(.77+.23*min(...legs))*balance*(s.y>.001?.055:1);
  const dx=ux*cap-vx0,dz=uz*cap-vz0,K=min(1,capacity*dt/max(1e-6,hypot(dx,dz)));
  s.vx+=dx*K;s.vz+=dz*K;s.x+=s.vx*dt;s.z+=s.vz*dt;
  for(const [key,vel,extent] of [['x','vx',28.15],['z','vz',43.74]]){
   if(abs(s[key])>extent){s[key]=Math.sign(s[key])*extent;s[vel]=0}
  }
  if(abs(s.z)>42.7){
   const post=6.5/1.75;
   const dx=s.x-Math.sign(s.x)*post,dz=s.z-Math.sign(s.z)*75.5/1.75;
   const dist=hypot(dx,dz);
   if(dist<.322&&dist>.0001&&abs(s.x)>3){
    const nx=dx/dist,nz=dz/dist,closing=min(0,nx*s.vx+nz*s.vz);
    s.x+=nx*(.322-dist);s.z+=nz*(.322-dist);s.vx-=closing*nx;s.vz-=closing*nz
   }
  }
  s.vy-=9.81*dt;s.y+=s.vy*dt;if(s.y<=0){s.vy=s.y=0}
  s.air=clamp(s.y*4,0,1);s.speed=hypot(s.vx,s.vz);
  s.phase+=2*pi*dt*s.speed/(1.21+min(2.65,s.speed*.309));
  const change=hypot(s.vx-vx0,s.vz-vz0)/dt;
  const work=(fast?1:manual?.38:.09)*min(1,s.speed/3.7),turnCost=clamp(change*.13,0,1)*min(1,s.speed*.25);
  s.effort=work;
  burst=clamp(burst+dt*((work<.4?.095:.0)-work*.091-turnCost*.034),0,1);
  stamina=clamp(stamina+dt*((s.speed<.5?.12:0)-work*.26-turnCost*.1),0,20);
  for(let i=0;i<2;i++){
   const drill=manual&&s.manual===i?gesture*.15+(s.locked?.028:.0)+.08*s.feet[i].h:0;
   const load=work*.029+drill+(manual&&i!==s.manual?.016:0);
   legs[i]=clamp(legs[i]+dt*((load<.02?.043:.0)-load),0,1)
  }
  s.stamina=stamina;s.burst=burst
 }
 // Estimate the next meeting point. No ball position or velocity is assigned here.
 function planTouch(){
  touchWait=max(0,touchWait-dt);s.release=max(0,s.release-dt);
  if(s.manual>=0||s.air>.04||s.release>0||s.speed<.34||s.over){auto=null;return}
  const [x,f]=rel(b.x-s.x,b.z-s.z),[vx,vf]=rel(s.vx,s.vz),[bx,bf]=rel(b.vx,b.vz);
  if(f<.08||f>1.44||abs(x)>.395||b.y>.27||vf<s.speed*.65){auto=null;return}
  if(!auto){
   let i=abs(x)>.145?+(x>0):1-prevSide;
   auto={i,t:0,swing:false};
  }
  auto.t+=dt;
  // Estimate ankle advance from the relative approach. Let the ball roll
  // out first, then start the swing as the runner catches up.
  const accelerate=clamp((s.cap-vf)*.82,0,1.9);
  const need=clamp(.78+.075*vf+.26*(vf-bf)+accelerate,.54,3.54);
  if(touchWait<=0&&auto.t>.093&&f<.76+.12*max(0,vf-bf)&&bf<vf+.08)auto.swing=true;
  Object.assign(auto,{x,f,vx,vf,bx,bf,need});
 }
 function foot(i){
  const r=s.feet[i],sign=side(i),v=s.speed,gait=clamp(v/.93,0,1),a=s.phase+pi*i;
  const [mx,mf]=rel(s.vx,s.vz),d=max(v,.1),stride=(.25+min(v*.026,.183))*gait;
  let X=sign*.133+mx/d*sin(a)*stride,F=.072+mf/d*sin(a)*stride;
  let H=.003+max(0,cos(a))*(.108+.026*v)*gait,A=.05*sign,P=-.18*gait*max(0,cos(a));
  let rate=34,top=4.15+v*1.02;
  const selected=s.manual===i,reach=s.manual>=0;
  const liftK=clamp((r.h-.10)/.39,0,1);
  if(auto&&auto.i===i){
   const q=auto;
   const correction=clamp((q.bx-q.vx)*.094+q.x*.133,-.056,.056);
   A=0;P=0;H=.057;
   X=q.x+correction-.083*sin(r.angle*(1-dt*22));
   rate=32;top=5.0;
   if(!q.swing){
    F=min(.065,q.f-.42);
   }else{
    F=min(.443,r.f+q.need/rate);
    if(abs(r.x-X)>.038)F=min(F,q.f-.313);
   }
  }else if(auto||s.release>0){
   X=sign*.185+mx/d*sin(a)*stride*.36;
   F=min(.125,F,auto?auto.f-.34:1);
   if(auto && touchWait>0)F=min(-.055,F);
  }
  if(reach&&!selected){
    X=sign*.159+mx/d*sin(a)*stride*.61;
    F=.049+mf/d*sin(a)*stride*.84;H=.003+max(0,cos(a))*.096*gait;
    const support=clamp(s.feet[1-i].h*3,0,1)*(1-gait);
    F=blend(F,.07,support);H=blend(H,.002,support)
  }
  if(selected){
   const q=controllers[i];s.held+=dt;
   const vertical=+keys.has('KeyX')- +keys.has('KeyZ');
   if(vertical){q.h=clamp(q.h+vertical*dt*(s.locked?2.88:1.85),0,.74);gesture=1}
   if(pending>0){pending=max(0,pending-dt);X=r.x;F=r.f;H=r.h;A=r.angle;P=r.pitch}
   else{
    // During fast running the support leg must occasionally change.
    const support=clamp((v-3.8)/3,0,1)*clamp((-cos(a)-.42)*2.1,0,1)*(1-.83*gesture)*(1-liftK);
    X=blend(q.x,X,support);F=blend(q.f,F,support);H=blend(q.h,H,support);
    A=q.angle;P=q.pitch;rate=(s.locked?59:43)*(.67+.33*legs[i]);top=(s.locked?18:11.7)*(.65+.35*legs[i])
   }
  }
  // Deep flexion brings the ankle forward of the hip. Limit folds that
  // would drive the heel through the thigh, with no canned knee motion.
  if(H>.32){
    const high=clamp((H-.32)/.42,0,1);
    F=max(F,.405*high-.052);
  }
  if(s.air>0){H+=s.air*.095;F-=s.air*.109*sign}
  // Clamp the requested foot within hip reach and outside the planted ankle.
  const hip=sign*.088+s.lean*.047,radius=.539+min(.19,H*.74);
  const envelope=hypot(X-hip,(F-.092)*.97);
  if(envelope>radius){X=hip+(X-hip)*radius/envelope;F=.092+(F-.092)*radius/envelope}
  const other=s.feet[1-i];
  if(abs(H-other.h)<.087&&abs(F-other.f)<.207&&abs(X-other.x)<.108){
   if(!reach||selected)X=other.x+sign*.11;else X=other.x+sign*.129
  }
  const dx=(X-r.x)*rate,df=(F-r.f)*rate,dh=(H-r.h)*rate,L=hypot(dx,df,dh);
  const k=min(1,top/max(.0001,L)),response=selected?(s.locked?.66:.48):.49;
  r.dx=blend(r.dx,dx*k,response);r.df=blend(r.df,df*k,response);r.dh=blend(r.dh,clamp(dh*k,-3.7,s.locked?3.75:2.68),response);
  r.x+=r.dx*dt;r.f+=r.df*dt;r.h=max(.001,r.h+r.dh*dt);
  r.angle=blend(r.angle,A,dt*22);r.pitch=blend(r.pitch,P,dt*22);
  shoe(i)
 }
 function step(){
  s.time+=dt;s.flash=max(0,s.flash-dt);if(s.time>notice)s.info='';
  if(s.over){s.wait-=dt;if(s.wait<=0)reset(false,s.start);return}
  playStroke();body();planTouch();
  for(let i=0;i<2;i++)foot(i);
  s.settle=pending;s.swing=gesture;gesture=max(0,gesture-dt*3.3);s.auto=auto?.i??-1;
  if(s.solveKnees)s.solveKnees(s,dt);
  if(s.preparing){
    if(keys.has('KeyJ')&&s.speed<.15&&!s.y)return;
    s.preparing=false
  }
  const result=ball.step(dt,s.shoes,s);
  s.ballSpeed=hypot(b.vx,b.vy,b.vz);
  if(b.y<=.11001||result.event==='bounce'){s.juggles=0;s.juggleReady=false}
  else if(result.touch<0&&b.y>.185&&b.vy<-.08)s.juggleReady=true;
  if(result.touch>=0){
   const i=result.touch;
   if((touchWait<=0||i!==s.lastFoot)&&result.impulse>.016){
    s.touches++;s.total++;s.lastFoot=prevSide=i;s.flash=.27;s.impact=result.impulse;s.contactPart=result.knee?'膝':'脚';
    if(s.juggleReady&&b.y>.15&&b.vy>.28&&(result.knee?s.knees[i]:s.shoes[i]).vy>.15){
      s.juggles++;s.best=max(s.best,s.juggles);s.juggleReady=false
    }
    legs[i]=max(0,legs[i]-min(.072,result.impulse*.006));
    touchWait=.17;
   }
   auto=null
  }
  if(result.event==='goal'||result.event==='out'){
    s.over=result.event;s.wait=.88;
    if(result.event==='goal'){s.goals++;setMessage('进球！',1)}
    else{s.outs++;setMessage('出界 · 重新开球',1)}
  }else if(result.event==='post')setMessage('击中门框',.52);
 }
 function restart(where=s.start,fresh=false){s.start=where;reset(fresh,where)}
 restart('penalty',true);
 return {s,b,keys,held,dt,step,press,steer,motion,wall:0,lift,jump,serveJuggle,restart,clear,ball,controllers}
}


;
// 仅负责显示。输入按身体局部米制，x 向右，f 向前，h 为鞋底最低点离地高度。
// 外部负责 root 的位置、朝向和起跳高度。正常可达范围内，脚的朝向与位置直接取自物理层。
// 校园版原角色的腿原本直接挂在 root 上。为足球单独建骨盆节点，原来的漫游模型不变。
function schoolRig(i,profile){
  const {root:metre}=globalThis.makePupil(profile.female,i);
  const root=new T.Group(),pelvis=new T.Group();
  root.name='校服 · '+(i+1);root.add(metre);metre.scale.setScalar(profile.scale);
  metre.add(pelvis);
  const find=n=>metre.getObjectByName(n);
  const torso=find('运动外套'),head=find('面部与发型');
  const j=root.userData.joints={metre,pelvis,torso,head,pack:find('双肩包'),pony:find('马尾辫')};
  pelvis.add(torso);torso.position.set(0,0,0);
  for(const [suffix,side] of [['L',1],['R',-1]]){
    const hip=find('运动裤'+side),knee=find('裤腿'+side),shoe=find('跑鞋'+side);
    pelvis.add(hip);hip.position.y=0;
    const ankle=new T.Group();ankle.position.copy(shoe.position);
    knee.add(ankle);ankle.add(shoe);shoe.position.set(0,0,0);shoe.rotation.set(0,0,0);
    j['hip'+suffix]=hip;j['knee'+suffix]=knee;j['ankle'+suffix]=ankle;
    j['arm'+suffix]=find('上臂'+side);j['fore'+suffix]=find('小臂'+side);
  }
  return {root};
}
function makeFootRig(index,profile) {
  'use strict';
  index = Number.isInteger(index) ? index : 0;
  const T = globalThis.THREE;
  const {root} = profile ? schoolRig(index-22,profile) : globalThis.makeSportActor(index);
  const j = root.userData.joints;
  const {min, max, abs, sin, cos, sqrt, acos, hypot} = Math;
  const clamp = (v, low, high) => min(high, max(low, v));
  const num = (v, fallback = 0) => Number.isFinite(v) ? v : fallback;
  const vec = () => new T.Vector3();
  const quat = () => new T.Quaternion();
  const down = new T.Vector3(0, -1, 0), up = new T.Vector3(0, 1, 0), left = new T.Vector3(1, 0, 0);
  const swing = quat(), twist = quat(), kneeAxis = quat(), invPelvis = quat();
  const delta = vec(), pelvis = j.pelvis;
  j.metre.scale.multiplyScalar(1 / 1.75);
  j.metre.position.set(0, 0, 0);
  const k = j.metre.scale.x;

  // 俯仰会改变鞋钉、鞋尖、后跟中最低的那个点。鞋沿在局部 Z/Y 平面的凸包
  // 足够计算所有俯仰角下的支撑高度，不必逐帧处理整只鞋的顶点。
  function soleProfile(ankle) {
    const points = [];
    ankle.children.forEach(shoe => {
      if (!shoe.isMesh) return;
      const p = shoe.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) points.push([p.getZ(i), p.getY(i)]);
    });
    points.sort((a,b) => a[0]-b[0] || a[1]-b[1]);
    const vertices = points.filter((p,i) => !i || p[0] !== points[i-1][0] || p[1] !== points[i-1][1]);
    function chain(array) {
      const out = [];
      for (const c of array) {
        while (out.length >= 2) {
          const a=out[out.length-2], b=out[out.length-1];
          if ((b[0]-a[0])*(c[1]-a[1]) > (b[1]-a[1])*(c[0]-a[0])) break;
          out.pop();
        }
        out.push(c);
      }
      return out.slice(0, -1);
    }
    const hull = chain(vertices).concat(chain(vertices.slice().reverse()));
    const y = min(...hull.map(p => p[1])), z = (vertices[0][0] + vertices[vertices.length-1][0]) * .5;
    return {hull, y, z};
  }
  const legs = ['L','R'].map((suffix, i) => {
    const hip = j['hip'+suffix], knee = j['knee'+suffix], ankle = j['ankle'+suffix];
    const a = -knee.position.y, b = -ankle.position.y;
    return {hip, knee, ankle, a, b, side: i ? -1 : 1, reach: a+b-.001,
      arm: j['arm'+suffix], fore: j['fore'+suffix], sole: soleProfile(ankle),
      center: vec(), rotation: quat(), offset: vec()};
  });
  const height = legs[0].a + legs[0].b - legs[0].sole.y;

  function update(s = {}) {
    const time=num(s.time), phase=num(s.phase), speed=clamp(num(s.speed)/9,0,1);
    const air=clamp(num(+s.air),0,1), lean=clamp(num(s.lean),-1,1), drive=clamp(num(s.drive),-1,1);
    const gait = clamp(speed*4, 0, 1), breath = sin(2.15*time + .15*index);
    for (let i=0; i<2; i++) {
      const leg=legs[i], f=s.feet?.[i], sole=leg.sole;
      const angle=num(f?.angle), pitch=num(f?.pitch), c=cos(pitch), t=sin(pitch);
      const x=-num(f?.x, -.13*leg.side)/k, z=num(f?.f, .055)/k;
      let floor=Infinity;
      for (let m=0; m<sole.hull.length; m++) {
        const p=sole.hull[m];
        floor=min(floor, p[1]*c+p[0]*t);
      }
      leg.h=num(f?.h)/k;
      leg.f=z; leg.x=x; leg.angle=angle;
      // +Z 朝前，+X 为左。正的 angle 向右转，正的 pitch 抬高鞋尖。
      leg.rotation.setFromAxisAngle(up, -angle).multiply(twist.setFromAxisAngle(left, -pitch));
      leg.offset.set(0,sole.y,sole.z).applyQuaternion(leg.rotation);
      leg.center.set(x-leg.offset.x, leg.h-floor, z-leg.offset.z);
    }
    const L=legs[0], R=legs[1], step=clamp((L.f-R.f)*1.8,-1,1);
    const support=clamp((R.h-L.h)*5,-1,1)*(1-air);
    pelvis.rotation.set(0, -.133*step, .048*lean-.032*support, 'YXZ');
    invPelvis.copy(pelvis.quaternion).invert();
    // 将双髋中心从目标踝点中扣除，得到骨盆原点可以活动的两个球形范围。
    for (const leg of legs) {
      leg.offset.copy(leg.hip.position).applyQuaternion(pelvis.quaternion);
      leg.center.sub(leg.offset);
    }
    let px = -.045*lean+.047*support+.012*gait*cos(phase);
    let pz = .019*drive + clamp((L.center.z+R.center.z)*.105,-.072,.072);
    let py = height - .019 - .046*speed - .022*abs(lean) - .024*drive*drive
      - .013*gait*cos(2*phase) - .038*air;
    // 长跨步时髋先跟随伸出的脚再下蹲。保持腿长不变，避免脚踝与小腿分离。
    const targetY=min(py, height*.835);
    for (let pass=0; pass<3; pass++) {
      for (const leg of legs) {
        const c=leg.center, dx=px-c.x, dz=pz-c.z, dy=targetY-c.y;
        const maxR=sqrt(max(0,leg.reach*leg.reach-dy*dy)), r=hypot(dx,dz);
        if (r>maxR && r>1e-7) {
          px-=dx*(1-maxR/r);
          pz-=dz*(1-maxR/r);
        }
      }
      const scale=min(1,.235/max(1e-6,hypot(px,pz)));
      px*=scale; pz*=scale;
    }
    for (const leg of legs) {
      const dx=px-leg.center.x, dz=pz-leg.center.z;
      py=min(py,leg.center.y+sqrt(max(0,leg.reach*leg.reach-dx*dx-dz*dz)));
    }
    py=max(height*.595,py);
    pelvis.position.set(px,py,pz);
    const crouch=clamp((height-py-.03)*2.5,0,1);
    j.torso.visible=j.head.visible=!s.fp;
    j.torso.rotation.set(.035+.155*speed+.167*drive+.18*crouch+.022*air+.007*breath,
      .225*step, .191*lean-.08*support+.006*breath, 'YXZ');
    j.head.rotation.set(-.096*speed-.08*drive-.12*crouch+.004*breath,-.079*step,-.137*lean);
    if(j.pack){
      j.pack.rotation.set(.02+.057*speed*(1+sin(phase*2-.6)),.027*step,.031*step);
      j.pack.position.y=.744+.022*gait*sin(phase*2-.84);
      if(j.pony)j.pony.rotation.set(.12+.10*sin(time*2.3)+.23*speed*(1+cos(2*phase)),0,.15*step);
    }
    for (const leg of legs) {
      const {side,hip,knee,ankle,a,b,reach}=leg;
      delta.subVectors(leg.center,pelvis.position);
      // 不可达的目标沿水平面收回，优先保住脚底高度。
      delta.y=clamp(delta.y,-reach,reach);
      const r=hypot(delta.x,delta.z), allowed=sqrt(max(0,reach*reach-delta.y*delta.y));
      if (r>allowed) {delta.x*=allowed/r; delta.z*=allowed/r;}
      let d=delta.length();
      if (d<1e-6) {delta.copy(down);d=.11;} else delta.divideScalar(d);
      d=clamp(d, max(abs(a-b)+.001,.11),reach);
      const flex=acos(clamp((d*d-a*a-b*b)/(2*a*b),-1,1));
      const upper=acos(clamp((d*d+a*a-b*b)/(2*a*d),-1,1));
      // 先将腿轴沿最短弧转到目标，再按脚尖、腿外展调整膝盖弯曲平面。
      // 在这个平面用余弦定理解骨节角，脚踝反消整条链的旋转。
      const open=.082*side-.32*sin(leg.angle)+clamp((leg.x-hip.position.x)*.62,-.32,.32);
      swing.setFromUnitVectors(down,delta).multiply(twist.setFromAxisAngle(up,open));
      swing.multiply(kneeAxis.setFromAxisAngle(left,-upper));
      hip.quaternion.copy(invPelvis).multiply(swing);
      knee.quaternion.setFromAxisAngle(left,flex);
      ankle.quaternion.copy(swing).multiply(knee.quaternion).invert().multiply(leg.rotation);
      const counter=side*(.74*step+.26*gait*sin(phase));
      leg.arm.rotation.set(.105+.135*speed-counter*(.2+.47*speed)+side*.25*air,
        -.1*side*drive,side*(.135+.064*speed+.44*air+.245*abs(lean)+.175*crouch)+.1*lean);
      leg.fore.rotation.x=-.23-1.02*speed-.09*counter-.17*air;
    }
  }
  update();
  // Physical knee centres use the same solved hierarchy as the rendered legs.
  const nodePos=vec();
  function solveKnees(s,dt){
    update(s);
    for(let i=0;i<2;i++){
      const {knee,hip}=legs[i];
      nodePos.copy(knee.position).applyQuaternion(hip.quaternion).add(hip.position)
        .applyQuaternion(pelvis.quaternion).add(pelvis.position).multiplyScalar(k);
      const x=s.x-nodePos.x*cos(s.yaw)+nodePos.z*sin(s.yaw);
      const z=s.z-nodePos.x*sin(s.yaw)-nodePos.z*cos(s.yaw),y=s.y+nodePos.y;
      const o=s.knees[i]||(s.knees[i]={x,y,z,i});
      Object.assign(o,{vx:(x-o.x)/dt,vy:(y-o.y)/dt,vz:(z-o.z)/dt,x,y,z});
    }
  }
  return {root,update,solveKnees,eyeHeight:profile?1.48*profile.scale:1.58};
}
globalThis.makeFootRig=makeFootRig;

;
function makeLabBall(){const G=T,R=.11;
    const pts=[],cols=[],normals=[],white=new G.Color('#fffef1'),black=new G.Color('#172332');
    const pent=new Map(),base=new G.IcosahedronGeometry(1,0);
    const src=base.attributes.position;
    function face(poly,col){
      const mid=poly.reduce((q,v)=>q.add(v),new G.Vector3()).normalize();
      for(let i=0;i<poly.length;i++){
        let a=poly[i],b=poly[(i+1)%poly.length];
        if(a.clone().cross(b).dot(mid)<0)[a,b]=[b,a];
        for(const n of [mid,a,b]){
          const r=n===mid?R:R*.964;
          pts.push(n.x*r,n.y*r,n.z*r);normals.push(n.x,n.y,n.z);
          cols.push(col.r,col.g,col.b);
        }
      }
    }
    for(let i=0;i<src.count;i+=3){
      const tri=[0,1,2].map(j=>new G.Vector3().fromBufferAttribute(src,i+j).normalize()),q=[];
      for(let j=0;j<3;j++){
        const a=tri[j],k=a.toArray().join(',');
        if(!pent.has(k))pent.set(k,[]);
        for(const d of [2,1]){
          const v=a.clone().lerp(tri[(j+d)%3],1/3).normalize();
          q.push(v);if(d===1)pent.get(k).push(v);
        }
      }
      face(q,white);
    }
    for(const [key,q] of pent){
      const n=new G.Vector3(...key.split(',').map(Number)),t=n.clone().cross(q[0]).normalize(),b=n.clone().cross(t);
      const angle=v=>Math.atan2(v.dot(b),v.dot(t));
      face(q.sort((a,c)=>angle(a)-angle(c)),black);
    }
    base.dispose();
    const g=new G.BufferGeometry();
    for(const [name,arr] of [['position',pts],['color',cols],['normal',normals]])g.setAttribute(name,new G.Float32BufferAttribute(arr,3));
    const m=new G.Mesh(g,new G.MeshStandardMaterial({vertexColors:true,roughness:.77}));
    m.name='黑白足球';m.castShadow=true;return m;
  }
;
const lab=el('touchLab'),surface=el('surface'),g=createTouchGame(),{s,b}=g;
const {sin,cos,PI,max,min,hypot}=Math,clamp=(x,a,c)=>max(a,min(c,x));
const world=new T.Group(),eye=new T.PerspectiveCamera(80,1,.024,1180);
world.name='老一中 · 触球训练';world.rotation.y=166*PI/180;world.scale.setScalar(1.75);
world.position.set(296,sportY,336);scene.add(world);world.visible=false;
const teams=['红蓝队','白衣队'],nos=[1,22,3,14,18,5,4,8,10,9,11,1,2,5,4,12,14,19,8,11,9,7];
const wear=el('wear'),rigs=new Map();
const school=window.__play;
function roster(){
 const profiles=school.pupils();
 wear.replaceChildren();
 const add=(label,options)=>{
  const group=document.createElement('optgroup');group.label=label;
  for(const [n,i] of options)group.append(new Option(n,i));
  wear.append(group)
 };
 add('七位同学',profiles.map((p,i)=>[(i+1)+' · '+p.name,22+i]));
 teams.forEach((team,t)=>add(team,nos.slice(t*11,t*11+11).map((n,i)=>[team+' · '+n+' 号',i+t*11])));
}
let actor;
function kit(i){
 const profile=i>=22?school.pupils()[i-22]:null;
 const key=i+'-'+(profile?.female?1:0);
 if(!rigs.has(key))rigs.set(key,makeFootRig(i,profile));
 if(actor)world.remove(actor.root);
 actor=rigs.get(key);s.index=i;world.add(actor.root);wear.value=String(i);
 s.knees=[];s.solveKnees=actor.solveKnees;s.solveKnees(s,g.dt);
 el('playingAs').textContent=profile?profile.name+' · 1–7 换人':wear.selectedOptions[0].textContent;
 actor.root.traverse(o=>{if(o.isMesh){o.receiveShadow=true;o.castShadow=false}})
}
roster();kit(22);
const soccer=makeLabBall();soccer.castShadow=false;soccer.receiveShadow=true;world.add(soccer);
const landing=new T.Mesh(new T.RingGeometry(.108,.121,48),new T.MeshBasicMaterial({color:0xffdb68,depthWrite:false,transparent:true,opacity:.94}));
landing.rotation.x=-PI/2;landing.visible=false;world.add(landing);
const plane=new T.PlaneGeometry(1,1);plane.rotateX(-PI/2);
const c=document.createElement('canvas');c.width=c.height=128;
const ct=c.getContext('2d'),grad=ct.createRadialGradient(64,64,0,64,64,64);
grad.addColorStop(0,'#050f11');grad.addColorStop(.43,'#050f11b0');grad.addColorStop(1,'#050f1100');
ct.fillStyle=grad;ct.fillRect(0,0,128,128);
const shadeMap=new T.CanvasTexture(c);shadeMap.colorSpace=T.SRGBColorSpace;
const shades=Array.from({length:5},()=>{const mesh=new T.Mesh(plane,new T.MeshBasicMaterial({map:shadeMap,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));world.add(mesh);return mesh});
function shade(i,x,z,w,d,angle,alpha){
 const m=shades[i];m.position.set(x,.021,z);m.rotation.y=angle;m.scale.set(w,1,d);m.material.opacity=alpha
}
let fp=true,pressedLow=false,locked=false,freeLook=false,hot=false,active=false,paused=false,acc=0,frameId=0,prev=0;
let pitch=.537,low=0,rate=.5,focusTime=0,sideKey=false,lowLatch=false,dpr=1;
const test=location.hash==='#check';
const spin=new T.Vector3(),loc=new T.Vector3(),axisY=new T.Vector3(0,1,0);
const tip=el('captureTip'),q=el('tlSense').getContext('2d');
const rates=[.5,.75,1],strideNames=['自主带球','手动推进','加速跑','冲刺突破'];
function textSlot(id,v){const t=el(id);if(t.textContent!==v)t.textContent=v}
function arc(x,y,r,col){q.fillStyle=col;q.beginPath();q.arc(x,y,r,0,PI*2);q.fill()}
function livePanel(){
 const isManual=s.manual>=0;
 textSlot('runVal',(s.speed*rate).toFixed(1));textSlot('runMode',s.air>.08?'腾空':s.speed<.035?'站立':strideNames[s.mode]);
 textSlot('goalNum',String(s.goals));textSlot('touchNum',String(s.total));
 textSlot('tlEnergy',s.stamina.toFixed(1)+'/20');
 for(const [name,ratio] of [['tlLong',s.stamina/20],['tlFast',s.burst],['tlL',s.legs[0]],['tlR',s.legs[1]]]){
  const m=el(name);m.style.transform='scaleX('+ratio.toFixed(3)+')';m.style.backgroundColor=ratio<.18?'#ff925d':''
 }
 textSlot('footMode',isManual?(s.manual?'右脚':'左脚')+(s.settle>0?'换重心':s.locked?' · 锁踝':'接管'):s.release>0?'收脚中':'自动带球');
 textSlot('footText',isManual?'脚 '+Math.round(s.feet[s.manual].h*100)+' · 膝 '+Math.round((s.knees[s.manual]?.y??0)*100)+' cm':s.flash>0?(s.lastFoot?'右':'左')+(s.contactPart||'脚')+'触球':s.release>0?'恢复自然步态':'双脚自然交替');
 textSlot('juggleNum',String(s.juggles));textSlot('juggleBest',String(s.best));
 textSlot('manualHint',isManual?'滚轮或 X / Z 升降脚':'左右键分别控脚');
 textSlot('ballVal','画面球速 '+(s.ballSpeed*rate).toFixed(1)+' m/s');
 textSlot('gameVal','原速 '+s.ballSpeed.toFixed(1)+' m/s');
 const msg=el('tlNotify');msg.hidden=!s.info&&!s.preparing;
 if(s.preparing){
   const a=s.shoes[s.serveSide],aligned=hypot(a.x-b.x,a.z-b.z)<.07;
   landing.material.color.set(aligned?0xbaff72:0xffcd5b);
   textSlot('tlNotify',aligned?'松开 J 落球 · 临近脚面时上滚':'按住'+(s.serveSide?'右':'左')+'键，向前移到圈内')
 }else if(s.info)textSlot('tlNotify',s.info);
 tip.hidden=locked||freeLook||s.time>5;el('lowCam').style.color=lowLatch?'#defb75':'';
 // Pitch-relative body sense. Dot is ground projection of the ball, not a target.
 q.clearRect(0,0,210,180);q.lineWidth=1.7;
 q.strokeStyle='#d1ffe640';q.beginPath();q.ellipse(105,102,79,69,0,0,Math.PI*2);q.stroke();
 q.setLineDash([4,6]);q.beginPath();q.moveTo(105,12);q.lineTo(105,167);q.stroke();q.setLineDash([]);
 arc(105+s.lean*29,106-s.drive*13,5,'#e2ff85');
 for(let i=0;i<2;i++){
  const a=s.feet[i];q.save();q.translate(105+a.x*134,108-a.f*127);q.rotate(a.angle);
  q.fillStyle=i===s.manual?'#e4ff83':i===s.lastFoot&&s.flash>0?'#63ebc1':'#d8e7dc';
  q.beginPath();q.ellipse(0,-5,8.6,14,0,0,2*PI);q.ellipse(0,10,6.85,9,0,0,2*PI);q.fill();q.restore()
 }
 const x=b.x-s.x,z=b.z-s.z,dx=x*cos(s.yaw)+z*sin(s.yaw),dz=-x*sin(s.yaw)+z*cos(s.yaw);
 const d=max(1,hypot(dx,dz)/.675);arc(105+dx*128/d,108+dz*125/d,13/d**.25,'#0d221c');arc(105+dx*128/d,108+dz*125/d,10.6/d**.25,'#fff')
}
function paint(){
 if(!active||!actor)return;
 const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
 actor.root.position.set(s.x,s.y,s.z);actor.root.rotation.y=PI-s.yaw;
 s.fp=fp;actor.update(s);soccer.position.set(b.x,b.y,b.z);
 soccer.visible=!s.preparing;landing.visible=s.preparing;
 if(s.preparing)landing.position.set(b.x,.037,b.z);
 const sx=sin(s.look),fz=-cos(s.look),moving=min(1,s.speed/3),fov=w/h<.87?96:91;
 eye.aspect=w/h;
 if(fp){
  const lean=s.lean*.074,advance=.036*s.drive-.038+.408*max(low,clamp((pitch-.58)*1.55,0,1));
  loc.set(s.x+sx*advance+cos(s.look)*lean,actor.eyeHeight+s.y+.016*sin(s.phase*2)*moving-.055*low,s.z+fz*advance+sx*lean);
  eye.fov=fov-29*low;
  eye.rotation.set(-((1-low)*pitch+low*1.408),-s.look+world.rotation.y,-.045*s.lean,'YXZ')
 }else{
  const tilt=clamp(.143+.54*pitch+.44*low,.10,1.15);
  const d=3.8*cos(tilt);
  const side=2.5*(1-.65*low);
  loc.set(s.x-sx*d+side*cos(s.look),1.34+4.35*sin(tilt)+s.y*.58,s.z-fz*d+side*sx);
  eye.fov=61;
  eye.rotation.set(-tilt,-s.look+world.rotation.y+Math.atan2(side,d+2.3),0,'YXZ')
 }
 eye.position.copy(loc).multiplyScalar(1.75).applyAxisAngle(axisY,world.rotation.y).add(world.position);
 eye.updateProjectionMatrix();
 // Local shadows use the current sun direction, leaving the large baked campus shadow map intact.
 const v=sun.target.position.clone().sub(sun.position).applyAxisAngle(axisY,-world.rotation.y);
 v.divideScalar(-v.y);const az=Math.atan2(v.x,v.z),height=b.y-.11;
 shade(0,s.x+.72*v.x,s.z+.72*v.z,.64,2.57*hypot(v.x,v.z),az,.31/(1+s.y*2));
 shade(1,b.x,b.z,.31,.31,0,.66/(1+8*height));
 shade(2,b.x+v.x*b.y,b.z+v.z*b.y,.27,.43,az,.46/(1+height));
 for(let i=0;i<2;i++){const u=s.shoes[i];shade(3+i,u.x,u.z,.255,.42,-s.yaw-s.feet[i].angle,.58/(1+10*(s.feet[i].h+s.y)))}
 scene.background=skymap;scene.fog.density=.0017;campusRender(eye,false,true);livePanel()
}
function update(t){
 g.wall+=t;
 const lowWish=sideKey||pressedLow||lowLatch||g.keys.has('KeyC');
 low+=(+lowWish-low)*(1-Math.exp(-t*15));
 acc+=t*rate;
 while(acc>=g.dt-1e-10){
  g.step();acc-=g.dt;
  const speed=hypot(b.wx,b.wy,b.wz);
  if(speed>.0001&&!s.over)soccer.rotateOnWorldAxis(spin.set(b.wx,b.wy,b.wz).normalize(),speed*g.dt)
 }
}
// Integrate the previous input up to each new mouse sample. A fast gesture
// can start and end entirely between two video frames.
function flush(now=performance.now()){
 if(test||paused||!active||!frameId||document.hidden)return;
 const dt=clamp((now-prev)*.001,0,.21);
 if(dt>0){prev=now;update(dt)}
}
function run(now){
 flush(performance.now());
 frameId=0;if(!active||paused||document.hidden)return;
 paint();
 if(g.keys.size||s.manual>=0||s.speed>.003||s.y>0||b.y>.11001||s.ballSpeed>.013||s.wait>0||s.flash>0||s.info||s.release>0||s.burst<.999||s.stamina<19.9||s.legs.some(x=>x<.998)||now<focusTime)frameId=requestAnimationFrame(run)
}
function wake(){
 if(test||paused||!active)return;
 focusTime=performance.now()+850;
 if(!frameId){prev=performance.now()-8;frameId=requestAnimationFrame(run)}
}
function release(){g.clear();sideKey=pressedLow=false;freeLook=false;hot=false;g.keys.clear();s.stickF=s.stickX=0}
function unlock(){if(document.pointerLockElement===surface)document.exitPointerLock();locked=false}
function pause(value){
 if(!active)return;
 paused=value;el('tlPause').hidden=!value;release();
 if(paused){cancelAnimationFrame(frameId);frameId=0;unlock();el('continuePitch').focus()}
 else{surface.focus({preventScroll:true});wake();paint()}
}
function toggleRate(){flush();rate=rates[(rates.indexOf(rate)+1)%rates.length];textSlot('speedRate',rate+'×');livePanel();wake()}
function toggleCamera(){fp=!fp;textSlot('perspective',fp?'第一人称':'跟随视角');paint();wake()}
function restart(fresh=false){g.restart(el('startAt').value,fresh);pitch=.537;low=0;lowLatch=false;release();acc=0;soccer.quaternion.identity();paint();wake()}
function clickLock(){
 if(!surface.requestPointerLock||document.pointerLockElement||hot)return;
 hot=true;try{surface.requestPointerLock()?.catch(()=>{hot=false;freeLook=true})}catch{hot=false;freeLook=true}
}
document.addEventListener('pointerlockchange',()=>{
 locked=document.pointerLockElement===surface;hot=false;
 if(locked&&(!active||paused)){unlock();return}
 if(!locked&&active){release();wake()}
 if(locked)tip.hidden=true
});
document.addEventListener('pointerlockerror',()=>{hot=false;freeLook=active&&!paused});
function consume(e){if(e.cancelable)e.preventDefault();e.stopImmediatePropagation()}
function down(e){
 if(!active||paused)return;
 flush();
 consume(e);surface.focus({preventScroll:true});
 if(e.button===3||e.button===4||e.button===1)sideKey=true;
 else if(e.button===0||e.button===2){
  if(!locked&&!test){freeLook=true;clickLock()}
  g.press(e.button===0?0:1,true)
 }
 wake()
}
function up(e){
 if(!active||paused)return;
 flush();
 if(e.button>=3||e.button===1)sideKey=false;
 else if((e.button===0&&g.held.includes(0))||(e.button===2&&g.held.includes(1)))g.press(e.button===0?0:1,false);
 wake()
}
function drag(dx,dy,ctrl=false,stamp){
 flush();
 if(g.held.length)g.motion(dx,dy,ctrl,stamp??g.wall);
 else{s.look+=dx*.0033;pitch=clamp(pitch+dy*.0031,-.62,1.39)}
 wake()
}
surface.addEventListener('mousedown',down);
window.addEventListener('mouseup',up,true);
surface.addEventListener('mousemove',e=>{
 if(!active||paused||(!locked&&!freeLook&&!g.held.length))return;
 if(Math.abs(e.movementX)>700||Math.abs(e.movementY)>700)return;
 drag(e.movementX,e.movementY,e.ctrlKey||g.keys.has('ControlLeft')||g.keys.has('ControlRight'),test?g.wall:e.timeStamp*.001)
});
surface.addEventListener('wheel',e=>{
 if(!active||paused)return;consume(e);flush();
 if(g.held.length){
  const pixels=e.deltaY*(e.deltaMode===1?33:e.deltaMode===2?100:1);
  g.lift(-Math.sign(pixels)*clamp(Math.abs(pixels)/100,.025,5));
 }
 else pitch=clamp(pitch+Math.sign(e.deltaY)*.079,-.62,1.39);
 wake()
},{passive:false});
for(const evt of ['auxclick','contextmenu','dragstart'])surface.addEventListener(evt,consume);
const allowed=new Set('KeyW KeyA KeyS KeyD ArrowRight ArrowLeft ArrowDown ArrowUp KeyQ KeyE KeyF KeyC KeyX KeyZ KeyJ ControlLeft ControlRight ShiftLeft ShiftRight Space KeyR KeyT KeyV KeyP KeyH Escape'.split(' '));
window.addEventListener('keydown',e=>{
 if(!active||e.metaKey||e.altKey)return;
 const k=e.code;
 if(paused){if(['Escape','KeyP','KeyH'].includes(k)){consume(e);if(!e.repeat)pause(false)}return}
 if(/^Digit[1-7]$/.test(k)){
  consume(e);if(e.repeat)return;
  flush();kit(21+Number(k.slice(-1)));paint();wake();return
 }
 if(!allowed.has(k))return;
 if(k==='Escape'){release();unlock();wake();return}
 consume(e);if(e.repeat)return;flush();
 switch(k){
 case 'KeyH':case 'KeyP':pause(true);return;
 case 'KeyR':restart();return;
 case 'KeyT':toggleRate();return;
 case 'KeyV':toggleCamera();return;
 case 'Space':g.jump();break;
 case 'KeyJ':g.keys.add(k);g.serveJuggle(true);soccer.quaternion.identity();break;
 default:g.keys.add(k)
 }
 wake()
},true);
window.addEventListener('keyup',e=>{if(!active)return;flush();g.keys.delete(e.code);if(!paused)wake()},true);
window.addEventListener('blur',()=>{if(active){release();unlock();wake()}});
document.addEventListener('visibilitychange',()=>{if(!active)return;release();if(document.hidden){cancelAnimationFrame(frameId);frameId=0}else wake()});
el('lowCam').onclick=()=>{lowLatch=!lowLatch;wake()};
el('dropBall').onclick=()=>{g.serveJuggle();soccer.quaternion.identity();paint();wake()};
el('speedRate').onclick=toggleRate;el('perspective').onclick=toggleCamera;
el('menuKey').onclick=()=>pause(true);el('continuePitch').onclick=()=>pause(false);
el('startAt').onchange=()=>restart();wear.onchange=()=>{kit(+wear.value);paint()};
el('restartBtn').onclick=()=>restart();el('freshStart').onclick=()=>{restart(true);pause(false)};
const oldDraw=draw;
draw=function(){if(active){if(test||paused)paint();else wake();return}return oldDraw()};
function enter(){
 if(active)return;
 let i=s.index;
 if(school.active){
  const st=school.status();
  i=st.squad===0?22+st.selected:(st.squad-1)*11+st.selected
 }
 roster();kit(i);
 if(window.__detail?.active)window.__detail.close(true);
 if(window.__play?.active)window.__play.action('exit');
 if(window.roaming)leaveWalk();
 if(document.body.classList.contains('split'))el('compare').click();
 if(document.body.classList.contains('coActive')||document.body.classList.contains('coPicking'))el('coOpen').click();
 active=true;paused=false;document.body.classList.add('inPractice');lab.hidden=false;world.visible=true;
 dpr=renderer.getPixelRatio();renderer.setPixelRatio(clamp(sqrtRatio(),.62,min(1.3,devicePixelRatio)));
 setLight(0);el('tlPause').hidden=true;surface.focus({preventScroll:true});resize();paint();wake()
}
function sqrtRatio(){return Math.sqrt(1230000/max(innerWidth*innerHeight,1))}
function leave(friends=false){
 if(!active)return;
 active=false;cancelAnimationFrame(frameId);frameId=0;unlock();release();
 world.visible=false;lab.hidden=true;document.body.classList.remove('inPractice');
 renderer.setPixelRatio(dpr);resize();
 if(friends)groupPhoto();else window.__detail.start();
}
function groupPhoto(){
 school.action('enter');school.action('squad',0);school.action('area',0);
 if(s.index>=22&&school.status().selected!==s.index-22){
  school.action('select',s.index-22);school.action('photo')
 }
}
el('toSchool').onclick=el('leavePitch').onclick=()=>leave();
el('classPhoto').onclick=()=>leave(true);
el('pausePhoto').onclick=()=>leave(true);
const trainFromWalk=document.createElement('button');
trainFromWalk.id='practiceHere';trainFromWalk.textContent='半速足球';trainFromWalk.className='paper';
trainFromWalk.onclick=enter;
el('pupilTop').insertBefore(trainFromWalk,el('toPitchExhibit'));
const enterBtn=document.createElement('button');enterBtn.id='openTouch';enterBtn.textContent='球感训练';enterBtn.onclick=enter;
el('dControls').insertBefore(enterBtn,el('dPlay'));
if(test)window.touchCheck={g,enter,leave,paint,move:drag,tick:t=>{update(t);paint()},fp:()=>fp,status:()=>({active,paused,rate,locked,fp})};
if(!school.active&&['#pitch','#friends','#check'].includes(location.hash)){
 if(location.hash==='#friends'||(!location.hash&&OPEN_WITH_FRIENDS))groupPhoto();
 else enter();
}


})();

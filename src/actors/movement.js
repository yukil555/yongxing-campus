function serve(keep){
 const others=groups.flat().filter(q=>q!==current());
 const home=fb.reset(area,keep,(x,z,bx,bz)=>others.every(q=>
  hypot(x-q.x,z-q.z)>1.6&&hypot(bx-q.x,bz-q.z)>1.3));
 if(!home)return;
 const p=current();Object.assign(p,home,{air:0,vy:0,phase:0,y:ground.floor(home.x,home.z),speed:0});pose(p);
 yaw=home.h;tilt=.37;radius=9;nextServe=0;kick=false;
}
function matchUI(){
 routeUI();
 ballUI.hidden=area!==1&&area!==3;
 playBall.textContent=soccer?'退出练习':'单人练习';
 shootBall.hidden=restartBall.hidden=!soccer;
 el('pupilMission').style.visibility=soccer?'hidden':'';
 if(soccer)shootBall.textContent='射门 F · 已进 '+fb.score()+' 球';
}
function stopBall(){soccer=false;fb.group.visible=false;nextServe=0;kick=false;matchUI()}
function action(k,v){
 if(campusMatch.game){
   if(k==='exit')campusMatch.leave();
   else if(k!=='run'&&k!=='stick')return;
 }
 if(k==='enter'){if(window.__detail?.active)window.__detail.close(true);enter();matchUI();return}
 if(!api.active)return;
 if(k==='exit'){stopBall();exitGame();return}
 if(['area','select','soccer','photo','exit'].includes(k)){cancelRoute();standDown()}
 if(k==='squad'){setSquad(v);return}
 if(k==='select'){
  if(!Number.isInteger(v)||v<0||v>=people.length)return;

  choosePerson(squad,v);return
 }
 if(k==='profile'&&!squad){
  names[selected]=v.name;hair[selected]=v.female;actor(current());pose(current());
  try{localStorage.setItem(accountKey,JSON.stringify({names,hair}));hud.toast('已保存到本机')}catch{hud.toast('已在当前页面生效')}
 }
 if(k==='area'||k==='photo'){
  if(k==='area'){area=v;el('pPlace').value=String(v)}
  for(const p of people)p.model.root.visible=true;
  stopBall();positionTeam()
 }
 if(k==='play')follow();
 if(k==='soccer'){
  if(soccer){stopBall();quest.point(goal())}else{
   follow();quest.point(null);soccer=true;serve(false);matchUI();hud.toast('靠近球带球，面向球门按 F 射门');
  }
 }
 if(k==='stick'){stick=v;if(photo&&hypot(...v)>.01)follow()}
 if(k==='run')sprint=v;
 if(k==='jump')setJump();
 if(k==='shoot'&&soccer&&!nextServe)kick=true;
 if(k==='serve'&&soccer)serve(true);
 if(QA||photo)paint();else wake();
}
function moveTeam(dt){
 clock+=dt;
 if(photo)return;
 const p=current(),key=(a,b)=>+(heldKeys.has(a)||heldKeys.has(b));
 const f=key('KeyW','ArrowUp')-key('KeyS','ArrowDown')+stick[1],r=key('KeyD','ArrowRight')-key('KeyA','ArrowLeft')+stick[0];
 if(campusMatch.game){
   campusMatch.step(dt,f,r,sprint||heldKeys.has('ShiftLeft')||heldKeys.has('ShiftRight'));return;
 }
 if(heldKeys.has('KeyQ'))yaw+=dt*1.8;if(heldKeys.has('KeyE'))yaw-=dt*1.8;
 const L=hypot(f,r);
 if(L>.001&&route.length)cancelRoute();
 const run=sprint||heldKeys.has('ShiftLeft')||heldKeys.has('ShiftRight');
 let pace=0;
 if(L>.001){
  const dx=f*sin(yaw)-r*cos(yaw),dz=f*cos(yaw)+r*sin(yaw),d=(window.onSchoolLevel?.(p.x,p.z)?(run?3.24:1.97):run?7.35:2.95)*dt/Math.max(1,L);
  const [x,z]=ground.move(p.x,p.z,d*dx,d*dz);
  const dist=hypot(x-p.x,z-p.z);
  const yawTarget=atan2(dx,dz);
  p.h+=atan2(sin(yawTarget-p.h),cos(yawTarget-p.h))*(1-Math.exp(-18*dt));
  p.x=clamp(x,44,872);p.z=clamp(z,85,865);pace=clamp(dist/dt/7.35,0,1);
  const u=clamp((pace-.32)/.68,0,1);
  p.phase+=dist*2*pi/(2.06+1.32*u*u*(3-2*u));
  p.y=ground.floor(p.x,p.z);
  }else if(route.length){
  const [x,z]=route[0],dx=x-p.x,dz=z-p.z,L=hypot(dx,dz),d=Math.min((window.onSchoolLevel?.(p.x,p.z)?2.8:7.35)*dt,L);
  if(L>.001){
   const [u,v]=ground.move(p.x,p.z,dx*d/L,dz*d/L);
   const moved=hypot(u-p.x,v-p.z);p.x=u;p.z=v;steer(p,dx,dz,dt,moved);pace=p.speed;
   const diff=atan2(dx,dz)-yaw;
   yaw+=atan2(sin(diff),cos(diff))*(1-Math.exp(-dt*5.2));
   stuck=moved<d*.12?stuck+dt:0;
  }
  if(hypot(p.x-x,p.z-z)<.055){
   route.shift();
   if(!route.length){
    if(walkingTo===radioPath.id){faceRadio(p);matchUI()}
    else if(walkingTo>=0){area=[0,1,2,3,1,1,2,0,1,1,1,1,1,2,1][walkingTo];quest.point(goal());if(schoolStop(walkingTo)&&walkingTo!==8){
       p.h=yaw=floorLink.toYaw(walkingTo===9?-2.852:walkingTo===10?-2.88:-pi/2);
       tilt=walkingTo===11?.08:.28;el('pupilToast').hidden=true;
     }else if(walkingTo===8){
       yaw=p.h=pi*167/180;tilt=.182;el('pupilToast').hidden=true;
     }else{
       if(walkingTo===13||walkingTo===14||walkingTo===6){
         // 走完抵达容差内的最后一小步，避免下一段寻路网格随帧率漂移。
         [p.x,p.z]=ground.move(p.x,p.z,x-p.x,z-p.z);
         p.y=ground.floor(p.x,p.z);
         yaw=p.h=(walkingTo===13?-13:walkingTo===14?76:77)*pi/180;
         tilt=.13;
       }
       hud.toast('已到达 · '+places[walkingTo][2]);
     }matchUI()}
    cancelRoute()
   }
  }
  if(stuck>.55){cancelRoute();hud.toast('遇到障碍，可用方向键绕行')}
 }else if(kick)p.h=yaw;
 friends(dt);
 p.speed+=(pace-p.speed)*(1-Math.exp(-16*dt));
 if(p.vy||p.air){
  p.vy-=17.2*dt;p.air=Math.max(0,p.air+p.vy*dt);
  if(!p.air)p.vy=0
 }
 if(soccer){
  const event=fb.step(dt,p,kick);kick=false;
  if(event==='kick')p.kicking=.39;
  if(event==='far')hud.toast('再靠近足球一点');
  if(event==='goal'||event==='out'){
   hud.toast(event==='goal'?'进球！已进 '+fb.score()+' 球':'球出界了，重新开球');
   nextServe=clock+1.45;matchUI()
  }
  if(nextServe&&clock>=nextServe)serve(true);
  p.kicking=Math.max(0,(p.kicking||0)-dt)
 }else{
  const g=goal();quest.update(clock);
  if(g&&hypot(g[0]-p.x,g[1]-p.z)<2.5){
   done[area]++;quest.point(goal());hud.toast(g[2]+' · '+(goal()?'打卡成功':'完成本区三站！'))
  }
 }
}
function advance(dt){
 if(!api.active)return;
 let n=Math.max(1,Math.ceil(dt*60));for(let i=0;i<n;i++)moveTeam(dt/n);
 if(campusMatch.game)campusMatch.sync();else for(const p of people)pose(p);
 paint();
}
function wake(){
 idle=performance.now()+(soccer?5800:1150);
 if(!QA&&!raf&&api.active&&!document.hidden){last=performance.now()-35;raf=requestAnimationFrame(frame)}
}
const unpainted=new Map();
function frame(now){
 raf=0;if(!api.active||document.hidden)return;
 if(now>last){
  unpainted.clear();
  advance(clamp((now-last)/1000,.001,.25));last=now;
 }
 if(campusMatch.running||route.length||heldKeys.size||hypot(...stick)>.01||current().air||nextServe||now<idle)raf=requestAnimationFrame(frame)
}
window.addEventListener('blur',clearInput);
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInput();cancelAnimationFrame(raf);raf=0}else if(api.active){paint();wake()}});
window.addEventListener('keydown',e=>{
 if(!api.active||e.ctrlKey||e.metaKey||e.altKey||!el('pupilEditShade').hidden||e.isComposing||(e.target?.tagName==='INPUT'&&e.target.type!=='range'))return;
 if(campusMatch.key(e))return;
 const c=e.code;
 if(/^Digit[0-9]$/.test(c)||c==='Minus'){
   if(!e.repeat)action('select',c==='Minus'?10:c==='Digit0'?9:+c.slice(-1)-1);return
 }
 if(c==='Escape'){action(photo?'exit':'photo');return}
 if(!['KeyQ','KeyE','KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight','ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Space','KeyF','KeyR'].includes(c))return;
 e.preventDefault();
 if(c==='Space'||c==='KeyF'||c==='KeyR'){if(!e.repeat)action(c==='Space'?'jump':c==='KeyF'?'shoot':'serve');return}
 if(photo&&!c.startsWith('Shift'))follow();
 if(!QA&&!heldKeys.has(c)&&!c.startsWith('Shift'))unpainted.set(c,performance.now());
 heldKeys.add(c);wake()
});
window.addEventListener('keyup',e=>{
 if(!QA&&api.active&&!photo&&heldKeys.has(e.code)&&unpainted.has(e.code)){
   const dt=clamp((performance.now()-unpainted.get(e.code))/1000,.016,.12);
   unpainted.clear();last=performance.now();advance(dt)
 }
 heldKeys.delete(e.code);if(api.active&&!photo)wake()
});
for(const type of ['pointerdown','pointermove','pointerup','pointercancel','wheel']){
 canvas.addEventListener(type,e=>{
  if(!api.active)return;
  e.stopImmediatePropagation();e.preventDefault();
  if(campusMatch.game){if(type==='wheel'){campusMatch.wheel(e.deltaY);wake()}return}
  if(type==='pointerdown'){canvas.setPointerCapture(e.pointerId);pointer=[e.pointerId,e.clientX,e.clientY,e.clientX,e.clientY];return}
  if(type==='wheel')radius=photo?clamp(radius*Math.exp(.0009*e.deltaY),.62,1.75):clamp(radius*Math.exp(.001*e.deltaY),4.2,21);
  else if(pointer?.[0]===e.pointerId&&type==='pointermove'){
   yaw-=(e.clientX-pointer[1])*.005;tilt=clamp(tilt+(e.clientY-pointer[2])*.0027,photo?-.13:-.072,photo?.15:1.05);
   pointer[1]=e.clientX;pointer[2]=e.clientY;
  }else{if(type==='pointerup'&&pointer&&hypot(e.clientX-pointer[3],e.clientY-pointer[4])<6)walkClick(e);if(type!=='pointermove')pointer=null;return}
  if(QA)paint();else wake();
 },{capture:true,passive:false});
}
const api=window.__play={active:false,paint,status,action,walkHere,get walkingScene(){return !!handoff}};api.freeze=()=>{campusMatch.leave();clearInput();unpainted.clear();cancelRoute();standDown();cancelAnimationFrame(raf);raf=0;api.active=false};
api.clearInput=clearInput;
api.visitRadio=(quick=false)=>visit(radioPath.id,quick);
api.radioDesk=radioPath.desk;api.radioPoint=radioPath.point;
api.thaw=()=>{api.active=true;paint();wake()};
if(QA)api.match=campusMatch;
if(QA)api.schoolPath={ground,pathing,plan,places};
api.pupils=()=>names.map((name,i)=>({name,female:hair[i],scale:groups[0][i].model.root.scale.x}));
window.__play.ground=ground;window.__play.team=team;window.__play.groups=groups;
Object.assign(api,{current,standDown,pose,visit,inTransit:()=>!!route.length,busy:()=>!!raf});
team.visible=true;stopBall();placeSquads();positionTeam();
team.updateMatrixWorld(true);
requestAnimationFrame(()=>{if(!api.active&&!window.indoorMode?.active)draw()});
if(QA){api.advance=advance;api.testPaths=()=>places.map(([x,z,n])=>{let t=performance.now(),path=pathing.find(...areas[0].start.slice(0,2),x,z);return [n,path.length,Math.round(performance.now()-t),path.at(-1)]});
 api.testWalk=(i)=>{let [x,z]=places[i];plan(x,z,i);let j=0;while(route.length&&j++<5600)moveTeam(1/40);return [i,j,Number(current().x.toFixed(1)),Number(current().z.toFixed(1)),Math.round(hypot(current().x-x,current().z-z))]};
 api.positions=()=>people.map(p=>[p.x,p.z]);api.scores=()=>fb.score();api.ready=true}
if(location.hash==='#qa'||location.hash==='#play'||location.pathname.includes('Seven'))action('enter');


;

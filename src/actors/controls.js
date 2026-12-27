const areas=gameAreas(), pi=Math.PI, {sin,cos,hypot,atan2}=Math;
areas[1].start=[225.777,359.716,1.854602];
areas[2].start=[367.472,509.445,1.631898];
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const ground=makeGround(scene,radioPath), team=new T.Group(), quest=gameQuest(scene,ground);
const gc=new T.PerspectiveCamera(47,1,.1,2000), QA=location.hash==='#qa';
const accountKey='yx-actors-world-2018-v2',saved=(()=>{try{return JSON.parse(localStorage.getItem(accountKey))||{}}catch{return {}}})();
const names=Array.from({length:7},(_,i)=>typeof saved.names?.[i]==='string'?saved.names[i].trim().slice(0,10):['曹轩','曹航','王伯柱','杨俊杰','李兆亨','史昀斌','黄世康'][i]);
const hair=Array.from({length:7},(_,i)=>typeof saved.hair?.[i]==='boolean'?saved.hair[i]:[1,3,6].includes(i));
const done=[0,0,0,0], heldKeys=new Set(),oldDpr=renderer.getPixelRatio();
let area=1,squad=0,selected=0,photo=true,yaw=0,tilt=0,radius=0,clock=0,last=0,raf=0,idle=0,pointer=null,stick=[0,0],sprint=false;
const hud=gameHud(areas,action);
scene.add(team);
function actor(person){
 if(person.model)team.remove(person.model.root);
 const i=person.i;
 const model=person.model=makePupil(hair[i],i);
 model.root.scale.setScalar([1,.962,1.026,1.006,.987,1.04,.949][i]);
 model.root.traverse(m=>{if(m.isMesh){m.castShadow=false;m.receiveShadow=true}});
 team.add(model.root);
}
// 按照太阳方位在脚底平面绘制低开销动态软影。
const shadeCanvas=document.createElement('canvas');shadeCanvas.width=shadeCanvas.height=128;
const sh=shadeCanvas.getContext('2d');let c=sh.createRadialGradient(64,64,1,64,64,64);
c.addColorStop(0,'#151624');c.addColorStop(.45,'#151624bb');c.addColorStop(.82,'#15162443');c.addColorStop(1,'#15162400');
sh.fillStyle=c;sh.fillRect(0,0,128,128);
const tone=new T.CanvasTexture(shadeCanvas), plane=new T.PlaneGeometry(1,1);plane.rotateX(-pi/2);tone.colorSpace=T.SRGBColorSpace;
function shadow(){
 const m=new T.Mesh(plane,new T.MeshBasicMaterial({map:tone,transparent:true,opacity:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
 team.add(m);return m;
}
function pose(p,matchPlayer=null){
 const root=p.model.root;root.position.set(p.x,p.y+p.air+.012,p.z);root.rotation.y=p.h;
 p.model.pose(clock+p.i*1.17,p.speed,p.phase,p.air>.03,p.kicking||0,matchPlayer);
 if(!p.sport&&p.kicking>0&&soccer){const kickLeg=root.children.filter(m=>m.name.includes('运动裤')).pop();if(kickLeg)kickLeg.rotation.x-=1.13*Math.sin(pi*p.kicking/.39)}
 const v=sun.position,w=sun.target.position,k=1/Math.max(50,v.y-w.y);
 const dx=(w.x-v.x)*k,dz=(w.z-v.z)*k,d=hypot(dx,dz);
 p.contact.scale.set(1.53,.99,1.1);p.contact.position.set(p.x,p.y+.066,p.z);
 p.contact.material.opacity=.47/(1+p.air*2);
 const size=1.33+p.air;
 p.shade.position.set(p.x+size*dx,p.y+.058,p.z+size*dz);
 p.shade.scale.set(1.16,1,Math.max(1.4,d*3.81));p.shade.rotation.y=atan2(dx,dz);
 p.shade.material.opacity=clamp(sun.intensity*.16,.04,.43)/(1+.35*p.air);
}
let people=names.map((_,i)=>{const p={i,shade:shadow(),contact:shadow()};actor(p);return p});
// 同一场景的三组人物。切换只更换操控对象，每人独立记录位置。
const jerseyNos=[[1,22,3,14,18,5,4,8,10,9,11],[1,2,5,4,12,14,19,8,11,9,7]];
const roles=['门将','右后卫','中卫','中卫','左后卫','后腰','中场','中场','右边锋','中锋','左边锋'];
const rosterNames=[names,...jerseyNos.map((nums,side)=>nums.map((n,i)=>roles[i]))];

const groups=[people,makePlayers(1),makePlayers(2)],lastSlot=[0,8,10];
team.name='校园人物 · 同学与两支校队';
const groupShot=[0,0];
function placePerson(p,x,z,h,region){
 Object.assign(p,{x,z,h,look:h,y:ground.floor(x,z),phase:0,speed:0,air:0,vy:0,kicking:0,path:[],wait:0,region});
 p.model.root.visible=true;pose(p)
}
function placeSquads(){
 // 沿一中球场本地长轴排成两组 4-3-3，留出中圈及射门练习通道。
 const a=104*pi/180,c=cos(a),s=sin(a);
 const formation=[[-65,4.2],[-43,33],[-46,12],[-46,-12],[-43,-33],
                  [-28,4.6],[-22,22],[-22,-22],[-8,30],[-6,8],[-8,-30]];
 for(const side of [1,2]){
  const sign=side===1?1:-1;
  for(const p of groups[side]){
   const [u,v]=formation[p.i],x=296+sign*(u*c-v*s),z=336+sign*(u*s+v*c);
   placePerson(p,x,z,atan2(296-x,336-z),1)
  }
 }
}
// 只挪动要求合影的组。优先选用原镜头前的空地，并避开另两组。
function arrangePhoto(x,z,h){
 const bystanders=groups.filter(g=>g!==people).flat();
 let best=null,score=Infinity;
 for(const forward of [0,3.1,6.2,-3.1,9.3,-6.2,12.4]){
  for(const right of [0,2.3,-2.3,5,-5,10,-10,17,-17]){
   const cx=x+sin(h)*forward-cos(h)*right,cz=z+cos(h)*forward+sin(h)*right;
   const slots=people.map(p=>{
    const n=[0,-1,1,-2,2,-3,3,-4,4,-5,5][p.i],side=n*(squad?1.58:1.85),ahead=Math.abs(n)*.38;
    return [cx+sin(h)*ahead-cos(h)*side,cz+cos(h)*ahead+sin(h)*side,h+pi+side*.035]
   });
   let penalty=0;
   for(const [u,v] of slots){
    if(bystanders.some(q=>hypot(q.x-u,q.z-v)<1.53))penalty+=100;
    if(!pathing.clear(u,v,u+.14,v+.14)||!pathing.clear(u,v,u-.14,v-.14))penalty+=5;
    if(Math.abs(ground.floor(u,v)-ground.floor(cx,cz))>.56)penalty+=2
   }
   if(penalty<score){score=penalty;best=[cx,cz,slots]}
   if(!penalty)return best
  }
 }
 return best
}
function makePlayers(n){
 return Array.from({length:11},(_,i)=>{
  const p={i,shade:shadow(),contact:shadow(),sport:n,model:makeSportActor(11*(n-1)+i)};
  p.model.root.traverse(m=>{if(m.isMesh){m.castShadow=false;m.receiveShadow=true}});
  team.add(p.model.root);return p
 });
}

function restPerson(){
 const p=current();
 p.region=area;p.look=yaw;p.speed=p.air=p.vy=p.kicking=0;
 p.model.root.visible=true;pose(p)
}
function choosePerson(to,slot){
 if(photo){for(const q of people)q.look=yaw}
 restPerson();clearInput();unpainted.clear();cancelRoute();standDown();
 lastSlot[squad]=selected;
 squad=to;people=groups[to];selected=slot;lastSlot[to]=slot;
 const p=current();
 if(soccer&&p.region!==area)stopBall();
 area=p.region;el('pPlace').value=String(area);
 photo=false;yaw=p.look??p.h;tilt=soccer?.37:.206;radius=soccer?9:8.55;
 p.h=yaw;p.model.root.visible=true;pose(p);
 quest.point(soccer?null:goal());matchUI();paint();wake()
}
function setSquad(to){
 if(Number.isInteger(to)&&to>=0&&to<=2&&to!==squad)choosePerson(to,lastSlot[to])
}
const current=()=>people[selected], goal=()=>areas[area].goals[done[area]];
function status(){
 const p=current(),g=goal();
 return {active:api.active,area,squad,selected,photo,yaw,names:rosterNames[squad],numbers:jerseyNos[squad-1],female:!squad&&hair[selected],x:p.x,z:p.z,y:p.y,air:p.air,done:done[area],target:g?.[2]||'',distance:g?Math.round(hypot(g[0]-p.x,g[1]-p.z)/1.75):0}
}
function positionTeam(){
 photo=true;clearInput();cancelRoute();standDown();
 const [x,z,h]=areas[area].start;
 yaw=h;radius=1;tilt=0;

 const [cx,cz,slots]=arrangePhoto(x,z,h);groupShot[0]=cx;groupShot[1]=cz;
 for(const p of people){placePerson(p,...slots[p.i],area);p.look=h}
 quest.point(null);hud.set(status());
}
function follow(){
 const p=current();
 if(photo){yaw=areas[area].start[2];tilt=.206;radius=8.55;photo=false}
 p.h=yaw;pose(p);quest.point(goal());routeUI();
}
function clearInput(){heldKeys.clear();stick=[0,0];sprint=false;pointer=null}
function paint(){
 if(!api.active)return;
 const width=canvas.clientWidth,height=canvas.clientHeight;
 if(!width||!height)return;
 const ar=width/height;gc.aspect=ar;
 if(gc.view?.enabled)gc.clearViewOffset();
 campusMatch.proximity();
 if(campusMatch.game)campusMatch.camera(ar);
 else if(photo){
  const [x,z]=groupShot;
  const f=ground.floor(x,z),r=clamp((squad?17.3:10.1)/Math.max(ar,.48),squad?12.1:9.9,squad?37:23)*radius;
  const rise=r*(.19+tilt);
  gc.fov=2*Math.atan(Math.max(.427,(squad?9.1:6.8)/(ar*r)))*180/pi;
  gc.position.set(x-sin(yaw)*r,f+rise,z-cos(yaw)*r);
  gc.lookAt(x,f+rise+.028*r,z);
 }else{
  if(window.onSchoolLevel?.(current().x,current().z)){
   window.floorLink.viewCamera(gc,current(),yaw,tilt,!!route.length)
  }else if(radioPath.inside(current().x,current().z)){
   const p=current();
   if(p.y<5.86){
    // 狭窄的台阶下方有挑檐，改用人眼高度避免镜头穿过混凝土。
    gc.near=.045;gc.fov=71;
    const up=route.length?Math.atan2(ground.floor(...route[0])-p.y,hypot(p.x-route[0][0],p.z-route[0][1]))*.69:.2-tilt;
    gc.position.set(p.x,p.y+2.62+p.air*.36,p.z);
    gc.lookAt(p.x+sin(yaw),gc.position.y+Math.tan(up),p.z+cos(yaw));
    p.model.root.visible=false;
   }else{
    const y=p.y+1.86+p.air*.48,d=Math.min(6.1,radius*.68);
    const dx=-sin(yaw)*d+cos(yaw)*2.44,dz=-cos(yaw)*d-sin(yaw)*2.44;
    const h=y+d*tilt+.7,t=ground.camera(p.x,p.z,dx,dz,y,h);
    // 竖屏多留一些水平视野。打开调音面板时为右侧控件留出空间。
    gc.near=.075;gc.fov=2*atan2(.499*clamp(.89/ar,1,1.95),1)*180/pi;
    if(width>730&&el('radioPanel')?.open){
     gc.setViewOffset(width,height,clamp(321-width*.17,74,184),0,width,height);
    }
    gc.position.set(p.x+t*dx,y+(h-y)*t,p.z+t*dz);
    gc.lookAt(p.x+sin(yaw)*1.62,y+.15,p.z+cos(yaw)*1.62);
    p.model.root.visible=t*d>.92;
   }
  }else{
  gc.near=.1;
  const p=current(), dx=-sin(yaw)*radius-(soccer?2.95:0)*cos(yaw),dz=-cos(yaw)*radius+(soccer?2.95:0)*sin(yaw),origin=p.y+1.93+p.air*.53,end=origin+radius*tilt;
  const t=ground.camera(p.x,p.z,dx,dz,origin,end);
  gc.fov=49;
  const x=p.x+t*dx,z=p.z+t*dz;
  gc.position.set(x,Math.max(ground.floor(x,z)+.35,origin+(end-origin)*t),z);
  gc.lookAt(p.x+.1*sin(yaw)-(soccer?1.57:0)*cos(yaw),origin+.16,p.z+.1*cos(yaw)+(soccer?1.57:0)*sin(yaw));
  p.model.root.visible=t*radius>.87;}
 }
 gc.updateProjectionMatrix();
 if(campusMatch.game)campusMatch.pointTarget();
 scene.background=skymap;scene.fog.density=.00174;
 campusRender(gc,!!walkMix.value,!!campusMatch.game);
 hud.set(status());window.indoorMode?.near(status());
}
// Switch from a guided shot into the same controller used by the full game.
let handoff=null;
function walkHere(x,z,heading,region=1){
 if(api.active)return;
 clearInput();cancelRoute();standDown();
 if(squad)setSquad(0);
 const p=current();
 handoff={p,origin:[p.x,p.z,p.h,p.region]};
 area=region;photo=false;yaw=heading;tilt=.19;radius=8.55;
 placePerson(p,x,z,yaw,area);
 el('pPlace').value=window.onSchoolLevel(x,z)?'8':'9';
 matchUI();enter();wake();
 hud.toast(matchMedia('(pointer:coarse),(max-width:760px)').matches?
   '左侧摇杆移动，拖动画面转向':'WASD 或方向键移动，拖动画面转向，Shift 跑步');
}
function enter(){
 if(window.roaming)leaveWalk();
 if(document.body.classList.contains('split'))el('compare').click();
 if(document.body.classList.contains('coPicking'))el('coOpen').click();
 if(document.body.classList.contains('coActive'))el('coOpen').click();
 document.body.classList.add('playing');
 team.visible=api.active=true;
 for(const p of people)p.model.root.visible=true;
 quest.point(photo?null:goal());resize();
}
function exitGame(){
 clearInput();cancelAnimationFrame(raf);raf=0;
 restPerson();cancelRoute();standDown();
 team.visible=true;api.active=quest.group.visible=false;campusMatch.proximity();
 document.body.classList.remove('playing','inSchool');
 if(!handoff)renderer.setPixelRatio(oldDpr);
 if(handoff){
   placePerson(handoff.p,...handoff.origin);
   if(current()===handoff.p){
     area=current().region;yaw=current().h;
   }
   handoff=null;window.campusEvening.release();
 }
 resize();
}
function setJump(){
 if(photo)follow();
 if(!window.onSchoolLevel?.(current().x,current().z)&&current().air===0&&current().vy===0)current().vy=7.3;
}

const fb=makeFootball(scene,ground);
let soccer=false,nextServe=0,kick=false;
const ballUI=document.createElement('div');el('pupilHud').appendChild(ballUI);
ballUI.style.cssText='position:absolute;right:var(--right);max-width:46vw;display:flex;flex-direction:column;gap:6px;align-items:flex-end';
function ballButton(label,fn){const b=document.createElement('button');b.className='lemon';b.textContent=label;b.onclick=fn;ballUI.appendChild(b);return b}
ballUI.id='ballLaunch';const playBall=ballButton('单人练习',()=>action('soccer')),shootBall=ballButton('射门 · F',()=>action('shoot')),restartBall=ballButton('重新开球 · R',()=>action('serve'));

const pathing=makePaths(ground);
let route=[],trail=[],together=false,walkingTo=-1,stuck=0;
const walkButtons=document.createElement('div');walkButtons.id='walkingBar';el('pupilHud').appendChild(walkButtons);
const st=document.createElement('style');st.textContent=[
'#ballLaunch{top:calc(var(--top) + 101px)}',
'#walkingBar{position:absolute;top:calc(var(--top) + 59px);left:50%;transform:translateX(-50%);display:flex;gap:5px;padding:4px;border-radius:13px;background:#fffcf4f2;box-shadow:0 3px 13px #153b3029}',
'#walkingBar button{font-size:12px;padding:6px 10px;min-height:29px}',
'#walkingBar #pRoute{background:#e6f96b}#walkingBar select{pointer-events:auto;background:transparent;border:none;color:#21493f;font-size:13px;font-weight:600;max-width:104px}',
' @media(max-width:1010px){#pupilMission{top:calc(var(--top) + 105px)}#walkingBar{top:calc(var(--top) + 54px)}}',
' @media(max-width:690px){#ballLaunch{top:calc(var(--top) + 138px)}#walkingBar{top:calc(var(--top) + 89px);width:max-content;max-width:97vw}#pupilMission{top:calc(var(--top) + 134px)}#walkingBar button{font-size:12px;padding:4px 7px}#walkingBar select{max-width:92px}}',
' @media(max-height:510px){#walkingBar{top:calc(var(--top) + 46px)}#pupilMission{display:none}}'
].join('');document.head.appendChild(st);
const places=areas.map((v,i)=>[...v.start.slice(0,2),v.name]);
places.push([296,336,'足球场中场'],[344,235,'校训石壁'],[375,571.86,'藤架花廊'],[322,513,'树池旁'],[424.71,318.53,'教学楼入口'],[424.71,318.53,'二层教室'],[424.71,318.53,'二层外廊'],[424.71,318.53,'留言楼梯']);
places.push([...radioPath.point,'校园广播站']);
// 现有教学楼入口与楼内站点保留 8–11 的编号，新增室外地点不进入楼梯寻路。
const schoolStop=id=>id>=8&&id<=11;
places.push([...move(445,588,39,-8,13),'南园假山'],[...move(296,336,-86.45,26,14),'西看台下']);
walkButtons.innerHTML='<select id="pPlace" aria-label="步行目的地"></select><button id="pRoute">跑过去</button><button id="pFollow">结伴走</button>';
places.forEach(([x,z,n],i)=>el('pPlace').add(new Option(n,String(i))));
el('pPlace').value='9';
function routeUI(){
 walkButtons.hidden=soccer||photo;
 el('pRoute').textContent=route.length?'停下来':'跑过去';
 el('pFollow').textContent=together?'停止跟随':'结伴走';
 el('pFollow').setAttribute('aria-pressed',String(together));
}
function cancelRoute(){route=[];walkingTo=-1;stuck=0;routeUI()}
function standDown(){together=false;trail=[];for(const p of people){p.path=[];p.speed=0;p.wait=0}routeUI()}

// Match presentation shares the two existing squads and the campus walking loop.
const campusMatch=(()=>{
 const pitches=[1,3].map(area=>{
   const big=area===1,a=(big?104:13)*pi/180;
   const f={area,x:big?296:622,z:big?336:630,c:cos(a),s:sin(a),
     length:big?75.5:44,width:big?49.5:22,mouth:big?6.5:4,bar:big?4.35:3.45};
   f.group=fb.group.clone();f.group.name='中圈足球 · '+areas[area].name;
   f.ball=f.group.children[0];f.shadow=f.group.children[1];scene.add(f.group);
   return f;
 });
 const ring=new T.Mesh(new T.RingGeometry(.73,.87,40).rotateX(-pi/2),
   new T.MeshBasicMaterial({color:0xe5ff53,toneMapped:false}));
 const arrow=new T.Mesh(new T.ConeGeometry(.29,.46,4),ring.material);
 arrow.rotation.z=pi;scene.add(ring,arrow);ring.visible=arrow.visible=false;
 // Ground projection tracks the ball vertically, not its predicted landing spot.
 const projection=new T.Group();
 projection.name='空中球 · 垂直投影';projection.renderOrder=30;
 function hoop(inner,outer,color,y){
   const mesh=new T.Mesh(new T.RingGeometry(inner,outer,36).rotateX(-pi/2),
     new T.MeshBasicMaterial({color,toneMapped:false,depthWrite:false,transparent:true}));
   mesh.position.y=y;mesh.renderOrder=30+projection.children.length;projection.add(mesh);
 }
 hoop(.49,.81,0x352611,0);hoop(.55,.75,0xffc53c,.006);hoop(0,.16,0xfff5cf,.01);
 projection.visible=false;scene.add(projection);
 const palmL=new T.Vector3(),palmR=new T.Vector3(),targetPos=new T.Vector3();
 const ui=makeMatchHud(handle);
 const go=ballButton('比赛 · 去开球点',()=>{
   if(photo)follow();
   const f=closest();
   if(dist(f)<=2.16){dismissed=false;proximity();return}
   const p=current(),r=dist(f);
   standDown();plan(f.x+1.75*(p.x-f.x)/r,f.z+1.75*(p.z-f.z)/r);
 });
 let game=null,field=null,saved=null,dismissed=false,queued='',zoom=1;
 const focus=new T.Vector2();
 const peopleOnPitch=groups[1].concat(groups[2]);
 const dist=f=>hypot(current().x-f.x,current().z-f.z);
 const closest=()=>dist(pitches[0])<dist(pitches[1])?pitches[0]:pitches[1];
 function world(f,x,z){return [f.x+x*f.c-z*f.s,f.z+x*f.s+z*f.c]}
 function moveBall(f,x,z,h){
   const [X,Z]=world(f,x,z),b=f.ball,dx=X-b.position.x,dz=Z-b.position.z;
   const r=hypot(dx,dz);
   if(r>.0001&&r<2)b.rotateOnWorldAxis(spinAxis.set(dz/r,0,-dx/r),r/.234);
   b.position.set(X,sportY+.234+h,Z);f.shadow.position.set(X,sportY+.022,Z);
   f.shadow.scale.setScalar(1+.18*h);
 }
 const spinAxis=new T.Vector3();
 for(const f of pitches)moveBall(f,0,0,0);
 function proximity(){
   if(game)return;
   const f=closest(),distance=dist(f);
   if(distance>2.7)dismissed=false;
   const near=api.active&&!soccer&&!photo&&distance<=2.16&&!window.onSchoolLevel?.(current().x,current().z);
   ui.invite.hidden=!near||dismissed;
   go.hidden=soccer||!ui.invite.hidden;
   const title=near?'上场踢球':'比赛 · 去开球点';
   if(go.textContent!==title)go.textContent=title;
   for(const p of pitches)p.group.visible=api.active&&!soccer;
 }
 function begin(){
   if(game||!api.active||ui.invite.hidden||soccer||dist(closest())>2.16)return;
   field=closest();
   saved={area,squad,selected,photo,yaw,tilt,radius,actors:peopleOnPitch.map(p=>({...p})),
     visibility:[...groups[0].flatMap(p=>[p.model.root,p.contact,p.shade]),window.campusNPC?.root,window.campusLife?.root]
       .filter(Boolean).map(o=>[o,o.visible])};
   cancelRoute();standDown();quest.point(null);clearInput();unpainted.clear();
   for(const [o] of saved.visibility)o.visible=false;
   for(const f of pitches)f.group.visible=f===field;
   el('pupilToast').hidden=true;area=field.area;photo=false;ui.show(true);start();
 }
 function start(){
   queued='';zoom=1;game=createCampusMatch(field);squad=game.user;people=groups[squad];
   ring.visible=arrow.visible=true;clearInput();sync();focus.set(current().x,current().z);paint();wake();
 }
 function leave(){
   if(!game)return;
   game=null;queued='';ui.show(false);ring.visible=arrow.visible=projection.visible=false;
   clearInput();unpainted.clear();
   ({area,squad,selected,photo,yaw,tilt,radius}=saved);people=groups[squad];
   saved.actors.forEach((state,i)=>{const p=peopleOnPitch[i];Object.assign(p,state);pose(p)});
   for(const [o,visible] of saved.visibility)o.visible=visible;
   moveBall(field,0,0,0);field=saved=null;dismissed=true;
   quest.point(goal());matchUI();proximity();paint();wake();
 }
 function sync(){
   selected=game.control.i;
   const d=game.direction(game.user);
   yaw=atan2(d*field.c,d*field.s);
   for(const [i,p] of peopleOnPitch.entries()){
     const q=game.players[i],[x,z]=world(field,q.x,q.z);
     Object.assign(p,{x,z,y:sportY,h:atan2(q.fx*field.c-q.fz*field.s,q.fx*field.s+q.fz*field.c),
       air:0,vy:0,speed:q.speed,phase:q.phase,kicking:q.kick,region:area});
     p.model.root.visible=true;pose(p,q);
   }
   const p=current();ring.position.set(p.x,sportY+.038,p.z);arrow.position.set(p.x,sportY+3.75,p.z);
   const b=game.ball;
   moveBall(field,b.x,b.z,b.h);
   if(game.throwIn){
     const q=game.throwIn.p,j=groups[q.team][q.i].model.root.userData.joints;
     j.foreL.localToWorld(palmL.set(0,-.32,0));
     j.foreR.localToWorld(palmR.set(0,-.32,0));
     field.ball.position.lerpVectors(palmL,palmR,.5);
   }
   projection.visible=b.h>.12&&!game.throwIn&&!game.breakTime&&!game.over;
   if(projection.visible){
     projection.position.set(field.ball.position.x,sportY+.052,field.ball.position.z);
     projection.scale.setScalar(1+Math.min(.35,b.h*.075));
   }
   ui.render(game,field);
 }
 function step(dt,f,r,run){
   const half=game.half;
   game.tick(dt,{forward:f,right:r,run,key:queued});queued='';
   const p=game.control,b=game.ball;
   // Keep the ball in the narrow portrait viewport during a long switch.
   const gap=hypot(b.x-p.x,b.z-p.z);
   const flight=!game.owner&&!game.breakTime&&(game.target||b.h>.12);
   const follow=game.throwIn?1:flight?1-Math.min(.38,5/Math.max(1,gap)):0;
   const [x,z]=world(field,p.x+(b.x-p.x)*follow,p.z+(b.z-p.z)*follow);
   const gain=half!==game.half?1:1-Math.exp(-dt*(follow?14:10));
   focus.x+=(x-focus.x)*gain;focus.y+=(z-focus.y)*gain;
 }
 function pointTarget(){
   const q=game.target;
   if(!q||game.paused||game.over||game.breakTime){ui.point(null);return}
   gc.updateMatrixWorld();
   const p=groups[q.team][q.i];
   targetPos.set(p.x,sportY+(q===game.control?4.15:3.45),p.z).project(gc);
   ui.point(targetPos,jerseyNos[q.team-1][q.i],!game.owner);
 }
 function camera(ar){
   const p=current(),b=field.ball.position,d=hypot(b.x-p.x,b.z-p.z);
   const k=Math.min(.36,8/Math.max(d,1)),x=focus.x+(b.x-focus.x)*k,z=focus.y+(b.z-focus.y)*k;
   const depth=zoom*clamp(17+d*.36,17,30)*clamp(1.05/ar,1,1.45);
   gc.near=.15;gc.fov=53;
   gc.position.set(x-depth*sin(yaw),sportY+depth*.94,z-depth*cos(yaw));
   gc.lookAt(x+4*sin(yaw),sportY+1,z+4*cos(yaw));
 }
 function handle(k){
   if(k==='join'){begin();return}
   if(k==='decline'){dismissed=true;proximity();return}
   if(!game)return;
   if(k==='leave'){leave();return}
   if(k==='resume'&&game.over){start();return}
   if(k==='pause'||k==='resume'){
     if(game.over)return;
     game.paused=!game.paused;clearInput();queued='';ui.render(game,field);wake();return;
   }
   if(!game.paused&&!game.over&&!game.breakTime)queued=k;
   wake();
 }
 function key(e){
   const c=e.code;
   if(!game){
     if(ui.invite.hidden||!['Enter','Escape'].includes(c))return false;
     if(!e.repeat)handle(c==='Enter'?'join':'decline');
   }else{
     const k={KeyQ:'bike',KeyE:'croqueta',KeyX:'pass',KeyF:'shoot',KeyC:'through',Tab:'switch',Space:'switch',KeyP:'pause',Escape:'leave',Enter:'resume'}[c];
     if(!k)return false;
     if(!e.repeat&&(c!=='Enter'||game.over||game.paused))handle(k);
   }
   e.preventDefault();return true;
 }
 return {proximity,step,sync,camera,pointTarget,handle,key,leave,
   wheel:dy=>{zoom=clamp(zoom*Math.exp(.001*dy),.72,1.6)},
   get game(){return game},get running(){return game&&!game.paused&&!game.over&&!game.waiting}};
})();

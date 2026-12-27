// A compressed, illustrative school evening. Times are minutes after 17:00.
// Accelerate the timetable, never the speed of walking, dribbling or writing.
window.campusEvening=(()=>{
 const guide=el('campusGuide'),run=el('clockPlay'),slider=el('clockSeek'),lens=el('clockLens');
 const title=guide.querySelector('.brand b'),originalTitle=title.textContent;
 const rate=el('clockRate'),clock=el('clockNow'),chapters=[...guide.querySelectorAll('[data-minute]')];
 const smooth=T.MathUtils.smoothstep,mix=T.MathUtils.lerp;
 const npc=window.campusNPC,audio=window.tripFoley,player=window.__play;
 const dials=['后墙挂钟','黑板挂钟'].map(name=>floorLink.group.getObjectByName(name));
 function setDials(minute){
   for(const {children:[hour,hand]} of dials){
     hour.rotation.z=minute==null?-1.02:-(5+minute/60)*Math.PI/6;
     hand.rotation.z=minute==null ? .59 : -minute*Math.PI/30;
   }
 }
 const shots=[[0,'books','下课铃响'],[6,'wait','在楼下等同学'],[18,'game','放学后的球场'],[37,'friends','结伴回家'],
    [53,'west','夕阳落在操场边'],[71,'lane','校道上的第一盏灯'],[81,'quad','教学楼陆续亮灯'],
    [96,'books','回教室准备晚自习'],[104,'room','教室里的灯亮了'],[115,'room','预备铃'],[120,'room','晚自习']];
 // Direction, direct colour and power, sky fill, ground bounce and atmospheric scattering.
 const keys=[
   [0,[-815,555,227],0xffe8c4,3.46,1.5,.43,0xdceeff,0xcbb9a0,0xd9e6ea],
   [38,[-840,274,374],0xffcb8d,3.9,1.38,.36,0xc8e0ff,0xdfbaa5,0xf4d6be],
   [55,[-835,165,419],0xffa164,3.85,1.27,.31,0xb8d1ff,0xe1baa4,0xf3b79b],
   [67,[-856,58,431],0xff824a,1.23,1.05,.22,0xa6bcef,0xc3999e,0xc28f87],
   [75,[-834,40,441],0xfe945a,.06,.9,.13,0x96b3eb,0x927d94,0x756982],
   [85,[-572,403,598],0xadc1ef,.16,.67,.093,0x90aae3,0x756e87,0x414f72],
   [108,[121,548,720],0xaec4f4,.31,.44,.055,0x86a7db,0x676682,0x203552],
   [150,[121,548,720],0xaec4f4,.28,.4,.052,0x86a7db,0x676682,0x1d304e]
 ].map(k=>k.map((v,i)=>[2,6,7,8].includes(i)?new T.Color(v):v));
 const state={minute:0,playing:false,haze:new T.Color(),caption:'',shot:'',seats:0};
 let active=false,last=0,oldLight=0,shadeIndex=-1,shadowIndex=-1,previous='',manual=false;
 function daylightAt(m){
   let i=1;while(i<keys.length-1&&m>keys[i][0])i++;
   const a=keys[i-1],b=keys[i],k=(m-a[0])/(b[0]-a[0]);
   const dir=a[1].map((v,j)=>mix(v,b[1][j],k));
   return {a,b,k,dir};
 }
 function lights(m,forced){
   const {a,b,k,dir:[x,y,z]}=daylightAt(m);
   state.sun=1-.982*smooth(m,60,79);
   state.dusk=smooth(m,3,52)*(1-smooth(m,67,89));
   state.night=smooth(m,61,90);
   state.lamps=smooth(m,71,79);
   state.windows=smooth(m,76,114);
   state.rows=[smooth(m,104,107),smooth(m,108,111),smooth(m,112,115),smooth(m,82,90)];
   state.haze.copy(a[8]).lerp(b[8],k);
   sun.position.copy(sun.target.position).add(new T.Vector3(x,y,z));
   sun.color.copy(a[2]).lerp(b[2],k);sun.intensity=mix(a[3],b[3],k);
   hemi.intensity=mix(a[4],b[4],k);bounce.intensity=mix(a[5],b[5],k);
   hemi.color.copy(a[6]).lerp(b[6],k);hemi.groundColor.copy(a[7]).lerp(b[7],k);
   const into=Math.max(1,-.225*x+.974*z);
   corridorLight.set((-.974*x-.225*z)/into,y/into,into/1000*sun.intensity*.37*state.sun);
   routeDetails.fade(state.night,state.lamps,state.windows,state.rows);
   // Keep the expensive leaf atlas off the per-frame path, particularly during a seek.
   const bucket=Math.floor(Math.min(m,109)/12);
   if(bucket!==shadeIndex){
     shadeIndex=bucket;
     const at=bucket*12;
     const {dir:direction}=daylightAt(at);
     direction[1]=Math.max(155,direction[1]);
     refreshShade(direction,mix(.26,.027,smooth(at,12,80)));
   }
   const shadow=Math.floor(Math.min(m,108)*1.5);
   if(forced||shadowIndex!==shadow){renderer.shadowMap.needsUpdate=true;shadowIndex=shadow}
 }
 function changeShot(name){
   manual=false;
   clockWalk.region(['books','room'].includes(name)?2:name==='quad'?1:0);
   if(['wait','game','books'].includes(name)){
     campusLife.focus(name);
     if(lens.value!=='auto')view.tracking=false;
   }else if(name==='friends'){
     npc.restart();
     view={id:'homeward',lens:8};
     if(!npc.follow(true))campusTrip.seek(.442,false);
   }else if(name==='room'||name==='lane'){
     campusTrip.seek(name==='room'?1:.442,false);
   }else{
     const west=name==='west';
     // Look west over the track, or up at the windows from the inner courtyard.
     const [x,z,y,a,t,d,fov]=west?[366,411,3.75,2.058,-.099,8,54]:[410,330,4.08,-1.42,-.193,12,58];
     closeViews.evening=[y-d*Math.tan(t),fov,1.26];
     view={id:'evening',lens:8,x:x-d*Math.sin(a),z:z-d*Math.cos(a),a,t,d:d/(.54*Math.cos(t))};
   }
 }
 function display(){
   const m=Math.floor(state.minute);
   const stamp=(17+Math.floor(m/60))+':'+String(m%60).padStart(2,'0');
   clock.value=stamp;slider.value=state.minute;
   slider.setAttribute('aria-valuetext',stamp+' '+state.caption);
   for(let j=0;j<chapters.length;j++){
     const on=m>=+chapters[j].dataset.minute&&(j===chapters.length-1||m<+chapters[j+1].dataset.minute);
     chapters[j].setAttribute('aria-pressed',String(on));
   }
   run.textContent=state.playing?'暂停':state.minute>=150?'再看一遍':state.minute?'继续':'开始播放';
   run.setAttribute('aria-pressed',String(state.playing));
 }
 function sample(m,seek=false,dt=0){
   const prev=state.minute;state.minute=m;
   let index=shots.length-1;
   while(index>0&&shots[index][0]>m)index--;
   const [,sceneId,caption]=shots[index];
   const name=lens.value==='auto'?sceneId:lens.value;
   const cut=state.shot!==name;
   state.shot=name;
   if(!player.walkingScene){
     state.inside=name==='books'||name==='room';
     if(cut||seek&&!manual)changeShot(name);
   }
   setDials(m);lights(m,cut||seek);
   state.seats=npc.schedule(m,seek);
   if(dt>0)npc.update(dt);
   if(!player.walkingScene&&name==='friends'&&!manual&&!cut&&dt&&!npc.follow(true))manual=true;
   if(!seek&&state.playing){
     for(const beat of [115,120])if(prev<beat&&m>=beat)audio.bell(beat);
   }
   const next=caption+(name==='room'&&npc.root.visible?' · '+state.seats+' 人在座':'');
   if(next!==previous||seek||cut){
     state.caption=previous=next;audio.mix();
   }
   if(seek||cut||Math.floor(m)!==Math.floor(prev)||m===150)display();
 }
 function pause(){
   state.playing=false;last=0;display();audio.mix();
 }
 function move(m){
   pause();sample(m,true);display();draw();
 }
 function start(walk=false){
   if(active)return;
   clockWalk.prepare();oldLight=sunIndex;
   guide.classList.add('clockMode');title.textContent='永兴一中老校区 · 2018';
   for(const id in presets)el(id).classList.toggle('on',id==='journey');
   setLight(4);
   active=true;
   state.playing=false;state.shot='';manual=false;last=0;shadeIndex=-1;
   lens.value='auto';
   if(walk){
     sample(43,true);display();control.click();
   }else move(0);
 }
 function leave(){
   if(!active)return;
   pause();active=false;setDials(null);guide.classList.remove('clockMode');title.textContent=originalTitle;
   setLight(oldLight);clockWalk.back();audio.mix();
 }
 // Start on a clear path beside the action. Indoor scenes use the first-person
 // camera and the same walkable floor as automatic navigation.
 function spawn(){
   const key=active?state.shot:view.story||view.id;
   switch(key){
     case 'books':return [...floorLink.dest(10),floorLink.toYaw(Math.PI)];
     case 'room':return [...floorLink.dest(9),floorLink.toYaw(-2.852)];
     case 'game':return [380,494,1.78,2];
     case 'wait':case 'quad':return [410,330,1.87];
     case 'west':return [367,413,-1.08];
     case 'journey':return campusTrip.anchor;
     case 'gate1':return [237.6,614.33,2.22,0];
     case 'stone':return [283,561,2.84,0];
     case 'boards':return [292,535,Math.PI,0];
     default:return [348,448,2.58];
   }
 }
 const control=el('takeControl');
 let tracking=false;
 control.onclick=()=>{
   if(player.active||!guide.offsetWidth)return;
   document.activeElement?.blur();
   guide.classList.remove('laneClean');
   clockWalk.prepare();
   const pos=spawn();
   tracking=view.tracking;view.tracking=false;
   if(active)state.inside=floorLink.inside(pos[0],pos[1]);
   last=0;player.walkHere(...pos);
   if(active)el('pupilExit').lastChild.textContent='回到作息';
   audio.mix();
 };
 // Capture before the game's keydown listener so that the first key moves too.
 window.addEventListener('keydown',e=>{
   if(player.active||!guide.classList.contains('routeMode')||!guide.offsetWidth||
      e.ctrlKey||e.metaKey||e.altKey||e.isComposing||e.repeat)return;
   const arrow=e.code.startsWith('Arrow');
   if(!arrow&&!['KeyW','KeyA','KeyS','KeyD'].includes(e.code))return;
   if(e.target.isContentEditable||e.target.matches?.('textarea,input:not([type=range])')||
      (arrow&&e.target.matches?.('select,input')))return;
   control.click();
 },true);
 function release(){
   el('pupilExit').lastChild.textContent='回到模型';
   view.tracking=tracking;
   if(active){
     pause();manual=false;sample(state.minute,true);
   }
   audio.mix();
 }
 function tick(now){
   const walking=player.walkingScene;
   if(!active||(!state.playing&&!walking))return;
   if(document.hidden||(!walking&&!guide.offsetWidth)){pause();return}
   if(walking&&!player.active){last=0;return}
   if(!last){last=now;return}
   if(!walking&&now-last<15)return;
   if(walking&&now-last<32)return; // NPC animation only. The player runs on its own animation frame.
   const seconds=Math.min(1,(now-last)*.001);
   last=now;
   if(walking){
     const p=player.current(),inside=floorLink.inside(p.x,p.z);
     if(inside!==state.inside){state.inside=inside;audio.mix()}
   }
   if(state.playing){
     sample(Math.min(150,state.minute+seconds*Number(rate.value)),false,Math.min(.18,seconds));
     if(state.minute>=150)pause();
   }else npc.update(Math.min(.18,seconds));
   if(!walking||!player.busy())draw();
 }
 run.onclick=()=>{
   if(state.playing)return pause();
   if(state.minute>=150){manual=false;sample(0,true)}
   last=0;state.playing=true;audio.mix();
   if(!state.minute)audio.bell(0);
   display();draw();
 };
 slider.oninput=()=>move(+slider.value);
 for(const b of chapters)b.onclick=()=>{manual=false;move(+b.dataset.minute)};
 lens.onchange=()=>{manual=false;sample(state.minute,true);draw()};
 function crowdChanged(){
   if(!active)return;
   if(state.shot==='friends'&&!manual)changeShot('friends');
   sample(state.minute);
 }
 function open(walk=false){clockWalk.open();start(walk)}
 el('clockLaunch').onclick=()=>start();
 el('timeLaunch').onclick=()=>open();
 el('clockClean').onclick=()=>el('laneClean').click();
 el('clockExit').onclick=leave;
 el('laneExit').addEventListener('click',leave,true);
 for(const evt of ['pointerdown','wheel'])canvas.addEventListener(evt,()=>{if(active)manual=true},{passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)pause()});
 return {get current(){return active?state:null},tick,crowdChanged,release,open};
})();

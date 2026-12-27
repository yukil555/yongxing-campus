;(()=>{
const body=document.body,guide=el('campusGuide'),ind=el('indoors'),school=window.__play;
const inn=window.schoolInterior, eye=new THREE.PerspectiveCamera(69,1,.027,125);
const {sin,cos,hypot,atan2}=Math,limit=(x,a,b)=>Math.max(a,Math.min(b,x));
const active=(b,v)=>b.setAttribute('aria-pressed',String(!!v));
const menu=[...guide.querySelectorAll('[data-map]')];
const tourPins=[['archway','教学楼',398,18,330],['southwing','树德教学楼',620,42,699],['west','体艺馆',174,24,306],['garden','南园',483,6,596.77],['gate1','老校门',271,13,589]];
const pins=tourPins.map(([id,title,x,y,z])=>{
 const node=document.createElement('div');node.className='pin';node.innerHTML='<button>'+title+'</button><i></i>';
 node.firstChild.onclick=()=>el(id).click();el('pinLayer').append(node);return {node,point:new THREE.Vector3(x,y,z)};
});
const stops={archway:10,quad:10,courtWalk:10,garden:13,arbor:6,underWest:14};
const subtitle=guide.querySelector('.brand span'),originalText=subtitle.textContent;
const scenicText={
 journey:'从老校门到二楼教室 · 路线推估',
 homeward:'操场弯道 · 放学人流与光影为情景复原',
 classFront:'教室 · 陈设参考校内照片，板书为示意',
 dorm:'南侧宿舍楼 · 楼栋用途与开间依影像推估',
 dormRear:'宿舍背廊 · 晾晒位置与物品为推估',
 trackDay:'田径场 · 课间跑操示意',
 basketDay:'篮球场 · 课间运球练习',
 archway:'勤学楼 · 勤思楼　/　山墙细节参照近年照片',
 quad:'教学内院 · 俯瞰',
 courtWalk:'教学内院 · 依影像估算位置与尺寸',
 stone:'老校门内 · 校训石与花台',boards:'校道宣传栏 · 版面示意',
 laneway:'操场校道 · 2018 年照片参考',
 garden:'南园假山 · 2018 年照片定位，近年照片补细节',arbor:'南园藤廊 · 依近年照片推估',west:'体艺馆 · 按早期照片保留浅色看台',underWest:'西看台下 · 结构依近年照片推估',gate1:'老校门 · 2018 年外观，近年照片补细节'};
for(const [key,v] of Object.entries(gardenViews))scenicText[key]=v[8]+' · 位置推估';
el('walkScenic').onclick=()=>school.visit(stops[view.id],false);
el('rearScenic').onclick=()=>el(view.id==='dorm'?'dormRear':'dorm').click();
let following=false;
const together=el('walkWith'),meet=el('meetPair');
function stopFollowing(){
 following=false;together.textContent='一起走';meet.textContent='同学近景';
 active(together,false);active(meet,false);
}
function startFollowing(close){
 if(following&&!!view.mates===close){stopFollowing();return}
 if(!nowVisible)el('crowdSwitch').click();
 if(!following)window.campusNPC.restart();
 stopFollowing();following=true;
 const key=close?meet:together;key.textContent='停下看';active(key,true);
 window.campusNPC.follow(close);draw();
}
meet.onclick=()=>startFollowing(true);
together.onclick=()=>startFollowing(false);
canvas.addEventListener('pointerdown',stopFollowing);
canvas.addEventListener('wheel',stopFollowing,{passive:true});
for(const id of ['homeward','photos','laneSwap','laneExit','skyToggle','crowdSwitch','clockLaunch','takeControl'])
 el(id).addEventListener('click',stopFollowing,true);
const sync=()=>{
 let key=Object.keys(presets).find(k=>el(k).classList.contains('on'));
 guide.classList.toggle('inTrip',key==='journey'||key==='life');
 guide.classList.toggle('lifeMode',key==='life');
 for(const n of el('lifeShots').querySelectorAll('[data-life]'))active(n,n.dataset.life===view.story);
 scenicText.life=view.story==='game'?(sunIndex===5||sunIndex===6?'球场休息中 · 切换晴天或重选放学打球':'放学打球 · 传球、投篮与接应'):
   view.story==='books'?'二楼外廊 · 送作业本':sunIndex===5?'雨后 · 点楼下等你重看放学':'楼下等你 · 从教学楼出发';
 guide.classList.toggle('withFriends',key==='homeward'&&sunIndex===4&&!!walkMix.value);
 const dusk=key==='homeward'&&sunIndex===4&&walkMix.value>0;
 if(!dusk&&following)stopFollowing();
 meet.hidden=together.hidden=!dusk;el('lanePlay').hidden=dusk;el('laneTime').hidden=dusk;
 menu.forEach(n=>active(n,n.dataset.map===key));
 el('walkScenic').hidden=!(key in stops);
 el('rearScenic').hidden=key!=='dorm'&&key!=='dormRear';
 const backText=key==='dorm'?'看晾晒廊':'回宿舍楼前';
 if(el('rearScenic').textContent!==backText)el('rearScenic').textContent=backText;
 const caption=stops[key]===10?'走去二楼外廊':'走到这里';
 if(el('walkScenic').textContent!==caption)el('walkScenic').textContent=caption;
 const text=window.campusEvening?.current?.caption||(key==='journey'?'校门到教室 · '+campusTrip.label+' · 路线推估':guide.classList.contains('routeMode')&&key==='laneway'?'操场校道 · 2018 年照片参考，标牌文字示意':scenicText[key]||originalText);
 if(subtitle.textContent!==text)subtitle.textContent=text;
 const large=key==='all'||key==='topv';
 guide.classList.toggle('nearview',!!view.lens);
 el('pinLayer').hidden=!large||view.d<390;
 el('skyToggle').textContent=el('daylight').textContent;
 if(!large||!guide.offsetWidth)return;
 const taken=[];
 for(const {node,point} of pins){
  const w=guide.clientWidth,h=guide.clientHeight;
  let q=point.clone().project(cam),x=w*(q.x+1)/2,y=h*(1-q.y)/2;
  node.style.left=x+'px';node.style.top=y+'px';
  node.hidden=x<51||x>w-53||y<(w<580?172:122)||y>h-(w<731?134:92)||taken.some(([a,b])=>Math.abs(a-x)<105&&Math.abs(b-y)<54);
  if(!node.hidden)taken.push([x,y]);
 }
};
const onDraw0=window.onDraw;
window.onDraw=()=>{onDraw0?.();sync()};
menu.forEach(n=>n.onclick=()=>el(n.dataset.map).click());
el('skyToggle').onclick=()=>el('daylight').click();
el('tools').onclick=()=>{if(guide.classList.contains('routeMode'))el('laneExit').click();body.classList.add('legacy')};
el('miniHome').onclick=()=>{body.classList.remove('legacy');el('all').click()};
el('photos').onclick=()=>{if(view.id in scenicText && (window.hasCampusRefs||!['classFront','dormRear'].includes(view.id)))return el('compare').click();window.__detail.start();window.__detail.show(0)};
const door=document.createElement('button');door.id='entryDoor';door.hidden=true;
el('pupilHud').appendChild(door);
const sign=document.createElement('div');sign.id='whereInSchool';sign.hidden=true;el('pupilHud').appendChild(sign);
const routeTo=id=>school.visit(id);
door.onclick=()=>routeTo(window.onSchoolLevel(school.status().x,school.status().z)?8:9);
const mode=window.indoorMode={active:false,near(t){
 const inside=window.onSchoolLevel(t.x,t.z),walk=t.active&&!t.photo&&!el('walkingBar').hidden;
 const [a,b]=floorLink.local(t.x,t.z);
 const atDoor=Math.hypot(t.x-floorLink.exit[0],t.z-floorLink.exit[1])<4.8;
 const passing=school.inTransit();
 door.hidden=!walk||passing||(!inside&&!atDoor);
 sign.hidden=!inside||!walk;
 if(!sign.hidden){
   const label=(b>5.55?'留言楼梯':a<4.02?'二层教室':'二层外廊')+' · 位置估测';
   if(label!==sign.textContent)sign.textContent=label
 }
 if(!door.hidden)door.textContent=inside?'走回楼下 ↵':'上楼进教室 ↵';
 body.classList.toggle('inSchool',walk&&inside)
}};
el('walkInside').onclick=()=>school.visit(9,false);
el('walkPeople').onclick=()=>school.action('enter');
addEventListener('keydown',e=>{
 if(school.active&&!door.hidden&&e.code==='Enter'&&!e.repeat&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)&&el('pupilEditShade').hidden){
  e.preventDefault();e.stopImmediatePropagation();door.click()
 }
},true);
const pedestrians=window.campusNPC;
const np=el('crowdSwitch');
let nowVisible=true,frame=0,prev=performance.now(),countdown=0;
np.hidden=!pedestrians;
const updateCrowd=now=>{
 if(document.hidden||!nowVisible||el('radioPanel')?.open||body.classList.contains('inPractice')||body.classList.contains('gallery')||body.classList.contains('inSchool')){
    prev=now;return
 }
 pedestrians?.update(Math.min(.18,(now-prev)/1000));prev=now;
 if(following&&!pedestrians.follow(!!view.mates))stopFollowing();
 if(!school.active){if((view.lens||window.roaming)&&!guide.classList.contains('lanePlaying'))draw()}
 else if(!school.busy()&&!school.status().photo)school.paint();
};
if(pedestrians){
 np.onclick=()=>{nowVisible=!nowVisible;np.textContent=nowVisible?'路人 · 开':'路人 · 关';pedestrians.toggle(nowVisible);window.campusEvening.crowdChanged();draw()};
 // Keep close-up gestures smooth. Idle overview and distant groups need fewer samples.
 const tick=now=>{
   if(window.campusEvening.current){window.campusEvening.tick(now);prev=now;requestAnimationFrame(tick);return}
   const near=following||view.id==='life'||guide.classList.contains('lanePlaying')||(sunIndex===6&&view.lens);
   const interval=near?(el('tripQuality').value==='0'?48:31):82;
   if(now-prev>=interval)updateCrowd(now);
   requestAnimationFrame(tick);
 };
 requestAnimationFrame(tick);
}
if(!school.active&&!window.__detail?.active&&!body.classList.contains('inPractice')){
 if(location.hash==='#freewalk')window.campusEvening.open(true);
 else if(location.hash==='#evening')el('timeLaunch').click();
 else if(location.hash==='#life'){el('tripLaunch').click();el('lifeLaunch').click()}
 else if(location.hash==='#schoolmates'){el('laneLaunch').click();meet.click()}
 else if(location.hash==='#journey')el('tripLaunch').click();
 else if(location.hash==='#landscapes')el('gardenLaunch').click();
 else if(location.hash==='#afterSchool'||location.hash==='#walk2018')el('laneLaunch').click();
 else el('all').click();
 if(['#room','#hall','#stairs'].includes(location.hash))school.visit(location.hash==='#room'?9:location.hash==='#hall'?10:11,true)
}else if(school.active)mode.near(school.status());
if(startingWalk){
 startingWalk=false;
 if(!window.__play?.active)draw();
}

})();

"""Run with the project's Python/Playwright environment, without WebGL rasterization."""
from pathlib import Path
import json
import struct
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
model = (root / 'assets/gate-walk.glb').read_bytes()
assert model[:4] == b'glTF' and len(model) == struct.unpack_from('<I', model, 8)[0]
glb = json.loads(model[20:20+struct.unpack_from('<I', model, 12)[0]])
assert not glb.get('images') and not glb.get('textures')
assert not any('uri' in b for b in glb['buffers'])
assert not any('byteStride' in b for b in glb['bufferViews'])
assert all(set(n) <= {'mesh', 'name', 'extras'} for n in glb['nodes'])
assert all(len(m['primitives']) == 1 for m in glb['meshes'])
extras = next(n['extras'] for n in glb['nodes'] if n['name'] == 'Bark')
assert json.loads(extras['treeOrigins']) == json.loads((root / 'assets/gate-trees.json').read_text())
print('No images in GLB, leaf anchors', len(json.loads(extras['leafTips'])), flush=True)

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='msedge', headless=True,
        args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-background-networking'])
    page = browser.new_page(offline=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_content((root/'dist/index.html').read_text('utf8').replace('renderer.render(', 'void ('))
    report = page.evaluate("""async ()=>{
       el('crowdSwitch').click();
       const require=(v,msg)=>{if(!v)throw Error(msg)};
       // Cross the lane markings, turf, centre circles, keys and drainage grates.
       for(const [x,z,a,u,v,du,dv,n] of [
         [296,336,104,-130,3,.2,0,1300],[296,336,104,39,-79,0,.1,1580],
         [399,507,14,-51,0,.1,0,1020],[399,507,14,-4,-33,0,.1,660],
         [622,630,13,-71,6,.1,0,1420],[742,674,13,13,-30,0,.1,600]
       ]){
         const ground=window.__play.ground,delta=move(0,0,du,dv,a);
         let pos=move(x,z,u,v,a);
         const y=ground.floor(...pos);
         for(let i=0;i<n;i++){
           pos=ground.move(...pos,...delta);
           require(Math.abs(ground.floor(...pos)-y)<1e-5,'uneven surface at '+pos);
         }
         const end=move(x,z,u+n*du,v+n*dv,a);
         require(Math.hypot(pos[0]-end[0],pos[1]-end[1])<.001,'blocked crossing at '+pos);
       }
       const road=scene.getObjectByName('道路标线');
       require(road.userData.groundPaint&&road.geometry.attributes.position.count>0,'road markings');
       const click=id=>el(id).click(),previous=presets.laneway, light=sun.target.position.clone();
       require(walkTrees.every(([a,b])=>treeOrigins.some(([x,z])=>Math.hypot(x-a,z-b)<.17)),'tree registration');
       click('laneLaunch');click('laneway');
       const a=JSON.stringify(view), h=hemi.intensity;
       require(walkCamera.memory&&sunIndex===0,'memory default');
       const sunBefore=sun.position.clone();
       click('laneNatural');require(!walkCamera.memory&&hemi.intensity===h&&a===JSON.stringify(view)&&sunBefore.equals(sun.position),'natural colour');
       click('laneMemory');require(hemi.intensity===h,'restore afternoon');
       for(let i=0;i<presetsSun.length;i++)click('skyToggle');
       require(sunIndex===0&&hemi.intensity===h,'cycle light');
       click('laneClean');require(!el('lanePanel').offsetWidth,'clean frame');
       canvas.click();require(el('lanePanel').offsetWidth>0,'restore controls');
       click('laneSwap');require(!walkMix.value && a===JSON.stringify(view),'same camera');
       click('laneSwap');
       click('photos');require(el('reftext').textContent.includes('2018'),'reference year');
       click('compare');
       const seek=value=>{el('laneTime').value=value;el('laneTime').oninput();return pc.position.clone()};
       click('lanePlay');
       for(let i=0;i<30&&!Number(el('laneTime').value);i++)await new Promise(requestAnimationFrame);
       click('lanePlay');
       require(+el('laneTime').value>0,'walk playback: '+document.body.className+' '+el('campusGuide').className);
       const group=scene.getObjectByName('老校道 · 2018');
       scene.updateMatrixWorld(true);
       const solids=[...scene.children.filter(o=>o.visible&&o.isMesh),...group.children];
       let p=seek(0),distance=0;
       const hit=[];
       for(let i=5;i<=1000;i+=5){
         const q=seek(i),len=p.distanceTo(q);
         const ray=new T.Raycaster(p,q.clone().sub(p).normalize(),0,len);
         const block=ray.intersectObjects(solids,false)[0];
         if(block)hit.push([i,block.object.name]);
         require(q.y>2.5&&len<3,'camera jump');
         distance+=len;p=q;
       }
       click('laneExit');require(view.id==='all'&&!walkMix.value&&previous===presets.laneway&&
           light.equals(sun.target.position)&&!group.visible,'restore overview');
       click('laneLaunch');require(scene.getObjectByName(group.name)===group,'reuse scene');click('laneExit');
       click('gardenLaunch');
       require(view.id==='bronze'&&walkMix.value&&el('campusGuide').classList.contains('gardenMode'),'enter gardens');
       const buttons=[...el('gardenLocations').children];
       require(buttons.length===9,'garden presets');
       for(const b of buttons){
         b.click();
         const id=b.dataset.map;
         require(view.id===id&&b.getAttribute('aria-pressed')==='true'&&pc.position.toArray().every(Number.isFinite),id);
         require(sun.target.position.x===gardenViews[id][1]&&sun.target.position.z===gardenViews[id][2],'sun '+id);
       }
       click('lanePlaces');require(view.id==='laneway'&&el('lanePlay').offsetWidth>0,'return to lane');
       click('laneSwap');click('lanePlaces');require(view.id==='bronze'&&walkMix.value,'from standard mode');
       click('laneExit');require(light.equals(sun.target.position)&&!group.visible&&view.id==='all','restore overview');
       const npc=window.campusNPC,people=npc.root.children.filter(n=>n.isSkinnedMesh);
       const baseRatio=renderer.getPixelRatio();
       click('tripLaunch');
       require(view.id==='journey'&&el('tripStops').children.length===7,'gate route');
       const quality=el('tripQuality');
       let prevRatio=0;
       for(const [level,side] of [[0,512],[1,1024],[2,2048]]){
         quality.value=level;quality.onchange();
         require(sun.shadow.mapSize.x===side&&renderer.getPixelRatio()>prevRatio,'quality '+level);
         require(el('walkQuality').value===quality.value,'walking quality '+level);
         const pixels=renderer.domElement.width*renderer.domElement.height;
         require(pixels>0&&pixels<=[480000,940000,2480000][level],'pixel budget '+level);
         prevRatio=renderer.getPixelRatio();
       }
       click('tripRain');click('laneNatural');
       require(sunIndex===5&&!walkCamera.memory&&walkMix.value,'rain with natural colour');
       const surfaces=[];
       scene.updateMatrixWorld(true);
       scene.traverseVisible(m=>{if(m.isMesh&&!m.material.transparent&&!m.isSkinnedMesh)surfaces.push(m)});
       p=seek(0);distance=0;
       for(let i=2;i<=1000;i+=2){
         const q=seek(i),len=p.distanceTo(q);
         require(Number.isFinite(len)&&len<1.65,'discontinuity at '+i);
         if(len>.00001){
           const ray=new T.Raycaster(p,q.clone().sub(p).normalize(),0,len);
           const block=ray.intersectObjects(surfaces,false)[0];
           if(block)hit.push([i,block.object.name]);
         }
         distance+=len;p=q;
       }
       require(floorLink.inside(p.x,p.z)&&campusTrip.label==='教室','arrived');
       npc.toggle(true);click('tripStudy');click('laneMemory');
       const readers=scene.getObjectByName('晚自习 · 温习与书写');
       require(sunIndex===6&&walkCamera.memory&&readers.visible&&readers.children.filter(m=>m.isSkinnedMesh).length===18,'reading');
       require(p.distanceTo(pc.position)<.001,'same seat');
       const seated=readers.children.filter(m=>m.isSkinnedMesh);
       require(seated.filter(m=>m.children.some(child=>child.isGroup)).length===6,'open textbooks');
       const heads=seated.map(m=>m.skeleton.bones[2]),poses=heads.map(m=>m.quaternion.clone());
       for(let j=0;j<40;j++)npc.update(.1);
       readers.updateMatrixWorld(true);
       require(seated.every(m=>m.skeleton.bones.every(b=>b.matrixWorld.elements.every(Number.isFinite))),'finite writing poses');
       require(heads.every((m,i)=>m.quaternion.angleTo(poses[i])>.001),'reading animation');
       npc.toggle(false);require(!readers.visible,'hide classroom group');
       npc.toggle(true);require(readers.visible,'restore classroom group');
       click('tripDay');require(!readers.visible&&sunIndex===0,'day');
       npc.toggle(false);click('laneExit');
       require(!el('tripRoute').offsetWidth&&renderer.getPixelRatio()===baseRatio,'restore display');
       const original=people.map(p=>p.position.clone());
       click('laneLaunch');click('homeward');
       require(sunIndex===4&&view.id==='homeward'&&walkMix.value&&walkLeafTips.length>2000,'dusk');
       require(people.length===12,'reuse pupils');
       const moving=people.slice(5),start=moving.map(p=>p.position.clone());
       npc.toggle(true);
       for(let i=0;i<20;i++)npc.update(.1);
       require(moving.every((p,i)=>p.position.z>start[i].z&&p.position.distanceTo(start[i])>3.5),'walking towards gate');
       click('walkWith');require(el('walkWith').getAttribute('aria-pressed')==='true','walk with friends');
       const origin=pc.position.clone();
       for(let i=0;i<36;i++){
         npc.update(1);require(npc.follow(),'follow time '+i);draw();
         require(pc.position.distanceTo(moving[0].position)>16,'camera clearance');
       }
       require(pc.position.distanceTo(origin)>65,'evening camera movement');
       npc.update(1);require(!npc.follow(),'stop at the bend');click('homeward');
       require(origin.distanceTo(pc.position)<.01,'restart at beginning');
       click('meetPair');
       require(view.mates&&el('meetPair').getAttribute('aria-pressed')==='true','close camera');
       const firstHead=moving[0].skeleton.bones[2],secondHead=moving[1].skeleton.bones[2];
       for(let i=0;i<36;i++){
         npc.update(1);require(npc.follow(true),'front tracking');draw();
         for(const m of moving.slice(0,2)){
           const distance=pc.position.distanceTo(m.position);
           require(distance>4.3&&distance<8.5,'keep both walkers in frame');
         }
         if(i===1)require(firstHead.rotation.y*secondHead.rotation.y<0,'mutual glance');
       }
       click('meetPair');click('homeward');require(!view.mates&&pc.position.distanceTo(origin)<.01,'exit close camera');
       npc.toggle(false);click('laneExit');
       require(sunIndex===0&&people.slice(5).every((p,i)=>p.position.distanceTo(original[i+5])<.001),'restore day routes');
       npc.toggle(true);click('tripLaunch');seek(442);click('lifeLaunch');
       const afterClass=window.campusLife,stage=afterClass.root;
       const watch=id=>document.querySelector('[data-life="'+id+'"]').click();
       const [meeting,hall,court]=stage.children,carrier=hall.children[0];
       require(view.id==='life'&&view.story==='wait'&&el('lifeShots').offsetWidth,'life shortcuts');
       require(meeting.children.length===2&&carrier.getObjectByName('作业本 · 九册').children.length===9,'exercise books');
       watch('books');const heights=[];
       for(let k=0;k<290;k++){
          npc.update(.1);
          const q=carrier.position,[u,v]=floorLink.local(q.x,q.z);
          require(floorLink.valid(u,v)&&u>5.82&&Math.abs(q.y-6.184)<.01,'hall clearance');
          heights.push(v);
          const [a,b]=meeting.children.map(m=>m.position);
          require(a.distanceTo(b)>1.08,'waiting pair clearance');
          for(const m of [a,b]){
             const [x,z]=floorLink.local(m.x,m.z);
             require(x<15.18||z>9.46,'flower bed');
          }
       }
       require(Math.max(...heights)-Math.min(...heights)>8,'corridor traverse');
       watch('game');
       const ball=court.getObjectByName('放学 · 篮球'),[rx,rz]=move(399,507,-33,-24.44,14);
       let best=100,top=0;
       for(let k=0;k<420;k++){
         npc.update(.02);
         const q=ball.position;top=Math.max(top,q.y);
         best=Math.min(best,Math.hypot(q.x-rx,q.y-6.49,q.z-rz));
         require(q.y>=sportY+ball.geometry.parameters.radius-1e-5&&q.y<9,'ball height');
       }
       require(best<.01&&top>7.8,'rim crossing');
       click('tripRain');require(!court.visible&&!meeting.visible&&hall.visible,'wet day');
       click('tripStudy');require(!court.visible&&hall.visible,'evening study');
       watch('game');require(court.visible&&sunIndex===4,'replay at dusk');
       click('crowdSwitch');require(!stage.visible,'life off');
       click('crowdSwitch');require(stage.visible,'life on');
       click('lifeReturn');require(view.id==='journey'&&+el('laneTime').value===442,'journey resume');
       click('laneExit');
       click('timeLaunch');
       const clock=window.campusEvening,evening=clock.current;
       const atMinute=m=>{el('clockSeek').value=m;el('clockSeek').oninput()};
       require(!evening.playing&&evening.shot==='books'&&hall.visible&&evening.seats===18,'dismissal');
       atMinute(8);require(meeting.visible&&evening.shot==='wait','waiting');
       atMinute(22);require(court.visible&&evening.seats===0,'court');
       atMinute(43);require(!meeting.visible&&evening.shot==='friends','walk home');
       const game=window.__play;
       atMinute(52.9);click('clockPlay');click('takeControl');
       require(game.walkingScene&&game.active&&!game.status().photo&&walkMix.value,'player handoff');
       clock.tick(9000000);clock.tick(9000300);
       require(evening.minute>53&&view.id==='homeward'&&game.active,'no camera cut while walking');
       click('pupilExit');
       require(!game.active&&!evening.playing&&view.id==='evening','return to current time');
       atMinute(0);click('takeControl');
       require(document.body.classList.contains('inSchool')&&!el('walkingBar').hidden,'corridor controls');
       click('pupilExit');
       require(!document.body.classList.contains('inSchool')&&el('clockPlay').offsetWidth,'restore timeline');
       atMinute(65);require(evening.dusk>.95&&evening.lamps===0,'sunset');
       atMinute(75);require(!court.visible&&evening.lamps===.5,'lamps');
       atMinute(89);require(hall.visible&&tripNight.value>0&&tripNight.value<1,'windows');
       atMinute(105);require(lightRows.value.x>0&&lightRows.value.y===0,'first bank');
       atMinute(109);require(lightRows.value.y>0&&lightRows.value.z===0,'second bank');
       atMinute(115);require(lightRows.value.z===1&&evening.seats<18,'third bank');
       const dial=floorLink.group.getObjectByName('后墙挂钟');
       require(Math.abs(dial.children[1].rotation.z+115*Math.PI/30)<1e-6,'minute hand');
       atMinute(120);require(evening.seats===18&&readers.visible&&!hall.visible,'study');
       el('clockLens').value='lane';el('clockLens').onchange();
       atMinute(0);require(view.id==='journey'&&tripNight.value===0&&lightRows.value.w===0&&hall.visible,'rewind');
       click('clockClean');canvas.click();
       require(el('clockPlay').offsetWidth>0,'restore clock controls');
       atMinute(148);el('clockRate').value='4';click('clockPlay');
       clock.tick(10000000);clock.tick(10000250);
       require(evening.playing&&evening.minute===149,'clock speed');
       clock.tick(10000500);require(!evening.playing&&evening.minute===150,'end');
       click('clockPlay');require(evening.minute===0&&evening.playing,'replay');
       click('clockPlay');atMinute(150);click('clockExit');
       require(!clock.current&&view.id==='journey'&&hall.visible&&!readers.visible,'return to route');
       click('laneExit');require(sunIndex===0,'restore light');
       return {rimError:best,dusk:moving.length,garden:buttons.length,trees:walkTrees.length,metres:Math.round(distance/1.75),hit};
    }""")
    print(report, errors, flush=True)
    browser.close()
    assert not errors and not report['hit']

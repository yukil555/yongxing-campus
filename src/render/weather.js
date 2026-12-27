// Weather and render scale are independent of the lens colour profile.
window.campusWeather=(()=>{
 const quality=el('tripQuality'),initialRatio=renderer.getPixelRatio();
 const quick=quality.cloneNode(true);
 quick.id='walkQuality';quick.setAttribute('aria-label','漫游画质');
 el('walkingBar').append(quick);
 quick.onchange=()=>{quality.value=quick.value;quality.onchange()};
 const options=[['tripDay',0],['tripRain',5],['tripStudy',6]];
 let touring=false;
 function fit(reset=false){
   const tier=Number(quality.value);
   const px=Math.max(1,canvas.clientWidth*canvas.clientHeight);
   const ratio=reset?initialRatio:Math.min([.72,1,1.5][tier]*Math.min(1.12,devicePixelRatio),
     Math.sqrt([480000,940000,2480000][tier]/px));
   if(ratio!==renderer.getPixelRatio())renderer.setPixelRatio(ratio);
 }
 function applyQuality(reset=false){
   const tier=Number(quality.value);
   const side=reset?3072:Math.min(renderer.capabilities.maxTextureSize,[512,1024,2048][tier]);
   if(sun.shadow.mapSize.x!==side){
     sun.shadow.map?.dispose();sun.shadow.map=null;
     sun.shadow.mapSize.set(side,side);renderer.shadowMap.needsUpdate=true;
   }
   walkCamera.release();fit(reset);
 }
 for(const [key,index] of options)el(key).onclick=()=>{setLight(index);draw()};
 quality.onchange=()=>{quick.value=quality.value;window.walkFoliage(!!walkMix.value);applyQuality();resize()};
 function sync(){
   for(const [key,index] of options)el(key).setAttribute('aria-pressed',String(index===sunIndex));
   window.tripFoley?.mix();
   window.campusNPC?.weather?.(sunIndex);
   window.routeDetails?.sync(sunIndex);
 }
 return {
   sync,
   resize(){if(touring||window.__play?.active)fit()},
   enter(){touring=true;applyQuality();sync()},
   leave(){touring=false;applyQuality(true);window.tripFoley?.stop();sync()}
 };
})();
// Approximate lamp positions on the verge. All geometry stays outside the centre line.
window.routeDetails=(()=>{
 const bank=new T.Group();bank.name='校道 · 路灯';scene.add(bank);
 const stem=new T.MeshStandardMaterial({color:0x54665d,roughness:.62,metalness:.26});
 const china=new T.MeshBasicMaterial({color:0xe3e2d7});
 const cylinder=new T.CylinderGeometry(.075,.12,7.55,10),ring=new T.CylinderGeometry(.37,.44,.17,16);
 const globe=new T.SphereGeometry(.361,16,12);
 const art=document.createElement('canvas');art.width=art.height=128;
 const ctx=art.getContext('2d'),r=ctx.createRadialGradient(64,64,0,64,64,64);
 r.addColorStop(0,'#fffcefee');r.addColorStop(.17,'#ffdd9c73');r.addColorStop(.52,'#ffb45622');r.addColorStop(1,'#ffa35200');
 ctx.fillStyle=r;ctx.fillRect(0,0,128,128);
 const aura=new T.SpriteMaterial({map:new T.CanvasTexture(art),depthWrite:false,transparent:true,blending:T.AdditiveBlending});
 const lamps=[],halos=[];
 for(const [x,z] of [[281,565],[286,542],[283,521],[275,496],[299,476],[324,466],[344,447],[357,421],[364,396],[373,363],[383,342],[411,324]]){
   const light=new T.Vector3(x,8.63,z);lamps.push(light);
   for(const [g,m,y] of [[cylinder,stem,4.48],[globe,china,8.46],[ring,stem,8.83]]){
     const obj=new T.Mesh(g,m);obj.position.set(x,y,z);bank.add(obj);
   }
   const sprite=new T.Sprite(aura);sprite.position.set(x,8.46,z);sprite.scale.setScalar(6.1);
   bank.add(sprite);halos.push(sprite);
 }
 const bright=floorLink.group.getObjectByName('日光灯管');
 const glass=floorLink.group.getObjectByName('窗外天光');
 const clock=new T.Clock(),stairView=floorLink.group.getObjectByName('楼梯间 · 窗外树梢');
 const colors=[0xc9ceca,0xffefb6,0xffffff,0x294164,0x364862].map(c=>new T.Color(c));
 // The merged classroom mesh has three physical banks of tubes. Select
 // the bank in local space before the building's rotation and scale.
 if(bright){
   bright.material=bright.material.clone();
   bright.material.onBeforeCompile=shader=>{
     shader.uniforms.lightRows=lightRows;shader.uniforms.tripNight=tripNight;
     shader.vertexShader='varying float bankValue; uniform vec4 lightRows;\n'+shader.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\n bankValue=position.x>4.4?lightRows.w:position.x>1.45?lightRows.z:position.x< -1.45?lightRows.x:lightRows.y;');
     shader.fragmentShader='uniform float tripNight;varying float bankValue;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',
       'outgoingLight*=mix(1.-.77*tripNight,2.37,bankValue);\n#include <opaque_fragment>');
   };
 }
 function fade(night,lamps,windows,rows){
   bank.visible=!!walkMix.value;tripNight.value=windows;
   lightRows.value.fromArray(rows);
   china.color.copy(colors[0]).lerp(colors[1],lamps);
   aura.opacity=lamps;
   for(const h of halos)h.visible=lamps>.001;
   if(bright)bright.material.color.setScalar(.92);
   if(stairView)stairView.material.color.copy(colors[2]).lerp(colors[4],night);
   if(glass)glass.material.color.copy(colors[2]).lerp(colors[3],night);
 }
 function sync(i){
   const k=+(i===6);
   fade(k,k,k,[k,k,k,k]);
   if(i===5){
     if(stairView)stairView.material.color.set(0xb1c1cc);
     if(glass)glass.material.color.set(0xb0c6cc);
   }
 }
 function animate(){
   canopyTime.value=clock.getElapsedTime();
 }
 const prior=scene.onBeforeRender;
 scene.onBeforeRender=function(){prior.apply(this,arguments);animate()};
 sync(sunIndex);
 return {sync,lamps,fade};
})();

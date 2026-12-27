// Rendering only: collisions, ray casts, export and the overview share the full scene.
window.campusRender=(()=>{
 const {mask,leafShade,walkLight}=scene.userData.bakedGround;
 const lighting={
   direction:{value:new T.Vector3()},sky:{value:new T.Color()},earth:{value:new T.Color()},
   sunlight:{value:new T.Color()},aoMap:{value:mask},shadeMap:{value:leafShade},
   bakedMap:{value:walkLight},lane:walkMix,night:tripNight
 };
 // Use the existing offline irradiance bake and cached footprint / canopy maps.
 // The light vector changes with the clock, so only the diffuse term needs updating.
 const surface=new T.ShaderMaterial({
   uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),...lighting},
   vertexColors:true,fog:true,
   vertexShader:`
     uniform vec3 direction,sky,earth,sunlight;
     varying vec3 tint,site;
     #include <fog_pars_vertex>
     void main(){
       vec4 point=vec4(position,1.);
       #ifdef USE_INSTANCING
         point=instanceMatrix*point;
       #endif
       vec4 world=modelMatrix*point;
       site=world.xyz;
       vec3 n=normal;
       #ifdef USE_INSTANCING
         mat3 basis=mat3(instanceMatrix);
         n=basis*(n/vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2])));
       #endif
       n=normalize(mat3(modelMatrix)*n);
       tint=color*(mix(earth,sky,.5+.5*n.y)+sunlight*max(0.,dot(direction,n)));
       #ifdef USE_INSTANCING_COLOR
         tint*=instanceColor;
       #endif
       vec4 mvPosition=viewMatrix*world;
       gl_Position=projectionMatrix*mvPosition;
       #include <fog_vertex>
     }`,
   fragmentShader:`
     uniform sampler2D aoMap,shadeMap,bakedMap;
     uniform float lane,night;
     varying vec3 tint,site;
     #include <fog_pars_fragment>
     void main(){
       vec3 c=tint;
       if(site.y<6.){
         vec2 uv=(site.xz-vec2(132.,207.))*.0025;
         float ao=texture2D(aoMap,site.xz/1024.).r;
         float leaf=texture2D(shadeMap,clamp(uv,0.,1.)).r;
         float shade=mix(.36,1.,ao)*mix(.56,1.,leaf);
         if(lane>.5){
           vec2 p=(site.xz-vec2(230.,370.))/vec2(176.,296.);
           if(p.x>0.&&p.x<1.&&p.y>0.&&p.y<.865){
             vec3 light=texture2D(bakedMap,p).rgb;
             vec2 edge=min(p,vec2(1.,.865)-p);
             shade*=mix(1.,.35+.43*light.g+.24*light.r+.12*light.b,
                        smoothstep(0.,.05,min(edge.x,edge.y)));
           }
         }
         c*=mix(shade,1.,smoothstep(1.,6.,site.y));
       }
       if(night>0.&&site.y>3.&&c.b>1.28*c.r&&c.r<.036)c+=night*vec3(.14,.105,.055);
       gl_FragColor=vec4(c,1.);
       #include <colorspace_fragment>
       #include <fog_fragment>
     }`
 });
 const maps=new WeakMap(),bounds=new WeakMap(),coarse=new WeakMap();
 const center=new T.Vector3(),viewProj=new T.Matrix4(),frustum=new T.Frustum();
 const hidden=[],materials=[],geometries=[];
 function hide(o){if(o.visible){hidden.push(o);o.visible=false}}
 function use(o,m){materials.push(o,o.material);o.material=m}
 function swap(o,g){geometries.push(o,o.geometry);o.geometry=g}
 function flatMap(m){
   if(!maps.has(m)){
     const mat=new T.MeshBasicMaterial({map:m.map,color:m.color,vertexColors:m.vertexColors,
       opacity:m.opacity,alphaTest:m.alphaTest,side:m.side,depthWrite:m.depthWrite,
       polygonOffset:m.polygonOffset,polygonOffsetFactor:m.polygonOffsetFactor,polygonOffsetUnits:m.polygonOffsetUnits});
     maps.set(m,mat);
   }
   const out=maps.get(m);
   out.color.copy(m.color).multiplyScalar(Math.min(1,.17+hemi.intensity*.39+sun.intensity*.068));
   return out;
 }
 function extent(o){
   if(!bounds.has(o)){
     const g=o.geometry;
     if(!g.boundingBox)g.computeBoundingBox();
     o.updateWorldMatrix(true,false);
     bounds.set(o,g.boundingBox.clone().applyMatrix4(o.matrixWorld));
   }
   return bounds.get(o);
 }
 // Distant architecture retains the major wall/roof faces. Drop sub-pixel trim
 // using an index only; positions, normals and colour buffers are shared.
 function facade(g){
   if(coarse.has(g))return coarse.get(g);
   const v=g.attributes.position.array,ids=[];
   for(let i=0;i<v.length;i+=9){
     const ax=v[i+3]-v[i],ay=v[i+4]-v[i+1],az=v[i+5]-v[i+2];
     const bx=v[i+6]-v[i],by=v[i+7]-v[i+1],bz=v[i+8]-v[i+2];
     const x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;
     if(x*x+y*y+z*z>.36)ids.push(i/3,i/3+1,i/3+2);
   }
   const low=new T.BufferGeometry();
   for(const key in g.attributes)low.setAttribute(key,g.attributes[key]);
   low.setIndex(ids);low.boundingBox=g.boundingBox;low.boundingSphere=g.boundingSphere;
   coarse.set(g,low);return low;
 }
 function details(o,eye,limit){
   if(!o.visible||!o.isMesh||!o.geometry.attributes.position.count)return;
   const b=extent(o);
   if(o.userData.groundPaint)limit=Math.max(limit,220);
   if(!frustum.intersectsBox(b)||b.distanceToPoint(eye)>limit){hide(o);return}
   if(/^yxTurf/.test(o.userData.src||""))return;
   if(o.material.map&&!o.material.transparent&&o.material.isMeshStandardMaterial)use(o,flatMap(o.material));
 }
 function simplifyBone(m){
   const low=m.userData.farGeometry;
   if(low)swap(m,low);
 }
 function players(eye,match,tier){
   const groups=window.__play.groups;
   const radius=[26,39,70][tier];
   for(let i=1;i<groups.length;i++)for(const person of groups[i]){
     const root=person.model.root;
     if(!root.visible)continue;
     const d=root.position.distanceToSquared(eye);
     if(!match&&tier!==2&&d>155*155){
       hide(root);hide(person.shade);hide(person.contact);
     }else if(d>radius*radius)root.traverse(simplifyBone);
   }
 }
 function prepare(camera,match,tier){
   const eye=camera.position,overview=!camera.isPerspectiveCamera||(!match&&eye.y>48);
   const far=overview?Infinity:match?185:tier===0?230:335;
   camera.updateMatrixWorld();
   frustum.setFromProjectionMatrix(viewProj.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
   lighting.direction.value.subVectors(sun.position,sun.target.position).normalize();
   lighting.sunlight.value.copy(sun.color).multiplyScalar(sun.intensity*.31);
   lighting.sky.value.copy(hemi.color).multiplyScalar(hemi.intensity*.35);
   lighting.earth.value.copy(hemi.groundColor).multiplyScalar(hemi.intensity*.29+.075);
   for(const o of scene.children){
     if(!o.visible)continue;
     if(o.userData.crown){
       const s=o.boundingSphere;
       const d=overview?Infinity:Math.max(0,s.center.distanceTo(eye)-s.radius);
       if(!overview&&tier!==2&&(!frustum.intersectsSphere(s)||d>far)){hide(o);continue}
       if(d<(match?35:70)||tier===2)swap(o,o.userData.crown.near);
       if(tier!==2)use(o,surface);
       continue;
     }
     if(o===window.__play?.team&&!overview){players(eye,match,tier);continue}
     if(match&&(o===window.floorLink?.group||o.name==='老校道 · 2018')){hide(o);continue}
     if(tier===2)continue;
     if(o===window.campusNPC?.root&&!overview){
       for(const person of o.children)if(person.isSkinnedMesh&&person.position.distanceToSquared(eye)>110*110)hide(person);
       continue;
     }
     if(o===patchGroup){
       for(const child of o.children)details(child,eye,overview?Infinity:match?118:180);
     }else if(o===window.floorLink?.group){
       if(!overview&&eye.distanceTo(center.set(425,8,320))>95)hide(o);
     }else if(o.name==='老校道 · 2018'){
       for(const part of o.children)details(part,eye,overview?Infinity:170);
     }else if(o.name==='枝梢 · 细叶'||o.name.includes('灌木细叶')||o.name.includes('校道枝梢')){
       if(match||tier===0||overview||o.name==='枝梢 · 细叶')hide(o);
     }else if(o.userData.staticLayer){
       const b=extent(o),d=overview?0:b.distanceToPoint(eye);
       if(!frustum.intersectsBox(b)||d>far){hide(o);continue}
       if(o.userData.groundPaint)continue;
       if(!o.geometry.attributes.position.count){hide(o);continue}
       if(d>(match?69:118)&&!o.geometry.index&&o.geometry.attributes.position.count>660&&
          !/树冠|场地|跑道|球场|绿地|地面/.test(o.name)){
         const low=facade(o.geometry);
         if(!low.index.count){hide(o);continue}
         swap(o,low);
       }
       use(o,surface);
     }
   }
 }
 return function(camera,lens=false,match=false){
   const tier=Number(el('tripQuality')?.value??1);
   const shadows=renderer.shadowMap.enabled;
   try{
     prepare(camera,match,tier);
     if(tier!==2)renderer.shadowMap.enabled=false;
     if(lens)walkCamera.render(camera,tier);else renderer.render(scene,camera);
   }finally{
     renderer.shadowMap.enabled=shadows;
     for(const o of hidden)o.visible=true;
     for(let i=0;i<materials.length;i+=2)materials[i].material=materials[i+1];
     for(let i=0;i<geometries.length;i+=2)geometries[i].geometry=geometries[i+1];
     hidden.length=materials.length=geometries.length=0;
   }
 };
})();

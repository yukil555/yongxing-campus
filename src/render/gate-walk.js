// 旧校门至操场。仅在进入试览时解包 Blender 模型，使用原游戏的相机、灯光和导航。
;(()=>{
 const group=new T.Group();
 group.name='老校道 · 2018';
 let seed=180415;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 function place(g,m,name,shadow=true){
   const obj=new T.Mesh(g,m);obj.name=name;obj.castShadow=shadow;
   obj.receiveShadow=true;group.add(obj);return obj;
 }
 // Reader for tools/build_gate_walk.py only. Single scene, untransformed meshes,
 // one tightly packed indexed triangle primitive per material, Y up, metres.
 function unpack(){
   const raw=atob(/*walk-model*/''), bytes=new Uint8Array(raw.length);
   for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
   const length=new DataView(bytes.buffer).getUint32(12,true);
   const glb=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+length)));
   function attr(i){
     const a=glb.accessors[i],v=glb.bufferViews[a.bufferView];
     const Type={5126:Float32Array,5123:Uint16Array,5125:Uint32Array}[a.componentType];
     const stride=a.type==='VEC3'?3:1;
     if(v.byteStride||!Type)throw Error('Unexpected gate-walk accessor');
     const offset=28+length+(v.byteOffset||0)+(a.byteOffset||0);
     return new T.BufferAttribute(new Type(bytes.buffer,offset,a.count*stride),stride);
   }
   let tips;
   for(const node of glb.nodes){
     const p=glb.meshes[node.mesh].primitives[0],g=new T.BufferGeometry();
     g.setAttribute('position',attr(p.attributes.POSITION));
     g.setAttribute('normal',attr(p.attributes.NORMAL));g.setIndex(attr(p.indices));
     const m=glb.materials[p.material].pbrMetallicRoughness;
     const mat=new T.MeshStandardMaterial({color:new T.Color().fromArray(m.baseColorFactor),
       roughness:m.roughnessFactor??1,metalness:m.metallicFactor??1});
     if(['Bark','Whitewash','Granite','RedPlinth','Limestone'].includes(node.name)){
       const bark=node.name==='Bark'||node.name==='Whitewash';
       mat.customProgramCacheKey=()=>'walk-stone-'+bark;
       mat.onBeforeCompile=sh=>{
         sh.vertexShader='varying vec3 rawPos;\n'+sh.vertexShader.replace('#include <begin_vertex>',
           '#include <begin_vertex>\nrawPos=position;');
         sh.fragmentShader='varying vec3 rawPos;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
           #include <color_fragment>
           vec3 p=rawPos*vec3(73.,${bark?'22.':'66.'},73.);
           p.xz+=sin(p.y*.81+p.zx*.37)*.46;
           float grain=fract(sin(dot(floor(p),vec3(15.71,38.2,24.71)))*4826.175);
           float grooves=sin(p.x*1.9+p.z*1.7+sin(p.y*.49));
           diffuseColor.rgb*=1.+(grain-.5)*${bark?'.34':'.26'}+grooves*${bark?'.12':'.046'};
           ${bark?`
           // Interrupted, vertical bark fissures and irregular patches on the lime wash.
           float h=rawPos.y;
           vec2 strip=vec2((rawPos.x*.77+rawPos.z)*36.,h*4.);
           float wave=sin(strip.x*.77+1.35*sin(2.1*strip.y+rawPos.x*4.))+sin(strip.x*1.86+.64*cos(h*9.+strip.x*.26));
           float fissure=smoothstep(.84,1.73,abs(wave));
           float spot=sin(rawPos.z*28.+h*11.)+sin(rawPos.x*36.+h*17.)+grain*.74;
           diffuseColor.rgb*=1.05-.26*fissure-.11*smoothstep(1.2,2.,spot);
           diffuseColor.rgb*=.71+.29*smoothstep(.38,1.02,h);
           if(diffuseColor.r<.26)diffuseColor.rgb+=vec3(.023,.024,.015)*smoothstep(1.67,2.52,spot);
           `:''}
         `);
       };
     }
     const ob=place(g,mat,node.name);
     ob.scale.setScalar(1.75);ob.position.set(320,0,540);
     if(node.extras?.leafTips)tips=JSON.parse(node.extras.leafTips);
   }
   walkLeafTips.push(...tips);
   return tips;
 }
 function paint(w,h,fn){
   const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));
   const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex;
 }
 function spray(c){
   // Primary twigs and alternating elliptical leaves with a long pointed tip.
   c.lineCap='round';c.translate(256,256);
   function leaf(x,y,theta,length,luma){
     c.save();c.translate(x,y);c.rotate(theta);
     const w=length*(.29+.21*rand());
     c.beginPath();c.moveTo(0,0);
     c.bezierCurveTo(length*.2,-w*.79,length*.64,-w*.71,length,1.4);
     c.bezierCurveTo(length*.61,w*.64,length*.25,w*.79,0,0);
     const mid=c.createLinearGradient(0,-w/2,0,w/2);
     mid.addColorStop(0,'hsl(78,18%,'+(luma*.86)+'%)');
     mid.addColorStop(.49,'hsl(66,16%,'+(luma*1.08)+'%)');
     mid.addColorStop(.52,'hsl(91,19%,'+(luma*.78)+'%)');
     mid.addColorStop(1,'hsl(83,14%,'+(luma*.96)+'%)');
     c.fillStyle=mid;c.fill();
     c.strokeStyle='#ffffc870';c.lineWidth=.85;c.beginPath();c.moveTo(0,0);c.lineTo(length*.87,1.25);c.stroke();
     c.restore();
   }
   for(let j=0;j<15;j++){
     const r=115+rand()*93;
     c.save();c.rotate(j*2.4+rand()*.32);
     c.strokeStyle='#817b59';c.lineWidth=1.9;c.beginPath();c.moveTo(-8,1);
     c.quadraticCurveTo(r*.56,-20,r,0);c.stroke();
     for(let k=0;k<5;k++){
       c.save();const u=.19+k*.166;
       c.translate(r*u,-37*u*(1-u));c.rotate((k%2?1:-1)*(.33+rand()*.88));
       const l=28+rand()*44;
       c.beginPath();c.moveTo(0,0);c.lineTo(l,0);c.lineWidth=1.5;c.stroke();
       for(let i=0;i<6;i++){
         const f=.2+i*.146,t=(i%2?1:-1)*(.37+rand()*.86);
         leaf(f*l,0,t,15+rand()*22,39+u*19+rand()*35);
       }
       c.restore();
     }
     leaf(r-15,1,0,28+rand()*12,85);c.restore();
   }
 }
 // Keep the walkable scene ready first. Generate decorative layers in order
 // on separate idle turns. Other entry points, including export, stay synchronous.
 const decorations=[];
 function decorate(fn){
   if(startingWalk)decorations.push(fn);else fn();
 }
 function nextDecoration(){
   if(!decorations.length)return;
   const run=()=>{
     decorations.shift()();
     if(group.visible&&!window.__play?.active)draw();
     nextDecoration();
   };
   if(window.requestIdleCallback)requestIdleCallback(run,{timeout:1200});
   else setTimeout(run,48);
 }
 function greenery(tips){
   const pos=[],ns=[],uv=[],clr=[],ids=[];
   function card(x,y,z,r,a,tilt,color,brightness){
     const u=new T.Vector3(C(a),0,-S(a)),v=new T.Vector3(S(a)*S(tilt),C(tilt),C(a)*S(tilt));
     const normal=new T.Vector3(S(a),.86-S(tilt),C(a)).normalize();
     const tint=new T.Color(color).multiplyScalar(brightness);
     const start=pos.length/3;
     ids.push(start,start+1,start+2,start,start+2,start+3);
     for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
       const p=new T.Vector3(x,y,z).addScaledVector(u,r*s).addScaledVector(v,r*t*.86);
       pos.push(...p.toArray());ns.push(...normal.toArray());uv.push(.5+s*.5,.5+t*.5);clr.push(...tint.toArray());
     }
   }
   for(const [x,y,z,r] of tips){
     const a=6.28*rand(),tint=['#78974b','#91a64c','#748e52','#7c9e4a'][Math.floor(rand()*4)];
     // Different terminal buds form small ragged sprays at the edge of the crown.
     const count=r<.91?4:6;
     for(let j=0;j<count;j++){
       const d=a+j*2.4,h=rand()-.5;
       const edge=j===count-1;
       const len=r*(edge?.87:.48);
       card(x+len*S(d),y+h*r,z+len*C(d),r*(edge?.47+rand()*.31:.7+rand()*.58),d,rand()*2.42-1.45,
          tint,(1.01+.79*rand()+h*.71)*Math.min(1.63,.51+y*.065));
     }
   }
   function shrub([x,z],y,r,red=false){
     const a=rand()*6.28;
     for(let j=0;j<8;j++){
       const b=a+j*2.4,h=rand()-.5;
       card(x+r*.39*S(b),y+h*.58*r,z+r*.39*C(b),r*(.79+rand()*.45),b,-rand()*1.54,
         red?'#844653':j%3?'#77963d':'#526f38',1.21+rand()*.56+h*.7);
     }
   }
   for(let j=-53;j<=53;j++)shrub(move(399,507,-55.51+rand()*.47,j*.59,14),1.37,.72);
   // Clip the roadside hedge against the front of the school, leaving the stair breaks open.
   for(let u=-47;u<=33;u+=3.4){
     if(Math.abs(u+29)<=2)continue;
     for(let i=0;i<26;i++){
       const a=i*2.4,t=rand()*1.63-.65,k=Math.sqrt(1-t*t);
       shrub(move(399,507,u+1.93*k*C(a),-48.3+1.5*k*S(a),14),1.92+t*1.32,.71);
     }
   }
   for(const v of [-19.5,-6.5,6.5,19.5])for(let j=0;j<10;j++)
     shrub(move(399,507,-54.5+rand()-.5,v+2*rand()-1,14),1.99,1.12,true);
   for(let j=-18;j<=18;j++)for(let l=0;l<3;l++)
     shrub(move(310,549,j*.56,6.65+l*1.05,53),1.64+.27*rand()-.21*l,1.03,!l&&Math.abs(j)<10);
   for(let j=0;j<235;j++){
     const a=j*2.4,r=4.8+4.12*rand();
     shrub([309+r*C(a),507+r*S(a)],1.87+.21*rand(),1.06,r<6.6);
   }
   for(let j=0;j<22;j++)shrub(move(399,507,-49.1+j*.35,-48.1+rand()*.4,14),1.78+rand()*.25,.92);
   // Follow the existing canopy envelopes through the last bend and courtyard.
   for(const [x,y,z,w,h,ratio,onWalk] of leafPositions){
     if(onWalk||x<345||x>450||z<278||z>417||w<.94)continue;
     const heading=rand()*6.28;
     for(let i=0;i<9;i++){
       const a=heading+i*2.4,b=(i+.4)/5-.8,k=Math.sqrt(1-b*b)*(.79+rand()*.22);
       card(x+w*k*C(a),y+b*h,z+w*ratio*k*S(a),w*(.37+rand()*.31),a,-rand()*1.48,
         i%3?'#64813b':'#769449',1.34+.46*b+rand()*.36);
     }
   }
   const leaf=new T.MeshLambertMaterial({map:paint(512,512,spray),side:T.DoubleSide,
     vertexColors:true,alphaTest:.39});
   const hue=sampleTint('leaf',.14);
   leaf.onBeforeCompile=sh=>{
     sh.uniforms.leafTime=canopyTime;sh.uniforms.canopyTexture={value:campusGrain};sh.uniforms.canopyHue={value:hue};
     sh.vertexShader='uniform float leafTime;varying vec3 posLeaf;\n'+sh.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\nposLeaf=position;float freeLeaf=smoothstep(1.3,9.,position.y);transformed.xz+=freeLeaf*vec2(.062,.039)*(sin(1.36*leafTime+.73*position.x+.48*position.z)+.55*sin(2.34*leafTime+.9*position.y+.33*position.z));');
     sh.fragmentShader='varying vec3 posLeaf;uniform sampler2D canopyTexture;uniform vec3 canopyHue;\n'+sh.fragmentShader.replace(
       '#include <color_fragment>',`
        #include <color_fragment>
        vec2 u=vec2(dot(posLeaf,vec3(.67,.17,.61)),dot(posLeaf,vec3(-.57,.76,.34)));
        float clump=texture2D(canopyTexture,u*.107).b-.5;
        float stipple=texture2D(canopyTexture,u*.57).b-.5;
        float green=step(diffuseColor.r,diffuseColor.g);
        diffuseColor.rgb*=mix(vec3(1.),canopyHue,green)*(1.+clump*.56+stipple*.51);
        diffuseColor.rgb+=vec3(.019,.022,.012)*green*smoothstep(.18,.42,clump);
       `);
   };
   flush('校道 · 香樟与绿篱');
   const laneSeed=seed;
   decorate(()=>{
     const previous=seed;seed=laneSeed;
     for(const sprays of [gardenSprays,cliffCrowns]){
      for(const [x,y,z,w,h,d,color,n] of sprays){
       for(let j=0;j<n;j++){
         const a=j*2.4+.5*rand(),v=rand()*1.84-.87,ring=Math.sqrt(1-v*v);
         const s=Math.min(1.34,Math.max(.14,Math.sqrt(w*d)*4.36/Math.sqrt(n)))*(.78+rand()*.56);
         const t=ring*(.76+.23*rand());
         card(x+t*w*C(a),y+h*v,z+t*d*S(a),s,Math.PI/2-a,-v-.32*rand(),color,(1.05+.59*rand()+v*.64));
       }
      }
      flush(sprays===gardenSprays?'南园 · 春叶':'摩崖 · 古樟');
     }
     seed=previous;
   });
   function flush(name){
     const g=new T.BufferGeometry();g.setIndex(ids);
     for(const [k,arr,n] of [['position',pos,3],['normal',ns,3],['uv',uv,2],['color',clr,3]])
       g.setAttribute(k,new T.Float32BufferAttribute(arr,n));
     place(g,leaf,name);
     pos.length=ns.length=uv.length=clr.length=ids.length=0;
   }
 }
 function drift(){
   const verts=[],indices=[],normals=[],colors=[];
   // A few fallen leaves gather along curbs. Use the actual road mesh for elevation.
   const down=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,1.18);
   const ground=scene.children.filter(o=>o.isMesh&&/弯道草地|树池交界|东校道及球场岔路|三角树池与沥青/.test(o.name));
   function fallen([x,z]){
     down.ray.origin.set(x,1.23,z);
     const hit=down.intersectObjects(ground,false)[0];if(!hit)return;
     const y=hit.point.y+.012,a=rand()*6.28,r=.069+.109*rand(),n=verts.length/3;
     const tint=new T.Color([0xb98a44,0x826c38,0x8c8e36,0xc78c40,0x626437,0xceae67][Math.floor(rand()*6)]);
     for(const [u,v,h] of [[-1,0,.24],[-.17,.42,.1],[1,0,0],[-.37,-.41,.08],[.01,0,.21]]){
       verts.push(x+r*(u*C(a)-v*S(a)),y+r*h,z+r*(u*S(a)+v*C(a)));
       normals.push(v,1,.09);colors.push(...tint.toArray());
     }
     for(let i=0;i<4;i++)indices.push(n+i,n+(i+1)%4,n+4);
   }
   for(let k=0;k<174;k++){
     const a=(10+rand()*52)*rad,r=83.1+3.85*rand()**4;
     fallen(move(296,336,r*C(a),60+r*S(a),14));
   }
   for(let k=0;k<98;k++)fallen(move(399,507,-56.78-2.89*rand()**3,rand()*62-31,14));
   const g=new T.BufferGeometry();
   for(const [k,arr] of [['position',verts],['normal',normals],['color',colors]])g.setAttribute(k,new T.Float32BufferAttribute(arr,3));
   g.setIndex(indices);place(g,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),'樟树落叶',false);
 }
 function notices(){
   // Recreate the coloured mastheads and column spacing, without guessing names or notices.
   for(let j=0;j<5;j++){
     const map=paint(1536,462,c=>{
       const red=['#ac4c38','#b14134','#ad3729','#507b42','#b44c40'][j];
       c.fillStyle=['#fcf6e5','#f6f5e9','#faf0d1','#f5f7dc','#edf5fb'][j];c.fillRect(0,0,1536,462);
       c.fillStyle=red;c.fillRect(0,0,1536,38);c.fillRect(0,0,41,462);
       c.textAlign='center';c.fillStyle='#fff9d6';c.font='bold 31px KaiTi,serif';
       c.fillText('永 兴 一 中     '+['校 园 风 采','学 习 园 地','校 务 公 开 栏','健 康 教 育','校 园 文 化'][j],768,30);
       for(let k=0;k<6;k++){
         const x=66+k*243;c.fillStyle=red;c.fillRect(x,67,166,9);
         for(let i=0;i<25;i++){
           c.fillStyle=i===12?red:i%2?'#939282':'#848779';
           for(let a=0;a<17+rand()*5;a++)c.fillRect(x+a*10,91+i*14,6+rand()*2,4+3*rand());
         }
       }
       // Neutral editorial blocks reproduce the uneven paper layout of the 2018 cases.
       for(const col of (j%2?[1,2,4]:[0,3,5])){
         const left=62+243*col,top=77+14*col;
         c.fillStyle='#eee8d6';c.fillRect(left-7,top-6,218,137);
         const tint=['#b66d57','#7e9197','#afa477','#729180','#946d65'][j];
         for(let row=0;row<2;row++)for(let a=0;a<3;a++){
           const x=left+68*a,y=top+60*row;
           c.fillStyle=tint;c.fillRect(x,y,59,45);
           c.fillStyle='rgba(48,58,59,.38)';c.fillRect(x,y+31,59,14);
           c.fillStyle='#7c7669';c.fillRect(x+8,y+50,43,3);
         }
       }
       for(let i=0;i<5;i++){
         const left=105+(i+.35)*255;
         c.fillStyle='#69797677';c.fillRect(left,0,6,462);
         c.fillStyle='#f9fbec66';c.fillRect(left+6,0,4,462);
       }
       const grad=c.createLinearGradient(0,0,32,462);
       grad.addColorStop(0,'#212d328c');grad.addColorStop(.17,'#cbedff32');
       grad.addColorStop(.58,'#d1eaff24');grad.addColorStop(1,'#304a3922');
       c.fillStyle=grad;c.fillRect(0,0,1536,462);
     });
     const [x,z]=move(399,507,-54.85,-26+13*j,14);
     const panel=place(new T.PlaneGeometry(9.31,2.83),new T.MeshStandardMaterial({map,roughness:.31,
       color:0xc4c2c0,emissive:0x444748,emissiveMap:map}),'宣传栏 · 示意排版',false);
     panel.position.set(x,3.273,z);panel.rotation.y=-104*rad;
   }
 }
 function marks(){
   const paths=[];
   function stripe(x,z,X,Z,width){
     paths.push([[[x,z],[X,Z]],width,0xe3e0d2]);
   }
   for(let i=-1;i<=1;i+=2){
     stripe(...move(310,549,i*10.7,10.47,53),...move(310,549,i*17.6,10.47,53),.18);
   }
   const path=[[281.4,493],[285.8,489.5],[331,482.5],[334.5,487],[322.4,526.4],[318,527.6],[281.4,493]];
   for(let i=1;i<path.length;i++)stripe(...path[i-1],...path[i],.24);
   stripe(...move(399,507,-56.94,-31,14),...move(399,507,-56.94,31,14),.21);
   for(let i=0;i<22;i++){
     const at=a=>move(296,336,83.78*C(a*rad),60+83.78*S(a*rad),14);
     stripe(...at(i*3),...at(i*3+3),.22);
   }
   roadPaint(group,paths,'校道 · 路边线');
 }
 function streetSigns(){
   // Typography and direction are indicative, not a transcription of the photograph.
   const map=paint(336,712,c=>{
     const g=c.createLinearGradient(0,0,170,712);
     g.addColorStop(0,'#e86049');g.addColorStop(1,'#b44630');
     c.fillStyle=g;c.fillRect(0,0,336,712);c.strokeStyle='#ceb69a';c.lineWidth=7;c.strokeRect(5,5,326,702);
     c.fillStyle='#592921';c.textAlign='center';c.font='bold 82px KaiTi,serif';c.fillText('操 场',168,241);
     c.fillRect(72,350,199,11);c.beginPath();c.moveTo(52,355);c.lineTo(121,317);c.lineTo(121,393);c.fill();
   });
   const m=place(new T.PlaneGeometry(1.325,2.839),new T.MeshStandardMaterial({map,roughness:.73,emissiveMap:map,emissive:0x8c7771}),'操场引导牌 · 示意',false);
   const [x,z]=move(399,507,-56.69,-32.65,14);m.position.set(x,2.16,z);m.rotation.order='YXZ';m.rotation.y=-fieldSignAngle*rad;m.rotation.x=-.28;m.translateZ(.105);
   const board=paint(1536,320,c=>{
     c.fillStyle='#863d37';c.fillRect(0,0,1536,320);
     for(let i=0;i<7;i++){
       const x=9+i*218;
       c.fillStyle='#edeae4';c.fillRect(x,7,212,305);
       c.fillStyle='#aa5948';c.fillRect(x+37,29,138,8);
       for(let j=0;j<19;j++){
         c.fillStyle='#9d9c95';c.fillRect(x+13,57+j*13,135+rand()*51,3);
       }
     }
   });
   const [u,v]=move(399,507,-49.69,-63.07,14);
   const panel=place(new T.PlaneGeometry(13.82,2.68),new T.MeshStandardMaterial({map:board}),'教学楼公告窗',false);
   panel.position.set(u,3.55,v);panel.rotation.y=-104*rad;
 }
 function stoneFace(){
   // Keep the photograph-derived silhouette. Procedural stone, no baked photo.
   const g=new T.ShapeGeometry(mottoShape),p=g.attributes.position;
   for(let i=0;i<p.count;i++)g.attributes.uv.setXY(i,.5+p.getX(i)/18,p.getY(i)/9);
   const map=paint(1536,768,c=>{
     c.fillStyle='#8e8173';c.fillRect(0,0,1536,768);
     for(const s of [180,88,36,16,8,4,2,1]){
       const tile=document.createElement('canvas');tile.width=Math.ceil(1536/s);tile.height=Math.ceil(768/s);
       const t=tile.getContext('2d');
       const pixels=t.createImageData(tile.width,tile.height),data=pixels.data;
       const rock=[0x4a453e,0xded3b9,0xb3a495,0x625e57,0x857264,0xdfdad0];
       for(let i=0;i<data.length;i+=4){
         const c=rock[Math.floor(rand()*6)];
         data[i]=c>>16;data[i+1]=(c>>8)&255;data[i+2]=c&255;data[i+3]=255;
       }
       t.putImageData(pixels,0,0);
       c.globalAlpha=s>30?.45:.22;c.drawImage(tile,0,0,1536,768);
     }
     c.globalAlpha=1;
     for(let j=0;j<87;j++){
       let x=rand()*1630,y=rand()*810;
       c.beginPath();c.moveTo(x,y);
       for(let l=0;l<47;l++){x-=rand()*6-1.3;y+=rand()*10-2;c.lineTo(x,y)}
       c.strokeStyle=j%3?'#fffbed29':'#3c322840';c.lineWidth=.4+rand()*3;c.stroke();
     }
     c.textAlign='center';c.textBaseline='middle';c.font='bold 127px KaiTi,STKaiti,serif';
     [...'勤实严活'].forEach((v,i)=>{
       const x=302+i*281,y=511+rand()*12;
       c.fillStyle='#dfcead';c.fillText(v,x+2,y+4);
       c.fillStyle='#541f17';c.fillText(v,x-2,y-2);
       c.fillStyle='#b02c21';c.fillText(v,x,y);
     });
   });
   const m=place(g,new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.066,roughness:.93}),
     '校训石 · 模拟石纹与题字',false);
   const [x,z]=move(310,549,0,2.017,53);m.position.set(x,3.46,z);m.rotation.y=-53*rad;
   for(const sign of [-9,9]){
     const [x,z]=move(310,549,sign,11.08,53);
     const red=place(new T.PlaneGeometry(2.68,4.37),new T.MeshStandardMaterial({color:0xea4234,emissive:0x7e1008}),'校门红牌',false);
     red.position.set(x,3.58,z);red.rotation.y=-53*rad;
   }
 }
 // A tighter frustum uses the same 3072px shadow atlas for the path.
 const atlas=sun.shadow.camera;
 const original={target:sun.target.position.clone(),normal:sun.shadow.normalBias,
   frustum:{left:atlas.left,right:atlas.right,top:atlas.top,bottom:atlas.bottom}};
 function shadows(on){
   const direction=sun.position.clone().sub(sun.target.position);
   sun.target.position.copy(original.target);
   if(on){
     const item=gardenViews[focusGarden];
     if(item)sun.target.position.set(item[1],5,item[2]);
     else if(tripZone)sun.target.position.set(410,7,334);
     else sun.target.position.set(318,5,509);
   }
   sun.position.copy(sun.target.position).add(direction);
   sun.shadow.normalBias=on?.064:original.normal;
   const span=focusGarden&&focusGarden!=='stadium'?76:tripZone===2?50:tripZone===1?109:149;
   Object.assign(atlas,on?{left:-span,right:span,top:span,bottom:-span}:original.frustum);
   atlas.updateProjectionMatrix();renderer.shadowMap.needsUpdate=true;
 }
 // In the 2018 bend photo, residences are visible above the far tree line.
 // These distant masses are estimates, visible only in the detail layer.
 function skyline(){
   const addresses=[[-164,-238,52,7],[-109,-243,49,6],[-66,-257,36,9],[-28,-222,34,6],
     [15,-236,47,8],[67,-224,44,7],[118,-236,53,9],[175,-247,45,7],[220,-239,40,8]];
   const trim=new T.MeshLambertMaterial({color:0xbebcb2});
   for(const [u,v,w,f] of addresses){
     const h=f*5.85,angle=14+rand()*11-5;
     const [x,z]=move(296,336,u,v,14);
     const cols=Math.floor(w/5);
     const map=paint(64*cols,72*f,c=>{
       c.fillStyle=['#c7c0af','#d7d4c6','#bbb9ad','#cfb9a4'][f%4];c.fillRect(0,0,64*cols,72*f);
       for(let j=0;j<f;j++){
         c.fillStyle='#292c3326';c.fillRect(0,72*j,64*cols,7);
         for(let i=0;i<cols;i++){
           const a=64*i,b=72*j;
           if(i%4===1){c.fillStyle='#646b69';c.fillRect(a,b,56,72)}
           c.fillStyle='#e5e1dc';c.fillRect(a+8,b+12,42,37);
           c.fillStyle=['#536061','#29373a','#708183','#394a50'][Math.floor(rand()*4)];
           c.fillRect(a+10,b+14,17,33);c.fillRect(a+30,b+14,18,33);
           if(rand()>.49){c.fillStyle='#aca89d';c.fillRect(a+34,b+53,23,14);c.fillStyle='#5b6567';c.fillRect(a+38,b+55,9,9)}
           if(i%4===1){c.fillStyle='#d5cfbf';c.fillRect(a,b+48,56,22)}
         }
       }
     });
     const obj=place(new T.BoxGeometry(w,h,22),new T.MeshLambertMaterial({map}),
       '北侧校外楼群 · 推估',false);
     obj.position.set(x,h/2-1,z);obj.rotation.y=-angle*rad;
     const roof=place(new T.BoxGeometry(w+.9,1.05,22.8),trim,'楼顶挑檐',false);
     roof.position.set(x,h-.5,z);roof.rotation.y=-angle*rad;
     const lift=place(new T.BoxGeometry(8,4,11),trim,'屋顶楼梯间',false);
     lift.position.set(x+w*.17,h+1,z);lift.rotation.y=-angle*rad;
   }
 }
 const memory=el('laneMemory'),natural=el('laneNatural');
 const oldHemi=hemi.color.clone(),oldGround=hemi.groundColor.clone(),oldBounce=bounce.intensity;
 window.walkDaylight=()=>{
   const lit=walkMix.value;
   const [,dir,tone,power,fill]=presetsSun[sunIndex];
   const v=lit&&sunIndex===0?[-815,652,188]:dir;
   sun.position.copy(sun.target.position).add(new T.Vector3(...v));
   sun.color.set(lit?[0xffebcb,0xffd8ab,0xfff4e2,0xe7efff,0xffb472,0xe2efff,0xaec4f4][sunIndex]:tone);
   sun.intensity=lit?[3.4,3.41,3.06,.45,4.34,.84,.31][sunIndex]:power;
   hemi.intensity=lit?[1.48,1.46,1.55,2.32,1.33,2.09,.44][sunIndex]:fill;
   hemi.color.copy(oldHemi);hemi.groundColor.copy(oldGround);
   if(lit){hemi.color.set(0xdceeff);hemi.groundColor.set(0xcbb9a0)}
   if(lit&&sunIndex===4){
      hemi.color.set(0xc2daff);hemi.groundColor.set(0xe1baa4);
    }
    if(sunIndex===6){hemi.color.set(0x86a7db);hemi.groundColor.set(0x676682)}
    bounce.intensity=sunIndex===6?.055:lit?(sunIndex===4?.31:.43):oldBounce;
    window.campusNPC?.walkPair(!!walkMix.value,sunIndex===4);
    window.campusWeather.sync();
   renderer.shadowMap.needsUpdate=true;
 };
 function updateTone(){
   memory.setAttribute('aria-pressed',String(walkCamera.memory));
   natural.setAttribute('aria-pressed',String(!walkCamera.memory));
 }
 function chooseTone(on){
   walkCamera.memory=on;updateTone();draw();
 }
 natural.onclick=()=>chooseTone(false);
 memory.onclick=()=>chooseTone(true);
 updateTone();
 function enable(on){
   if(on&&!group.parent){
     greenery(unpack());notices();marks();
     for(const fn of [stoneFace,streetSigns,skyline,drift])decorate(fn);
     scene.add(group);
     if(decorations.length)requestAnimationFrame(nextDecoration);
   }
   group.visible=on;walkMix.value=on?1:0;
   for(const part of scene.children)if(part.name.startsWith('旧校道 · '))part.visible=!on;
   window.walkFoliage(on);shadows(on);
   memory.disabled=natural.disabled=!on&&guide.classList.contains('routeMode');
   if(!on)walkCamera.release();
   window.walkDaylight();refreshShade?.();
 }
 const guide=el('campusGuide'),swap=el('laneSwap');
 let focusGarden='',tripZone=0;
 const locations=el('gardenLocations');
 for(const [id,[text]] of Object.entries(gardenViews)){
   const button=document.createElement('button');
   button.dataset.map=id;button.textContent=text;locations.appendChild(button);
   el(id).addEventListener('click',()=>{
     if(!guide.classList.contains('routeMode'))return;
     focusGarden=id;shadows(!!walkMix.value);
   },true);
 }
 function showGarden(on){
   resetTour();guide.classList.toggle('gardenMode',on);
   el('lanePlaces').textContent=on?'回校道':'看园林';
   if(on){if(!walkMix.value)toggle(true,false);el('bronze').click()}
   else{focusGarden='';shadows(!!walkMix.value);el('laneway').click()}
 }
 el('lanePlaces').onclick=()=>showGarden(!guide.classList.contains('gardenMode'));
 const views={stone:[308,546,-.84,-.036,85],boards:[347,494,-1.85,-.031,85],
   laneway:[354,441,-.409,-.003,65]};
 // A guided camera in the existing overview. Never relocates a pupil or edits collisions.

 const play=el('lanePlay'),progress=el('laneTime');
 let frame=0,then=0,elapsed=0;
 const duration=campusTrip.duration;
 function pause(){
   cancelAnimationFrame(frame);frame=0;then=0;guide.classList.remove('lanePlaying');
   play.textContent=elapsed>0&&elapsed<duration?'继续走':elapsed>=duration?'再走一遍':'走到教室';
 }
 function seek(){
   if(!group.visible)toggle(true,false);
   const t=elapsed/duration;
   for(const id in presets)el(id).classList.toggle('on',id==='journey');
   campusTrip.seek(t,guide.classList.contains('lanePlaying'));
   const zone=t<.55?0:t<.79?1:2;
   if(zone!==tripZone){tripZone=zone;shadows(!!walkMix.value)}
   progress.value=Math.round(t*1000);
   draw();
 }
 function advance(now){
   if(document.hidden||!guide.offsetWidth){pause();return}
   if(then)elapsed=Math.min(duration,elapsed+Math.min(now-then,160));
   then=now;seek();
   if(elapsed>=duration){pause();return}
   frame=requestAnimationFrame(advance);
 }
 play.onclick=()=>{
   if(frame)return pause();
   if(elapsed>=duration)elapsed=0;
   guide.classList.add('lanePlaying');play.textContent='暂停';frame=requestAnimationFrame(advance);
 };
 progress.oninput=()=>{elapsed=duration*Number(progress.value)/1000;pause();seek()};
 function resetTour(){
   elapsed=0;progress.value=0;pause();tripZone=0;
   el('tripClock').textContent='老校门  0:00 / 2:13';
   for(const b of el('tripStops').children)b.setAttribute('aria-pressed','false');
   if(!focusGarden)shadows(!!walkMix.value);
 }
 for(const [value,title] of campusTrip.stages){
   const button=document.createElement('button');button.textContent=title;button.dataset.stage=title;
   button.onclick=()=>{progress.value=value;progress.oninput()};
   el('tripStops').appendChild(button);
 }
 el('tripLaunch').onclick=()=>{enterWalk(false,false,true);seek()};
 function visitLife(id){
   pause();
   if(!group.visible)toggle(true,false);
   if(!window.campusNPC.root.visible)el('crowdSwitch').click();
   tripZone=id==='game'?0:2;shadows(true);
   if(sunIndex!==4)setLight(4);
   for(const key in presets)el(key).classList.toggle('on',key==='life');
   window.campusLife.focus(id);window.tripFoley?.mix();draw();
 }
 el('lifeLaunch').onclick=()=>visitLife('wait');
 for(const b of el('lifeShots').querySelectorAll('[data-life]'))b.onclick=()=>visitLife(b.dataset.life);
 el('lifeReturn').onclick=()=>{seek();window.tripFoley?.mix()};

 for(const n of guide.querySelectorAll('#lanePanel [data-map],#laneExit'))n.addEventListener('click',resetTour);
 for(const n of [el('tools'),el('photos')])n.addEventListener('click',pause);
 for(const evt of ['pointerdown','wheel'])canvas.addEventListener(evt,()=>{if(frame)pause()},{passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 // A clean frame for watching or taking a screenshot. Click the scene to restore.
 function clean(on){
   guide.classList.toggle('laneClean',on);
   if(on)document.activeElement?.blur();
 }
 el('laneClean').onclick=()=>clean(true);
 canvas.addEventListener('click',()=>{if(guide.classList.contains('laneClean'))clean(false)});
 document.addEventListener('keydown',e=>{
   if(!guide.classList.contains('routeMode')||!guide.offsetWidth||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
   if(e.code==='KeyH')clean(!guide.classList.contains('laneClean'));
   if(e.key==='Escape')clean(false);
 });
 const old={};
 function toggle(on,redraw=true){
   enable(on);swap.textContent=on?'看原版':'看写实版';
   swap.setAttribute('aria-pressed',String(!on));if(redraw)draw();
 }
 window.clockWalk={
   open(){enterWalk(false,false,true)},
   prepare(){pause();if(!group.visible)toggle(true,false)},
   region(n){if(tripZone!==n){tripZone=n;shadows(true)}},
   back(){seek()}
 };
 let entryLight=0;
 el('homeward').addEventListener('click',()=>{
    if(!group.visible)toggle(true,false);
    if(sunIndex!==4)setLight(4);
    window.campusNPC?.restart();
 },true);
 function enterWalk(garden,evening=false,trip=false){
   entryLight=sunIndex;
   for(const k in views){old[k]=presets[k];presets[k]=views[k]}
   Object.assign(closeViews,{stone:[5.16,47,1.42],boards:[5.0,52,1.4],laneway:[3.71,46,1.29]});
   guide.classList.add('routeMode');window.campusWeather.enter();toggle(true,false);
   if(garden)showGarden(true);else if(!trip)el(evening?'homeward':'laneway').click();
 }
 let firstDusk=['#afterSchool','#schoolmates'].includes(location.hash);
 el('laneLaunch').onclick=()=>{enterWalk(false,firstDusk);firstDusk=false};
 el('gardenLaunch').onclick=()=>enterWalk(true);
 el('laneExit').onclick=()=>{
   clean(false);focusGarden='';guide.classList.remove('routeMode','gardenMode');el('lanePlaces').textContent='看园林';toggle(false,false);
   if(sunIndex>=4)setLight(entryLight);window.campusWeather.leave();
   for(const k in old){presets[k]=old[k];delete closeViews[k]}
   el('all').click();
 };
 swap.onclick=()=>toggle(!group.visible);
})();

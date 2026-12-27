const T=THREE, el=id=>document.getElementById(id), canvas=el('view'),scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,1,5200);
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});canvas.appendChild(renderer.domElement);renderer.setPixelRatio(Math.min(1.5,devicePixelRatio));renderer.setClearColor(0xe4ecec);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
const sun=new T.DirectionalLight(0xffefdc,2.12);sun.position.set(60,680,855);sun.target.position.set(455,0,463);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-510,right:510,bottom:-470,top:470,near:20,far:1450});sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(3072,3072);sun.shadow.bias=-.00025;sun.shadow.normalBias=.23;
scene.add(sun,sun.target,new T.HemisphereLight(0xf4f7ff,0xd4caba,1.63));
const rad=Math.PI/180,C=Math.cos,S=Math.sin,parts={},cache={},cube=new T.BoxGeometry(1,1,1).toNonIndexed(),ball=new T.IcosahedronGeometry(1,1),cyl=new T.CylinderGeometry(1,1,1,24).toNonIndexed();
let active,seed=581;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function layer(name){active=parts[name]??={name,p:[],n:[],c:[]}}
function paint(col){return cache[col]??=new T.Color(col)}
function stamp(g,x,z,y,w,d,h,a,col){let k=paint(col),p=g.attributes.position.array,n=g.attributes.normal.array,cs=C(a*rad),sn=S(a*rad),o=active;
 for(let i=0;i<p.length;i+=3){let u=p[i]*w,v=p[i+2]*d; o.p.push(x+u*cs-v*sn,y+p[i+1]*h,z+u*sn+v*cs);o.n.push(n[i]*cs-n[i+2]*sn,n[i+1],n[i]*sn+n[i+2]*cs);o.c.push(k.r,k.g,k.b)}}
function box(x,z,w,d,h,col,a=0,y=0){stamp(cube,x,z,y+h/2,w,d,h,a,col)}
function disk(x,z,r,h,col,y=0){stamp(cyl,x,z,y+h/2,r,r,h,0,col)}
function move(x,z,u,v,a){return [x+u*C(a*rad)-v*S(a*rad),z+v*C(a*rad)+u*S(a*rad)]}
function axis(x,z,a){return (u,v,w,d,h,col,y=0)=>box(...move(x,z,u,v,a),w,d,h,col,a,y)}
function shape(points,h,col,y=0){let sh=new T.Shape(points.map(q=>new T.Vector2(q[0],-q[1])));let geo=new T.ExtrudeGeometry(sh,{depth:h,bevelEnabled:false}).rotateX(-Math.PI/2);stamp(geo,0,0,y,1,1,1,0,col)}
// One physical slab per playing surface. Colour, photos and markings share its Y.
const sportY=.72,gymY=1.54,roadStripes=[];
const flatRect=new T.PlaneGeometry().rotateX(-Math.PI/2).toNonIndexed();
const flatCircle=new T.CircleGeometry(1,128).rotateX(-Math.PI/2).toNonIndexed();
function groundPaint(mesh,order){
 mesh.userData.groundPaint=true;
 mesh.castShadow=false;
 mesh.renderOrder=order;
 Object.assign(mesh.material,{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,depthWrite:false});
}
function decal(g,x,z,w,d,col,a,y,order=6){
 const prev=active;
 layer('地面涂绘 '+order);
 active.paintOrder=order;
 stamp(g,x,z,y,w,d,1,a,col);
 active=prev;
}
function paintAxis(x,z,a,y=sportY){
 return (u,v,w,d,col,order)=>decal(flatRect,...move(x,z,u,v,a),w,d,col,a,y,order);
}
function stadium(x,z,L,W,a,base,inner,colour){
 const D=(L-W)/2,points=[];
 for(const s of [-1,1])for(let i=0;i<=96;i++){
   const t=Math.PI*(i/96-.5);
   points.push(move(x,z,s*(D+W/2*C(t)),s*W/2*S(t),a));
 }
 active.floorOnly=true;
 shape(points,sportY-.24,base,.24);
 paintAxis(x,z,a)(0,0,D*2,inner,colour,1);
 for(const s of [-1,1])decal(flatCircle,...move(x,z,s*D,0,a),inner/2,inner/2,colour,0,sportY,1);
}
function line(x,z,X,Z,w,col,h=.1,y=.24){box((x+X)/2,(z+Z)/2,Math.hypot(X-x,Z-z),w,h,col,Math.atan2(Z-z,X-x)/rad,y)}
let B=[];
function building(x,z,w,d,f,a,kind=0){
 const p=axis(x,z,a),h=f*6.05,wide=w>=55, gym=kind===2&&w>55,roof=kind==2?'#88adc6':kind===3?'#999287':'#878582',
 wall=[x<530?'#eeeef0':'#f5ebd9','#e3b998','#e9ecdf','#e5d9c7'][kind],trim=[x<530?'#d7d9d5':'#c47859','#b66543','#447497','#9b7d61'][kind],
 glass=['#4b6574','#597685','#446888','#4b6a79'][kind];
 layer((x>530?'树德':'一中')+' · 建筑 '+String(B.length+1).padStart(2,'0'));
 p(0,0,w+2.6,d+2.6,.5,'#b1ada0',.26);p(0,0,w,d,h,wall,.5);p(0,0,w+.8,d+.8,1.25,'#988e80',.55);
 if(gym){
  for(let v of [-1,1]){
   p(0,v*d/2,w-3,.6,6,glass,8);p(v*w/2,0,.6,d-3,6,glass,8);
   for(let u=-w/2+3;u<w/2;u+=5)p(u,v*d/2,1.15,1.45,h,wall,.55)
   for(let u=-d/2+3;u<d/2;u+=5)p(v*w/2,u,1.45,1.15,h,wall,.55)
  }
  p(0,0,w+2,d+2,1.7,'#e0e7e6',h+.5);
  for(let i=-17;i<=17;i++){let sy=(1-i*i/320)*3.6;p(i*((w+2)/35),0,(w+2)/35+.02,d+1.6,sy+.35,(i%5===0?'#bdcedb':x<300?'#557faf':'#94bcd4'),h+2)}
 }else{
  let bays=Math.max(3,Math.round((w-2)/7.4)),gap=(w-2)/bays;
  for(let dir of [-1,1]){
   const side=dir*d/2,bal=(dir===-1&&wide)||(dir===1&&x===467);
   for(let i=0;i<f;i++){
    const y=i*6.05;
    p(0,side,w-2.4,.51,3.5,glass,y+2.35);
    p(0,side,w-2.1,.6,.24,'#bed2d6',y+4.92);
    p(0,side,w-1.45,.66,.32,trim,y+1.95);
    p(0,side+dir*.2,w+1,bal?5.4:1.55,.46,'#f9f5e7',y+1.77);
    if(bal){p(0,side+dir*2.77,w,.32,1.23,'#dccdbc',y+1.69);p(0,side+dir*2.77,w+.5,.5,.25,trim,y+2.9)}
    if(d>12){for(let j of [-1,1])p(dir*w/2,j*d*.23,.5,Math.min(4.4,d*.18),3.4,glass,y+2.32)}
   }
   for(let j=0;j<=bays;j++){
    let u=(j-bays/2)*gap;
    p(u,side+dir*.18,j%3?.94:1.58,1.2,h-.45,j%3?wall:(x===467||x===441||x===613?wall:trim),.9);
    if(bal&&j%2===0)p(u,side+dir*2.77,.79,.7,h,'#eee6d8',.65);
    if(j<bays)p(u+gap/2,side,.2,.64,h-.7,'#dce5df',1.18)
   }
  }
  p(0,0,w+1.4,d+1.8,.7,trim,h+.47);p(0,0,w+2,d+2.1,.72,'#f8f1e6',h+1.17);
  p(0,0,w-.65,d-.65,.29,roof,h+1.89);
  if(kind===2){for(let v=-w/2+1;v<w/2;v+=3)p(v,0,.26,d-.5,.24,'#cddce6',h+2.18)}
  else{
   for(let dir of [-1,1]){p(0,dir*d/2,w+.65,.55,.82,'#e8dfd0',h+1.9);p(dir*w/2,0,.55,d,.82,'#e8dfd0',h+1.9)}
   if(wide){
    let count=w>105?2:1;
    for(let i=0;i<count;i++){let xx=count===1?-w*.26:w*(i===0?-.31:.31);
     p(xx,d*.16,9,9,3.6,wall,h+2.17);p(xx,d*.16,10,9.8,.55,'#d3caba',h+5.75);
     p(xx,d/2+.58,9.2,1.5,h+.1,wall,.78);
     p(xx,d/2+1.47,5.3,.5,h-2.6,glass,1.91);
     for(let j=0;j<f;j++)p(xx,d/2+1.55,5.6,.8,.66,wall,1.85+j*6.05);
     p(xx,d/2+2.7,11,5.2,.68,trim,6.08);
     for(let j=0;j<3;j++)p(xx,d/2+4.45-j*.42,11-j*.5,4-j*.62,.37,'#e2ded4',.6+j*.36)
    }
    for(let j=1;j<Math.floor(w/13);j++)p(-w/2+j*13,-d*.22,.22,d*.45,.08,'#b1aaa0',h+2.2)
   }
  }
 }
 B.push({x,z,w,d,f,a,kind,h})
}

layer('底座');let outline=[[78,254],[266,129],[397,156],[435,241],[564,279],[535,416],[835,483],[764,820],[388,726],[255,653],[157,492],[81,388]];
shape(outline,10,'#93a59e',-10);shape(outline,2,'#c5c7b4',-1.98);
layer('本部 · 场地');
shape([[117,251],[292,157],[419,206],[412,268],[550,302],[508,425],[544,463],[514,641],[356,603],[229,517],[158,462],[179,353]],.22,'#d8d3c7');
stadium(296,336,281,161,104,'#b35b46',135,'#bb6954');
layer('本部 · 楼群');
building(174,306,63,65,3,14,2);building(467,309,126,28,6,13,0);building(441,377,99,23,5,13,0);building(509,356,68,20,5,103,0);building(463,426,47,22,2,103,2);
;{
 // 第二批 A037、A050、B095、B098。以三片球场中心为原点，u 指向六层院楼，v 指向南侧树列。
 const p=axis(399,507,14),pt=(u,v)=>move(399,507,u,v,14);
 const white='#f4f2ec',iv='#e6e7e3',shadow='#b7bdc0',glass='#324955',steel='#68787d';
 const lens=new T.CylinderGeometry(1,1,1,20).rotateZ(Math.PI/2).toNonIndexed();
 const slope=new T.BoxGeometry(8.35,.64,3.6).rotateZ(.397).toNonIndexed();
 const slope2=new T.BoxGeometry(8.35,.64,3.6).rotateZ(-.397).toNonIndexed();
 function wing(u,v,w,d,n,angle,side,round){
   const [x,z]=pt(u,v),q=axis(x,z,angle),h=n*6.05;
   B.push({x,z,w,d,f:n,a:angle,kind:0,h});
   q(0,-2*side,w,d-4,h,iv,.56);
   for(let j=0;j<n;j++){
     const y=.58+6.05*j;
     q(0,(d/2-2)*side,w+1,5,.47,white,y);
     if(j) q(0,(d/2+.28)*side,w+.5,.54,1.72,white,y+.29);
     const count=Math.round(w/5.2),step=(w-2)/count;
     for(let k=0;k<count;k++){
       let a=(k-(count-1)/2)*step;
       if(round&&Math.abs(a)<6.8)continue;
       q(a,(d/2-4)*side,3.5,.27,3.4,glass,y+1.93);
       q(a,(d/2-3.82)*side,.18,.16,3.46,iv,y+1.93);
       q(a,-d/2*side,3.36,.3,3.28,glass,y+1.91);
       q(a,-(d/2+.18)*side,.17,.2,3.3,white,y+1.91);
     }
     for(let k=0;k<=Math.round(w/11);k++){
       let a=(k/Math.round(w/11)-.5)*(w-1);
       q(a,(d/2-.36)*side,1.03,.95,6.06,white,y);
     }
   }
   q(0,0,w+1.5,d+1.6,.7,white,h+.56);
   q(0,0,w+.6,d+.7,.26,'#868788',h+1.26);
   q(0,side*d/2,w+1,.68,1.33,white,h+1.14);
 }
 layer('一中 · 篮球场三层外廊');
 wing(-7,-61,84,21,3,14,1,false);
 layer('一中 · 六层回廊与圆窗');
 wing(79,-58.5,88,24,6,14,1,false);
 wing(111,-15.3,63,25,6,104,1,true);
 wing(94,24,56,18,6,14,-1,false);
 p(100,-11,6,12.5,37.5,white,.56);
 for(let k=1;k<6;k++)for(let v of [-14,-8]){
   const y=4.4+k*6.05;
   stamp(lens,...pt(96.9,v),y,.4,1.31,1.31,14,shadow);
   stamp(lens,...pt(96.63,v),y,.23,1.12,1.12,14,'#233941');
 }
 // 朝西的黑色显示屏和下方公告窗。
 p(65.8,24,1.2,18.6,37.7,'#f3e4dc',.5);
 p(60.8,24,10.2,19,6.7,'#e0c2bc',.52);
 p(60.8,24,11,19.6,.6,'#ae897f',7.16);
 for(let v of [18,30])p(60,v,.65,.62,4,steel,7);
 for(let u of [-43,-31,-19,-7,5,17,29])p(u,-61,.67,21,.42,'#45454a',19.68);
 for(let j=0;j<0;j++){
   const q=axis(...pt(...[[79,-58.5],[111,-15.3],[94,24]][j]),j===1?104:14);
   let w=[87,62,54][j],d=[19,20,17][j];
   q(0,0,w,d,.45,'#4b5667',38.6);
   for(let u=-w/2;u<=w/2;u+=3.9)q(u,0,.17,d,.1,'#97a4b0',39.06);
   for(let v=-d/2;v<=d/2;v+=4)q(0,v,w,.17,.1,'#acb7bf',39.06);
 }
 p(60,24,.68,17.8,8.5,steel,8.5);
 p(59.6,24,.26,17,7.8,'#202a34',8.85);
 p(59,24,3.9,19,.7,white,7.3);
 // 转角楼梯的半层平台和交错梯段。
 layer('一中 · 折返楼梯塔');
 const to=(u,v,w,d,h,c,y)=>p(u-10,v-3.6,w,d,h,c,y);
 for(let u of [69,80.2])for(let v of [-42,-33.6])to(u,v,.91,.92,38,white,.5);
 for(let k=0;k<6;k++){
   const y=.65+k*6.05;
   disk(...pt(59.7,-41.5),3.24,1.88,white,y);
   for(let i of [-1,1])disk(...pt(58,-41.5+i*2.28),.35,6.08,white,y);
   to(69.8,-37.9,3.4,9.5,.6,iv,y);
   to(79.5,-37.9,3.4,9.5,.6,iv,y+3.02);
   to(68.2,-37.9,.63,9.5,1.84,white,y+.25);
   to(80.8,-37.9,.6,9.5,1.84,white,y+3.23);
   stamp(slope,...pt(64.55,-3.6-39.84),y+1.82,1,1,1,14,iv);
   stamp(slope2,...pt(64.55,-3.6-35.87),y+4.83,1,1,1,14,white);
   stamp(slope2,...pt(64.55,-3.6-34.13),y+5.60,1,.97,.13,14,white);
 }
 to(74.6,-38,14,11,.75,white,38.42);
 // 近端宣传栏与低矮栏杆，保留侧边进出空隙。
 layer('一中 · 球场边栏与告示栏');
 p(-6,-42,98,13,.32,'#7e858c',.29);
 p(59,0,11,70,.32,'#7e858c',.29);
 for(let v of [-34.5,34.5]){
   for(let k=-12;k<=12;k++)p(4*k,v,.18,.18,2.1,steel,.62);
   for(let h of [1.18,2.55])p(0,v,96,.16,.16,steel,h);
 }
 for(let u=-48;u<=48;u+=1.25)p(u,-34.5,.12,.1,1.94,steel,.69);
 for(let v=-33;v<14;v+=1.27)p(53,v,.15,.16,3.3,steel,.69);
 for(let y of [1,3.8])p(53,-10,.14,48,.14,steel,y);
 for(let u of [-31,0,32]){
   p(u,37.3,.33,.33,10.7,white,.78);
   p(u,37.3,6.8,.32,.35,white,11.35);
   for(let i of [-1,1])p(u+i*3.14,37.3,1.98,.78,.44,iv,11.52);
 }
 for(let v of [-26,-13,0,13,26]){
   for(let t of [-4.7,4.7])p(-54,v+t,.48,.48,4.2,steel,.52);
   p(-54,v,.6,10.57,3.4,'#75858a',1.6);
   p(-54.35,v,.22,9.8,2.95,'#e8e2d2',1.82);
   p(-54.49,v,.17,9.7,.51,v===0?'#477592':'#9b4847',4.17);
   p(-54,v,2.4,11.7,.34,iv,5.1);
 }
}
function courtTrees(){
 const p=axis(399,507,14),pt=(u,v)=>move(399,507,u,v,14);
 layer('一中 · 球场银杏与绿篱');
 for(const v of [-36.1,38.6]){
   for(let u of [-34,0,34])p(u,v,29,2.8,.49,'#83905c',.54);
   for(let j=-4;j<=4;j++){
     let [x,z]=pt(12*j,v);
     disk(x,z,.37,9.9,'#7a684f',.91);
     plant(x,z,3.33+.43*S(j*11),.25,.62);for(let k=0;k<0;k++)stamp(ball,x,z,7.85+k*2.1,1.74-k*.14,1.82-k*.12,2.25,k*31,k===2?'#889a55':k?'#6f893c':'#69864b');
   }
 }
 
 for(let v of [-29,-21,-13,-5,3,11])tree(...pt(85,v),4.25);
 for(let u=-47;u<=33;u+=3.4)if(Math.abs(u+29)>2)stamp(ball,...pt(u,-48.3),1.84,1.94,1.48,1.31,24,'#64824d');
}





layer('本部 · 球场');active.floorOnly=true;
box(399,507,105,68,sportY-.32,'#b37255',14,.32);
for(let i=-1;i<=1;i++){
 const p=paintAxis(...move(399,507,i*33,0,14),14);
 p(0,0,29,58,'#f4e2c5',2);
 p(0,0,28,57,'#609686',3);
 p(0,0,28,.5,'#fbefd5',4);
 for(const s of [-1,1])p(0,s*23,10,10,'#c78062',4);
}
layer('初中 · 运动场');shape([[536,477],[784,533],[799,573],[751,767],[527,703],[511,599]],.22,'#c9c5b9');
stadium(622,630,155,84,13,'#b15440',65,'#84a766');
box(...move(622,630,-9,-41.7,13),199,10,sportY-.26,'#b15440',13,.26);
layer('初中 · 楼群');
building(562,501,51,22,3,13,0);building(704,560,101,20,6,13,0);building(664,568,38,20,6,103,0);building(742,586,39,18,6,103,0);gymRoof();southernBlock();building(667,756,110,23,3,13,3);building(787,588,80,19,4,106,3);
layer('绿地与步道');box(445,588,164,47,.38,'#91aa74',13,.3);box(432,415,49,24,.34,'#84a878',13,.3);
// All three layers of the freestanding athletics sign share the same rotation.
const fieldSignAngle=67;
const walkTrees=/*walk-trees*/[], walkMix={value:0},walkLeafTips=[];
const isWalkTree=(x,z)=>walkTrees.some(([a,b])=>Math.hypot(x-a,z-b)<.17);
const treeOrigins=[],leafPositions=[];const leafCluster=new T.IcosahedronGeometry(1,1);
const branchGeo=new T.CylinderGeometry(.64,1,1,6).toNonIndexed();
// Keep the trunks in the collision mesh. Group crown instances by neighbourhood
// so the camera can reject entire blocks and reuse the two shared leaf meshes.
const canopyCells=new Map();
function recordCrown(x,y,z,rx,ry,rz,colour,light,onWalk){
 const key=Math.floor(x/56)+','+Math.floor(z/56)+','+onWalk;
 let cell=canopyCells.get(key);
 if(!cell)canopyCells.set(key,cell={onWalk,clusters:[]});
 cell.clusters.push([x,y,z,rx,ry,rz,colour,light]);
}
// Only offline tools expand instance transforms into individual vertices.
function expandCanopy(mesh){
 const {position,normal,color}=mesh.userData.crown.near.attributes;
 const n=position.count*mesh.count;
 const g=new T.BufferGeometry(),v=new T.Vector3(),c=new T.Color();
 for(const key of ['position','normal','color'])g.setAttribute(key,new T.BufferAttribute(new Float32Array(n*3),3));
 const a=g.attributes,matrix=new T.Matrix4(),rotation=new T.Matrix3();
 for(let i=0;i<mesh.count;i++){
   mesh.getMatrixAt(i,matrix);mesh.getColorAt(i,c);
   rotation.getNormalMatrix(matrix);
   for(let j=0;j<position.count;j++){
     const k=i*position.count+j;
     v.fromBufferAttribute(position,j).applyMatrix4(matrix);
     a.position.setXYZ(k,v.x,v.y,v.z);
     v.fromBufferAttribute(normal,j).applyNormalMatrix(rotation);
     a.normal.setXYZ(k,v.x,v.y,v.z);
     a.color.setXYZ(k,c.r*color.getX(j),c.g*color.getY(j),c.b*color.getZ(j));
   }
 }
 return g;
}
function buildCanopies(){
 const far=new T.IcosahedronGeometry(1,0),near=leafCluster;
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:1});
 for(const g of [near,far]){
   const v=g.attributes.position,col=[];
   for(let i=0;i<v.count;i++){
     const x=v.getX(i),y=v.getY(i),z=v.getZ(i);
     const t=.99+.11*S(13.5*x+25*z+9.6*y);
     v.setXYZ(i,t*x,t*y,t*z);
     const shade=.71+.41*y+.08*S(31*x+23*z);
     col.push(shade,shade,shade);
   }
   g.setAttribute('color',new T.Float32BufferAttribute(col,3));
 }
 const matrix=new T.Matrix4(),colour=new T.Color();
 for(const cell of canopyCells.values()){
   const mesh=new T.InstancedMesh(far,mat,cell.clusters.length);
   let i=0;
   for(const [x,y,z,w,h,d,c,l] of cell.clusters){
     mesh.setMatrixAt(i,matrix.makeScale(w,h,d).setPosition(x,y,z));
     mesh.setColorAt(i++,colour.copy(c).multiplyScalar(l));
   }
   mesh.name=(cell.onWalk?'旧校道':'校园绿化')+' · 分区树冠';
   mesh.castShadow=mesh.receiveShadow=true;
   mesh.userData.crown={near,far};
   mesh.computeBoundingSphere();mesh.boundingSphere.radius+=2;
   scene.add(mesh);
 }
 canopyCells.clear();
}
let fseed=7141;
function rng(){fseed=fseed*16807%2147483647;return fseed/2147483647}
function plant(x,z,r,k,d){treeOrigins.push([x,z,r]);
 const storePart=active,onWalk=isWalkTree(x,z);layer(onWalk?'旧校道 · 树冠和树干':'校园绿化 · 树冠和树干');
 const v=r*(.78+.28*k),h=r*(.92+.34*d)+4.4;
 const trunk=0x635343;
 stamp(branchGeo,x,z,h*.42,.335+r*.022,.335+r*.022,h*.84,k*130,trunk);
 const variant=[0x6b863f,0x496936,0x788944,0x4f783c,0x446d48,0x567943][Math.floor(d*5.99)];
 const tint=new T.Color(variant);
 const woody=new T.Vector3(0,1,0),q=new T.Quaternion(),temp=new T.Vector3();
 let sign=0;
 function bough(x1,y1,z1,x2,y2,z2,th){
  let v=new T.Vector3(x2-x1,y2-y1,z2-z1),l=v.length();q.setFromUnitVectors(woody,v.normalize());
  const pos=branchGeo.attributes.position.array,n=branchGeo.attributes.normal.array;
  for(let j=0;j<pos.length;j+=3){temp.set(pos[j]*th,pos[j+1]*l,pos[j+2]*th).applyQuaternion(q);
    active.p.push((x1+x2)*.5+temp.x,(y1+y2)*.5+temp.y,(z1+z2)*.5+temp.z);
    temp.fromArray(n,j).applyQuaternion(q);active.n.push(temp.x,temp.y,temp.z);active.c.push(.102,.062,.033)}
 }
 for(let j=0;j<6;j++){
  let phi=j*2.4+k*12,dx=v*.57*C(phi),dz=v*.57*S(phi);
  bough(x,h*(.36+.22*rng()),z,x+dx,h+v*(rng()-.7),z+dz,.25)
 }
 const p=leafCluster.attributes.position.array;
 for(let j=0;j<15;j++){
  let phi=j*2.399+6*d,ax=j===0?0:(j<=9?.6:.36),u=ax*v*C(phi),w=ax*v*S(phi),b=(j===0?.11:(j<=9?-.23:.35))+.43*rng();
  const rr=v*(j===0?.74:.33+.2*rng()),hh=rr*(.74+.55*rng()),stretch=.8+rng()*.37;
  leafPositions.push([x+u,h+b*v,z+w,rr,hh,stretch,onWalk]);const lum=(.82+.42*rng())*(1+b*.36);
  recordCrown(x+u,h+b*v,z+w,rr*.76,hh*.76,rr*.76*stretch,tint,lum,onWalk);
  // Preserve the old seeded layout after replacing per-vertex colour noise.
  for(let n=0;n<p.length;n+=3)rng();
 }
 active=storePart
}

function tree(x,z,r){if(z>477&&z<497&&x>266&&x<290)return;if(x<375&&z>400&&z<477){let dx=x-281, dz=z-394, dd=Math.hypot(dx,dz);if(dd<82)return}if(x>508&&x<710&&z>560&&z<695){let u=(x-622)*.974+(z-630)*.225,v=-(x-622)*.225+(z-630)*.974;if(Math.hypot(Math.max(0,Math.abs(u)-36),v)<43||v<0&&v>-49)return}let k=rand(),d=rand();plant(x,z,r,k,d)}
for(let [x,z,X,Z,n] of [[385,394,450,410,8],[368,423,440,441,8],[234,481,294,491,7],[360,555,433,571,9],[378,591,502,620,10],[548,662,683,693,12],[552,479,676,506,12],[730,724,749,728,3],[268,186,341,180,8],[139,384,153,448,7]])for(let j=0;j<n;j++)tree(x+(X-x)*j/n+rand()*3,z+(Z-z)*j/n+rand()*3,4.4+rand()*4.8);
function stripe(x,z,L,W,a,y,c1,c2){
 let p=paintAxis(x,z,a,y),N=x===296?24:14;
 for(let k=0;k<N;k++)p(-L/2+(k+.5)*L/N,0,L/N+.03,W,k%2?c1:c2,2)
}
function track(x,z,A,R,n,step,a,y){
 let p=paintAxis(x,z,a,y),col='#efdcc8';
 for(let j=0;j<=n;j++){
  let r=R-j*step;for(let s of [-1,1]){
  p(0,s*r,A,.34,col);
  for(let i=0;i<40;i++){
   let a1=-1.570796+Math.PI*(i+.5)/40;
   decal(flatRect,...move(x,z,s*(A/2+r*C(a1)),r*S(a1),a),Math.PI*r/40+.03,.34,col,a+90+s*a1/rad,y)
  }}
 }
}
function arc(x,z,r,a,b,y,w=.38,col='#f2eee2',N=36,rim=false){
 for(let i=0;i<N;i++){let t=(a+(b-a)*(i+.5)/N)*rad;const X=x+r*C(t),Z=z+r*S(t),len=r*(b-a)*rad/N+.05;
  if(rim)box(X,Z,len,w,.065,col,90+t/rad,y);
  else decal(flatRect,X,Z,len,w,col,90+t/rad,y);
 }
}

function yxRoundGoal(x,z,a,y,gx,s,span){
  // 以正面门线中心为原点。深度向门外为正，横向为球门宽度。
  const point=(d,u,h)=>{
    const [px,pz]=move(x,z,s*(gx+d),u,a);
    return new T.Vector3(px,y+h,pz);
  };
  const white='#f1f3f1',base='#d6deda',tie='#805741',r=.117,wide=span/2;
  const prev=active;
  layer('一中 · 白色钢管球门');active.obstacleOnly=true;
  function pipe(A,B,radius,color,n=10){
    const P=point(...A),Q=point(...B),vec=Q.clone().sub(P);
    const g=new T.CylinderGeometry(radius,radius,vec.length(),n).toNonIndexed();
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),vec.normalize()));
    P.lerp(Q,.5);
    stamp(g,P.x,P.z,P.y,1,1,1,0,color);g.dispose();
  }
  const beam=4.35+r;
  pipe([0,-wide-r*.8,beam],[0,wide+r*.8,beam],r,white,16);
  pipe([3.36,-wide,.067],[3.36,wide,.067],.05,base);
  for(const sign of [-1,1]){
    const u=sign*wide;
    pipe([0,u,0],[0,u,beam],r,white,16);
    pipe([0,u,.081],[3.39,u,.081],.081,base);
    pipe([0,u,4.08],[1.34,u,4.08],.046,white);
    const chain=[[1.34,4.08],[1.44,4.06],[1.51,4.01],[1.56,3.93],[3.33,.11]];
    for(let i=1;i<chain.length;i++){
      const [a0,h0]=chain[i-1],[a1,h1]=chain[i];
      pipe([a0,u,h0],[a1,u,h1],.046,white);
    }
    pipe([0,u,4.105],[0,u,4.15],r+.006,tie);
    pipe([3.16,u,.081],[3.21,u,.081],.085,tie);
    pipe([0,u,.085],[0,u,.13],r+.007,base);
  }
  active=prev;
  // 一张连续后网，上沿连横梁、底边连地管。两侧网跟随后支架的斜面收口。
  const lines=[];
  function cord(A,B){lines.push(A.x,A.y,A.z,B.x,B.y,B.z)}
  function weave(w,h,fn){
    let last=[];
    for(let j=0;j<=h;j++){
      const row=[];
      for(let i=0;i<=w;i++){
        const q=fn(i/w,j/h);
        if(i)cord(row[i-1],q);
        if(j)cord(last[i],q);
        row.push(q);
      }
      last=row;
    }
  }
  function back(t,u){
    const edge=1-Math.pow(u/wide,2),sag=Math.sin(t*Math.PI)*edge;
    return point(1.46+1.90*t+.23*sag,u,
      4.08-4.01*t-.13*edge*(1-t)-.073*sag);
  }
  weave(58,20,(i,t)=>back(t,span*i-wide));
  weave(58,7,(i,t)=>{
    const u=span*i-wide;
    return point(0,u,beam).lerp(back(0,u),t);
  });
  for(const sign of [-1,1]){
    weave(13,20,(i,t)=>{
      const u=wide*sign;
      return point(0,u,beam+(.067-beam)*t).lerp(back(t,u),i);
    });
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(lines,3));
  const wire=new T.LineSegments(geo,new T.LineBasicMaterial({
    color:0xe5dfcc,opacity:.43,transparent:true,depthWrite:false
  }));
  wire.name='一中 · '+(s>0?'南':'北')+'球门织网';
  scene.add(wire);
}
function pitch(x,z,L,W,a,y,big){
 let p=axis(x,z,a),lw=big?.255:.36,clr=big?'#eceddf':'#f6f2de';
 const ink=paintAxis(x,z,a,y),mark=(u,v,dx,dz)=>ink(u,v,dx,dz,clr);
 let rr=big?14:8;
 arc(x,z,rr,0,360,y,lw,clr);mark(0,0,lw,W);
 for(let s of [-1,1]){
  mark(0,s*W/2,L,lw);mark(s*L/2,0,lw,W);
  let depth=big?23:11,b=big?53:26,net=big?13:8;
  for(let t of [-1,1])mark(s*(L-depth)/2,b*t/2,depth,lw);
  mark(s*(L/2-depth),0,lw,b);
  if(big){for(let t of [-1,1])mark(s*(L-9)/2,23*t/2,9,lw);mark(s*(L/2-9),0,lw,23)}
  let gx=L/2;
  if(big){
    yxRoundGoal(x,z,a,y,gx,s,net);
    // 罚球弧和点球点。
    const spot=s*(gx-16),phi=a+(s>0?180:0);
    arc(...move(x,z,spot,0,a),14,phi-60,phi+60,y,.255,clr,24);
    decal(flatCircle,...move(x,z,spot,0,a),.25,.25,clr,0,y);
    continue;
  }
  const prev=active;layer('树德 · 足球门架');active.obstacleOnly=true;
  for(let d of [-1,1]){p(s*gx,net*d/2,.46,.46,big?4.5:3.6,'#fff9ed',y);p(s*(gx+1.5),net*d/2,3,.35,.35,clr,y);p(s*(gx+3),net*d/2,.25,.25,2.5,clr,y)}
  p(s*gx,0,.38,net+.36,.4,clr,y+(big?4.35:3.5));p(s*(gx+3),0,.26,net,.2,clr,y+2.5);
  for(let k=0;k<=net;k+=1.25)p(s*(gx+3),k-net/2,.11,.11,2.5,clr,y)
  active=prev;
 }
}
function hoop(x,z,a,y,s){
 const prev=active;layer('篮球架');active.obstacleOnly=true;
 const foot=y;y=foot===gymY?1.85:1.15;
 let p=axis(x,z,a);p(0,0,2.15,1.35,.61+y-foot,'#46504f',foot);p(0,0,.33,.39,5.5,'#e8e9e6',y);p(0,-s,.31,2.2,.28,'#e9ebea',y+5.32);for(let i of [-1,1]){let g=new T.BoxGeometry(.12,.15,2.83).rotateX(s*.79).toNonIndexed();stamp(g,...move(x,z,i*.1,-s,a),y+4.28,1,1,1,a,'#e3e7e4')}p(0,-s*2,3.5,.24,1.93,'#e9efe4',y+4.98);arc(...move(x,z,0,-s*2.56,a),.51,0,360,y+5.34,.14,'#b75038',10,true);
 active=prev;
}

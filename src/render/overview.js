// Clip the paint to each horizontal road face, including junctions with different elevations.
// The road's own depth buffer hides paint on any covered faces.
function roadPaint(parent,paths,name){
 const faces=[],positions=[],colors=[];
 for(const part of Object.values(parts)){
   if(!/庭院 · 道路|进校步道|南弯道草地|东校道及球场岔路|广场与树池交界|三角树池与沥青|校门广场石材铺装|校门两侧门房/.test(part.name))continue;
   const {p,n}=part;
   for(let i=0;i<p.length;i+=9){
     const y=p[i+1];
     if(n[i+1]<.99||y<.27||y>1.07)continue;
     const tri=[0,3,6].map(k=>[p[i+k],p[i+k+2]]);
     const xs=tri.map(v=>v[0]),zs=tri.map(v=>v[1]);
     faces.push({tri,y,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)});
   }
 }
 function clip(poly,distance){
   const result=[];
   if(!poly.length)return result;
   let a=poly.at(-1),da=distance(a);
   for(const b of poly){
     const db=distance(b);
     if((da<0)!==(db<0)){
       const t=da/(da-db);
       result.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]);
     }
     if(db>=0)result.push(b);
     a=b;da=db;
   }
   return result;
 }
 for(const [points,width,col] of paths)for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[X,Z]=points[i],L=Math.hypot(X-x,Z-z);
   const c=(X-x)/L,s=(Z-z)/L,r=width/2,k=paint(col);
   const u=([a,b])=>(a-x)*c+(b-z)*s,v=([a,b])=>(b-z)*c-(a-x)*s;
   for(const f of faces){
     if(f.x1<Math.min(x,X)-r||f.x0>Math.max(x,X)+r||f.z1<Math.min(z,Z)-r||f.z0>Math.max(z,Z)+r)continue;
     let q=clip(f.tri,p=>u(p)+.018);
     q=clip(q,p=>L+.018-u(p));
     q=clip(q,p=>r+v(p));
     q=clip(q,p=>r-v(p));
     for(let j=2;j<q.length;j++)for(const [a,b] of [q[0],q[j-1],q[j]]){
       positions.push(a,f.y,b);
       colors.push(k.r,k.g,k.b);
     }
   }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geo.computeVertexNormals();
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.95}));
 mesh.name=name;
 mesh.receiveShadow=true;
 groundPaint(mesh,6);
 parent.add(mesh);
}
roadPaint(scene,roadStripes,'道路标线');
for(let item of Object.values(parts)){
 let g=new T.BufferGeometry();for(let [k,v] of [['position',item.p],['normal',item.n],['color',item.c]])g.setAttribute(k,new T.Float32BufferAttribute(v,3));
 let mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.95}));mesh.name=item.name;mesh.userData.staticLayer=true;mesh.castShadow=true;mesh.receiveShadow=true;
 if(item.floorOnly)mesh.userData.floorOnly=true;
 if(item.obstacleOnly)mesh.userData.obstacleOnly=true;
 if(item.paintOrder)groundPaint(mesh,item.paintOrder);
 scene.add(mesh);
 // Uploaded geometry owns the typed arrays. Release the JS construction buffers.
 item.p=g.attributes.position.array;item.n=g.attributes.normal.array;item.c=g.attributes.color.array;
}
buildCanopies();
renderer.shadowMap.needsUpdate=true;
const pc=new T.PerspectiveCamera(45,1,1.3,2500);let view={x:465,z:459,a:-.54,t:.79,d:895},drag;
// Target height, minimum vertical field of view and width / distance.
const closeViews={classFront:[9.05,61,1.66],dorm:[11.3,61,1.56],dormRear:[27.1,49,1.33],trackDay:[3.17,53,1.5],basketDay:[4.01,52,1.45],courtWalk:[11.33,60,1.33],archway:[18.72,33,1.36],garden:[3.56,45,1.33],arbor:[3.68,60,1.52],underWest:[9.14,57,1.87],gate1:[16.12,36,1.08]};
let startingWalk=location.hash==='#freewalk';
function vRatio(){return view.t>1.5?.81:view.d>=850?.64:.84}function draw(){if(startingWalk&&!window.__play?.active)return;if(['#walk2018','#landscapes','#afterSchool','#schoolmates','#journey','#life','#evening','#freewalk'].includes(location.hash)&&!window.walkDaylight)return;if(window.indoorMode?.active){window.indoorMode.paint();return}if(window.__detail?.active){window.__detail.paint();return}if(window.__play?.active){window.__play.paint();return}if(window.roaming){renderWalk();return}let {x,z,a,t,d}=view,w=canvas.clientWidth,h=canvas.clientHeight,sc=Math.min(w*.985/d,(h-158)/(d*(vRatio())));sc=Math.max(.08,sc);
Object.assign(cam,{left:-w/2/sc,right:w/2/sc,top:h/2/sc,bottom:-h/2/sc});cam.updateProjectionMatrix();cam.position.set(x+1800*S(a)*C(t),1800*S(t)+11,z+1800*C(a)*C(t));cam.lookAt(x,11,z);if(closeViews[view.id]){
 const [target,angle,wide]=view.mates||closeViews[view.id],dist=d*.54;
 pc.near=view.id==="classFront"||view.id==="journey"?.046:.22;pc.fov=Math.max(angle,2*Math.atan(.5*wide*h/w)/rad);
 pc.aspect=w/h;pc.updateProjectionMatrix();
 pc.position.set(x+dist*S(a)*C(t),Math.max(2.25,target+dist*S(t)),z+dist*C(a)*C(t));
 if(view.id==='classFront'){
   const [u,v]=floorLink.local(pc.position.x,pc.position.z);
   const [X,Z]=floorLink.world(Math.max(-3.76,Math.min(3.76,u)),Math.max(-3.74,Math.min(4.01,v)));
   pc.position.set(X,Math.max(8.68,Math.min(11.1,pc.position.y)),Z);
 }
 pc.lookAt(x,target,z);actualRender(pc);
}else if(view.lens){pc.near=1.3;let fov=view.lens===1?43:40;let dist=view.d*.54;pc.fov=Math.max(fov,2*Math.atan(Math.tan(fov*rad/2)*1.35/(w/h))/rad);if(view.lens===5)pc.fov=Math.max(42,2*Math.atan(.73*h/w)/rad);if(view.lens===3)pc.fov=Math.max(41,2*Math.atan((view.d===126?.88:1.12)*h/w)/rad);if(view.lens===6||view.lens===7)pc.fov=Math.max(52,2*Math.atan(.77*h/w)/rad);pc.aspect=w/h;pc.updateProjectionMatrix();pc.position.set(x+dist*S(a)*C(t),dist*S(t)+(view.lens===6?10.6:view.lens===7?13:((view.lens===4&&d===168)?17.9:view.lens===3?19:view.lens===4?14:10)),z+dist*C(a)*C(t));pc.lookAt(x,view.lens===4&&d===168?16.9:view.lens===6?10.6:view.lens===7?12:view.lens===3?19:view.lens===4?14:d<125?7:10,z);(typeof readySun!=="undefined"&&readySun?actualRender(pc):renderer.render(scene,pc))}else (typeof readySun!=="undefined"&&readySun?actualRender(cam):renderer.render(scene,cam));if(window.onDraw)window.onDraw()}
function resize(){window.campusWeather?.resize();renderer.setSize(canvas.clientWidth,canvas.clientHeight);draw()}onresize=resize;resize();
let presets={
 classFront:[0,0,1.3439,.057,17.9],
 dorm:[...move(459,646,-14,-9.7,14),-2.144,-.177,69],
 dormRear:[...move(459,646,4,11,14),.17,-.045,62],
 trackDay:[...move(296,336,72.15,-28,14),-3.221,.072,45],
 basketDay:[...move(399,507,0,-20.6,14),.216,.011,41],
 laneway:[360.5,424.9,-.426,-.12,100],boards:[377,498,-1.794,-.116,144],courtWalk:[457.14,337,-1.647,-.162,76],quad:[448,341,-1.798,.65,202],stone:[310,549,-.925,-.064,61],garden:[483,596.77,-3.369,.154,37.6],underWest:[251.933,358.524,-1.98214,-.116,100],arbor:[428.435,584.175,-1.79769,0,82],dome:[620,545,-.2,.335,235],cliff:[366,211,-.60,.17,159],library:[414,251,-1.00,.18,114],northwing:[662,575,-.23,.18,153],oldcourt:[436,508,-2.067,.205,212],west:[208,314,1.326,.15,258],southwing:[622.84,686.72,2.915,.28,166],gate1:[271.26588,588.98806,-.925,-.145,150],gate2:[789,652,1.344,.125,88],aerial:[630,631,-1.803,.395,278],archway:[399,330,-1.798,-.151,153],all:[465,459,-.54,.79,895],left:[337,399,-.44,.92,568],right:[655,616,-1.98,.93,418],topv:[458,469,0,1.57079,945]};
// 操场东弯，视线沿树列弯向老校门。
{
 const btn=document.createElement('button');
 const life=document.createElement('button');life.id='life';life.hidden=true;el('menu').appendChild(life);
 presets.life=[424,321,0,.1,12];closeViews.life=[3,46,1.13];
 btn.hidden=true;btn.id='homeward';btn.textContent='放学路上';el('menu').appendChild(btn);
 const [x,z]=move(296,336,89.4,57,14),a=2.48,d=23,t=-.043;
 presets.homeward=[x-d*S(a)*C(t),z-d*C(a)*C(t),a,t,d/.54];
 closeViews.homeward=[4.47,52,1.45];
}
{
 const btn=document.createElement('button');btn.id='journey';btn.hidden=true;btn.textContent='校门到教室';
 el('menu').appendChild(btn);presets.journey=[271,589,-.925,-.04,32];closeViews.journey=[4,61,1.25];
}
for(const [k,[,x,z,a,t,d,h,f]] of Object.entries(gardenViews)){
 presets[k]=[x,z,a,t,d/.54];closeViews[k]=[h,f,1.28];
}
for(let k in presets)el(k).onclick=()=>{let [x,z,a,t,d]=presets[k];window.campusNPC?.focus(k);
 if(k==='classFront')[x,z]=window.floorLink.world(0,1.82);
 view={x,z,a,t,d,id:k,lens:closeViews[k]?8:k==="laneway"?6:k==="boards"?7:k==="quad"||k==="stone"||k==="dome"?2:k==="west"?5:k==="southwing"||k==="northwing"?3:k==="cliff"?2:k==="library"?4:k==="oldcourt"?2:k==="aerial"?1:k==="gate1"?4:k==="archway"?3:k==="gate2"?2:0};for(let v in presets)el(v).classList.toggle('on',v===k);draw()};
canvas.oncontextmenu=e=>e.preventDefault();canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,e.button]};
canvas.onpointermove=e=>{if(!drag)return;let dx=e.clientX-drag[0],dy=e.clientY-drag[1],v=view;drag[0]=e.clientX;drag[1]=e.clientY;
if(drag[2]||e.shiftKey){let s=cam.right*2/innerWidth;v.x-=s*(dx*C(v.a)+dy*S(v.a)/Math.max(.18,Math.abs(S(v.t))));v.z-=s*(-dx*S(v.a)+dy*C(v.a)/Math.max(.18,Math.abs(S(v.t))))}
else{v.a-=dx*.007;v.t=Math.max(closeViews[v.id]?-.35:.16,Math.min(1.57079,v.t+dy*.005))}draw()};
canvas.onpointerup=canvas.onpointercancel=()=>drag=null;canvas.onwheel=e=>{e.preventDefault();view.d=Math.max(closeViews[view.id]?7:55,Math.min(2200,view.d*Math.exp(e.deltaY*.001)));draw()};



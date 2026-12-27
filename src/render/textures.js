const sources={"arch": {"ox": 270, "oy": 57, "w": 410, "h": 198, "url": "@@asset:textures-004.png@@"}, "court": {"ox": 888, "oy": 928, "w": 78, "h": 71, "url": "@@asset:textures-005.png@@"}, "gate": {"ox": 307, "oy": 228, "w": 128, "h": 755, "url": "@@asset:textures-006.png@@"}, "stone": {"ox": 241, "oy": 317, "w": 201, "h": 51, "url": "@@asset:textures-007.png@@"}, "grass": {"ox": 421, "oy": 380, "w": 582, "h": 184, "url": "@@asset:textures-008.png@@"}, "sports": {"ox": 448, "oy": 106, "w": 168, "h": 50, "url": "@@asset:textures-009.png@@"}, "front": {"ox": 175, "oy": 39, "w": 500, "h": 228, "url": "@@asset:textures-010.png@@"}, "south": {"ox": 3, "oy": 135, "w": 192, "h": 346, "url": "@@asset:textures-011.png@@"}}, maps={}, patchGroup=new T.Group(),loads=[];
scene.add(patchGroup);
Object.assign(sources,{"wx1807": {"w": 296, "h": 222, "url": "@@asset:textures-012.png@@"}, "wx1808": {"w": 296, "h": 394, "url": "@@asset:textures-013.png@@"}, "wx1810": {"w": 677, "h": 508, "url": "@@asset:textures-014.png@@"}, "wx1814": {"w": 315, "h": 237, "url": "@@asset:textures-015.png@@"}, "wx1815": {"w": 319, "h": 239, "url": "@@asset:textures-016.png@@"}, "wx1816": {"w": 313, "h": 235, "url": "@@asset:textures-017.png@@"}, "wx1817": {"w": 316, "h": 237, "url": "@@asset:textures-018.png@@"}, "wx2201": {"w": 792, "h": 594, "url": "@@asset:textures-019.png@@"}, "wx2203": {"w": 792, "h": 594, "url": "@@asset:textures-020.png@@"}, "wx2204": {"w": 480, "h": 359, "url": "@@asset:textures-021.png@@"}, "wx2205": {"w": 500, "h": 393, "url": "@@asset:textures-022.png@@"}, "wx2206": {"w": 609, "h": 457, "url": "@@asset:textures-023.png@@"}, "wx2208": {"w": 594, "h": 446, "url": "@@asset:textures-024.png@@"}, "wx2210": {"w": 417, "h": 227, "url": "@@asset:textures-025.png@@"}});
function picture(id){
 if(maps[id])return maps[id];
 const meta=sources[id];
 const tex=new T.TextureLoader().load(meta.url,()=>{if(!window.pendingTexFrame){window.pendingTexFrame=true;requestAnimationFrame(()=>{window.pendingTexFrame=false;draw()})}});tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;
 maps[id]=new T.MeshBasicMaterial({map:tex,side:T.FrontSide,polygonOffset:false,polygonOffsetFactor:-1,polygonOffsetUnits:-1});return maps[id]
}
function patch(name,id,center,y,a,w,h,quad){
 let [[ax,ay],[bx,by],[cx,cy],[dx,dy]]=quad;
 const ex=bx-cx,ey=by-cy,fx=dx-cx,fy=dy-cy,X=ax-bx+cx-dx,Y=ay-by+cy-dy;
 const det=ex*fy-fx*ey,k=(X*fy-fx*Y)/det,l=(ex*Y-X*ey)/det;
 const g=new T.PlaneGeometry(w,h,22,22),uv=g.attributes.uv;
 for(let i=0;i<uv.count;i++){
  let u=uv.getX(i),v=1-uv.getY(i),scale=1+k*u+l*v;
  let x=(ax+(bx-ax+bx*k)*u+(dx-ax+dx*l)*v)/scale;
  let z=(ay+(by-ay+by*k)*u+(dy-ay+dy*l)*v)/scale;
  uv.setXY(i,(x-(sources[id].ox||0))/sources[id].w,1-(z-(sources[id].oy||0))/sources[id].h)
 }
 let m=new T.Mesh(g,picture(id));m.name=name;m.userData.src=id;m.position.set(center[0],y,center[1]);m.rotation.y=-a*rad;patchGroup.add(m)
}
patch('一中 · 老校门右侧校名牌','gate',move(271.26588,588.98806,13,2.72,53),7.32,53,1.83,10.76,[[310,231],[425,234],[432,980],[336,980]]);
Object.assign(sources,{"v7": {"w": 1280, "h": 720, "url": "@@asset:textures-026.jpg@@"}, "v11": {"w": 1280, "h": 720, "url": "@@asset:textures-027.jpg@@"}, "v19": {"w": 1280, "h": 720, "url": "@@asset:textures-028.jpg@@"}, "v24": {"w": 1280, "h": 720, "url": "@@asset:textures-029.jpg@@"}, "v26": {"w": 1280, "h": 720, "url": "@@asset:textures-030.jpg@@"}, "v28": {"w": 1280, "h": 720, "url": "@@asset:textures-031.jpg@@"}, "v32": {"w": 1280, "h": 720, "url": "@@asset:textures-032.jpg@@"}, "v50": {"w": 1280, "h": 720, "url": "@@asset:textures-033.jpg@@"}, "v64": {"w": 1280, "h": 720, "url": "@@asset:textures-034.jpg@@"}, "v76": {"w": 1280, "h": 720, "url": "@@asset:textures-035.jpg@@"}});
{
 const corner=move(430,240,-35/2+32*.355/2,32/2-32*.355/2,13);
 patch('2018 · 图书馆玻璃幕墙','wx1808',move(...corner,2.05,.465,58),15.59,58,10.88,17.34,[[106,43],[176,27],[177,158],[102,164]]);patch('2018 · 图书馆铁门','wx1808',move(...corner,2.05,-.217,58),3.08,58,10.15,4.53,[[110,193],[174,191],[173,234],[109,235]]);
}
function flatUV(label,source,cx,cz,u,v,w,h,a,y,quad,tilt=0){
 patch(label,source,move(cx,cz,u,v,a),y,a,w,h,quad);
 let m=patchGroup.children.at(-1);m.rotation.order="YXZ";m.rotation.x=-Math.PI/2+tilt
}
{
 const base=picture('grass'),A=13*rad,cs=C(A),sn=S(A);
 let pos=[],uvs=[];
 function vertex(u,v,y,px,py){
  pos.push(622+cs*u-sn*v,y,630+sn*u+cs*v);
  uvs.push((px-421)/582,1-(py-380)/184)
 }
 function quad(a,b,c,d){for(const q of [a,b,c,a,c,d])vertex(...q)}
 function panel(label,tint){
  let g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.computeVertexNormals();
  let mat=base.clone();mat.color.set(tint);let m=new T.Mesh(g,mat);m.name=label;m.userData.src='grass';patchGroup.add(m);pos=[];uvs=[]
 }
 function edge(u){return Math.sqrt(Math.max(0,32.36**2-Math.max(0,Math.abs(u)-35.5)**2))}
 for(let i=-10;i<10;i++){
  let n=12,lo=Math.max(-67.84,i*96/14),hi=Math.min(67.84,(i+1)*96/14),off=(i%2)?414:520;
  for(let j=0;j<n;j++){
   let p=(c,s)=>{let u=lo+(hi-lo)*c/n,v=s*edge(u);return [u,v,sportY,548+v*4.0,off+30*c/n]};
   quad(p(j,-1),p(j,1),p(j+1,1),p(j+1,-1))
  }
 }
 panel('树德 · 内场草丝与弯道区域','#e9f4e5');
 const asphalt=(u,v,y,t,q)=>[u,v,y,932+t*35+q*19,382+t*13+q*4];
 for(let s of [-1,1]){
  for(let j=0;j<64;j++){
   function p(k,w){
    let ang=-Math.PI/2+Math.PI*(j+k)/64,r=32.55+w*9.38;
    return asphalt(s*(35.5+C(ang)*r),s*S(ang)*r,sportY,k,w)
   }
   quad(p(0,1),p(0,0),p(1,0),p(1,1))
  }
  for(let i=0;i<8;i++){
   let p=(k,w)=>asphalt(s*(-35.5+71*(i+k)/8),-s*(32.53+w*9.36),sportY,k,w);
   quad(p(0,1),p(0,0),p(1,0),p(1,1))
  }
 }
 for(let i=0;i<21;i++){
  let p=(k,w)=>asphalt(-108.37+(i+k)*198.74/21,-46.66+w*9.9,sportY,k,w);
  quad(p(0,0),p(0,1),p(1,1),p(1,0))
 }
 panel('树德 · 田径场连续胶面','#ebc2b8');
}

for(let j=-22;j<=22;j++){
 let v=j*1.52,top=19.6+3*(1-Math.pow((Math.abs(v)-17)/17,2));
 let a=(j+22)/45,b=(j+23)/45;
 const edge=(t)=>[[451+t*161,153],[458+t*151,109]];
 flatUV('风雨篮球棚 '+j,'sports',742,674,0,v,74,1.58,13,top+1.15,[edge(a)[0],edge(a)[1],edge(b)[1],edge(b)[0]])
}

{
 // 照片从球场看向楼体，横向向右对应本地 u 减小；仅在原凸窗外约 0.04 处投影。
 const wall=(label,id,x,w,y0,y1,q)=>patch('树德 · 南楼 '+label,id,move(620,699,-x,-12.60,13),(y0+y1)/2,193,w,y1-y0,q);
 const front=(label,x,w,q,y0=25,y1=37.98)=>wall(label,'front',x,w,y0,y1,q);
 const bay=[[396,73],[477,82],[475,158],[394,152]];
 const frame=[
   [[344,66],[395,72],[393,152],[341,148]],
   [[480,86],[524,91],[522,163],[476,159]],
   [[559,89],[671,102],[669,176],[557,166]]
 ];
 // 各色窗框对齐模型中心轴。蓝框下排被树冠遮住，沿用同一框的上排窗。
 let edge=-83;
 for(let i=-3;i<=3;i++){
  const x=i*24.3, j=Math.abs(i),w=j===0?19.5:10.45;
  const left=x-w/2;
  front('白墙窗带 '+(i+4),(edge+left)/2,left-edge,bay);
  if(j===3){
    const blue=[[182,43],[242,51],[242,95],[181,89]];
    front('蓝框上 '+i,x,w,blue,31.49,37.98);
    front('蓝框下 '+i,x,w,blue,25,31.49);
  }else front('彩框 '+(i+4),x,w,frame[2-j]);
  edge=x+w/2;
 }
 front('白墙窗带 8',(edge+83)/2,83-edge,bay);
 // 南立面照片中树冠前的完整三层窗；中段另用正面照片中入口上方三层窗。
 const lower=[[6,139],[179,143],[190,470],[15,478]];
 for(let i=-7;i<=7;i++){
   const step=166/15;
   if(i===0) front('入口上方',0,step,[[463,160],[560,166],[558,264],[465,263]],7.64,25);
   else wall('下层窗带 '+(i+8),'south',i*step,step,7.64,25,lower);
 }
}

/* 树德门楣。原片 shude-gate-night.png 只取 (90,115,393,223)，右下为开区间。 */
(() => {
  const id='shude_gate_fascia';
  sources[id]={w:393,h:223,url:'@@asset:textures-036.png@@'};
  // 原图「永」左缘缺失，用原模型的楷体单字模拟灯光，保留关闭贴图后的原校名。
  const board=document.createElement('canvas');
  board.width=1320; board.height=138;
  const ctx=board.getContext('2d');
  const bg=ctx.createLinearGradient(0,0,0,138);
  bg.addColorStop(0,'#351a29'); bg.addColorStop(1,'#221627');
  ctx.fillStyle=bg; ctx.fillRect(0,0,1320,138);
  ctx.font='bold 112px KaiTi, Microsoft YaHei, sans-serif';
  ctx.textBaseline='middle'; ctx.textAlign='center';
  ctx.shadowColor='#ff1907'; ctx.shadowBlur=19; ctx.fillStyle='#ff250b';
  for(let i=0;i<3;i++)ctx.fillText('永',180,72,108);
  ctx.shadowBlur=6; ctx.fillStyle='#ffdcc0'; ctx.fillText('永',180,72,108);
  const tex=new T.CanvasTexture(board); tex.colorSpace=T.SRGBColorSpace;
  const base=new T.Mesh(new T.PlaneGeometry(33,3.45),new T.MeshBasicMaterial({map:tex,side:T.FrontSide}));
  const [x,z]=move(789,652,0,2.94,-77);
  base.position.set(x,12.82,z); base.rotation.y=77*rad;
  base.name='树德 · 门楣底板与模拟永字'; patchGroup.add(base);
  // 以县、树、中等笔画定位。分段共用同一条边，校正近大远小。
  patch('树德 · 横匾 兴县树',id,move(789,652,-4,2.98,-77),12.82,-77,12,3.45,[[7,6],[251,113],[251,174],[7,97]]);
  patch('树德 · 横匾 德中学',id,move(789,652,8,2.98,-77),12.82,-77,12,3.45,[[251,113],[386,173],[386,216],[251,174]]);
})();


// 老一中西看台及田径场 | 2018 年田径运动会照片局部 | 接在 sport.js 后
// 末尾含六张裁片，沿用 uv.js 的 sources、picture、patchGroup 与切换开关。
;((samples)=>{
  for(const [id,meta] of Object.entries(samples)){
    sources[id] ??= meta;
    const mat=picture(id);
    mat.polygonOffset=false;
    mat.map.wrapS=mat.map.wrapT=T.MirroredRepeatWrapping;
  }
  const full=(id,n=1)=>{
    const {w,h}=sources[id];
    return [[0,0],[w*n,0],[w*n,h],[0,h]];
  };
  // 西侧两段看台沿用原来的六级台阶。拍摄时的主席台窗带只作墙面取样。
  
  const stripes=24;
  for(let i=0;i<stripes;i++){
    const id=i%2?'yxTurfB':'yxTurfA',q=full(id,9);
    flatUV('一中 · 草坪 '+(i+1),id,296,336,(i+.5-stripes/2)*164/stripes,0,
      164/stripes+.002,114,104,sportY,[q[0],q[3],q[2],q[1]]);
  }
  // 两直两弯接合在 u=±60。胶面与分道线共面。
  const r0=67.52,r1=79.79;
  for(const s of [-1,1]){
    flatUV('一中 · 塑胶直道 '+s,'yxTrack',296,336,0,s*(r0+r1)/2,120,r1-r0,104,sportY,full('yxTrack',4));
    const g=new T.RingGeometry(r0,r1,80,1,s<0?Math.PI/2:-Math.PI/2,Math.PI);
    for(let i=0;i<g.attributes.uv.count;++i)g.attributes.uv.setXY(i,(i%81)*6/80,Math.floor(i/81));
    const m=new T.Mesh(g,picture('yxTrack')), [x,z]=move(296,336,s*60,0,104);
    m.position.set(x,sportY,z);
    m.rotation.set(-Math.PI/2,-104*rad,0,'YXZ');
    m.name='一中 · 塑胶弯道 '+s;
    m.userData.src='yxTrack';
    patchGroup.add(m);
  }
})(

{"yxFront":{"w":204,"h":22,"url":"@@asset:textures-037.png@@"},"yxStep":{"w":140,"h":18,"url":"@@asset:textures-038.png@@"},"yxEave":{"w":138,"h":42,"url":"@@asset:textures-039.png@@"},"yxTrack":{"w":72,"h":22,"url":"@@asset:textures-040.png@@"},"yxTurfA":{"w":60,"h":14,"url":"@@asset:textures-041.png@@"},"yxTurfB":{"w":42,"h":18,"url":"@@asset:textures-042.png@@"}});

;{
 // arch.jpg 右下格，绿面取球架右侧空地，红面取近端禁区内部。只保留原片可辨认的色差。
 const green=[[916,931],[963,931],[963,950],[916,950]];
 const red=[[890,983],[937,983],[937,995],[890,995]];
 // 复用原图片，独立采样，防止远景缩小后混入球架、白线或水印。
 const surface=picture('court').clone();
 
 surface.map.generateMipmaps=false;
 surface.map.minFilter=T.LinearFilter;
 surface.map.anisotropy=1;
 function courtPatch(label,u,v,w,h,order,quad){
  flatUV('一中 · 篮球场'+label,'court',399,507,u,v,w,h,14,sportY,quad);
  patchGroup.children.at(-1).material=surface;
  patchGroup.children.at(-1).userData.paintOrder=order;
 }
 courtPatch('外围红面',0,0,105,68,1,red);
 for(let i=-1;i<=1;i++){
  courtPatch((i+2)+' 绿面',i*33,0,28,57,3,green);
  for(const side of [-1,1])courtPatch((i+2)+(side<0?' 北禁区':' 南禁区'),i*33,side*23,10,10,4,red);
 }
}




// 与 oldgate.js 共享同一坐标约定。f011 正面视频帧的左右翼内侧被主檐遮住，
// 这些部位沿瓦垄重复采样本侧可见瓦面，避免把白墙、树和门柱投上去。
{
 const material=picture('v11').clone();
 material.side=T.DoubleSide;
 material.polygonOffset=true;
 material.polygonOffsetFactor=-1;
 material.polygonOffsetUnits=-1;
 const width=sources.v11.w || 1280, height=sources.v11.h || 720;
 function gatePhotoSlope(cx,half,run,base,rise,N,label){
   const pos=[],tex=[];
   function point(x,t,dy){
     const tip=cx*x<0?0:Math.pow(Math.abs(x),10);
     return [cx+x*half*(.875+.125*t),base+rise*(1-t)**1.52+tip*(.32+1.08*t*t)+dy+.032,run*t];
   }
   function sample(x,t,i){
     const v=.52*t+.48*(1-(1-t)**1.52);
     // 每道翼檐取 10/10/9 垄的连续片段。边界两侧保留各自的 UV。
     let u=(x+1)*.5, px,py;
     if(cx===0){
       px=(476+535*u)*(1-v)+(438+632*u)*v;
       py=126+136*v-3*Math.pow(Math.abs(x),8);
     }else{
       let sub=.19+u*.62;
       px=(476+535*sub)*(1-v)+(438+632*sub)*v;
       py=126+136*v;
     }
     return [px/width,1-py/height];
   }
   function add(x,t,dy,i){
     pos.push(...point(x,t,dy)); tex.push(...sample(x,t,i));
   }
   for(let j=0;j<9;j++){
     const t=j/9,b=(j+1)/9;
     for(let i=0;i<N;i++){
       const u=-1+2*i/N,v=-1+(2*i+2)/N,m=(u+v)*.5;
       const fs=[[u,0],[m-.20*(v-u),0],[m,.19],[m+.20*(v-u),0],[v,0]];
       for(let h=0;h<4;h++){
         const [x,y]=fs[h],[X,Y]=fs[h+1];
         add(x,t,y,i);add(x,b,y,i);add(X,b,Y,i);
         add(x,t,y,i);add(X,b,Y,i);add(X,t,Y,i);
       }
     }
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   geo.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
   geo.computeVertexNormals();
   const mesh=new T.Mesh(geo,material);
   mesh.position.set(271.26588,0,588.98806);
   mesh.rotation.y=-53*rad;
   mesh.name='一中 · 老校门'+label+'绿瓦前坡';
   mesh.userData.src='v11';
   patchGroup.add(mesh);
 }
 gatePhotoSlope(0,21.22,8.32,23.63,5.12,47,'正楼');
 gatePhotoSlope(-25.06,11.79,6.35,17.08,5.02,25,'左翼');
 gatePhotoSlope(25.06,11.79,6.35,17.08,5.02,25,'右翼');
}

Object.assign(sources,{"wx1801": {"w": 792, "h": 594, "url": "@@asset:textures-043.png@@"}, "wx1802": {"w": 792, "h": 594, "url": "@@asset:textures-044.png@@"}, "wx1803": {"w": 792, "h": 594, "url": "@@asset:textures-045.png@@"}, "wx1804": {"w": 792, "h": 594, "url": "@@asset:textures-046.png@@"}, "wx1805": {"w": 792, "h": 594, "url": "@@asset:textures-047.png@@"}, "wx2202": {"w": 792, "h": 594, "url": "@@asset:textures-048.png@@"}, "a54": {"w": 1280, "h": 720, "url": "@@asset:textures-049.jpg@@"}, "b8": {"w": 1280, "h": 720, "url": "@@asset:textures-050.jpg@@"}, "b3": {"w": 1280, "h": 720, "url": "@@asset:textures-051.jpg@@"}, "b93": {"w": 1280, "h": 720, "url": "@@asset:textures-052.jpg@@"}, "b64": {"w": 1280, "h": 720, "url": "@@asset:textures-053.jpg@@"}, "a3": {"w": 1280, "h": 720, "url": "@@asset:textures-054.jpg@@"}, "b13": {"w": 1280, "h": 720, "url": "@@asset:textures-055.jpg@@"}, "a37": {"w": 1280, "h": 720, "url": "@@asset:textures-056.jpg@@"}, "a34": {"w": 1280, "h": 720, "url": "@@asset:textures-057.jpg@@"}, "b81": {"w": 1280, "h": 720, "url": "@@asset:textures-058.jpg@@"}, "b22": {"w": 1280, "h": 720, "url": "@@asset:textures-059.jpg@@"}, "b31": {"w": 1280, "h": 720, "url": "@@asset:textures-060.jpg@@"}, "b84": {"w": 1280, "h": 720, "url": "@@asset:textures-061.jpg@@"}, "a50": {"w": 1280, "h": 720, "url": "@@asset:textures-062.jpg@@"}, "b88": {"w": 1280, "h": 720, "url": "@@asset:textures-063.jpg@@"}, "b98": {"w": 1280, "h": 720, "url": "@@asset:textures-064.jpg@@"}, "a55": {"w": 1280, "h": 720, "url": "@@asset:textures-065.jpg@@"}});
// 老校门正立面。第二批原片取样，原始画幅 1280 × 720。
// 旧的 v11 屋面和右柱校名保持独立，门洞本身不贴背景图。
{
 const loc=(x,d)=>move(271.26588,588.98806,x,d,53);
 function rect(name,src,x,d,y,w,h,xy){
   const [u,v,r,b]=xy;
   const q=Array.isArray(u)?xy:[[u,v],[r,v],[r,b],[u,b]];
   
   if(/门扇铁花|门扇铰链|铁闩/.test(name)){
     const [X,Z,turn]=openGatePose(x,d);
     patch('一中 · 门楼 · '+name,src,[X,Z],y,turn,w,h,q);
   }else patch('一中 · 门楼 · '+name,src,loc(x,d),y,53,w,h,q);
 }
 function shell(name,src,p,uv){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.computeVertexNormals();
   const m=new T.Mesh(g,picture(src));
   m.position.set(271.26588,0,588.98806);m.rotation.y=-53*rad;
   m.name='一中 · 门楼 · '+name;m.userData.src=src;
   patchGroup.add(m);
 }
 // 顶部梁枋、八孔窗和正脊以下的檐口。使用正面细节帧，避开两边的角标。
 rect('正梁','b13',0,3.08,16.495,23.05,1.655,[[286,543],[1017,549],[1017,612],[286,603]]);
 rect('梁上斗拱','b8',0,3.74,22.85,30.05,.657,[[394,91],[884,86],[884,105],[394,110]]);
 rect('正檐滴水','b13',0,8.188,23.218,38.98,.415,[[88,267],[1182,265],[1182,289],[88,286]]);
 for(const s of [-1,1]){
   const L=s<0, side=L?'左':'右';
   rect(side+'翼檐下','b3',s*25.06,6.21,16.67,21.98,.414,L?[107,219,403,231]:[881,214,1190,228]);
   rect(side+'翼横枋','b8',s*20,3.151,15.68,16.35,1.68,L?[130,230,363,254]:[921,226,1180,254]);
   rect(side+'翼斗拱','b8',s*20,3.69,16.656,16.83,.383,L?[129,208,364,227]:[918,207,1181,223]);
   rect(side+'翼石柱','b8',26*s,2.156,7.751,2.658,12.013,[181,321,203,545]);
   rect(side+'红底楹联',L?'b8':'b3',26*s,2.451,8.11,1.737,10.79,L?[[145,328],[174,329],[164,549],[138,548]]:[[1056,343],[1080,344],[1084,538],[1059,537]]);
   rect(side+'正柱石材','b8',s*13,2.152,7.76,3.025,12.015,L?[[379,310],[425,310],[421,503],[377,503]]:[852,310,867,507]);
   rect(side+'楣柱顶','b8',s*13,2.421,14.056,3.8,.62,[376,289,389,311]);
   for(const c of [13,26]){
    for(let k=0;k<3;k++)rect(side+'柱脚'+c+'-'+k,'b3',s*c,(5.13-.29*k)/2+.031,.61+.44*k,(c===13?3.04:2.67)+1.04-.27*k,.431,[218,545,251,556]);
   }
   // 后方门房饰面。将石墙、门窗和门牌分层，以便从侧面仍看见原窗框。
   rect(side+'门房墙','b3',s*35.6,4.848,4.444,14.98,7.26,[1152,536,1236,581]);
   rect(side+'门房窗','b3',s*35.6,5.286,4.859,9.04,3.276,[[1091,460],[1149,462],[1141,518],[1091,517]]);
   rect(side+'门房滴水','b8',s*35.6,6.787,8.285,16.4,.368,[249,419,360,428]);
   rect(side+'岗闸','b8',s*11.12,.387,5.04,.76,8.48,[449,456,474,568]);
   for(let i=0;i<4;i++){
   }
 }
 rect('门房窗门','b3',32.5,5.435,4.09,3.36,6.22,[1243,504,1279,594]);
 // 保持镂空铁门，局部贴中腰铁花以及门闩，门条不填矩形背景。
 for(const s of [-1,1]){
   rect((s<0?'左':'右')+'门扇铁花','b8',s*6.87,.177,3.564,7.858,.956,[492,541,600,556]);
   rect((s<0?'左':'右')+'门扇铰链','b8',s*10.62,.364,4.813,.218,8.3,[452,459,471,581]);
 }
 rect('左铁闩','b8',-1.41925,.302,3.512,2.8385,.767,[607,539,642.5,558]);
 rect('右铁闩','b8',1.41925,.302,3.512,2.8385,.767,[642.5,539,678,558]);
 // 根据灯笼相对中心和轮廓给曲面赋照片坐标，消除绿树或天空形成的方形背景。
 function lamp(x,y,src,cx,cy,rx,ry){
   const pos=[],uv=[];
   function vertex(i,j){
      const a=(i/26-.5)*Math.PI,b=(j/15-.5)*Math.PI*.988;
      const u=Math.sin(a)*Math.cos(b),v=Math.sin(b);
      pos.push(x+1.754*u,y+1.228*v,.8+1.65*Math.cos(a)*Math.cos(b));
      uv.push((cx+rx*u)/1280,1-(cy-ry*v)/720);
   }
   for(let j=0;j<15;j++)for(let i=0;i<26;i++){
     vertex(i,j);vertex(i+1,j);vertex(i+1,j+1);
     vertex(i,j);vertex(i+1,j+1);vertex(i,j+1);
   }
   shell('红灯笼'+x,src,pos,uv);
 }
 lamp(-4.42,13.87,'a3',402,61,61,45);
 lamp(4.42,13.87,'a3',728,80,56,42);
 lamp(-19.74,12.67,'b8',291,343,29,17);
 lamp(19.74,12.67,'b8',1007,354,30,18);
 // 石狮面部和胸前按可见外轮廓逐层放样，左右各自的石狮保留原三维鬃毛、爪与背部。
 function lion(s){
   const pos=[],uv=[];
   // 自底向上各截面为高度、半宽、中央深度、边缘深度、原片行号、原片半宽。
   const rows=[
    [2.9,.864,6.21,5.77,598,17],[3.32,1,6.04,5.72,585,20],
    [3.67,.997,5.992,5.69,570,20],[3.93,.923,6.015,5.82,561,18],
    [4.17,.917,6.39,5.88,552,18],[4.43,.983,6.543,5.81,543,20],
    [4.64,1.096,6.46,5.76,539,21],[4.87,1.15,6.391,5.68,533,22],
    [5.13,1.155,6.222,5.63,525,22],[5.39,1.02,6.009,5.49,519,19],
    [5.569,.781,5.794,5.426,516,14],[5.743,.41,5.615,5.386,514,7]
   ];
   function vertex(i,j){
    const k=i/10-1,[y,w,d,e,v,q]=rows[j],f=Math.sqrt(1-k*k);
    pos.push(s*13+k*w,y,e+(d-e)*f);
    uv.push((910+k*q)/1280,1-v/720);
   }
   for(let j=0;j<rows.length-1;j++)for(let i=0;i<20;i++){
    vertex(i,j);vertex(i+1,j);vertex(i+1,j+1);
    vertex(i,j);vertex(i+1,j+1);vertex(i,j+1);
   }
   shell((s<0?'左':'右')+'石狮','b8',pos,uv);
   rect((s<0?'左':'右')+'石狮台座','b8',s*13,6.515,1.955,2.517,.542,[890,630,928,649]);
   rect((s<0?'左':'右')+'石狮台座下沿','b8',s*13,6.641,1.369,2.75,.555,[890,652,925,669]);
 }
 lion(-1);lion(1);
 // 铁门上沿两道曲线。窄条单独成面，保持栅栏透明间隙。
 function ironwork(center,w,h,n,side=0){
   const p=[],uv=[];
   function v(i,b){
    const t=i/n, y=h-1.96*Math.sin((t-.5)*Math.PI)**2;
    const u=center+w*(t-.5);
     if(side)p.push(side*(10.70-.146),y+b*.137,side*u-10.925);
     else p.push(u,y+b*.137,.146);
    uv.push((543+10*t)/1280,1-(439-b*2)/720);
   }
   for(let j=side>0?n/2:0;j<(side<0?n/2:n);j++){
    v(j,0);v(j+1,0);v(j+1,1);v(j,0);v(j+1,1);v(j,1);
   }
   shell('拱形铁门'+center,'b3',p,uv);
 }
 for(const side of [-1,1])ironwork(0,21.85,10.48,36,side);
 ironwork(-19.49,9.68,8.56,18);
 ironwork(19.49,9.68,8.56,18);
}

;(()=>{
  // 2018 文章第二幅照片内纯栏芯，最右栏补用 A034。没有使用文章正文与界面。
  const frames=[
    [[109,227],[166,225],[166,249],[109,251]],
    [[239,219],[308,217],[309,246],[239,247]],
    [[389,215],[468,210],[469,240],[388,242]],
    [[566,205],[653,201],[654,234],[566,237]],
    [[316,477],[527,498],[527,613],[316,577]]
  ];
  frames.forEach((corners,i)=>patch('一中 · 西侧宣传橱窗'+(i+1),i===4?'a34':'wx1803',
    move(399,507,-54.674,-26+13*i,14),3.277,104,9.33,2.79,corners));
})();

// A050 原帧。沿北立面逐段校正透视，截到檐口为止，底层保留模型。
;(()=>{
  const south=(u,v)=>move(459,646,u,v,14),low=(u,v)=>move(323,592,u,v,-6);
  function face(name,at,y,angle,w,h,quad,tint){
    patch('一中 · '+name,'a50',at,y,angle,w,h,quad);
    // 不改共用帧材质。阴影面压低亮度，避免高光溢出。
    const plane=patchGroup.children[patchGroup.children.length-1];
    plane.material=plane.material.clone();plane.material.color.set(tint);
  }
  // 五层楼北侧。去掉右下角被树挡住的部分，保留原模型的底层及雨棚。
  face('五层楼上部三层和楼梯间',low(0,-7.811),21.689,174,54.86,18.05,
    [[885,208],[1174,205],[1152,297],[877,300]],0xdce1dd);
  face('五层楼东段二层',low(9.71,-7.811),9.61,174,35.43,6.07,
    [[877,300],[1051,298],[1046,329],[875,330]],0xdce1dd);
})();

;{
 const g=new T.ShapeGeometry(mottoShape),pos=g.attributes.position;
 for(let i=0;i<pos.count;i++)g.attributes.uv.setXY(i,(pos.getX(i)/.023+658)/1280,1-(393-pos.getY(i)/.023)/720);
 const m=new T.Mesh(g,picture('b22')), [x,z]=move(stoneX,stoneZ,0,2.001,stoneYaw);
 m.position.set(x,3.46,z);m.rotation.y=-stoneYaw*rad;m.name='一中 · 校训石镌字';m.userData.src='b22';patchGroup.add(m);
 patch('一中 · 校训石基座','b22',move(stoneX,stoneZ,-.33,2.726,stoneYaw),2.036,stoneYaw,17.51,2.65,[[267,398],[1013,406],[1015,518],[265,506]]);
}

;{
 // B003 左侧青瓦，只取瓦面，避开墙、瓦当、树和角标。
 for(const x of [-35.6,35.6]){
   const pos=[],uv=[];
   for(let j=0;j<3;j++){
     const l=x-8.12+j*16.24/3,r=l+16.24/3;
     for(const [u,t,a,b] of [[l,0,4,360],[l,1,5,398],[r,0,128,360],[l,1,5,398],[r,1,128,398],[r,0,128,360]]){
       pos.push(u,11.364-t*2.78,7.08*t);uv.push(a/1280,1-b/720);
     }
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   geo.computeVertexNormals();
   const m=new T.Mesh(geo,picture('b3'));
   m.position.set(271.26588,0,588.98806);m.rotation.y=-53*rad;
   m.name='一中 · 门房'+(x>0?'右':'左')+'绿瓦前坡';m.userData.src='b3';patchGroup.add(m);
 }
}

;{
 const g=(label,u,d,y,w,h,xy)=>{
   const [X,Z,turn]=label.includes('门蓝牌')?openGatePose(u,d):[...move(271.26588,588.98806,u,d,53),53];
   patch('2018 · '+label,'wx1801',[X,Z],y,turn,w,h,xy.map(([x,y])=>[x-57,y-145]));
 };
 g('校门横屏',0,3.47,16.12,22.58,2.34,[[329,390],[603,389],[603,417],[329,420]]);
 g('左门蓝牌',-2.84,.623,6.285,4.69,2.036,[[419,529],[462,528],[462,553],[420,554]]);
 g('右门蓝牌',2.84,.623,6.285,4.69,2.036,[[470,529],[514,529],[514,553],[470,553]]);
 g('左柱竖牌',-12.93,2.497,8.11,1.34,9.51,[[319,455],[333,454],[328,527],[315,526]]);
 g('校门值班提示',-9.49,7.75,3.27,3.9,4.16,[[292,572],[327,571],[319,627],[285,626]]);
 g('入校侧牌',-5.46,6.72,2.58,2.79,2.74,[[339,573],[361,573],[365,611],[339,611]]);
 g('门牌',29.85,5.58,5.86,1.94,1.34,[[807,507],[829,505],[832,519],[810,522]]);
}

;{
 const at=(u,v)=>move(399,507,u,v,14);
 patch('2018 · 操场东侧公告栏','wx1804',at(-49.656,-63.07),3.553,104,13.68,2.71,[[442,190],[486,187],[486,232],[442,227]]);
 patch('2018 · 校道边教学楼底层门','wx1804',at(-47.32,-53.892),3.07,14,1.91,4.33,[[507,194],[536,194],[536,257],[507,255]]);
 const q=patchGroup.children.length;
 patch('2018 · 红色引导牌','wx1804',at(-56.69,-32.65),2.16,fieldSignAngle,1.317,2.827,[[643,238],[667,239],[632,320],[610,311]]);
 let m=patchGroup.children[q];m.rotation.order='YXZ';m.rotation.x=-.28;m.translateZ(.083);
}
el('tex').onclick=()=>{patchGroup.visible=!patchGroup.visible;el('tex').textContent=patchGroup.visible?'实景贴图  ✓':'查看贴图';el('tex').classList.toggle('on',patchGroup.visible);draw()};
const presetsSun=[
 ['午后',[-682,609,521],0xffefd9,2.48,1.61,'#81b3d7','#f1ecd9'],
 ['清晨',[720,374,-230],0xffdcaa,3.5,1.56,'#99bad4','#fff1d7'],
 ['正午',[115,870,318],0xfff7ec,2.48,1.29,'#588fc0','#dfedf1'],
 ['阴天',[400,680,100],0xecf6ff,.35,2.65,'#aebdc8','#f1f3f3'],
 ['傍晚',[-835,193,419],0xffb977,3.92,1.31,'#6d90b9','#ffd8ae'],
 ['雨后',[228,625,-418],0xd9e8fa,.83,2.05,'#7c94a9','#c5d6df'],
 ['晚自习',[121,548,720],0xaec4f4,.31,.44,'#112449','#425e7a']
];
const hemi=scene.children.find(i=>i.isHemisphereLight);
hemi.color.set(0xe4efff);hemi.groundColor.set(0xb8b9b9);
const bounce=new T.DirectionalLight(0xffe8ca,.32);bounce.position.set(0,-150,70);scene.add(bounce);
sun.shadow.bias=-.000125;sun.shadow.normalBias=.26;
const sky=document.createElement('canvas');sky.width=640;sky.height=320;
const skymap=new T.CanvasTexture(sky);skymap.colorSpace=T.SRGBColorSpace;
const skyCtx=sky.getContext('2d');
scene.fog=new T.FogExp2(0xd7dfdf,.00105);
const corridorLight=new T.Vector3();
let sunIndex=0,refreshShade;
function setLight(i){
 sunIndex=i;let [name,xyz,col,intensity,amb,c1,c2]=presetsSun[i];
 const into=-.225*xyz[0]+.974*xyz[2];
 corridorLight.set((-.974*xyz[0]-.225*xyz[2])/Math.max(1,into),xyz[1]/Math.max(1,into),Math.max(0,into/1000)*intensity*.37);
 hemi.intensity=amb;sun.intensity=intensity;sun.color.set(col);
 sun.position.copy(sun.target.position).add(new T.Vector3(...xyz));
 sun.shadow.camera.near=40;sun.shadow.camera.far=1900;sun.shadow.camera.updateProjectionMatrix();
 const grad=skyCtx.createLinearGradient(0,0,0,320);grad.addColorStop(0,c1);grad.addColorStop(.45,c2);grad.addColorStop(1,'#bdc9c9');
 skyCtx.fillStyle=grad;skyCtx.fillRect(0,0,640,320);{
const width=640,height=320;
let img=skyCtx.getImageData(0,0,width,height),px=img.data;
let seedSky=514,rv=new Float32Array(65536);
for(let j=0;j<rv.length;j++){seedSky=seedSky*16807%2147483647;rv[j]=seedSky/2147483647}
function val(x,z){return rv[(x&255)+((z&255)<<8)]}
const mix=(a,b,k)=>a+(b-a)*k,ss=x=>x*x*(3-2*x);
function smooth(x,z){
 let a=Math.floor(x),b=Math.floor(z),u=ss(x-a),v=ss(z-b);
 return mix(mix(val(a,b),val(a+1,b),u),mix(val(a,b+1),val(a+1,b+1),u),v)
}
for(let y=0;y<height*.54;y++)for(let x=0;x<width;x++){
 let u=x/93+17+i*3,v=y/(29+11*(1-y/height))+15,ns=0;
 for(let k=0,a=.53;k<6;k++,a*=.49){ns+=smooth(u,v)*a; u=2.084*u+7;v=2.11*v+11}
 let cloud=Math.min(1,Math.max(0,(ns-.27)*2.43))*(1-ss(Math.min(1,y/(height*.54))));
 for(let j=0;j<3;j++){
 let k=(y*width+x)*4+j;
 px[k]=mix(px[k],(i===1?[255,218,189]:[253,253,251])[j],cloud*.88)
 }
}
skyCtx.putImageData(img,0,0);
}

skymap.needsUpdate=true;
 el('daylight').textContent='☀  '+name+'  ›';el('daylight').setAttribute('aria-label','当前'+name+'，点击切换光照');
 refreshShade?.();
 window.walkDaylight?.();
 renderer.shadowMap.needsUpdate=true
}

// 一中校外住宅远景。06、07、21 中的窗网、红檐和楼群轮廓，位置及幢数为示意。
;(()=>{
 const keep=active,geo={p:[],n:[],c:[]};active=geo;
 const xy=(u,v)=>move(296,336,u,v,14);
 // 操场坐标中整个校区最西一点 u=-231.35。所有住宅及地基在 u < -239。
 const q=axis(296,336,14);
 q(-349,0,219,542,11,'#97978c',-11.18);
 const panel=new T.PlaneGeometry(1,1).rotateY(Math.PI/2).toNonIndexed();
 const glass=['#586161','#727d7b','#545f68','#737e84','#576963','#38454b','#849494'];
 let n=7301;
 function next(){n=n*16807%2147483647;return n/2147483647}
 function block(front,v,w,floors,angle,color,style,ht=7.29){
   const a=14+angle,center=xy(front,v),p=axis(...center,a);
   const flat=(u,z,width,height,y,c)=>stamp(panel,...move(...center,u,z,a),y,1,width,height,a,c);
   const h=ht*floors,depth=24,n=Math.round(w/7.45),bay=(w-2)/n;
   const tint=style===1?'#cab3a1':style===2?'#a99a8f':'#c2bfaf';
   p(-depth/2,0,depth,w,h+.5,color,-.44);
   p(-depth/2,0,depth+.96,w+1,.67,'#ddd9ce',h);
   p(-depth/2,0,depth-1,w-.78,.32,'#867f78',h+.67);
   const tower=w*(next()-.5)*.71;
   p(-12,tower,11,8.17,3.4,color,h+.91);
   p(-12,tower,11.8,8.91,.48,'#d1cabc',h+4.28);
   if(style===1){
     // 06 右侧住宅的红色斜檐，前后两坡。
     for(const s of [-1,1]){
       const g=new T.BoxGeometry(13.21,.48,w+1.45).rotateZ(-s*.206).toNonIndexed();
       stamp(g,...move(...center,-12+s*6.36,0,a),h+1.96,1,1,1,a,'#a9525c');g.dispose();
     }
     p(-12,tower,11.86,8.96,.41,'#98444d',h+4.77);
   }
   for(let j=0;j<=n;j++){
     const z=(j-n/2)*bay;
     if(j%2===0||style===1)p(.21,z,.68,.66,h-.42,color,.23);
   }
   for(let f=0;f<floors;f++){
     const y=ht*f+ht*.59;
     if(style===2||style===3)p(.29,0,.78,w+.3,.32,'#e0ddd3',ht*f+.12);
     for(let j=0;j<n;j++){
       const z=(j-(n-1)/2)*bay, wide=(j%3===1||style===3);
       const width=bay*(wide?.77:.57),height=ht*(wide?.53:.49);
       const u=wide?.85:.13;
       if(wide)p(.37,z,.79,width+.74,ht-.14,color,ht*f+.02);
       flat(u,z,width+.33,height+.39,y,'#a8a6a0');
       flat(u+.03,z,width,height,y,glass[Math.floor(next()*glass.length)]);
       flat(u+.06,z,.15,height,y,'#c1bbb1');
       flat(u+.07,z,width,.17,y+.63,'#c1c1b8');
       if(style===1||next()<.64){
         // 防盗网外伸到窗台前沿，明暗相间的窗扇留在其后。
         for(let k=-3;k<=3;k++)flat(u+.41,z+width*k/6,.082,height+.16,y,'#c1c2b9');
         for(let k of [-1,1])flat(u+.43,z,width+.25,.102,y+k*height*.32,'#b5b7ae');
         p(u+.19,z,.77,width+.51,.21,tint,y-height/2-.17);
       }
       if(f>0&&next()<.51){
         const dz=z+(next()<.5?-1:1)*(width/2-.81);
         p(u+.45,dz,1.01,1.88,1.37,'#e2e0d8',y-height/2-1.71);
         flat(u+.99,dz-.2,.96,.93,y-height/2-1.01,'#888985');
         flat(u+1,dz-.2,.33,.35,y-height/2-1.01,'#b8b6ad');
       }
     }
     for(const s of [-1,1])for(const x of [-6,-17]){
       p(x,s*w/2,4.02,.21,3.38,'#6f7879',y-1.69);
       p(x,s*(w/2+.12),.11,.13,3.38,'#b7b4a8',y-1.69);
     }
   }
 }
 // 正对西看台时，+v 是左侧。留出楼缝让第二排高楼露出。
 // Low silhouette beyond the southwest bend, illustrative only.
 block(-253,262,34,3,-4,'#c3b9ae',1);
 block(-245,304,45,5, 5,'#c5c0b8',2);
 block(-269,376,60,4, 2,'#ceb5a0',3);
 block(-261,215,56,6, 3,'#d9cbb9',3);
 block(-248,153,54,7,-3,'#e3d8c4',2);
 block(-255, 96,49,7, 1,'#caaea2',1);
 block(-251, 41,49,6,-3,'#d0c8bc',3);
 block(-269,-15,51,6,-1,'#cebcae',2);
 block(-252,-71,49,7, 3,'#dedcd0',3);
 block(-249,-120,37,7,-4,'#d1b7a6',1);
 block(-252,-176,61,8, 1,'#d4b7a0',1);
 block(-264,-238,50,6, 3,'#d3cfbf',2);
 // 远处浅色塔楼仅作轮廓。楼层线和暗窗成组，降低远景几何开销。
 for(const [u,v,w,f] of [[-352,141,38,11],[-372,68,28,15],[-401,35,31,12],[-390,-52,27,16],[-369,-123,38,12],[-335,-212,31,10]]){
   q(u,v,28,w,f*7.1+.26,'#c4c6bd',-.25);
   q(u,v,28.91,w+1,.69,'#dde1db',f*7.1);
   q(u,v,14,13,3.71,'#cccdc6',f*7.1+.52);
   for(let j=0;j<f;j++)q(u+14,v,.08,w-3,3.96,'#819092',j*7.1+1.91);
   for(let j=-2;j<=2;j++)q(u+14.1,v+j*w*.17,.3,1.26,f*7.1,'#cbccc1',0);
 }
 active=keep;panel.dispose();
 const g=new T.BufferGeometry();
 for(const [k,arr] of [['position',geo.p],['normal',geo.n],['color',geo.c]])g.setAttribute(k,new T.Float32BufferAttribute(arr,3));
 const houses=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));
 houses.name='校外远景 · 参考照片估计的住宅轮廓';houses.visible=false;
 houses.raycast=()=>{};scene.add(houses);
 // 三维总览和俯视都不绘制。步行、球场镜头和人物模式共享同一批近地远景。
 const prior=scene.onBeforeRender;
 scene.onBeforeRender=function(renderer,world,camera){
   prior.apply(this,arguments);
   const pt=camera.position,x=pt.x-296,z=pt.z-336;
   const u=x*C(rad*14)+z*S(rad*14),v=z*C(rad*14)-x*S(rad*14);
   houses.visible=Boolean(camera.isPerspectiveCamera&&pt.y<68&&u>-220&&u<183&&Math.abs(v)<203);
 };
})();

function actualRender(camera){
 let close=camera===pc;
 scene.fog.density=close?.00174:.000065;
 scene.background=close?skymap:new T.Color(0xe3eae9);
 const lens=close&&window.walkDaylight&&view.lens&&!el('laneMemory').disabled;
 if(window.campusRender)campusRender(camera,lens);
 else renderer.render(scene,camera)
}
{
 const ratio=1.26;
 const stretch=o=>{o.scale.y*=ratio;o.position.y=.8+(o.position.y-.8)*ratio};
 for(let obj of scene.children){
  if(obj.isMesh&&/白石三开间门楼|灯笼、铁艺与门前石狮|门前校务栏、护栏与值班室|檐下斗拱及椽头|2018 校门值勤与公告栏/.test(obj.name))stretch(obj);
 }
 for(let obj of patchGroup.children){
  if(!['gate','v11','b8','b13','b3','a3','wx1801'].includes(obj.userData.src))continue;
  if(/门房|二一八|门牌/.test(obj.name))continue;
  stretch(obj)
 }
}
const litTextures=new Map();
for(const m of patchGroup.children){
 if(!m.isMesh||!m.material.map||m.name.includes('门楣')||m.name.includes('横匾'))continue;
 const old=m.material;
 if(!litTextures.has(old)){
  let mat=new T.MeshStandardMaterial({map:old.map,side:old.side,roughness:.95,metalness:0,color:old.color.clone()});
  if(['v24','v26','v28'].includes(m.userData.src))mat.color.setScalar(1.95);if(m.userData.src==='wx1808')mat.color.setScalar(1.29);if(m.name.includes('绿瓦前坡'))mat.color.setScalar(.59);litTextures.set(old,mat)
 }
 m.material=litTextures.get(old);m.receiveShadow=true;m.castShadow=false;
 if(m.userData.paintOrder)groundPaint(m,m.userData.paintOrder);
 else if(['yxTurfA','yxTurfB','yxTrack','grass'].includes(m.userData.src))groundPaint(m,3);
}

;(()=>{
  const N=256,buf=new Uint8Array(N*N*4);
  let seed=280913;
  const randGrass=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const noise=new Float32Array(N*N);
  for(let i=0;i<noise.length;i++)noise[i]=randGrass()-.5;
  for(let i=0;i<N*N;i++){
    const v=.71*noise[i]+.37*noise[(i+N)%noise.length]+.21*noise[(i+2*N+1)%noise.length];
    const n=Math.round(128+v*168);
    buf[4*i]=buf[4*i+1]=buf[4*i+2]=n;buf[4*i+3]=255;
  }
  const grain=new T.DataTexture(buf,N,N,T.RGBAFormat);
  grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.generateMipmaps=true;
  grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter;
  grain.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),8);
  grain.needsUpdate=true;
  const done=new Set();
  for(const m of patchGroup.children){
    if(!m.name.startsWith('一中 · 草坪 ')||done.has(m.material))continue;
    const mat=m.material,lit=m.userData.src==='yxTurfB';done.add(mat);
    mat.color.set(lit?0x7e954b:0x4c6739);
    mat.roughness=.99;
    mat.customProgramCacheKey=()=>'yx-grass-tuften-v1';
    mat.onBeforeCompile=shader=>{
      shader.uniforms.yxGrain={value:grain};
      shader.vertexShader='varying vec2 yxGround;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nyxGround=(modelMatrix*vec4(position,1.)).xz;');
      shader.fragmentShader='varying vec2 yxGround; uniform sampler2D yxGrain;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
        vec2 field=vec2(dot(yxGround,vec2(-.241922,.970296)),dot(yxGround,vec2(-.970296,-.241922)));
        float fiber=texture2D(yxGrain,field*vec2(.166,.132)).r-.5;
        float mottling=texture2D(yxGrain,field*.026).r-.5;
        float photo=texture2D(map,vMapUv).g;
        vec2 fineUV = field * vec2(.844, .578);
        float strands = texture2D(yxGrain,fineUV).r-.5;
        float fine = texture2D(yxGrain,fineUV*vec2(1.48,2.1)+.32).r-.5;
        diffuseColor.rgb*=clamp(1.0+strands*.6+fine*.42,.63,1.38);
        diffuseColor.rgb*=clamp(.953+fiber*.70+mottling*.20+min(photo,.45)*.34,.44,1.65);
      `);
    };
  }
})();
el('daylight').onclick=()=>{setLight((sunIndex+1)%presetsSun.length);draw()};
{
 const leaves=picture('v32').map;
 for(const m of scene.children){
 if(!m.isMesh||m.isInstancedMesh||!m.material.vertexColors)continue;
 const hedge=/内院花池|红叶丛|园石与棕榈/.test(m.name);const leaf=hedge||m.name.includes('花廊')||m.name.includes('树池')||m.name.includes('树冠')||m.name.includes('古树')||m.name.includes('球场银杏');
 const path=m.name.includes('校门两侧')||/场地|道路|球场|步道|庭院|校道|底座|绿地/.test(m.name);
 if(!leaf&&!path)continue;
 const mat=m.material;
 mat.customProgramCacheKey=()=>'garden-'+leaf+'-'+path+'-'+hedge;
 mat.onBeforeCompile=shader=>{
 shader.uniforms.leafFrame={value:leaves};
 shader.vertexShader='varying vec3 sitePos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsitePos=position;');
 shader.fragmentShader='varying vec3 sitePos;uniform sampler2D leafFrame;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 ${leaf?`if(diffuseColor.g>diffuseColor.b*1.2 && diffuseColor.g>diffuseColor.r*.91 && sitePos.y>3.){
  vec2 lp=vec2(dot(sitePos,vec3(.81,.18,.51)),dot(sitePos,vec3(-.43,.91,.42)))*.18;
  vec2 coord=abs(fract(lp*.5)*2.-1.);
  vec3 pix=texture2D(leafFrame,vec2((172.+coord.x*210.)/1280.,1.-(256.+coord.y*222.)/720.)).rgb;
  float y0=clamp(diffuseColor.g*6.,.31,1.4);
  diffuseColor.rgb=diffuseColor.rgb*.68+pix*y0*.24;
 }` : ''}
 ${path?`if(sitePos.y<1.2){
  vec2 c=sitePos.xz*.77;
  vec2 pavement=vec2(c.x*.974+c.y*.225,-c.x*.225+c.y*.974);
  float n=fract(sin(dot(floor(c*23.),vec2(17.663,39.52)))*4554.1);
  diffuseColor.rgb*=.875+.16*n;
  if(abs(diffuseColor.r-diffuseColor.g)<.15&&diffuseColor.r>.24){
   vec2 l=abs(fract(pavement)-.5);
   float t=smoothstep(.466,.5,max(l.x,l.y))*(1.-smoothstep(.015,.06,length(fwidth(c))));
   diffuseColor.rgb*=1.-.23*t;
  }
 }`:''}`);
 };
 if(hedge){
   const old=mat.onBeforeCompile;
   mat.onBeforeCompile=shader=>{
    old(shader);
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    if(sitePos.y>.85 && (diffuseColor.g>diffuseColor.b*1.28 && diffuseColor.g>diffuseColor.r*1.13 || diffuseColor.r>diffuseColor.g*1.92 && diffuseColor.b>.052)){
      vec2 coord=vec2(dot(sitePos,vec3(.72,.16,.51)),dot(sitePos,vec3(-.43,.88,.42)))*.78;
      vec2 tc=abs(fract(coord*.5)*2.-1.);
      vec3 g=texture2D(leafFrame,vec2((172.+tc.x*210.)/1280.,1.-(256.+tc.y*222.)/720.)).rgb;
      vec2 uv2=abs(fract(vec2(sitePos.x-.31*sitePos.y,sitePos.z+.61*sitePos.y)*.73)*2.-1.);
      vec3 g2=texture2D(leafFrame,vec2((172.+uv2.x*210.)/1280.,1.-(256.+uv2.y*222.)/720.)).rgb;
      float tone=clamp(.79+2.6*g.g+2.7*g2.g,.68,1.45);
      diffuseColor.rgb*=tone;
    }`);
   }
 }
 mat.needsUpdate=true;
 }
}

setLight(0);

// Fine leaf cards are only visible at high quality. Build once on demand.
{
 let foliageIndex;
 function loadFoliage(){
 const img=document.createElement('canvas');img.width=img.height=256;
 const ctx=img.getContext('2d');let n=10441;const next=()=>((n=n*16807%2147483647)/2147483647);
 function leaflet(x,y,sz,q){
  ctx.fillStyle=['#446631','#6a9549','#84a956','#36572a','#739945','#669042','#9fb65e'][q];
  ctx.beginPath();ctx.ellipse(x,y,sz,sz*(.31+.27*next()),next()*Math.PI,0,Math.PI*2);ctx.fill();
 }
 for(let j=0;j<78;j++){
  let a=next()*6.28,b=next()**.55*106,lx=127+Math.cos(a)*b,ly=127+Math.sin(a)*b*.94;
  for(let k=0;k<27;k++){
   let s=next()**.69*22,w=6.28*next();
   leaflet(lx+Math.cos(w)*s,ly+Math.sin(w)*s,2+6.5*next(),Math.min(6,Math.floor(5.8*next()+.25)))
  }
 }
 const map=new T.CanvasTexture(img);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const g=new T.BufferGeometry(),pos=[],ns=[],tex=[],colors=[],ids=[];
 const keepIds=[];
 for(const [x,y,z,r,b,stretch,onWalk] of leafPositions){
  for(let j=0;j<6;j++){
   let theta=(j*2.399+next()*.83),v=next()*1.69-.71,w=Math.sqrt(1-Math.min(.999,v*v)),a=w*C(theta),d=w*S(theta),r2=r*(.90+.2*next()),scale=r*(.72+next()*.25);
   let center=new T.Vector3(x+a*r2,y+b*v*.9,z+d*r2*stretch);
   let normal=new T.Vector3(a,v+.44,d).normalize(),nx=new T.Vector3(0,1,0).cross(normal).normalize(),ny=new T.Vector3().crossVectors(normal,nx);
   const base=pos.length/3,lum=.56+next()*.26+.17*v;
   ids.push(base,base+1,base+2,base,base+2,base+3);
   if(!onWalk)keepIds.push(base,base+1,base+2,base,base+2,base+3);
   for(const [u,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    const f=center.clone().addScaledVector(nx,scale*u).addScaledVector(ny,scale*t);
    pos.push(...f.toArray());ns.push(...normal.toArray());tex.push((u+1)/2,(t+1)/2);colors.push(.88*lum,lum,.94*lum);
   }
  }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(ns,3));g.setAttribute('uv',new T.Float32BufferAttribute(tex,2));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(ids);
 const foliageMat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,map:map,alphaTest:.38,roughness:1});
 const foliage=new T.Mesh(g,foliageMat);foliage.receiveShadow=true;foliage.name='枝梢 · 细叶';scene.add(foliage);
 const full=g.index,part=new T.Uint32BufferAttribute(keepIds,1);

   foliageIndex=on=>g.setIndex(on?part:full);
 }
 window.walkFoliage=on=>{
   if(!foliageIndex&&el('tripQuality')?.value==='2')loadFoliage();
   foliageIndex?.(on);
 };
}


{
 // Bake the ground contact of roofs, trees and footings into one soft local mask.
 const mapEl=document.createElement('canvas');mapEl.width=mapEl.height=2048;
 const ctx=mapEl.getContext('2d');
 ctx.fillStyle='#fff';ctx.fillRect(0,0,2048,2048);ctx.scale(2,2);
 function shade(x,z,w,d,a=0,weight=1){
  ctx.save();ctx.translate(x,z);ctx.rotate(a*rad);
  for(const [spread,k] of [[9,.034],[6,.047],[4,.06],[2.6,.084],[1.5,.094],[.78,.14],[.29,.15]]){
   ctx.fillStyle='rgba(0,0,0,'+k*weight+')';ctx.beginPath();
   ctx.roundRect(-w/2-spread,-d/2-spread,w+2*spread,d+2*spread,spread);ctx.fill();
  }ctx.restore();
 }
 for(const v of B)shade(v.x,v.z,v.w,v.d,v.a);
 for(const vals of [[430,240,31,31,13],[459,646,97,20,14],[323,592,55,15,-6],[591,535,91,24,13],[310,549,18,5,53],[399,330,44,8,103],[620,699,169,25,13],[448,341,12,12,13,.75]])shade(...vals);
 for(const u of [-35.6,-26,-13,13,26,35.6])shade(...move(271.26588,588.98806,u,0,53),Math.abs(u)>31?14.4:3.26,Math.abs(u)>31?10:4.5,53,.9);
 for(const u of [-13,13])shade(...move(271.26588,588.98806,u,5.15,53),2.65,2.85,53,.81);
 for(const [x,z,r] of treeOrigins){
  const rad0=Math.max(3,r*1.4);const grd=ctx.createRadialGradient(x,z,0,x,z,rad0);
  grd.addColorStop(0,'#0000009e');grd.addColorStop(.28,'#00000040');grd.addColorStop(.6,'#00000020');grd.addColorStop(1,'#00000000');
  ctx.fillStyle=grd;ctx.fillRect(x-rad0,z-rad0,2*rad0,2*rad0)
 }
 // 树荫随日照切换。局部阴影仅覆盖老一中，并与实时建筑阴影叠加。
 const canopy=document.createElement('canvas');const texels=1024;
 canopy.width=canopy.height=texels;
 const sunSlope={value:new T.Vector2()};
 const shadeCtx=canopy.getContext('2d'),leafShade=new T.CanvasTexture(canopy);
 leafShade.flipY=false;
 refreshShade=(direction,weight)=>{
   if(startingWalk&&!direction)return;
   shadeCtx.setTransform(1,0,0,1,0,0);shadeCtx.fillStyle='white';shadeCtx.fillRect(0,0,texels,texels);
   const light=direction||(walkMix.value&&sunIndex===0?[-815,652,188]:presetsSun[sunIndex][1]),dx=-light[0]/light[1],dz=-light[2]/light[1];
   const strength=weight??[.29,.3,.33,.054,.145,.09,.023][sunIndex];
   sunSlope.value.set(dx,dz);
   const sc=texels/400;
   shadeCtx.setTransform(sc,0,0,sc,-132*sc,-207*sc);
   let seed=1721;const r=()=>((seed=seed*16807%2147483647)/2147483647);
   for(const [x,z,R] of treeOrigins){
     if(x<120||x>545||z<195||z>632||(walkMix.value&&isWalkTree(x,z)))continue;
     const h=4.4+R*1.04;
     shadeCtx.fillStyle='rgba(0,0,0,'+strength+')';
     for(let j=0;j<48;j++){
       const t=6.283*r(),q=R*Math.sqrt(r()),y=h+(r()-.5)*R;
       shadeCtx.beginPath();shadeCtx.ellipse(x+dx*y+q*C(t),z+dz*y+q*S(t),.32*R,.21*R,t,0,6.284);shadeCtx.fill();
     }
   }
   // Project individual Blender branch tips along the current solar direction.
   if(walkMix.value){
     shadeCtx.fillStyle='rgba(0,0,0,'+Math.min(.31,strength*.93)+')';
     for(const [x,y,z,radius] of walkLeafTips){
       const cx=x+y*dx,cz=z+y*dz;
       for(let i=0;i<5;i++){
         const a=i*2.4+.42*r(),dr=radius*Math.sqrt(r()),h=radius*.43*(r()-.5);
         const w=radius*(.21+.37*r());
         shadeCtx.beginPath();
         shadeCtx.ellipse(cx+dr*C(a)+dx*h,cz+dr*S(a)+dz*h,w,w*.52,a,0,6.2832);
         shadeCtx.fill();
       }
     }
   }
   leafShade.needsUpdate=true;
 };
 refreshShade();
 const mask=new T.CanvasTexture(mapEl);mask.flipY=false;
 const vertex='varying vec3 ap;varying vec3 an;\n';
 const walkLight=new T.TextureLoader().load('@@asset:walk-light.png@@',()=>{if(walkMix.value)draw()});
 walkLight.flipY=false;
 const bakedGround={mask,leafShade,walkLight};
 scene.userData.bakedGround=bakedGround;
 const head='uniform float tripNight;uniform sampler2D campusGrain;uniform vec3 wallTint,roadTint,rubberTint,pavingTint;uniform vec2 sunSlope;uniform sampler2D walkLight;uniform float walkMix;uniform sampler2D leafShade;uniform sampler2D groundAO;\n'+vertex+
 'float aHash(vec2 p){vec3 u=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));u+=dot(u,u.yzx+33.33);return fract((u.x+u.y)*u.z);}\n';
 const porcelain=`
 if(vertical>.8 && ap.y>1. && diffuseColor.r>.31 && abs(diffuseColor.r-diffuseColor.g)<.14){
   vec2 cell=wall*vec2(5.1,2.02);
   vec2 footprint=max(fwidth(cell),vec2(.001));
   vec2 dist=abs(fract(cell+.5)-.5);
   vec2 thickness=vec2(.03,.015);
   vec2 grout=clamp((thickness+.5*footprint-dist)/footprint,vec2(0.),min(vec2(1.),2.*thickness/footprint));
   grout*=1.-smoothstep(vec2(.24),vec2(.73),footprint);
   float drip=sin(7.*wall.x+sin(2.4*wall.x))*.5+.5;
   float weather=exp(-2.7*mod(1.85-wall.y,6.05));
   diffuseColor.rgb*=1.-.55*max(grout.x,grout.y)-.12*weather*(.34+drip);
   diffuseColor.rgb*=.973+.044*aHash(floor(cell));
   // Rain washes lime and dust from floor bands. Occasional replacement tiles stay pale.
   float age=walkNoise(wall*vec2(.26,.44));
   float sillDrop=mod(6.68-ap.y,6.05);
   float ribs=walkNoise(vec2(wall.x*6.4+.19*sin(ap.y),ap.y*.39));
   float track=smoothstep(.42,.79,.66*ribs+.34*age)*exp(-sillDrop*.89);
   float heel=(1.-smoothstep(.8,1.78+age*.92,ap.y))*smoothstep(.33,.81,ribs+.22*age);
   float calcium=.042*smoothstep(.73,.78,walkNoise(wall*4.7))*(heel+track);
   float tileId=aHash(floor(cell));
   float repair=smoothstep(.974,.993,tileId)*(1.-smoothstep(.12,.7,length(footprint)));
   float dust=.075*age+.29*track+.39*heel+.053*walkNoise(wall*1.9);
   diffuseColor.rgb*=mix(vec3(1.04,1.025,1.)-vec3(.98,.93,1.03)*dust,vec3(1.09,1.07,1.02),repair);
   float chips=texture2D(campusGrain,wall*vec2(.41,.27)).g-.5;
   float veil=texture2D(campusGrain,wall*vec2(.157,.042)).g-.5;
   diffuseColor.rgb*=wallTint*(1.+.32*chips+.15*veil);
   diffuseColor.rgb+=calcium;
   if(walkMix>.5){
     float run=walkNoise(vec2(2.9*wall.x+.12*ribs,.093*ap.y));
     float stain=smoothstep(.51,.79,run)*smoothstep(.31,.86,age+.23*ribs);
     float tide=1.-smoothstep(1.08,1.85+run,ap.y);
     diffuseColor.rgb*=1.-vec3(.21,.18,.25)*(tide*(.27+age)+stain*exp(-sillDrop*.43));
   }
   if(walkMix>.5&&ap.y<14.){
     vec2 uvSun=(ap.xz+sunSlope*ap.y-vec2(132.,207.))/400.;
     float penumbra=1.-texture2D(leafShade,clamp(uvSun,.001,.999)).r;
     diffuseColor.rgb*=1.-vec3(.26,.21,.15)*penumbra*(1.-smoothstep(5.,13.,ap.y));
   }
 }
 if(vertical>.82 && ap.y>1. && diffuseColor.b>1.21*diffuseColor.r && diffuseColor.b>.046){
   float pane=sin(wall.x*28.+sin(wall.x*3.))*.5+.5;
   diffuseColor.rgb*=.85+.24*pane;
   diffuseColor.rgb+=vec3(.026,.055,.076)*smoothstep(-.34,.22,normalize(cameraPosition-ap).y+.36);
 }
 `;
 const groundShade=`
 if(ap.y<1.72 && an.y>.61){
   vec2 uv=(ap.xz+sunSlope*ap.y-vec2(132.,207.))/400.;
   vec2 d=min(uv,1.-uv);
   float amount=smoothstep(.0,.032,min(d.x,d.y));
   float sky=texture2D(leafShade,uv).r;
   diffuseColor.rgb*=mix(vec3(1.),vec3(.58,.64,.72),amount*(1.-sky));
 }
 `;
 const walkNoise=`
 float walkNoise(vec2 p){
   vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(aHash(i),aHash(i+vec2(1.,0.)),f.x),mix(aHash(i+vec2(0.,1.)),aHash(i+1.),f.x),f.y);
 }
 `;
 const surf=`
  float fadeAO=1.-smoothstep(1.2,9.,ap.y);
  float ao=texture2D(groundAO,ap.xz/1024.).r;
  diffuseColor.rgb *= mix(1.,ao,fadeAO*.88);
  float vertical=1.-abs(an.y);
  vec2 wall=vec2(ap.x*.96+ap.z*.227,ap.y);
  if(abs(an.x)>.68)wall.x=ap.z*.96-ap.x*.227;
  float jitter=aHash(floor(wall*vec2(.265,.165)));
  float damp=1.-smoothstep(.45,2.64,ap.y);
  diffuseColor.rgb*=1.-.19*damp*vertical;
  if(vertical>.76 && ap.y>1.){
   if(diffuseColor.r>.36 && abs(diffuseColor.r-diffuseColor.g)<.19){
    #ifndef YX_PORCELAIN
     vec2 grid=wall*vec2(2.55,3.93);
    vec2 dist=abs(fract(grid)-.5);float tile=smoothstep(.435,.5,max(dist.x,dist.y));
    float visible=1.-smoothstep(.19,.64,length(fwidth(grid)));
    diffuseColor.rgb*=(.934+.043*jitter)* (1.-visible*(.13*tile+.062*aHash(floor(grid))));
     #endif
    diffuseColor.rgb*=.88+.12*smoothstep(0.,.56,mod(6.79-ap.y,6.05));
   }else if(diffuseColor.b>diffuseColor.r*1.2 && diffuseColor.g>diffuseColor.r*1.13 && diffuseColor.r<.25){
     vec3 viewDir=normalize(cameraPosition-ap);
     float f=pow(1.-clamp(abs(dot(normalize(an),viewDir)),0.,1.),3.);
     float stripe=fract(wall.x*.24);float blind=smoothstep(.55,.75,jitter)*(1.-smoothstep(.12,.45,stripe));
     float q=sin(wall.x*2.5+ap.y*.31)+sin(wall.x*5.);
     diffuseColor.rgb*=.50+.36*jitter+.155*sin(ap.y*.9);
     diffuseColor.rgb+=vec3(.064,.084,.095)*(.24+1.4*f+.085*q+.012*ap.y)+blind*vec3(.064,.057,.043);
   }
  }
  // Rain collects near the vine-covered beams, and splashes stain the column feet.
  #ifdef YX_VINE
   if(ap.y<6.36 && diffuseColor.r>=diffuseColor.g*.97 && diffuseColor.b>.08){
     vec2 vineP=vec2(dot(ap.xz,vec2(.974,.225)),dot(ap.xz,vec2(-.225,.974)));
     vec2 coord=mix(vineP,wall,vertical);
     float mottled=texture2D(campusGrain,coord*vec2(.27,.15)).g-.5;
     float line=walkNoise(coord*vec2(4.7,1.1));
     float age=smoothstep(.14,.83,line*.62+.4*walkNoise(coord*1.4));
     float base=1.-smoothstep(1.09,1.36+.79*age,ap.y);
     float top=smoothstep(4.8,5.9,ap.y+.43*age);
     diffuseColor.rgb*=pavingTint*(1.+.46*mottled-.33*base*age-.57*age*top);
     if(vertical>.75)diffuseColor.rgb*=vec3(1.04,.965,.94);
   }
  #endif
  // R near occlusion, G cosine sky exposure, B approximate diffuse bounce.
  if(walkMix>.5 && ap.x>230. && ap.x<406. && ap.z>370. && ap.z<626.){
    vec2 uv=(ap.xz-vec2(230.,370.))/vec2(176.,296.);
    vec3 irradiance=texture2D(walkLight,uv).rgb;
    vec2 uvEdge=min(uv,vec2(1.,512./592.)-uv);
    float zone=smoothstep(.0,.05,min(uvEdge.x,uvEdge.y));
    float nearSurface=(1.-smoothstep(1.2,5.,ap.y))*zone;
    diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.44,.56,.65),vec3(1.08,1.065,1.02),irradiance.g)*
      (.48+.52*irradiance.r)+vec3(.15,.095,.048)*irradiance.b,nearSurface);
    if(vertical>.76 && ap.y>.7 && ap.y<35. && ap.x>320.){
      vec2 delta=ap.xz-vec2(399.,507.);
      vec2 loc=vec2(dot(delta,vec2(.970296,.241922)),dot(delta,vec2(-.241922,.970296)));
      float s=abs(an.x)>.65?loc.y+71.6:loc.x+67.13;
      float depth=abs(an.x)>.65?abs(loc.x+49.13):abs(loc.y+53.6);
      if(depth<1.89&&s>.01&&s<87.99&&ap.y<19.82){
        vec3 baked=texture2D(walkLight,vec2(s/88.,(512.+4.*ap.y)/592.)).rgb;
        diffuseColor.rgb*=mix(vec3(1.),vec3(.49,.54,.59)+.28*baked.r+.36*baked.g+
          vec3(.21,.137,.062)*baked.b,1.-smoothstep(.9,1.89,depth));
      }
      // Rain streaks start below each sill; pale mineral deposits remain at tile edges.
      if(diffuseColor.r>.21 && abs(diffuseColor.g-diffuseColor.r)<.12){
        float u=abs(an.x)>.65?loc.y:loc.x;
        float course=mod(6.69-ap.y,6.05);
        float speck=walkNoise(wall*4.6);
        float runoff=walkNoise(vec2(u*3.71,ap.y*.33))*.64+walkNoise(vec2(u*12.,ap.y*.57))*.36;
        float streak=smoothstep(.48,.79,runoff)*exp(-.87*course);
        float patina=walkNoise(wall*vec2(.56,.97));
        float foot=(1.-smoothstep(.72,1.98+.86*patina,ap.y))*smoothstep(.36,.78,runoff);
        float sill=1.-smoothstep(.04,.22,course);
        float grime=.45*streak+.14*sill+.107*speck+.135*patina+.41*foot;
        diffuseColor.rgb*=vec3(1.033,1.025,1.004)-grime*vec3(.94,.98,1.02);
      }
    }
  }
  if(ap.y<1.35 && an.y>.7){
   // 老校区路面颗粒、补丁与弯道上沿行进方向的磨损。
   vec2 d18=ap.xz-vec2(296.,336.);
   vec2 uv18=vec2(dot(d18,vec2(-.241922,.970296)),dot(d18,vec2(-.970296,-.241922)));
   float lane18=length(vec2(max(abs(uv18.x)-60.,0.),uv18.y));
   if(lane18>67.5 && lane18<80.5 && ap.y<.57){
     float sand=texture2D(campusGrain,uv18*.277).r-.5;
     diffuseColor.rgb*=rubberTint*(1.+.27*sand);
     float wear=sin((lane18-67.52)*3.021)*.5+.5;
     float patchy=sin(dot(ap.xz,vec2(.29,.16)))+cos(ap.x*.58+ap.z*.12);
     diffuseColor.rgb*=.94+.079*patchy+.11*wear+.21*(aHash(floor(ap.xz*28.))-.5);
   }
   if(uv18.y< -83. && uv18.y> -92. && abs(uv18.x)<72. && ap.y<.72){
     vec2 p=uv18+vec2(.16*sin(uv18.y*5.),.055*cos(uv18.x*5.));
     float crack=abs(p.y+87.1+.61*sin(p.x*.73)+.16*sin(3.8*p.x));
     diffuseColor.rgb*=.91+.1*aHash(floor(p*7.))-.4*(1.-smoothstep(.004,.064,crack))*smoothstep(.21,.7,cos(.19*p.x));
   }
   float grad=aHash(floor(ap.xz*2.8));float fine=aHash(floor(ap.xz*19.));
   diffuseColor.rgb*=.94+.049*grad+.059*fine;
   if(walkMix>.5 && ap.x>225. && ap.x<454. && ap.z>303. && ap.z<632. && abs(diffuseColor.r-diffuseColor.g)<.065){
     vec2 p=ap.xz;
     float px=max(.001,length(fwidth(p)));
     float gritFine=texture2D(campusGrain,p*.49).r-.5;
      float gritSoft=texture2D(campusGrain,p*.138).r-.5;
      float variation=walkNoise(p*.42)*.12+walkNoise(p*1.55)*.07+walkNoise(p*.087)*.21;
     if(ap.y>.851 && ap.y<.87 && ap.x>281. && ap.x<335. && ap.z>482. && ap.z<528.){
       vec2 st=vec2(dot(p,vec2(.9703,.2419)),dot(p,vec2(-.2419,.9703)))/vec2(1.11,.56);
       st.x+=.5*mod(floor(st.y),2.);
       vec2 edge=(.5-abs(fract(st)-.5))*vec2(1.11,.56);
       float grout=1.-smoothstep(.006,.014+px*.45,min(edge.x,edge.y));
       diffuseColor.rgb*=pavingTint*vec3(.92,.85,.81)*(.74+.22*gritFine+variation*.54+.15*aHash(floor(st))-.44*grout*(1.-smoothstep(.1,.42,px)));
     }else if(ap.x>390. && ap.z<356. && ap.y<1.08){
       vec2 uv=mat2(.97437,-.22495,.22495,.97437)*(p-vec2(406.,330.));
       vec2 st=uv/vec2(1.43,.91);
       vec2 edge=(.5-abs(fract(st)-.5))*vec2(1.43,.91);
       float groove=min(edge.x,edge.y);
       float seam=(1.-smoothstep(.004,.018+px*.37,groove))*(1.-smoothstep(.06,.23,px));
       float damp=(1.-smoothstep(.02,.22,groove))*smoothstep(.45,.84,walkNoise(p*1.61));
       diffuseColor.rgb*=pavingTint*(.89+.14*aHash(floor(st))+.33*gritFine+.26*gritSoft+.25*variation-.34*seam-.22*damp);
     }else if(ap.x<390. && diffuseColor.r<.44 && ap.y<1.08){
       // Weathered sealcoat with faint patch boundaries, buffed aggregate and hairline splits.
       float pxWeight=1.-smoothstep(.055,.41,px);
       float islands=walkNoise(p*.16+5.*walkNoise(p*.047));
       float aggregate=walkNoise(p*2.5)*.21+walkNoise(p*7.9)*.15+walkNoise(p*16.1)*.38;
       float grit=.37*(aHash(floor(p*40.))-.5)+.32*(aHash(floor(p*19.2))-.5);
       float crack=abs(walkNoise(p*.48+.065*walkNoise(p*3.8))-.45);
       float hair=(1.-smoothstep(.001,.007+px*.04,crack))*smoothstep(.61,.76,islands);
       float asphaltPatch=smoothstep(.63,.68,islands)*.081;
       float fleck=smoothstep(.62,.72,aggregate)*.44;
       float chips=(aggregate-.37+grit+fleck-.46*hair)*pxWeight;
       float slate=dot(diffuseColor.rgb,vec3(.27,.54,.19));
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.13+.29*slate),.58)*
         roadTint*vec3(1.044,1.03,.997)*(.78+variation+asphaltPatch+.74*chips+.38*gritFine+.22*gritSoft);
       diffuseColor.rgb+=vec3(.011,.014,.018)*pow(1.-max(0.,normalize(cameraPosition-ap).y),5.);
     }
   }
  }
 `;
 for(const obj of scene.children){
  if(!obj.isMesh||obj.isInstancedMesh||obj.userData.groundPaint||!obj.material.vertexColors||obj.material.map)continue;
  const mat=obj.material,prior=mat.onBeforeCompile.bind(mat),key=mat.customProgramCacheKey();
  const schoolWall=/一中 · (建筑 0[234]|勤学楼勤思楼|拱廊蓝窗|内院外廊|教学内院窗台|篮球场三层外廊|三层楼西端|六层回廊|电视支架与山墙|宿舍粉砖|宿舍背廊)/.test(obj.name);
  const vine=/花廊和庭院|石径与园凳|排水篦与石阶/.test(obj.name);
   const surface=(vine?'#define YX_VINE\n':'')+(schoolWall?'#define YX_PORCELAIN\n':'')+surf+groundShade+(schoolWall?porcelain:'');
  mat.customProgramCacheKey=()=>'ao-18-v3-'+vine+'-'+schoolWall+'-'+key;
  mat.onBeforeCompile=(sh,r)=>{
    prior(sh,r);
    sh.uniforms.tripNight=tripNight;sh.uniforms.campusGrain={value:campusGrain};
     sh.uniforms.wallTint={value:sampleTint('wall',.59)};
     sh.uniforms.roadTint={value:sampleTint('road',.78)};
     sh.uniforms.rubberTint={value:sampleTint('track',.33)};
     sh.uniforms.pavingTint={value:sampleTint('ground',.62)};
     sh.uniforms.sunSlope=sunSlope;sh.uniforms.walkLight={value:walkLight};sh.uniforms.walkMix=walkMix;sh.uniforms.groundAO={value:mask};sh.uniforms.leafShade={value:leafShade};
    sh.vertexShader=vertex+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nap=position;an=normal;');
    sh.fragmentShader=head+walkNoise+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+surface);
    if(schoolWall)sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
       if(tripNight>.001&&vertical>.66&&ap.y>1.2){
         float suite=aHash(floor(vec2(wall.x/6.,(ap.y-.8)/6.05)));
         float occupied=step(.29,suite)*smoothstep(.015,.19,tripNight-1.1*(suite-.29));
         float windowBand=smoothstep(.61,1.9,mod(ap.y-.68,6.05))*(1.-smoothstep(4.98,5.92,mod(ap.y-.68,6.05)));
         float glass=step(diffuseColor.r*1.28,diffuseColor.b)*step(.037,diffuseColor.b);
         vec3 tube=mix(vec3(.78,.91,.87),vec3(1.,.768,.448),aHash(floor(wall/6.)));
         outgoingLight+=tube*(.082*diffuseColor.rgb+.67*glass)*windowBand*occupied;
       }
       #include <opaque_fragment>`);
  };mat.needsUpdate=true;
 }
}

var readySun=true;{
 sources.sdAir={url:'@@asset:textures-066.jpg@@'};
sources.sdFront={url:'@@asset:textures-067.png@@'};
sources.sdGate={url:'@@asset:textures-068.png@@'};
const pick={laneway:['wx1804','wx1817','wx1815','wx1803'],boards:['wx1803','a37'],gate1:['wx1801','wx2201','wx2210','b3','b8','b13','a3','v11'],archway:['wx2202','v24','a54','v26'],oldcourt:['wx1816','wx1807','wx1803','a37','wx2204','v50','b93'],library:['wx1808','v32','a55'],cliff:['wx2205','v64'],left:['wx1805','wx2208','b31','b98','v7'],all:['b81','b93','v7'],right:['b81','sdAir'],topv:['v7','b98'],quad:['a54','v28'],stone:['wx1802','b22','b3'],west:['wx1810','wx1805','v76','wx2203','b64'],gate2:['sdGate'],aerial:['sdAir','b81'],northwing:['sdAir','b81'],southwing:['sdFront','b84'],garden:['wx1814','wx2206','a50','b88'],dome:['b81','b84']};
 const captions={};
 pick.underWest=pick.west;
 pick.courtWalk=pick.quad;
 pick.dorm=['b88','a50'];pick.dormRear=pick.dorm;
 pick.trackDay=['wx1805','wx1810'];pick.basketDay=pick.oldcourt;
 pick.arbor=pick.garden;pick.classFront=pick.quad;
 const landRefs=location.protocol==='file:'?/*landscape-refs*/{}:{};
 for(const k in gardenViews)pick[k]=pick[k==='camphorCliff'?'cliff':k==='stadium'?'west':k==='island'?'boards':'garden'].slice();
 for(const [id,list] of Object.entries(landRefs)){
   const k=id==='cliff'?'camphorCliff':id,ids=[];
   for(const [key,label] of list){
     if(!/^(local-[1-5]-\d{2}|campus-\d{2})$/.test(key))continue;
     const dir=key.startsWith('campus-')?'local-campus/':'local-landscapes/';
     sources[key]={url:dir+key+'.jpg'};captions[key]=label;ids.push(key);
   }
   const extras=ids.filter(key=>!pick[k]?.includes(key));
   if(gardenViews[k]||['arbor','dorm','dormRear','courtWalk','classFront','underWest'].includes(k))pick[k]=[...extras,...pick[k]];
   else if(pick[k])pick[k]=[...pick[k],...extras];
   if(k!==id&&pick[id])pick[id]=[...pick[id],...ids];
 }
 pick.homeward=pick.laneway;
 window.hasCampusRefs=!!landRefs.classFront;
 const choose=()=>document.querySelector('#menu button.on').id;
 let refIndex=0;
 function compare(next=false){
 const frame=choose()==='journey'?({'老校门':'gate1','校训石':'stone','操场校道':'laneway','教学楼':'archway','楼梯口':'quad','二楼外廊':'courtWalk','教室':'classFront'}[campusTrip.label]):choose();
 const keys=pick[frame]||pick.all;refIndex=next?(refIndex+1)%keys.length:0;
 const key=keys[refIndex],n=Number(key.slice(1));
 el('refshot').onerror=captions[key]?()=>{
   keys.splice(refIndex,1);refIndex--;compare(true);
 }:null;
 el('refshot').src=sources[key].url;
 el('reftext').textContent=captions[key]?captions[key]+' · 本地参考　'+(refIndex+1)+' / '+keys.length:key.startsWith('wx')?('20'+key.slice(2,4)+' 年 · 永兴生活网　 '+(refIndex+1)+' / '+keys.length):Number.isFinite(n)?('视频 '+({v:'1',a:'2',b:'3'})[key[0]]+' · 约 '+(key.startsWith('v')?n-1:n-.5)+' 秒　 /　'+(refIndex+1)+' / '+keys.length):'树德中学 · 现场照片';
 if(choose()==='arbor'&&!captions[key])el('reftext').textContent='南园周边参考 · '+el('reftext').textContent;
 if(choose()==='homeward')el('reftext').textContent='校道环境参考 · '+el('reftext').textContent;
 if(choose()==='underWest'&&!captions[key])el('reftext').textContent='看台外观 · '+el('reftext').textContent;
 if(choose()==='classFront'||choose()==='dormRear')el('reftext').textContent='建筑细节参考 · '+el('reftext').textContent;
 el('refNext').hidden=keys.length===1;
 }
 el('refNext').onclick=()=>compare(true);

 el('compare').onclick=()=>{let v=document.body.classList.toggle('split');el('compare').classList.toggle('on',v);el('compare').textContent=v?'关闭对照':'实景对照';if(v)compare();resize()};
 el('menu').addEventListener('click',e=>{if(e.target.id in presets){if(document.body.classList.contains('split'))compare()}});
}


;(()=>{
 // Only synthesised grains are packed. Photos stay in the local comparison directories.
 const tx=campusGrain;
 const enabled={value:tx?1:0};
 const previous=el('tex').onclick;
 el('tex').onclick=()=>{enabled.value=tx&&!patchGroup.visible?1:0;previous()};
 for(let m of scene.children){
  if(!m.isMesh||!m.name.includes('一中 · 南园')||!m.material.vertexColors)continue;
  const material=m.material,old=material.onBeforeCompile.bind(material),id=material.customProgramCacheKey();
  const rock=m.name.endsWith('叠石'),leaf=m.name.endsWith('松枝及绿篱')||m.name.endsWith('苏铁');
  material.customProgramCacheKey=()=>id+'-pool-'+rock+'-'+leaf;
  material.onBeforeCompile=(sh,renderer)=>{
   old(sh,renderer);
   sh.uniforms.yxSurface={value:tx};sh.uniforms.detail26=enabled;
   sh.fragmentShader='uniform sampler2D yxSurface;uniform float detail26;\n'+sh.fragmentShader.replace('#include <roughnessmap_fragment>',`
     vec2 uv26=vec2(dot(ap,vec3(.91,.06,.47)),dot(ap,vec3(.26,.92,-.48)));
     vec2 uvb=abs(fract(uv26*.73)*2.-1.);
     if(${leaf?'true':'false'} && diffuseColor.g>diffuseColor.r*1.075&&diffuseColor.g>diffuseColor.b*1.25){
       vec3 leaves=vec3(texture2D(yxSurface,uv26*.33).b*.32);
       diffuseColor.rgb*=mix(vec3(1.),vec3(.79)+min(vec3(.41),1.35*leaves),detail26);
     }else if(${rock?'true':'false'}){
       vec3 rock=vec3(texture2D(yxSurface,uv26*.31).a*.31);
       diffuseColor.rgb*=mix(vec3(1.),.59+2.72*rock,detail26);
     }
     if(ap.y<1.25){
       vec2 rel=ap.xz-vec2(483.,596.77);
       vec2 local=mat2(-.97437,.22495,-.22495,-.97437)*rel;
       if(abs(ap.y-1.031)<.003 && an.y>.8){
         vec2 p=local/.56;
         vec2 aa=max(fwidth(p),vec2(.001));
         vec2 joint=1.-smoothstep(vec2(.017)-.5*aa,vec2(.017)+.5*aa,abs(fract(p+.5)-.5));
         float grid=max(joint.x,joint.y)*(1.-smoothstep(.18,.65,max(aa.x,aa.y)));
         diffuseColor.rgb*=(1.12+.115*aHash(floor(p+.5)))*(1.-.66*grid);
         vec2 bumps=fract(4.*p)-.5;
         diffuseColor.rgb*=1.-.18*(1.-smoothstep(.06,.22,length(bumps)))*(1.-smoothstep(.055,.16,length(aa)));
       }
       float edge=length(local-vec2(-5.62,1.14))-3.73;
       float shadow=min(edge,length((local-vec2(6.68,-.72))*vec2(1.,.94))-5.24);
       diffuseColor.rgb*=.52+.48*smoothstep(-.17,.96,shadow);
     }
     #include <roughnessmap_fragment>`);
  };
  material.needsUpdate=true;
 }
})();

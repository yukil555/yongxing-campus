function makeGround(scene,stage) {
  const size = 8, radius = .54, grid = new Map();
  const cell = x => Math.floor(x / size);
  const key = (i,j) => i + 65536*j;
  // 墙边在建表时向外多占一格以内的角色半径，移动时只查所在格。
  function insert(item, x0,z0,x1,z1, wall) {
    const r = wall ? radius+.06 : .001;
    const endX=cell(x1+r), endZ=cell(z1+r);
    for(let j=cell(z0-r);j<=endZ;j++) for(let i=cell(x0-r);i<=endX;i++) {
      const k=key(i,j);
      let g=grid.get(k);
      if(!g) grid.set(k,g={top:[],side:[]});
      (wall ? g.side : g.top).push(item);
    }
  }
  for(const m of scene.children) {
    if(m.userData?.crown || m.userData?.groundPaint || !m.isMesh || !m.material?.vertexColors || m.material.map || /枝梢|细叶/.test(m.name)) continue;
    const p=m.geometry?.attributes?.position?.array;
    if(!p || m.geometry.index) continue;
    const sy=m.scale?.y ?? 1, oy=m.position?.y ?? 0;
    let prev;
    for(let k=0;k+8<p.length;k+=9) {
      const a=p[k+1]*sy+oy,b=p[k+4]*sy+oy,c=p[k+7]*sy+oy;
      const lo=Math.min(a,b,c), hi=Math.max(a,b,c);
      if(lo>7.5 || hi<-.05) continue;
      const flat=hi-lo<.003;
      if(flat ? hi>2 : hi<.6 || hi-lo<.12) continue;
      const x=p[k],z=p[k+2],X=p[k+3],Z=p[k+5],u=p[k+6],v=p[k+8];
      const dx=X-x,dz=Z-z,ex=u-x,ez=v-z, det=dx*ez-dz*ex;
      if(flat) {
        // Posts and hoop bases still block sideways motion, but do not raise the feet.
        if(m.userData?.obstacleOnly || Math.abs(det)<.003) continue;
        // 预存重心坐标的系数。
        insert({x,z,a:ez/det,b:-ex/det,c:-dz/det,d:dx/det,y:hi},
          Math.min(x,X,u),Math.min(z,Z,v),Math.max(x,X,u),Math.max(z,Z,v),false);
        continue;
      }
      // Let the normal step-height check handle the edge of the playing slab.
      if(m.userData?.floorOnly)continue;
      // 垂直面投影到地面的最长边。墙体两片三角形通常投成同一条边。
      const l0=dx*dx+dz*dz, l1=ex*ex+ez*ez, l2=(u-X)**2+(v-Z)**2;
      const len=Math.max(l0,l1,l2);
      if(len<.0001 || det*det>.0016*len) continue;
      let ax=l2>l0 && l2>l1 ? X:x, az=l2>l0 && l2>l1 ? Z:z;
      let bx=len===l0 ? X:u, bz=len===l0 ? Z:v;
      if(ax>bx || (ax===bx && az>bz)) {const tx=ax,tz=az; ax=bx;az=bz;bx=tx;bz=tz}
      if(prev && prev.x===ax && prev.z===az && prev.bx===bx && prev.bz===bz && prev.lo===lo && prev.hi===hi) continue;
      prev={x:ax,z:az,bx,bz,dx:bx-ax,dz:bz-az,inv:1/len,lo,hi,seen:0};
      insert(prev,ax,Math.min(az,bz),bx,Math.max(az,bz),true);
    }
  }
  function floor(x,z) {
    const deck=stage?.floor(x,z);
    if(deck!=null)return deck;
    const g=grid.get(key(cell(x),cell(z)));
    let y=0;
    if(g) for(const t of g.top) {
      if(t.y<=y) continue;
      const dx=x-t.x,dz=z-t.z, u=t.a*dx+t.b*dz, v=t.c*dx+t.d*dz;
      if(u>=-1e-6 && v>=-1e-6 && u+v<=1.000001) y=t.y;
    }
    return y;
  }
  function move(x,z,dx,dz) {
    const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.32));
    dx/=n; dz/=n;
    for(let i=0;i<n;i++) {
      const stair=stage?.step(x,z,dx,dz);
      if(stair){[x,z]=stair;continue}
      const foot=floor(x,z);
      let a=x+dx, b=z+dz;
      for(let j=0;j<3;j++) {
        const g=grid.get(key(cell(a),cell(b)));
        if(!g) break;
        let hit=false;
        for(const w of g.side) {
          if(w.hi<foot+.48 || w.lo>foot+2.78) continue;
          const u=a-w.x,v=b-w.z,t=Math.max(0,Math.min(1,(u*w.dx+v*w.dz)*w.inv));
          const nx=u-w.dx*t,nz=v-w.dz*t, d2=nx*nx+nz*nz;
          if(d2>=radius*radius) continue;
          if(d2<1e-10) {a=x;b=z;break}
          const k=(radius+.0001)/Math.sqrt(d2)-1;
          a+=nx*k; b+=nz*k; hit=true;
        }
        if(!hit) break;
      }
      if(floor(a,b)<=foot+.52){x=a;z=b}
    }
    return [x,z];
  }
  let serial=0;
  function camera(x,z,dx,dz,y0,y1) {
    const length=Math.hypot(dx,dz);
    if(length<1e-6) return 1;
    const n=Math.ceil(length/(size*.5)), mark=++serial;
    let best=1;
    // 逐格采样视线，格中用线段精确相交并插值该处的镜头高度。
    const i0=cell(Math.min(x,x+dx)), i1=cell(Math.max(x,x+dx));
    const j0=cell(Math.min(z,z+dz)), j1=cell(Math.max(z,z+dz));
    for(let j=j0;j<=j1;j++) for(let i=i0;i<=i1;i++) {
      const g=grid.get(key(i,j));
      if(!g) continue;
      for(const w of g.side) {
        if(w.seen===mark) continue;
        w.seen=mark;
        const det=dx*w.dz-dz*w.dx;
        if(Math.abs(det)<1e-9) continue;
        const a=w.x-x,b=w.z-z,t=(a*w.dz-b*w.dx)/det;
        if(t<=0 || t>=best) continue;
        const s=(a*dz-b*dx)/det;
        if(s<0 || s>1) continue;
        const y=y0+(y1-y0)*t;
        if(y>=w.lo-.23 && y<=w.hi+.23) best=t;
      }
    }
    return best===1 ? 1 : Math.max(0,best-.44/length);
  }
  return {floor,move,camera};
}

;
// 课间十分钟 · 界面。独立于 Three.js 的渲染区域和输入控制器。

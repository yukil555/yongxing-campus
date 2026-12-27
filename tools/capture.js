// Executed in the local page's main world by export_glb.py.
async () => {
  const rows = [], images = [], textures = new Map(), skipped = [];
  let sign = 0;
  function pack(attr) {
    if (!attr) return null;
    if (attr.isInterleavedBufferAttribute || attr.normalized ||
        !(attr.array instanceof Float32Array || attr.array instanceof Uint16Array ||
          attr.array instanceof Uint32Array || attr.array instanceof Uint8Array))
      throw Error("Unsupported attribute storage: " + attr.name);
    const a = attr.array, u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
    let raw = "";
    for (let i=0; i<u.length; i+=16384) raw += String.fromCharCode(...u.subarray(i,i+16384));
    return [a.constructor.name, attr.itemSize, btoa(raw)];
  }
  async function saveImage(t, id) {
    if (textures.has(t)) return textures.get(t);
    t.updateMatrix();
    if (!t.matrix.equals(new THREE.Matrix3()) || t.channel !== 0)
      throw Error("Unexpected texture transform for " + id);
    const img = t.image;
    if (img.decode) await img.decode();
    let url = img.toDataURL ? img.toDataURL("image/png") : img.src;
    if (!/^data:image\/(jpeg|png);base64,/.test(url)) throw Error("Invalid image: "+id);
    if(id==='yxTurfA'||id==='yxTurfB'){
  const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const g=c.getContext('2d');
  g.drawImage(img,0,0);const a=g.getImageData(0,0,c.width,c.height);
  for(let j=0;j<a.data.length;j++)if(j%4!==3){let q=a.data[j]/255;let t=(q<=.04045?q/12.92:((q+.055)/1.055)**2.4)*(id==='yxTurfA'?1.76:2.22);
  a.data[j]=Math.round(255*(t<.0031308?t*12.92:1.055*t**(1/2.4)-.055))}
  g.putImageData(a,0,0);url=c.toDataURL('image/png')
 }
 const k = images.length;
    images.push({name:id, url, photo:!t.isCanvasTexture, w:img.naturalWidth||img.width, h:img.naturalHeight||img.height,
      linear:t.magFilter===THREE.LinearFilter,
      min:[9728,9984,9986,9729,9985,9987][t.minFilter-THREE.NearestFilter],
      mirrored:t.wrapS===THREE.MirroredRepeatWrapping && t.wrapT===THREE.MirroredRepeatWrapping,clamp:t.wrapS===THREE.ClampToEdgeWrapping && t.wrapT===THREE.ClampToEdgeWrapping});
    textures.set(t,k);
    return k;
  }
  scene.updateMatrixWorld(true);
  if (!scene.children.includes(patchGroup)) throw Error("patchGroup is detached");
  const list=[];
  for (const child of scene.children) {
    child.traverse(m=>{
      if(m.isInstancedMesh && m.userData.crown){
        const tree=new THREE.Mesh(expandCanopy(m),m.material);
        tree.name=m.name;
        tree.matrixWorld.copy(m.matrixWorld);
        list.push([tree,false]);
        return;
      }
      if (m.isMesh || m.isLineSegments) list.push([m,child===patchGroup]);
      else if (m.isLine || m.isPoints || m.isSprite) throw Error("Unsupported object: "+m.type);
    });
  }
  for (const [m,patch] of list) {
    const g=m.geometry, a=g.attributes, mat=m.material;
    if(m.name.startsWith("校外远景")) continue;
    if (!a.position.count) { skipped.push(m.name); continue; }
    if ((!mat.isMeshBasicMaterial && !mat.isMeshStandardMaterial && !mat.isLineBasicMaterial) || m.isInstancedMesh ||
        m.isSkinnedMesh || mat.side===THREE.BackSide || mat.alphaMap || mat.normalMap ||
        g.drawRange.start!==0 || g.drawRange.count!==Infinity)
      throw Error("Unsupported mesh or material: "+m.name);
    const name=m.name || (mat.map?.isCanvasTexture ? "文字牌 "+(++sign) : "网格 "+(rows.length+1));
    const src=m.userData.src || name;
    const tex=mat.map ? await saveImage(mat.map,src) : null;
    if (patch && tex===null) throw Error("Missing photo: "+name);
    if (mat.vertexColors && !a.color) throw Error("Missing color: "+name);
    rows.push({name, lines:!!m.isLineSegments, patch, src, tex, matrix:m.matrixWorld.toArray(),
      flip:!!mat.map?.flipY, basic:!!(mat.isMeshBasicMaterial||mat.isLineBasicMaterial),
      double:mat.side===THREE.DoubleSide, rgba:[...mat.color.toArray().map(v=>Math.min(v,1)),mat.opacity],
      blend:mat.transparent, cutoff:mat.alphaTest, rough:mat.roughness, metal:mat.metalness,
      pos:pack(a.position), normal:pack(a.normal), color:pack(a.color ? new THREE.BufferAttribute(a.color.array.map(x=>Math.min(1,Math.max(x,0))),3):null),
      uv:pack(a.uv), index:pack(g.index)});
  }
  const photos=rows.filter(m=>m.patch).length;
  if (!photos || photos!==patchGroup.children.length) throw Error("Photo count mismatch");
  return {rows, images, skipped, photos, revision:THREE.REVISION};
}

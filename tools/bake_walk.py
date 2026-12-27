"""Offline diffuse visibility for the walk. Run with the project's dev Python after build.py."""
import sys
from pathlib import Path
import math
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / 'dist' / 'blender'
TRIS = CACHE / 'walk-static.bin'
W, H, WALL = 352, 512, 80


def export_geometry():
    from playwright.sync_api import sync_playwright
    import base64
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel='msedge', headless=True,
                               args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
        page = b.new_page(offline=True)
        html = (ROOT / 'dist/index.html').read_text('utf8').replace('renderer.render(', 'void (')
        page.set_content(html)
        # Snapshot only static meshes; the game already knows which legacy parts are hidden.
        raw = page.evaluate("""()=>{
          el('crowdSwitch').click();el('laneLaunch').click();
          scene.updateMatrixWorld(true);
          const objects=scene.children.filter(m=>m.isMesh&&m.visible&&m.material.vertexColors&&!m.material.map);
          objects.push(...scene.getObjectByName('老校道 · 2018').children);
          const out=[],p=new THREE.Vector3(),a=new THREE.Vector3(),b=new THREE.Vector3();
          for(const m of objects){
            const g=m.userData.crown?expandCanopy(m):m.geometry,v=g.attributes.position,ix=g.index;
            const leaves=/香樟|南园 · 春叶|摩崖 · 古樟/.test(m.name);
            const read=(o,i)=>o.fromBufferAttribute(v,ix?ix.getX(i):i).applyMatrix4(m.matrixWorld);
            for(let i=0;i<(ix?ix.count:v.count);i+=3){
              read(p,i);read(a,i+1);read(b,i+2);
              if(Math.max(p.y,a.y,b.y)<1.06||p.x<211||p.z<349||p.x>427||p.z>647)continue;
              // Alpha-cut foliage is represented by a smaller opaque core.
              if(leaves){
                const c=p.clone().add(a).add(b).multiplyScalar(1/3);
                for(const q of [p,a,b])q.lerp(c,.5);
              }
              out.push(p.x,p.y,p.z,a.x,a.y,a.z,b.x,b.y,b.z);
            }
          }
          const buf=new Uint8Array(new Float32Array(out).buffer),chunks=[];
          for(let i=0;i<buf.length;i+=32768)chunks.push(String.fromCharCode(...buf.subarray(i,i+32768)));
          return btoa(chunks.join(''));
        }""")
        b.close()
    TRIS.write_bytes(base64.b64decode(raw))
    print('Static triangles:', TRIS.stat().st_size // 36, flush=True)


def bake():
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree
    p = np.fromfile(TRIS, dtype=np.float32).reshape(-1, 3)
    tree = BVHTree.FromPolygons(p.tolist(), np.arange(len(p)).reshape(-1, 3).tolist(), all_triangles=True)
    cast = tree.ray_cast
    # Cosine-weighted diffuse sky. R = short range, G = open sky, B = nearby bounce.
    samples = 32
    atlas = np.zeros((H+WALL, W, 3), dtype=np.float32)
    def hemisphere(n):
        u = n.orthogonal().normalized()
        v = n.cross(u)
        dirs = []
        for j in range(samples):
            r = math.sqrt((j+.5)/samples)
            t = j*2.399963
            dirs.append(n*math.sqrt(1-r*r) + (u*math.cos(t)+v*math.sin(t))*r)
        return dirs

    def gather(pos, dirs):
        near = sky = bounce = 0.
        for d in dirs:
            _, normal, _, distance = cast(pos,d,42.)
            if distance is None:
                sky += 1
                continue
            near += max(0,1-distance/5)**2
            sky += min(1,distance/42)**2
            bounce += (.19+.81*max(0,normal.y)) / (1+.08*distance)
        return 1-near/samples, sky/samples, bounce/samples

    up = hemisphere(Vector((0,1,0)))
    for j in range(H):
        for i in range(W):
            x,z=230+(i+.5)*.5,370+(j+.5)*.5
            atlas[j,i]=gather(Vector((x,1.14,z)),up)
        if j%100==0: print('Ground',j,flush=True)
    # Cross section along both facades of the corner by the red notice stand.
    a = math.radians(14)
    u = Vector((math.cos(a),0,math.sin(a)))
    v = Vector((-math.sin(a),0,math.cos(a)))
    for i in range(W):
        s = (i+.5)/4
        normal = -u if s<18 else v
        rays = hemisphere(normal)
        base = Vector((399,0,507)) + (u*(-49.13)+v*(s-71.6) if s<18 else u*(s-67.13)-v*53.6)
        for j in range(WALL):
            start = base+Vector((0,(j+.5)*.25,0))+normal*2.4
            hit = cast(start,-normal,5.)[0]
            atlas[H+j,i]=gather((base+Vector((0,(j+.5)*.25,0)) if hit is None else hit)+normal*.09,rays)
    np.save(CACHE/'irradiance.npy',atlas)


def build():
    import subprocess
    from PIL import Image, ImageFilter
    CACHE.mkdir(exist_ok=True, parents=True)
    export_geometry()
    blender = ROOT/'.venv/tools/blender-4.5.18-windows-x64/blender.exe'
    subprocess.run([str(blender),'-b','--factory-startup','--python-exit-code','1','-P',__file__,'--','bake'], check=True)
    pixels=np.load(CACHE/'irradiance.npy')
    out=Image.new('RGB',(W,H+WALL))
    for part,start in [(pixels[:H],0),(pixels[H:],H)]:
        img=Image.fromarray((np.clip(part,0,1)*255).astype('uint8'))
        out.paste(img.filter(ImageFilter.GaussianBlur(.92)),(0,start))
    out.save(ROOT/'assets/walk-light.png',optimize=True)
    print('Diffuse visibility map',out.size,flush=True)


if __name__=='__main__':
    if sys.argv[-1]=='bake':
        bake()
    else:
        build()

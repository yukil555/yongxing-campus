// 校道相机的独立成像通道。退出后回到原有的直接绘制，UI 与对照照片始终保持原样。
const walkCamera=(()=>{
 let target,quad;
 const screen=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const size=new T.Vector2();
 const hdr=renderer.capabilities.isWebGL2&&renderer.extensions.has('EXT_color_buffer_float');
 const uniforms={
   lamplight:{value:0},seconds:{value:0},rain:{value:0},night:{value:0},eyePos:{value:new T.Vector3()},
   lamps:{value:Array.from({length:12},()=>new T.Vector3())},source:{value:null},zMap:{value:null},px:{value:new T.Vector2()},
   lens:{value:new T.Vector2()},basis:{value:new T.Matrix3()},clipPlane:{value:new T.Vector2()},
   sunDir:{value:new T.Vector3()},memory:{value:1},dusk:{value:0},dawn:{value:0},strength:{value:1}
 };
 const fragmentShader=`
 uniform sampler2D source,zMap;
 uniform vec2 px,lens,clipPlane;
 uniform mat3 basis;
 uniform vec3 sunDir,eyePos,lamps[12];
 uniform float rain,night,seconds,lamplight;
 uniform float dawn,strength,dusk,memory;
 varying vec2 st;
 float hash(vec2 p){
    vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
 }
 float clouds(vec2 p){
    vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
 }
 float depthAt(vec2 uv){
    float q=texture2D(zMap,uv).r;
    return clipPlane.x*clipPlane.y/(clipPlane.y-(clipPlane.y-clipPlane.x)*q);
 }
 vec3 readScene(vec2 uv){return texture2D(source,uv).rgb;}
 void main(){
    vec2 ndc=2.*st-1.;
    vec3 ray=normalize(basis*vec3(ndc*lens,-1.));
    float dist=depthAt(st);
    float sky=step(clipPlane.y*.98,dist);
    float facing=max(0.,dot(ray,sunDir));
    vec3 original=readScene(st);
    vec3 c=original;
    // Silver-lined cumulus in perspective, set well above the warm horizon.
    #if FAST_LENS
    if(sky>.5){
      c=mix(c,mix(vec3(.99,.72,.50),vec3(.27,.48,.79),smoothstep(-.04,.48,ray.y)),dusk*.72);
      c+=strength*vec3(.43,.23,.09)*pow(facing,48.);
    }
    #else
    if(sky>.5){
      float high=smoothstep(-.028,.422,ray.y);
      vec2 air=ray.xz/(max(ray.y,0.)+.18)*1.77;
      float a=0.,amp=.54;
      for(int i=0;i<5;i++){
        a+=clouds(air)*amp;air=mat2(1.74,-1.14,1.14,1.74)*air+4.;amp*=.49;
      }
      float cloud=smoothstep(.36,.78,a);
      vec3 blue=mix(vec3(.83,.91,.94),vec3(.145,.423,.761),high);
      vec3 white=mix(vec3(.57,.68,.81),vec3(1.17,1.15,1.04),smoothstep(.38,.57,a));
      c=mix(blue,white,cloud*.91);
      c=mix(original,c,.81*strength);
      c+=strength*(vec3(1.,.86,.68)*(.038+1.99*pow(facing,12.))+.071*cloud);
      c+=dawn*vec3(.43,.12,.0);
      if(dusk>.001){
        vec3 daylight=c;
        // Flatten the late cloud bank and leave a thin luminous western rim.
        float zenith=smoothstep(.02,.54,ray.y);
        float west=pow(facing,6.);
        vec2 q=ray.xz/(.12+max(ray.y,0.))*vec2(.89,1.83);
        float wisps=clouds(q*3.24)*.21+clouds(q*1.31)*.38+.41*a;
        float cover=smoothstep(.48,.68,wisps);
        vec3 rim=mix(vec3(.91,.54,.37),vec3(1.33,.635,.256),west);
        vec3 airColor=mix(rim,vec3(.112,.265,.52),zenith);
        vec3 vapour=mix(vec3(1.32,.718,.419),vec3(.44,.392,.465),smoothstep(.2,.62,ray.y+.35*(wisps-.45)));
        c=mix(airColor,vapour,cover*.91);
        c+=vec3(1.,.61,.24)*(.24*west+.64*pow(facing,114.));
        c+=vec3(4.,3.8,3.3)*(1.-smoothstep(.010,.015,length(ray-sunDir)));
        c=mix(daylight,c,dusk);
      }
    }
    #endif
    if(sky>.5&&(rain>.5||night>.001)){
      float up=smoothstep(-.05,.55,ray.y);
      vec2 uv=ray.xz/(max(ray.y,0.)+.18);
      float vapour=.51*clouds(uv*1.4)+.31*clouds(uv*3.1)+.18*clouds(uv*7.);
      vec3 grey=mix(vec3(.78,.835,.86),vec3(.233,.371,.48),up)*(.58+.68*vapour);
      vec3 dark=mix(vec3(.046,.076,.142),vec3(.004,.013,.044),up)*(.61+.63*vapour);
      vec3 twilight=mix(c,dark,night);
      twilight+=vec3(.118,.032,.028)*4.*night*(1.-night)*exp(-8.*up)*(.3+.7*facing);
      c=mix(twilight,grey,rain);
    }
    // Soft, distant ridges only on the western horizon. Use the world ray so that
    // the skyline stays still as the camera turns. Campus meshes occlude this pass.
    if(sky>.5&&ray.y<.23&&ray.x<-.12&&rain<.5){
      float edge=smoothstep(.12,.53,-ray.x)*smoothstep(.12,.87,strength);
      vec2 horizon=ray.xz;
      float farLine=.032+.096*clouds(horizon*4.+18.)+.021*clouds(horizon*18.)+.008*clouds(horizon*54.);
      float midLine=.012+.068*clouds(horizon*6.7+3.)+.017*clouds(horizon*28.)+.005*clouds(horizon*121.);
      float nearLine=.006+.033*clouds(horizon*9.4+2.)+.009*clouds(horizon*62.)+.004*clouds(horizon*298.);
      vec3 haze=mix(vec3(.52,.645,.69),vec3(.76,.417,.302),dusk);
      haze+=vec3(.39,.285,.13)*pow(facing,12.)*dusk;
      c=mix(c,haze,edge*.78*(1.-smoothstep(farLine-.002,farLine+.002,ray.y)));
      c=mix(c,haze*vec3(.72,.77,.84),edge*.92*(1.-smoothstep(midLine-.0014,midLine+.0014,ray.y)));
      c=mix(c,haze*vec3(.52,.63,.68),edge*.84*(1.-smoothstep(nearLine-.001,nearLine+.001,ray.y)));
    }
    // Perspective reprojection of the opposite bank in shallow patches of water.
    // Reconstruct the ground in world coordinates, so water stays in place while walking.
    vec3 localRay=vec3(ndc*lens,-1.);
    vec3 wp=eyePos+(basis*localRay)*dist;
    if(rain>.5&&sky<.5&&wp.y<1.45&&dist<135.&&ray.y<-.018){
      vec3 normal=normalize(cross(dFdx(wp),dFdy(wp)));
      vec2 p=wp.xz;
      float low=clouds(p*.146+clouds(p*.29)*.48);
      float water=low*.64+clouds(p*.59)*.22+clouds(p*2.2)*.1+clouds(p*9.)*.04;
      float sheet=smoothstep(.554,.61,water);
      float edge=smoothstep(.66,.98,abs(normal.y))*(1.-smoothstep(60.,135.,dist));
      float fresnel=.17+.78*pow(1.+ray.y,3.);
      float phase=fract(seconds*.58+hash(floor(p*.38)));
      vec2 cell=fract(p*.38)-.5;
      float ripple=sin(142.*length(cell)-32.*phase)*exp(-65.*abs(length(cell)-phase*.39))*(1.-phase);
      vec2 rippleUV=vec2(clouds(p*8.),clouds(p*4.))-.5;
      vec3 mirror=localRay-(2.*ray.y*length(localRay))*(vec3(0.,1.,0.)*basis);
      vec2 uv=.5+.5*mirror.xy/max(-mirror.z,.08)/lens+.013*rippleUV+.009*ripple;
      vec3 reflection=vec3(.53,.669,.755);
      if(min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y))>.004){
        vec2 w=px*mix(4.,1.,sheet);
        vec3 sampleColor=(readScene(uv+w)+readScene(uv-w)+readScene(uv+w*vec2(-1.,1.)))*.333;
        reflection=mix(sampleColor,reflection,step(clipPlane.y*.98,depthAt(uv)));
      }
      float surface=1.-smoothstep(.7,.97,c.g);
      c=mix(c,mix(c*vec3(.61,.66,.71),reflection,.045+fresnel*(.11+.67*sheet)),surface*edge);
      c+=vec3(.068,.081,.087)*sheet*ripple*edge;
    }
    if(lamplight>.001&&sky<.5){
      // Pools of warm lamplight on the asphalt, cooler light by the classroom doorway.
      if(dist<100.&&wp.y<12.){
        vec3 lit=vec3(0.);
        for(int j=0;j<12;j++){
          vec3 rel=wp-lamps[j];
          float q=dot(rel.xz,rel.xz);
          lit+=vec3(1.,.65,.31)*exp(-.009*q)*(1.-smoothstep(2.,10.,wp.y));
        }
        vec2 door=wp.xz-vec2(424.71,318.53);
        lit+=vec3(.67,.88,1.)*exp(-dot(door,door)*.039);
        c+=lamplight*lit*(vec3(.049,.044,.035)+min(c,vec3(.19))*3.1);
      }
    }
    float scale=clamp(.00125/px.y,.78,2.);
    vec2 delta=px*scale;
    // A gentle lens shoulder. Sample colour in linear light before conversion.
    vec3 soft=vec3(0.),glow=vec3(0.);
    float contact=0.;
    vec2 direction=vec2(.87,.49);
    #if FAST_LENS
    soft=c*8.;
    #else
    for(int i=0;i<8;i++){
      float radius=.24+float(i)*.11;
      vec3 nearColor=readScene(st+delta*direction*1.04);
      soft+=nearColor;
      vec2 loc=st+delta*direction*(4.+radius*22.);
      vec3 farColor=min(vec3(2.2),readScene(loc));
      glow+=max(vec3(0.),farColor-.5);
      float other=depthAt(st+direction*radius*delta*8.);
      float diff=(dist-other)/max(.2,dist*.025);
      contact+=smoothstep(.08,.32,diff)*(1.-smoothstep(.4,1.8,diff));
      direction=mat2(-.737,.676,-.676,-.737)*direction;
    }
    c*=1.-.38*contact/8.;
    #endif
    // The same scene, sun vector, depth and sky feed both colour profiles.
    vec3 natural=c*mix(vec3(1.),vec3(.93,.985,1.07),.74*dusk);
    natural+=glow*.005*(1.-sky);
    natural+=strength*vec3(.026,.017,.009)*pow(facing,7.);
    natural*=mix(vec3(1.),vec3(.78,.89,1.),sky*strength*(1.-dusk));
    vec3 shoulder=max(natural-.71,vec3(0.));
    natural=min(natural,vec3(.71))+.29*(1.-exp(-shoulder*3.45));
    c=mix(c,soft/8.,.32*(1.-sky));
    c+=glow*vec3(.023,.022,.019)*(1.+night*.82)*(1.-.84*sky);
    c+=strength*vec3(.13,.085,.045)*pow(facing,5.)*(1.-.56*dusk);
    if(dusk>.001){
      vec3 dayGrade=c;
      // Depth samples prevent amber light bleeding through the school and tree trunks.
      vec3 localSun=sunDir*basis;
      #if !FAST_LENS
      if(localSun.z<-.15){
        vec2 toward=.5-localSun.xy/(2.*localSun.z*lens)-st;
        float veil=0.;
        for(int j=0;j<10;j++){
          vec2 spot=st+toward*(float(j)+.28+hash(floor(gl_FragCoord.xy*.45)))*.048;
          veil+=smoothstep(.988,1.,texture2D(zMap,spot).r)*step(.0,min(min(spot.x,spot.y),min(1.-spot.x,1.-spot.y)));
        }
        c+=vec3(.022,.010,.0027)*pow(facing,11.)*veil*(1.-sky);
      }
      #endif
      c+=vec3(.054,.021,.006)*pow(facing,5.)*smoothstep(8.,100.,dist);
      c*=mix(vec3(.91,.97,1.035),vec3(1.06,.989,.94),smoothstep(.05,.65,c.g));
      c=mix(dayGrade,c,dusk);
    }
    // Cool foliage shadows, warm afternoon whites. Keep the ink and trunks dark.
    float l=dot(c,vec3(.2126,.7152,.0722));
    float light=smoothstep(.04,.82,l);
    c=mix(vec3(l),c,.89);
    c*=mix(vec3(.915,1.,1.066),vec3(1.096,1.02,.919),light);
    c*=mix(vec3(1.),vec3(.69,.815,.975),sky*strength*(1.-dusk));
    c*=1.13-.136*dot(ndc,ndc);
    vec3 excess=max(c-.64,vec3(0.));
    c=min(c,vec3(.64))+.376*(1.-exp(-excess*2.7));
    c+=vec3(.005,.007,.009);
    gl_FragColor=vec4(mix(natural,c,memory),1.);
    #include <colorspace_fragment>
    // Fine, stationary shadow grain. No time-dependent noise when the camera rests.
    float grain=(hash(gl_FragCoord.xy)+hash(gl_FragCoord.yx+3.76)-1.);
    gl_FragColor.rgb+=grain*memory*mix(.026,.007,light);
 }`;
 function render(camera,tier=2){
   renderer.getDrawingBufferSize(size);
   if(!target){
     target=new T.WebGLRenderTarget(size.x,size.y,{
       type:tier===2&&hdr?T.HalfFloatType:T.UnsignedByteType,
       samples:tier===2&&hdr&&size.x*size.y<=2600000?2:0,
       depthTexture:new T.DepthTexture(size.x,size.y,T.UnsignedIntType)
     });
     uniforms.source.value=target.texture;uniforms.zMap.value=target.depthTexture;
     quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
       uniforms,fragmentShader,defines:{FAST_LENS:tier<2?1:0},depthTest:false,depthWrite:false,
       vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}'
     }));
     quad.frustumCulled=false;screen.add(quad);
   }
   target.setSize(size.x,size.y);
   uniforms.px.value.set(1/size.x,1/size.y);
   uniforms.lens.value.set(1/camera.projectionMatrix.elements[0],1/camera.projectionMatrix.elements[5]);
   uniforms.clipPlane.value.set(camera.near,camera.far);
   uniforms.sunDir.value.subVectors(sun.position,sun.target.position).normalize();
   const time=window.campusEvening?.current;
   uniforms.strength.value=time?time.sun:sunIndex===6?.018:sunIndex===5?.09:sunIndex===3?.12:1;
   uniforms.seconds.value=performance.now()*.001;
   uniforms.eyePos.value.copy(camera.position);
   uniforms.rain.value=+(sunIndex===5);uniforms.night.value=time?time.night:+(sunIndex===6);
   uniforms.lamplight.value=time?time.lamps:uniforms.night.value;
   if(window.routeDetails)uniforms.lamps.value=window.routeDetails.lamps;
   uniforms.memory.value=walkCamera.memory?1:0;
   uniforms.dusk.value=time?time.dusk:sunIndex===4?1:0;
   uniforms.dawn.value=sunIndex===1?1:0;
   const old=renderer.getRenderTarget(),fog=scene.fog.color.getHex(),density=scene.fog.density;
   scene.fog.density=sunIndex===6?.0043:sunIndex===5?.0052:sunIndex===3?.0037:sunIndex===4?.00308:.00244;
   scene.fog.color.set(sunIndex===6?0x203552:sunIndex===5?0xbbccd5:sunIndex===1?0xffebd3:sunIndex===4?0xfad4bc:0xd9e6ea);
   if(time){scene.fog.color.copy(time.haze);scene.fog.density=.00244+.00064*time.dusk+.00186*time.night}
   try{
     renderer.setRenderTarget(target);renderer.render(scene,camera);
     uniforms.basis.value.setFromMatrix4(camera.matrixWorld);
   }finally{
     renderer.setRenderTarget(old);scene.fog.color.set(fog);scene.fog.density=density;
   }
   renderer.render(screen,eye);
 }
 function release(){
   if(!target)return;
   screen.remove(quad);quad.geometry.dispose();quad.material.dispose();
   target.dispose();target=null;quad=null;
   uniforms.source.value=null;uniforms.zMap.value=null;
 }
 return {render,release,memory:true};
})();

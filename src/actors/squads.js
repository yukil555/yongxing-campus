// 校园坐标比例约为 1.75 单位 / 米。
// 两支虚构学院队。局部 +Z 向前、+Y 向上，人体用米，校园根节点用 1.75 单位/米。
// 传入时钟秒数、速度比例、每两步一周的相位、腾空状态及可选的射门剩余秒数。
(function(scope){
  'use strict';
  const T=scope.THREE, {sin,cos,PI,abs,min,max,sqrt,atan2,acos}=Math, tau=2*PI;
  const numbers=[1,22,3,14,18,5,4,8,10,9,11,1,2,5,4,12,14,19,8,11,9,7];
  const heights=[1.906,1.796,1.864,1.815,1.738,1.833,1.764,1.852,1.821,1.783,1.871,
                 1.884,1.842,1.752,1.776,1.814,1.859,1.808,1.742,1.796,1.918,1.771];
  const widths=[1.04,1.03,1.08,.99,.965,.972,1.01,.998,1.035,.986,.955,1.022,.986,.982,
                1.034,1.013,1.067,.945,1.015,1,.981,1.028];
  const skins=[0xb37853,0xe1ab85,0xbb8262,0xf2bc91,0xd59169,0x945a42,0xc38c6f,0xe9b293,
    0xb17c60,0xd39a73,0xe5b08a,0xd18e67,0x9f6b50,0xe3ab84,0xc89064,0xdd9e76,
    0xe1b28c,0xc88c65,0xa4634b,0xd9a782,0xab765b,0xc98a61];
  const hairs=[0x292321,0x171720,0x4e3529,0x221a18,0x3c2b22,0x2c2424,0x65442f];
  const boots=[0x14364a,0xf04a37,0xaff180,0xf8f6ef,0x239bcb,0xecad45,0x28262e,0x63ded1,0xc6599e];
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.69});
  const library=new Map(),colours=new Map();
  const col=c=>{if(c?.isColor)return c;if(!colours.has(c))colours.set(c,new T.Color(c));return colours.get(c)};
  const tint=(c,q)=>col(c).clone().multiplyScalar(q);
  const sat=x=>max(0,min(1,x)),ease=x=>(x=sat(x),x*x*(3-2*x));
  function shirtMap(idx,base,edge,detail,whiteKit,gk){
    if(typeof document==='undefined')return mat;
    const cv=document.createElement('canvas');cv.width=cv.height=512;
    const d=cv.getContext('2d'),css=c=>'#'+col(c).getHexString();
    d.fillStyle=css(base);d.fillRect(0,0,512,512);
    if(!whiteKit&&!gk){
      d.fillStyle=css(edge);
      for(let i=-1;i<11;i++)d.fillRect(12.8+i*51.2,0,25.6,512);
    }else{
      d.fillStyle='rgba(30,55,75,.034)';
      for(let i=0;i<512;i+=11)d.fillRect(i,0,3,512);
    }
    for(let i=0;i<512;i+=4){
      d.fillStyle='rgba(0,0,0,.024)';d.fillRect(0,i,512,1);
      d.fillStyle='rgba(255,255,255,.05)';d.fillRect(i,0,1,512);
    }
    d.textAlign='center';d.textBaseline='middle';d.fillStyle=css(detail);
    d.save();d.translate(384,193);d.scale(.57,1);
    d.strokeStyle=gk||!whiteKit?'#172443':'#e8ecf0';d.lineWidth=7;
    d.font='900 186px Arial,sans-serif';
    d.strokeText(numbers[idx],0,34,242);d.fillText(numbers[idx],0,34,242);
    d.font='bold 31px Arial,sans-serif';d.fillText(whiteKit?'HILLSIDE':'RIVERSIDE',0,-82,212);d.restore();
    d.save();d.translate(128,202);d.scale(.64,1);
    d.font='bold 32px "Microsoft YaHei",sans-serif';d.fillText(whiteKit?'青 岚 学 院':'江 畔 学 院',0,0,181);
    d.font='bold 41px Arial,sans-serif';d.fillText(numbers[idx],0,50);d.restore();
    // 原创校队盾纹及缝线
    d.fillStyle=css(whiteKit?0xe4b236:edge);d.beginPath();d.moveTo(156,120);d.lineTo(178,120);d.lineTo(177,143);
    d.lineTo(167,153);d.lineTo(157,143);d.closePath();d.fill();d.strokeStyle=css(detail);d.lineWidth=2;d.stroke();
    d.fillStyle=css(detail);d.font='bold 18px Arial';d.fillText(whiteKit?'H':'R',167,136);
    d.fillRect(0,469,512,4);d.fillStyle='rgba(0,0,0,.15)';d.fillRect(0,475,512,1);
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    return new T.MeshStandardMaterial({map,vertexColors:true,roughness:.84});
  }
  function model(index){
    const i=index, gk=i%11===0, light=i>=11, no=numbers[i], H=heights[i], s=H/1.8, w=widths[i]*s;
    const rand=n=>{const x=sin((i*37+n*83+230)*.013)*4528.617;return x-Math.floor(x)};
    const skin=skins[i], shade=tint(skin,.76), hair=hairs[(i*3+2)%7], sole=0x202934, boot=boots[(i*4+2)%boots.length];
    const base=gk?(light?0x63cfee:0x169361):light?0xf7f5ed:0x184b96;
    const edge=gk?(light?0x1565a0:0x0c5744):light?0x273f6e:0xb52240;
    const detail=gk||!light?0xfff0b3:0x1a3262;
    const shorts=gk?edge:light?0xf1f0ea:0x122e60, sock=gk?base:light?0xf5f3eb:0x123b78;
    const topMat=shirtMap(i,base,edge,detail,light,gk);
    const hip=.519*H, footH=.076*s, A=.51*(hip-footH), B=hip-footH-A;
    const asset=[], white=0xfffdf2;
    let triangles=0;

    // 将同一骨节的各部分直接写入一份索引网格。环形断面按自下而上的顺序采样。
    function mesh(parent,key,build,material=mat){
      const pos=[],colors=[],ix=[],uv=[],coarse=[];
      function point(x,y,z,colour,u=0,v=0){
        const c=col(colour);pos.push(x,y,z);colors.push(c.r,c.g,c.b);uv.push(u,v);
      }
      function form(rows,count=14,warp=null,texture=false){
        const start=pos.length/3,N=count+(texture?1:0), h0=rows[0][0], h1=rows.at(-1)[0];
        rows.forEach(([y,rx,rz,colour,z=0,x=0],j)=>{
          for(let a=0;a<N;a++){
            const u=a/count,theta=(u-.25)*tau,l=sin(theta),d=cos(theta);
            let p=[x+rx*l,y,z+rz*d,colour];
            if(warp)warp(p,l,d,j,theta);
            point(...p,u,(y-h0)/(h1-h0||1));
          }
          if(j)for(let a=0;a<count;a++){
            const v=start+(j-1)*N+a,b=start+(j-1)*N+(a+1)%N;
            ix.push(v,b,v+N,b,b+N,v+N);
          }
        });
        for(let a=1;a<count-1;a++){
          const r=start+(rows.length-1)*N;ix.push(start,start+a+1,start+a,r,r+a,r+a+1);
        }
        // 远景保留截面两端、球衣纹理接缝和封口，与近景共享顶点及关节。
        if(h1-h0<.04&&rows.every(row=>row[1]<.04&&row[2]<.04))return;
        const steps=Math.min(count,8),last=rows.length-1;
        const col=k=>Math.round(k*count/steps)%N;
        for(let j=0;j<last;j+=2){
          const a=start+j*N,b=start+Math.min(j+2,last)*N;
          for(let k=0;k<steps;k++){
            const u=col(k),v=col(k+1);
            coarse.push(a+u,a+v,b+u,a+v,b+v,b+u);
          }
        }
        const end=start+last*N;
        for(let k=1;k<steps-1;k++){
          coarse.push(start,start+col(k+1),start+col(k),end,end+col(k),end+col(k+1));
        }
      }
      function oval(c,x,y,z,rx,ry,rz,ang=0,count=10,rings=6,tilt=0){
        const rows=[];
        for(let j=0;j<=rings;j++){
          const a=(j/rings-.5)*3.126;
          rows.push([sin(a)*ry,cos(a)*rx,cos(a)*rz,c]);
        }
        const ca=cos(ang),sa=sin(ang),ct=cos(tilt),st=sin(tilt);
        form(rows,count,p=>{
          let X=p[0],Y=p[1],Z=p[2],t=Y*ca-Z*sa;
          p[0]=x+X*ct-t*st;p[1]=y+X*st+t*ct;p[2]=z+Y*sa+Z*ca;
        });
      }
      build(form,oval);
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      if(material.map)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      geo.setIndex(ix);geo.computeVertexNormals();
      if(material.map){
        const a=geo.attributes.normal;
        for(let j=0;j<a.count;j+=41) {
          const x=a.getX(j)+a.getX(j+40),y=a.getY(j)+a.getY(j+40),z=a.getZ(j)+a.getZ(j+40);
          const d=Math.hypot(x,y,z)||1;a.setXYZ(j,x/d,y/d,z/d);a.setXYZ(j+40,x/d,y/d,z/d);
        }
      }
      const low=new T.BufferGeometry();
      for(const key in geo.attributes)low.setAttribute(key,geo.attributes[key]);
      low.setIndex(coarse);
      triangles+=ix.length/3;asset.push({parent,key,geo,material,low});
    }
    mesh('torso','球衣',(f,o)=>{
      const rows=[[-.027,.153,.116],[.005,.16,.119],[.025,.157,.121],[.042,.165,.126],[.076,.162,.117],
        [.125,.153,.106],[.18,.159,.107],[.247,.169,.112],[.297,.181,.121],[.35,.193,.127],
        [.39,.198,.126],[.438,.202,.111],[.47,.192,.098],[.485,.167,.081],[.505,.081,.075]];
      f(rows.map(([y,x,z],n)=>[s*y,w*x,s*z,tint(topMat.map?0xffffff:base,[.69,.78,.56,.94,.91,.95,.96,.98,1,1,1,.96,.94,.96,.87][n]),.008*s]),40,
        (p,x,z,j,a)=>{
          const wrinkle=sin(7*a+1.1*j)*.0035*(j<7?1:.32);
          p[2]+=z*wrinkle;p[0]+=x*wrinkle;
          if(j>11)p[1]+=s*(.012*(1-abs(x))-.026*max(0,z)**6);
        },true);
    },topMat);
    mesh('torso','衣领与颈部',(f,o)=>{
      f([[.452,.076,.072,shade],[.503,.068,.068,shade],[.547,.055,.057,skin],[.592,.067,.07,shade]].map(([y,x,z,c])=>[s*y,s*x,s*z,c]),18);
      f([[.488,.103,.089,edge],[.494,.106,.092,edge],[.506,.098,.088,base],[.511,.097,.086,detail],[.518,.088,.08,edge]].map(([y,x,z,c])=>[s*y,s*x,s*z,c,.006*s]),24,(p,x,z)=>{p[1]-=.04*s*max(0,z)**5});
    });
    mesh('pelvis','裤腰',(f,o)=>{
      f([[-.129,.092,.038],[-.112,.129,.069],[-.095,.156,.091],[-.074,.165,.098],[-.05,.171,.103],
        [-.023,.173,.112],[.009,.171,.111],[.028,.161,.108]].map(([y,x,z])=>[s*y,w*x,s*z,shorts,-.004]),24,
        (p,x,z,j)=>{p[2]+=z*abs(x)*.022; if(j<3)p[1]+=abs(x)*.022});
    });
    mesh('head','头部',(f,o)=>{
      const wide=(.95+rand(18)*.1)*s,eye=.109*s,eyes=(.031+rand(9)*.0028)*wide;
      const face=[[0,.013,.016,.066],[.009,.038,.039,.045],[.024,.054,.064,.018],[.041,.064,.08,.004],
        [.062,.067,.089,-.001],[.085,.073,.098,-.004],[.095,.074,.096,-.006],[.108,.075,.095,-.006],
        [.12,.074,.101,-.006],[.132,.075,.102,-.006],[.155,.077,.1,-.006],
        [.18,.073,.09,-.005],[.205,.056,.067,-.006],[.219,.041,.042,-.006],[.227,.009,.008,-.006]];
      f(face.map(([y,x,z,d],j)=>[y*s,x*wide,z*s,j<4?tint(skin,.85):skin,d*s]),28,(p,x,z,j)=>{
        if(j<5)p[0]*=.9+.16*rand(11);
        if(j>=10){const shrink=j===10?.952:.89;p[0]*=shrink;p[2]*=shrink}
        if(z>.5){
          const bridge=Math.exp(-x*x*28);
          if(j===7)p[2]-=.007*s*(1-bridge);
          p[2]+=bridge*([0,.002,.002,.001,.006,.015,.016,.013,.009,.003,0,0,0,0,0][j])*s;
        }
      });
      for(const side of [-1,1]){
        o(shade,side*.076*wide,.091*s,-.003,.012,.029,.016,.15,10,6);
        o(skin,side*.08*wide,.096*s,-.003,.008,.023,.013,.13,8,5);
        o(0xd1c7b6,side*eyes,eye,.076*s,.014,.0049,.005,.04,10,5,.08*side);
        o(0x241c18,side*eyes,eye,.0815*s,.0053,.0051,.0025,0,8,5);
        o(hair,side*eyes,.123*s,.087*s,.019,.0034,.0035,0,10,5,-side*.09);
        o(shade,side*.008*s,.077*s,.097*s,.0065,.005,.006,0,8,4);
      }
      o(skin,0,.081*s,.101*s,.009,.012,.011,.05,10,6);
      o(tint(skin,.61),0,.046*s,.088*s,.022,.0022,.004,0,14,5);
      o(tint(skin,.89),0,.042*s,.086*s,.017,.0034,.004,0,10,5);
      const style=(i*5+3)%7, rise=[.007,.013,.019,.009,.011,.022,.016][style]*s;
      const rows=[];
      for(let j=0;j<=14;j++)rows.push([j/14,.01,.01,hair]);
      f(rows,40,(p,x,z,j,a)=>{
        const dir=style%2===0?1:-1,b=.36+.33*z+(.055*sin(a*4+style)+dir*x*.061)*max(0,z);
        const u=j/14,q=(1-u)*(2.37-b*1.61),v=sin(q),up=cos(q);
        const swept=sin(29*x*v+8*dir*u+style)*sin(19*z*v+u*3),curly=style===4||style===1;
        const d=(curly?.004:.0016)*swept*v,r=rise*(curly?.36:.24);
        p[0]=x*(.083+r+d)*wide*v+dir*.004*u;
        p[1]=(.13+.102*up)*s+(rise+d)*(.08+.92*u)+rise*max(0,z*v)*(.55+dir*x);
        p[2]=((.112+d)*z*v-.006)*s+.01*max(0,z*v)*rise/.02;
        if(j===0)p[1]+=.0024*sin(17*a);
        p[3]=tint(hair,.65+.43*u+.15*swept);
      });
      for(const side of [-1,1])o(hair,side*.073*wide,.128*s,.021,.006,.023,.012,.35,8,5);
    });
    for(const side of [-1,1]){
      const k=side>0?'L':'R', a=side;
      mesh('arm'+k,'上臂'+k,(f,o)=>{
        const r=[[.062,.013,base],[.054,.032,base],[.04,.052,base],[.023,.064,base],[-.011,.072,base],[-.076,.072,base],
          [-.142,.071,base],[-.159,.072,edge],[-.172,.071,detail],[-.18,.068,edge],[-.181,.056,shade],
          [-.208,.056,skin],[-.251,.047,skin],[-.292,.041,skin],[-.314,.04,shade],[-.332,.026,shade]];
        f(r.reverse().map(([y,x,c])=>[s*y,w*x,s*x*1.03,c]),16,(p,x,z,j)=>{if(j>6&&x*side>.8&&gk)p[3]=edge});
        if(i%11===5&&side===1)f([[-.132,.076,.079,0xffc842],[-.078,.079,.08,0xffd36a]].map(([y,x,z,c])=>[s*y,x*w,z*s,c]),16);
      });
      mesh('fore'+k,'前臂与手'+k,(f,o)=>{
        const palm=gk?white:skin;
        f([[.034,.024,skin],[.012,.039,skin],[0,.042,skin],[-.043,.048,skin],[-.092,.046,skin],[-.148,.039,skin],
          [-.22,.025,skin],[-.238,.025,gk||i%3===1?white:skin],[-.265,.025,gk||i%3===1?edge:skin],
          [-.304,.029,palm],[-.338,.028,palm],[-.363,.017,palm]].reverse().map(([y,x,c])=>[s*y,w*x,
            s*x*(y<-.27?1.35:1),c]),14);
        for(let j=0;j<4;j++)o(palm,-.006*a,-(.361+.006*sin(j))*s,(j-1.5)*.016,.011,.034,.01,0,7,4,-side*.17);
        o(palm,-.016*a,-.319*s,.029,.012,.033,.015,-.39,8,5);
      });
      mesh('hip'+k,'大腿'+k,(f,o)=>{
        f([[.067,.064,shorts],[.031,.09,shorts],[-.027,.093,shorts],[-.087,.098,shorts],
          [-.155,.096,shorts],[-.205,.103,shorts],[-.219,.102,edge],[-.226,.102,detail],[-.235,.098,shorts],
          [-.239,.079,shade],[-.269,.077,skin],[-.32,.068,skin],[-.373,.055,skin],
          [-.403,.052,skin],[-.437,.047,skin],[-.46,.037,skin]].reverse().map(([y,x,c])=>[s*y,w*x*.93,s*x*1.09,c]),
          18,(p,x,z,j)=>{if(x*side>.91&&j>7)p[3]=edge});
      });
      mesh('knee'+k,'小腿'+k,(f,o)=>{
        o(skin,0,0,0,.053*w,.056*s,.055*s,0,14,9);
        f([[.05,.04,skin],[.014,.052,skin],[-.018,.051,skin],[-.05,.05,skin],[-.064,.051,sock],
          [-.072,.057,edge],[-.082,.058,detail],[-.09,.058,sock],[-.096,.058,detail],[-.11,.058,sock],
          [-.153,.061,sock],[-.193,.057,sock],[-.261,.041,sock],[-.339,.032,sock],
          [-.364,.035,sock],[-.383,.034,sock],[-.419,.033,sock],[-.44,.031,sock]].reverse().map(([y,r,c])=>[s*y,w*r,s*r*1.09,c,-.016*Math.exp(-((y+.163)**2)/.008)]),16);
      });
      mesh('ankle'+k,'球鞋'+k,(f,o)=>{
        f([[-.068,.046,.128,sole,.055],[-.064,.054,.135,sole,.054],[-.054,.054,.136,white,.053],
          [-.046,.055,.136,boot,.054],[-.027,.051,.128,boot,.051],[-.014,.048,.093,boot,.025],
          [.005,.043,.072,boot,.008],[.021,.043,.059,boot,-.002],[.023,.037,.045,sole,-.002]].map(([y,x,z,c,d])=>[s*y,s*x,s*z,c,s*d]),20);
        for(let j=0;j<4;j++)o(white,0,s*(.009-j*.009),s*(.048+j*.02),.031,.002,.003,.37,8,3);
        for(let a of [-1,1])for(let z of [-.042,.059,.132])o(sole,a*.027*s,-.07*s,z*s,.009,.006*s,.012,0,6,3);
        o(white,side*.048*s,-.031*s,.051*s,.003,.006,.042,.26,8,4);
      });
    }
    return {s,w,hip,footH,A,B,asset,triangles,no};
  }
  function makeSportActor(index=0){
    const i=((Math.trunc(+index||0)%22)+22)%22;
    if(!library.has(i))library.set(i,model(i));
    const {s,w,hip,footH,A,B,asset,triangles,no}=library.get(i);
    const root=new T.Group(),j={};
    root.name=(i<11?'江畔学院':'青岚学院')+' · '+no+' 号';
    const group=(key,parent,x=0,y=0,z=0)=>{
      const g=j[key]=new T.Group();g.name=key;g.position.set(x,y,z);parent.add(g);return g
    };
    const metre=group('metre',root);metre.scale.setScalar(1.75);
    const pelvis=group('pelvis',metre),torso=group('torso',pelvis),head=group('head',torso,0,.536*s,.014*s);
    const legs=[];
    for(const side of [-1,1]){
      const k=side>0?'L':'R',arm=group('arm'+k,torso,side*.187*w,.425*s),fore=group('fore'+k,arm,0,-.31*s);
      const upper=group('hip'+k,pelvis,side*.089*w),lower=group('knee'+k,upper,0,-A),ankle=group('ankle'+k,lower,0,-B);
      legs.push({side,arm,fore,upper,lower,ankle});
    }
    for(const {parent,key,geo,material,low} of asset){
      const m=new T.Mesh(geo,material);m.name=key;m.userData.farGeometry=low;m.castShadow=m.receiveShadow=true;j[parent].add(m);
    }
    root.userData.sport={index:i,number:no,height:heights[i],triangles};
    Object.defineProperty(root.userData,'joints',{value:j,enumerable:false});
    function pose(time=0,speed=0,phase=0,airborne=false,kicking=0,matchPlayer=null){
      const skill=matchPlayer?.skill,throwPose=matchPlayer?.throwPose;
      const weight=skill?sin(PI*skill.t):0;
      const pace=sat(speed),run=ease((pace-.32)/.68),move=ease(pace/.29),air=sat(+airborne);
      const breath=sin(2.2*time+i*.36),swing=sin(phase),wave=cos(phase*2);
      const u=sat(1-kicking/.39),kick=ease(u/.16)*ease((1-u)/.26)*(1-air);
      const lift=sin(u*PI),strike=ease((u-.21)/.37);
      const lean=move*.026*cos(phase)+.048*kick;
      let y=hip-s*(.012+move*(.031+.014*wave+run*(.021+.028*wave))+.041*kick);
      for(const leg of legs){
        const side=leg.side,t=((phase/tau+(side<0?.5:0)+.5)%1+1)%1-.5;
        const stance=.596-.234*run,travel=(2.06+1.32*run)/1.75;
        let z,tip,h;
        if(abs(t)<=stance*.5){
          z=-t*travel;
          const f=t/stance+.5;
          tip=-.116*ease(1-4*f)+(.29+.36*run)*ease((f-.68)/.32);h=0;
        }else{
          const f=(t+(t<0?1:0)-stance*.5)/(1-stance);
          z=travel*stance*(ease(f)-.5)-(.054+.141*run)*sin(tau*f);
          tip=(.29+.36*run)*(1-f)-.116*f+(.18+.63*run)*sin(f*PI)*(1.27-1.83*f);
          h=(.102+.186*run)*sin(f*PI);
        }
        tip*=move;z*=move;
        h=h*move+max(footH*cos(tip)+(tip>=0?.132:-.042)*s*sin(tip),.068*s*cos(tip)+(tip>=0?.183:-.073)*s*sin(tip));
        if(kick>0){
          z+=(side<0?(-.40+.996*strike)*s-z:-.061-z)*kick;
          h+=((side<0?.113+.174*(1-strike)+.196*ease((u-.49)/.18):footH)-h)*kick;
          tip+=((side<0?.76-.49*strike:0)-tip)*kick;
        }
        z+=(side*.273*s-z)*air;h+=((side>0?.282:.346)*s-h)*air;
        tip+=((side>0?.04:.95)-tip)*air;
        leg.sweep=0;
        if(skill){
          const bike=skill.kind==='bike',first=side===skill.side;
          const t=sat((skill.t-(first?0:bike?.5:.34))/(first?(bike?.66:.56):bike?.5:.66));
          const swing=sin(PI*t);
          // Local +X points to the player's left. Sweep over the ball, or
          // open each instep in turn and cushion the second lateral touch.
          const cross=bike&&first?-.30*cos(PI*t):-.085;
          leg.sweep=side*cross*swing;
          z+=(s*(bike&&first?.5:.37)-z)*swing;
          h+=(s*(bike&&first?.35:.13)-h)*swing;
          tip*=1-swing;
        }
        leg.z=z;leg.h=h;leg.tip=tip;
        y=min(y,h+sqrt(max(.01,(A+B-.0001)**2-z*z)));
      }
      pelvis.position.set(lean,y,0);
      torso.rotation.set(.038+.188*pace+.062*air-.11*kick,-.145*swing*move+.23*lift*kick,-lean*1.25+.008*breath);
      head.rotation.set(-.105*pace+.015*breath,.081*swing*move+.083*(1-move)*sin(.84*time+i),lean*.68);
      if(skill){
        const sway=skill.side*weight*(skill.kind==='bike'?cos(PI*skill.t):-.55);
        pelvis.position.x+=sway*.075;
        torso.rotation.z-=.26*sway;torso.rotation.y+=.24*sway;
      }
      if(throwPose!=null){
        torso.rotation.set(-.095+.24*ease(throwPose),0,0);
        head.rotation.set(.06,0,0);
      }
      for(const leg of legs){
        const {side,arm,fore,upper,lower,ankle,z,h,tip}=leg;
        const dy=y-h,bend=acos(max(-1,min(1,(dy*dy+z*z-A*A-B*B)/(2*A*B))));
        const angle=-atan2(z,dy)-atan2(B*sin(bend),A+B*cos(bend));
        const roll=.032*side-lean*.65+.036*side*kick+leg.sweep;
        upper.rotation.set(angle,0,roll);
        lower.rotation.x=bend;
        ankle.rotation.set(tip-angle-bend,side*.051,-roll);
        arm.rotation.set(.081+.126*pace-side*(.251+.439*pace)*sin(phase+.078)*move+.22*side*air-.31*side*kick,
          0,side*(.107+.039*pace+.012*breath+.41*air+.49*kick));
        fore.rotation.set(-.207-.976*pace-.107*side*swing*move-.29*kick,0,0);
        arm.rotation.z+=side*.52*weight;
        if(throwPose!=null){
          const t=ease(throwPose),down=ease(throwPose-1);
          arm.rotation.set(-2.74+.69*t+2.13*down,0,side*(-.046+.15*down));
          fore.rotation.set(-1.48+.86*t+.41*down,0,-side*.052*(1-down));
        }
      }
    }
    pose();
    const data=library.get(i);
    if(!data.fit){
      const bounds=new T.Box3().setFromObject(root,true);
      data.fit=heights[i]*1.75/(bounds.max.y-bounds.min.y);data.baseline=bounds.min.y;
    }
    metre.scale.setScalar(1.75*data.fit);metre.position.y=-data.baseline*data.fit;
    return {root,pose};
  }
  scope.makeSportActor=makeSportActor;
})(globalThis);

;

// Pitch-local coordinates in campus units. x is the long axis, z the width.
// The simulation has no DOM or rendering dependency. One tick is at most 1/60 s.
function createCampusMatch(field,random=Math.random){
 const {length:L,width:W,mouth,bar}=field;
 const {hypot,abs,sign,min,max,exp}=Math;
 const clamp=(n,a,b)=>max(a,min(b,n)),dist=(p,q)=>hypot(p.x-q.x,p.z-q.z);
 const scale=L/75.5,body=.54,R=.234,halfTime=90;
 const formation=[[-.94,0],[-.59,.72],[-.64,.24],[-.64,-.24],[-.59,-.72],
   [-.39,0],[-.28,.46],[-.28,-.46],[-.13,.77],[-.015,0],[-.13,-.77]];
 const maxEnergy=20;
 // Paired positions have different jobs. Mirror the flanks for the other team.
 // Pace, touch and passing are multipliers. Strength is in stamina points.
 const profile=(name,pace,touch,pass,strength,finish=1)=>({name,pace,touch,pass,strength,finish});
 const styles=[
   profile('出击门将',.96,.88,1.04,.25),
   profile('套边助攻',1.07,1.01,1.05,0),
   profile('上抢中卫',.96,.89,.97,.65),
   profile('补位中卫',.99,.91,1.05,.48),
   profile('内收边卫',1.02,.98,1.04,.30),
   profile('拦截屏障',1,.97,1.06,.48),
   profile('全能跑动',1.04,1.04,1.03,.14),
   profile('组织核心',.99,1.09,1.16,0),
   profile('边路爆点',1.1,1.17,.99,-.18),
   profile('抢点终结',1.03,1.01,.97,.23,1.18),
   profile('内切射手',1.06,1.12,1.02,0,1.09)
 ];
 const role=i=>i<11?i:[0,4,3,2,1,5,7,6,10,9,8][i-11];
 const players=Array.from({length:22},(_,i)=>({
   team:i<11?1:2,i:i%11,role:role(i),style:styles[role(i)],energy:maxEnergy,phase:0,radius:body,x:0,z:0
 }));
 const ball={x:0,z:0,h:0,vx:0,vz:0,vy:0};
 const user=random()<.5?1:2;
 const m={maxEnergy,target:null,throwIn:null,players,user,ball,score:[0,0],half:1,time:0,owner:null,control:null,
   waiting:false,paused:false,over:false,notice:'',noticeTime:0,breakTime:0};
 const sides=[null,players.slice(0,11),players.slice(11)],team=t=>sides[t];
 const direction=t=>(t===1?1:-1)*(m.half===1?1:-1);
 const label=t=>t===1?'红蓝队':'白衣队';
 const nearest=(list,q)=>list.reduce((a,b)=>!a||dist(a,q)>dist(b,q)?b:a,null);
 let lastTouch=user,release=null,offside=new Set(),restart=null,duelLock=0,call=0,passTarget=null;
 let untouched=false,exempt=false;
 function say(text,seconds=1.6){m.notice=text;m.noticeTime=seconds}
 function resetBall(x,z){Object.assign(ball,{x,z,h:0,vx:0,vz:0,vy:0});release=passTarget=null;offside.clear()}
 function possess(p){
   if(m.owner)m.owner.skill=null;
   m.target=null;m.owner=p;lastTouch=p.team;release=passTarget=null;offside.clear();
   p.think=.16+random()*.21;duelLock=.48;
   ball.vx=ball.vz=ball.vy=ball.h=0;
 }
 function lineup(t,manual){
   resetBall(0,0);call=0;untouched=true;exempt=false;
   for(const p of players){
     const d=direction(p.team),[a,b]=formation[p.i];
     const x=p.i===9?(p.team===t?-1.02:-(field.area===1?14.7:8.7)):a*L;
     Object.assign(p,{x:d*x,z:d*(p.i===9&&p.team===t?-.62:b*W),fx:d,fz:0,vx:0,vz:0,speed:0,kick:0,challenge:0,think:0,foot:1,skill:null,cool:0,throwPose:null,follow:0});
   }
   m.control=team(user)[9];possess(team(t)[9]);m.waiting=manual;
   say(label(t)+'开球',2);
 }
 function stoppage(type,t,x=0,z=0){
   m.target=m.throwIn=passTarget=null;
   for(const q of players){if(q.follow)contain(q);q.skill=q.throwPose=null;q.follow=0}
   m.owner=null;restart={type,t,x,z};m.breakTime=type==='进球'?2:1.25;
   say(type==='进球'?label(3-t)+'进球！':type==='半场'?'半场休息 · 交换场地':label(t)+' · '+type,m.breakTime);
 }
 function resume(){
   const {type,t,x,z}=restart;restart=null;m.breakTime=0;
   if(type==='半场'){
     m.half=2;m.time=0;
     for(const p of players)p.energy=min(maxEnergy,p.energy+3);
     lineup(3-user,false);return;
   }
   if(type==='进球'){lineup(t,false);return}
   resetBall(x,z);call=0;
   const d=direction(t),side=team(t);
   const p=type==='球门球'?side[0]:nearest(side.slice(1),ball);
   for(const q of players){
     if(q===p)continue;
     const r=dist(q,ball);
     if(r<5){
       const a=Math.atan2(q.z-z,q.x-x);
       q.x=clamp(x+6*Math.cos(a),-L+.6,L-.6);
       q.z=clamp(z+6*Math.sin(a),-W+.6,W-.6);
     }
   }
   p.x=clamp(x-d,-L+.6,L-.6);p.z=clamp(z,-W+.6,W-.6);
   p.fx=d;p.fz=0;possess(p);untouched=true;exempt=['界外球','球门球','角球'].includes(type);
   if(t===user)m.control=p;
   if(type==='界外球')prepareThrow(p,x,z);
   say(label(t)+' · '+type);
 }
 // Input is relative to the carrier's heading. Without a direction, exit
 // away from the closest defender, or back towards the pitch at the touchline.
 function skill(p,kind,aim){
   if(p.skill||p.cool>0)return;
   const bike=kind==='bike',cost=(bike?.72:.94)/p.style.touch;
   if(p.energy<cost+.45){if(p===m.control)say('体力不足 · 放慢脚步恢复',.8);return}
   const near=nearest(team(3-p.team),p);
   const lateral=aim?p.fx*aim.z-p.fz*aim.x:0;
   let side=abs(lateral)>.18?sign(lateral):sign((near.x-p.x)*p.fz-(near.z-p.z)*p.fx)||1;
   if(abs(p.z)>W-3&&side*p.fx*p.z>0)side=-side;
   p.skill={kind,side,t:0,duration:(bike?.67:.49)/p.style.touch,ax:p.fx,az:p.fz,
     foot:(ball.z-p.z)*p.fx-(ball.x-p.x)*p.fz,reach:(ball.x-p.x)*p.fx+(ball.z-p.z)*p.fz};
   p.energy-=cost;p.cool=p.skill.duration+.45;p.kick=0;
   m.waiting=untouched=exempt=false;
   if(p===m.control)say(bike?'踩单车':'油炸丸子',p.skill.duration);
 }
 function glide(p,dt){
   const s=p.skill,bike=s.kind==='bike',prev=s.t;
   s.t=min(1,s.t+dt/s.duration);
   const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
   const shift=t=>bike?1.42*ease((t-.52)/.48)-.23*Math.sin(Math.PI*min(1,t/.6)):1.76*ease((t-.15)/.77);
   const ahead=t=>bike?.49*t+1.24*ease((t-.49)/.51):1.12*t;
   const f=ahead(s.t)-ahead(prev),r=s.side*(shift(s.t)-shift(prev));
   p.vx=(s.ax*f-s.az*r)/dt;p.vz=(s.az*f+s.ax*r)/dt;
   p.x+=p.vx*dt;p.z+=p.vz*dt;contain(p);
   p.speed=.25;p.phase+=dt*6;
   if(s.t>=1){p.skill=null;p.foot=s.side;p.think=.13}
 }
 function carry(p){
   const s=p.skill;
   let foot=p.foot*.48,reach=.87+p.speed*(.14+.12*Math.sin(p.phase));
   if(s){
     const bike=s.kind==='bike',t=s.t;
     const blend=clamp(t/.22,0,1);
     // The decoy leg circles a nearly stationary ball. The two-touch move
     // pushes from the trailing instep to the opposite foot before the exit.
     const roll=bike?clamp((t-.50)/.24,0,1):clamp((t-.22)/.38,0,1);
     foot=s.foot*(1-blend)+blend*s.side*((bike?-.09:-.40)*(1-roll)+.48*roll);
     reach=s.reach*(1-blend)+blend*(.68+.19*roll);
   }
   ball.x=p.x+p.fx*reach-p.fz*foot;
   ball.z=p.z+p.fz*reach+p.fx*foot;
 }
 // Throw-ins are a separate dead-ball state. Leave a short option even
 // when all the teammates were on the other side of the pitch.
 function prepareThrow(p,x,z){
   const side=sign(z),inward=-side;
   Object.assign(p,{x,z:side*(W+.34),fx:0,fz:inward,speed:0,kick:0,throwPose:0});
   const options=team(p.team).filter(q=>q!==p&&q.i).sort((a,b)=>dist(a,p)-dist(b,p));
   for(const [i,q] of options.slice(0,2).entries()){
     if(dist(q,p)>18){
       q.x=clamp(x+(i?-7:7)*direction(p.team),-L+2,L-2);
       q.z=side*(W-(i?10:6));
     }
   }
   for(const q of players){
     q.speed=q.vx=q.vz=q.kick=0;
     // A defender pushed towards the sideline can be clamped back onto the
     // taker. Keep at least two metres clear after clamping at the corners.
     if(q!==p&&abs(q.x-x)<3.5)q.z=side*min(q.z*side,W-3.55);
   }
   m.throwIn={p,age:0,wind:0,chosen:null,delay:p.team===user?4:.82};
   throwStep(0,null,null);
 }
 function throwStep(dt,key,aim){
   const state=m.throwIn,{p}=state,manual=p.team===user;
   state.age+=dt;
   if(!state.chosen){
     const target=receiver(p,manual?aim:null,false,true);
     if(manual)m.target=target;
     if((manual&&key==='pass')||state.age>=state.delay)state.chosen=target;
     state.target=target;
   }
   const q=state.chosen||state.target;
   const r=dist(p,q)||1;
   p.fx=(q.x-p.x)/r;p.fz=(q.z-p.z)/r;
   if(state.chosen)state.wind+=dt;
   const t=p.throwPose=min(1,state.wind/.42);
   const swing=t*t*(3-2*t);
   const reach=-.34+1.02*swing;
   Object.assign(ball,{x:p.x+p.fx*reach,z:p.z+p.fz*reach,h:3.19+.18*Math.sin(t*Math.PI)});
   if(t<1)return;
   const range=dist(ball,q),flight=clamp(.46+range*.028,.67,1.48);
   const factor=.08/(1-exp(-.08*flight));
   ball.vx=(q.x-ball.x)*factor;ball.vz=(q.z-ball.z)*factor;
   ball.vy=8.6*flight+(.55-ball.h)/flight;
   p.energy=max(0,p.energy-.2);p.follow=.32;
   release={p,lock:.4,thrown:true,entered:abs(ball.z)<=W+R};
   m.throwIn=m.owner=null;untouched=exempt=false;offside.clear();passTarget=q;
   if(manual)m.control=m.target=q;
   say('掷界外球',.65);
 }
 // Compare stamina once per challenge, never once per animation frame.
 function chance(attacker,carrier){
   const s=carrier.skill;
   const protection=s&&s.t>.22&&s.t<.79?1.75*carrier.style.touch:0;
   const edge=attacker.energy-carrier.energy+(attacker.style?.strength||0)-(carrier.style?.strength||0)-protection;
   return .04+.92/(1+exp(-.62*edge));
 }
 function duel(q,p){
   if(duelLock>0||p!==m.owner||q.team===p.team)return;
   const odds=chance(q,p),won=random()<odds;
   q.challenge=0;q.energy=max(0,q.energy-.18);
   if(won)possess(q);
   duelLock=.92;
   if(q===m.control||p===m.control)say((won?label(q.team)+'抢断':label(p.team)+'护住球')+' · 抢断率 '+Math.round(100*odds)+'%',1.1);
 }
 function contain(p){
   p.x=clamp(p.x,-L+body,L-body);p.z=clamp(p.z,-W+body,W-body);
 }
 function contacts(){
   // Resolve penetration in inverse proportion to each player's current strength.
   for(let k=0;k<4;k++){
     let hit=false;
     for(let i=0;i<players.length;i++)for(let j=i+1;j<players.length;j++){
       const a=players[i],b=players[j];
       if(a.follow||b.follow)continue;
       const dx=b.x-a.x,dz=b.z-a.z;
       if(abs(dx)>2*body||abs(dz)>2*body)continue;
       const r=hypot(dx,dz),overlap=a.radius+b.radius-r;
       if(overlap<=.00001)continue;
       hit=true;
       const nx=r?dx/r:1,nz=r?dz/r:0,w=(2+b.energy)/(4+a.energy+b.energy);
       a.x-=nx*overlap*w;a.z-=nz*overlap*w;
       b.x+=nx*overlap*(1-w);b.z+=nz*overlap*(1-w);
       contain(a);contain(b);
       if(!k&&m.owner===a)duel(b,a);
       else if(!k&&m.owner===b)duel(a,b);
     }
     if(!hit)break;
   }
 }
 function offsideLine(t){
   const d=direction(t),xs=team(3-t).map(q=>q.x*d).sort((a,b)=>b-a);
   return max(0,ball.x*d,xs[1]);
 }
 function laneClear(p,q){
   const dx=q.x-p.x,dz=q.z-p.z,ll=dx*dx+dz*dz||1;
   let gap=8;
   for(const a of team(3-p.team)){
     const t=((a.x-p.x)*dx+(a.z-p.z)*dz)/ll;
     if(t>.04&&t<1)gap=min(gap,hypot(a.x-p.x-dx*t,a.z-p.z-dz*t));
   }
   return gap;
 }
 function receiver(p,aim,through=false,throwing=false){
   const d=direction(p.team),line=exempt?Infinity:offsideLine(p.team);
   let best=null,value=-Infinity;
   for(const q of team(p.team)){
     if(q===p)continue;
     const r=dist(q,p)||1,advance=d*(q.x-p.x),space=dist(q,nearest(team(3-p.team),q));
     const align=aim?((q.x-p.x)*aim.x+(q.z-p.z)*aim.z)/r:0;
     if(throwing&&(r>26||q.i===0))continue;
     const score=align*(throwing?50:38)+min(10,space)+min(5,laneClear(p,q))*2.5+
       advance*(throwing?.24:through?1.32:.73)-(throwing?.76:.48)*r-(r<3?14:0)-(q.i===0?13:0)-
       (!exempt&&q.x*d>line+.01?60:0)+(call>0&&q===m.control?55:0);
     if(score>value){best=q;value=score}
   }
   return best||nearest(team(p.team).filter(q=>q!==p),p);
 }
 function strike(p,kind,aim=null,target=null){
   if(p!==m.owner)return;
   const d=direction(p.team),shot=kind==='shoot',through=kind==='through';
   if(p.skill&&p===m.control)m.noticeTime=0;
   p.skill=null;
   let x,z,power;
   if(shot){
     const keeper=team(3-p.team)[0],side=aim&&abs(aim.z)>.22?sign(aim.z):keeper.z>=0?-1:1;
     x=d*(L+.45);z=side*mouth*.70+(random()-.5)*(1+(maxEnergy-p.energy)*.16)/p.style.finish;
     power=(36+p.energy*.58)*Math.sqrt(p.style.finish);ball.vy=clamp(dist(p,{x,z})*.16,2.2,8);
     p.energy=max(0,p.energy-1.15);
   }else{
     target=target||receiver(p,aim,through);
     const lead=min(.68,dist(p,target)/32);
     x=clamp(target.x+lead*target.vx+(through?d*9*scale:0),-L+1,L-1);
     z=clamp(target.z+lead*target.vz,-W+1,W-1);
     const range=hypot(x-ball.x,z-ball.z);
     power=Math.sqrt(((through?22:14)*p.style.pass)**2+2*5*range);
     ball.vy=range>32?min(8,range*.14):0;
     p.energy=max(0,p.energy-.22);call=0;
     if(p===m.control)m.control=target;
   }
   const len=hypot(x-ball.x,z-ball.z)||1;
   p.fx=(x-ball.x)/len;p.fz=(z-ball.z)/len;p.kick=.39;
   ball.vx=p.fx*power;ball.vz=p.fz*power;
   const line=offsideLine(p.team);
   offside=new Set(exempt?[]:team(p.team).filter(q=>q!==p&&d*q.x>line+.01));
   untouched=exempt=false;lastTouch=p.team;m.owner=null;
   release={p,lock:.31};passTarget=target;m.target=p.team===user?target:null;
 }
 function freeBall(dt){
   if(release)release.lock-=dt;
   const speed=hypot(ball.vx,ball.vz);
   const loss=ball.h>0?exp(-.08*dt):max(0,1-5*dt/(speed||1));
   ball.vx*=loss;ball.vz*=loss;
   ball.x+=ball.vx*dt;ball.z+=ball.vz*dt;
   ball.vy-=17.2*dt;ball.h+=ball.vy*dt;
   if(ball.h<0){ball.h=0;ball.vy=ball.vy< -1.6?-ball.vy*.34:0}
   const edge=abs(ball.x)-L;
   if(abs(edge)<.43&&(abs(abs(ball.z)-mouth)<R+.12&&ball.h<bar||
       abs(ball.z)<mouth&&abs(ball.h+R-bar)<R+.12)){
     ball.x=sign(ball.x)*(L-.43);ball.vx*=-.7;ball.vy*=.55;passTarget=null;
   }
   if(release?.thrown&&!release.entered){
     if(abs(ball.z)>W+R)return;
     release.entered=true;
   }
   if(boundary())return;
   let best=null,range=Infinity;
   for(const q of players){
     if(q.follow||(q===release?.p&&release.lock>0))continue;
     const keeper=q.i===0&&q.x*direction(q.team)<-L+L*.28&&abs(q.z)<W*.53;
     const r=dist(q,ball);
     if(r<(keeper?1.45:1.05)&&ball.h<(keeper?3.12:1.16)&&r<range){best=q;range=r}
   }
   if(best){
     if(release?.thrown&&best===release.p){
       stoppage('二次触球任意球',3-best.team,best.x,best.z);return;
     }
     if(offside.has(best)){stoppage('越位任意球',3-best.team,best.x,best.z);return}
     if(best.i===0&&best.team!==lastTouch)say('门将扑救');
     possess(best);
   }
 }
 function boundary(){
   if(abs(ball.z)>W+R){
     stoppage('界外球',3-lastTouch,clamp(ball.x,-L+1,L-1),sign(ball.z)*(W-1));return true
   }
   if(abs(ball.x)<=L+R)return false;
   const attack=sign(ball.x)===direction(1)?1:2;
   if(!release?.thrown&&abs(ball.z)+R<mouth-.12&&ball.h+2*R<bar){
     m.score[attack-1]++;stoppage('进球',3-attack);
   }else if(attack!==lastTouch){
     stoppage('角球',attack,sign(ball.x)*(L-1),sign(ball.z||1)*(W-1));
   }else stoppage('球门球',3-attack,sign(ball.x)*(L-7*scale),0);
   return true;
 }
 function drive(p,dx,dz,run,dt){
   const len=hypot(dx,dz),amount=min(1,len);
   if(p.energy<.36)p.tired=true;
   if(p.energy>1.4)p.tired=false;
   const sprint=run&&!p.tired;
   const speed=amount*(sprint?(6.2+.2*p.energy)*p.style.pace:3.18)*(p===m.owner?.94:1);
   const oldX=p.x,oldZ=p.z;
   if(len>.001){
     p.fx=dx/len;p.fz=dz/len;
     p.x+=p.fx*dt*speed;p.z+=p.fz*dt*speed;contain(p);
   }
   p.vx=(p.x-oldX)/dt;p.vz=(p.z-oldZ)/dt;
   const v=hypot(p.vx,p.vz),running=sprint&&v>3.2;
   p.speed=min(1,v/8);p.phase+=dt*v*2*Math.PI/(running?3.38:2.06);
   const rate=(running?-.53:v<.1?.86:.35)-(m.owner===p&&v>.1?.55:0);
   p.energy=clamp(p.energy+rate*dt,0,maxEnergy);
   p.kick=max(0,p.kick-dt);p.challenge=max(0,p.challenge-dt);
 }
 function chase(p,x,z,fast,dt){
   const dx=x-p.x,dz=z-p.z,r=hypot(dx,dz);
   if(r<.25){drive(p,0,0,false,dt);return}
   const amount=min(1,r/.95)/r;
   drive(p,dx*amount,dz*amount,fast&&p.energy>1.1&&r>1.3,dt);
 }
 function think(p,dt){
   const d=direction(p.team),g={x:L*d,z:0},r=dist(p,g);
   const defender=nearest(team(3-p.team),p),pressure=dist(p,defender);
   p.think-=dt;
   if(p.think<=0){
     p.think=.24+random()*.38;
     const q=receiver(p,null);
     if(call>0&&p.team===user){strike(p,'pass',null,m.control);return}
     if(!untouched&&pressure>1.8&&pressure<5&&p.style.touch>1.06&&p.cool<=0&&p.energy>3&&random()<.57){
       skill(p,p.role===8?'bike':'croqueta',null);return;
     }
     if(p.i!==0&&r<min(33*p.style.finish,L*.62)&&abs(p.z)<W*.45&&(laneClear(p,g)>1.15||r<15||random()<.72)){
       strike(p,'shoot');return;
     }
     if(p.i===0||untouched||(pressure<2.3&&((q.x-p.x)*d>-5||random()<.32))||((q.x-p.x)*d>5&&random()<(p.role===7?.62:.27)&&laneClear(p,q)>1.8)){
       strike(p,(q.x-p.x)*d>8&&random()<(p.role===7?.61:.29)?'through':'pass',null,q);return;
     }
   }
   const avoid=pressure<6?sign(p.z-defender.z||1)*(6-pressure)*1.65:0;
   const width=p.role===8&&r>26?1:p.role===10?.53:.79;
   chase(p,p.x+d*min(10,L-p.x*d-1),p.z*width+avoid*.6,pressure<12||r<40||p.energy>10,dt);
 }
 function tactics(p,press,cover,line,dt){
   const d=direction(p.team),attacking=(m.owner?.team??lastTouch)===p.team;
   const ahead=d*ball.x,r=dist(p,ball);
   if(p===m.owner){think(p,dt);return}
   if(p.i===0){
     const danger=ahead<-L*.67;
     let z=(m.owner||!release?ball.z:release.p.z)*.36;
     if(!m.owner&&d*ball.vx< -2&&release?.lock<.045)z=ball.z+.6*ball.vz*clamp((-d*(L-2)-ball.x)/ball.vx,0,1);
     if(danger&&r<6&&abs(ball.z)<mouth*1.35)chase(p,ball.x,ball.z,true,dt);
     else chase(p,-d*(L-(danger?2:5)),clamp(z,-mouth+.6,mouth-.6),danger&&(!release||release.lock<.045),dt);
     return;
   }
   if(!m.owner&&(p===passTarget||p===press)){
     const t=clamp(r/(hypot(ball.vx,ball.vz)+9),.04,.65);
     chase(p,ball.x+ball.vx*t,ball.z+ball.vz*t,true,dt);return;
   }
   if(!attacking&&p===press){
     // Close on the carrier, not the ball outside the boot. Otherwise a
     // stationary player could keep possession without ever being challenged.
     const target=m.owner||ball;
     chase(p,target.x,target.z,r<15||p.i<5,dt);return;
   }
   if(!attacking&&p===cover&&r<20){
     chase(p,ball.x-d*6*scale,ball.z*.77,true,dt);return;
   }
   const [u,v]=formation[p.i];
   // Move the back line together. Wide forwards stretch the pitch, midfielders offer triangles.
   let x=u*L+ahead*.61+(attacking?.52:.12)*L;
   let z=v*W*(attacking?1:.77)+d*ball.z*(attacking?.16:.32);
   if(attacking){
     if(p.i>=8){x=max(x,ahead+L*(p.i===9?.25:.17));z*=clamp(.84-ahead/L,.3,1)}
     if(p.i>=5&&p.i<=7)x=clamp(x,ahead-17*scale,ahead+14*scale);
     const wing=sign(v),wide=d*ball.z*wing>0;
     if(p.role===1&&wide){x=max(x,ahead+.09*L);z=.89*W*wing}
     if(p.role===4){x=min(x,ahead-.16*L);z*=.57}
     if(p.role===5){x=min(x,ahead-.2*L);z=d*ball.z*.28}
     if(p.role===6)x+=.09*L;
     if(p.role===7){x=ahead-7*scale;z=.33*W*wing+d*ball.z*.38}
     if(p.role===8&&ahead<.62*L)z=.84*W*wing;
     if(p.role===10)z*=.58;
     if(p.role===9){x=max(x,line-3*scale);z=d*ball.z*.23}
     x=min(x,line-1,L-3);
   }else if(p.i<=4){
     const mark=nearest(team(3-p.team).slice(5),p);
     if(p.role===3)x-=2*scale;
     if(dist(mark,p)<(p.role===2?18:14)){x=x*.45+(d*mark.x-2)*.55;z=z*.4+d*mark.z*.6}
   }
   x=clamp(x,-L+4,L-3);z=clamp(z,-W+2,W-2);
   chase(p,x*d,z*d,hypot(x*d-p.x,z*d-p.z)>10*scale,dt);
 }
 function command(key,aim){
   if(m.paused||m.over||m.breakTime)return;
   const p=m.control;
   if(key==='switch'){
     if(p!==m.owner)m.control=m.owner?.team===user?m.owner:nearest(team(user).slice(1).filter(q=>q!==p),ball);
     return;
   }
   if(m.owner===p){
     if(key==='bike'||key==='croqueta'){skill(p,key,aim);return}
     if(['shoot','pass','through'].includes(key)){m.waiting=false;strike(p,key,aim)}
   }else if(key!=='pass')return;
   else if(m.owner?.team===user){
     call=1.5;say('已向队友要球',.9);
   }else if(p.challenge<=0){
     p.challenge=.4;p.energy=max(0,p.energy-.27);p.kick=.34;
   }
 }
 function tick(dt,input){
   if(m.over||m.paused)return;
   m.noticeTime=max(0,m.noticeTime-dt);
   if(m.breakTime){m.breakTime-=dt;if(m.breakTime<=0)resume();return}
   const d=direction(user),dx=input.forward*d,dz=input.right*d,len=hypot(dx,dz);
   const aim=len>.05?{x:dx/len,z:dz/len}:null;
   if(m.throwIn){throwStep(dt,input.key,aim);return}
   if(input.key)command(input.key,aim);
   if(m.waiting&&!aim)return;
   m.waiting=false;m.time+=dt;call=max(0,call-dt);duelLock=max(0,duelLock-dt);
   if(m.time>=halfTime){
     m.time=halfTime;
     if(m.half===1)stoppage('半场',3-user);
     else{m.over=true;say('全场结束',10)}
     return;
   }
   for(const t of [1,2]){
     const fieldPlayers=team(t).slice(1).filter(p=>p!==m.control).sort((a,b)=>dist(a,ball)-dist(b,ball));
     const line=offsideLine(t);
     for(const p of team(t)){
       p.cool=max(0,p.cool-dt);
       if(p.follow>0){
         p.follow=max(0,p.follow-dt);
         p.throwPose=p.follow?2-p.follow/.32:null;
         if(!p.follow)contain(p);
         continue;
       }
       if(p.skill){glide(p,dt);continue}
       if(p===m.control&&(p!==passTarget||aim))drive(p,dx,dz,input.run,dt);
       else tactics(p,fieldPlayers[0],fieldPlayers[1],line,dt);
     }
   }
   contacts();
   const p=m.owner;
   if(p){
     const q=nearest(team(3-p.team),p);
     if(q.challenge>0&&dist(q,p)<1.88)duel(q,p);
     const holder=m.owner;
     if(holder.speed>.02||holder!==p)untouched=exempt=false;
     if(!untouched){
       carry(holder);
       boundary();
     }
   }else freeBall(dt);
   if(m.owner===m.control)m.target=receiver(m.owner,aim);
   else m.target=passTarget?.team===user?passTarget:null;
 }
 lineup(user,true);m.target=receiver(m.owner,null);
 return Object.assign(m,{tick,direction,label,chance,halfTime});
}

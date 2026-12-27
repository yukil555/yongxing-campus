// Run with node tools/verify_match.cjs. Uses the same fixed-step simulation as free walk.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const context=vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../src/football/match.js'),'utf8'),context);
const big={area:1,length:75.5,width:49.5,mouth:6.5,bar:4.35};
const small={area:3,length:44,width:22,mouth:4,bar:3.45};
function match(seed=222,pitch=big){
 return context.createCampusMatch(pitch,()=>((seed=seed*16807%2147483647)/2147483647));
}
function step(m,n,params={}){
 for(let i=0;i<n;i++)m.tick(1/60,{forward:0,right:0,run:false,...params,key:i===0?params.key:null});
}
const a=match(),b=match(90000);
assert.equal(a.user,1);assert.equal(b.user,2);
for(const m of [a,b]){
 assert.equal(m.players.length,22);
 assert.equal(m.control,m.owner);
 assert.equal(m.control.team,m.user);
 assert.equal(m.ball.x,0);assert.equal(m.ball.z,0);
 step(m,60);assert.equal(m.time,0);
 step(m,12,{forward:1,run:true});
 const tired=m.control.energy;
 assert(tired<20&&m.ball.x*m.direction(m.user)>1);
 step(m,5);assert(m.control.energy>tired);
 const rested=m.control.energy;
 step(m,4,{forward:1});assert(m.control.energy<rested);
 const was=m.control.energy;
 step(m,1,{key:'shoot'});assert(m.control.energy<was-1);
 const post=m.control.energy;
 step(m,4,{forward:1});assert(m.control.energy>post);
 const t=m.time;m.paused=true;step(m,60);assert.equal(m.time,t);
}
const odds=e=>a.chance({energy:e},{energy:5});
assert.equal(odds(5),.5);
for(let n=1;n<=10;n++)assert(odds(n)>odds(n-1));
console.log('Tackle odds against 5:',[3,5,6,8].map(n=>odds(n).toFixed(3)));
for(const key of ['pass','through']){
 const m=match(),striker=m.control;
 step(m,1,{key});
 assert.notEqual(m.control,striker);assert.equal(m.control.team,m.user);
 assert(Math.hypot(m.ball.vx,m.ball.vz)>8);
}
function push(energy){
 const m=match(),p=m.control,q=m.players[1];
 p.energy=energy;q.energy=5;
 q.x=p.x+.35;q.z=p.z;
 const x=p.x;
 step(m,1,{forward:1});
 assert(Math.hypot(p.x-q.x,p.z-q.z)>1.079);
 return Math.abs(p.x-x);
}
assert(push(9)<push(2));
for(const [x,z,expected] of [[76,0,'进球'],[76,13,'球门球'],[-76,14,'角球'],[25,50,'界外球']]){
 const m=match();
 step(m,1,{key:'shoot'});
 Object.assign(m.ball,{x,z,h:0,vx:0,vy:0,vz:0});
 step(m,1);
 assert(m.notice.includes(expected),m.notice);
 assert.equal(m.score[0],expected==='进球'?1:0);
 for(let i=0;i<130&&m.breakTime>0;i++)step(m,1);
 assert.equal(m.breakTime,0);assert.equal(m.owner.team,2);
}
// Identical dice roll, different stamina. A high-energy defender wins this duel.
for(const energy of [2,8]){
 const m=context.createCampusMatch(big,()=>.49),p=m.control,q=m.players[20];
 step(m,31,{forward:1});
 p.energy=5;q.energy=energy;
 q.x=p.x+.95;q.z=p.z;
 step(m,1);
 assert.equal(m.owner,energy>5?q:p);
}
// Only the receiving player is penalised. Save the position at release.
{
 const m=match(),forward=m.players[10];
 forward.x=63;forward.z=2;
 step(m,1,{key:'shoot'});
 Object.assign(m.ball,{x:forward.x,z:forward.z,vx:0,vz:0,vy:0,h:0});
 step(m,1);
 assert(m.notice.includes('越位任意球'),m.notice);
}
for(const pitch of [big,small]){
 const m=match(222,pitch),owners=new Set();
 const start=m.direction(m.user);
 step(m,1,{key:'pass'});
 for(let i=0;i<18000&&!m.over;i++){
   step(m,1);
   if(m.owner)owners.add(m.owner);
   if(i%30===0)for(const p of m.players){
     assert(p.energy>=0&&p.energy<=20);
     assert(Math.abs(p.x)<pitch.length&&(p.follow||p===m.throwIn?.p?Math.abs(p.z)<=pitch.width+.35:Math.abs(p.z)<pitch.width));
   }
 }
 assert(m.over&&m.half===2);
 assert.equal(m.direction(m.user),-start);
 assert(owners.size>=10);
 console.log('Full time',pitch.area,m.score.join('-'),'players on ball:',owners.size);
}

for(const seed of [222,90000]){
 const m=match(seed);
 assert(m.players.every(p=>p.energy===20));
 for(const t of [1,2]){
   const styles=m.players.filter(p=>p.team===t).map(p=>p.style.name);
   assert.equal(new Set(styles).size,11);
 }
 for(const key of ['bike','croqueta'])for(const right of [-1,1]){
   const g=match(seed),p=g.owner,z=p.z;
   step(g,1,{key,right});
   assert.equal(p.skill.kind,key);assert(p.energy<20);
   const paid=p.energy;
   step(g,1,{key,right:-right});assert.equal(p.energy,paid);
   assert.equal(p.skill.side,right);
   step(g,Math.ceil(60*p.skill.duration));
   assert(!p.skill&&p.cool>0);
   assert((p.z-z)*g.direction(p.team)*right>1);
   assert(Math.hypot(g.ball.x-p.x,g.ball.z-p.z)<1.4);
 }
 const preview=m.target;
 step(m,1,{key:'pass'});
 assert.equal(m.target,preview);assert.equal(m.target,m.control);
}
{
 const g=match();g.owner.energy=.3;
 step(g,1,{key:'bike'});
 assert.equal(g.owner.skill,null);
 assert(g.notice.includes('体力不足'));
}
for(const field of [big,small])for(const side of [-1,1]){
 const m=match(222,field);
 function out(){
   Object.assign(m.ball,{x:field.length-1,z:(field.width+1)*side,h:0,vx:0,vz:0,vy:0});
   step(m,1);assert(m.notice.includes('界外球'));
   while(m.breakTime>0)step(m,1);
   const p=m.throwIn.p;
   assert.equal(p,m.owner);assert(p.z*side>=field.width&&p.fz*side<0);
   assert(m.ball.h>3&&p.kick===0);
   for(const q of m.players)if(q.team!==p.team){
     assert(Math.hypot(q.x-p.x,q.z-side*field.width)>=3.49);
   }
 }
 step(m,1,{key:'shoot'});
 out();assert.notEqual(m.owner.team,m.user);
 step(m,76);assert(!m.throwIn&&m.ball.vz*side<0);
 out();assert.equal(m.owner.team,m.user);
 const thrower=m.owner,spot=thrower.z,t=m.time;
 step(m,16,{key:'shoot',forward:1});assert.equal(m.time,t);
 assert.equal(thrower.z,spot);assert(m.target&&m.target.team===m.user);
 step(m,10,{key:'pass'});assert(thrower.throwPose>0&&thrower.throwPose<1);
 step(m,16);assert(!m.throwIn&&m.ball.h>3&&m.ball.vz*side<0);
 assert.equal(m.control,m.target);assert.notEqual(m.control,thrower);
 assert.equal(thrower.kick,0);
 Object.assign(m.ball,{x:field.length+.5,z:0,h:.2,vx:0,vz:0,vy:0});
 step(m,1);assert.equal(m.score[0],0);assert(m.notice.includes('球门球'));
}
console.log('Checked both skill directions, stamina, target and both touchlines on both pitches.');

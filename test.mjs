import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const source=['craft.js','depth.js','mine.js'].map(p=>readFileSync(new URL(p,import.meta.url),'utf8')).join('\n');
new Function('assert',source+'\n'+campaign.toString()+'\n('+tests.toString()+')(assert)')(assert);
function tests(assert){
 const random=rnd(834);
 for(let l=1;l<=144;l++){
  const b=makeCube(l,0),n=size(l);
  assert.equal(b.cells.length,n**3);
  assert.ok(b.goal>0&&b.goal<n**3);
  assert.ok(b.cells.every(k=>Object.hasOwn(O,k)));
  assert.ok(b.cells.includes('cell')&&b.cells.includes('gem'));
  assert.equal(b.cells.includes('relic'),l>=3);
  assert.equal(typeof title(l),'string');
  assert.deepEqual(b,makeCube(l,0));
 }
 s.cube=makeCube(1,0,7);
 assert.equal(mine(idx(3,3,3,7)),null);
 assert.equal(mine(0,1),null);
 assert.equal(s.run,null);
 assert.equal(ascend(),false);
 // Only a run resets. Preserve both holes and partial damage on battery depletion.
 const hit=idx(1,3,6,7),top=idx(0,6,0,7);
 mine(hit,-1,()=>.9);mine(top,-1,()=>.9);
 assert.ok(s.cube.damage[hit]>0);assert.equal(s.cube.cells[top],null);
 const old=JSON.stringify(s.cube);
 finishRun();s=JSON.parse(JSON.stringify(s));
 assert.equal(JSON.stringify(s.cube),old);
 assert.equal(startRun().energy,capacity());
 assert.equal(mine(hit,-1,()=>.9).shards,1);
 assert.equal(mine(hit),null);
 s.run.energy=1;assert.equal(mine(0,0),null);
 s.coins=1000;assert.ok(buy(6));assert.equal(s.run.energy,3);
 assert.equal(buy(3),false);
 assert.equal(replayCube(1),false);
 // Every active tool, a drone and a deliberate explosion chain.
 s=newGame();s.cleared=12;s.coins=4000;assert.ok(buy(16));
 s.cube.cells.fill('rock');s.cube.cells[1]='powder';s.cube.cells[2]='powder';
 assert.ok(mine(1,-1,random).broken.length>4);
 for(let tool=0;tool<=3;tool++){
  const i=onSurface().at(-1);
  const result=mine(i,tool,random);assert.ok(result.hits.length);
  if(tool!==3)assert.equal(mine(onSurface()[0],tool),null);
 }
 // Sweep through an entire campaign on a simple, deterministic spending policy.
 s=newGame();
 const {swings,choices}=campaign(assert,random,false);
 assert.ok(s.runs>60&&choices>0);
 assert.ok(s.chip.slice(0,10).every(Boolean));assert.equal(socketCount(),4);if(s.slots.length===4)assert.ok(toggleChip(s.slots[0]));assert.ok(toggleChip(s.chip.findIndex((_,i)=>!C(i))));assert.equal(s.slots.length,4);
 assert.equal(s.cube.l,61);
 console.log('Campaign cleared in',s.runs,'runs with',swings,'swings and',choices,'relics.');
 // Replay preserves a partially excavated frontier, even across save and restore.
 mine(0,-1,random);finishRun();const original=JSON.stringify(s.cube);
 assert.ok(replayCube(1));assert.equal(ascend(),false);
 s=JSON.parse(JSON.stringify(s));expose();
 assert.ok(mine(coreIndex(s.cube),-1,random).won);finishRun(true);
 assert.equal(JSON.stringify(s.cube),original);
 assert.equal(s.high,60);assert.equal(prestige(),7);
 const chip=s.chip.slice(),stars=s.stars.slice(),shards=s.shards;
 assert.ok(ascend());assert.equal(s.asc,1);assert.equal(s.cleared,0);
 assert.equal(s.coins,0);assert.equal(s.cube.l,1);assert.ok(s.up.every(n=>!n));
 assert.deepEqual(s.chip,chip);assert.deepEqual(s.stars,stars);assert.equal(s.shards,shards);
 assert.ok(invest(0));assert.equal(s.seeds,6);assert.ok(power()>11);
 console.log('Passed world, energy, chain, tool, shop, replay and ascension checks.');
}

// Exercise the projection and mesh builder without requiring a graphics driver.
const voxel=readFileSync(new URL('./voxel.js',import.meta.url),'utf8');
new Function('assert',source+'\n'+mocks()+'\n'+voxel+'\n('+geometryTests.toString()+')(assert)')(assert);
function mocks(){
 return `
 let W=390,H=430,cx,cy,unit,faces,dirty,skyLevel=1;
 const $=()=>({getContext:()=>null,addEventListener(){}});
 const canvas=()=>({getContext:()=>({fillRect(){},drawImage(){},beginPath(){},lineTo(){},moveTo(){},stroke(){}})});
 const texture=(type,top,light,variant,grass)=>[type,top,variant,grass].join();
 const tint=c=>c;
 function landscape(){}
 `;
}
function geometryTests(assert){
 assert.deepEqual([1,2,3,5,60,88].map(size),[9,10,12,14,32,36]);
 // Load the old grid with a new level number. The original side, cell IDs and damage must survive.
 const b=makeCube(1,0,7);
 b.l=10;s.cube=b;
 mine(0,-1,()=>.9);
 assert.equal(side(s.cube),7);assert.ok(s.cube.damage[0]);
 expose();assert.equal(s.cube.cells[171],'core');
 s=newGame();s.cube=makeCube(1,0,7);
 for(const [angle,pitch,expected] of [
  [0,0,[3,3,6]],[Math.PI,0,[3,3,0]],[Math.PI/2,0,[6,3,3]],
  [-Math.PI/2,0,[0,3,3]],[0,Math.PI/2,[3,6,3]],[0,-Math.PI/2,[3,0,3]]
 ]){
  s.angle=angle;s.pitch=pitch;rebuild();
  assert.deepEqual(project([0,0,0]),{x:cx,y:cy});
  assert.equal(pick(cx,cy),idx(...expected,7));
 }
 s.angle=0;s.pitch=0;rebuild();
 const first=pick(cx,cy);
 s.cube.cells[first]=null;
 invalidateBlocks({hits:[first],broken:[[first,'rock']]});
 assert.equal(pick(cx,cy),first-49);
 const random=rnd(953);
 s.cube=makeCube(2,0);s.up[0]=4;
 for(let i=0;i<100&&!s.cube.core;i++){
  s.angle+=.39;s.pitch+=.19;rebuild();
  const cell=pick(cx,cy,true);
  const result=mine(cell,-1,random);
  assert.ok(result);invalidateBlocks(result);rebuild();
  if(!s.run.energy)finishRun();
  if(s.cube.core)break;
  const fresh=makeGeometry(s.cube);
  const signatures=mesh=>mesh.quads.map((f,j)=>{
   assert.equal(f.slot,j);
   assert.equal(mesh.data[j*48+7],f.i);
   return [f.i,f.j,f.sign,...f.p,f.du,f.dv,f.shade,f.ao].join();
  }).sort();
  assert.deepEqual(signatures(geometry),signatures(fresh));
 }
 expose();rebuild();assert.equal(pick(cx,cy),coreIndex(s.cube));
 assert.ok(Number.isInteger(coreIndex(s.cube)));
 // Follow a scanner beam block by block, including exact edge and corner ties.
 for(const level of [1,3,6,12,24,60,120,144]){
  s.cube=makeCube(level,0);
  const n=side(s.cube);
  for(const i of s.cube.stones){
   const [x,y,z]=coords(i,n).map(q=>q-(n-1)/2);
   s.angle=Math.atan2(x,z);s.pitch=Math.atan2(y,Math.hypot(x,z));rebuild();
   let target;
   for(let j=0;j<3*n;j++){
    target=rayPick(cx,cy);
    assert.ok(target>=0&&surface(target),'Sealed target on cube '+level);
    if(target===i)break;
    s.cube.cells[target]=null;
   }
   assert.equal(target,i);
  }
 }
 console.log('Passed legacy grid, pivot, six-face targeting, scanner tunnels, incremental mesh and even core checks.');
}

new Function('assert',source+'\n'+campaign.toString()+'\n('+forgeTests.toString()+')(assert)')(assert);
function forgeTests(assert){
 const random=rnd(27);
 // Adopt an active pre-forge save without changing the mine, ranks or energy.
 startRun();s.up[0]=3;s.run.energy=7;
 const before=JSON.stringify(s.cube);
 delete s.forge;delete s.run.loot;delete s.run.assists;delete s.run.xp;
 restoreForge(s);
 assert.equal(JSON.stringify(s.cube),before);
 assert.equal(s.run.energy,7);assert.equal(U(0),3);
 s.cube.cells.fill('rock');
 for(let i=0;i<6;i++)mine(i,-1,()=>.95);
 assert.equal(s.forge.bag.stone,6);assert.equal(s.run.xp,6);
 const oldPower=power();
 assert.ok(reforge());assert.ok(power()>oldPower);assert.equal(power(false),oldPower);
 assert.equal(reforge(),false);assert.equal(s.forge.bag.stone,0);
 const report=finishRun();assert.equal(report.loot.stone,6);
 assert.equal(enchant(0),false);
 const f=s.forge;
 f.xp=1e8;
 const speed=interval();assert.ok(enchant(0));assert.ok(interval()<speed);
 assert.ok(enchant(1));assert.equal(E(1),0);assert.equal(attune(1),false);
 assert.ok(attune(0));assert.ok(attune(1));assert.equal(interval(),speed);
 const coins=s.coins;
 mine(6,-1,()=>.05);assert.equal(s.coins-coins,4);assert.equal(f.bag.stone,2);
 finishRun();
 s.high=s.cleared=120;s.coins=1e7;
 for(const k in f.bag)f.bag[k]=1e9;
 for(let i=1;i<picks.length-1;i++)assert.ok(reforge());
 assert.equal(reforge(),false);assert.equal(slotsFor(f.tier),6);assert.equal(E(1),1);
 for(let i=0;i<enchantments.length;i++){
  while(f.runes[i]<5)assert.ok(enchant(i));
  assert.equal(enchant(i),false);
 }
 assert.equal(f.bound.length,6);
 // Test each charge's geometry on a homogeneous cube.
 const amounts=[];
 for(let t=0;t<4;t++){
  s.cube=makeCube(1,0,7);s.cube.cells.fill('rock');
  if(t){assert.ok(packTNT(t));assert.equal(f.loaded,t)}
  const i=idx(3,3,6,7);
  assert.equal(mine(idx(3,3,3,7),0),null);
  assert.equal(f.loaded,t);
  const out=mine(i,0,random);
  assert.equal(out.tnt,t);amounts.push(out.broken.length);
  assert.equal(s.run.tools[0],0);assert.equal(s.run.energy,capacity()-5);
  assert.equal(f.loaded,0);assert.equal(f.stock[t],0);
  assert.equal(mine(0,0),null);finishRun();
 }
 assert.deepEqual(amounts,[18,19,84,75]);
 assert.ok(hire(0));assert.ok(hire(1));assert.equal(V(1),0);
 assert.ok(buildBunk());assert.ok(assign(1));assert.equal(capacity(),21);
 assert.ok(buildBunk());assert.equal(buildBunk(),false);
 assert.ok(hire(2));assert.ok(hire(3));assert.ok(hire(4));
 assert.equal(f.party.length,3);
 s.cube=makeCube(4,0);s.cube.cells.fill('rock');
 startRun();assert.equal(assign(0),false);
 s.run.hits=4;
 const hit=mine(0,-1,random);assert.equal(hit.helpers[0][0],0);
 assert.ok(s.run.assists);assert.ok(hire(1));assert.equal(s.run.energy,23);
 finishRun();
 const persistent=JSON.stringify(f);
 assert.ok(ascend());assert.equal(JSON.stringify(s.forge),persistent);
 // The full progression is attainable using ordinary block drops and earnings.
 s=newGame();
 campaign(assert,random,true);
 assert.equal(s.forge.tier,15);assert.equal(s.forge.beds,3);assert.ok(s.forge.crew.every(Boolean));
 console.log('Forge campaign cleared in',s.runs,'runs with all pick materials and villagers.');
}

function campaign(assert,random,craft){
 const order=[0,1,6,18,2,14,13,16,9,7,15,12,5,3,19,20,17,22,10,4,21,11,8,23];
 let swings=0,choices=0;
 for(let l=1;l<=(craft?120:60);l++){
  let trips=0;
  while(s.cleared<l){
   assert.ok(++trips<=50,'Unreachable cube '+l);
   const run=startRun();let won=false;
   for(let t=0;t<1000&&run.energy;t++){
    const list=onSurface(),i=list[Math.floor(random()*list.length)];
    const tool=run.energy>=toolCost[0]&&run.tools[0]&&!s.cube.core?0:-1;
    const result=mine(i,tool,random);
    assert.ok(result);assert.ok(run.energy>=0&&run.energy<=capacity());
    while(s.cube.pending){
     assert.ok(!choose(-1));assert.ok(choose(offers()[0]));choices++;
    }
    if(needsRoute(s.cube))assert.ok(chooseRoute(true));
    if(result.won){won=true;break}
   }
   assert.ok(won||!run.energy);
   const out=finishRun(won);swings+=out.hits;
   if(won)assert.ok(out.stars>=1&&out.stars<=3);
   for(let i=0;i<chips.length;i++)learn(i);
   if(craft){
    while(reforge()){}
    for(const i of [1,3,0,6,7,2,4,5,8,9,10,11])enchant(i);
    for(const i of [0,2,4,1,3])if(hireCost(i)<s.coins*.25)hire(i);
    buildBunk();packTNT(1);
    for(let i=0;i<structures.length;i++)construct(i);
    for(const i of [0,1,2,3,4,5,10,11,6,7,8,9,12,13,14])buySkill(i);
    assert.ok(Object.values(s.forge.bag).every(n=>Number.isInteger(n)&&n>=0));
   }
   for(let i=0;i<100;i++){
    const weight=i=>price(i)*(1+order.indexOf(i)*.35);
    const sorted=order.filter(i=>openAt(research[i][4])&&U(i)<research[i][3]).sort((a,b)=>weight(a)-weight(b));
    if(!buy(sorted[0]))break;
   }
   assert.ok(s.coins>=0&&s.shards>=0);
  }
 }
 return {swings,choices};
}

new Function('assert',source+'\n('+depthTests.toString()+')(assert)')(assert);
function depthTests(assert){
 assert.equal(CAMPAIGN,120);assert.equal(size(120)**3,64000);assert.equal(size(144)**3,85184);
 // Migrate a partially damaged grid and inventory using the pre-Guild layout.
 s.cube=makeCube(8,0,11);delete s.cube.layers;delete s.cube.stones;mine(0,-1,()=>.9);delete s.guild;
 s.forge.stock.length=4;s.forge.runes.length=8;s.stars.length=60;s.chip.length=10;
 delete s.forge.bag.plasma;
 const damage=s.cube.damage[0];restoreDepth(s);
 assert.equal(s.cube.damage[0],damage);assert.equal(s.stars.length,120);
 assert.equal(s.forge.bag.plasma,0);assert.equal(s.forge.stock.length,6);
 assert.equal(s.chip.length,16);assert.equal(s.forge.runes.length,12);
 s=newGame();s.high=s.cleared=144;s.cube=makeCube(145,0);
 assert.ok(replayCube(120));mine(0);assert.equal(takePact(2),false);
 const data=packSave(s);assert.ok(data.length<180000);
 assert.deepEqual(unpackSave(JSON.parse(data)),s);
 s=newGame();s.cleared=s.high=119;s.cube=makeCube(120,0);
 assert.equal(unbroken(s.cube).length,8);assert.equal(socketCount(),6);
 const normal=capacity(),health=hp(0);
 assert.ok(takePact(1));assert.ok(hp(0)>health);
 assert.ok(takePact(2));assert.ok(capacity()<normal);
 assert.ok(takePact(3));assert.deepEqual(toolMax(),[0,0,0]);
 assert.equal(mine(0,3),null);assert.ok(mine(0));assert.equal(takePact(0),false);
 finishRun();assert.equal(takePact(1),false);
 expose();s.up[0]=100;s.cube.damage[coreIndex(s.cube)]=hp(coreIndex(s.cube))-1;
 assert.ok(mine(coreIndex(s.cube)).won);assert.equal(finishRun(true).runes,6);
 assert.equal(s.guild.pacts,1);
 const g=s.guild;g.runes=1000;
 assert.equal(buySkill(1),false);
 for(let i=0;i<talents.length;i++){
  for(let j=0;j<5;j++)assert.ok(buySkill(i));
  assert.equal(buySkill(i),false);
 }
 assert.ok(respec());assert.equal(g.runes,1000);
 for(const k in s.forge.bag)s.forge.bag[k]=1e8;
 for(let i=0;i<structures.length;i++){
  for(let j=0;j<5;j++)assert.ok(construct(i));
  assert.equal(construct(i),false);
 }
 assert.ok(packTNT(5,5));assert.equal(packTNT(5,-1),false);
 for(let i=0;i<sigils.length;i++){
  for(let j=0;j<5;j++)assert.ok(etch(i));
  assert.equal(etch(i),false);
  s.cube=makeCube(120,0);s.cube.charge=pulsePeriod()-1;
  const out=mine(0,-1,rnd(i));assert.ok(out.pulse);assert.ok(out.broken.length>=125);
  if(i===1)assert.ok(out.runes&&s.run.loot.dust>=25);
  assert.equal(respec(),false);assert.equal(bindSigil(0),false);
  while(s.cube.pending)choose(offers()[0]);finishRun();
 }
 assert.equal(pulsePeriod(),11);
 // Cross two layer thresholds and smash a chest at once.
 s.cube=makeCube(12,0);s.cube.goal=1;
 const out=mine(s.cube.cells.indexOf('relic'));
 assert.ok(needsRoute(s.cube));assert.ok(!out.opened);assert.equal(s.cube.pending,3);
 assert.equal(chooseRoute(true),false);
 const taken=new Set();
 while(s.cube.pending){
  const i=offers()[0];assert.ok(choose(i));taken.add(i);assert.ok(hasRelic(i));
 }
 assert.equal(taken.size,3);assert.ok(chooseRoute(true));assert.ok(s.cube.core);finishRun();
 const old=JSON.stringify(g);assert.ok(ascend());assert.equal(JSON.stringify(s.guild),old);
 console.log('Passed migration, compact saves, pacts, stacked relics, skill refunds, buildings and pulse sigils.');
}

new Function('assert',source+'\n('+excavationTests.toString()+')(assert)')(assert);
function excavationTests(assert){
 const random=rnd(111);
 // Reach the goal in a real cube. The exact remaining grid must survive the fork.
 s.up[0]=20;
 const reset=()=>{s=unpackSave(JSON.parse(packSave(s)));restoreDepth(s)};
 function swing(){
  const list=onSurface(),i=list[Math.floor(random()*list.length)];
  const result=mine(i,-1,random);assert.ok(result);
  if(!s.run.energy&&!result.won)finishRun();
  return result;
 }
 while(!needsRoute(s.cube))swing();
 const snapshot=packSave(s),remaining=s.cube.cells.filter(Boolean).length;
 assert.equal(remaining,s.cube.cells.length-s.cube.mined);
 assert.equal(mine(onSurface()[0]),null);reset();
 assert.ok(needsRoute(s.cube));assert.ok(chooseRoute(true));assert.ok(s.cube.core);
 assert.equal(chooseRoute(false),false);assert.ok(swing().won);
 assert.equal(finishRun(true).full,false);assert.deepEqual(s.excavated,[]);
 s=unpackSave(JSON.parse(snapshot));assert.ok(chooseRoute(false));
 const before=s.total;
 swing();finishRun();reset();
 assert.equal(s.total,before+1);assert.ok(s.cube.digOn);assert.ok(!needsRoute(s.cube));
 const parked=packSave(s);
 s.cleared=1;assert.ok(replayCube(1));reset();
 assert.ok(s.park.digOn);s.cube=s.park;s.park=null;
 assert.ok(chooseRoute(true));assert.ok(s.cube.core);
 s=unpackSave(JSON.parse(parked));
 while(!s.cube.core)assert.equal(swing().opened,!!s.cube.core);
 assert.equal(s.total,before+remaining);assert.equal(s.cube.mined,729);
 assert.equal(s.cube.cells.filter(Boolean).length,1);
 assert.equal(s.cleared,0);assert.ok(swing().won);
 const clear=finishRun(true);
 assert.ok(clear.full);assert.equal(clear.crowns,1);assert.deepEqual(s.excavated,[1]);assert.equal(s.cube.l,2);
 s.cleared=12;assert.ok(ascend());assert.deepEqual(s.excavated,[1]);
 console.log('Passed immediate core, extra runs, reload, replay, full excavation and atlas checks.');
}

new Function('assert',source+'\n('+crownTests.toString()+')(assert)')(assert);
function crownTests(assert){
 const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+' vs '+b);
 const base=power(),toolPower=power(false),battery=capacity();
 // Upgrade a pre-crown save. No new currency field or repeated grants.
 s.excavated=[1,6];s=unpackSave(JSON.parse(packSave(s)));
 restoreDepth(s);restoreDepth(s);
 assert.equal(crownCount(),4);assert.equal(capacity(),battery+4);
 close(power(),base*1.4);close(power(false),toolPower*1.4);
 assert.equal(crownReward(6),0);assert.equal(crownReward(12),3);
 // Coins accumulate in hundredths. 10 two-coin blocks pay exactly 21 at +5%.
 s=newGame();s.excavated=[1];s.cube.cells.fill('rock');
 for(let i=0;i<10;i++){
  const result=mine(i,-1,()=>.99);assert.equal(result.broken.length,1);
  if(i===3)s=unpackSave(JSON.parse(packSave(s)));
 }
 assert.equal(s.run.coins,21);assert.equal(s.coinRemainder,0);
 finishRun();s.high=s.cleared=12;s.cube=makeCube(13,0);
 function clearLast(){
  const b=s.cube;
  b.cells.fill(null);b.cells[0]='turf';b.mined=b.cells.length-1;b.digOn=true;b.layers=2;
  b.damage[0]=hp(0)-1;assert.ok(mine(0).opened);
  const i=coreIndex(b);b.damage[i]=hp(i)-1;assert.ok(mine(i).won);
  return finishRun(true);
 }
 for(const [world,reward] of [[1,0],[6,3],[6,0],[2,1]]){
  assert.ok(replayCube(world));
  assert.equal(clearLast().crowns,reward);assert.equal(s.cube.l,13);
 }
 assert.equal(crownCount(),5);
 s.cube=makeCube(121,0);assert.equal(clearLast().crowns,1);
 assert.equal(crownCount(),6);assert.equal(s.stars.length,CAMPAIGN);
 assert.ok(ascend());assert.equal(crownCount(),6);assert.equal(crownReward(1),0);
 assert.equal(capacity(),battery+6);close(power(),base*1.25*1.6);
 console.log('Passed retroactive crowns, stacked bonuses, replay, Titan, Beyond and ascension checks.');
}

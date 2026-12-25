import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const source=readFileSync(new URL('./mine.js',import.meta.url),'utf8');
new Function('assert',source+'\n('+tests.toString()+')(assert)')(assert);
function tests(assert){
 const random=rnd(834);
 for(let l=1;l<=100;l++){
  const b=makeCube(l,0),n=size(l);
  assert.equal(b.cells.length,n**3);
  assert.ok(b.goal>0&&b.goal<n**3);
  assert.ok(b.cells.every(k=>Object.hasOwn(O,k)));
  assert.ok(b.cells.includes('cell')&&b.cells.includes('gem'));
  assert.equal(b.cells.includes('relic'),l>=3);
  assert.equal(typeof title(l),'string');
  assert.deepEqual(b,makeCube(l,0));
 }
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
 const order=[0,1,6,18,2,14,13,16,9,7,15,12,5,3,19,20,17,22,10,4,21,11,8,23];
 let swings=0,choices=0;
 for(let l=1;l<=60;l++){
  let trips=0;
  while(s.cleared<l){
   assert.ok(++trips<=30,'Unreachable cube '+l);
   const run=startRun();let won=false;
   for(let t=0;t<500&&run.energy;t++){
    const cells=s.cube.cells;
    let i=s.cube.core?coreIndex(s.cube):Math.floor(random()*cells.length);
    for(let j=0;!surface(i);j++){assert.ok(j<cells.length);i=(i+1)%cells.length}
    const tool=run.energy>=toolCost[0]&&run.tools[0]&&!s.cube.core?0:-1;
    const result=mine(i,tool,random);
    assert.ok(result);assert.ok(run.energy>=0&&run.energy<=capacity());
    if(s.cube.pending){
     assert.ok(!choose(-1));assert.ok(choose(offers()[0]));choices++;
    }
    if(result.won){won=true;break}
   }
   assert.ok(won||!run.energy);
   const out=finishRun(won);swings+=out.hits;
   if(won)assert.ok(out.stars>=1&&out.stars<=3);
   for(let i=0;i<chips.length;i++)learn(i);
   for(let i=0;i<100;i++){
    const weight=i=>price(i)*(1+order.indexOf(i)*.35);
    const sorted=order.filter(i=>openAt(research[i][4])&&U(i)<research[i][3]).sort((a,b)=>weight(a)-weight(b));
    if(!buy(sorted[0]))break;
   }
   assert.ok(s.coins>=0&&s.shards>=0);
  }
 }
 assert.ok(s.runs>60&&choices>0);
 assert.ok(s.chip.every(Boolean));assert.equal(socketCount(),4);assert.ok(toggleChip(s.chip.findIndex((_,i)=>!C(i))));assert.equal(s.slots.length,4);
 assert.equal(s.cube.l,61);
 console.log('Campaign cleared in',s.runs,'runs with',swings,'swings and',choices,'relics.');
 // Replay preserves a partially excavated frontier, even across save and restore.
 mine(0,-1,random);finishRun();const original=JSON.stringify(s.cube);
 assert.ok(replayCube(1));assert.equal(ascend(),false);
 s=JSON.parse(JSON.stringify(s));expose();
 assert.ok(mine(171,-1,random).won);finishRun(true);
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
 assert.deepEqual([1,2,3,5,60,88].map(size),[7,8,9,10,21,24]);
 // Load the old grid with a new level number. The original side, cell IDs and damage must survive.
 const b=makeCube(1,0);
 b.l=10;s.cube=b;
 mine(0,-1,()=>.9);
 assert.equal(side(s.cube),7);assert.ok(s.cube.damage[0]);
 expose();assert.equal(s.cube.cells[171],'core');
 s=newGame();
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
 console.log('Passed legacy grid, pivot, six-face targeting, tunnel, incremental mesh and even core checks.');
}

// World atlas. Each region supplies six formations, its own surface and a sky palette.
const regions=[
 ['Verdant Reach','Mosslight|Rootbound|Foxglove|Bramble Run|Emerald Arch|Heartwood','8bd653','8163a4','2b357a','eb91a1','ffd995','pine'],
 ['Saffron Mesa','Sunbaked|Amber Wash|Red Gorge|Dust Devil|Salt Spires|Solar Tomb','f6bd64','b9524d','522e65','fa7e51','ffe59b','cactus'],
 ['Frost Shelf','First Snow|Rimewall|Ice Floe|White Noise|Blue Chasm|Winterheart','caefff','5489bb','284b89','69d6db','fff2d5','pine'],
 ['Fungal Deep','Sporelight|Ink Cap|Velvet Cave|Bloomwell|Mycelium|The Colony','c485ed','734a99','202354','914eab','ffa3ca','cap'],
 ['Cinder Range','Coalface|Burnt Timber|Fire Opal|Magma Tube|Caldera|Ash Titan','eb7050','5c4e65','291e43','d15246','ffb04a','shard'],
 ['Jade Basin','Rainforest|Driftwood|Waterfall|Sunken Ruin|Canopy|Wildheart','49d991','447968','173c55','38b8a5','fff3ab','pine'],
 ['Prism Sea','Opaline|Tidepool|Coral Crown|Sunken Stars|Sea Glass|Pearl Vault','55e0ed','497eaa','273574','6786ea','ffa6a1','shard'],
 ['Iron Frontier','Rust Belt|Slag Heap|Millstone|Magnetite|Gearworks|Iron Engine','f89a47','855d56','403959','c86568','ffc686','cactus'],
 ['Lunar Garden','Nightfall|Silver Birch|Dreamstone|Stardust|Moonrise|Pale Eclipse','a6adff','6d65ab','1d1b54','7357b8','ebacff','cap'],
 ['Void Rift','Far Edge|Ultraviolet|Dark Beacon|Singularity|Last Light|World Seed','fc77b2','684984','1d153d','bb3a9b','ff9983','shard']
];
regions.push(...provinces);
const CAMPAIGN=regions.length*6;
const O={
 ...deepOre,rune:runeOre,
 turf:['Topsoil',.67,2,'9bd555','Soft surface. Cheap to clear.'],
 rock:['Basalt',1.05,2,'9391ac','Solid rock. Raise pick power to break it faster.'],
 copper:['Copper',.93,5,'ff9553','Common veins. A good early source of coins.'],
 gold:['Gold',1.3,11,'ffca33','Bright, valuable ore. Trace its vein.'],
 gem:['Prism',1.65,7,'37e1fa','Pays a shard for chip research.'],
 cell:['Voltstone',.8,3,'a5f747','Restores energy during a run.'],
 powder:['Blast ore',.9,4,'ff5359','Blasts adjacent blocks. Blasts can set off more blast ore.'],
 diamond:['Diamond',1.8,12,'40f5ce','Bright green-blue crystals. Save them for diamond tools or Quake TNT.'],
 obsidian:['Obsidian',2.5,15,'a17af3','Deep violet glass for advanced pickaxes.'],
 armor:['Ironstone',2.65,6,'adb9ce','Dense metal. Tungsten teeth bypass some armor.'],
 frost:['Frostglass',1.1,5,'8feaff','Splinters through connected frostglass.'],
 spores:['Spore sac',1,5,'ec8bf8','Releases a spore that damages other nearby blocks.'],
 ember:['Ember',1.3,7,'ff7544','Every broken ember starts a short overdrive.'],
 jade:['Jade',1.65,10,'49ffb0','Each chunk adds five hits to your combo.'],
 pearl:['Star pearl',2.2,18,'ffc0ea','A rich deposit worth two shards.'],
 vault:['Cache',3.3,34,'ffdd82','Locked treasure. Pays gold and three shards.'],
 moon:['Moonstone',2.2,14,'aa9cff','Recharges a spent tool up to twice per run.'],
 void:['Void ore',2.5,20,'ff6bb5','Sends a shock along all three axes.'],
 relic:['Relic',1.4,18,'ffbb63','Break the golden chest to choose a bonus for this cube. Look on the sides from cube 3 onward.'],
 core:['World core',1,0,'fff094','Excavate enough rock, then break this crystal.']
};
const special=['copper','armor','frost','spores','ember','jade','pearl','vault','moon','void',...Object.keys(deepOre)];
const relics=[
 ['Seismic pick','hammer','Double all damage on this cube.'],
 ['Sun battery','battery','Refill now and add 50% battery capacity on this cube.'],
 ['Treasure map','map','Double all ore and block coins on this cube.'],
 ['Resonance','arc','Every fifth swing sends a shock through exposed blocks.'],
 ['Magnetic drill','laser','Every sixth swing bores through the entire column.'],
 ['Fissure','powder','Add a small explosion to each critical swing.'],
 ['Aftershock','arc','Trigger a 5³ blast every 12 swings.'],
 ['Core lens','gem','Triple your damage against the core.'],
 ['Star drill','laser','Every 8th swing bores through all three axes.']
];
function offers(){
 const a=relics.map((_,i)=>i).filter(i=>!hasRelic(i)),r=rnd(491*s.cube.l+s.asc+83*(s.cube.extras?.length||0));
 return Array.from({length:3},()=>a.splice(Math.floor(r()*a.length),1)[0]);
}
function choose(i){
 if(!s.cube.pending||!offers().includes(i))return false;
 const b=s.cube;
 if(b.relic<0)b.relic=i;else (b.extras??=[]).push(i);
 b.pending=Number(b.pending)>1?Number(b.pending)-1:false;
 if(i===1&&s.run)s.run.energy=capacity();
 return true;
}
// Name, base price, growth rate, rank cap, unlock after, effect, sprite.
const research=[
 ['Pick power',26,1.31,100,0,'×1.28 damage per rank','pick'],
 ['Swing speed',34,1.53,20,0,'+14% strikes per second','speed'],
 ['Keen edge',42,1.53,16,0,'+3% critical chance','crit'],
 ['Heavy blows',80,1.55,18,1,'+45% critical damage','hammer'],
 ['Tungsten teeth',170,1.85,10,5,'+35% against iron & caches','armor'],
 ['Core breaker',200,1.52,20,3,'+30% damage to cores','core'],

 ['Battery pack',30,1.38,60,0,'+2 energy per run','battery'],
 ['Recycling',75,1.7,15,1,'+1.5% free swings','recycle'],
 ['Capacitor',95,1.84,12,2,'+1 from voltstone, +2 recharge limit','cell'],
 ['Momentum',125,1.72,15,3,'+5% damage per combo tier','combo'],
 ['Adrenaline',250,1.74,15,5,'+14% power below 25% energy','flame'],
 ['Afterburner',450,1.95,8,8,'+0.5 s overdrive duration','speed'],

 ['Powder keg',60,1.85,12,0,'+55% TNT damage','bomb'],
 ['Extra charges',175,2.8,5,2,'+1 TNT per run','bomb'],
 ['Wide cut',125,1.73,15,2,'+6% splash to adjacent blocks','wide'],
 ['Bore laser',260,1.65,16,4,'+50% laser power','laser'],
 ['Drone bay',400,2.65,6,6,'+1 autonomous mining drone','drone'],
 ['Drone motor',320,1.57,20,6,'+20% drone speed','speed'],

 ['Ore appraisal',45,1.43,25,0,'+12% coins from blocks','coin'],
 ['Vein tracing',145,1.68,15,2,'+6% chance to strike matching ore','vein'],
 ['Prospector',140,1.65,12,3,'+5% chance for double drops','gem'],
 ['Contract bonus',175,1.71,15,3,'+15% contract pay','book'],
 ['Shock relay',650,1.72,12,9,'+1 target per arc discharge','arc'],
 ['Blast mining',580,1.78,12,7,'+20% natural blast damage','powder']
];
const groups=['Pick','Power','Tools','Yield'];
const chips=[
 ['Fault line','wide',1,n=>'Every 7th swing hits a cross at '+(55+25*n)+'% power.'],
 ['Gold rush','coin',3,n=>'Gold gives '+(1+n)+' energy and doubles its coins.'],
 ['Volatile','bomb',5,n=>'Trigger a free blast every '+(15-2*n)+' swings.'],
 ['Glacier','frost',9,n=>'Splash and splinters hit '+(30*n)+'% harder.'],
 ['Hive mind','drone',12,n=>'Drones fire '+(35*n)+'% faster.'],
 ['Recovery','cell',16,n=>'Earn '+n+' energy every 40 blocks.'],
 ['Plasma lens','laser',20,n=>'Laser gains '+n+' charges and +200% armor damage.'],
 ['Rift engine','void',25,n=>'All damage increases by '+(n*20)+'%.'],
 ['Supernova','arc',32,n=>'Fire an arc every '+(26-3*n)+' swings.'],
 ['Star forge','core',40,n=>'Critical hits gain '+(n*75)+'% damage.']
];
chips.push(
 ['Supercell','battery',56,n=>'Add '+n*5+' starting energy.'],
 ['Core drill','core',68,n=>'Deal '+n*70+'% more damage to cores.'],
 ['Sidewinder','laser',80,n=>'Every '+(13-n)+' swings, bore '+n+' extra columns.'],
 ['Rupture','powder',92,n=>'Every '+(16-n)+' swings, detonate a 7³ blast at '+n*35+'% power.'],
 ['Thunderhead','arc',104,n=>'Add '+n*5+' targets to lightning strikes.'],
 ['Daybreak','rise',116,n=>'Gain '+n*16+'% damage and XP.']
);
const legacies=[
 ['Titan grip','pick','+35% pick power'],
 ['Ancient cell','battery','+6 starting energy'],
 ['Royal mint','coin','+30% block value'],
 ['Deep memory','gem','+20% shard yield'],
 ['Demolition','bomb','+1 starting TNT']
];
const badges=[
 ['First strike','Break a block','pick',s=>s.total>0],
 ['Crystal hunter','Find 20 shards','gem',s=>s.found>=20],
 ['Geologist','Discover 12 block types','book',s=>s.seen.length>=12],
 ['Chain reaction','Break 20 blocks in one action','powder',s=>s.best>=20],
 ['Centurion','Finish 100 mining runs','battery',s=>s.runs>=100],
 ['Contractor','Deliver 30 contracts','coin',s=>s.jobs>=30],
 ['Excavator','Mine 10,000 blocks','hammer',s=>s.total>=10000],
 ['Perfectionist','Earn 90 stars','star',s=>s.stars.reduce((a,b)=>a+b,0)>=90],
 ['Deep space','Break the World Seed','core',s=>s.high>=60],
 ['Reborn','Ascend for the first time','rise',s=>s.asc>0],
 ['World eater','Clear cube 80','void',s=>s.high>=80],
 ['The collector','Own the first 10 chips','arc',s=>s.chip.slice(0,10).every(Boolean)],
 ['Rune finder','Recover 25 runestones','rune',s=>s.guild.found>=25],
 ['Contract miner','Finish 12 pacts','book',s=>s.guild.pacts>=12],
 ['Architect','Build all seven structures','hammer',s=>s.guild.build.every(Boolean)],
 ['Cavern king','Excavate a million blocks','pick',s=>s.total>=1000000],
 ['Master smith','Forge Worldheart','core',s=>s.forge.tier===15],
 ['First light','Break the Heart of Dawn','dawn',s=>s.high>=120],
 ['Full atlas','Earn all 360 campaign stars','star',s=>s.stars.reduce((a,b)=>a+b,0)>=360],
 ['Afterworld','Reach cube 150','void',s=>s.high>=149]
];
const rnd=seed=>()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
const clamp=(a,l,h)=>Math.max(l,Math.min(h,a));
const region=l=>Math.floor((l-1)/6)%regions.length;
const world=l=>regions[region(l)];
const title=l=>l>CAMPAIGN?'Beyond '+(l-CAMPAIGN):world(l)[1].split('|')[(l-1)%6];
const boss=l=>l%6===0;
// Saved digs may predate the growth schedule. Their actual grid stays intact.
const growth=[[1,9],[2,10],[3,12],[4,13],[5,14],[6,15],[8,16],[10,18],[12,20],[15,21],[18,22],[21,23],[24,24],[27,25],[30,26],[35,27],[40,28],[45,29],[50,30],[55,31],[60,32],[67,33],[74,34],[81,35],[88,36],[96,37],[104,38],[112,39],[120,40],[132,42],[144,44]];
const size=l=>growth.reduce((n,[level,width])=>l>=level?width:n,9);
const side=b=>Math.round(Math.cbrt(b.cells.length));
function coreIndex(b){
 const n=side(b),m=Math.floor(n/2);
 return idx(m,m,m,n);
}
const scaleOre=l=>1.065**(Math.min(l,140)-1);
const idx=(x,y,z,n)=>x+n*(y+n*z);
const coords=(i,n)=>[i%n,Math.floor(i/n)%n,Math.floor(i/(n*n))];
function nearby(i,n,r=1){
 const [x,y,z]=coords(i,n),a=[];
 for(let u=Math.max(0,x-r);u<=Math.min(n-1,x+r);u++)
 for(let v=Math.max(0,y-r);v<=Math.min(n-1,y+r);v++)
 for(let w=Math.max(0,z-r);w<=Math.min(n-1,z+r);w++){
  const j=idx(u,v,w,n);if(i!==j)a.push(j);
 }
 return a;
}
function faceNeighbors(i,n){
 const [x,y,z]=coords(i,n),a=[];
 if(x)a.push(i-1);if(x<n-1)a.push(i+1);
 if(y)a.push(i-n);if(y<n-1)a.push(i+n);
 if(z)a.push(i-n*n);if(z<n-1)a.push(i+n*n);
 return a;
}
function makeCube(l,asc,n=size(l)){
 const r=rnd(17029*l+asc*2543),k=region(l),form=(l-1)%6;
 const cells=[],mid=Math.floor(n/2);
 for(let i=0;i<n**3;i++){
  const [x,y,z]=coords(i,n);
  let type=y>=n-2?'turf':'rock';
  const value=r();
  if(y<n-1){
   const d=Math.abs(mid-x)+Math.abs(mid-y)+Math.abs(mid-z);
   const feature=[y===mid,(x+z)%4===0,d===mid,Math.abs(y-x)<=1,(x%3===1&&z%3===1),Math.max(Math.abs(mid-x),Math.abs(mid-y),Math.abs(mid-z))===mid-1][form];
   if(value<.021)type='cell';
   else if(value<.05)type='powder';
   else if(value<.078)type='gem';
   else if(value<.133)type='gold';
   else if(value<.26)type='copper';
   else if(feature&&r()<.4)type=special[k];
   else if(k&&r()<.11)type=special[Math.floor(r()*k)+1];
  }
  cells.push(type);
 }
 // Trace connected seams across the crust. Topsoil stays green on the first island.
 for(let j=0;j<n*2;j++){
  let i=idx(Math.floor(r()*n),Math.floor(r()*(n-2)),j%2?n-1:0,n);
  for(let t=0;t<3;t++){
   cells[i]=[special[k],'copper','gold','gem'][j%4];
   const adj=faceNeighbors(i,n).filter(a=>coords(a,n)[1]<n-1);i=adj[Math.floor(r()*adj.length)];
  }
 }
 // At least one reachable energy pocket and one prism on every cube.
 cells[idx(n-1,mid,1,n)]='cell';cells[idx(1,mid,n-1,n)]='gem';
 cells[idx(n-1,mid-1,mid,n)]='gold';
 if(l>=3){
  const side=Math.floor(r()*4),u=1+Math.floor(r()*(n-2)),y=1+Math.floor(r()*(n-3));
  const j=idx(...[[0,y,u],[u,y,0],[n-1,y,u],[u,y,n-1]][side],n);
  cells[[idx(n-1,mid,1,n),idx(1,mid,n-1,n),idx(n-1,mid-1,mid,n)].includes(j)?idx(0,mid,1,n):j]='relic';
 }
 forgeSeams(cells,l,n,asc);
 // A shell of native ore persists under each crust, with scattered rich pockets.
 if(k>=10){
  for(let i=0;i<cells.length;i++)if(cells[i]==='rock'&&r()<.24)cells[i]=special[k];
 }
 const stones=bury(cells,n,l,asc);
 const goal=Math.ceil(n**3*(.32+Math.min(.23,l*.005)+.023*form+(boss(l)?.105:0)));
 return {l,cells,stones,pact:0,extras:[],layers:0,damage:{},goal,mined:0,trips:0,core:0,rich:0,pending:false,relic:-1};
}
function newGame(){
 return {version:1,guild:guildState(),forge:freshForge(),cleared:0,high:0,asc:0,coins:0,shards:0,seeds:0,total:0,found:0,runs:0,best:0,
  up:research.map(()=>0),chip:chips.map(()=>0),slots:[],legacy:legacies.map(()=>0),badges:[],seen:[],excavated:[],stars:Array(CAMPAIGN).fill(0),
  jobs:0,job:0,cube:makeCube(1,0),park:null,run:null,sound:true,reduced:false,angle:.68,pitch:.55};
}
let s=newGame();
const U=i=>s.up[i],C=i=>s.slots.includes(i)?s.chip[i]:0;
// Each numbered cube can award crowns once, even after ascension. Derive
// totals from the existing 100% records so older saves benefit immediately.
const crownReward=l=>s.excavated.includes(l)?0:boss(l)?3:1;
const crownCount=()=>s.excavated.reduce((n,l)=>n+(boss(l)?3:1),0);
const crownPower=n=>10*n,crownCoins=n=>5*n;
const capacity=()=>Math.floor((18+crownCount()+V(1)*3+skill(10)*2+building(0)*3+C(10)*5+U(6)*2+s.legacy[1]*6)*(hasRelic(1)?1.5:1)*(s.cube.pact===2?.65:1));
const power=(manual=true)=>(manual?picks[s.forge.tier][4]:1)*11*(hasRelic(0)?2:1)*(manual?1+skill(0)*.06:1+building(3)*.12)*(1+.16*C(15))*1.28**U(0)*(1+.35*s.legacy[0])*(1+.2*C(7))*(1+.25*s.asc)*(1+crownPower(crownCount())/100);
const interval=()=>.30/(1+.14*U(1))/(1+.08*E(0));
const price=i=>Math.ceil(research[i][1]*research[i][2]**U(i));
const openAt=l=>s.cleared>=l;
const costChip=i=>(8+6*i+12*s.chip[i]**2)*(i<10?1:12*(i-9));
const socketCount=()=>1+Number(s.high>=10)+Number(s.high>=24)+Number(s.high>=45)+Number(s.high>=72)+Number(s.high>=102);
const toolMax=()=>s.cube.pact===3?[0,0,0]:[1+building(1)+U(13)+s.legacy[4],openAt(4)?1+Math.floor(U(15)/5)+C(6)+building(4):0,openAt(9)?1+Math.floor(U(22)/5):0];
const toolCost=[5,3,3];
const crit=()=>.04+U(2)*.03;
function buy(i){
 const item=research[i];if(!item||!openAt(item[4])||price(i)>s.coins||U(i)>=item[3])return false;
 const old=capacity(),tools=toolMax();
 s.coins-=price(i);s.up[i]++;
 if(s.run){s.run.energy+=capacity()-old;toolMax().forEach((v,j)=>s.run.tools[j]+=v-tools[j])}
 return true;
}
function learn(i){
 if(s.run||!chips[i]||s.high<chips[i][2]||s.chip[i]>=5||s.shards<costChip(i))return false;
 s.shards-=costChip(i);s.chip[i]++;
 if(s.chip[i]===1&&s.slots.length<socketCount())s.slots.push(i);
 return true;
}
function toggleChip(i){
 if(s.run||!s.chip[i])return false;
 if(s.slots.includes(i))s.slots=s.slots.filter(j=>j!==i);
 else if(s.slots.length<socketCount())s.slots.push(i);else return false;
 return true;
}
const hardness=l=>1.208**(Math.min(l,60)-1)*1.106**clamp(l-60,0,100)*(1+Math.min(l-1,12)*.48)*(1+Math.floor((Math.min(l,160)-1)/12)*1.1)*(boss(l)?1.36:1)*(1+.17*s.asc);
function hp(i){
 const b=s.cube,l=b.l;
 let h=hardness(l)*(b.pact===1?1.65:1);
 // Digs started on older releases retain their previous rock strength.
 if(b.layers!=null){
  const pressure=l<=30?1+2*(l-1):l<60?59*Math.pow(15/59,(l-30)/30):15+.48*(l-60);
  const n=side(b),[x,y,z]=coords(i,n);
  const depth=Math.min(x,y,z,n-1-x,n-1-y,n-1-z);
  h*=pressure*(1+Math.max(0,Math.min(160,l)-18)*.046)*(1+depth*.04);
 }
 if(b.cells[i]==='core')return Math.ceil((boss(b.l)?380:108)*h);
 return Math.ceil(10*h*O[b.cells[i]][1]);
}
const jobInfo=()=>[
 ['Break blocks',55+Math.min(12,s.jobs)*12],
 ['Mine ores',15+Math.min(12,s.jobs)*3],
 ['Land critical hits',4+Math.min(10,s.jobs)],
 ['Break blocks with tools',12+Math.min(16,s.jobs)]
][s.jobs%4];
function startRun(){
 if(!s.run){s.cube.trips++;s.run={energy:capacity(),runes:0,xp:0,loot:{},assists:0,tools:toolMax(),hits:0,blocks:0,coins:0,shards:0,combo:0,boost:0,jobs:0,restored:0,reloads:0}}
 return s.run;
}
function recharge(amount){
 const r=s.run,gain=Math.min(capacity()-r.energy,Math.ceil(capacity()*.55)+U(8)*2+3*skill(11)-r.restored,amount);
 r.restored+=gain;r.energy+=gain;
}
function award(gold,shards){
 s.coins+=gold;s.shards+=shards;s.found+=shards;
 if(s.run){s.run.coins+=gold;s.run.shards+=shards}
}
function work(kind,count){
 if(s.jobs%4!==kind)return;
 s.job+=count;
 if(s.job>=jobInfo()[1]){
  s.job=0;s.jobs++;s.run.jobs++;
  award(Math.round(40*scaleOre(s.cube.l)*(1+.15*U(21))),2);
 }
}
function surface(i){
 const {cells}=s.cube,n=side(s.cube);
 return cells[i]&&(faceNeighbors(i,n).length<6||faceNeighbors(i,n).some(j=>!cells[j]));
}
const surfaces=new WeakMap();
function onSurface(){
 const b=s.cube;
 let cache=surfaces.get(b);
 if(!cache){
  cache={list:[],at:new Int32Array(b.cells.length)};
  for(let i=0;i<b.cells.length;i++)if(surface(i))cache.at[i]=cache.list.push(i);
  surfaces.set(b,cache);
 }
 return cache.list;
}
function revealNeighbors(b,i,n){
 const cache=surfaces.get(b);if(!cache)return;
 const {list,at}=cache;
 if(at[i]){
  const slot=at[i]-1,last=list.pop();at[i]=0;
  if(last!==i){list[slot]=last;at[last]=slot+1}
 }
 for(const j of faceNeighbors(i,n))if(b.cells[j]&&!at[j])at[j]=list.push(j);
}
function sampleSurface(count,random,accept,apply){
 const list=onSurface(),selected=new Set();
 for(let tries=0;tries<12*count&&selected.size<count&&list.length;tries++){
  const j=list[Math.floor(random()*list.length)];
  if(accept(j)&&!selected.has(j)){selected.add(j);apply(j)}
 }
}
// Meeting the quota unlocks the core. Only committing to it discards rock.
const coreReady=b=>!b.core&&b.mined>=b.goal;
const needsRoute=b=>coreReady(b)&&!b.digOn;
function chooseRoute(faceCore){
 const b=s.cube;
 if(b.pending||!coreReady(b))return false;
 if(faceCore)expose();
 else b.digOn=true;
 return true;
}
function expose(){
 const b=s.cube;
 surfaces.delete(b);b.cells.fill(null);b.damage={};b.cells[coreIndex(b)]='core';b.core=1;b.digOn=false;
}
// One action resolves a bounded queue of real voxel hits. Neighbor effects
// never touch the core until the next action, even on a very large chain.
function mine(i,tool=-1,random=Math.random,weak=false){
 const b=s.cube,n=side(b);
 if(b.pending||needsRoute(b)||tool===3&&b.pact===3||!surface(i))return null;
 if(tool>=0&&tool!==3&&(!(s.run?.tools||toolMax())[tool]||(s.run?.energy??capacity())<toolCost[tool]))return null;
 const r=startRun(),drone=tool===3,manual=tool===-1;
 const result={tnt:tool===0?s.forge.loaded:-1,helpers:[],magic:false,hits:[],broken:[],critical:false,opened:false,won:false,coins:r.coins,shards:r.shards};
 if(tool>=0&&!drone){r.tools[tool]--;r.energy=Math.max(0,r.energy-toolCost[tool])}
 if(manual){
  r.hits++;r.combo++;
  if(!(s.forge.tier>=7&&r.hits%15===0)&&random()>=U(7)*.015)r.energy--;
  if(E(4)&&r.hits%14===0){recharge(E(4));result.magic=true}
  result.critical=random()<crit();
 }
 let p=power(manual)*(1+Math.min(5,Math.floor(r.combo/10))*(.08+U(9)*.05));
 if(r.energy<capacity()/4)p*=1+U(10)*.14;
 if(result.critical)p*=2+.45*U(3)+.75*C(9);
 if(drone)p*=.66;
 if(manual&&r.energy<capacity()/2)p*=1+.3*skill(13);
 if(result.critical&&E(10)){r.combo+=4*E(10);p*=1+E(10)*.10}
 if(b.core)p*=(1+.7*C(11)+.35*building(5))*(hasRelic(7)?3:1)*(manual&&s.forge.tier>=14?2:1);
 if(b.core)p*=(manual&&s.forge.tier>=6?1.35:1)*(1+.3*U(5))*(weak&&boss(b.l)&&manual?3:1);
 const coinPercent=crownCoins(crownCount());
 const queue=[];let triggers=0;
 const hit=(j,amount)=>{if(b.cells[j])queue.push([j,amount])};
 const blast=(j,amount,rad=1)=>{hit(j,amount);for(const a of nearby(j,n,rad))hit(a,amount)};
 function beam(j,amount,axis){
  const xyz=coords(j,n);
  for(let t=0;t<n;t++){xyz[axis]=t;hit(idx(...xyz,n),amount)}
 }
 function arc(amount){
  hit(i,amount);
  sampleSurface(7+U(22)+building(2)*2+C(14)*5,random,j=>j!==i,j=>hit(j,amount));
 }
 function columns(count,amount){
  const [x,y,z]=coords(i,n);
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1]].slice(0,count)){
   if(x+dx>=0&&x+dx<n&&z+dz>=0&&z+dz<n)beam(idx(x+dx,y,z+dz,n),amount,1);
  }
 }
 if(tool===0){
  const force=p*(1.35+U(12)*.55)*(1+.1*skill(12));
  if(result.tnt&&--s.forge.stock[result.tnt]===0)s.forge.loaded=0;
  if(result.tnt===1){
   for(let axis=0;axis<3;axis++)beam(i,force,axis);
  }else if(result.tnt===2){
   blast(i,force);
   for(let axis=0;axis<3;axis++)for(const d of [-2,2]){
    const a=coords(i,n);a[axis]+=d;
    if(a[axis]>=0&&a[axis]<n)blast(idx(...a,n),force*.72);
   }
  }else if(result.tnt===3)blast(i,force*(b.core?3:2),2);
  else if(result.tnt===4)blast(i,force*3,3);
  else if(result.tnt===5)blast(i,force*5,4);
  else blast(i,force);
  if(U(12)>=7)for(const j of nearby(i,n,2)){
   const a=coords(i,n),b=coords(j,n);
   if(a.reduce((sum,x,t)=>sum+(x-b[t])**2,0)===4)hit(j,p*2);
  }
 }
 else if(tool===1){
  const center=(n-1)/2,xyz=coords(i,n),dist=xyz.map(x=>Math.abs(x-center));
  beam(i,p*(3+.5*U(15)),dist.indexOf(Math.max(...dist)));
  columns(building(4),p*3);
 }else if(tool===2)arc(p*2.5);
 else{
  hit(i,p);
  if(manual){
   const ore=k=>k&&k!=='rock'&&k!=='turf'&&k!=='core';
   if(E(2)&&r.hits%(9-E(2))===0){hit(i,p);result.magic=true}
   if(E(3)&&ore(b.cells[i])){
    const vein=nearby(i,n,2).filter(j=>b.cells[j]===b.cells[i]).slice(0,E(3));
    for(const j of vein)hit(j,p);
    if(vein.length)result.magic=true;
   }
   const pierce=skill(2)+(r.hits%4===0?E(5):0);
   if(pierce&&!b.core){
    const a=coords(i,n),dist=a.map(x=>Math.abs(x-(n-1)/2)),axis=dist.indexOf(Math.max(...dist));
    const step=a[axis]<n/2?1:-1;
    for(let d=0;d<pierce;d++){
     a[axis]+=step;if(a[axis]<0||a[axis]>=n)break;
     hit(idx(...a,n),p);
    }
    result.magic=true;
   }
   if(E(6)&&result.critical){blast(i,p*(.2+.12*E(6)));result.magic=true}
   if(E(7)&&r.hits%(16-E(7))===0){arc(p*(.6+.2*E(7)));result.magic=true}
   if(s.forge.tier>=9&&r.hits%10===0){blast(i,p);result.magic=true}
   if(titanCount()){
    b.charge=(b.charge||0)+1;
    if(b.charge>=pulsePeriod()){
     b.charge=0;result.pulse=true;
     if(b.core)hit(i,Math.max(hp(i)*(.10+resonance(3)*.01),p*4));
     else{
      const shatter=j=>{if(b.cells[j])hit(j,hp(j))};
      shatter(i);nearby(i,n,pulseRadius()).forEach(shatter);
      if(resonance(0)){
       const [x,,z]=coords(i,n);
       for(const sign of [-1,1])for(let d=0;d<resonance(0);d++){
        const u=x+sign*(1+d);
        if(u>=0&&u<n)for(let y=0;y<n;y++)shatter(idx(u,y,z,n));
       }
      }
      if(resonance(1)){
       const stone=unbroken(b)[0];
       if(stone!=null)shatter(stone);
       const dust=resonance(1)*5;
       s.forge.bag.dust+=dust;r.loot.dust=(r.loot.dust||0)+dust;
      }
      if(resonance(2))sampleSurface(resonance(2),random,j=>j!==i,j=>{
       shatter(j);nearby(j,n).forEach(shatter);
      });
     }
    }
   }
   const swing=r.hits;
   if(skill(1)&&swing%Math.floor(24/skill(1))===0)blast(i,p);
   if(skill(3)&&swing%8===0)blast(i,p*.25*skill(3),2);
   if(skill(4)&&swing%10===0)columns(skill(4),p);
   if(E(8)&&swing%(15-E(8))===0){beam(i,p,0);beam(i,p,2)}
   if(E(9)&&swing%9===0)blast(i,p*(.4+.2*E(9)),2);
   if(E(11)&&swing%(20-2*E(11))===0)blast(i,p,3);
   if(C(12)&&swing%(13-C(12))===0)columns(C(12),p);
   if(C(13)&&swing%(16-C(13))===0)blast(i,p*C(13)*.35,3);
   if(building(6)&&swing%10===0)blast(i,p*.2*building(6),3);
   if(s.forge.tier>=11&&swing%12===0)arc(p*1.5);
   if(s.forge.tier>=15&&swing%5===0)blast(i,p,2);
   if(hasRelic(6)&&swing%12===0)blast(i,p,2);
   if(hasRelic(8)&&swing%8===0)for(let axis=0;axis<3;axis++)beam(i,p,axis);
   // Villagers work on the same finite strike queue as the pick and tools.
   for(const helper of [0,2,4]){
    if(!V(helper)||r.hits%[5,0,21-2*V(2),0,8][helper])continue;
    const targets=[];
    if(helper===2){blast(i,p*1.4);targets.push(i)}
    else{
     sampleSurface(V(helper)+1,random,j=>helper===0||ore(b.cells[j]),j=>{
      hit(j,p*(helper===4?2:1));targets.push(j);
     });
    }
    if(targets.length){result.helpers.push([helper,targets]);r.assists++}
   }
   if(U(14))for(const j of faceNeighbors(i,n))hit(j,p*.06*U(14)*(1+.3*C(3)));
   if(C(0)&&r.hits%7===0)for(const j of faceNeighbors(i,n))hit(j,p*(.55+.25*C(0)));
   if(C(2)&&r.hits%(15-2*C(2))===0)blast(i,p*1.4);
   if(C(8)&&r.hits%(26-3*C(8))===0)arc(p*1.8);
   if(hasRelic(3)&&r.hits%5===0)arc(p*2);
   if(hasRelic(4)&&r.hits%6===0)beam(i,p*3,1);
   if(hasRelic(5)&&result.critical)blast(i,p);
  }
 }
 if(result.critical)work(2,1);
 for(let h=0;h<queue.length;h++){
  const [j,amount]=queue[h],k=b.cells[j];if(!k)continue;
  const rich=k!=='turf'&&k!=='rock'&&k!=='core';
  let dmg=amount*(rich?1+skill(9)*.1:1);
  if(manual&&k==='rock'&&s.forge.tier>=1)dmg*=1.15;
  if(manual&&(k==='armor'||k==='vault')&&s.forge.tier>=3)dmg*=1.25;
  if(k==='armor'||k==='vault')dmg*=1+U(4)*.35+(tool===1&&C(6)?2:0);
  b.damage[j]=(b.damage[j]||0)+dmg;
  result.hits.push(j);
  if(b.damage[j]<hp(j))continue;
  delete b.damage[j];b.cells[j]=null;revealNeighbors(b,j,n);
  if(!s.seen.includes(k))s.seen.push(k);
  result.broken.push([j,k]);r.blocks++;s.total++;work(0,1);
  if(tool>=0&&!drone)work(3,1);
  if(k==='core'){collect(k,1);result.won=true;break}
  b.mined++;
  if(k!=='turf'&&k!=='rock'){b.rich++;work(1,1)}
  const fortune=manual&&E(1)>0&&random()<.08*E(1);
  if(fortune)result.magic=true;
  const bonus=(random()<.05*U(20)?2:1)*(fortune?2:1);
  collect(k,bonus*(skill(7)&&random()<.03*skill(7)?3:1));
  const gold=O[k][2]*(1+.05*skill(5))*(rich?1+.1*skill(9):1)*(s.forge.tier>=4?1.15:1)*(hasRelic(2)?2:1)*scaleOre(b.l)*(1+U(18)*.12)*(1+.30*s.legacy[2])*bonus*(C(1)&&k==='gold'?2:1);
  const gems=({gem:1,pearl:2,vault:3,ruby:4,dawn:8})[k]||0;
  // Carry fractional coins across hits so cheap blocks pay exactly the
  // same percentage as rich ones, including during large chain reactions.
  const coins=Math.ceil(gold),extra=(s.coinRemainder||0)+coins*coinPercent;
  s.coinRemainder=extra%100;
  award(coins+Math.floor(extra/100),gems*bonus*(1+Math.floor(s.legacy[3]*.2+random())));
  if(k==='cell'||k==='gold'&&C(1))recharge(k==='cell'?3+U(8):1+C(1));
  if(k==='relic')b.pending=Number(b.pending)+1;
  if(k==='rune'){
   earnRunes(1);s.guild.found++;result.runes=(result.runes||0)+1;
   recharge(2*skill(8));blast(j,p*2,2);
  }
  if(k==='resin'){recharge(2);r.combo+=4}
  if(k==='sand')r.boost=5+U(11)*.5;
  if(k==='wisp'){recharge(2);s.forge.xp+=6;r.xp+=6}
  if(skill(14)&&r.blocks%100===0)recharge(skill(14)*2);
  if(k==='ember')r.boost=3+U(11)*.5;
  if(k==='jade')r.combo+=5;
  if(k==='moon'&&r.reloads<2){
   const max=toolMax(),a=max.findIndex((v,j)=>r.tools[j]<v);if(a>=0){r.tools[a]++;r.reloads++}
  }
  if(C(5)&&r.blocks%40===0)recharge(C(5));
  // The pressure wave fades after a finite number of secondary block effects.
  if((triggers+=k==='spores'||k==='void'?6:1)>10+U(23))continue;
  if(k==='powder')blast(j,p*(1.3+U(23)*.2)*(manual&&s.forge.tier>=12?2:1));
  if(k==='storm')blast(j,p*2.5);
  if(k==='nova'||k==='dawn')blast(j,p*2,2);
  if(k==='scale')beam(j,p*3,1);
  if(k==='astral'){beam(j,p*2,0);beam(j,p*2,2)}
  if(k==='spores')blast(j,p*.62,2);
  if(k==='void')for(let a=0;a<3;a++)beam(j,p*2,a);
  if(k==='chime'||k==='frost'||(k!=='rock'&&k!=='turf'&&random()<U(19)*.06))
   for(const a of faceNeighbors(j,n))if(b.cells[a]===k)hit(a,p*2*(1+.3*C(3)));
 }
 if(manual&&!result.broken.length)award(Math.ceil(scaleOre(b.l)),0);
 s.best=Math.max(s.best,result.broken.length);
 if(!b.core&&b.l>=4&&b.layers!=null){
  const tier=Number(b.mined>=b.goal*.35)+Number(b.l>=12&&b.mined>=b.goal*.7);
  if(tier>b.layers){b.pending=Number(b.pending)+tier-b.layers;b.layers=tier}
 }
 if(!b.core&&b.mined===b.cells.length){expose();result.opened=true}
 result.coins=r.coins-result.coins;result.shards=r.shards-result.shards;
 return result;
}
function finishRun(won=false){
 const b=s.cube,r=s.run;if(!r)return;
 const l=b.l,replay=!!s.park,full=b.mined===b.cells.length;
 let stars=0,crowns=0;
 if(won){
  stars=1+Number(b.trips<=4)+Number(b.rich>=Math.ceil(b.goal*.3));
  if(!replay){
   if(b.pact){s.guild.pacts++;earnRunes(pacts[b.pact][2])}
   if(boss(l))earnRunes(2);
  }
  if(l<=CAMPAIGN)s.stars[l-1]=Math.max(s.stars[l-1],stars);
  if(full){
   crowns=crownReward(l);
   if(crowns)s.excavated.push(l);
  }
  award(Math.round(65*scaleOre(l)*(boss(l)?3:1)*(replay?.5:1)),replay?1:boss(l)?12:4);
  if(!replay){s.high=Math.max(s.high,l);s.cleared=l}
  s.cube=s.park||makeCube(l+1,s.asc);s.park=null;
  s.angle=.68;s.pitch=.55;
 }
 s.runs++;s.run=null;
 const badgesWon=[];
 badges.forEach((a,i)=>{if(!s.badges.includes(i)&&a[3](s)){s.badges.push(i);s.shards+=5;s.found+=5;r.shards+=5;badgesWon.push(a[0])}});
 return {...r,l,width:side(b),stars,won,replay,full,crowns,badgesWon};
}
function replayCube(l){
 if(s.run||!Number.isInteger(l)||l<1||l>Math.min(CAMPAIGN,s.cleared))return false;
 if(!s.park)s.park=s.cube;
 s.cube=makeCube(l,s.asc);return true;
}
const prestige=()=>prestigeFor(s.cleared);
function ascend(){
 if(!prestige()||s.run||s.park)return false;
 const before=s;s=newGame();
 for(const key of ['guild','forge','asc','high','seeds','shards','chip','slots','badges','seen','stars','excavated','legacy','jobs','job','sound','reduced','total','runs','found','best'])s[key]=before[key];
 s.seeds+=prestigeFor(before.cleared);s.asc++;s.cube=makeCube(1,s.asc);return true;
}
function prestigeFor(l){return Math.floor(l/12)+Math.floor(l/30)}
function invest(i){
 if(s.run||!s.seeds||!legacies[i]||s.legacy[i]>=10)return false;
 s.seeds--;s.legacy[i]++;return true;
}

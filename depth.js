// Each new province has a native ore, material family and six named islands.
const provinces=[
 ['Copperwood','Needlefall|Amber Ring|Old Growth|Sapwell|Lacquer Lake|The Beekeeper','ecba51','985a4c','332a66','ed765a','ffeabb','pine'],
 ['Storm Coast','Downpour|Fog Bank|Jetstream|Split Sky|Blue Flash|Thunderhead','70e2fc','53679d','18234c','5288df','cafcff','shard'],
 ['Rose Quarry','Budbreak|Quartz Veil|Cut Glass|Briar Gate|Firefly|Ruby Crown','ff96b6','995682','502b60','ea699e','ffdbb8','cap'],
 ['Singing Dunes','Mirage|Far Oasis|Slipface|Sandfall|Bell Tower|The Sphinx','ffe278','a47145','492870','ff9053','ffedba','cactus'],
 ['Twilight Fen','Murkpool|Ghost Reed|Wisp Nest|Wraith Path|Lost Lantern|The Ferryman','6cd8af','396877','142944','42b6a6','c5ffbd','cap'],
 ['Meteor Belt','Impact|Sunspot|Flare Ridge|Red Comet|Molten Eye|Nova Forge','ff8651','693b59','291439','db355b','ffca53','shard'],
 ['Cobalt Alps','Bluebell|Glacial Gate|High Pass|Mirror Pine|Echo Basin|Avalanche','b7cbff','495899','203472','787bf6','f3e5ff','pine'],
 ['Dragon Spine','Verdigris|Scale Lake|Fang Rock|Dragon Nest|Wyvern Peak|The Old Wyrm','b3f259','567657','19264a','5fab6d','fff585','cactus'],
 ['Astral Reef','New Star|Deep Orbit|Gas Giant|Star Nursery|Nebula|Eventide','df9aff','7859a1','211454','9f49bd','f99abe','cap'],
 ['Last Horizon','Daybreak|First Matter|Time Slip|Sky Vault|Final Orbit|Heart of Dawn','fff1b7','82637f','1a1d45','e8797b','ffe688','shard']
];
const deepOre={
 resin:['Amberheart',1.7,19,'ffaf32','Recharge two energy and extend your combo.'],
 storm:['Thunderstone',1.6,16,'76bfff','Discharges into nearby rock.'],
 ruby:['Ruby',2.1,31,'ff4174','Yields four shards and valuable ore.'],
 sand:['Hourglass',1.3,18,'fff185','Starts a five-second overdrive.'],
 wisp:['Wispstone',1.5,22,'6dffd1','Restores energy and grants extra spell XP.'],
 nova:['Solarite',2.1,22,'ff6637','Blasts a five-block-wide pocket.'],
 chime:['Echoglass',1.7,20,'849dff','Splinters connected veins of echoglass.'],
 scale:['Dragonscale',2.8,35,'bafa38','Pierces the entire vertical column.'],
 astral:['Starfire',2.2,26,'ea8bff','Pierces two horizontal axes.'],
 dawn:['Dawnstone',2.5,42,'fff8b8','An eight-shard cache that ignites a shockwave.']
};
const runeOre=['Runestone',2,10,'80ffdb','Use Scan to find it. Pays one permanent rune and shatters a pocket of rock.'];
const crystalType=k=>['resin','storm','ruby','sand'].includes(k)?'aether':
 ['wisp','nova','chime'].includes(k)?'plasma':['scale','astral','dawn'].includes(k)?'radiance':null;
Object.assign(supplies,{
 aether:['Aether','85e8ff','Native ore on cubes 61–84'],
 plasma:['Plasma','ff8359','Native ore on cubes 85–102'],
 radiance:['Radiance','ffee92','Native ore on cubes 103–120']
});
picks.push(
 ['Skybronze','ffac67',60,{aether:300,iron:15000,dust:30000},3,'A fifth enchantment slot'],
 ['Tempest','86dbff',72,{aether:12000,diamond:6700,obsidian:7200},3.5,'Lightning every 12 swings'],
 ['Sunforged','ff8e4f',84,{plasma:650,dust:58000,gold:24000},4.2,'Double manual blast ore damage'],
 ['Aurora','7afcce',96,{plasma:24000,diamond:12000,iron:35000},5,'A sixth enchantment slot'],
 ['Starfall','d39fff',108,{radiance:18000,obsidian:16000,dust:94000},6,'Double pick damage to cores'],
 ['Worldheart','fff5aa',119,{radiance:45000,diamond:24000,dust:160000},8,'A 5³ blast every fifth swing']
);
enchantments.push(
 ['Crosscut',1300,28,n=>'Every '+(15-n)+' swings, bore through both horizontal axes.','6ae9ff'],
 ['Resonance',2900,48,n=>'Every 9 swings, blast a 5³ pocket at '+(40+20*n)+'% power.','fe9276'],
 ['Second sun',5200,72,n=>'Critical hits grant '+(4*n)+' combo and '+(10*n)+'% more critical damage.','ffe884'],
 ['Cataclysm',9200,96,n=>'Every '+(20-2*n)+' swings, a 7³ blast at full power.','fa88ea']
);
charges.push(
 ['Comet','7bfff0',36,{powder:40,diamond:10,dust:50},'A 7 × 7 × 7 blast with triple power.'],
 ['Eclipse','fb87ff',72,{powder:95,aether:40,obsidian:45},'A 9 × 9 × 9 blast with five times the power.']
);
const paths=[
 ['Excavator','pick','ffbc64'],['Prospector','gem','74e9ff'],['Warden','battery','9bf7ac']
];
// Three branches. Prior ranks are prerequisites, and a full respec is free at camp.
const talents=[
 ['Iron grip',0,'+6% pick damage'],
 ['Seismic step',3,'Blast every 24 swings ÷ rank'],
 ['Borehead',12,'+1 block pierced on every swing'],
 ['Rockslide',30,'+25% damage on a 5³ blast every 8 swings'],
 ['Fault wake',65,'+1 full column on every 10th swing'],
 ['Tithe',0,'+5% block coins'],
 ['Scholar',3,'+5% enchantment XP'],
 ['Sifting',12,'+3% chance of triple materials'],
 ['Runecraft',30,'+2 energy from a runestone'],
 ['Rich strike',65,'+10% damage and coins against ore'],
 ['Field pack',0,'+2 energy per run'],
 ['Reserves',3,'+3 recharge capacity'],
 ['Fast fuse',12,'+10% damage to charged TNT'],
 ['Last stand',30,'+30% pick damage below half energy'],
 ['Wellspring',65,'+2 energy every 100 blocks']
];
const structures=[
 // name, unlock, sprite, first cost, effect
 ['Mess hall',2,'battery',{stone:80,copper:20},'+3 energy per run'],
 ['Powder mill',5,'bomb',{stone:130,powder:10},'+1 regular TNT charge per run'],
 ['Watchtower',12,'arc',{gold:90,iron:65},'+2 lightning targets'],
 ['Foundry',20,'hammer',{diamond:100,obsidian:90},'+12% tool damage'],
 ['Drill house',35,'laser',{iron:900,dust:1200},'+1 laser charge and +1 piercing column per laser'],
 ['Runic kiln',60,'core',{aether:800,obsidian:620},'+35% damage against all cores'],
 ['Star engine',84,'void',{plasma:2400,diamond:1200},'+20% damage on a 7³ blast every 10 swings']
];
const pacts=[
 ['Open dig','Standard conditions. No bonus runes.',0],
 ['Hard rock','All blocks and the core have 65% more health.',2],
 ['Short shift','Start each run with 35% less battery capacity.',3],
 ['Hand tools','No charged tools or drones. Pick effects and villagers still work.',4]
];
const guildState=()=>({runes:0,found:0,pacts:0,sigils:[0,0,0,0],active:-1,skills:talents.map(()=>0),build:structures.map(()=>0)});
const skill=i=>s.guild.skills[i],building=i=>s.guild.build[i];
const nodeCost=i=>1+Math.floor(i%5/2)+skill(i);
function nodeOpen(i){return s.high>=talents[i][1]&&(i%5===0||skill(i-1)>=2)}
function buySkill(i){
 const g=s.guild;if(!talents[i]||!nodeOpen(i)||skill(i)>=5||g.runes<nodeCost(i))return false;
 const e=capacity();g.runes-=nodeCost(i);g.skills[i]++;
 if(s.run)s.run.energy+=capacity()-e;
 return true;
}
function respec(){
 if(s.run)return false;
 const g=s.guild;
 g.skills.forEach((rank,i)=>{g.runes+=rank*(1+Math.floor(i%5/2))+rank*(rank-1)/2});
 g.skills.fill(0);return true;
}
const buildPrice=i=>Object.fromEntries(Object.entries(structures[i][3]).map(([k,q])=>[k,Math.ceil(q*1.95**building(i))]));
function construct(i){
 if(!structures[i]||s.high<structures[i][1]||building(i)>=5||!hasItems(buildPrice(i)))return false;
 const old=capacity(),max=toolMax();
 spend(buildPrice(i));s.guild.build[i]++;
 if(s.run){s.run.energy+=capacity()-old;toolMax().forEach((n,j)=>s.run.tools[j]+=n-max[j])}
 return true;
}
function takePact(i){
 const b=s.cube;
 if(s.run||!pacts[i]||i&&(b.core||b.trips||b.mined||s.park||!s.high))return false;
 b.pact=i;return true;
}
function earnRunes(n){
 s.guild.runes+=n;
 if(s.run)s.run.runes=(s.run.runes||0)+n;
}
function hasRelic(i){return s.cube.relic===i||s.cube.extras?.includes(i)}
function unbroken(b){return (b.stones||[]).filter(i=>b.cells[i]==='rune')}
function bury(cells,n,l,asc){
 const r=rnd(3478*l+934*asc),stones=[];
 // Rotate among all six faces. Later worlds bury the last stones near the center.
 for(let j=0;j<Math.min(8,1+Number(l>=3)+Number(l>=6)+Math.floor(l/16));j++){
  for(let tries=0;tries<80;tries++){
   const p=Array.from({length:3},()=>1+Math.floor(r()*(n-2)));
   const depth=Math.min(Math.floor(n*.38),1+j+Math.floor(l/25));
   p[j%3]=j%2?n-1-depth:depth;
   const i=idx(...p,n);
   if(['relic','rune','cell','gem','gold'].includes(cells[i]))continue;
   cells[i]='rune';stones.push(i);break;
  }
 }
 return stones;
}
function restoreDepth(player){
 player.excavated??=[];
 player.guild??=guildState();
 player.guild.sigils??=[0,0,0,0];player.guild.active??=-1;
 const f=player.forge;
 for(const k of Object.keys(supplies))f.bag[k]??=0;
 for(const [a,b] of [[f.runes,enchantments],[f.stock,charges],[player.chip,chips],[player.up,research]]){
  while(a.length<b.length)a.push(0);
 }
 while(player.stars.length<CAMPAIGN)player.stars.push(0);
 for(const b of [player.cube,player.park])if(b){
  b.stones??=[];b.extras??=[];b.pact??=0;
 }
}
// Each first clear of a Titan advances the pulse. Its charge survives a battery swap.
const titanCount=()=>Math.min(20,Math.floor(s.high/6));
const pulsePeriod=()=>26-Math.floor(titanCount()/2)-resonance(3);
const pulseRadius=()=>titanCount()>=18?4:titanCount()>=10?3:2;
const bundle=(cost,count)=>Object.fromEntries(Object.entries(cost).map(([k,q])=>[k,q*count]));
// Use one character per cell with a per-grid palette, including parked replays.
// Older array saves load as-is. The palette keeps saves independent of ore order.
function packSave(player){
 function pack(b){
  if(!b)return b;
  const palette=[...new Set(b.cells)],codes=new Map(palette.map((k,i)=>[k,String.fromCharCode(65+i)]));
  let cells='';
  for(const k of b.cells)cells+=codes.get(k);
  return {...b,palette,cells};
 }
 return JSON.stringify({...player,cube:pack(player.cube),park:pack(player.park)});
}
function unpackSave(raw){
 for(const b of [raw.cube,raw.park])if(typeof b?.cells==='string'){
  b.cells=Array.from(b.cells,c=>b.palette[c.charCodeAt(0)-65]);delete b.palette;
 }
 return raw;
}
// Choose one extra effect for the Titan pulse. Purchased ranks are permanent.
const sigils=[
 ['Fault line','laser',24,n=>'Punch through '+(2*n)+' vertical columns beside the blast.'],
 ['Treasure hunt','rune',42,n=>'Extract a buried runestone and collect '+(5*n)+' stardust.'],
 ['Meteor shower','bomb',66,n=>'Shatter '+n+' extra 3³ pockets across the exposed surface.'],
 ['Aftershock','core',90,n=>'Reduce the pulse interval by '+n+' swings. Deal an extra '+n+'% core damage per pulse.']
];
const sigilCost=i=>5*(1+s.guild.sigils[i]);
const resonance=i=>s.guild.active===i?s.guild.sigils[i]:0;
function etch(i){
 const g=s.guild;
 if(s.run||!sigils[i]||s.high<sigils[i][2]||g.sigils[i]>=5||g.runes<sigilCost(i))return false;
 g.runes-=sigilCost(i);g.sigils[i]++;g.active=i;
 return true;
}
function bindSigil(i){
 if(s.run||!s.guild.sigils[i])return false;
 s.guild.active=i;return true;
}

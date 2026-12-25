// The forge belongs to the player, including across ascensions.
const supplies={
 stone:['Stone','a3a4b3','Basalt'],
 copper:['Copper','f89257','Copper veins'],
 iron:['Iron','c9e6fa','Ironstone from cube 3'],
 gold:['Gold','ffca45','Gold ore'],
 diamond:['Diamond','55f2df','Diamond ore from cube 6'],
 obsidian:['Obsidian','a77bf0','Obsidian from cube 10'],
 dust:['Stardust','ffa6db','Cores, prisms and regional ores'],
 powder:['Powder','ff7048','Blast ore']
};
const picks=[
 // Name, color, clears required, recipe, total base multiplier, new permanent perk.
 ['Oak','dc9654',0,{},1,'One enchantment slot'],
 ['Stone','aeb9cc',0,{stone:6},1.15,'+15% damage against basalt'],
 ['Copper','fc8b54',1,{stone:24,copper:18},1.25,'Second enchantment slot'],
 ['Iron','d7eaf6',3,{copper:55,iron:15},1.4,'+25% damage against iron and caches'],
 ['Gold','ffce41',5,{iron:45,gold:55},1.5,'+15% coins from all blocks'],
 ['Diamond','45e9e0',8,{gold:150,diamond:52,dust:100},1.7,'Third enchantment slot'],
 ['Obsidian','ae86ff',12,{iron:250,diamond:95,obsidian:90},1.85,'+35% core damage'],
 ['Jade','52e38a',20,{diamond:420,obsidian:450,dust:2000},2,'Every 15th swing costs no energy'],
 ['Moonsteel','88acff',32,{iron:3800,obsidian:1600,dust:7400},2.25,'Fourth enchantment slot'],
 ['Voidglass','ff73cf',48,{diamond:4600,obsidian:3950,dust:18500},2.6,'A shockwave every 10 swings']
];
const enchantments=[
 // Name, base XP, clears required, effect at rank, color.
 ['Haste',24,0,n=>'Swing '+8*n+'% faster.','ffd35f'],
 ['Fortune',32,0,n=>8*n+'% chance to double materials and coins on pick swings.','69e2ad'],
 ['Echo',58,1,n=>'Repeat every '+(9-n)+'th swing for double damage.','a88bff'],
 ['Vein call',110,2,n=>'Strike up to '+n+' nearby '+(n===1?'block':'blocks')+' of the same ore.','5edbff'],
 ['Mending',175,4,n=>'Recover '+n+' energy every 14 swings, up to the recharge limit.','91fa81'],
 ['Deep cut',260,6,n=>'Pierce '+n+' blocks into the cube every 4th swing.','ffa656'],
 ['Fireburst',420,10,n=>'Critical swings ignite a blast at '+(20+12*n)+'% power.','ff7959'],
 ['Stormsong',800,18,n=>'Chain lightning every '+(16-n)+' swings at '+(60+n*20)+'% power.','ee8aff']
];
const charges=[
 ['TNT','ff5744',0,{},'Blast a 3 × 3 × 3 pocket. Refills each run.'],
 ['Tunnel','ffb044',0,{powder:1,copper:3},'Drive a blast down all three axes through the target.'],
 ['Cluster','7eceff',3,{powder:3,iron:2},'Scatter six smaller blasts around the first explosion.'],
 ['Quake','dc82ff',9,{powder:6,diamond:2,dust:4},'Double blast power in a 5 × 5 × 5 pocket. Triple blast damage against cores.']
];
const villagers=[
 // Name, trade, clear requirement, first hire cost, ability, coat, skin, hair.
 ['Pip','Miner',0,55,n=>'Every 5 swings, chips '+(n+1)+' exposed blocks at full power.','ffc457','f9ba80','8b4936'],
 ['Bea','Cook',1,140,n=>'Brings a meal worth '+(n*3)+' extra energy each run.','ff8596','c78158','512e3d'],
 ['Orin','Blaster',3,360,n=>'Every '+(21-2*n)+' swings, sets off a free blast.','ff754b','f7c38f','ddd1b8'],
 ['Fern','Scribe',5,850,n=>'Records your finds for '+(n*12)+'% extra enchantment XP.','aa96fa','a76a50','34283e'],
 ['Lumi','Prospector',8,1800,n=>'Every 8 swings, strikes '+(n+1)+' exposed ore blocks for double damage.','58decd','f8b98d','894844']
];
function freshForge(){
 return {tier:0,bag:Object.fromEntries(Object.keys(supplies).map(k=>[k,0])),xp:0,
  runes:enchantments.map(()=>0),bound:[],stock:charges.map(()=>0),loaded:0,
  crew:villagers.map(()=>0),party:[],beds:1};
}
function restoreForge(player){
 player.forge??=freshForge();
 if(player.run){
  player.run.xp??=0;player.run.loot??={};player.run.assists??=0;
 }
}
const E=i=>s.forge.bound.includes(i)?s.forge.runes[i]:0;
const V=i=>s.forge.party.includes(i)?s.forge.crew[i]:0;
const slotsFor=tier=>1+Number(tier>=2)+Number(tier>=5)+Number(tier>=8)+Number(tier>=10)+Number(tier>=13);
const spellCost=i=>enchantments[i][1]*3**s.forge.runes[i];
const hireCost=i=>villagers[i][3]*5**s.forge.crew[i];
const roomCosts=[null,{stone:70,copper:30},{stone:300,iron:80,gold:60}];
const hasItems=recipe=>Object.entries(recipe).every(([k,n])=>s.forge.bag[k]>=n);
function spend(recipe){
 if(!hasItems(recipe))return false;
 for(const [k,n] of Object.entries(recipe))s.forge.bag[k]-=n;
 return true;
}
function reforge(){
 const f=s.forge,next=picks[f.tier+1];
 if(!next||s.high<next[2]||!spend(next[3]))return false;
 f.tier++;return true;
}
function enchant(i){
 const f=s.forge,item=enchantments[i];
 if(!item||s.high<item[2]||f.runes[i]>=5||f.xp<spellCost(i))return false;
 f.xp-=spellCost(i);f.runes[i]++;
 if(f.runes[i]===1&&f.bound.length<slotsFor(f.tier))f.bound.push(i);
 return true;
}
function switchMember(list,i,max){
 const j=list.indexOf(i);
 if(j>=0)list.splice(j,1);
 else if(list.length<max)list.push(i);
 else return false;
 return true;
}
function attune(i){
 const f=s.forge;
 return !!f.runes[i]&&switchMember(f.bound,i,slotsFor(f.tier));
}
function packTNT(i,count=1){
 const f=s.forge,item=charges[i];
 if(!item||!i||s.high<item[2]||![1,5].includes(count)||!spend(bundle(item[3],count)))return false;
 f.stock[i]+=count;f.loaded=i;return true;
}
function loadTNT(i){
 if(i!==0&&!s.forge.stock[i])return false;
 s.forge.loaded=i;return true;
}
function hire(i){
 const f=s.forge,item=villagers[i];
 if(!item||s.high<item[2]||f.crew[i]>=5||s.coins<hireCost(i))return false;
 const old=capacity();
 s.coins-=hireCost(i);f.crew[i]++;
 if(f.crew[i]===1&&f.party.length<f.beds)f.party.push(i);
 if(s.run)s.run.energy+=capacity()-old;
 return true;
}
function assign(i){
 const f=s.forge;
 return !s.run&&!!f.crew[i]&&switchMember(f.party,i,f.beds);
}
function buildBunk(){
 const f=s.forge;
 if(f.beds>=3||!spend(roomCosts[f.beds]))return false;
 f.beds++;return true;
}
function collect(kind,count){
 const f=s.forge,r=s.run;
 const material=crystalType(kind)??(kind==='armor'?'iron':kind==='rock'?'stone':supplies[kind]?kind:
  ['core','gem','relic','frost','spores','ember','jade','pearl','vault','moon','void'].includes(kind)?'dust':null);
 if(material){
  const quantity=count*(kind==='core'?6:1);
  f.bag[material]+=quantity;
  r.loot[material]=(r.loot[material]||0)+quantity;
 }
 const value=kind==='core'?30:kind==='rock'||kind==='turf'?1:2;
 const extra=(f.fraction||0)+value*(V(3)*12+skill(6)*5+C(15)*16);
 f.fraction=extra%100;
 const xp=value+Math.floor(extra/100);
 f.xp+=xp;r.xp+=xp;
}
// Independent seam seed keeps most of each original island unchanged.
function forgeSeams(cells,l,n,asc){
 const r=rnd(991*l+137*asc);
 for(const [start,kind,density] of [[3,'armor',.038],[6,'diamond',.026],[10,'obsidian',.032]]){
  if(l<start)continue;
  const stone=[];
  cells.forEach((k,i)=>{if(k==='rock')stone.push(i)});
  const count=Math.round(n**3*density);
  for(let j=0;j<count&&stone.length;j++){
   const a=Math.floor(r()*stone.length);
   cells[stone[a]]=kind;stone[a]=stone[stone.length-1];stone.pop();
  }
 }
}

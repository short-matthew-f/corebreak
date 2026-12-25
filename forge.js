// Shared pixel artwork for the hotbar, forge and mining effects.
const pixelArt=new Map();
function pixelSprite(key,rows,palette){
 if(pixelArt.has(key))return pixelArt.get(key);
 const c=canvas(20,20),ctx=c.getContext('2d'),paths={};
 rows.forEach((row,y)=>Array.from(row).forEach((letter,x)=>{
  const color=palette[letter];if(!color)return;
  ctx.fillStyle=color;ctx.fillRect(x,y,1,1);
  paths[color]=(paths[color]||'')+'M'+x+' '+y+'h1v1h-1z';
 }));
 const svg='<svg aria-hidden="true" viewBox="0 0 20 20" shape-rendering="crispEdges">'+Object.entries(paths).map(([k,d])=>'<path fill="'+k+'" d="'+d+'"/>').join('')+'</svg>';
 const art={c,svg};pixelArt.set(key,art);return art;
}
function pickArt(tier=s.forge.tier){
 const color=picks[tier][1],gem=tier>=3?'#'+picks[tier][1]:'#ffdb72';
 return pixelSprite('p'+tier,[
 '.....#######',
 '...##llllllb##',
 '..#llbbbbbbbbb#..##',
 '.#bbbbbssssbbbd##a#',
 '.#bs###....#dgga##',
 '.##........#gggd#',
 '..........#a#ddbb#',
 '.........#ah#.#bb#',
 '........#aa#..#sb#',
 '.......#ah#...#sbl#',
 '......#aa#....#sbl#',
 '.....#ah#.....#sbl#',
 '....#aa#......#sbl#',
 '...#ah#........#bl#',
 '..#gg#.........#bl#',
 '.#gga#..........#b#',
 '.#aa#...........##',
 '..##'
 ],{'#':'#171329',a:'#98563b',h:'#f8af61',b:'#'+color,s:tint(color,.62),l:tint(color,1.44),d:'#764133',g:gem});
}
function villagerArt(i){
 const [,,, , ,coat,skin,hair]=villagers[i];
 const hats=[
  ['......######','.....#yyyyyy#','....#yyaaayyy#','...#yyyalayyyy#','..#sssaaaasssss#'],
  ['.....###..###','....#lll##lll#','...#llllllllll#','...#llllllllll#','....#aaaaaaa#'],
  ['.....########','....#yyyyyyyy#','...#yyaaayaaa#','...#yyaalaala#','...#ssaaasaaas#'],
  ['.........##','........#ly#','.......#yyy#','......#yyyyy#','...##yyyyyyy##'],
  ['......######','.....#hhllhh#','....#hhhaahhh#','...#hhaaalaahh#','...#hhhhhhhhhh#']
 ];
 return pixelSprite('villager'+i,[...hats[i],
 '...#hhhhhbbbhh#',
 '...#hhbbbbbbbh#',
 '...#hbb##bb##b#',
 '...#hbb##bb##b#',
 '...#hbbbbbbbbb#',
 '....#bbbssbbb#',
 '.....#bbbbbb#',
 '....#yyaaaayy#',
 '...#syyyalyyys#',
 '...#b#yyyyyy#b#',
 '...#b#ssssss#b#',
 '....##hh##hh##',
 '.....#hh##hh#',
 '....#aaa##aaa#'
 ],{'#':'#171427',y:'#'+coat,s:tint(coat,.58),h:'#'+hair,b:'#'+skin,a:'#985232',l:'#fff4b4'});
}
function tntArt(i){
 const color=charges[i][1];
 return pixelSprite('t'+i,[
 '..............a',
 '..........##.ala',
 '.........#..#a',
 '........#',
 '..###############',
 '.#lyyylyyylyyylyy#',
 '.#yyysyyysyyysyyy#',
 '.#yyysyyysyyysyyy#',
 '.#lllllllllllllll#',
 '.#l###l#ll#ll###l#',
 '.#ll#ll##l#lll#ll#',
 '.#ll#ll#l##lll#ll#',
 '.#ll#ll#ll#lll#ll#',
 '.#lllllllllllllll#',
 '.#yyysyyysyyysyyy#',
 '.#yyysyyysyyysyyy#',
 '.#sssssssssssssss#',
 '..###############'
 ],{'#':'#27152b',a:'#ffaf25',l:'#fff1c3',y:'#'+color,s:tint(color,.52)});
}
function tome(i){
 const c=enchantments[i][4];
 return '<svg viewBox="0 0 20 20" shape-rendering="crispEdges" aria-hidden="true"><path fill="#3e2351" d="M1 3h17v15H1z"/><path fill="#ecd4ad" d="M3 4h14v12H3z"/><path fill="'+tint(c,.63)+'" d="M2 2h14v12H2z"/><path fill="#'+c+'" d="M4 2h2v12H4zM10 3h2v3h2v3h-2v3h-2V9H8V6h2z"/><path fill="#fff5cd" d="M10 6h2v3h-2z"/></svg>';
}
function itemGlyph(k){
 if(k==='powder')return '<svg viewBox="0 0 16 16"><path fill="#b3654b" d="M2 9h2V6h2V4h4v2h2v3h2v5H2z"/><path fill="#ffb34f" d="M4 10h3v2H4zm4-3h2v2H8zm4-6h2v2h-2z"/></svg>';
 const color=supplies[k][1];
 return '<svg viewBox="0 0 16 16" shape-rendering="crispEdges"><path fill="'+tint(color,.64)+'" d="M1 7h3V3h10v2h1v6h-3v2H1z"/><path fill="#'+color+'" d="M1 7h10v5H1z"/><path fill="'+tint(color,1.32)+'" d="M1 7l4-4h10l-4 4z"/><path fill="#fff6c5" d="M4 5h3v1H4z"/></svg>';
}
let forgeTab=0;
const forgeTabs=['Pickaxe','Enchant','TNT','Village'];
const roman=['','I','II','III','IV','V'];
function craftReady(){
 const f=s.forge,next=picks[f.tier+1];
 return !!(next&&s.high>=next[2]&&hasItems(next[3]));
}
function pickBanner(){
 const f=s.forge,t=f.tier;
 return button('forge','<span class="pickIcon">'+pickArt().svg+'</span><span><strong>'+picks[t][0]+' pickaxe</strong><small>'+fmt(f.xp)+' XP &nbsp; • &nbsp; '+f.bound.length+'/'+slotsFor(t)+' enchants</small></span><b>'+(craftReady()?'Craft':'Forge')+' ›</b>','pickBanner');
}
function ingredients(recipe){
 return '<div class="ingredients">'+Object.entries(recipe).map(([k,n])=>{
  const [name,,where]=supplies[k],held=s.forge.bag[k];
  return '<div title="'+where+'" class="'+(held>=n?'met':'')+'">'+itemGlyph(k)+name+' <b>'+fmt(held)+'/'+fmt(n)+'</b></div>';
 }).join('')+'</div>';
}
function craftRow(art,name,detail,cta,add=''){
 return '<div class="item craftRow"><div class="sprite">'+art+'</div><div class="info"><strong>'+name+'</strong>'+add+'<p>'+detail+'</p></div>'+cta+'</div>';
}
function forgeHero(){
 const f=s.forge,pick=picks[f.tier],color='#'+pick[1];
 return '<div class="forgeHero" style="--metal:'+color+'"><div class="pickIcon">'+pickArt().svg+'</div><div><small>PRIMARY PICK • TIER '+(f.tier+1)+'</small><h2>'+pick[0]+' pickaxe</h2><p>'+fmt(power())+' power &nbsp; • &nbsp; '+(1/interval()).toFixed(1)+' swings/s</p></div></div>';
}
function forgePick(){
 const f=s.forge,next=picks[f.tier+1];
 return forgeHero()+'<div class="recipe">'+(next?
 '<h3>'+pickArt(f.tier+1).svg+' Forge '+next[0]+' pickaxe</h3><p>×'+next[4]+' base power • '+next[5]+'</p>'+
 ingredients(next[3])+button('reforge',s.high<next[2]?'Clear cube '+next[2]:'Reforge pickaxe','major',!craftReady()):
 '<h3>Worldheart mastered</h3>')+'</div>'+
 '<p>Reforging keeps every earlier perk and enchantment. The new base power replaces the old multiplier.</p>'+
 '<h3>Material pouch</h3><div class="pouch">'+Object.entries(supplies).map(([k,[name,,source]])=>'<div>'+itemGlyph(k)+'<span>'+name+'<b>'+fmt(f.bag[k])+'</b><small>'+source+'</small></span></div>').join('')+'</div>'+
 '<h3>Pickaxe path</h3>'+picks.map(([name,,l,,mult,desc],i)=>craftRow(pickArt(i).svg,name,'×'+mult+' power • '+desc,'<small>'+(i===f.tier?'Held':i<f.tier?'Forged':l?'Cube '+l:'Next')+'</small>')).join('');
}
function forgeEnchants(){
 const f=s.forge,count=slotsFor(f.tier);
 return forgeHero()+'<div class="slots">'+Array.from({length:count},(_,i)=>{
  const j=f.bound[i];
  return j==null?'<span>Open slot</span>':button('unbind-'+j,tome(j)+enchantments[j][0]+' '+roman[f.runes[j]]+' ×');
 }).join('')+'</div><p>Earn XP by breaking blocks. Spend it on books, then bind them to your pick. Swap freely. Copper, Diamond, Moonsteel, Skybronze and Aurora add slots.</p>'+
 enchantments.map(([name,,l,desc],i)=>{
  const n=f.runes[i],locked=s.high<l;
  const detail=n?desc(n):desc(1);
  return craftRow(tome(i),name+(n?' '+roman[n]:''),detail+(n&&n<5?'<br><small>Next • '+desc(n+1)+'</small>':''),locked?'<small>Clear '+l+'</small>':'<div class="stack">'+button('enchant-'+i,n===5?'MAX':(n?'Raise ':'Learn ')+fmt(spellCost(i))+' XP','cost',n===5||f.xp<spellCost(i))+(n?button('unbind-'+i,E(i)?'Unbind':'Bind',E(i)?'equipped':''):'')+'</div>');
 }).join('');
}
function forgeTNT(){
 const f=s.forge;
 return '<p>Each blast uses one run charge and 5 energy. Craft a special charge to load it. When the stack runs out, your next charge uses regular TNT.</p>'+
 charges.map(([name,,l,cost,desc],i)=>'<div class="recipe">'+craftRow(tntArt(i).svg,name+(i?' TNT ×'+f.stock[i]:''),desc,button('load-'+i,f.loaded===i?'Loaded':'Load','cost',f.loaded===i||i>0&&!f.stock[i]))+
 (i?ingredients(cost)+'<div class="destinations">'+button('pack-'+i,s.high<l?'Clear cube '+l:'Craft & load','major',s.high<l||!hasItems(cost))+(s.high>=l?button('bundle-'+i,'Craft ×5','major secondary',!hasItems(bundle(cost,5))):'')+'</div>':'')+'</div>').join('')+'<p>Collect powder by breaking red blast ore. The Workshop’s Tools tab upgrades all TNT.</p>';
}
// A new cottage lights up as the crew builds each bunk.
function villageSky(beds){
 let shapes='';
 const rect=(x,y,w,h,c)=>shapes+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="#'+c+'"/>';
 const rand=rnd(304);
 for(let i=0;i<34;i++)rect(Math.floor(rand()*160),Math.floor(rand()*18),1,1,'ffeeae');
 rect(128,4,7,9,'fff1bb');rect(127,6,9,5,'fff1bb');
 for(let x=0;x<160;x++)rect(x,Math.floor(22+Math.sin(x/11)*4+rand()*2),1,15,'56416e');
 for(let x=0;x<160;x+=4){
  const h=12+Math.floor(rand()*10);
  for(let d=0;d<5;d++)rect(x-d,36-h+d*3,d*2+1,h-d*3,'322d51');
 }
 rect(0,34,160,5,'43354c');rect(0,39,160,11,'241f39');
 for(const [i,x] of [80,40,120].entries()){
  rect(x-10,20,20,14,'372237');rect(x-8,21,16,12,'915538');rect(x+4,10,3,7,'4c3041');
  for(let j=0;j<6;j++){
   rect(x-12+j*2,19-j*2,24-j*4,3,'47243c');
   rect(x-12+j*2,18-j*2,24-j*4,2,j%2?'b04e42':'d46c48');
  }
  rect(x-2,25,4,9,'392239');
  for(const v of [-7,4]){
   rect(x+v-1,24,5,6,'553044');rect(x+v,25,3,4,i<beds?'ffd76d':'645275');
  }
 }
 return '<svg class="villageSky" viewBox="0 0 160 50" preserveAspectRatio="none" shape-rendering="crispEdges" aria-hidden="true">'+shapes+'</svg>';
}
function forgeVillage(){
 const f=s.forge;
 return '<div class="camp">'+villageSky(f.beds)+villagers.map((v,i)=>'<span class="'+(V(i)?'on':'')+'">'+villagerArt(i).svg+'</span>').join('')+'</div><h3>Mining crew • '+f.party.length+' / '+f.beds+'</h3><p>Hire once and train up to rank V. New hires join an open bunk. '+(s.run?'End this run to change your crew.':'Swap villagers freely between runs.')+'</p>'+
 villagers.map(([name,role,l,,desc],i)=>{
  const n=f.crew[i];
  return craftRow(villagerArt(i).svg,name+' · '+role+(n?' '+roman[n]:''),desc(n||1),s.high<l?'<small>Clear '+l+'</small>':'<div class="stack">'+button('hire-'+i,n===5?'MAX':(n?'Train ':'Hire ')+cash(hireCost(i)),'cost',n===5||s.coins<hireCost(i))+(n?button('assign-'+i,V(i)?'Rest':'Assign',V(i)?'equipped':'',!!s.run):'')+'</div>');
 }).join('')+(f.beds<3?'<div class="recipe"><h3>Build bunk '+(f.beds+1)+'</h3>'+ingredients(roomCosts[f.beds])+button('bunk','Expand crew','major',!hasItems(roomCosts[f.beds]))+'</div>':'');
}
function forgePage(){
 return [forgePick,forgeEnchants,forgeTNT,forgeVillage][forgeTab]();
}
function forgeActions(op,i){
 const f=s.forge;
 switch(op){
  case 'reforge':if(reforge())return picks[f.tier][0]+' pickaxe forged!';break;
  case 'enchant':if(enchant(i))return enchantments[i][0]+' '+roman[f.runes[i]]+(E(i)?' bound':' learned');break;
  case 'unbind':return attune(i)?E(i)?'Enchantment bound':'Book stored':'Unbind a book to free a slot';
  case 'bundle':if(packTNT(i,5))return charges[i][0]+' TNT ×5 loaded';break;
  case 'pack':if(packTNT(i))return charges[i][0]+' TNT loaded';break;
  case 'load':if(loadTNT(i))return charges[i][0]+' loaded';break;
  case 'hire':if(hire(i))return villagers[i][0]+' reached rank '+roman[f.crew[i]];break;
  case 'assign':return assign(i)?V(i)?'Joined the crew':'Resting in the village':'Rest a villager to free a bunk';
  case 'bunk':if(buildBunk())return 'Bunk built • Assign another villager';break;
 }
}
function lootReport(a){
 return '<div class="loot"><b>+'+fmt(a.xp)+' XP</b>'+Object.entries(a.loot).map(([k,n])=>'<span>'+itemGlyph(k)+supplies[k][0]+' '+fmt(n)+'</span>').join('')+'</div>'+(a.assists?'<p>Crew assists • '+a.assists+'</p>':'');
}

// The pick connects at the cursor and springs back around the end of the handle.
let swing=null,pulse=null,crewShots=[];
function crewPosition(i){
 const slot=s.forge.party.indexOf(i),w=clamp(W*.103,29,47);
 return {x:slot===1?W-w*.76:w*(.77+(slot===2?.83:0)),y:H-w*.72,w};
}
function miningEffects(result,x,y,tool){
 if(s.reduced)return;
 const now=performance.now();
 if(tool===-1)swing={x,y,now,duration:Math.min(225,interval()*950),magic:result.magic};
 if(result.pulse)pulse={now,x,y,type:-1};
 if(tool===0)pulse={now,x,y,type:result.tnt};
 for(const [id,targets] of result.helpers){
  const origin=crewPosition(id);
  for(const i of targets){
   const dest=faceById[i];
   crewShots.push({id,now,origin,x:dest?.x??x,y:dest?.y??y});
  }
 }
}
function paintEquipment(t){
 const now=performance.now(),f=s.forge;
 g.save();g.imageSmoothingEnabled=false;
 if(swing){
  const v=(now-swing.now)/swing.duration;
  if(v>=1)swing=null;
  else{
   const w=clamp(unit*1.6,41,65),flip=swing.x>W*.77?-1:1;
   g.save();g.translate(swing.x+w*.43*flip,swing.y+w*.55);g.scale(flip,1);
   g.rotate(-.74+1.2*(v-.18)**2);
   if(f.bound.length){g.shadowColor='#'+enchantments[f.bound[0]][4];g.shadowBlur=9}
   g.globalAlpha=Math.min(1,(1-v)*3);
   g.drawImage(pickArt().c,-w*.15,-w*.86,w,w);g.restore();
   if(swing.magic)for(let i=0;i<6;i++){
    const a=i*Math.PI/3+t;
    sparkle(swing.x+Math.cos(a)*v*w,swing.y+Math.sin(a)*v*w,'#ebadff',(1-v)*7);
   }
  }
 }
 if(pulse){
  const v=(now-pulse.now)/430;
  if(v>=1)pulse=null;
  else{
   const {type,x,y}=pulse,w=Math.max(23,unit*1.2)*(1-v);
   g.save();g.globalAlpha=1-v;g.strokeStyle=type<0?'#ffdf7b':'#'+charges[type][1];g.lineWidth=7*(1-v);
   g.beginPath();g.arc(x,y,(type<0?180:type>=3?140:90)*Math.sqrt(v),0,2*Math.PI);g.stroke();
   if(type<0){
    g.strokeStyle='#87ffde';g.translate(x,y);g.rotate(Math.PI/4);
    const width=145*Math.sqrt(v);g.strokeRect(-width/2,-width/2,width,width);
   }else g.drawImage(tntArt(type).c,x-w/2,y-w/2,w,w);
   g.restore();
  }
 }
 crewShots=crewShots.filter(q=>now-q.now<410);
 for(const {id,origin,x,y,now:start} of crewShots){
  const v=(now-start)/410;
  g.save();g.globalAlpha=1-v;g.strokeStyle='#'+villagers[id][5];g.lineWidth=2;
  g.beginPath();g.moveTo(origin.x,origin.y);g.quadraticCurveTo((origin.x+x)/2,Math.min(origin.y,y)-36,x,y);g.stroke();
  sparkle(x,y,'#fff3bd',7*(1-v));g.restore();
 }
 for(const i of f.party){
  const {x,y,w}=crewPosition(i),active=crewShots.some(q=>q.id===i);
  const jump=s.reduced?0:active?7:Math.round(Math.sin(t*3+i)*1.5);
  g.fillStyle='#12133069';g.fillRect(x-w*.31,y+w*.35,w*.62,4);
  g.drawImage(villagerArt(i).c,x-w/2,y-w/2-jump,w,w);
 }
 g.restore();
}

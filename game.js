const KEY='corebreak-save-1',modal=$('modal');
let storageError=false;
try{
 const raw=JSON.parse(localStorage.getItem(KEY));if(raw?.version===1&&raw.cube?.cells)s=unpackSave(raw);
}catch{storageError=true}
restoreForge(s);restoreDepth(s);
let deskKey,orbitOnly=false,turning=null,pinch=null;
const fingers=new Map();
let active=!!s.run,pointer=null,tool=-1,tab=0,page='',section=0,summary,noticeTimer,audioCtx,samples,next=0,droneTimer=0,saveTimer;
function save(){
 clearTimeout(saveTimer);saveTimer=null;
 try{localStorage.setItem(KEY,packSave(s))}catch{if(!storageError)toast('Storage unavailable • this session only');storageError=true}
}
function soon(){if(!saveTimer)saveTimer=setTimeout(save,300)}
function prepareSound(){
 if(!s.sound||!window.AudioContext)return;
 if(!audioCtx){
  audioCtx=new AudioContext();
  fetch('effects.wav').then(r=>r.arrayBuffer()).then(data=>audioCtx.decodeAudioData(data)).then(buffer=>samples=buffer).catch(()=>{});
 }
 if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});
}
function play(chime=false,rate=1){
 if(!s.sound||!samples)return;
 const src=audioCtx.createBufferSource(),vol=audioCtx.createGain();src.buffer=samples;src.playbackRate.value=rate;
 vol.gain.value=chime?.38:.24;src.connect(vol).connect(audioCtx.destination);src.start(0,chime?.42:0,chime?.51:.416);
}
function fmt(n){
 if(n<10000)return Math.ceil(n).toLocaleString('en-US');
 const rank=Math.min(4,Math.floor(Math.log10(n)/3)),small=n/1000**rank;
 return +small.toFixed(small>=100?0:small>=10?1:2)+['','k','M','B','T'][rank];
}
const pad=n=>String(n).padStart(2,'0');
const button=(id,label,style='',disabled=false)=>'<button data-act="'+id+'" class="'+style+'" '+(disabled?'disabled':'')+'>'+label+'</button>';
const cash=(n,k='coin')=>icon(k)+fmt(n);
const meter=(v,max,marks='')=>'<div class="track"><i style="width:'+clamp(v/max*100,0,100)+'%"></i>'+marks+'</div>';
function layerMarks(b){
 if(b.layers==null||b.l<4)return '';
 return [35,70].slice(b.layers,b.l<12?1:2).map(m=>'<span title="Relic at '+m+'%" style="left:'+m+'%"></span>').join('');
}
const stats=arr=>'<div class="stats">'+arr.map(([key,val])=>'<div><b>'+val+'</b><small>'+key+'</small></div>').join('')+'</div>';
const row=(k,name,desc,end,tag='')=>'<div class="item"><div class="sprite">'+icon(k)+'</div><div class="info"><strong>'+name+'</strong>'+tag+'<p>'+desc+'</p></div>'+end+'</div>';
const rank=n=>'<small class="rank">Lv.'+n+'</small>';
const tag=t=>'<div class="label">'+t+'</div>';
const money=()=>'<span>'+cash(s.coins)+'</span><span>'+cash(s.shards,'gem')+'</span>';
const stars=n=>'<span class="stars">'+'★'.repeat(n)+'☆'.repeat(3-n)+'</span>';
const toolList=[['bomb','TNT',0,'Craft special TNT in the Forge. Regular TNT blasts a 3×3×3 area. Rank 7 adds six outer blocks.'],['laser','Laser',4,'Bores a line through the cube. Aim near a face center.'],['arc','Arc',9,'Chains to random exposed blocks.']];
function toast(text){(modal.open?modal:document.body).append($('toast'));$('toast').textContent=text;$('toast').className='show';clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('toast').className='',2200)}
function replace(id,html){const el=$(id);if(el._html!==html){el.innerHTML=html;el._html=html}}
function workshop(){
 const [job,q]=jobInfo();
 return pickBanner()+'<div class="tabs">'+groups.map((n,i)=>button('tab-'+i,n,i===tab?'selected':'')).join('')+'</div><div class="list">'+research.slice(tab*6,tab*6+6).map(([name,,,max,l,desc,k],j)=>{
  const i=tab*6+j,locked=!openAt(l),full=U(i)>=max;
  return row(k,name,locked?'Clear cube '+l:desc,button('buy-'+i,locked?icon('lock'):full?'MAX':cash(price(i)),'cost',locked||full||s.coins<price(i)),locked?'':rank(U(i)));
 }).join('')+'</div><button class="contract" data-act="journal">'+icon('book')+'<div>'+tag('Contract '+pad(s.jobs+1))+'<strong>'+job+'</strong>'+meter(s.job,q)+'</div><b>'+s.job+' / '+q+'</b></button>';
}
function refreshDesk(){
 if($('desk').clientWidth===0)return;
 const key=[s.forge.xp,s.forge.tier,...s.forge.bound,craftReady(),s.coins,s.cleared,s.jobs,s.job,tab,...s.up].join();
 if(key===deskKey)return;deskKey=key;
 const scroll=$('desk').querySelector('.list')?.scrollTop||0;
 replace('desk','<h2>'+icon('hammer')+'Workshop</h2>'+workshop());
 $('desk').querySelector('.list').scrollTop=scroll;
}
function hud(){
 const b=s.cube,l=b.l,r=s.run,cap=capacity(),e=r?.energy??cap,remaining=r?.tools||toolMax(),f=s.forge;
 if(tool>=0&&(!remaining[tool]||e<toolCost[tool]))tool=-1;
 active=!!r;
 $('controls').hidden=!!b.core;
 $('scene').classList.toggle('core',!!b.core);
 $('field').classList.toggle('orbit',orbitOnly&&!b.core);
 $('orbit').setAttribute('aria-pressed',String(orbitOnly));
 replace('dimensions',b.digOn?button('route',icon('core')+'Core','coreButton'):Array(3).fill(side(b)).join(' × '));
 $('dimensions').title=fmt(b.cells.length)+' blocks';
 replace('wallet',money());
 replace('sound',icon(s.sound?'sound':'mute'));
 replace('mission',tag((s.park?'Replay':boss(l)?'Titan cube':'Cube')+' '+pad(l)+' &nbsp;•&nbsp; '+(b.pact?pacts[b.pact][0]:world(l)[0]))+'<h1>'+title(l)+'</h1>'+
 (b.core?'<div class="objective">Break the core <b>'+fmt(hp(coreIndex(b))-(b.damage[coreIndex(b)]||0))+' HP</b></div>'+meter(hp(coreIndex(b))-(b.damage[coreIndex(b)]||0),hp(coreIndex(b))):
 b.digOn?'<div class="objective">Finish mining <b>'+blocksLeft(b)+' left</b></div>'+meter(b.mined,b.cells.length):
 '<div class="objective">Uncover the core <b>'+b.mined+' / '+b.goal+'</b></div>'+meter(b.mined,b.goal,layerMarks(b))));
 surveyHUD();
 replace('hint',orbitOnly&&!b.core?'Drag to rotate • Tap Rotate again to mine':tool>=0?(tool===0?charges[f.loaded][0]:toolList[tool][1])+' • '+toolCost[tool]+' energy • Tap a block to fire':b.core?(boss(l)?'Aim for the moving star • 3× damage':'Hold the crystal to shatter it'):scanIndex>=0?(b.cells[scanIndex]==='rune'?'Hold the target to dig to the runestone':'Hold the target to mine the block'):b.digOn?'Mine every block or tap Core to finish':r&&r.combo>=10?'Combo ×'+r.combo+' &nbsp; • &nbsp; +'+Math.round(Math.min(5,Math.floor(r.combo/10))*(8+U(9)*5))+'% power'+(r.boost>0?' • Overdrive':''):b.relic>=0?(b.extras.length?1+b.extras.length+' relics':relics[b.relic][0])+' active • Drag to rotate':l>=3&&!b.pending?'Find the gold chest • Drag to rotate':'Hold to mine &nbsp; • &nbsp; Drag to rotate');
 replace('energy',icon('bolt')+'<strong>Energy</strong>'+meter(e,cap)+'<b>'+e+' / '+cap+'</b>');
 $('energy').className=e<cap*.25?'low':'';
 replace('tools',button('forge',pickArt().svg+'<span>Forge</span>','mainPick'+(f.bound.length?' enchanted':'')+(craftReady()?' ready':''))+
  toolList.map(([k,name,l],i)=>button('tool-'+i,(i===0?tntArt(f.loaded).svg:icon(k))+'<span>'+(i===0?charges[f.loaded][0]:name)+'</span>'+(openAt(l)?'<small>'+remaining[i]+'</small>':icon('lock')),tool===i?'armed':openAt(l)?'':'locked',openAt(l)&&(!remaining[i]||e<toolCost[i]))).join('')+button('end',icon('chest')+'<span>End run</span>','end',!r));
 refreshDesk();
 $('nav').querySelector('.work').classList.toggle('ready',research.some((a,i)=>openAt(a[4])&&U(i)<a[3]&&price(i)<=s.coins));
}
function chipPage(){
 return '<p>'+s.slots.length+' / '+socketCount()+' sockets in use. '+(s.run?'End this run to change chips.':'New sockets at cubes 10, 24, 45, 72 and 102. Chips survive ascension.')+'</p>'+chips.map(([name,k,l,desc],i)=>{
  let n=s.chip[i],locked=s.high<l;
  return row(k,name,locked?'Clear cube '+l:desc(n||1),locked?icon('lock'):'<div class="stack">'+button('learn-'+i,n===5?'MAX':cash(costChip(i),'gem'),'cost',n===5||s.shards<costChip(i)||!!s.run)+(n?button('equip-'+i,C(i)?'Remove':'Equip',C(i)?'equipped':'',!!s.run):'')+'</div>',locked?'':rank(n));
 }).join('');
}
const crownLabel=n=>n+' crown'+(n===1?'':'s');
function crownPanel(n,title){
 return '<div class="crowns">'+icon('crown')+'<div><strong>'+title+'</strong><div class="perks">'+
  '<span>+'+crownPower(n)+'% damage</span><span>+'+crownCoins(n)+'% block coins</span><span>+'+n+' energy</span></div></div></div>';
}
function atlasPage(){
 const crowns=crownCount(),completed=s.excavated.filter(l=>l<=CAMPAIGN).length;
 return stats([['This cycle',s.cleared],['Best',s.high],['Stars',s.stars.reduce((a,b)=>a+b,0)+'/'+(CAMPAIGN*3)]])+
 (s.park?button('return','Return to '+title(s.park.l),'major',!!s.run):'')+
 crownPanel(crowns||1,crowns?crownLabel(crowns)+' • Permanent bonuses':'Permanent bonuses per crown')+
 '<p>Mine every block and break the core to earn a crown. Titans give three. Each world pays once, even on replay. You’ve fully mined '+completed+' of '+CAMPAIGN+' campaign worlds.</p><p>'+(s.run?'End the run to replay.':'Select a cleared cube to replay it. Your current dig stays saved.')+'</p>'+
 '<div class="tabs atlas">'+[0,1,2,3].map(i=>button('chapter-'+i,(30*i+1)+'–'+(30*i+30),i===mapChapter?'selected':'')).join('')+'</div>'+
 regions.slice(mapChapter*5,mapChapter*5+5).map(([name],i)=>'<h3>'+name+'</h3><div class="maps">'+Array.from({length:6},(_,j)=>{
  const l=mapChapter*30+i*6+j+1;
  return button('level-'+l,pad(l)+(s.excavated.includes(l)?'<small class="complete">100%</small>':'<small>'+size(l)+'³</small>')+stars(s.stars[l-1]),(l===s.cube.l?'here ':'')+(l>s.cleared?'future':''),!!s.run||l>s.cleared||!!s.park);
 }).join('')+'</div>').join('')+'<p>Earn a star for clearing, one for finishing within 4 runs, and one for mining ore equal to 30% of the goal. Beyond cube 120, tougher worlds keep awarding crowns.</p>';
}
function journalPage(){
 const [job,q]=jobInfo();
 return stats([['Blocks',fmt(s.total)],['Best chain',fmt(s.best)],['Runs',fmt(s.runs)]])+
 '<h3>Contract '+(s.jobs+1)+' • '+job+' &nbsp; '+s.job+'/'+q+'</h3>'+meter(s.job,q)+'<p>Automatically pays '+fmt(Math.round(40*scaleOre(s.cube.l)*(1+.15*U(21))))+' coins and 2 shards. '+s.jobs+' completed.</p>'+
 '<div class="tabs">'+button('section-0','Field guide',section?'':'selected')+button('section-1','Badges '+s.badges.length+'/'+badges.length,section?'selected':'')+'</div>'+
 (section?badges.map(([name,desc,k],i)=>row(k,name,desc,s.badges.includes(i)?icon('star'):cash(5,'gem'))).join(''):
 Object.entries(O).map(([k,[name,,,color,desc]])=>row(k,name,desc,s.seen.includes(k)?'<small>Found</small>':'')).join(''));
}
function risePage(){
 return stats([['Ascensions',s.asc],['Seeds',s.seeds],['Next yield','+'+prestige()]])+
 '<p>Earn a seed every 12 cubes and a bonus seed every 30. Each ascension adds 25% base power, increases block strength by 17% and reshuffles the worlds.</p><p>You keep your crowns, the Guild, Titan pulse, Forge, crew, materials, XP, chips, shards, stars, records and permanent upgrades. Restart at cube 1 with no coins or workshop ranks.</p>'+
 button('confirm',s.run?'End run to ascend':s.park?'Return to frontier first':prestige()?'Ascend for '+prestige()+' seeds':'Clear cube 12 to ascend','major',!!s.run||!!s.park||!prestige())+
 '<h3>Permanent upgrades</h3>'+legacies.map(([name,k,desc],i)=>row(k,name,desc,button('seed-'+i,s.legacy[i]===10?'MAX':'1 seed','cost',!!s.run||!s.seeds||s.legacy[i]===10),rank(s.legacy[i]))).join('');
}
function blocksLeft(b){
 const n=b.cells.length-b.mined;
 return n.toLocaleString('en-US')+' block'+(n===1?'':'s');
}
function routePage(){
 const b=s.cube,runes=unbroken(b).length,reward=crownReward(b.l);
 return '<div class="report">'+icon('core')+tag(title(b.l)+' • Goal reached')+'<h3>'+blocksLeft(b)+' left</h3></div>'+
 meter(b.mined,b.cells.length)+
 (reward?crownPanel(reward,'100% reward • '+crownLabel(reward)):'<p class="complete">Crown reward already earned on this world.</p>')+
 '<p>'+(reward?'Mine every block and break the core for a permanent bonus. ':'Keep mining for extra loot. ')+'Tap <strong>Core</strong> whenever you’re ready.</p>'+
 '<p>Facing the core now removes the remaining blocks'+(runes?', including '+runes+' runestone'+(runes===1?'':'s'):'')+'.</p>'+
 button('digOn',icon('pick')+'Keep mining','major')+button('faceCore',icon('core')+'Face core now','major secondary');
}
function report(){
 const a=summary;
 const unlocks=a.won&&!a.replay?[...research.filter(v=>v[4]===a.l).map(v=>v[0]),...toolList.filter(v=>v[2]===a.l).map(v=>v[1]),...chips.filter(v=>v[2]===a.l&&a.l===s.high).map(v=>v[0]+' chip'),...([10,24,45,72,102].includes(a.l)?['Chip socket']:[]),...(s.high===a.l?[...sigils.filter(v=>v[2]===a.l).map(v=>v[0]+' sigil'),...picks.filter(v=>v[2]===a.l).map(v=>v[0]+' recipe'),...structures.filter(v=>v[1]===a.l).map(v=>v[0]),...charges.filter(v=>v[2]===a.l).map(v=>v[0]+' TNT'),...enchantments.filter(v=>v[2]===a.l).map(v=>v[0])]:[]),...(a.l===6?['Titan pulse']:a.l===1?['Guild pacts']:[]),...(a.l===12?['Ascension']:[])]:[];
 return '<div class="report">'+icon(a.won?'core':'battery')+tag(title(a.l)+' • Run '+s.runs)+(a.won?stars(a.stars):'<p>Your dig is saved. Battery and tools refilled.</p>')+'</div>'+
 (a.crowns?crownPanel(a.crowns,'100% mined • +'+crownLabel(a.crowns))+
  '<p class="crownTotal">Permanent bonus earned • '+crownLabel(crownCount())+' total</p>':
  a.full?'<p class="complete">100% mined • '+(a.won?'Crown reward already earned.':'Break the core to finish.')+'</p>':'')+
 stats([['Blocks',a.blocks],['Coins',cash(a.coins)],['Shards',cash(a.shards,'gem')]])+
 (a.runes?button('guild',icon('rune')+'+'+a.runes+(a.runes===1?' rune':' runes')+' • Visit the Guild','major secondary'):'')+
 lootReport(a)+(craftReady()?'<p class="nextPick">Ready to forge • '+picks[s.forge.tier+1][0]+' pickaxe</p>':'')+(a.jobs?'<p>Contracts paid ×'+a.jobs+'</p>':'')+(a.badgesWon.length?'<p>Badges • '+a.badgesWon.join(', ')+'</p>':'')+
 (a.won&&!a.replay&&a.width<side(s.cube)?'<p>Next cube grows to '+Array(3).fill(side(s.cube)).join(' × ')+' • '+fmt(s.cube.cells.length)+' blocks</p>':'')+
 (unlocks.length?'<p>Unlocked • '+unlocks.join(', ')+'</p>':'')+
 (a.won&&a.l===120?'<p>You shattered all 120 cores. Beyond awaits, or ascend and forge a stronger rig.</p>':'')+
 button('close',a.won?'Mine '+title(s.cube.l):needsRoute(s.cube)?'Choose next step':'Mine again','major')+'<div class="destinations">'+button('forge',pickArt().svg+'Forge','major secondary')+button('work','Workshop','major secondary')+'</div>';
}
function sheetContent(){
 switch(page){
  case 'route':return routePage();
  case 'refund':return '<p>Return all mastery runes to your balance? Your buildings and pact stay in place.</p>'+button('respec','Refund ranks','major')+button('guild','Keep skills','major secondary');
  case 'guild':return guildPage();
  case 'forge':return forgePage();
  case 'relic':return '<p>Add a bonus for every remaining run on '+title(s.cube.l)+'. '+relics.filter((v,i)=>hasRelic(i)).map(v=>v[0]+' active. ').join('')+'</p>'+offers().map(i=>{const [name,k,d]=relics[i];return row(k,name,d,button('choose-'+i,'Take','cost'))}).join('');
  case 'work':return stats([['Power',fmt(power())],['Swings / s',(1/interval()).toFixed(1)],['Critical',Math.round(crit()*100)+'%']])+workshop();
  case 'chips':return chipPage();
  case 'map':return atlasPage();
  case 'journal':return journalPage();
  case 'rise':return risePage();
  case 'confirm':return '<p>Restart at cube 1 and exchange all coins and workshop upgrades for '+prestige()+' permanent seeds? This cannot be undone.</p>'+button('ascend','Ascend now','major')+button('rise','Keep mining','major secondary');
  case 'report':return report();
  case 'settings':return button('sound','Sound effects • '+(s.sound?'On':'Off'),'major secondary')+button('motion','Reduced motion • '+(s.reduced?'On':'Off'),'major secondary')+button('resetView','Center view','major secondary')+button('help','How to play','major secondary')+'<p>'+(storageError?'Saving unavailable.':'Saved automatically on this device.')+' Add Corebreak to your home screen to play offline after the first load.</p>';
  case 'help':return '<h3>Dig to the core</h3><p>Tap a block or hold to keep swinging. Slide while mining to carve a path. Drag to turn around the center. Tap Rotate for a safe way to inspect the cube without mining. Turn it upside down for deposits on the bottom. Pinch, scroll or use + and − to zoom. Tap the percentage to reset. On a keyboard, use arrows and hold Space to mine.</p><p>Each swing costs one energy. Find green voltstone to recharge. When you run out, the holes and partial damage remain. Coins are yours immediately. Use coins in the Workshop or hire helpers in the village.</p><h3>Mine the whole cube</h3><p>When you reach the goal, choose Keep mining to collect the rest. Scan points to remaining blocks once all runestones are gone. Tap Core to finish early, or clear every block and shatter the core for a 100% atlas mark. Each first full clear gives one crown, or three on a Titan. Each crown permanently adds 10% damage, 5% coins from blocks and one base energy. Check Worlds for your totals. Your extra runs still count toward the four-run star.</p><h3>Scan and explore</h3><p>Tap Scan to face a buried runestone, then hold the mint target. Spend runes in the Guild. Pick a pact before starting a new cube for bonus runes. Build village facilities with the materials you find.</p><p>Rock gets harder as you dig deeper. From cube 4, earn a relic at 35% progress. From cube 12, get another at 70%. These stack with the chest bonus. Clear cube 6 to unlock a free pulse every few dozen swings. The Guild’s Pulse tab lets you customize it with sigils starting after cube 24.</p><h3>Forge</h3><p>Mine basalt for your first stone pick. Earn XP by breaking blocks. Spend it on enchantment books and bind them to the pick. The Forge also lets you craft special TNT and recruit villagers. Your whole Forge stays with you when you ascend.</p><h3>Charged tools</h3><p>Select a tool, then tap a block. Charges refill every run. Recharging during a run is limited to 55% of your starting battery plus capacitor bonuses.</p>'+toolList.map(([k,name,l,d],j)=>row(k,name+' • '+toolCost[j]+' energy',d+(l?' Clear cube '+l+' to unlock.':''),'')).join('')+'<h3>Build a rig</h3><p>Mine blue prisms for shards. Unlock chips after cube 1 and equip them between runs. Check the Journal for contracts and ore effects. Ascend after 12 clears for permanent perks.</p>'+button('close','Start digging','major');
 }
}
function show(id,keep=false){
 stop();tool=-1;page=id;hud();
 const names={route:'Core unlocked',guild:'Mining Guild',refund:'Reset mastery?',forge:'Forge',relic:'Relic found!',work:'Workshop',chips:'Chips',map:'World atlas',journal:'Journal',rise:'Ascension',confirm:'Ascend?',help:'How to play',settings:'Settings',report:summary?.won?'Core shattered!':summary?.energy?'Run banked':'Out of energy'};
 const pos=keep?$('sheet').querySelector('article')?.scrollTop:0;
 $('sheet').innerHTML='<div class="head"><h2>'+names[id]+'</h2>'+(id==='relic'?'':button('close','×','close'))+'</div>'+(['work','chips'].includes(id)?'<div class="wallet">'+money()+'</div>':'')+(id==='forge'?'<div class="resources">'+cash(s.coins)+'<b>'+fmt(s.forge.xp)+' XP</b></div><div class="tabs forgeTabs">'+forgeTabs.map((name,i)=>button('bench-'+i,name,i===forgeTab?'selected':'')).join('')+'</div>':'')+(id==='guild'?guildHeader():'')+'<article><div class="sheetBody">'+sheetContent()+'</div></article>';
 if(!modal.open)modal.showModal();
 $('sheet').querySelector('article').scrollTop=pos||0;
}
function closeSheet(){
 if(s.cube.pending)return;
 if(needsRoute(s.cube)){
  if(page!=='route')return show('route');
  // Dismissing the choice always preserves the remaining terrain.
  chooseRoute(false);save();
 }
 modal.close();page='';hud();
}
function stop(){pointer=null;hover=-1;droneTimer=0;fingers.clear();pinch=null;turning=null}
function magnify(value){
 zoom=clamp(value,.7,Math.max(2.5,side(s.cube)/8));dirty=true;
 replace('amount',Math.round(zoom*100)+'%');
}
function defaultView(){
 stop();scanIndex=-1;orbitOnly=false;magnify(1);s.angle=.68;s.pitch=.55;
}
function stepTurn(step){
 const goal=(turning?.goal??s.angle)+step;
 stop();
 if(s.reduced)rotate(goal-s.angle,0);
 else turning={start:s.angle,goal,time:performance.now()};
}
function turnBy(dx,dy){
 const scale=3.5/Math.max(220,Math.min(W,H));
 rotate(-dx*scale*Math.sign(Math.cos(s.pitch)||1),dy*scale);
}
function endRun(won){
 stop();tool=-1;summary=finishRun(won);if(won){defaultView();dirty=true;flakes=[];popups=[];rays=[];play(true,.91)}
 save();show('report');
}
function rotate(a,b){s.angle+=a;s.pitch+=b;dirty=true;soon()}
function changeWorld(){defaultView();dirty=true;flakes=[];popups=[];rays=[];save();closeSheet()}
function action(id){
 const [op,j]=id.split('-'),i=Number(j);
 switch(op){
  case 'route':if(coreReady(s.cube))show('route');return;
  case 'digOn':case 'faceCore':
   if(chooseRoute(op==='faceCore')){
    if(s.cube.core){defaultView();play(true)}
    save();closeSheet();
   }
   return;
  case 'scan':return scan();
  case 'map':mapChapter=Math.min(3,Math.floor((s.cube.l-1)/30));return show('map');
  case 'chapter':mapChapter=i;return show('map');
  case 'guild':case 'gTab':case 'branch':case 'talent':case 'etch':case 'bind':case 'build':case 'pact':case 'refund':case 'respec':return guildAction(op,i);
  case 'forge':forgeTab=0;return show('forge');
  case 'bench':forgeTab=i;return show('forge');
  case 'enchant':case 'reforge':case 'hire':case 'bunk':case 'assign':case 'unbind':case 'pack':case 'bundle':case 'load':{
   const msg=forgeActions(op,i);
   save();show('forge',op!=='reforge');
   if(msg){play(true);toast(msg)}
   return;
  }
  case 'choose':if(choose(i)){
   play(true);save();if(s.cube.pending)return show('relic');
   if(s.run&&s.run.energy<=0)return endRun(false);
   closeSheet();if(!modal.open)toast(relics[i][0]+' active');
  }return;
  case 'close':return closeSheet();
  case 'sound':s.sound=!s.sound;if(s.sound)prepareSound();break;
  case 'motion':s.reduced=!s.reduced;break;
  case 'resetView':return changeWorld();
  case 'left':return stepTurn(Math.PI/4);
  case 'right':return stepTurn(-Math.PI/4);
  case 'center':defaultView();break;
  case 'orbit':stop();tool=-1;orbitOnly=!orbitOnly;break;
  case 'out':return magnify(zoom/1.22);
  case 'in':return magnify(zoom*1.22);
  case 'tab':tab=i;break;
  case 'section':section=i;break;
  case 'buy':if(buy(i))play(true,1.1);break;
  case 'learn':if(learn(i))play(true);break;
  case 'equip':if(!toggleChip(i))return toast('Remove a chip to free a socket');break;
  case 'level':if(replayCube(i))changeWorld();return;
  case 'return':if(s.park&&!s.run){s.cube=s.park;s.park=null;changeWorld()}return;
  case 'ascend':if(ascend()){changeWorld();play(true);show('rise')}return;
  case 'seed':if(invest(i))play(true);break;
  case 'tool':if(!openAt(toolList[i][2]))return toast('Unlock '+toolList[i][1]+' after cube '+toolList[i][2]);orbitOnly=false;tool=tool===i?-1:i;break;
  case 'end':if(s.run)endRun(false);return;
  default:return show(op);
 }
 save();hud();if(modal.open)show(page,op!=='section'&&op!=='tab');
}
document.addEventListener('click',e=>{
 const target=e.target.closest('button[data-act]');if(target&&!target.disabled)action(target.dataset.act);
 if(e.target===modal)closeSheet();
});
modal.addEventListener('cancel',event=>{event.preventDefault();closeSheet()});
function strike(x,y,assist=false,drone=-1){
 const how=drone>=0?3:tool;
 if(dirty&&drone<0)rebuild();
 let i;
 if(drone>=0&&!s.cube.core){
  // All drones share the last projected view. Update the mesh once per frame.
  const start=Math.floor(Math.random()*faces.length);
  for(let j=0;j<faces.length;j++){
   const candidate=faces[(start+j)%faces.length].i;
   if(s.cube.cells[candidate]){i=candidate;break}
  }
  if(i==null)return false;
 }else{
  if(scanIndex>=0&&!s.cube.core){
   const [dx,dy]=beaconOffset();
   if(Math.hypot(cx+dx-x,cy+dy-y)<22){x=cx+dx;y=cy+dy}
  }
  i=pick(x,y,assist);
 }
 if(i<0)return false;
 const weak=s.cube.core&&boss(s.cube.l)&&target&&Math.hypot(x-target.x,y-target.y)<target.w*1.35;
 const result=mine(i,how,Math.random,weak);if(!result)return false;
 if(weak&&how<0)popups.push({x,y:y-25,text:'3×',col:'#8effff',d:.54});
 if(result.runes)toast('+'+result.runes+' Guild rune'+(result.runes>1?'s':''));
 if(result.pulse)popups.push({x,y:y-46,text:'TITAN PULSE',col:'#ffe480',d:.9});
 miningEffects(result,x,y,how);
 particles(result,x,y,how);
 if(drone<0){
  if(how>=0){tool=-1;stop()}
  play(result.shards>0||result.opened,result.broken.length>2?.8:1+Math.random()*.1);
  next=performance.now()+interval()*1000/(s.run.boost>0?2:1);
 }
 if(result.opened){stop();if(!s.cube.pending&&s.run.energy)toast('100% mined! Shatter the core')}
 if(s.cube.pending){play(true);save();show('relic')}
 else if(result.won||s.run.energy<=0)endRun(result.won);
 else if(needsRoute(s.cube)){play(true);save();show('route')}
 else{hud();soon()}
 return true;
}
function pos(e){const rect=field.getBoundingClientRect();return {x:e.clientX-rect.left,y:e.clientY-rect.top}}
field.oncontextmenu=e=>e.preventDefault();
document.addEventListener('pointerdown',prepareSound,{passive:true});
function pinchState(){
 const [a,b]=fingers.values();
 return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(10,Math.hypot(a.x-b.x,a.y-b.y))};
}
field.onwheel=e=>{
 if(s.cube.core||modal.open)return;
 e.preventDefault();magnify(zoom*Math.exp(-clamp(e.deltaY,-200,200)*.0018));
};
field.onpointerdown=e=>{
 if(modal.open||e.button!==0||fingers.size>=2)return;
 turning=null;
 field.setPointerCapture(e.pointerId);
 const {x,y}=pos(e);fingers.set(e.pointerId,{x,y});
 if(fingers.size===2){
  hover=-1;pointer.mode='pinch';pinch=pinchState();return;
 }
 hover=orbitOnly?-1:pick(x,y);
 pointer={x,y,ox:x,oy:y,id:e.pointerId,time:performance.now(),mode:hover<0&&!s.cube.core?'turn':'wait'};
};
field.onpointermove=e=>{
 const {x,y}=pos(e);
 if(!pointer){if(e.pointerType==='mouse'&&!orbitOnly&&!turning)hover=pick(x,y);return}
 if(!fingers.has(e.pointerId))return;
 fingers.set(e.pointerId,{x,y});
 if(pinch){
  const p=pinchState();
  if(!s.cube.core){magnify(zoom*p.d/pinch.d);turnBy(p.x-pinch.x,p.y-pinch.y)}
  pinch=p;return;
 }
 if(pointer.id!==e.pointerId)return;
 const start=pointer.mode==='wait'&&!s.cube.core&&Math.hypot(x-pointer.ox,y-pointer.oy)>7;
 if(start)pointer.mode='turn';
 if(pointer.mode==='turn'){
  turnBy(x-(start?pointer.ox:pointer.x),y-(start?pointer.oy:pointer.y));hover=-1;
 }else hover=pick(x,y);
 pointer.x=x;pointer.y=y;
};
field.onpointerup=e=>{
 if(!fingers.delete(e.pointerId))return;
 if(pinch&&fingers.size){
  const [[id,{x,y}]]=fingers;pinch=null;
  pointer={id,x,y,mode:'turn'};return;
 }
 if(pointer?.mode==='wait'&&(performance.now()>=next||tool>=0))strike(pointer.x,pointer.y);
 stop();
};
field.onpointercancel=stop;
field.onpointerleave=()=>{if(!pointer)hover=-1};
document.addEventListener('keydown',e=>{
 if(modal.open||e.target.closest('button'))return;
 if(e.key.startsWith('Arrow')){e.preventDefault();turning=null;turnBy(e.key==='ArrowRight'?18:e.key==='ArrowLeft'?-18:0,e.key==='ArrowUp'?-18:e.key==='ArrowDown'?18:0)}
 if(e.key==='+'||e.key==='=')magnify(zoom*1.22);
 if(e.key==='-')magnify(zoom/1.22);
 if(e.code==='Space'&&!pointer&&!orbitOnly){prepareSound();e.preventDefault();pointer={x:W/2,y:H/2,mode:'dig',id:-1}}
});
document.addEventListener('keyup',e=>{if(e.code==='Space'&&pointer?.id===-1)stop()});
addEventListener('pagehide',()=>{stop();save()});
addEventListener('blur',stop);
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();save()}});
let lastTime=0;
function tick(now){
 requestAnimationFrame(tick);
 if(modal.open||document.hidden)return;
 const t=now/1000,dt=Math.min(.066,(now-lastTime)/1000);
 if(turning){
  const t=clamp((now-turning.time)/300,0,1);
  rotate(turning.start+(turning.goal-turning.start)*t*t*(3-2*t)-s.angle,0);
  if(t===1)turning=null;
 }
 if(dt<.032&&!pointer&&!dirty&&!popups.length&&!flakes.length)return;
 lastTime=now;
 if(pointer?.mode==='wait'&&now-pointer.time>235)pointer.mode='dig';
 if(pointer?.mode==='dig'){
  if(s.run)s.run.boost=Math.max(0,s.run.boost-dt);
  if(now>=next)strike(pointer.x,pointer.y,true);
  if(s.run&&pointer&&U(16)&&s.cube.pact!==3&&(droneTimer+=dt)>=1.35/((1+.2*U(17))*(1+.35*C(4)))){
   droneTimer=0;
   for(let j=0;j<U(16)&&pointer&&s.run;j++){
    strike(...dronePos(s.reduced?1:t,j),false,j);
   }
  }
 }
 render(t,dt);
}
$('brand').innerHTML=wordmark();$('settings').innerHTML=icon('gear');
$('nav').innerHTML=[['work','hammer','Workshop'],['map','map','Worlds'],['chips','chip','Chips'],['journal','book','Journal'],['rise','rise','Ascend']].map(([id,k,name])=>button(id,icon(k)+name,id)).join('');
function syncSize(){
 if(W!==field.clientWidth||H!==field.clientHeight||ratio!==Math.min(2,devicePixelRatio))resize();
 refreshDesk();
}
hud();syncSize();new ResizeObserver(syncSize).observe(field);
addEventListener('resize',syncSize);
if(s.cube.pending)show('relic');
else if(needsRoute(s.cube))show('route');
requestAnimationFrame(tick);
if(storageError)toast('Storage unavailable • this session only');

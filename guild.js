let guildTab=0,branch=0,scanIndex=-1,mapChapter=0;
sprites.rune='288f90 M6 1h4v2h2v2h2v6h-2v2h-2v2H6v-2H4v-2H2V5h2V3h2z|80ffdb M6 1h4v2h2v2h1v5h-2v2H9v2H7v-2H5v-2H3V5h1V3h2z|165173 M7 3h2v2h2v4H9v2H7V9H5V5h2z|f0fff8 M7 5h2v4H7z';
sprites.scan='89ffe1 M1 1h5v2H3v3H1zm9 0h5v5h-2V3h-3zM1 10h2v3h3v2H1zm12 0h2v5h-5v-2h3z|ffffce M7 4h2v3h3v2H9v3H7V9H4V7h3z';
function guildHeader(){
 return '<div class="resources">'+cash(s.guild.runes,'rune')+(s.guild.runes===1?' rune':' runes')+'<b>'+s.guild.found+(s.guild.found===1?' stone':' stones')+' mined</b></div><div class="tabs forgeTabs">'+
 ['Mastery','Buildings','Pacts','Pulse'].map((n,i)=>button('gTab-'+i,n,guildTab===i?'selected':'')).join('')+'</div>';
}
function guildPage(){
 const g=s.guild,b=s.cube;
 if(guildTab===3)return '<h3>Titan pulse • '+titanCount()+' / 20</h3><p>'+(titanCount()?'Every '+pulsePeriod()+' swings, shatter a '+(pulseRadius()*2+1)+'³ pocket or deal at least '+(10+resonance(3))+'% core damage. Charge carries across runs.':'Break the cube 6 Titan to unlock your pulse.')+' The blast grows on cubes 60 and 108.</p><h3>Pulse sigils</h3><p>Etch a permanent sigil to equip it. Switch between learned sigils between runs. Mastery refunds exclude sigils.</p>'+
 sigils.map(([name,k,l,desc],i)=>{
  const level=g.sigils[i],locked=s.high<l;
  return row(k,name,desc(level||1),locked?tag('Cube '+l):'<div class="stack">'+button('etch-'+i,level===5?'MAX':cash(sigilCost(i),'rune'),'cost',!!s.run||level===5||g.runes<sigilCost(i))+
   (level?button('bind-'+i,g.active===i?'Active':'Equip',g.active===i?'equipped':'',!!s.run||g.active===i):'')+'</div>',locked?'':rank(level));
 }).join('');
 if(guildTab===2)return '<p>Choose a pact before the first swing on a new cube after your first clear. Keep it until the core breaks to earn bonus runes. You can abandon a pact between runs. Completed • '+g.pacts+'</p>'+
 pacts.map(([name,desc,value],i)=>row(['map','hammer','battery','pick'][i],name,desc,button('pact-'+i,i===b.pact?'Active':i?'Accept':'Abandon','cost',i===b.pact||!!s.run||!!i&&(!!b.core||!s.high||!!s.park||!!b.trips||!!b.mined)),i?tag('+'+value+' runes'):'')).join('');
 if(guildTab===1)return '<p>Invest surplus materials in the village. Each building has five ranks and survives ascension. Bonuses are per rank.</p>'+
 structures.map(([name,l,k,,desc],i)=>{
  const max=building(i)===5,price=buildPrice(i);
  return '<div class="recipe">'+row(k,name,desc,button('build-'+i,max?'MAX':building(i)?'Improve':'Build','cost',max||s.high<l||!hasItems(price)),rank(building(i)))+
   (max?'':s.high<l?tag('Clear cube '+l):ingredients(price))+'</div>';
 }).join('');
 return '<div class="paths">'+paths.map(([name,k,color],i)=>button('branch-'+i,icon(k)+name,branch===i?'chosen':'')).join('')+'</div>'+
 '<p>Scan for buried runestones or shatter Titan cores for runes. Each rank adds the bonus shown. Learn two ranks to open the next skill.</p>'+
 '<div class="tree" style="--path:#'+paths[branch][2]+'">'+talents.slice(branch*5,branch*5+5).map(([name,l,desc],j)=>{
  const i=branch*5+j,can=nodeOpen(i),max=skill(i)===5;
  return row(can?['pick','bomb','laser','hammer','arc','coin','book','gem','rune','star','battery','bolt','bomb','core','rise'][i]:'lock',name,
   desc+(!can?'<br><em>'+(s.high<l?'Clear cube '+l:talents[i-1][0]+' II required')+'</em>':''),
   button('talent-'+i,max?'MAX':cash(nodeCost(i),'rune'),'cost',max||!can||g.runes<nodeCost(i)),rank(skill(i)));
 }).join('')+'</div>'+button('refund',s.run?'End run to reset skills':'Refund all skill ranks','major secondary',!!s.run||!g.skills.some(Boolean));
}
function guildAction(op,i){
 switch(op){
  case 'guild':guildTab=0;break;
  case 'gTab':guildTab=i;break;
  case 'branch':branch=i;break;
  case 'talent':if(buySkill(i))play(true);break;
  case 'build':if(construct(i))play(true);break;
  case 'pact':if(takePact(i))play(true);break;
  case 'etch':if(etch(i))play(true);break;
  case 'bind':if(bindSigil(i))play(true);break;
  case 'refund':return show('refund');
  case 'respec':if(respec())play(true);break;
 }
 save();show('guild',['talent','build','pact','etch','bind'].includes(op));
}
function surveyHUD(){
 const b=s.cube;
 if(!b.cells[scanIndex]||b.core)scanIndex=-1;
 const count=unbroken(b).length;
 replace('scan',icon('scan')+(b.digOn&&!count?'Find block':'Scan '+count));
 $('scan').classList.toggle('lit',scanIndex>=0);
 replace('guild',icon('rune')+'Guild '+fmt(s.guild.runes));
 replace('pulse',titanCount()?'Pulse '+(b.charge||0)+'/'+pulsePeriod():'');
}
function scan(){
 const b=s.cube,i=unbroken(b)[0]??(b.digOn?onSurface().at(-1):null);
 if(i==null)return toast(b.stones.length?'All runestones collected':'Runestones arrive on the next cube');
 stop();orbitOnly=false;tool=-1;
 if(scanIndex===i&&Math.hypot(...beaconOffset())<2){scanIndex=-1;hud();return}
 scanIndex=i;
 const n=side(b),[x,y,z]=coords(i,n).map(v=>v-(n-1)/2);
 s.angle=Math.atan2(x,z);s.pitch=Math.atan2(y,Math.hypot(x,z));
 dirty=true;hud();save();
}
function beaconOffset(){
 const n=side(s.cube),p=project(coords(scanIndex,n).map(v=>v-(n-1)/2));
 return [p.x-cx,p.y-cy];
}
function drawBeacon(t){
 if(scanIndex<0)return;
 const [x,y]=beaconOffset(),w=17+2*Math.sin(t*4);
 g.save();g.translate(cx+x,cy+y);
 g.lineWidth=3;g.shadowBlur=4;g.shadowColor='#08132e';g.strokeStyle='#86ffde';
 for(let j=0;j<4;j++){
  g.beginPath();g.moveTo(-w+9,-w);g.lineTo(-w,-w);g.lineTo(-w,-w+9);g.stroke();
  g.rotate(Math.PI/2);
 }
 g.fillStyle='#102439';g.fillRect(-44,-44,88,18);
 g.fillStyle='#96ffdf';g.fillRect(-2,-2,4,4);
 g.font='bold 11px Mono,monospace';g.textAlign='center';g.fillText(s.cube.cells[scanIndex]==='rune'?'RUNESTONE':'BLOCK',0,-31);
 g.restore();
}

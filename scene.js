// A low-resolution landscape behind a separately projected, pickable voxel mesh.
const $=id=>document.getElementById(id);
const sky=$('sky'),field=$('field'),g=field.getContext('2d');
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const tint=(color,k)=>'#'+color.match(/../g).map(c=>clamp(Math.round(parseInt(c,16)*k),0,255).toString(16).padStart(2,'0')).join('');
let W,H,unit,cx,cy,ratio,faces=[],dirty=true,skyLevel,hover=-1,flakes=[],popups=[],rays=[],shake=0;
function landscape(){
 const w=sky.width=Math.ceil(sky.clientWidth/3),h=sky.height=Math.ceil(sky.clientHeight/3);
 const c=sky.getContext('2d'),b=s.cube.l,reg=world(b),r=rnd(326+region(b)),grad=c.createLinearGradient(0,0,0,h*.81);
 for(const [t,k] of [[0,'#0b1130'],[.38,'#'+reg[4]],[.65,region(b)?'#'+reg[5]:'#9868ba'],[.79,'#'+reg[5]],[.96,'#'+reg[6]]])grad.addColorStop(t,k);
 const rect=(x,y,a,d,col)=>{c.fillStyle=col;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(a),Math.ceil(d))};
 rect(0,0,w,h,grad);
 for(let i=0;i<w*h/155;i++){
  const x=r()*w,y=r()*h*.55;
  if(y<h*.24&&Math.abs(x-w/2)<54)continue;
  c.globalAlpha=.17+r()*.64;
  rect(x,y,1,1,'#fffee8');
  if(r()<.048){c.globalAlpha*=.55;rect(x-1,y,3,1,'#fff');rect(x,y-1,1,3,'#fff')}
 }
 c.globalAlpha=1;
 const sx=w*.8,sy=h*.592,R=Math.round(Math.min(w,h)*.06);
 const glow=c.createRadialGradient(sx,sy,0,sx,sy,R*4);
 glow.addColorStop(0,'#ffeba2c0');glow.addColorStop(1,'#ffb04500');rect(0,0,w,h,glow);
 for(let j=-R;j<=R;j++){let span=Math.round(Math.sqrt(R*R-j*j));rect(sx-span,sy+j,span*2+1,1,'#fff6bf')}
 for(let i=0;i<w/8;i++){
  const x=r()*w,y=h*(.38+r()*.32),a=3+r()*w*.13;
  c.globalAlpha=.11+r()*.3;
  rect(x,y,a,1,'#fff1bd');
  for(let j=0;j<5;j++)rect(x+a*.6*r(),y,a*(.16+.3*r()),-r()*6,'#ffb4c1');
 }
 c.globalAlpha=1;
 for(let k=0;k<5;k++){
  const col=['#885389','#614387','#393269','#202048','#0f122c'][k];
  let noise=0;
  for(let x=0;x<w;x++){
   noise=noise*.94+(r()-.5)*2.5;
   const z=x/w,edge=(2*z-1)**4;
   const y=Math.floor(h*(.69+.061*k-.13*edge+.038*Math.sin(z*14+4*k)+.022*Math.sin(z*32+4*k))+noise);
   rect(x,y,1,h,col);
   if(k>1&&r()<.21){
    const ht=Math.floor((.014+r()*.065)*h*(k-1)*.55);
    rect(x,y-ht,1,ht+3,col);
    for(let j=1;j<ht;j+=2){const a=Math.round(j*(.15+r()*.19));rect(x-a,y-ht+j,1+2*a,3,col)}
   }
  }
 }
 skyLevel=b;
}
const atlas=new Map();
function texture(type,top,light,variant,grass){
 const reg=world(s.cube.l),key=[type,top,light,variant,grass,reg[0]].join();
 if(atlas.has(key))return atlas.get(key);
 const t=canvas(16,16),c=t.getContext('2d'),r=rnd(701*variant+54);
 const soil=type==='turf',base=soil?(grass&&top?reg[2]:region(s.cube.l)===0?'9f603f':reg[3]):region(s.cube.l)===0?'77748d':reg[3];
 function box(x,y,w,h,col,v=1){c.fillStyle=tint(col,v*light);c.fillRect(x,y,w,h)}
 box(0,0,16,16,base);
 for(let j=0;j<40;j++)box(Math.floor(r()*16),Math.floor(r()*16),1+Math.floor(r()*5),1+Math.floor(r()*3),base,.72+r()*.55);
 if(grass&&!top){
  for(let x=0;x<16;x+=2){
   let d=4+Math.floor(r()*4);
   box(x,0,2,d+1,'492732');box(x,0,2,d,reg[2],.68);box(x,0,2,d-2,reg[2],.88+r()*.27);
  }
 }
 if(!soil&&type!=='rock'){
  const col=O[type][3];
  if(type==='rune'){
   box(1,1,14,14,'10526a');box(2,2,12,12,'18253e');
   for(let j=0;j<=4;j++)for(const a of [-1,1])for(const d of [-1,1])box(7+a*j,7+d*(4-j),2,2,col,1.22);
   box(7,6,2,4,'edfff9',1.4);
  }else if(type==='relic'){
   box(1,2,14,12,'402336');box(2,3,12,10,'ffb424',1.3);box(3,4,10,8,'b2692c');
   box(4,4,2,8,'ffcb54');box(10,4,2,8,'ffcb54');box(1,7,14,2,'4b2737');box(7,7,2,4,'fff4b5',1.4);
  }else if(['cell','powder','vault','void'].includes(type)){
   box(2,2,12,12,'29243b');box(3,3,10,10,col,.55);box(4,4,8,8,col);
   if(type==='cell'){box(8,4,2,3,'ffffce');box(6,7,4,2,'ffffce');box(6,9,2,3,'ffffce')}
   else{box(3,7,10,2,'3b2545');box(7,3,2,10,'3b2545');box(6,6,4,4,'fff2a0')}
  }else{
   for(const [x,y,a] of [[2,3,4],[9,2,3],[7,8,6],[2,11,3]]){
    let i=(variant%2?15-x-a:x),j=y+Math.floor(r()*3)-1;
    box(i-1,j,a+2,a+1,'3a3149');box(i,j-1,a,a+3,'443457');
    box(i,j,a,a,col,.73);box(i,j,a-1,a-1,col,1.19);box(i,j,a-1,1,'fff9c1',1.35);box(i,j,1,a-2,col,1.55);
   }
  }
 }
 c.fillStyle='#1b132535';c.fillRect(0,15,16,1);c.fillRect(15,0,1,16);
 c.fillStyle='#ffffff1a';c.fillRect(0,0,16,1);c.fillRect(0,0,1,16);
 atlas.set(key,t);return t;
}
function sparkle(x,y,col,w){
 g.fillStyle=col;g.fillRect(x-w,y-w*.2,2*w,.4*w);g.fillRect(x-w*.2,y-w,.4*w,2*w);g.fillRect(x-w*.5,y-w*.5,w,w);
}
let target;
function crystal(t){
 const r=Math.min(W,H)*.22,x=cx,y=cy+(s.reduced?0:Math.sin(t*2)*6);
 const gl=g.createRadialGradient(x,y,0,x,y,r*2.2);gl.addColorStop(0,'#fffdb7');gl.addColorStop(.4,'#ffae3db0');gl.addColorStop(1,'#ff8a0000');g.fillStyle=gl;g.fillRect(0,0,W,H);
 for(let j=0;j<7;j++){
  const a=Math.PI*2*j/7+t*.7,b=a+Math.PI*2/7;
  if(Math.sin(a)+Math.sin(b)<0)continue;
  for(const k of [-1,1]){
   g.beginPath();g.moveTo(x,y+k*r*1.25);g.lineTo(x+r*.77*Math.cos(a),y+r*.22*Math.sin(a));g.lineTo(x+r*.77*Math.cos(b),y+r*.22*Math.sin(b));
   g.closePath();g.strokeStyle='#fff4b0';g.fillStyle=tint(k<0?'ffcc48':'ff7732',1+.35*Math.cos(a));g.fill();g.stroke();
  }
 }
 sparkle(x-r*.22,y-r*.4,'#fff',r*.18);
 if(boss(s.cube.l)){
  const tx=x+Math.sin(t*1.55)*r*.43,ty=y+Math.cos(t*2)*r*.52,w=Math.max(15,.24*r);
  target={x:tx,y:ty,w};
  g.fillStyle='#281c50';g.fillRect(tx-w,ty-w,2*w,2*w);
  g.strokeStyle='#fff8da';g.lineWidth=3;g.strokeRect(tx-w,ty-w,2*w,2*w);sparkle(tx,ty,'#8effff',w*.75);
 }
}
function particles(b,x,y,tool){
 if(!s.reduced){
  for(const [i,k] of b.broken.slice(0,18)){
   const f=faceById[i];
   for(let j=0;j<6;j++)flakes.push({x:f?.x??x,y:f?.y??y,color:tint(O[k][3],.72+Math.random()*.68),vx:Math.random()*280-140,vy:-Math.random()*230,d:.45+Math.random()*.25,w:3+Math.random()*5});
  }
  if(tool>=0||b.broken.length>5)shake=tool===3?0:5;
  if(tool>0)for(const i of b.hits.slice(0,20)){
   const f=faceById[i];if(f)rays.push({x,y,X:f.x,Y:f.y,d:.16});
  }
 }
 let msg=b.critical?'CRIT!  ':'';
 if(b.broken.length>1)msg+=b.broken.length+'×  ';
 msg+=b.shards?'+'+b.shards+' shard'+(b.shards>1?'s':''):b.coins?'+'+fmt(b.coins):'';
 if(msg)popups.push({x:clamp(x,65,W-65),y:Math.max(y-19,62),text:msg,col:b.shards?'#75faff':'#ffe578',d:.8});
 invalidateBlocks(b);
}
function render(t,dt){
 if(dirty)rebuild();
 g.setTransform(ratio,0,0,ratio,0,0);g.clearRect(0,0,W,H);
 if(s.reduced)t=1;
 if(shake>0){g.translate(shake*(Math.random()-.5),shake*(Math.random()-.5));shake=Math.max(0,shake-40*dt)}
 if(s.cube.core)crystal(t);
 else{
  paintTerrain();drawBeacon(t);
  let glints=0;
  for(const {i,k,x,y} of faces){
   if(glints===5)break;
   if(k!=='gold'&&k!=='gem'&&k!=='relic'&&k!=='rune')continue;
   const b=Math.sin(t*2+i*7);
   if(b>.965&&rayPick(x,y)===i){glints++;sparkle(x,y,'#fffde1',unit*(b-.965)*4)}
  }
 }
 for(let j=0;j<U(16)&&s.cube.pact!==3;j++){const [x,y]=dronePos(t,j);g.fillStyle='#222040';g.fillRect(x-11,y-6,22,12);g.fillStyle='#ffda56';g.fillRect(x-7,y-10,14,6);g.fillStyle='#8ef7ff';g.fillRect(x-6,y-2,12,4);g.fillRect(x-9,y+7,4,4);g.fillRect(x+5,y+7,4,4)}
 paintEquipment(t);
 rays=rays.filter(a=>(a.d-=dt)>0);for(const a of rays){g.beginPath();g.moveTo(a.x,a.y);g.lineTo(a.X,a.Y);g.strokeStyle='#70fffd';g.lineWidth=3;g.stroke()}
 flakes=flakes.filter(a=>(a.d-=dt)>0);for(const a of flakes){a.vy+=620*dt;a.x+=a.vx*dt;a.y+=a.vy*dt;g.fillStyle=a.color;g.fillRect(a.x,a.y,a.w,a.w)}
 popups=popups.filter(a=>(a.d-=dt)>0);for(const a of popups){g.globalAlpha=Math.min(1,a.d*4);a.y-=dt*58;g.textAlign='center';g.font='bold 18px Mono,monospace';g.lineWidth=4;g.strokeStyle='#17122b';g.strokeText(a.text,a.x,a.y);g.fillStyle=a.col;g.fillText(a.text,a.x,a.y)}g.globalAlpha=1;
}
function dronePos(t,j){const a=t*.95+j*2*Math.PI/U(16);return [cx+Math.cos(a)*Math.min(W*.44,H*.46),cy+Math.sin(a)*H*.36]}
function resize(){
 W=field.clientWidth;H=field.clientHeight;ratio=Math.min(2,devicePixelRatio);
 field.width=Math.round(W*ratio);field.height=Math.round(H*ratio);const resolution=glRenderer?ratio:Math.min(1,640/Math.max(W,H));
 terrain.width=Math.round(W*resolution);terrain.height=Math.round(H*resolution);dirty=true;landscape();render(performance.now()/1000,0);
}

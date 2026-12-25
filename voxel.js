// A perspective camera looking at the origin. One set of world-space quads drives
// depth-tested rendering, ore glints and exact pointer rays, including tunnels.
let terrain=$('terrain');
const axes=[[2,1],[0,2],[0,1]],corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
let zoom=1,camera,geometry,uploaded,marked=-1,renderDirty=true,glRenderer;
function orbitCamera(n){
 const ca=Math.cos(s.angle),sa=Math.sin(s.angle),cp=Math.cos(s.pitch),sp=Math.sin(s.pitch);
 const forward=[sa*cp,sp,ca*cp],right=[ca,0,-sa],down=[sp*sa,-cp,sp*ca];
 const distance=2.34*n;
 // Constant scale throughout a turn. Keep the pivot fixed even after excavation.
 const growthFactor=Math.min(1.1,.94+(n-7)*.017);
 unit=Math.min(W*.576,H*.48,500)*growthFactor*zoom/n;
 cx=W/2;cy=H*.49;
 camera={forward,right,down,distance,focal:unit*distance,eye:forward.map(v=>v*distance)};
}
function project(p){
 const c=camera,k=c.focal/(c.distance-dot(c.forward,p));
 return {x:cx+k*dot(c.right,p),y:cy+k*dot(c.down,p)};
}
function rayPick(x,y){
 const {forward,right,down,eye,focal}=camera;
 const u=(x-cx)/focal,v=(y-cy)/focal;
 const dir=forward.map((q,j)=>u*right[j]+v*down[j]-q);
 // Walk the ray through the grid. Only the thin band above the surface
 // needs individual face intersections for the non-cubic garden props.
 const {b,groups}=geometry,n=side(b),origin=eye.map(q=>q+n/2);
 let near=0,far=Infinity;
 const lo=[-1,0,-1],hi=[n+1,n+2,n+1];
 for(let j=0;j<3;j++){
  if(Math.abs(dir[j])<1e-12){
   if(origin[j]<lo[j]||origin[j]>=hi[j])return -1;
   continue;
  }
  const a=(lo[j]-origin[j])/dir[j],d=(hi[j]-origin[j])/dir[j];
  near=Math.max(near,Math.min(a,d));far=Math.min(far,Math.max(a,d));
 }
 if(near>=far)return -1;
 const cell=origin.map((o,j)=>Math.floor(o+(near+1e-8)*dir[j]));
 const step=dir.map(Math.sign),delta=dir.map(v=>Math.abs(1/v));
 const next=cell.map((q,j)=>step[j]?(q+(step[j]>0?1:0)-origin[j])/dir[j]:Infinity);
 let nearest=Infinity,answer=-1;
 while(near<far-1e-9){
  const [x,y,z]=cell;
  if(y>=n){
   for(let u=Math.max(0,x-1);u<=Math.min(n-1,x+1);u++)
    for(let v=Math.max(0,z-1);v<=Math.min(n-1,z+1);v++){
     const root=idx(u,n-1,v,n);
     if(b.cells[root]!=='turf')continue;
     for(const f of groups[root]||[]){
      const {j,sign,p,a,b:d,du,dv}=f;
      if(du===.5&&dv===.5||sign*dir[j]>=0)continue;
      const t=(p[j]-eye[j])/dir[j];
      if(t<=0||t>=nearest||Math.abs(eye[a]+t*dir[a]-p[a])>du+1e-7||Math.abs(eye[d]+t*dir[d]-p[d])>dv+1e-7)continue;
      nearest=t;answer=root;
     }
    }
  }else if(x>=0&&x<n&&z>=0&&z<n&&y>=0){
   const i=idx(x,y,z,n);
   if(b.cells[i])return nearest<near?answer:i;
  }
  near=Math.min(...next);
  if(nearest<near)break;
  // At an edge or corner, enter the touching cells one axis at a time.
  // A diagonal step could select a sealed block behind two missing corners.
  const axis=next.indexOf(near);
  cell[axis]+=step[axis];next[axis]+=delta[axis];
 }
 return answer;
}
function pick(x,y,assist=false){
 if(dirty)rebuild();
 if(s.cube.core)return assist||Math.hypot(x-cx,y-cy)<Math.min(W,H)*.3?coreIndex(s.cube):-1;
 const i=rayPick(x,y);
 if(i>=0||!assist||x<0||x>W||y<0||y>H)return i;
 // Continue a held stroke along the closest visible rim of a hole.
 let best=-1,dist=Infinity;
 for(const f of faces){
  const d=(f.x-x)**2+(f.y-y)**2;
  if(d<dist){const hit=rayPick(f.x,f.y);if(hit>=0){dist=d;best=hit}}
 }
 return best;
}
function invalidateBlocks(result){
 dirty=true;
 if(!geometry||geometry.b!==s.cube||s.cube.core)return;
 const n=side(s.cube);
 for(const i of result.hits)geometry.changed.add(i);
 for(const [i] of result.broken){
  for(const j of nearby(i,n))geometry.changed.add(j);
 }
}
function makeGeometry(b){
 const n=side(b),m=(n-1)/2;
 const quads=[],tiles=new Map(),sheet=canvas(512,512),ctx=sheet.getContext('2d');
 const groups=[],changed=new Set();
 let data=new Float32Array(48*1024);
 const mesh={quads,groups,changed,sheet,b,update,data:null,tileCount:0};
 function tile(tex,cracks=0){
  let choices=tiles.get(tex);
  if(!choices){choices=[];tiles.set(tex,choices)}
  if(choices[cracks]!=null)return choices[cracks];
  const id=mesh.tileCount++,x=id%32*16,y=Math.floor(id/32)*16;
  choices[cracks]=id;
  if(typeof tex==='string'){ctx.fillStyle=tex;ctx.fillRect(x,y,16,16)}
  else ctx.drawImage(tex,x,y);
  if(cracks){
   ctx.strokeStyle='#25152d';ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(x+2,y);ctx.lineTo(x+9,y+6);ctx.lineTo(x+6,y+10);ctx.lineTo(x+11,y+16);
   if(cracks===2){ctx.moveTo(x+6,y+10);ctx.lineTo(x+14,y+7);ctx.lineTo(x+16,y+2);ctx.moveTo(x+6,y+10);ctx.lineTo(x,y+13)}
   ctx.stroke();
  }
  return id;
 }

 function quad(i,j,sign,pos,dims,id,shade,ao){
  const [a,d]=axes[j],p=pos.slice();
  p[j]+=sign*dims[j]/2;
  const f={i,j,sign,p,a,b:d,du:dims[a]/2,dv:dims[d]/2,id,shade,ao,slot:quads.length};
  quads.push(f);
  (groups[i]??=[]).push(f);
  packQuad(f);
 }
 // Trees and mineral spires consist of solid boxes rooted in a particular block.
 function garden(i,x,z){
  const [u,,v]=coords(i,n),r=rnd(i*1471),reg=world(b.l);
  const tree=(u===1&&v===1)||(u===n-2&&v===1)||(u===1&&v===n-3)||(n>9&&u%5===2&&v%5===2);
  const leaf=region(b.l)===0?'43ad59':reg[2],h=.88+r()*.21;
  function box(y,w,height,color,dx=0,dz=0,depth=w){
   const dims=[w,height*h,depth],pos=[x+dx,n/2+(y+height/2)*h,z+dz],id=tile(color);
   for(let j=0;j<3;j++)for(const sign of [-1,1])quad(i,j,sign,pos,dims,id,1,null);
  }
  if(tree){
   if(reg[7]==='pine'){
    box(0,.23,.71,'#9a593e');
    box(.44,1.02,.42,tint(leaf,.81));
    box(.85,.76,.4,tint(leaf,1.05));
    box(1.24,.45,.34,tint(leaf,1.24));
    box(1.57,.21,.18,tint(reg[2],1.06));
   }else if(reg[7]==='cap'){
    box(0,.27,.78,'#ffe4aa');box(.75,1.12,.28,tint(leaf,.86));box(1,.77,.25,'#'+leaf);
    box(1.24,.16,.04,'#fff6dd',.17,-.19);
   }else if(reg[7]==='cactus'){
    box(0,.31,1.43,'#54b479');box(.53,.94,.22,'#499762',0,0,.23);
    box(.73,.19,.34,'#6ec466',-.37);box(.73,.19,.2,'#6ec466',.37);
   }else{
    box(0,.41,1.27,'#'+leaf);box(1.26,.23,.24,tint(leaf,1.3));box(0,.22,.69,tint(leaf,.85),.31,.18);
   }
  }else if(r()<.39){
   box(0,.08,.21,tint(leaf,.76),-.09);box(0,.1,.14,'#'+leaf,.09);
   if(r()<.4)box(.2,.16,.12,r()<.5?'#ff6251':'#fff293',-.09);
  }
 }
 const stride=[1,n,n*n];
 function solid(x,y,z){return x>=0&&y>=0&&z>=0&&x<n&&y<n&&z<n&&b.cells[idx(x,y,z,n)]}
 function insert(i){
  const k=b.cells[i];if(!k)return;
  const xyz=coords(i,n),pos=xyz.map(q=>q-m),grass=k==='turf'&&xyz[1]===n-1;
  const cracks=b.damage[i]?(b.damage[i]/hp(i)>.38?2:1):0;
  for(let j=0;j<3;j++)for(const sign of [-1,1]){
   const q=xyz[j]+sign,inside=q>=0&&q<n;
   if(inside&&b.cells[i+sign*stride[j]])continue;
   const top=j===1&&sign>0,[a,d]=axes[j];
   const id=tile(texture(k,top,1,i%6,grass),cracks);
   // Darken the corners of newly opened cavities where neighboring blocks occlude light.
   const ao=inside?corners.map(([u,v])=>{
    const t=xyz.slice();t[j]=q;t[a]+=u;const A=!!solid(...t);t[d]-=v;
    const B=!!solid(...t);t[a]-=u;const C=!!solid(...t);
    return 1-.13*(A+C+(A&&C||B));
   }):null;
   quad(i,j,sign,pos,[1,1,1],id,inside?.87:1,ao);
  }
  if(grass)garden(i,pos[0],pos[2]);
 }
 // Interleaved position, atlas UV, oriented face, corner light and block id.
 function packQuad(f){
  let t=48*f.slot;
  if(t>=data.length){
   const bigger=new Float32Array(data.length*2);
   bigger.set(data);data=bigger;
  }
  const x=(f.id%32)*16+8,y=Math.floor(f.id/32)*16+8;
  for(const corner of [0,1,2,0,2,3]){
   const [u,v]=corners[corner];
   data[t]=f.p[0];data[t+1]=f.p[1];data[t+2]=f.p[2];
   data[t+f.a]+=u*f.du;data[t+f.b]-=v*f.dv;
   data[t+3]=(x+7.98*u)/512;data[t+4]=(y+7.98*v)/512;
   data[t+5]=f.j*2+(f.sign>0?1:0);
   data[t+6]=f.shade*(f.ao?.[corner]??1);data[t+7]=f.i;
   t+=8;
  }
 }
 // Compact the buffer by moving the last face into each removed slot.
 // A hit only changes the block itself and its immediate neighbors.
 function update(){
  for(const i of changed){
   if(!groups[i])continue;
   for(const f of groups[i]){
    const last=quads.pop();
    if(f!==last){
     data.copyWithin(f.slot*48,last.slot*48,last.slot*48+48);
     last.slot=f.slot;quads[f.slot]=last;
    }
   }
   groups[i].length=0;
  }
  for(const i of changed)insert(i);
  changed.clear();
  mesh.data=data.subarray(0,48*quads.length);
  uploaded=null;
 }
 for(let i=0;i<b.cells.length;i++)insert(i);
 update();
 return mesh;
}
let faceById=[];
function rebuild(){
 dirty=false;renderDirty=true;
 const b=s.cube;
 if(skyLevel!==b.l)landscape();
 orbitCamera(side(b));
 faces=[];faceById=[];
 if(b.core){terrain.hidden=true;return}
 terrain.hidden=false;
 if(geometry?.b!==b)geometry=makeGeometry(b);
 else if(geometry.changed.size)geometry.update();
 for(const f of geometry.quads){
  if(f.du!==.5||f.dv!==.5||f.sign*(camera.eye[f.j]-f.p[f.j])<=0)continue;
  const {x,y}=project(f.p);
  const face={x,y,i:f.i,k:b.cells[f.i]};
  faces.push(face);faceById[f.i]??=face;
 }
}
function sunlight(){
 const values=[];
 for(let j=0;j<3;j++)for(const sign of [-1,1]){
  // Upper left key light, cool ambient fill, soft rim on the underside.
  values.push(.76+sign*(camera.forward[j]*.095-camera.right[j]*.22-camera.down[j]*.21+(j===1?.085:0)));
 }
 return values;
}
function initGL(){
 const gl=terrain.getContext('webgl',{alpha:true,antialias:true,depth:true});
 if(!gl)return null;
 const program=gl.createProgram();
 function compile(type,src){
  const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
  gl.attachShader(program,shader);gl.deleteShader(shader);
 }
 compile(gl.VERTEX_SHADER,`
  attribute vec3 pos,material;
  attribute vec2 uv;
  uniform vec3 right,down,forward;
  uniform vec4 lens;
  uniform float light[6],hover;
  varying vec2 coord,origin;
  varying float brightness,selected;
  void main(){
   float depth=lens.z-dot(pos,forward);
   gl_Position=vec4(dot(pos,right)*lens.x,-dot(pos,down)*lens.y+lens.w*depth,depth-2.,depth);
   coord=uv;origin=floor(uv*32.)/32.;
   brightness=material.y*light[int(material.x)];
   selected=step(abs(material.z-hover),.1);
  }`);
 compile(gl.FRAGMENT_SHADER,`
  precision mediump float;
  uniform sampler2D atlas;
  varying vec2 coord,origin;
  varying float brightness,selected;
  void main(){
   vec2 safe=clamp(coord,origin+vec2(.5/512.),origin+vec2(15.5/512.));
   vec3 c=texture2D(atlas,safe).rgb*brightness;
   vec2 edge=abs(fract(coord*32.)-.5);
   float amount=selected*(.18+.72*step(.45,max(edge.x,edge.y)));
   gl_FragColor=vec4(mix(c,vec3(1.,.98,.73),amount),1.);
  }`);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
 const buffer=gl.createBuffer(),tex=gl.createTexture();
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
 for(const [name,count,offset] of [['pos',3,0],['uv',2,3],['material',3,5]]){
  const loc=gl.getAttribLocation(program,name);
  gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,count,gl.FLOAT,false,32,offset*4);
 }
 gl.bindTexture(gl.TEXTURE_2D,tex);
 for(const p of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST);
 const loc=name=>gl.getUniformLocation(program,name);
 let previousSheet,tilesUploaded;
 const uniforms=['right','down','forward','lens','light[0]','hover'].map(loc);
 return ()=>{
  if(uploaded!==geometry){
   gl.bufferData(gl.ARRAY_BUFFER,geometry.data,gl.DYNAMIC_DRAW);
   if(previousSheet!==geometry.sheet||tilesUploaded!==geometry.tileCount){
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,geometry.sheet);
    previousSheet=geometry.sheet;tilesUploaded=geometry.tileCount;
   }
   uploaded=geometry;
  }
  gl.viewport(0,0,terrain.width,terrain.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const {right,down,forward,focal,distance}=camera;
  gl.uniform3fv(uniforms[0],right);gl.uniform3fv(uniforms[1],down);gl.uniform3fv(uniforms[2],forward);
  gl.uniform4f(uniforms[3],2*focal/W,2*focal/H,distance,1-2*cy/H);
  gl.uniform1fv(uniforms[4],sunlight());gl.uniform1f(uniforms[5],hover);
  gl.drawArrays(gl.TRIANGLES,0,geometry.data.length/8);
 };
}
// Devices without WebGL use the same perspective triangles and a software depth buffer.
let software,depthBuffer,frame;
function rasterize(){
 const w=terrain.width,h=terrain.height,ctx=terrain.getContext('2d');
 if(frame?.width!==w||frame?.height!==h){
  frame=ctx.createImageData(w,h);depthBuffer=new Float32Array(w*h);
 }
 if(software?.mesh!==geometry||software.count!==geometry.tileCount){
  software={mesh:geometry,count:geometry.tileCount,texels:geometry.sheet.getContext('2d').getImageData(0,0,512,512).data};
 }
 const dst=frame.data,tex=software.texels,src=geometry.data,light=sunlight();
 dst.fill(0);depthBuffer.fill(0);
 const {right,down,forward,distance,focal,eye}=camera;
 function vertex(i){
  const x=src[i],y=src[i+1],z=src[i+2];
  const q=1/(distance-x*forward[0]-y*forward[1]-z*forward[2]);
  return [(cx+focal*q*(x*right[0]+y*right[1]+z*right[2]))*w/W-.5,
          (cy+focal*q*(x*down[0]+y*down[1]+z*down[2]))*h/H-.5,
          q,src[i+3]*512*q,src[i+4]*512*q,src[i+6]*q];
 }
 function triangle(a,b,c,shade,highlight){
  const l=Math.max(0,Math.ceil(Math.min(a[0],b[0],c[0]))),r=Math.min(w-1,Math.floor(Math.max(a[0],b[0],c[0])));
  const t=Math.max(0,Math.ceil(Math.min(a[1],b[1],c[1]))),bottom=Math.min(h-1,Math.floor(Math.max(a[1],b[1],c[1])));
  const dx=b[0]-a[0],dy=b[1]-a[1],ex=c[0]-a[0],ey=c[1]-a[1],det=dx*ey-ex*dy;
  if(Math.abs(det)<.0001)return;
  for(let y=t;y<=bottom;y++)for(let x=l;x<=r;x++){
   const u=((x-a[0])*ey-(y-a[1])*ex)/det,v=((y-a[1])*dx-(x-a[0])*dy)/det,k=1-u-v;
   if(Math.min(u,v,k)<-1e-6)continue;
   const q=a[2]*k+b[2]*u+c[2]*v,i=x+w*y;
   if(q<=depthBuffer[i])continue;
   depthBuffer[i]=q;
   const U=(a[3]*k+b[3]*u+c[3]*v)/q,V=(a[4]*k+b[4]*u+c[4]*v)/q;
   const j=((U|0)+(V|0)*512)*4;
   const aLight=highlight?(Math.max(Math.abs(U%16-8),Math.abs(V%16-8))>7.2?.9:.18):0;
   const f=shade*(a[5]*k+b[5]*u+c[5]*v)/q*(1-aLight);
   dst[i*4]=tex[j]*f+255*aLight;dst[i*4+1]=tex[j+1]*f+250*aLight;dst[i*4+2]=tex[j+2]*f+186*aLight;dst[i*4+3]=255;
  }
 }
 let offset=0;
 for(const f of geometry.quads){
  if(f.sign*(eye[f.j]-f.p[f.j])>0){
   const a=vertex(offset),b=vertex(offset+8),c=vertex(offset+16),d=vertex(offset+40);
   const shade=light[src[offset+5]],selected=hover===f.i;
   triangle(a,b,c,shade,selected);triangle(a,c,d,shade,selected);
  }
  offset+=48;
 }
 ctx.putImageData(frame,0,0);
}
function paintTerrain(){
 if(!renderDirty&&marked===hover)return;
 if(glRenderer)glRenderer();else rasterize();
 renderDirty=false;marked=hover;
}
function startRenderer(){
 try{glRenderer=initGL()}
 catch(e){
  console.warn('Using software 3D',e);
  const fresh=terrain.cloneNode();terrain.replaceWith(fresh);terrain=fresh;glRenderer=null;
 }
 uploaded=null;renderDirty=true;
}
startRenderer();
terrain.addEventListener('webglcontextlost',e=>e.preventDefault());
terrain.addEventListener('webglcontextrestored',startRenderer);

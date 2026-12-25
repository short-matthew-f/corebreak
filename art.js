// Original pixel sprites, drawn on a shared 16-unit grid.
const sprites={
 crown:'ab5526 M1 4h2v2h2v2h1V5h1V2h2v3h1v3h1V6h2V4h2v5h-1v5H2V9H1z|ffbd31 M1 4h2v2h2v2h1V5h1V2h2v3h1v3h1V6h2V4h2v4h-1v3H2V8H1zM3 12h10v1H3z|fff58d M1 4h2v3H1zm6-2h2v4H7zm6 2h2v3h-2zM3 9h3v1H3zm7 0h3v1h-3z|147f99 M6 8h4v3H6z|6dffdf M7 7h2v3H7z',
 pick:'bbd5ed M3 2h7v1h2v2h2v2h1v6h-2V9h-2V7H9V5H6V4H3z|ffffff M4 2h6v1H4zm7 2h1v2h-1z|b96735 M1 13h2v-2h2V9h2V7h2V5h2v3H9v2H7v2H5v2H3v1H1z|ffd469 M1 13h2v1H1zm3-3h2v1H4zm3-3h2v1H7z',
 coin:'e48122 M5 1h6v1h2v2h2v8h-2v2h-2v1H5v-1H3v-2H1V4h2V2h2z|ffda48 M5 1h6v1h2v2h1v7h-2v2H4v-2H2V4h1V2h2z|ff9d19 M5 4h6v6h-1v1H6v-1H5z|fff6ac M5 2h5v1H5zM3 4h1v4H3zm4 1h2v5H7z',
 gem:'3782ea M4 1h8v2h2v2h1v5h-2v2h-2v2H9v1H7v-1H5v-2H3v-2H1V5h1V3h2z|33dffc M4 1h8v2h2v4H2V3h2zm1 7h6v2H9v3H7v-3H5z|cdffff M5 2h5v1H5zM3 4h2v2H3z',
 bolt:'ffa72d M7 0h7l-4 6h4L4 16l2-7H2z|fff364 M7 0h5L8 6h4l-6 6 1-5H3z',
 speed:'40c7ff M1 5h3v2H1zM0 9h5v2H0zM3 13h4v2H3z|ffcd39 M9 1h6l-4 5h4L5 16l3-7H4z|fff9bf M9 1h4L9 7H6z',
 crit:'ff5a67 M7 0h2v3h3v1h1v3h3v2h-3v3h-1v1H9v3H7v-3H4v-1H3V9H0V7h3V4h1V3h3z|301b39 M6 4h4v1h1v1h1v4h-1v1h-1v1H6v-1H5v-1H4V6h1V5h1z|ffe994 M7 6h2v4H7zM6 7h4v2H6z',
 hammer:'bf7544 M2 13l7-8 2 2-7 8H2z|7890b5 M4 5l4-5 8 7-5 5z|ddebff M4 5l4-5 7 6-4 4z|f5b833 M7 7l4-5 2 2-4 5z',
 battery:'7790b2 M1 3h13v3h2v4h-2v3H1z|d6ecff M1 3h13v1H1z|19223c M2 5h11v6H2z|6bea72 M3 6h2v4H3zm3 0h2v4H6zm3 0h2v4H9z',
 bomb:'ff7538 M0 5h14v10H0z|a33143 M4 5h1v10H4zm5 0h1v10H9z|ffede2 M0 8h14v4H0z|51303e M3 9h3v1H5v2H4v-2H3zm4 0h3v1H9v2H8v-2H7z|f5ad4a M6 3h3v2H6zm2-2h3v2H8z|ffeb70 M12 0h2v5h-2zm-1 2h5v1h-5z',
 laser:'ff5368 M8 5l6-5 2 2-6 6z|ffdfcd M9 6l6-6 1 1-6 6z|93b4cb M1 10l5-6 6 6-6 5H1z|408fea M1 11l5-5 4 4-5 5H1z|affffa M3 12l4-4 1 1-4 4z',
 arc:'9c62fa M3 1h9v2h2v2h1v6h-2v2h-2v2H4v-2H2v-2H1V4h2z|491c76 M5 3h6v2h2v6h-2v2H5v-2H3V5h2z|f4cfff M8 1h4L9 6h3L5 15l2-6H4z',
 drone:'9defff M0 4h5v1H0zm11 0h5v1h-5zM1 7h14v4H1z|ffbc32 M4 5h8v2h2v5H2V7h2z|161938 M4 7h8v4H4z|61ffff M5 8h2v2H5zm4 0h2v2H9z',
 wide:'76b9ff M1 4h4v3h6V4h4v8h-4V9H5v3H1z|fafafa M6 1h4v14H6z',
 book:'bf6038 M2 1h12v14H2z|ffb649 M3 1h10v11H3z|773a46 M5 1h7v11H5z|fff1be M3 12h10v2H3zm4-8h4v2H7z',
 chip:'57b392 M1 3h14v10H1z|72efc0 M3 1h2v14H3zm4 0h2v14H7zm4 0h2v14h-2z|1c3351 M3 4h10v8H3z|b9ff93 M5 6h6v4H5z',
 rise:'b584ff M1 8l7-7 7 7h-4v5H5V8z|fbe4ff M3 8l5-5 5 5h-3l-2-2-2 2zM6 14h4v2H6z',
 map:'ffd78c M1 3l5-2 5 2 4-2v12l-4 2-5-2-5 2z|cc8a55 M6 1l5 2v12l-5-2z|5eb761 M2 5h3v5H2zm9 1h3v3h-3z|e74a45 M6 7h4v4H6z',
 star:'ffcb49 M7 0h2v3h2v2h5v2h-2v2h-2v3h1v3h-2v-1H9v-1H7v1H5v1H3v-3h1V9H2V7H0V5h5V3h2z',
 lock:'a6aec7 M5 1h6v2h2v4h2v8H1V7h2V3h2z|252839 M6 3h4v4H6zm1 6h2v4H7z',
 sound:'d0dcff M0 6h3l5-5v14l-5-5H0zm10-2h2v8h-2zm3-2h2v12h-2z',
 mute:'b1bad4 M0 6h3l5-5v14l-5-5H0zm9-2 6 6v2L9 6zm0 6 6-6v2l-6 6z',
 gear:'bdc9ea M6 0h4v2h2V1h2v3h-1v2h3v4h-3v2h1v3h-2v-1h-2v2H6v-2H4v1H2v-3h1v-2H0V6h3V4H2V1h2v1h2z|222743 M6 5h4v1h1v4h-1v1H6v-1H5V6h1z',
 chest:'e58a32 M1 4h14v10H1z|ffde63 M1 4h14v2H1zM2 7h2v7H2zm10 0h2v7h-2z|793842 M1 8h14v2H1z|fff9b6 M7 8h2v3H7z'
};
const alias={combo:'bolt',flame:'speed',cell:'battery',recycle:'chip',vein:'gem',powder:'bomb',work:'hammer'};
function icon(k){
 const art=sprites[alias[k]||k]||sprites.gem.replace('33dffc',O[k]?.[3]||'ef8faf').replace('3782ea',tint(O[k]?.[3]||'ef8faf',.69).slice(1));
 return '<svg aria-hidden="true" viewBox="0 0 16 16" shape-rendering="crispEdges">'+art.split('|').map(p=>'<path fill="#'+p.slice(0,6)+'" d="'+p.slice(7)+'"/>').join('')+'</svg>';
}
function wordmark(){
 const letters={C:[15,16,16,16,16,16,15],O:[14,17,17,17,17,17,14],R:[30,17,17,30,20,18,17],E:[31,16,16,30,16,16,31],B:[30,17,17,30,17,17,30],A:[14,17,17,31,17,17,17],K:[17,18,20,24,20,18,17]};
 let path='';
 for(const off of [1,0])Array.from('COREBREAK').forEach((k,j)=>{
  let d='';letters[k].forEach((v,y)=>{for(let x=0;x<5;x++)if(v&(16>>x))d+='M'+(j*6+x)+' '+(y+off)+'h1.25v1.25h-1.25z'});
  path+='<path fill="'+(j<4?off?'#8584a5':'#fff7e2':off?'#bc602c':'#ffce53')+'" d="'+d+'"/>';
 });
 return icon('pick')+'<svg viewBox="0 0 54 9" role="img" aria-label="Corebreak">'+path+'</svg>';
}

/**
 * Random-access render of the original 36s engineering film.
 * 18 fps, 432×244, 24 frames per WebP atlas. No video playback permission,
 * byte-range requests, or inter-frame video decoding is needed to scrub.
 */
const WIDTH=432, HEIGHT=244, COLUMNS=6, PER_ATLAS=24, TOTAL=648;
const COUNT=Math.ceil(TOTAL/PER_ATLAS), MAX_CACHE=3, MAX_PENDING=2;
const url=(index:number)=>'/engineering/frames-v1/atlas-'+String(index).padStart(2,'0')+'.webp';

export function createEngineeringFrameStrip(canvas:HTMLCanvasElement, onStatus:(ready:boolean)=>void){
 const ctx=canvas.getContext('2d',{alpha:false});
 canvas.width=WIDTH;canvas.height=HEIGHT;
 canvas.style.visibility='hidden';
 const cache=new Map<number,HTMLImageElement>();
 const pending=new Map<number,HTMLImageElement>();
 const retryAt=new Map<number,number>();
 let desired=0,painted=-1,dir=1,active=false,dead=false,shown=false;
 function status(ready:boolean){
  canvas.style.visibility=ready?'visible':'hidden';
  if(ready!==shown){shown=ready;onStatus(ready);}
 }
 function trim(keep:number){
  while(cache.size>MAX_CACHE){
   const victim=[...cache.keys()].filter(k=>k!==keep).sort((a,b)=>Math.abs(b-keep)-Math.abs(a-keep))[0];
   if(victim===undefined)break;
   cache.delete(victim);
  }
 }
 function load(index:number){
  if(dead||index<0||index>=COUNT||cache.has(index)||pending.has(index)||pending.size>=MAX_PENDING||(retryAt.get(index)??0)>Date.now())return;
  const img=new Image();img.decoding='async';img.fetchPriority=index===Math.floor(desired/PER_ATLAS)?'high':'low';pending.set(index,img);
  const failed=()=>{if(pending.get(index)!==img)return;pending.delete(index);retryAt.set(index,Date.now()+5000);if(active)paint();};
  img.onerror=failed;
  img.onload=()=>{
   // Decode off the animation path; Safari can reject decode() on an otherwise
   // usable image, so onload remains sufficient as a fallback.
   const finish=()=>{
    if(dead||pending.get(index)!==img)return;
    pending.delete(index);cache.set(index,img);trim(Math.floor(desired/PER_ATLAS));
    if(active)paint();
   };
   if(typeof img.decode==='function')img.decode().then(finish,finish);else finish();
  };
  img.src=url(index);
 }
 function paint(){
  if(!active||dead||!ctx)return;
  const atlas=Math.floor(desired/PER_ATLAS);
  // An obsolete network request must never block a distant jump or reversal.
  for(const [index,img] of pending){
   if(Math.abs(index-atlas)>1){pending.delete(index);img.onload=null;img.onerror=null;img.src='';}
  }
  const image=cache.get(atlas);
  if(image){
   if(painted!==desired){
    const offset=desired%PER_ATLAS;
    try{ctx.drawImage(image,(offset%COLUMNS)*WIDTH,Math.floor(offset/COLUMNS)*HEIGHT,WIDTH,HEIGHT,0,0,WIDTH,HEIGHT);}
    catch{cache.delete(atlas);retryAt.set(atlas,Date.now()+5000);status(false);return;}
    painted=desired;
    canvas.dataset.frame=String(painted);
   }
   status(true);
  }else{
   // Preserve a nearby decoded frame while waiting; use the existing
   // chapter poster on a distant uncached jump, never a black canvas.
   if(painted<0||Math.abs(painted-desired)>18)status(false);
   load(atlas);
  }
  const offset=desired%PER_ATLAS;
  // Cache the current sheet and its two neighbors; direction wins priority.
  const first=atlas+dir,second=atlas-dir;
  if(image||pending.has(atlas)){
   load(first);
   if(image&&(offset<6||offset>PER_ATLAS-7))load(second);
  }
 }
 return {
  update(progress:number,visible:boolean){
   if(dead)return;
   const next=Math.max(0,Math.min(TOTAL-1,Math.round(progress*(TOTAL-1))));
   if(next!==desired)dir=next>desired?1:-1;
   const changed=next!==desired||visible!==active;
   desired=next;active=visible;
   if(active&&(changed||!shown))paint();
  },
  destroy(){dead=true;active=false;for(const img of pending.values()){img.onload=null;img.onerror=null;img.src='';}pending.clear();cache.clear();}
 };
}

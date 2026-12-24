/**
 * Random-access render of the original 36s engineering film.
 * 18 fps, 864×486 HD or 432×244 data-saver frames in bounded WebP atlases. No video playback permission,
 * byte-range requests, or inter-frame video decoding is needed to scrub.
 */
const TOTAL=648;
// Chapter posters are native 1280×720. If a seek crosses a chapter while
// an atlas loads, show the correct, sharper poster instead of stale footage.
export const engineeringChapterAt=(p:number)=>p<.076?0:p<.213?1:p<.279?2:p<.393?3:p<.536?4:p<.697?5:p<.744?6:p<.887?7:8;
const HD={width:864,height:486,columns:4,perAtlas:12,dir:'frames-v2',quality:'hd'};
const SD={width:432,height:244,columns:6,perAtlas:24,dir:'frames-v1',quality:'sd'};
export function createEngineeringFrameStrip(canvas:HTMLCanvasElement, onStatus:(ready:boolean)=>void){
 const ctx=canvas.getContext('2d',{alpha:false});
 const nav=navigator as Navigator & {deviceMemory?:number;connection?:{saveData?:boolean}};
 let format=nav.connection?.saveData||(nav.deviceMemory??4)<=1?SD:HD;
 const constrained=matchMedia('(pointer: coarse)').matches||(nav.deviceMemory??4)<=4;
 const maxCache=constrained?2:3,maxPending=constrained?1:2;
 function sizeCanvas(){canvas.width=format.width;canvas.height=format.height;canvas.dataset.quality=format.quality;}
 sizeCanvas();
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
  while(cache.size>maxCache){
   const victim=[...cache.keys()].filter(k=>k!==keep).sort((a,b)=>Math.abs(b-keep)-Math.abs(a-keep)||(a-b)*dir)[0];
   if(victim===undefined)break;
   cache.delete(victim);
  }
 }
 function cancel(index:number,img:HTMLImageElement){
  pending.delete(index);img.onload=null;img.onerror=null;img.src='';
 }
 function downgrade(){
  if(format===SD)return;
  for(const [index,img] of pending)cancel(index,img);
  cache.clear();retryAt.clear();format=SD;painted=-1;delete canvas.dataset.frame;
  sizeCanvas();status(false);
 }
 function load(index:number){
  if(dead||index<0||index>=Math.ceil(TOTAL/format.perAtlas)||cache.has(index)||pending.has(index)||pending.size>=maxPending||(retryAt.get(index)??0)>Date.now())return;
  const img=new Image();img.decoding='async';img.fetchPriority=index===Math.floor(desired/format.perAtlas)?'high':'low';pending.set(index,img);
  const failed=()=>{if(pending.get(index)!==img)return;pending.delete(index);retryAt.set(index,Date.now()+5000);if(active&&index===Math.floor(desired/format.perAtlas)&&format===HD)downgrade();if(active)paint();};
  img.onerror=failed;
  img.onload=()=>{
   // Decode off the animation path; Safari can reject decode() on an otherwise
   // usable image, so onload remains sufficient as a fallback.
   const finish=()=>{
    if(dead||pending.get(index)!==img)return;
    pending.delete(index);cache.set(index,img);trim(Math.floor(desired/format.perAtlas));
    if(active)paint();
   };
   if(typeof img.decode==='function')img.decode().then(finish,finish);else finish();
  };
  img.src='/engineering/'+format.dir+'/atlas-'+String(index).padStart(2,'0')+'.webp';
 }
 function paint(){
  if(!active||dead||!ctx)return;
  const atlas=Math.floor(desired/format.perAtlas);
  // An obsolete network request must never block a distant jump or reversal.
  for(const [index,img] of pending){
   if(Math.abs(index-atlas)>1||(!cache.has(atlas)&&!pending.has(atlas)&&pending.size>=maxPending))cancel(index,img);
  }
  const image=cache.get(atlas);
  if(image){
   if(painted!==desired){
    const offset=desired%format.perAtlas;
    try{ctx.drawImage(image,(offset%format.columns)*format.width,Math.floor(offset/format.columns)*format.height,format.width,format.height,0,0,format.width,format.height);}
    catch{cache.delete(atlas);retryAt.set(atlas,Date.now()+5000);status(false);if(format===HD){downgrade();paint();}return;}
    painted=desired;
    canvas.dataset.frame=String(painted);
   }
   status(true);
  }else{
   // Preserve a nearby decoded frame while waiting; use the existing
   // chapter poster on a distant uncached jump, never a black canvas.
   if(painted<0||Math.abs(painted-desired)>18||engineeringChapterAt(painted/(TOTAL-1))!==engineeringChapterAt(desired/(TOTAL-1)))status(false);
   load(atlas);
  }
  const offset=desired%format.perAtlas;
  // Keep one speculative neighbor on constrained devices; loading both
  // would repeatedly evict one and refetch it while the film is idle.
  const first=atlas+dir,second=atlas-dir;
  if(image){
   load(first);
   if(first<0||first>=Math.ceil(TOTAL/format.perAtlas)||(maxCache>2&&(offset<3||offset>format.perAtlas-4)))load(second);
  }
 }
 return {
  update(progress:number,visible:boolean){
   if(dead)return;
   const next=Math.max(0,Math.min(TOTAL-1,Math.round(progress*(TOTAL-1))));
   if(next!==desired)dir=next>desired?1:-1;
   const changed=next!==desired||visible!==active;
   desired=next;active=visible;
   if(!active && changed){
    for(const [index,img] of pending)cancel(index,img);
   }
   if(active&&(changed||!shown))paint();
  },
  destroy(){dead=true;active=false;for(const img of pending.values()){img.onload=null;img.onerror=null;img.src='';}pending.clear();cache.clear();}
 };
}

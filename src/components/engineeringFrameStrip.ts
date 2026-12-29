/**
 * Random-access render of the original 36s engineering film.
 * 18 fps; native 1280×720, 864×486 balanced or 432×244 data-saver WebP atlases. No video playback permission,
 * byte-range requests, or inter-frame video decoding is needed to scrub.
 */

// Chapter posters are native 1280×720. If a seek crosses a chapter while
// an atlas loads, show the correct, sharper poster instead of stale footage.
export const engineeringChapterAt=(p:number)=>p<.076?0:p<.213?1:p<.279?2:p<.393?3:p<.536?4:p<.697?5:p<.744?6:p<.887?7:8;
const NATIVE={width:1280,height:720,columns:3,perAtlas:12,dir:'frames-v3',quality:'native-720p'};
const HD={width:864,height:486,columns:4,perAtlas:12,dir:'frames-v2',quality:'hd'};
const SD={width:432,height:244,columns:6,perAtlas:24,dir:'frames-v1',quality:'sd'};
export type EngineeringFrameCapabilities={memory?:number;cores?:number;coarse:boolean;saveData?:boolean;connection?:string;downlink?:number;perfTier?:string;physicalHeight:number;physicalWidth?:number;};
/** Preserve native detail when the device budget permits. Existing smaller tiers remain intact. */
export function selectEngineeringFrameFormat(c:EngineeringFrameCapabilities){
 if(c.saveData||(c.memory??4)<=1)return SD;
 const networkOkay=!['slow-2g','2g','3g'].includes(c.connection??'')&&(c.downlink===undefined||c.downlink>=4);
 // Touch devices with unknown/limited memory retain balanced assets; a 3×4
 // native atlas is ~42 MiB decoded. The high tier never caches more than two.
 const enoughMemory=c.coarse?(c.memory??4)>=6:(c.memory??8)>=4;
 // A portrait screen displays a landscape image, not a viewport-height image.
 // Account for its editorial crop before selecting a tier; a 319–390px phone
 // doesn't need to decode a 1280px atlas just because the screen is tall.
 const usefulHeight=c.physicalWidth===undefined?c.physicalHeight:Math.min(c.physicalHeight,c.physicalWidth*9/16);
 if(networkOkay&&enoughMemory&&(c.cores??4)>=4&&c.perfTier!=='low'&&usefulHeight>=600)return NATIVE;
 return HD;
}
export function createEngineeringFrameStrip(canvas:HTMLCanvasElement, onStatus:(ready:boolean)=>void,TOTAL=648,prefix='',fullHD=false){
 const ctx=canvas.getContext('2d',{alpha:false});
 const nav=navigator as Navigator & {deviceMemory?:number;connection?:{saveData?:boolean;effectiveType?:string;downlink?:number}};
 const coarse=matchMedia('(pointer: coarse)').matches;
 const constrained=coarse||(nav.deviceMemory??4)<=4;
 const pixelRatio=Math.min(devicePixelRatio||1,2);
 const viewportWidth=window.innerWidth||window.innerHeight*16/9;
 const portrait=viewportWidth<=window.innerHeight;
 // 1.28 is the persistent portrait crop. The brief macro push should not
 // promote the whole film into a larger memory tier on narrow phones.
 const framedWidth=portrait?viewportWidth*1.28:viewportWidth;
 let format=selectEngineeringFrameFormat({memory:nav.deviceMemory,cores:nav.hardwareConcurrency,coarse,saveData:nav.connection?.saveData,connection:nav.connection?.effectiveType,downlink:nav.connection?.downlink,perfTier:document.documentElement.dataset.perfTier,physicalHeight:window.innerHeight*pixelRatio,physicalWidth:framedWidth*pixelRatio});
 // Four 1080p frames per atlas keep the decoded size below the 720p atlas budget.
 const high={width:1920,height:1080,columns:2,perAtlas:4,dir:'frames-v4',quality:'1080p'};
 if(fullHD&&format===NATIVE&&!coarse&&(nav.deviceMemory??4)>=8&&
    (nav.connection?.downlink??10)>=8&&window.innerHeight*devicePixelRatio>=1000)format=high;
 const large=()=>format===high||format===NATIVE;
 const cacheLimit=()=>large()?2:constrained?2:3;
 const pendingLimit=()=>large()?1:constrained?1:2;
 let nativeMissSince=0;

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
  while(cache.size>cacheLimit()){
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
  cache.clear();retryAt.clear();format=format===high?NATIVE:large()?HD:SD;nativeMissSince=0;painted=-1;delete canvas.dataset.frame;
  sizeCanvas();status(false);
 }
 function load(index:number){
  if(dead||index<0||index>=Math.ceil(TOTAL/format.perAtlas)||cache.has(index)||pending.has(index)||pending.size>=pendingLimit()||(retryAt.get(index)??0)>Date.now())return;
  const img=new Image();img.decoding='async';img.fetchPriority=index===Math.floor(desired/format.perAtlas)?'high':'low';pending.set(index,img);
  const failed=()=>{if(pending.get(index)!==img)return;pending.delete(index);img.onload=null;img.onerror=null;retryAt.set(index,Date.now()+5000);if(active&&index===Math.floor(desired/format.perAtlas)&&format!==SD)downgrade();if(active)paint();};
  img.onerror=failed;
  img.onload=()=>{
   // Decode off the animation path; Safari can reject decode() on an otherwise
   // usable image, so onload remains sufficient as a fallback.
   const finish=()=>{
    if(dead||pending.get(index)!==img)return;
    pending.delete(index);img.onload=null;img.onerror=null;cache.set(index,img);trim(Math.floor(desired/format.perAtlas));
    if(active)paint();
   };
   if(typeof img.decode==='function')img.decode().then(finish,finish);else finish();
  };
  img.src='/engineering/'+prefix+format.dir+'/atlas-'+String(index).padStart(2,'0')+'.webp';
 }
 function paint(){
  if(!active||dead||!ctx)return;
  const atlas=Math.floor(desired/format.perAtlas);
  // An obsolete network request must never block a distant jump or reversal.
  for(const [index,img] of pending){
   if(Math.abs(index-atlas)>1||(!cache.has(atlas)&&!pending.has(atlas)&&pending.size>=pendingLimit()))cancel(index,img);
  }
  const image=cache.get(atlas);
  if(image){
   nativeMissSince=0;
   if(painted!==desired){
    const offset=desired%format.perAtlas;
    try{ctx.drawImage(image,(offset%format.columns)*format.width,Math.floor(offset/format.columns)*format.height,format.width,format.height,0,0,format.width,format.height);}
    catch{cache.delete(atlas);retryAt.set(atlas,Date.now()+5000);status(false);if(format!==SD){downgrade();paint();}return;}
    painted=desired;
    canvas.dataset.frame=String(painted);
   }
   status(true);
  }else{
   if(large()&&!nativeMissSince)nativeMissSince=performance.now();
   // Preserve a nearby decoded frame while waiting; use the existing
   // chapter poster on a distant uncached jump, never a black canvas.
   if(painted<0||Math.abs(painted-desired)>18||(!prefix&&engineeringChapterAt(painted/(TOTAL-1))!==engineeringChapterAt(desired/(TOTAL-1))))status(false);
   load(atlas);
  }
  const offset=desired%format.perAtlas;
  // Keep one speculative neighbor on constrained devices; loading both
  // would repeatedly evict one and refetch it while the film is idle.
  const first=atlas+dir,second=atlas-dir;
  if(image){
   load(first);
   if(first<0||first>=Math.ceil(TOTAL/format.perAtlas)||(cacheLimit()>2&&(offset<3||offset>format.perAtlas-4)))load(second);
  }
 }
 return {
  update(progress:number,visible:boolean){
   if(dead)return;
   const next=Math.max(0,Math.min(TOTAL-1,Math.round(progress*(TOTAL-1))));
   if(next!==desired)dir=next>desired?1:-1;
   const changed=next!==desired||visible!==active;
   const moving=next!==desired;
   desired=next;active=visible;
   if(active&&large()&&(document.documentElement.dataset.perfTier==='low'||(moving&&nativeMissSince>0&&performance.now()-nativeMissSince>700))){
    downgrade(); // prioritize responsive scrubbing over resolution if the native tier stalls
   }
   if(!active && changed){
    for(const [index,img] of pending)cancel(index,img);
    nativeMissSince=0;
    if(large()){cache.clear();painted=-1;status(false);}
   }
   if(active&&(changed||!shown))paint();
  },
  destroy(){dead=true;active=false;for(const img of pending.values()){img.onload=null;img.onerror=null;img.src='';}pending.clear();cache.clear();}
 };
}

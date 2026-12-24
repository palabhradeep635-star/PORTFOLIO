type HeroQuality = '720p' | '1080p' | '1440p' | 'portrait';

const variants: Record<HeroQuality, {width:number;height:number;bitrate:number;file:string}> = {
  '720p': {width:1280,height:720,bitrate:1850000,file:'hero_landscape_720p'},
  '1080p': {width:1920,height:1080,bitrate:3900000,file:'hero_landscape_1080p'},
  '1440p': {width:2560,height:1440,bitrate:5800000,file:'hero_landscape_1440p'},
  portrait: {width:1080,height:1440,bitrate:3800000,file:'hero_portrait_1440p'},
};

export function heroVideoSources(quality: HeroQuality): {src:string;type:string}[] {
 const path = '/assets/aistudio/';
 const order = quality === '1440p' ? ['1440p','1080p','720p'] as const
   : quality === '720p' ? ['720p'] as const : [quality,'720p'] as const;
 return [
   ...order.map(q=>({src:path+variants[q].file+'.mp4?v=8',type:'video/mp4'})),
   {src:path+variants['720p'].file+'.webm?v=7',type:'video/webm'},
 ];
}

/** Match the pixel density of object-fit:cover, not just CSS viewport width.
 * Enhanced source variants are opt-in only when the device reports smooth,
 * power-efficient decoding on mobile and the 1440p desktop path. While checking, retain the existing static poster.
 */
export async function selectHeroVideoQuality(width:number,height:number,dpr:number): Promise<HeroQuality> {
 const nav=navigator as Navigator & {deviceMemory?:number;connection?:{saveData?:boolean;effectiveType?:string;downlink?:number}};
 const constrained=nav.connection?.saveData||['slow-2g','2g','3g'].includes(nav.connection?.effectiveType??'')
   ||(nav.deviceMemory??8)<=2||(nav.hardwareConcurrency??8)<=2;
 const mobile=width<=767;
 const downlink=nav.connection?.downlink;
 const neededHeight=Math.max(height,width*9/16)*Math.min(dpr||1,3);
 if(constrained||neededHeight<=720||(downlink!==undefined&&downlink<3.5))return '720p';
 const candidates:HeroQuality[]=mobile&&width/height<=.75
   ? ['portrait']
   : !mobile&&neededHeight>1080&&(downlink===undefined||downlink>=6) ? ['1440p','1080p'] : ['1080p'];
 if(typeof nav.mediaCapabilities?.decodingInfo!=='function')return mobile?'720p':'1080p';
 // One bounded probe in parallel; never download both qualities speculatively.
 const results=await Promise.all(candidates.map(async quality=>{
   const {width,height,bitrate}=variants[quality];
   try{
    const result=await Promise.race([
      nav.mediaCapabilities.decodingInfo({type:'file',video:{
        contentType: quality==='1440p'?'video/mp4; codecs="avc1.640033"':'video/mp4; codecs="avc1.640029"',width,height,bitrate,framerate:30,
      }}),
      new Promise<null>(resolve=>setTimeout(()=>resolve(null),350)),
    ]);
    return result?.supported&&result.smooth&&(result.powerEfficient||(!mobile&&quality==='1080p'));
   }catch{return false;}
 }));
 return candidates.find((_,i)=>results[i])??'720p';
}
export type { HeroQuality };

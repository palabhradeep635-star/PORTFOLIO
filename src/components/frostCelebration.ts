/** Lightweight seasonal decorations drawn on the existing frost canvases.
 * No independent RAF, timers, particle queues, filter passes or layout reads. */
const clamp = (n: number, a = 0, b = 1) => Math.max(a, Math.min(b, n));
const tau = Math.PI * 2;
const colors = ['#ffd58d', '#ff9f9f', '#a8f1d3', '#a0cdff'] as const;

/** A thin garland of tiny steady/twinkling lights, tucked against the top rim. */
export function paintCelebrationLights(ctx: CanvasRenderingContext2D, lane: number, ground: number, time: number, low: boolean, still: boolean, celebration: number) {
  if (lane < 80 || ground < 15) return;
  const margin = 12, count = Math.max(4, Math.min(low ? 11 : 24, Math.floor(lane / (low ? 64 : 44))));
  const stride = (lane - margin * 2) / (count - 1), base = Math.min(4, ground * .12);
  const yAt = (i: number) => base + (i % 2 ? 1.5 : 0);
  ctx.save();
  ctx.beginPath();ctx.moveTo(margin, yAt(0));
  for(let i = 1; i < count; i++) ctx.quadraticCurveTo(margin + (i-.5)*stride, base + 2.7, margin+i*stride, yAt(i));
  ctx.lineWidth = .5;ctx.strokeStyle = 'rgba(205,219,193,.16)';ctx.stroke();
  for(let i = 0; i < count; i++) {
    const x = margin + i*stride, y = yAt(i) + 1.15;
    const twinkle = still ? .57 : .55 + .28 * Math.sin(time*.0018 + i*1.37) + .12*Math.sin(time*.0011 + i*.59);
    const alpha = clamp(Math.max(.21,twinkle) + celebration*.23);
    const r = low ? 1.0 : 1.25;
    ctx.fillStyle = colors[i%colors.length];
    // One small softly translucent halo instead of a costly shadowBlur/filter.
    ctx.globalAlpha = alpha*.16;ctx.beginPath();ctx.arc(x,y,r*2.3,0,tau);ctx.fill();
    ctx.globalAlpha = alpha;ctx.beginPath();ctx.ellipse(x,y,r*.73,r*1.15,0,0,tau);ctx.fill();
    ctx.fillStyle = '#fffcf4';ctx.globalAlpha = alpha*.56;ctx.beginPath();ctx.arc(x-.22,y-.34,.33,0,tau);ctx.fill();
  }
  ctx.restore();
}

export type CelebrationLaunch = { x: number; y: number; radius: number; progress: number; color: string; variant: number };
/** Small upper-corner rocket groups, deliberately out of the page centre. */
export function celebrationLaunches(progress: number, direction: 1 | -1, width: number, height: number, low: boolean, variant: number): CelebrationLaunch[] {
  if (width < 80 || height < 180 || progress < 0 || progress > 1) return [];
  const mobile = width < 560;
  const count = low ? 2 : 3;
  const result: CelebrationLaunch[] = [];
  const defaultRadius = clamp(width*(mobile ? .065 : .042), mobile ? 14 : 24, low ? 30 : 47);
  for (let i = 0; i < count; i++) {
    const start = .055 + i*(low ? .32 : .22), lifetime = low ? .58 : .49;
    const p = (progress-start)/lifetime;
    if (p <= 0 || p >= 1) continue;
    const fromLeft = (direction === 1) !== (i % 2 === 1);
    const side = i === 2 ? .24 : .145;
    const radius = Math.min(defaultRadius*(i === 2 ? .78 : 1), height*.095);
    const x = clamp(width*(fromLeft ? side : 1-side), radius+5, width-radius-5);
    // Small vertical offset under the floating nav, not over central text.
    const y = clamp(height*(i===1 ? .19 : .145), radius+38, Math.max(radius+38,height*.34));
    result.push({x,y,radius,progress:p,color:colors[(variant+(i*3))%colors.length], variant:(variant+i)%3});
  }
  return result;
}

/** Draw short rocket tails and slow expanding, fading spark trails.
 * Mark only the touched area, so WinterFrost can recycle the shared canvas. */
export function paintCelebrationFireworks(ctx: CanvasRenderingContext2D, progress: number, direction: 1|-1, width: number, height: number, low: boolean, variant: number, mark: (x:number,y:number,r:number)=>void) {
  const launches = celebrationLaunches(progress,direction,width,height,low,variant);
  if(!launches.length) return false;
  ctx.save();ctx.lineCap='round';
  for(const launch of launches){
    const {x,y,radius,progress:p,color,variant:pattern}=launch;
    if(p<.23){
      const t=p/.23, rise=radius*.95, yy=y+rise*(1-t), xx=x+(pattern-1)*radius*.09*Math.sin(t*Math.PI);
      mark(xx,yy,radius*.36+6);
      ctx.lineWidth=1;ctx.strokeStyle=color;
      ctx.globalAlpha=.7*Math.sin(Math.PI*Math.min(1,t*0.8));ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(xx-(pattern-1)*2,yy+radius*.3);ctx.stroke();
      ctx.fillStyle='#fff4dc';ctx.globalAlpha=.83*Math.min(1,t*4);ctx.beginPath();ctx.arc(xx,yy,1.45,0,tau);ctx.fill();
      continue;
    }
    const t=(p-.23)/.77, fade=(1-t)**1.65, extent=radius*(1-Math.exp(-t*4.6)), gravity=t*t*radius*.19;
    const rays=low?10:18;
    mark(x,y,radius*1.28+4);
    // No instantaneous flash: bloom smoothly, even on a low-refresh display.
    const bloom=Math.min(1,t*8), rotation=pattern*.43;
    for(let i=0;i<rays;i++){
      const angle=(i*tau/rays)+rotation, outer = pattern===1&&i%2===0 ? .65 : .85+.15*Math.sin(i*2.71+pattern);
      const dx=Math.cos(angle)*extent*outer, dy=Math.sin(angle)*extent*outer;
      const tail=Math.max(.36,.72-t*.28);
      ctx.lineWidth=(low?.65:.82);ctx.strokeStyle=color;ctx.globalAlpha=.79*fade*bloom;
      ctx.beginPath();ctx.moveTo(x+dx*tail,y+dy*tail+gravity*.83);ctx.lineTo(x+dx,y+dy+gravity);ctx.stroke();
      ctx.fillStyle=i%5===0?'#fff6db':color;ctx.globalAlpha=.93*fade*bloom;
      ctx.beginPath();ctx.arc(x+dx,y+dy+gravity,low?.8:.95,0,tau);ctx.fill();
    }
  }
  ctx.restore();
  return true;
}

/** A bounded, silent midnight show. The existing frost canvas owns timing,
 * composition and memory. Rockets follow continuous ballistic paths; sparks
 * slow under drag, fall under gravity, then disappear rather than looping. */
const tau=Math.PI*2;
const clamp=(x:number,a=0,b=1)=>Math.min(b,Math.max(a,x));
const ease=(x:number)=>{x=clamp(x);return x*x*(3-2*x)};
const palette=['#ffde98','#ffd6b3','#9eeaff','#ff9cbb','#aef4d3','#d4c4ff'];
export const MIDNIGHT_SHOW_SECONDS=9.2;
type Point={x:number,y:number,r:number};
export type Mark=(x:number,y:number,r:number)=>void;
const rnd=(n:number)=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};

export function midnightLaunches(p:number,width:number,height:number,low:boolean,seed:number,direction:1|-1){
 if(width<180||height<240)return [];
 const mobile=width<560,count=low?3:6;
 const timing=[.23,.35,.46,.55,.63,.73];
 const side=[.16,.83,.28,.72,.12,.88];
 const arr=[];
 for(let i=0;i<count;i++){
  const start=timing[i],duration=low?.27:.34;
  const q=(p-start)/duration;if(q<0||q>1)continue;
  const ss=seed*13+i;
  const rawX=direction===1?side[i]:1-side[i];
  const rad=clamp(width*(mobile?.085:.067)*(1+.24*rnd(ss+1)),mobile?23:35,low?54:105);
  const x=clamp(width*(rawX+(rnd(ss+2)-.5)*.055),rad+5,width-rad-5);
  const y=clamp(height*(.19+.18*rnd(ss+3)),rad+38,Math.max(rad+39,height*.40));
  arr.push({x,y,r:rad,q,kind:(i+seed)%4,color:palette[(seed+i*2)%palette.length],seed:ss});
 }
 return arr;
}
export function midnightTitlePhase(p:number) {
 return {
  old: ease(p/.10)*(1-ease((p-.17)/.20)),
  drift:ease((p-.16)/.22),
  year:ease((p-.30)/.24)*(1-ease((p-.83)/.17)),
  rise:1-ease((p-.30)/.24),
  label:ease((p-.48)/.13)*(1-ease((p-.83)/.17))
 };
}
export function paintMidnightSpectacle(ctx:CanvasRenderingContext2D,p:number,width:number,height:number,low:boolean,seed:number,direction:1|-1,signature:boolean,mark:Mark){
 if(width<180||height<240)return false;
 const launches=midnightLaunches(p,width,height,low,seed,direction);
 ctx.save();ctx.lineCap='round';
 for(const rocket of launches){
  const {x,y,r,q,kind,color,seed:ss}=rocket;
  if(q<.23){
   const t=q/.23,yy=y+r*1.35*(1-t),xx=x+(rnd(ss+6)-.5)*r*.24*Math.sin(Math.PI*t);
   mark(xx,yy,r*.25+12);ctx.strokeStyle=color;ctx.lineWidth=1.35;
   ctx.globalAlpha=ease(t/.17)*.88;ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(xx-2,yy+r*.32);ctx.stroke();
   ctx.fillStyle='#fff4d7';ctx.beginPath();ctx.arc(xx,yy,1.6,0,tau);ctx.fill();continue;
  }
  const t=(q-.23)/.77,fade=(1-t)**1.65,bloom=ease(t/.10),extent=r*(1-Math.exp(-t*4.2));
  const count=low?18:34;const gravity=t*t*r*(kind===3?.42:.23);
  mark(x,y,r*1.62+8);
  // Chrysanthemum, gold ring, palm and cascading willow variants.
  for(let j=0;j<count;j++){
   const angle=j*tau/count+ss*.17+(rnd(ss*40+j)-.5)*.12;
   const spread=kind===1?1:kind===2?(j%2?.65:1.0):.75+.25*rnd(ss*81+j);
   const dx=Math.cos(angle)*extent*spread,dy=Math.sin(angle)*extent*spread+gravity;
   const tail=kind===3?.42:kind===2?.60:.74;
   ctx.strokeStyle=color;ctx.globalAlpha=fade*bloom*(.56+.36*rnd(ss+j));ctx.lineWidth=low?.8:1.1;
   ctx.beginPath();ctx.moveTo(x+dx*tail,y+(dy-gravity)*tail+gravity*.7);ctx.lineTo(x+dx,y+dy);ctx.stroke();
   ctx.fillStyle=j%6===0?'#fff8de':color;ctx.globalAlpha=fade*bloom;ctx.beginPath();ctx.arc(x+dx,y+dy,low?.9:1.15,0,tau);ctx.fill();
  }
  // A quiet central bloom, not a harsh full-screen flash.
  ctx.globalAlpha=(1-ease(t/.13))*.36;ctx.fillStyle='#fff4d4';ctx.beginPath();ctx.arc(x,y,Math.max(.4,4*(1-t)),0,tau);ctx.fill();
 }
 if(signature){
  const phase=midnightTitlePhase(p),mobile=width<560,cx=width*.5,cy=height*.31;
  const size=clamp(width*(mobile?.17:.10),mobile?48:72,mobile?60:124);
  const labelSize=mobile?11:14;
  mark(cx,cy,size*2.05+44);
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
  ctx.font='800 '+size+'px ui-sans-serif, system-ui, sans-serif';
  ctx.lineWidth=mobile?2.5:4;ctx.strokeStyle='rgba(13,16,24,.65)';
  for(let i=0;i<4;i++){
   const x=cx+(i-1.5)*size*.62*(1+phase.drift*.15),y=cy+phase.drift*(size*.40+i*2);
   ctx.globalAlpha=phase.old;ctx.fillStyle='#f8e5b6';ctx.strokeText('2026'[i],x,y);ctx.fillText('2026'[i],x,y);
  }
  if(phase.year>0){
   const y=cy+size*.35*phase.rise;
   const fill=ctx.createLinearGradient(cx,y-size*.5,cx,y+size*.5);
   fill.addColorStop(0,'#fff7cf');fill.addColorStop(.50,'#ffe1a0');fill.addColorStop(1,'#e99542');
   ctx.globalAlpha=phase.year;ctx.fillStyle=fill;ctx.strokeText('2027',cx,y);ctx.fillText('2027',cx,y);
   ctx.font='700 '+labelSize+'px ui-sans-serif, system-ui, sans-serif';ctx.globalAlpha=phase.label;
   ctx.lineWidth=2.5;ctx.fillStyle='#fff5d9';
   ctx.strokeText('HAPPY NEW YEAR',cx,cy-size*.69);ctx.fillText('HAPPY NEW YEAR',cx,cy-size*.69);
   ctx.font='600 '+labelSize+'px ui-sans-serif, system-ui, sans-serif';ctx.fillStyle='#f4f3e9';
   ctx.strokeText('STILL LEARNING. STILL BUILDING.',cx,cy+size*.66);ctx.fillText('STILL LEARNING. STILL BUILDING.',cx,cy+size*.66);
  }
 }
 ctx.restore();return launches.length>0||signature;
}

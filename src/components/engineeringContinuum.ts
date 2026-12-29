import {clamp,ease,FILM_DURATION} from './engineeringTimeline';

const W=1600,H=900;
const URLS={
 open:'/engineering/disassembly/shot-1.webp',closed:'/engineering/disassembly/shot-0.webp',
 die:'/engineering/continuum/die.webp',cap:'/engineering/continuum/cap.webp',
 desk:'/engineering/continuum/desk.webp',hand:'/engineering/continuum/hand.webp',
 model:'/engineering/source/0-900.webp',inference:'/engineering/source/1-900.webp',api:'/engineering/source/2-900.webp',
};
type Key=keyof typeof URLS;
type Assets=Partial<Record<Key,HTMLImageElement>>;
const lerp=(a:number,b:number,u:number)=>a+(b-a)*u;
const rgb=(r:number,g:number,b:number,a=1)=>`rgba(${r},${g},${b},${a})`;
function picture(ctx:CanvasRenderingContext2D,img:HTMLImageElement|undefined,x=0,y=0,w=W,h=H){if(img)ctx.drawImage(img,x,y,w,h);}
function camera(ctx:CanvasRenderingContext2D,s:number,x:number,y:number,fn:()=>void,roll=0,drop=0){
 ctx.save();ctx.translate(W/2,H/2);ctx.rotate(roll);ctx.translate(0,drop);
 const fx=s<=1?.5:Math.min(1-1/(2*s),Math.max(1/(2*s),x));
 const fy=s<=1?.5:Math.min(1-1/(2*s),Math.max(1/(2*s),y));
 ctx.scale(s,s);ctx.translate(-fx*W,-fy*H);fn();ctx.restore();
}
function fade(ctx:CanvasRenderingContext2D,a:number){if(a<=0)return;ctx.fillStyle=rgb(0,0,0,clamp(a));ctx.fillRect(0,0,W,H);}
function path(ctx:CanvasRenderingContext2D,points:number[][]){
 ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x*W,y*H):ctx.moveTo(x*W,y*H));
}
const signalRoutes=[
 [[.20,.47],[.26,.47],[.26,.32],[.32,.32],[.32,.54],[.45,.54],[.45,.44]],
 [[.22,.64],[.33,.64],[.33,.59],[.47,.59],[.47,.35],[.39,.35]],
 [[.52,.24],[.52,.41],[.57,.41],[.57,.58],[.66,.58],[.66,.43]],
 [[.80,.46],[.75,.46],[.75,.28],[.69,.28],[.69,.59],[.58,.59]],
 [[.78,.69],[.70,.69],[.70,.65],[.54,.65],[.54,.53],[.65,.53]],
 [[.43,.76],[.43,.67],[.50,.67],[.50,.48],[.55,.48],[.55,.36]],
];
// This is an explicitly illustrative visualization over a generated die,
// not a hardware pinout or actual optical appearance of a running chip.
function power(ctx:CanvasRenderingContext2D,t:number,amount:number){
 if(amount<=0)return;
 ctx.save();ctx.globalCompositeOperation='screen';ctx.lineCap='round';ctx.lineJoin='round';
 signalRoutes.forEach((route,i)=>{
  path(ctx,route);ctx.strokeStyle=rgb(245,187,92,.19*amount);ctx.lineWidth=2;ctx.stroke();
  const phase=((t*0.58+i*.17)%1+1)%1,count=route.length-1;const at=phase*count,j=Math.min(count-1,Math.floor(at)),f=at-j;
  const x=lerp(route[j][0],route[j+1][0],f)*W,y=lerp(route[j][1],route[j+1][1],f)*H;
  const g=ctx.createRadialGradient(x,y,0,x,y,30);g.addColorStop(0,rgb(255,237,154,.88*amount));g.addColorStop(.18,rgb(250,174,65,.66*amount));g.addColorStop(1,rgb(255,126,34,0));ctx.fillStyle=g;ctx.fillRect(x-30,y-30,60,60);
  ctx.beginPath();ctx.arc(x,y,3.2,0,Math.PI*2);ctx.fillStyle=rgb(255,244,186,amount);ctx.fill();
 });
 for(const [x,y] of [[.417,.48],[.634,.49]]){
   const a=amount*(.4+.2*Math.sin(t*5+x*10)),g=ctx.createRadialGradient(x*W,y*H,20,x*W,y*H,140);
   g.addColorStop(0,rgb(245,179,81,.22*a));g.addColorStop(1,rgb(245,179,81,0));ctx.fillStyle=g;ctx.fillRect(x*W-140,y*H-140,280,280);
 }
 ctx.restore();
}
function macro(ctx:CanvasRenderingContext2D,a:Assets,t:number){
 // Mirror the camera, cap motion and optical transition around the central
 // core activity. The photo at both ends is the EXACT final Wan frame.
 const u=t<=13.5?t-8:19-t,zoom=ease(0,2.35,u),lift=ease(2.3,4.4,u),dive=ease(3,4.5,u);
 const s=1+2.05*zoom;
 camera(ctx,s,.55,.47,()=>picture(ctx,a.open));
 if(lift>0){
  ctx.save();ctx.globalAlpha=lift;
  camera(ctx,1.16-.1*dive,.5,.51,()=>{picture(ctx,a.die);power(ctx,t,ease(11.65,12.5,t)*(1-ease(15.2,16.1,t)));});
  ctx.restore();
  if(a.cap&&lift<.995){
   ctx.save();ctx.globalAlpha=1-ease(.70,1,lift);
   camera(ctx,s,.55,.47,()=>{ctx.translate(0,-.59*H*lift);picture(ctx,a.cap);});
   ctx.restore();
  }
 }
}
// Render at editor resolution once per replay stage/tick; then map it onto
// the original generated laptop's four near-parallelogram display corners.
function screenTexture(canvas:HTMLCanvasElement,a:Assets,t:number,last:{key:string}){
 const stage=t<31.2?0:t<32.4?1:t<33.55?2:3;
 const cmds=['arduino-cli compile --fqbn esp32:esp32:esp32 firmware','python model.py','python app.py','npm run dev'];
 const start=[29.4,31.2,32.4,33.55][stage],command=cmds[stage];
 const typed=Math.floor(clamp((t-start)/.65)*command.length),key=`${stage}:${typed}:${t>start+.95}`;
 if(key===last.key)return;last.key=key;const c=canvas.getContext('2d');if(!c)return;
 const w=canvas.width,h=canvas.height;
 c.fillStyle='#101720';c.fillRect(0,0,w,h);
 c.fillStyle='#1b2632';c.fillRect(0,0,w,35);
 c.font='600 18px monospace';c.fillStyle='#e4e9ec';c.fillText(['firmware.ino  ·  illustrative','model.py  ·  project source','app.py  ·  project source','server.ts  ·  project source'][stage],22,24);
 if(stage===0){
  const lines=['// AquaSense — representative firmware logic','constexpr int SENSOR_PIN = 35;','constexpr int BUZZER_PIN = 25;','','void loop() {','  const int sample = analogRead(SENSOR_PIN);','  const float level = calibratedLevel(sample);','  updateThresholdAlert(level);','  publishTelemetry(level);','}'];
  c.font='21px monospace';
  lines.forEach((line,i)=>{c.fillStyle='#657684';c.fillText(String(i+1).padStart(2,'0'),20,69+i*28);c.fillStyle=i===0?'#8196a0':i===1||i===2?'#9bc6eb':'#d8e6eb';c.fillText(line,78,69+i*28)});
 }else{
  const img=a[(['model','inference','api'] as const)[stage-1]];
  if(img){const scale=Math.min(w/img.width,(h-158)/img.height);c.drawImage(img,(w-img.width*scale)/2,39,img.width*scale,img.height*scale);}
 }
 c.fillStyle='#0a1119';c.fillRect(0,h-126,w,126);c.fillStyle='#304250';c.fillRect(0,h-126,w,2);
 c.font='15px monospace';c.fillStyle='#93a7ad';c.fillText('TERMINAL  /  CINEMATIC REPLAY',20,h-102);
 c.font='19px monospace';c.fillStyle='#c1dfd4';c.fillText('❯ '+command.slice(0,typed)+(typed<command.length?'▌':''),20,h-69);
 if(t>start+.95){c.fillStyle='#7ee0be';c.fillText(['[compile] firmware target selected','[model] loading architecture','[inference] preparing image input','[server] starting development service'][stage],20,h-39);}
}
function cable(ctx:CanvasRenderingContext2D,t:number){
 const connect=ease(26.1,28.35,t),plugX=lerp(.168,.222,connect),plugY=lerp(.934,.77,connect);
 const x=plugX*W,y=plugY*H;
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 // The far end is seated in the laptop; the free connector physically
 // advances into the enclosure port, with slack following its position.
 function cord(){ctx.beginPath();ctx.moveTo(.319*W,.70*H);ctx.bezierCurveTo(.29*W,.79*H,.39*W,.98*H,.25*W,.965*H);ctx.bezierCurveTo(.14*W,.95*H,.17*W,(plugY+.12)*H,x,y+28);}
 cord();ctx.strokeStyle='#0009';ctx.lineWidth=22;ctx.stroke();
 cord();ctx.strokeStyle='#171a1d';ctx.lineWidth=14;ctx.stroke();
 cord();ctx.strokeStyle='#505356';ctx.lineWidth=3;ctx.stroke();
 // Metallic USB-C plug and molded cable grip, with soft contact shadow.
 ctx.translate(x,y);ctx.rotate(lerp(-.32,.03,connect));
 ctx.fillStyle='#0007';ctx.beginPath();ctx.ellipse(3,15,22,17,0,0,Math.PI*2);ctx.fill();
 const metal=ctx.createLinearGradient(-18,0,18,0);metal.addColorStop(0,'#6a7278');metal.addColorStop(.5,'#c7cbd0');metal.addColorStop(1,'#626b73');
 ctx.fillStyle=metal;ctx.beginPath();ctx.roundRect(-14,-14,28,22,6);ctx.fill();
 ctx.fillStyle='#191f23';ctx.beginPath();ctx.roundRect(-19,1,38,36,7);ctx.fill();
 ctx.fillStyle='#45494d';ctx.fillRect(-15,8,30,2);ctx.fillStyle='#282e32';ctx.fillRect(-15,30,30,3);
 ctx.restore();
 if(connect>.99&&t<30){
  ctx.save();ctx.globalCompositeOperation='screen';
  const m=ease(28.4,29.8,t);
  // tiny pulse marks the data-flow handoff, not actual light in a cable.
  const pX=lerp(.222,.319,m)*W,pY=(.77+.18*Math.sin(Math.PI*m)-.07*m)*H;
  const g=ctx.createRadialGradient(pX,pY,1,pX,pY,28);g.addColorStop(0,'#b3e0dc99');g.addColorStop(1,'#88c2c000');ctx.fillStyle=g;ctx.fillRect(pX-28,pY-28,56,56);ctx.restore();
 }
}
function display(ctx:CanvasRenderingContext2D,screen:HTMLCanvasElement,t:number){
 const glow=ease(28.4,29.4,t);if(!glow)return;
 ctx.save();ctx.globalAlpha=glow*.94;
 // 1600x900 plate, display based on measured inner screen corners.
 ctx.transform((.626-.284)*W/screen.width,(.142-.196)*H/screen.width,(.309-.284)*W/screen.height,(.594-.196)*H/screen.height,.284*W,.196*H);
 ctx.drawImage(screen,0,0);ctx.restore();
}
export function createEngineeringContinuum(canvas:HTMLCanvasElement){
 const ctx=canvas.getContext('2d',{alpha:false});const assets:Assets={};
 const pending=new Map<Key,HTMLImageElement>();const retryAt=new Map<Key,number>();
 const screen=document.createElement('canvas');screen.width=960;screen.height=540;
 const screenState={key:''};let dead=false,active=false,time=0;
 const size=()=>{const width=window.innerWidth<690?960:1440;canvas.width=width;canvas.height=width*9/16;};
 size();
 function get(key:Key,priority: 'high'|'low'='low'){
  if(dead||assets[key]||pending.has(key)||(retryAt.get(key)??0)>Date.now())return;
  const img=new Image();img.decoding='async';img.fetchPriority=priority;pending.set(key,img);
  img.onload=()=>{if(dead)return;assets[key]=img;pending.delete(key);if(key==='model'||key==='api'||key==='inference')screenState.key='';if(active)paint();};
  img.onerror=()=>{pending.delete(key);retryAt.set(key,Date.now()+10000);};img.src=URLS[key];
 }
 function deskScene(t:number){
  if(!ctx)return;
  const connect=ease(25.9,28.45,t),track=ease(28.35,30.3,t),close=ease(30,31,t),wide=ease(34.2,36.8,t);
  const z=lerp(lerp(4.5,2.65,connect),2.85,track);
  const scale=lerp(z,1.03,wide),focusX=lerp(lerp(.224,.465,track),.53,wide),focusY=lerp(lerp(.755,.375,track),.5,wide);
  const hit=ease(38.75,39.16,t),fall=ease(39.14,41.0,t);
  const roll=hit*.19+fall*1.27+Math.sin(t*29)*.022*hit*(1-fall);
  screenTexture(screen,assets,Math.max(30,t),screenState);
  // The falling camera looks at the dark textured floor after the impact.
  if(assets.desk&&fall>0){
   ctx.save();ctx.translate(W/2,H/2);ctx.rotate(roll);ctx.drawImage(assets.desk,0,.79*assets.desk.height,.42*assets.desk.width,.21*assets.desk.height,-W,-H,W*2,H*2);ctx.restore();fade(ctx,.58);
  }
  ctx.save();
  if(fall>0)ctx.globalAlpha=1-ease(39.65,40.85,t);
  camera(ctx,scale*(1+.17*hit),focusX,focusY,()=>{picture(ctx,assets.desk);cable(ctx,t);display(ctx,screen,t);},roll,-H*.98*fall);
  ctx.restore();
  const reach=ease(37.9,39.05,t);
  const release=ease(39.12,39.68,t);
  if(assets.hand&&reach>0&&release<1){
   ctx.save();
   const width=W*lerp(.18,1.45,reach),height=width*assets.hand.height/assets.hand.width;
   // Real occlusion: the palm stays opaque and sweeps out of view as the
   // camera falls, instead of dissolving into a transparent ghost.
   ctx.translate(lerp(W*1.13,W*.60,reach)+W*1.65*release,lerp(H*1.14,H*.51,reach)-H*.28*release);ctx.rotate(lerp(.34,-.12,reach)+.55*release);
   // The palm travels toward the lens and physically fills the image at impact.
   ctx.drawImage(assets.hand,-width*.49,-height*.43,width,height);
   ctx.restore();
  }
  if(t>=39.05&&t<39.23)fade(ctx,.5*Math.sin((t-39.05)/.18*Math.PI));
  fade(ctx,ease(40.2,41.65,t));if(t>=41.65)fade(ctx,1);
 }
 function paint(){
  if(dead||!ctx||!active)return;
  const ready=time<=8?!!assets.closed:time<19?!!assets.open:time<=25?!!assets.closed:time<26?!!assets.closed:!!assets.desk;
  if(!ready){canvas.style.visibility='hidden';return;}
  canvas.style.visibility='visible';
  ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.fillStyle='#080c10';ctx.fillRect(0,0,W,H);
  if(time<=8){picture(ctx,time>4?assets.open:assets.closed);return;}
  if(time<19){macro(ctx,assets,time);return;}
  if(time<=25){picture(ctx,time<22?assets.open:assets.closed);return;}
  if(time<26.0){
   const u=ease(25,26,time);
   camera(ctx,1+3.5*u,.558,.675,()=>picture(ctx,assets.closed));
   fade(ctx,.92*ease(25.55,26,time));return;
  }
  deskScene(time);fade(ctx,.92*(1-ease(26,26.55,time)));
 }
 return {update(t:number,visible:boolean){time=Math.min(FILM_DURATION,Math.max(0,t));active=visible;if(!visible){canvas.style.visibility='hidden';return;}
  get('closed','high');get('open','high');
  // Prioritize the next visual beat, then load the remaining three compact assets.
  if(time>=2){get('die',time>=6?'high':'low');get('cap');}
  if(time>=8){get('desk',time>=22?'high':'low');get('hand');get('model');get('inference');get('api');}
  if(time>=25&&!assets.desk){get('desk','high');}
  paint();
 },resize(){size();if(active)paint();},destroy(){dead=true;active=false;for(const img of pending.values()){img.onload=null;img.onerror=null;img.src='';}pending.clear();}};
}

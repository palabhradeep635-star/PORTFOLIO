'use client';
/**
 * EngineeringJourney Cinematic — a scroll-driven original conceptual system, from embedded
 * telemetry device to developer workstation. React + Three.js only.
 * Designed as a full-width sibling between About and Journey, not a sidebar.
 * Original studio scene; hardware and human geometry are illustrative, not scans. Telemetry and software output are simulated.
 */
import React,{useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const ease=(a:number,b:number,x:number)=>{const t=clamp((x-a)/(b-a));return t*t*t*(t*(t*6-15)+10);};
const beats=[
 {title:'From sensors',end:'to software.',tag:'Embedded IoT',detail:'I build systems that turn physical measurements into data people can use.',at:0,short:'Device'},
 {title:'Under the',end:'enclosure.',tag:'Mechanical design',detail:'Four threaded fasteners release the cover, exposing the sensing and radio modules.',at:.18,short:'Enclosure'},
 {title:'A signal',end:'takes shape.',tag:'Circuit design',detail:'The sensor measures temperature and humidity. An ESP32 prepares each reading for the radio.',at:.241,short:'Circuit'},
 {title:'Inside the',end:'silicon.',tag:'ESP32 · Concept cutaway',detail:'Fine gold wires connect the silicon die to its leads. The die layout is illustrative.',at:.351,short:'Silicon'},
 {title:'Back in',end:'alignment.',tag:'Assembly',detail:'The chip, shield and enclosure return to their seats before the fasteners tighten.',at:.47,short:'Assembly'},
 {title:'A serial',end:'connection.',tag:'USB · C++',detail:'Firmware packages each reading and sends it over USB to the workstation.',at:.57,short:'Firmware'},
 {title:'A moving',end:'window.',tag:'Data structures',detail:'A ring buffer keeps the latest 64 samples. Each insertion takes constant time.',at:.722,short:'Algorithms'},
 {title:'Models into',end:'applications.',tag:'Python · AI & ML · APIs',detail:'Here, Python prepares telemetry for inference. In my computer vision work, I use EfficientNet-B3 to classify plant disease.',at:.766,short:'Software'},
 {title:'Behind the',end:'systems.',tag:'Abhradeep Pal',detail:'I study computer science at Chandigarh University, with a focus on AI, embedded devices and full-stack software.',at:.966,short:'Engineer'},
] as const;
const beatAt=(p:number)=>p<.076?0:p<.213?1:p<.279?2:p<.393?3:p<.536?4:p<.697?5:p<.744?6:p<.887?7:8;

// High-dynamic-range studio reflections: two large strip softboxes and warm edge light.
// Generated as a linear float equirectangular texture for physically based metal shading.
function studioEnvironment(renderer:THREE.WebGLRenderer){
 const w=512,h=256,data=new Float32Array(w*h*4);
 const sources=[
 {dir:new THREE.Vector3(-.85,.78,.55).normalize(),width:.34,energy:5,color:[1,.93,.84]},
 {dir:new THREE.Vector3(.45,.95,-.65).normalize(),width:.38,energy:3,color:[.68,.83,1]},
 {dir:new THREE.Vector3(1,.25,.25).normalize(),width:.18,energy:3,color:[1,.42,.16]},
 {dir:new THREE.Vector3(0,1,.12).normalize(),width:.45,energy:1.25,color:[.94,.97,1]}
 ];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const theta=(1-(y+.5)/h)*Math.PI,phi=(x+.5)/w*Math.PI*2-Math.PI;
  const d=new THREE.Vector3(Math.cos(phi)*Math.sin(theta),Math.cos(theta),Math.sin(phi)*Math.sin(theta));
  let r=.013,g=.016,b=.025;
  const strip=(x:number,s:number)=>Math.exp(-Math.pow(x/s,8));
  const soft=strip(d.x+.4,.5)*strip(d.y-.70,.082)*(d.z<0?1:0),rim=strip(d.x-.73,.066)*strip(d.y-.33,.36)*(d.z<0?1:0);
  r+=soft*3.9+rim*8;g+=soft*5.9+rim*3;b+=soft*8+rim*1.2;
  for(const s of sources){const a=Math.acos(Math.min(1,Math.max(-1,d.dot(s.dir))));const f=s.energy*Math.exp(-Math.pow(a/s.width,4));r+=f*s.color[0];g+=f*s.color[1];b+=f*s.color[2];}
  const i=(y*w+x)*4;data[i]=r;data[i+1]=g;data[i+2]=b;data[i+3]=1;
 }
 const tx=new THREE.DataTexture(data,w,h,THREE.RGBAFormat,THREE.FloatType);tx.mapping=THREE.EquirectangularReflectionMapping;tx.colorSpace=THREE.LinearSRGBColorSpace;tx.needsUpdate=true;
 const pmrem=new THREE.PMREMGenerator(renderer);const map=pmrem.fromEquirectangular(tx);tx.dispose();pmrem.dispose();return map;
}
// A micro-roughness variation for brushed metal, not a painted-on shine.
function brushedTexture(){
 const w=256,h=512,bytes=new Uint8Array(w*h*4);let seed=78419;
 for(let y=0;y<h;y++){seed=(seed*1664525+1013904223)>>>0;const row=176+(seed>>>24)*.105;
  for(let x=0;x<w;x++){seed=(seed*1664525+1013904223)>>>0;const n=Math.round(row+(seed>>>24)*.035),i=(y*w+x)*4;bytes[i]=n;bytes[i+1]=n;bytes[i+2]=n;bytes[i+3]=255;}
 }
 const t=new THREE.DataTexture(bytes,w,h,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;
}

function createAssembly() {
  const root = new THREE.Group();
  const mat = (color: string, roughness = 0.65, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const pcb = mat('#123c35', .47, .10);
  const sensorPcb = mat('#18483d', .54, .05);
  const radioPcb = mat('#153932', .47, .10);
  const copper = mat('#d4a34e', .25, .91);
  const steel = mat('#aab4bd', .58, .91);steel.roughnessMap=brushedTexture();
  const dark = mat('#212220', .65, .1);
  const ceramic = mat('#827665', .8, .0);
  const solder = mat('#c8cdd3', .29, .90);
  const black = mat('#17191a', .46, .02);
  const silkscreen = mat('#b4b9ac', .9, .0);

  function box(parent: THREE.Object3D, w: number, h: number, d: number, x: number, y: number, z: number, material: THREE.Material, shadow = false) {
    const radius=Math.min(.045,Math.min(w,h,d)*.19);
    const m = new THREE.Mesh(shadow&&radius>.008?new RoundedBoxGeometry(w,h,d,3,radius):new THREE.BoxGeometry(w,h,d), material);
    m.position.set(x,y,z); m.castShadow = shadow; m.receiveShadow = true;
    parent.add(m); return m;
  }
  function group(parent: THREE.Object3D, x=0,y=0,z=0) { const g = new THREE.Group(); g.position.set(x,y,z); parent.add(g); return g; }
  function roundedRect(w:number,d:number,r:number) {
    const s = new THREE.Shape(), x=-w/2, y=-d/2;
    s.moveTo(x+r,y); s.lineTo(x+w-r,y); s.quadraticCurveTo(x+w,y,x+w,y+r);
    s.lineTo(x+w,y+d-r); s.quadraticCurveTo(x+w,y+d,x+w-r,y+d);
    s.lineTo(x+r,y+d); s.quadraticCurveTo(x,y+d,x,y+d-r);
    s.lineTo(x,y+r); s.quadraticCurveTo(x,y,x+r,y); return s;
  }
  function board(parent:THREE.Object3D,w:number,d:number,material:THREE.Material,holes:number[][], thickness=.075) {
    const shape=roundedRect(w,d,.12);
    for(const [x,z] of holes) { const h=new THREE.Path(); h.absarc(x,-z,.078,0,Math.PI*2,true); shape.holes.push(h); }
    const geo=new THREE.ExtrudeGeometry(shape,{depth:thickness,bevelEnabled:true,bevelThickness:.013,bevelSize:.013,bevelSegments:1,curveSegments:12});
    geo.rotateX(-Math.PI/2); geo.translate(0,-thickness/2,0);
    // UV-mapped solder mask and routed copper lanes, with real mounting hole geometry.
    const mask=document.createElement('canvas');mask.width=768;mask.height=Math.max(768,Math.round(768*d/w));const ctx=mask.getContext('2d')!,W=mask.width,H=mask.height;
    const px=(x:number)=>(x/w+.5)*W,py=(z:number)=>(z/d+.5)*H;
    ctx.fillStyle='#08332f';ctx.fillRect(0,0,W,H);ctx.lineJoin='round';
    for(let lane=0;lane<19;lane++){
      const side=lane%2?1:-1,z=-d*.42+lane*d*.045,from=side*w*.42,to=side*w*(.10+(lane%4)*.046),end=z+(lane%3-1)*d*.045;
      ctx.strokeStyle='#3e6550';ctx.lineWidth=5+(lane%3)*1.5;ctx.beginPath();ctx.moveTo(px(from),py(z));ctx.lineTo(px(to+side*w*.07),py(z));ctx.lineTo(px(to),py(end));ctx.lineTo(px(to),py(end+d*.075));ctx.stroke();
      ctx.strokeStyle='#527454';ctx.lineWidth=1.5;ctx.stroke();
      for(const [x,v] of [[from,z],[to,end+d*.075]]){ctx.fillStyle='#c3a064';ctx.beginPath();ctx.arc(px(x),py(v),4.5,0,Math.PI*2);ctx.fill();ctx.fillStyle='#1d2825';ctx.beginPath();ctx.arc(px(x),py(v),2.2,0,Math.PI*2);ctx.fill();}
    }
        for(let s of [-1,1])for(let k=0;k<24;k++){
     let z=H*(.092+k*.034),x=W*(.5+s*.437),end=W*(.5+s*(.052+.018*(k%10)));
     ctx.lineWidth=3;ctx.strokeStyle=k%2?'#306350':'#254e46';ctx.beginPath();ctx.moveTo(x,z);ctx.lineTo(x-s*W*.084,z);
     ctx.lineTo(x-s*W*.163,z+W*.079);ctx.lineTo(end,z+W*.079);ctx.stroke();
     ctx.fillStyle='#beab71';ctx.beginPath();ctx.arc(end,z+W*.079,4,0,7);ctx.fill();ctx.fillStyle='#0c1b19';ctx.beginPath();ctx.arc(end,z+W*.079,2.4,0,7);ctx.fill();
     if(k%4===0){ctx.font='bold 13px monospace';ctx.fillStyle='#b5c8b3';ctx.fillText('R'+(k+1),x-14,z-7)}
    }
ctx.strokeStyle='#8aada0';ctx.lineWidth=1.3;ctx.strokeRect(25,25,W-50,H-50);
    for(let k=0;k<5;k++){ctx.strokeStyle='#a2b4a3';ctx.lineWidth=1.3;ctx.strokeRect(px(-w*.31+k*w*.11),py(d*.24),w*.08/W*W*100,14);}
    ctx.fillStyle='#96b5a7';ctx.font='12px monospace';ctx.fillText('REV A / CONCEPT',34,H-35);
    const tx=new THREE.CanvasTexture(mask);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=4;
    const uv=geo.attributes.uv,positions=geo.attributes.position;for(let i=0;i<positions.count;i++)uv.setXY(i,positions.getX(i)/w+.5,.5-positions.getZ(i)/d);uv.needsUpdate=true;
    const pcbMaterial=(material as THREE.MeshStandardMaterial).clone();pcbMaterial.color.set('#e1e5dc');pcbMaterial.map=tx;pcbMaterial.roughness=.46;
    const m=new THREE.Mesh(geo,pcbMaterial); m.castShadow=true; m.receiveShadow=true;parent.add(m);
    for(const [x,z] of holes) { const r = new THREE.Mesh(new THREE.RingGeometry(.083,.126,20),copper);r.rotation.x=-Math.PI/2;r.position.set(x,thickness/2+.014,z);parent.add(r); }
    return m;
  }
  function label(parent:THREE.Object3D,text:string,w:number,d:number,x:number,y:number,z:number,ink='#343938',paper?:string) {
    const c=document.createElement('canvas');c.width=512;c.height=192;
    const ctx=c.getContext('2d')!;
    if(paper){ctx.fillStyle=paper;ctx.fillRect(0,0,c.width,c.height);}
    ctx.fillStyle=ink; ctx.font='600 62px Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,256,96,486);
    const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=4;
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({map:tx,transparent:!paper,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
    m.rotation.x=-Math.PI/2;m.position.set(x,y,z);parent.add(m);
  }
  function instancedBoxes(parent:THREE.Object3D,w:number,h:number,d:number,points:number[][],material:THREE.Material) {
    const mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(w,h,d),material,points.length);
    const matrix=new THREE.Matrix4();points.forEach((p,i)=>{matrix.makeTranslation(p[0],p[1],p[2]);mesh.setMatrixAt(i,matrix);});
    mesh.receiveShadow=true;parent.add(mesh);return mesh;
  }
  function trace(parent:THREE.Object3D,points:number[][],color='#867543') {
    const geo=new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(p[0],p[1],p[2])));
    const m=new THREE.Line(geo,new THREE.LineBasicMaterial({color,transparent:true,opacity:.75}));parent.add(m);
  }
  function chip(parent:THREE.Object3D,x:number,z:number,w:number,d:number,y=.10) {
    box(parent,w,.14,d,x,y+.04,z,black,true);
    const ports:number[][]=[]; for(let j=0;j<8;j++)for(const sign of [-1,1])ports.push([x+sign*(w/2+.045),y-.014,z-d*.42+j*d*.12]);
    instancedBoxes(parent,.11,.045,.044,ports,solder);
    const dot=new THREE.Mesh(new THREE.CircleGeometry(.035,12),silkscreen);dot.rotation.x=-Math.PI/2;dot.position.set(x-w*.32,y+.115,z-d*.30);parent.add(dot);
  }
  function passiveBank(parent:THREE.Object3D, points:number[][]) {
    instancedBoxes(parent,.14,.052,.08,points,ceramic);
    const ends=points.flatMap(([x,y,z])=>[[x-.073,y-.005,z],[x+.073,y-.005,z]]);
    instancedBoxes(parent,.036,.043,.083,ends,solder);
  }

  // Main ESP32 development board.
  const main=group(root,0,.16,0);
  board(main,2.10,4.02,pcb,[[-.82,-1.78],[.82,-1.78],[-.82,1.78],[.82,1.78]]);
  // Deliberately routed traces, not random decorative pattern.
  for(let i=0;i<9;i++){
    const z=-1.26+i*.27, sign=i%2?1:-1, x=sign*(.40+(i%3)*.11);
    trace(main,[[sign*.80,.059,z],[x,.059,z],[x,.059,z+.22],[sign*.17,.059,z+.22]],'#85764a');
  }
  // Gold-plated test pads, through-hole vias, tiny solder-mask markings.
  const ringGeo=new THREE.RingGeometry(.018,.037,18), viaGeo=new THREE.CircleGeometry(.019,16);
  for(let i=0;i<32;i++){
   const side=i%2?1:-1, z=-1.52+Math.floor(i/2)*.195;
   const pad=new THREE.Mesh(ringGeo,copper);pad.rotation.x=-Math.PI/2;pad.position.set(side*.68,.057,z);main.add(pad);
   const hole=new THREE.Mesh(viaGeo,black);hole.rotation.x=-Math.PI/2;hole.position.set(side*.68,.058,z);main.add(hole);
   if(i%3===0)trace(main,[[side*.68,.06,z],[side*.54,.06,z-.07],[side*.44,.06,z-.07]],'#bd9a5e');
  }
  for(const sign of [-1,1])for(let i=0;i<5;i++)label(main,['IO','GND','TX','RX','3V3'][i],.20,.09,sign*.75,.062,-1.29+i*.43,'#b7c5bd');
  const passives:number[][]=[];
  for(let i=0;i<6;i++) passives.push([-.54+i*.21,.085,.62],[-.54+i*.21,.085,1.16]);
  passiveBank(main,passives);
  chip(main,-.30,.89,.48,.46);
  chip(main,.38,1.10,.38,.39);
  // Voltage regulator and crystal.
  box(main,.35,.13,.30,.52,.12,.25,dark,true);box(main,.22,.02,.16,.52,.195,.25,steel);
  box(main,.30,.105,.16,-.52,.10,-.10,steel);
  // Tactile buttons, port pads.
  for(const x of [-.60,.60]) {
    box(main,.32,.065,.32,x,.095,1.55,solder);
    box(main,.20,.08,.20,x,.16,1.55,black,true);
  }
  label(main,'EN',.29,.115,-.61,.063,1.31,'#c1c4b6');
  label(main,'BOOT',.37,.115,.62,.063,1.31,'#c1c4b6');
  label(main,'DEV BOARD',.88,.22,0,.061,1.80,'#aaa99c');

  const rails=[group(root,-.87,.22,0),group(root,.87,.22,0)];
  rails.forEach((g,side)=>{
    box(g,.24,.23,3.28,0,.12,0,dark,true);
    const tails:number[][]=[],pins:number[][]=[];
    for(let i=0;i<15;i++){const z=-1.48+i*.212;tails.push([0,-.13,z]);pins.push([0,.30,z]);}
    instancedBoxes(g,.058,.30,.058,tails,copper);instancedBoxes(g,.061,.23,.061,pins,copper);
    const padPoints=Array.from({length:15},(_,i)=>[0,.244,-1.48+i*.212]);
    instancedBoxes(g,.095,.022,.095,padPoints,black);
  });

  const module=group(root,0,.255,-.65);
  board(module,1.43,1.88,radioPcb,[],.075);
  const sidePins:number[][]=[];for(let i=0;i<12;i++)for(const side of [-1,1])sidePins.push([side*.704,.009,-.78+i*.14]);
  instancedBoxes(module,.095,.06,.073,sidePins,copper);
  // RF shield is a separate stamped metal lid; the chip and passives are beneath it.
  const can=group(module,0,0,0);
  box(can,1.25,.045,1.22,0,.211,.27,steel,true);
  for(const x of [-.605,.605])box(can,.042,.15,1.22,x,.139,.27,steel,true);
  for(const z of [-.32,.86])box(can,1.25,.15,.042,0,.139,z,steel,true);
  label(can,'ESP32',.92,.30,0,.243,.15,'#343c3b');
  label(can,'2.4 GHz',.69,.19,0,.245,.49,'#5b6260');
  const packageGroup=group(module,0,.075,.27);
  box(packageGroup,.65,.045,.65,0,.003,0,black,true);
  const cap=group(packageGroup,0,.043,0);box(cap,.65,.049,.65,0,0,0,black,true);
  const contacts:number[][]=[];
  for(let i=0;i<12;i++){const q=-.27+i*.049;contacts.push([q,.005,-.337],[q,.005,.337],[-.337,.005,q],[.337,.005,q]);}
  instancedBoxes(packageGroup,.035,.018,.035,contacts,solder);
  label(cap,'ESP32',.49,.16,0,.027,0,'#acaeaa');
  const die=group(packageGroup,0,.035,0);
  box(die,.39,.028,.39,0,.015,0,mat('#a68b63',.25,.68),true);
  const silicon=mat('#525464',.24,.76),dieGold=mat('#c2a369',.28,.75);
  box(die,.32,.014,.32,0,.036,0,silicon,true);
  const dc=document.createElement('canvas');dc.width=1024;dc.height=1024;const d=dc.getContext('2d')!;
  d.fillStyle='#241c30';d.fillRect(0,0,1024,1024);
  let dseed=381;const rand=()=>{dseed=(Math.imul(dseed,1664525)+1013904223)>>>0;return dseed/4294967296;};
  // Original conceptual floorplan: SRAM arrays, logic blocks and interconnect.
  const regions=[[80,90,365,390],[480,90,455,230],[480,345,455,140],[80,520,225,410],[330,520,300,410],[655,520,280,410]];
  const colors=['#9f7662','#687d8c','#7c8b77','#857392','#b2855d','#727b9b'];
  regions.forEach(([x,y,w,h],ri)=>{
    d.fillStyle='#18191c';d.fillRect(x-7,y-7,w+14,h+14);d.fillStyle=colors[ri];d.fillRect(x,y,w,h);
    for(let j=0;j<Math.floor(h/6);j++){d.fillStyle=j%4===0?'rgba(238,205,150,.43)':'rgba(15,19,25,.42)';d.fillRect(x,y+j*6,w,1.8);}
    for(let i=0;i<Math.floor(w/9);i++){d.fillStyle='rgba(16,18,24,.38)';d.fillRect(x+i*9,y,1.7,h);}
    for(let i=0;i<150;i++){d.fillStyle=rand()>.5?'rgba(226,177,104,.34)':'rgba(18,20,28,.62)';d.fillRect(x+rand()*(w-7),y+rand()*(h-7),3+rand()*12,2+rand()*7);}
  });
  for(let i=0;i<35;i++){const v=38+i*28;d.fillStyle=i%3===0?'#d2ad74':'#a28762';d.fillRect(v,22,13,25);d.fillRect(v,977,13,25);d.fillRect(22,v,25,13);d.fillRect(977,v,25,13);}
  // Parallel bus lanes, staggered cell blocks and via arrays inside each region.
  for(const [x,y,w,h] of regions){
    for(let j=0;j<6;j++){
      const xx=x+w*(.05+j*.16);
      for(let k=0;k<3;k++){
        d.fillStyle=k===0?'#211f32':k===1?'#947f5e':'#e0bf8c';d.fillRect(xx+k*2,y+2,1.6,h-4);
      }
      for(let n=0;n<Math.floor(h/36);n++){
        d.fillStyle=n%3?'#353743':'#664d46';d.fillRect(xx+8,y+n*36+5,w*.095,23);
        for(let a=0;a<6;a++){d.fillStyle=(a%3)?'#a49172':'#646991';d.fillRect(xx+9,y+n*36+6+a*3.6,w*.087,1.5)}
      }
    }
    for(let j=0;j<Math.floor(h/80);j++){
      const yy=y+j*80+32;
      d.fillStyle='#292330';d.fillRect(x,yy,w,8);
      d.fillStyle='#e8ba80';d.fillRect(x,yy+2,w,1.6);
    }
  }
  for(let j=0;j<8;j++){d.fillStyle=j%2?'#9d8869':'#47394c';d.fillRect(452+j*3,65,1.7,438);d.fillRect(55,489+j*3,918,1.9)}
  const dieMap=new THREE.CanvasTexture(dc);dieMap.colorSpace=THREE.SRGBColorSpace;dieMap.anisotropy=4;
  const surface=new THREE.Mesh(new THREE.PlaneGeometry(.318,.318),new THREE.MeshStandardMaterial({map:dieMap,metalness:.38,roughness:.37,bumpMap:dieMap,bumpScale:.00016}));surface.rotation.x=-Math.PI/2;surface.position.y=.044;die.add(surface);
  const pads:number[][]=[];for(let k=0;k<9;k++){const v=-.15+k*.0375;pads.push([v,.045,-.17],[v,.045,.17],[-.17,.045,v],[.17,.045,v]);}instancedBoxes(die,.015,.008,.015,pads,dieGold);
  // Bond wires terminate on the package lead frame. The entire frame rises as one part.
  const lead=mat('#c89953',.235,.89),bond=mat('#ffc46b',.21,.93),epoxy=mat('#131921',.49,.08);
  box(die,.626,.022,.626,0,-.009,0,epoxy,true);
  const wireParts:THREE.BufferGeometry[]=[];
  for(let k=0;k<4;k++)for(let i=0;i<12;i++){
   const u=(i-5.5)/5.5;
   const point=(s:number,h:number,q:number)=>new THREE.Vector3(u*s,h,q).applyAxisAngle(new THREE.Vector3(0,1,0),k*Math.PI*.5);
   const q=point(.27,.009,.284);
   const finger=box(die,.028,.011,.097,q.x,q.y,q.z,lead);finger.rotation.y=k*Math.PI/2;
   const a=point(.139,.047,.151),b=point(.27,.015,.265);
   const curve=new THREE.CubicBezierCurve3(a,point(.15,.097,.166),point(.25,.081,.219),b);
   wireParts.push(new THREE.TubeGeometry(curve,24,.0022,8,false));
   for(const v of [a,b]){const ball=new THREE.SphereGeometry(.0052,10,8);ball.translate(v.x,v.y,v.z);wireParts.push(ball);}
  }
  const wiresGeo=mergeGeometries(wireParts,false);die.add(new THREE.Mesh(wiresGeo,bond));wireParts.forEach(g=>g.dispose());
  // Real relief at the periphery of the die and the decoupling network.
  for(let k=0;k<4;k++){
   const side=group(die);side.rotation.y=k*Math.PI/2;
   instancedBoxes(side,.004,.0018,.008,Array.from({length:35},(_,i)=>[-.149+i*.00869,.0446,.148]),dieGold);
  }
  const decouplers:number[][]=[];
  for(const s of [-1,1])for(let i=0;i<9;i++)decouplers.push([s*.49,.076,-.229+i*.117]);
  instancedBoxes(module,.119,.046,.054,decouplers,ceramic);
  instancedBoxes(module,.028,.052,.058,decouplers.flatMap(([x,y,z])=>[[x-.06,y,z],[x+.06,y,z]]),solder);
  for(const s of [-1,1])for(let j=0;j<12;j++){
   const z=-.78+j*.14;
   const c=new THREE.Mesh(new THREE.CylinderGeometry(.042,.052,.045,16),solder);c.position.set(s*.714,-.014,z);module.add(c);
  }
  const aerial=[[-.49,-.68],[-.49,-.87],[-.27,-.87],[-.27,-.59],[-.05,-.59],[-.05,-.87],[.17,-.87],[.17,-.59],[.39,-.59],[.39,-.87],[.55,-.87]];
  aerial.slice(1).forEach(([x,z],i)=>{const [a,b]=aerial[i];box(module,Math.abs(a-x)+.03,.006,Math.abs(z-b)+.03,(a+x)/2,.055,(b+z)/2,copper);});
  label(can,'WROOM  •  32',.67,.142,-.09,.245,.645,'#273037');
  for(let i=0;i<6;i++)for(let j=0;j<6;j++)if(((i*j+7*j+i*23)%7)<3)box(can,.026,.002,.026,.291+i*.034,.236,.56+j*.034,dark);
  box(module,.24,.07,.14,0,.10,.76,steel);
  
  // A meandered PCB antenna at the module's keep-out end.
  trace(module,[[-.49,.056,-.68],[-.49,.056,-.89],[-.27,.056,-.89],[-.27,.056,-.59],[-.05,.056,-.59],[-.05,.056,-.89],[.17,.056,-.89],[.17,.056,-.59],[.39,.056,-.59],[.39,.056,-.89],[.55,.056,-.89]],'#c0a15b');
  box(module,.15,.045,.12,-.54,.078,-.35,ceramic);
  box(module,.10,.045,.16,-.36,.078,-.37,black);

  const usb=group(root,0,.30,1.97);
  box(usb,.68,.19,.64,0,.09,0,steel,true);
  box(usb,.57,.106,.018,0,.09,.329,black);
  box(usb,.40,.036,.025,0,.07,.340,ceramic);
  for(const x of [-.30,.30])box(usb,.08,.035,.16,x,.003,-.12,solder);
  // Separate real-world breakout boards represent the source and destination.
  const sensor=group(root,-2.16,.15,.46);
  board(sensor,1.24,1.38,sensorPcb,[[-.43,-.48],[.43,-.48]]);
  box(sensor,.42,.12,.42,0,.116,-.04,dark,true);
  box(sensor,.29,.025,.29,0,.193,-.04,steel);
  const vent=new THREE.Mesh(new THREE.CircleGeometry(.038,16),black);vent.rotation.x=-Math.PI/2;vent.position.set(.075,.208,-.12);sensor.add(vent);
  passiveBank(sensor,[[-.32,.087,.27],[.00,.087,.27],[.32,.087,.27]]);
  box(sensor,.84,.15,.18,0,.13,.52,black,true);
  instancedBoxes(sensor,.055,.21,.055,[-.30,-.10,.10,.30].map(x=>[x,.31,.52]),copper);
  label(sensor,'SENSOR',.88,.24,0,.062,-.49,'#d0d3c5');

  const radio=group(root,2.12,.15,-.47);
  board(radio,1.33,1.72,radioPcb,[[-.46,-.65],[.46,-.65],[-.46,.65],[.46,.65]]);
  box(radio,.98,.17,1.05,0,.13,-.04,steel,true);
  label(radio,'LoRa',.76,.29,0,.223,-.06,'#3e4643');
  const radioPins:number[][]=[];for(let i=0;i<5;i++)for(const side of [-1,1])radioPins.push([side*.54,.018,-.34+i*.17]);
  instancedBoxes(radio,.11,.06,.065,radioPins,copper);
  box(radio,.42,.12,.27,0,.12,.64,copper,true);
  box(radio,.26,.06,.21,0,.22,.64,black);
  label(radio,'RADIO',.8,.22,0,.063,-.63,'#d0d3c5');

  // Wires follow the modeled ports during assembly/disassembly. A short moving
  // signal segment follows each existing wire, rather than floating particles.
  type Wire={line:THREE.Line;signal:THREE.Line;curve:THREE.CatmullRomCurve3};
  function wire(color:string):Wire {
    const points = new Float32Array(48*3);
    const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position',new THREE.BufferAttribute(points,3));geometry.setDrawRange(0,48);
    const line=new THREE.Line(geometry,new THREE.LineBasicMaterial({color,transparent:true,opacity:.70}));
    line.frustumCulled=false;root.add(line);
    const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(10*3),3));sg.setDrawRange(0,10);
    const signal=new THREE.Line(sg,new THREE.LineBasicMaterial({color:'#e25837',transparent:true,opacity:.95}));signal.frustumCulled=false;root.add(signal);
    return {line,signal,curve:new THREE.CatmullRomCurve3([new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()])};
  }
  const wires=[wire('#6d6e60'),wire('#90784f'),wire('#6d6e60'),wire('#90784f')];
  function updateWire(w:Wire,a:THREE.Vector3,b:THREE.Vector3,active:boolean,pulse:number,lane:number){
    const dir=b.x>a.x?1:-1, bend=.32+lane*.16;
    w.curve.points[0].copy(a);
    w.curve.points[1].set(a.x+dir*.38,Math.max(a.y,b.y)+.28,a.z+bend);
    w.curve.points[2].set(b.x-dir*.32,Math.max(a.y,b.y)+.20,b.z+bend);
    w.curve.points[3].copy(b);
    const arr=w.line.geometry.attributes.position as THREE.BufferAttribute;
    for(let j=0;j<48;j++){const p=w.curve.getPoint(j/47); arr.setXYZ(j,p.x,p.y,p.z);}arr.needsUpdate=true;
    w.signal.visible=active;
    if(active){const seg=w.signal.geometry.attributes.position as THREE.BufferAttribute;for(let j=0;j<10;j++){const p=w.curve.getPoint(clamp(pulse+j*.009));seg.setXYZ(j,p.x,p.y,p.z);}seg.needsUpdate=true;}
  }
  function update(open:number,explode:number,pulse:number,animate:boolean){
    const e=explode;
    main.position.set(0,.16+open*.2+e*.08,0);
    module.position.set(0,.255+open*.2+e*.64,-.65);
    const shieldLift=ease(.015,.38,e),shieldSlide=ease(.19,.61,e),chipLift=ease(.40,.705,e),chipSlide=ease(.535,.84,e);
    can.position.set(shieldSlide*1.46,shieldLift*.72,-shieldSlide*.91);
    cap.position.set(-chipSlide*.965,.043+chipLift*.535,-chipSlide*.39);
    packageGroup.position.set(0,.075+ease(.67,.86,e)*.13,.27);
    die.visible=e>.44;
    die.position.set(0,.046+ease(.82,1,e)*.288,0);
    usb.position.set(0,.30+open*.2+e*.30,1.97+e*.24);
    rails[0].position.set(-.87-e*.37,.22+open*.2+e*.12,0);
    rails[1].position.set(.87+e*.37,.22+open*.2+e*.12,0);
    sensor.position.set(-2.16-e*.22,.15+open*.2+e*.10,.46);
    radio.position.set(2.12+e*.22,.15+open*.2+e*.14,-.47);
    for(let i=0;i<2;i++){
      const offset=i*.14;
      updateWire(wires[i],new THREE.Vector3(sensor.position.x-.15+offset,sensor.position.y+.31,sensor.position.z+.52),new THREE.Vector3(rails[0].position.x,rails[0].position.y+.30,.4+offset),animate,pulse,i);
      updateWire(wires[i+2],new THREE.Vector3(rails[1].position.x,rails[1].position.y+.30,-.52+offset),new THREE.Vector3(radio.position.x-.54,radio.position.y+.10,radio.position.z-.15+offset),animate,pulse,i);
    }
  }
  const anchor=(obj:THREE.Object3D,y:number,z:number)=>{const g=new THREE.Object3D();g.position.set(0,y,z);obj.add(g);return g;};
  return {root,update,box,group,roundedRect,mat,board,label,anchors:{shield:anchor(can,.24,.27),package:anchor(packageGroup,.08,0),radio:anchor(radio,.225,-.04),sensor:anchor(sensor,.21,-.04)}};
}

function buildWorld(){
 const a=createAssembly(),{box,group,mat,roundedRect,label}=a;
 const scene=new THREE.Group(),device=group(scene,-2.15,.02,.42);device.scale.setScalar(.50);device.add(a.root);a.root.position.y=.30;
 const shell=mat('#414f60',.43,.72),edge=mat('#8a9094',.26,.88),rubber=mat('#101215',.77),metal=mat('#c8ccd1',.38,.94),dark=mat('#111518',.62,.12),gold=mat('#c0a069',.29,.9);shell.roughnessMap=brushedTexture();shell.roughnessMap.repeat.set(1.5,1.5);shell.bumpMap=shell.roughnessMap;shell.bumpScale=.006;
 function plate(parent:THREE.Object3D,w:number,d:number,h:number,x:number,y:number,z:number,m:THREE.Material,r=.19){
  const geo=new THREE.ExtrudeGeometry(roundedRect(w,d,r),{depth:h,bevelEnabled:true,bevelThickness:.045,bevelSize:.045,bevelSegments:3,curveSegments:20});geo.rotateX(-Math.PI/2);geo.translate(0,-h/2,0);
  const mesh=new THREE.Mesh(geo,m);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
 }
 function cyl(parent:THREE.Object3D,r:number,h:number,x:number,y:number,z:number,m:THREE.Material,r2=r){const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r2,h,r>.14?72:32),m);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
 function sphere(parent:THREE.Object3D,x:number,y:number,z:number,sx:number,sy:number,sz:number,m:THREE.Material){const mesh=new THREE.Mesh(new THREE.SphereGeometry(1,32,20),m);mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;}
 function rod(parent:THREE.Object3D,p1:THREE.Vector3,p2:THREE.Vector3,r:number,m:THREE.Material,r2=r){const delta=p2.clone().sub(p1);const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r2,delta.length(),24),m);mesh.position.copy(p1).add(p2).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());mesh.castShadow=true;parent.add(mesh);return mesh;}
 const base=group(device);
 plate(base,6.62,4.94,.20,0,.13,0,shell,.10);
 plate(base,6.65,4.96,.023,0,.238,0,edge,.10);
 plate(base,6.46,4.77,.055,0,.27,0,rubber,.15);
 for(const x of [-2.8,2.8])for(const z of [-2.0,2.0]){
  cyl(base,.19,.13,x,.01,z,rubber);cyl(base,.13,.32,x,.39,z,edge);cyl(base,.095,.025,x,.565,z,gold);
 }
 const walls=group(device);
 // Separate side panels so the cavity, not an invisible wall, reveals the board.
 const left=group(walls,-3.20,.75,0),right=group(walls,3.20,.75,0);
 box(left,.19,.92,4.62,0,0,0,shell,true);box(right,.19,.92,4.62,0,0,0,shell,true);
 const front=group(walls,0,.75,2.34),back=group(walls,0,.75,-2.34);
 // Front split creates a physical opening for USB instead of a painted port.
 box(front,2.87,.92,.19,-1.88,0,0,shell,true);box(front,2.87,.92,.19,1.88,0,0,shell,true);
 box(front,.89,.36,.19,0,.28,0,shell,true);box(front,.89,.34,.19,0,-.29,0,shell,true);
 box(back,6.55,.92,.19,0,0,0,shell,true);
 for(const p of [left,right])for(let i=0;i<7;i++)box(p,.204,.055,.24,0,.14,-1.5+i*.28,dark);
 const lid=group(device,0,1.31,0);
 const graphite=mat('#19222a',.36,.74),titanium=mat('#738391',.30,.87),orange=mat('#e9571b',.34,.39),inset=mat('#070a0e',.69,.14);
 const mill=(p:THREE.Object3D,w:number,d:number,h:number,x:number,y:number,z:number,r:number,m:THREE.Material,b=.008)=>{
  const g=new THREE.ExtrudeGeometry(roundedRect(w,d,Math.min(w/2,d/2,r)),{depth:h,curveSegments:12,bevelEnabled:true,bevelSegments:3,bevelSize:b,bevelThickness:b});g.rotateX(-Math.PI/2);g.translate(0,-h/2,0);
  const mesh=new THREE.Mesh(g,m);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;p.add(mesh);return mesh;
 };
 function bezel(p:THREE.Object3D,w:number,d:number,r:number,x:number,y:number,z:number,width:number,m:THREE.Material){
  const path=roundedRect(w,d,r).getPoints(14).slice(0,-1).map(q=>new THREE.Vector3(q.x,0,-q.y));
  const curve=new THREE.CatmullRomCurve3(path,true);const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,160,width,8,true),m);mesh.position.set(x,y,z);p.add(mesh);
 }
 const coverShape=roundedRect(6.57,4.88,.24);
 const screwX=2.84,screwZ=2.02;
 for(const x of [-screwX,screwX])for(const z of [-screwZ,screwZ]){
  const hole=new THREE.Path();hole.absarc(x,-z,.193,0,Math.PI*2,true);coverShape.holes.push(hole);
  cyl(lid,.185,.040,x,.055,z,inset);cyl(lid,.179,.02,x,.079,z,titanium);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.2,.009,8,64),edge);ring.rotation.x=Math.PI/2;ring.position.set(x,.126,z);lid.add(ring);
  cyl(base,.165,.76,x,.68,z,graphite);cyl(base,.131,.033,x,1.074,z,gold);cyl(base,.086,.034,x,1.077,z,inset);
 }
 const lidGeo=new THREE.ExtrudeGeometry(coverShape,{depth:.18,bevelEnabled:true,bevelSize:.032,bevelThickness:.032,bevelSegments:6,curveSegments:24});lidGeo.rotateX(-Math.PI/2);lidGeo.translate(0,-.09,0);
 const cover=new THREE.Mesh(lidGeo,shell);cover.castShadow=true;cover.receiveShadow=true;lid.add(cover);
 mill(lid,6.57,4.88,.025,0,-.133,0,.235,graphite);
 bezel(lid,6.58,4.89,.24,0,-.105,0,.016,titanium);
 bezel(lid,6.25,4.55,.30,0,.12,0,.009,graphite);
 bezel(lid,6.22,4.52,.30,0,.119,0,.007,titanium);
 mill(lid,6.45,4.76,.038,0,-.165,0,.215,rubber);
 // A recessed glass instrument panel, cut fins and an independent encoder.
 const display=group(lid,-.73,.129,.35);
 mill(display,3.38,1.99,.059,0,.021,0,.134,inset);
 bezel(display,3.31,1.92,.12,0,.057,0,.015,titanium);
 mill(display,3.21,1.82,.032,0,.063,0,.096,graphite);
 const dc=document.createElement('canvas');dc.width=1024;dc.height=540;const dctx=dc.getContext('2d')!;
 const dt=new THREE.CanvasTexture(dc);dt.colorSpace=THREE.SRGBColorSpace;dt.anisotropy=8;
 const dp=new THREE.Mesh(new THREE.PlaneGeometry(3.10,1.68),new THREE.MeshBasicMaterial({map:dt,toneMapped:false}));dp.rotation.x=-Math.PI/2;dp.position.y=.097;display.add(dp);
 function drawOLED(t:number){
  const c=dctx;c.fillStyle='#061016';c.fillRect(0,0,1024,540);
  const write=(s:string,x:number,y:number,f:string,k='#d5f5f5')=>{c.fillStyle=k;c.font=f;c.fillText(s,x,y)};
  write('ENVIRONMENT',42,65,'bold 38px monospace','#91adaf');write('LORA',763,62,'bold 35px monospace','#cdecea');
  for(let i=0;i<4;i++)c.fillRect(885+i*23,60-11*i,15,11+i*11);
  c.fillStyle='#284049';c.fillRect(42,91,940,3);c.fillRect(619,125,2,174);
  write((24.6+.17*Math.sin(t*.19)).toFixed(1),30,290,'bold 214px Arial');write('°C',459,195,'72px Arial','#7fcbc8');
  write('HUMIDITY',665,164,'33px monospace','#91adaf');write('57 %',660,282,'bold 110px Arial','#ffae71');
  for(let i=0;i<20;i++){c.fillStyle='#182d34';c.fillRect(44+i*49,352,2,134)}
  for(let i=0;i<4;i++)c.fillRect(44,354+i*43,934,2);
  c.beginPath();for(let i=0;i<=125;i++){const a=i+t*.65,y=416+Math.sin(a*.19)*31+Math.cos(a*.064)*18+Math.sin(a*1.87)*6; c.lineTo(44+i*7.45,y)}
  c.strokeStyle='#77d6ce';c.lineWidth=5;c.stroke();c.lineTo(975,495);c.lineTo(44,495);c.fillStyle='rgba(68,182,177,.13)';c.fill();
  const gr=c.createLinearGradient(0,0,990,320);gr.addColorStop(0,'rgba(178,221,255,.14)');gr.addColorStop(.45,'rgba(178,221,255,.02)');gr.addColorStop(1,'rgba(112,183,214,.07)');c.fillStyle=gr;c.fillRect(0,0,1024,540);dt.needsUpdate=true;
 }
 drawOLED(0);
 // Rear heat sink, raised ribs with a satin bevel.
 mill(lid,4.93,.89,.018,0,.13,-1.47,.075,graphite);
 for(let i=0;i<31;i++)mill(lid,.082,.83,.084,-2.34+i*.156,.181,-1.47,.038,shell,.011);
 label(lid,'F I E L D   /   0 1',2.55,.51,-1.11,.134,1.84,'#e2e6e5');
 label(lid,'ENV   •   TELEMETRY',1.88,.27,1.40,.135,1.84,'#acb6bc');
 mill(lid,.092,.231,.014,-2.45,.138,1.84,.02,orange);
 const knob=group(lid,1.87,.134,.21);
 cyl(knob,.64,.033,0,.015,0,inset);cyl(knob,.551,.06,0,.062,0,titanium);
 cyl(knob,.523,.067,0,.104,0,orange);cyl(knob,.524,.24,0,.253,0,graphite,.537);
 for(let i=0;i<78;i++){let t=i*Math.PI/39;const cut=box(knob,.022,.203,.035,.523*Math.sin(t),.252,.523*Math.cos(t),shell);cut.rotation.y=t;}
 cyl(knob,.477,.036,0,.390,0,edge,.522);cyl(knob,.472,.012,0,.410,0,graphite);
 for(let j=0;j<10;j++){const ring=new THREE.Mesh(new THREE.TorusGeometry(.09+j*.037,.0026,5,80),shell);ring.rotation.x=Math.PI/2;ring.position.y=.417;knob.add(ring);}
 mill(knob,.037,.174,.005,0,.423,-.353,.017,orange,.003);
 for(let i=-13;i<=13;i++){let t=i*.165;const mark=box(lid,.016,.006,i%3?.051:.1,1.87+Math.sin(t)*.748,.128,.21-Math.cos(t)*.748,i===0?orange:titanium);mark.rotation.y=-t;}
 const status=new THREE.MeshStandardMaterial({color:'#ff8437',emissive:'#ff5c16',emissiveIntensity:1.5,roughness:.25});
 for(let j=0;j<3;j++){cyl(lid,.072,.034,1.46+j*.34,.145,1.265,graphite);sphere(lid,1.46+j*.34,.163,1.265,.048,.023,.048,j===0?status:dark);}
 const frontBadge=group(front,-1.75,.025,.105);
 const badgeCanvas=document.createElement('canvas');badgeCanvas.width=768;badgeCanvas.height=128;
 const bc=badgeCanvas.getContext('2d')!;bc.fillStyle='#141a21';bc.fillRect(0,0,768,128);bc.fillStyle='#dde4e7';bc.font='bold 52px monospace';bc.fillText('AP   /   NODE   01',40,82);bc.fillStyle='#ee6938';bc.fillRect(0,0,14,128);
 const badgeMap=new THREE.CanvasTexture(badgeCanvas);badgeMap.colorSpace=THREE.SRGBColorSpace;badgeMap.anisotropy=8;
 const badgeMesh=new THREE.Mesh(new THREE.PlaneGeometry(1.92,.32),new THREE.MeshBasicMaterial({map:badgeMap}));frontBadge.add(badgeMesh);
 const socket=group(front,0,-.066,.109);socket.rotation.x=Math.PI/2;
 mill(socket,.83,.296,.031,0,.011,0,.143,graphite);mill(socket,.671,.218,.06,0,.03,0,.107,titanium);mill(socket,.612,.166,.016,0,.062,0,.081,inset);
 mill(socket,.49,.04,.016,0,.077,0,.019,dark,.002);
 for(let j=-5;j<=5;j++)box(socket,.019,.011,.024,j*.039,.087,0,gold);
 for(let i=0;i<18;i++)for(let j=0;j<3;j++){const x=1.08+i*.096+(j%2)*.046,y=-.11+j*.094;cyl(front,.034,.016,x,y,.098,inset).rotation.x=Math.PI/2;}
 const screws:THREE.Group[]=[];
 for(const x of [-screwX,screwX])for(const z of [-screwZ,screwZ]){
  const screw=group(device,x,1.45,z);
  cyl(screw,.071,.477,0,-.266,0,metal);cyl(screw,.071,.05,0,-.525,0,metal,.053);
  const sh=new THREE.Shape();sh.absarc(0,0,.144,0,Math.PI*2,false);
  const hole=new THREE.Path();for(let k=0;k<96;k++){const t=-k*Math.PI/48,r=.069+.012*Math.cos(6*t);if(k===0)hole.moveTo(r,0);else hole.lineTo(r*Math.cos(t),r*Math.sin(t))}hole.closePath();sh.holes.push(hole);
  const g=new THREE.ExtrudeGeometry(sh,{depth:.06,bevelSize:.007,bevelThickness:.009,bevelSegments:4,curveSegments:32});g.rotateX(-Math.PI/2);
  const head=new THREE.Mesh(g,metal);head.position.y=-.043;head.castShadow=true;screw.add(head);cyl(screw,.097,.012,0,-.032,0,inset);
  const path=Array.from({length:225},(_,i)=>{const t=i/224,a=t*Math.PI*16;return new THREE.Vector3(.075*Math.cos(a),-.494+t*.418,.075*Math.sin(a))});
  screw.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),224,.011,8,false),titanium));screws.push(screw);
 }
 // Laptop, machined aluminium, hinge, inset glass and individual keycaps.
 const ws=group(scene,2.25,.02,-.05),alu=mat('#29303a',.56,.69),key=mat('#171b1e',.61,.06),glass=mat('#11151a',.19,.30);alu.roughnessMap=brushedTexture();
 mill(ws,4.55,3.35,.15,0,.12,0,.14,alu,.026);
 mill(ws,4.34,3.13,.04,0,.218,0,.12,alu);
 for(let row=0;row<5;row++)for(let col=0;col<12;col++){
  const xp=-1.92+col*.349,zp=-1.00+row*.33;
  if(row===4&&col>=3&&col<=8)continue;
  box(ws,.302,.062,.259,xp,.267,zp,key,true);
 }
 box(ws,2.02,.062,.26,0,.267,.32,key);
 const legends=document.createElement('canvas');legends.width=1024;legends.height=448;const lc=legends.getContext('2d')!;
 lc.font='22px monospace';lc.textAlign='center';lc.textBaseline='middle';lc.fillStyle='#b9bdbf';
 const rows=['1234567890-=','QWERTYUIOP[]','ASDFGHJKL;\\','ZXCVBNM,./  ','⌘⌥  ░░░░  ↵ '];
 for(let r=0;r<5;r++)for(let j=0;j<12;j++){if(r===4&&j>=3&&j<=8)continue;lc.fillText(rows[r][j]||'·',42.7+j*85.3,44.8+r*89.6);}
 const legendMap=new THREE.CanvasTexture(legends);legendMap.colorSpace=THREE.SRGBColorSpace;
 const legendMesh=new THREE.Mesh(new THREE.PlaneGeometry(4.19,1.65),new THREE.MeshBasicMaterial({map:legendMap,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));legendMesh.rotation.x=-Math.PI/2;legendMesh.position.set(0,.303,-.34);ws.add(legendMesh);
 // Side USB-C cutout, audio jack, rubber feet, speaker perforations.
 box(ws,.04,.11,.29,-2.279,.14,.72,dark,true);box(ws,.046,.055,.22,-2.286,.14,.72,key);
 for(const x of [-1.99,1.99])for(const z of [-1.37,1.37])box(ws,.24,.044,.22,x,.009,z,rubber,true);
 
 mill(ws,1.52,.73,.014,0,.253,1.13,.055,mat('#43505c',.47,.68));
 for(const x of [-1.65,1.65]){const hinge=cyl(ws,.09,.65,x,.23,-1.49,glass);hinge.rotation.z=Math.PI/2;}
 const lidScreen=group(ws,0,.28,-1.5);lidScreen.rotation.x=-.13;
 box(lidScreen,4.54,2.9,.14,0,1.43,0,alu,true);
 box(lidScreen,4.38,2.75,.042,0,1.43,.085,glass,true);
 const screenCanvas=document.createElement('canvas');screenCanvas.width=1280;screenCanvas.height=800;
 const screenCtx=screenCanvas.getContext('2d')!;const screenMap=new THREE.CanvasTexture(screenCanvas);screenMap.colorSpace=THREE.SRGBColorSpace;screenMap.anisotropy=4;
 const screen=new THREE.Mesh(new THREE.PlaneGeometry(4.15,2.52),new THREE.MeshBasicMaterial({map:screenMap,color:0xffffff}));screen.position.set(0,1.43,.112);lidScreen.add(screen);sphere(lidScreen,0,2.79,.113,.032,.032,.008,dark);
 function screenPaint(mode:number,tick=0){
  const c=screenCtx, temp=24.6+Math.sin(tick*.53)*.4,rh=57+Math.round(Math.sin(tick*.31)*2),normalized=(temp-24)/2;
  const names=['firmware.cpp','sample_buffer.cpp','inference.py','api / telemetry','Telemetry dashboard'];
  c.fillStyle='#1d252b';c.fillRect(0,0,1280,800);c.fillStyle='#242c31';c.fillRect(0,0,1280,62);
  c.fillStyle='#dddcd6';c.font='25px monospace';c.fillText('field-node  /  '+names[mode],25,40);
  c.fillStyle='#bc956e';c.font='18px monospace';c.fillText('SIMULATED WORKFLOW',1000,40);
  const text=(v:string,x:number,y:number,size=23,color='#d5d7cf')=>{c.fillStyle=color;c.font=size+'px monospace';c.fillText(v,x,y,x===280?595:x===15?184:x===920?307:1270-x);};
  const chart=(x:number,y:number,w:number,h:number)=>{c.strokeStyle='#3b464c';c.lineWidth=1;for(let j=0;j<5;j++){c.beginPath();c.moveTo(x,y+j*h/4);c.lineTo(x+w,y+j*h/4);c.stroke();}c.strokeStyle='#df9c67';c.lineWidth=3;c.beginPath();for(let i=0;i<64;i++){const yy=y+h*.5+Math.sin(i*.24+tick*.25)*h*.22+Math.sin(i*.83)*h*.10;i?c.lineTo(x+i*w/63,yy):c.moveTo(x,yy);}c.stroke();};
  if(mode===4){
    text('Environmental telemetry',48,126,42,'#ede5d4');text('FIELD NODE   /   DEMO',49,165,19,'#a8aaa5');
    const metrics=[['TEMPERATURE',temp.toFixed(1)+' °C'],['HUMIDITY',rh+' %'],['NORMALIZED',normalized.toFixed(2)]];
    metrics.forEach(([title,value],i)=>{const x=48+i*405;c.fillStyle='#242d31';c.fillRect(x,205,375,145);text(title,x+20,245,20,'#a4aca5');text(value,x+20,312,45,'#e9e1d1');});
    text('Temperature · recent samples',49,406,26,'#d8d4c7');chart(52,445,1175,230);
    text('Demo data    /    ESP32    /    USB serial',49,748,18,'#aab1ad');screenMap.needsUpdate=true;return;
  }
  c.fillStyle='#20272c';c.fillRect(0,62,205,738);text('WORKSPACE',20,105,20,'#9da8a7');
  const files=['firmware.cpp','sample_buffer.cpp','inference.py','api.ts','dashboard.tsx'];
  files.forEach((f,i)=>{if(i===mode){c.fillStyle='#354047';c.fillRect(0,126+i*42,205,39);}text(f,15,153+i*42,17,i===mode?'#e9dfc9':'#9eaaa9');});
  const snippets=[
   ['#include <Arduino.h>','void loop() {','  Sample s = readSensors();','  Packet pkt = encode(s);','  Serial.write(pkt.bytes,','               pkt.length);','  delay(1000);','}'],
   ['std::array<Sample, 64> buf;','size_t head = 0;','void push(Sample s) {','  buf[head] = s;','  head = (head + 1) % 64;','}','// constant-time update','// bounded memory'],
   ['import numpy as np','import onnxruntime as ort','def preprocess(sample):','    return (sample - mean) / std','x = preprocess(sample)','y = session.run(None, {','    "input": x[None, :]','})'],
   ['app.get("/api/telemetry",','  async (req, res) => {','    const row = await db.latest();','    res.json({','      temperature: row.temp,','      humidity: row.humidity','    });','  });']
  ];
  snippets[mode].forEach((line,i)=>{text(String(i+1).padStart(2,'0'),228,120+i*49,20,'#6f8184');text(line,280,120+i*49,25,line.startsWith('#')||line.startsWith('//')?'#8da188':line.includes('import')||line.includes('void')||line.includes('async')?'#e0a778':'#d9d9cd');});
  c.fillStyle='#222a30';c.fillRect(900,85,355,510);
  if(mode===1){
   text('RING BUFFER',920,121,21,'#e0c9a8');for(let i=0;i<16;i++){const col=i%4,row=Math.floor(i/4),x=920+col*79,y=154+row*63;c.fillStyle=i===tick%16?'#996d4d':'#3b474d';c.fillRect(x,y,68,51);text(String(i),x+14,y+32,21);}
   text('O(1) insertion',920,452,23);text('16 of 64 slots',920,488,18,'#a4b0ae');
  }else{ text(mode===0?'SERIAL SAMPLE':mode===2?'MODEL INPUT':'API RESPONSE',920,122,20,'#e0c9a8');text(temp.toFixed(1)+' °C',920,186,39);text(rh+'% RH',920,237,30);chart(920,275,310,150);text(mode===2?'x₀ = '+normalized.toFixed(2):mode===3?'GET /telemetry':'115200 baud',920,481,21,'#d4a47d'); }
  c.fillStyle='#101619';c.fillRect(205,625,1075,175);text(mode===0?'SERIAL MONITOR':mode===1?'ALGORITHM / BOUNDED QUEUE':mode===2?'INFERENCE / PREPROCESS':'API / PERSISTENCE',230,667,21,'#c5d3b9');
  text('[demo '+String(tick).padStart(3,'0')+']  TEMP '+temp.toFixed(1)+' C   RH '+rh+'%   normalized '+normalized.toFixed(2),230,716,20);
  text('Demo stream    /    USB serial    /    ESP32',230,756,19,'#8f9c9c');screenMap.needsUpdate=true;
 }
 screenPaint(0);
 // One continuous 3D workspace, throughout the sequence. No crossfade or film still.
 const worktop=group(scene);
 const wallMat=mat('#11171c',.94,.0);
 const wall=box(worktop,100,70,.25,0,-.20,-6.30,wallMat,true);
 const floorMat=mat('#242526',.95,.01);const roomFloor=box(worktop,26,.18,26,0,-9.49,2.0,floorMat);roomFloor.receiveShadow=true;

 const wood=mat('#69584e',.61,.05);
 const woodCan=document.createElement('canvas');woodCan.width=1024;woodCan.height=512;const wc=woodCan.getContext('2d')!;
 wc.fillStyle='#44362b';wc.fillRect(0,0,1024,512);let seed=107;
 for(let j=0;j<1500;j++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const y=(seed%512);const a=.025+(seed%11)*.008;wc.strokeStyle=j%3?'rgba(15,10,7,'+a+')':'rgba(205,157,105,'+a+')';wc.lineWidth=.35+seed%3*.3;wc.beginPath();wc.moveTo(0,y);for(let x=0;x<=1024;x+=32)wc.lineTo(x,y+1.6*Math.sin(x*.012+j*.21)+.7*Math.sin(x*.043+j));wc.stroke();}
 const woodMap=new THREE.CanvasTexture(woodCan);woodMap.colorSpace=THREE.SRGBColorSpace;woodMap.wrapS=woodMap.wrapT=THREE.RepeatWrapping;woodMap.repeat.set(2,2);wood.map=woodMap;wood.bumpMap=woodMap;wood.bumpScale=.023;
 const desk=plate(worktop,12.4,7.8,.30,0,-.261,-.24,wood,.16);
 // Soft contact falloff at the mat, including the area below the raised bottom plate.
 const shadeCanvas=document.createElement('canvas');shadeCanvas.width=shadeCanvas.height=256;
 const sha=shadeCanvas.getContext('2d')!;sha.shadowColor='#000';sha.shadowBlur=13;sha.fillStyle='#000';sha.fillRect(22,22,212,212);
 const shadeTx=new THREE.CanvasTexture(shadeCanvas);
 for(const [x,z,w,d] of [[-2.15,.42,4.16,3.17],[2.25,-.05,5.665,4.1],[-4.64,-2.315,2.2,2.25]]){
   const sh=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshBasicMaterial({color:0x000001,map:shadeTx,transparent:true,opacity:.9,depthWrite:false}));
   sh.rotation.x=-Math.PI/2;sh.position.set(x,-.014,z);worktop.add(sh);
 }
 const deskSteel=mat('#2a2d30',.64,.67);
 for(const x of [-5.25,5.25])for(const z of [-3.15,3.0]){box(worktop,.28,9.05,.46,x,-4.76,z,deskSteel,true);box(worktop,.47,.12,.62,x,-9.30,z,rubber,true);}
 for(const z of [-2.95,2.8])box(worktop,10.8,.24,.29,0,-.52,z,deskSteel,true);
 // Warm practical lamp, physically modeled; the bulb is a light source, not a plane.
 const lamp=group(worktop,-5.75,.06,-3.25);
 cyl(lamp,.53,.12,0,0,0,deskSteel);rod(lamp,new THREE.Vector3(0,.04,0),new THREE.Vector3(.15,2.5,0),.075,deskSteel);
 rod(lamp,new THREE.Vector3(.15,2.5,0),new THREE.Vector3(.75,3.55,.0),.056,deskSteel);
 const shade=new THREE.Mesh(new THREE.ConeGeometry(.50,.50,36,1,true),deskSteel);shade.rotation.z=.26;shade.position.set(.77,3.48,0);lamp.add(shade);
 const bulbMaterial=new THREE.MeshStandardMaterial({color:'#ffd6a9',emissive:'#ffc083',emissiveIntensity:2.2,roughness:.34});
 sphere(lamp,.74,3.30,0,.18,.12,.18,bulbMaterial);

 const matSurface=mat('#0b1017',.81,.02);matSurface.bumpMap=brushedTexture();matSurface.bumpMap.repeat.set(6,4);matSurface.bumpScale=.003;mill(worktop,10.24,5.72,.038,-.04,-.045,.08,.14,matSurface);
 // Precision tools and notebook remain small, believable supporting props.
 const notebook=group(worktop,4.89,.05,1.45);notebook.rotation.y=-.14;
 plate(notebook,1.27,1.69,.075,0,0,0,mat('#c6bba6',.85),.045);plate(notebook,1.31,1.72,.02,0,.045,0,mat('#51473e',.7),.04);
 const tool=group(worktop,-4.78,.091,1.34);tool.rotation.y=.36;
 const handle=cyl(tool,.09,.46,0,0,0,dark);handle.rotation.z=Math.PI/2;
 for(let i=0;i<5;i++){const ring=cyl(tool,.094,.018,-.18+i*.08,0,0,edge);ring.rotation.z=Math.PI/2;}
 const shaft=cyl(tool,.026,.52,.49,0,0,metal);shaft.rotation.z=Math.PI/2;
 // One continuous, original seated human model. Lofted surfaces, never a photographic cutout.
 const engineer=group(scene,2.42,0,5.08);
 const cloth=new THREE.MeshPhysicalMaterial({color:'#171e28',roughness:.93,metalness:0,sheen:1,sheenRoughness:.85,sheenColor:new THREE.Color('#304253')});
 const denim=mat('#20282e',.93,.01),skin=new THREE.MeshPhysicalMaterial({color:'#ad7856',roughness:.69,metalness:0,clearcoat:.08}),hairMat=mat('#171711',.82,.02),chairMat=mat('#222527',.82,.12);
 // A woven cotton bump texture; thin crossing yarns, not a printed image.
 const weave=document.createElement('canvas');weave.width=256;weave.height=256;const cv=weave.getContext('2d')!;cv.fillStyle='#828282';cv.fillRect(0,0,256,256);
 for(let i=0;i<256;i+=4){cv.fillStyle=i%8?'#939393':'#737373';cv.fillRect(i,0,1,256);cv.fillRect(0,i,256,1);}
 const weaveMap=new THREE.CanvasTexture(weave);weaveMap.wrapS=weaveMap.wrapT=THREE.RepeatWrapping;weaveMap.repeat.set(5,5);cloth.bumpMap=weaveMap;cloth.bumpScale=.035;
 // Smooth elliptical loft from ring profiles, with restrained cloth folds.
 type Profile=[number,number,number,number,number];
 function loft(parent:THREE.Object3D,profiles:Profile[],material:THREE.Material,fold=0,segments=48){
  const dense:Profile[]=[];for(let j=0;j<profiles.length-1;j++){const a=profiles[j],b=profiles[j+1],prev=profiles[Math.max(0,j-1)],next=profiles[Math.min(profiles.length-1,j+2)];for(let q=0;q<3;q++){const t=q/3,t2=t*t,t3=t2*t;dense.push(a.map((v,k)=>k===0?THREE.MathUtils.lerp(v,b[k],t):.5*((2*v)+(-prev[k]+b[k])*t+(2*prev[k]-5*v+4*b[k]-next[k])*t2+(-prev[k]+3*v-3*b[k]+next[k])*t3)) as Profile);}}dense.push(profiles[profiles.length-1]);profiles=dense;
  const v:number[]=[],uv:number[]=[],idx:number[]=[];
  for(let i=0;i<profiles.length;i++){const [y,rx,rz,x,z]=profiles[i];for(let j=0;j<=segments;j++){const t=j/segments*Math.PI*2;const w=1+fold*(.6*Math.sin(t*5+i*.27)+.4*Math.cos(t*9-i*.3));v.push(x+Math.cos(t)*Math.max(.001,rx)*w,y+Math.sin(t*3+i*.35)*fold*.12,z+Math.sin(t)*Math.max(.001,rz)*w);uv.push(j/segments,i/(profiles.length-1));}}
  for(let i=0;i<profiles.length-1;i++)for(let j=0;j<segments;j++){const k=i*(segments+1)+j,n=k+segments+1;idx.push(k,n,k+1,k+1,n,n+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();const m=new THREE.Mesh(g,material);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
 }
 // Body and shoulders — seated proportions, spine slightly leaned toward the display.
 const torso=loft(engineer,[[-3.30,.4,.42,0,.14],[-3.12,1.50,.82,0,.16],[-2.65,1.84,1.05,0,.14],[-1.9,1.82,1.04,0,.10],[-1.0,1.88,1.0,0,.02],[-.05,2.06,.98,0,-.12],[.85,2.42,1.03,0,-.33],[1.7,2.66,1.04,0,-.56],[2.23,2.43,.94,0,-.70],[2.57,1.63,.74,0,-.77],[2.78,.72,.53,0,-.77],[2.83,.47,.42,0,-.77]],cloth,.055);
 // Collar and the narrow neck.
 const neck=loft(engineer,[[2.62,.55,.48,0,-.79],[2.83,.59,.51,0,-.86],[3.16,.50,.47,0,-.96],[3.55,.55,.49,0,-1.03]],skin,.006);
 const collar=new THREE.Mesh(new THREE.TorusGeometry(.69,.13,12,48),cloth);collar.rotation.x=Math.PI/2;collar.scale.z=.9;collar.position.set(0,2.75,-.78);engineer.add(collar);
 // Natural head profile with back-facing composition: no invented photographic likeness.
 const head=group(engineer,0,4.06,-1.12);head.rotation.x=-.10;
 loft(head,[[-1.02,.03,.04,0,-.05],[-.86,.47,.60,0,-.09],[-.66,.73,.77,0,-.06],[-.37,.88,.86,0,0],[0,.98,.96,0,.035],[.37,1.00,.98,0,.08],[.72,.86,.86,0,.09],[.98,.58,.59,0,.09],[1.16,.05,.05,0,.08]],skin);
 // Hair cap has a shaped nape, temples and crown; layered striations create short hair.
 const hp:Profile[]=[[-.62,.02,.02,0,.62],[-.55,.49,.35,0,.52],[-.29,.91,.73,0,.20],[.02,1.02,.98,0,.08],[.35,1.05,1.01,0,.09],[.68,.94,.92,0,.09],[.95,.71,.70,0,.09],[1.17,.42,.44,0,.09],[1.28,.02,.02,0,.11]];
 const hairTex=document.createElement('canvas');hairTex.width=1024;hairTex.height=512;const hc=hairTex.getContext('2d')!;hc.fillStyle='#141513';hc.fillRect(0,0,1024,512);let hs=41;
 for(let i=0;i<2600;i++){hs=(Math.imul(hs,1664525)+1013904223)>>>0;const x=hs%1024;const v=14+(hs%34);hc.strokeStyle='rgba('+v+','+Math.max(8,v-4)+','+Math.max(8,v-8)+',.65)';hc.lineWidth=.35+(hs%4)*.22;hc.beginPath();hc.moveTo(x,0);for(let y=0;y<=512;y+=32)hc.lineTo(x+13*Math.sin(y*.006+i*.015)+3*Math.sin(y*.022+i),y);hc.stroke();}
 const hairMap=new THREE.CanvasTexture(hairTex);hairMap.colorSpace=THREE.SRGBColorSpace;hairMap.anisotropy=4;hairMat.color.set('#c5bba9');hairMat.map=hairMap;hairMat.bumpMap=hairMap;hairMat.bumpScale=.027;
 const refined:Profile[]=[];for(let i=0;i<hp.length-1;i++){const a=hp[i],b=hp[i+1];for(let j=0;j<3;j++){const t=j/3;refined.push(a.map((v,k)=>THREE.MathUtils.lerp(v,b[k],t)) as Profile);}}refined.push(hp[hp.length-1]);
 const hair=loft(head,refined,hairMat,.012,80);
 for(const sign of [-1,1]){const ear=sphere(head,sign*.93,-.19,.015,.20,.34,.23,skin);ear.rotation.z=sign*.19;sphere(head,sign*1.04,-.21,.02,.06,.17,.11,mat('#80533e',.85));}
 // Back collar seam and shoulder stitching, follows the cloth rather than floating.
 const stitch=mat('#3e484d',.95);
 const seam=(points:THREE.Vector3[])=>{const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),24,.024,5,false),stitch);engineer.add(m);};
 
 // Subdivided hood, compressed into a cowl across the back of the shoulders.
 const fleece=cloth.clone();fleece.color.set('#19222b');fleece.sheenColor.set('#3c4a55');
 const hoodie=loft(engineer,[[.52,.08,.03,.022,.99],[.68,.49,.082,.04,.952],[.94,.89,.167,.08,.82],[1.25,1.22,.269,.082,.66],[1.59,1.47,.376,.068,.479],[1.94,1.52,.453,.043,.32],[2.37,1.411,.506,.015,.166],[2.68,1.235,.603,.0,-.154],[2.82,.959,.593,.0,-.329],[2.884,.652,.414,.02,-.425],[2.78,.27,.18,.01,-.37]],fleece,.076,88);
 const V=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);
 for(let j=0;j<1;j++)seam([V(-1.25+j*.08,2.33+j*.14,.24),V(-.81,2.11+j*.168,.729),V(-.17,1.97+j*.169,.828),V(.53,2.135+j*.148,.718),V(1.24-j*.06,2.357+j*.12,.32)]);
 // Swept hair locks and a wraparound studio headset.
 const curls:THREE.BufferGeometry[]=[];let hseed=855;const random=()=>{hseed=(Math.imul(hseed,1664525)+1013904223)>>>0;return hseed/4294967296;};
 for(let j=0;j<(typeof window!=='undefined'&&window.innerWidth<780?380:1220);j++){
  const angle=random()*Math.PI*2,level=random()*1.71+.08,radius=.012+random()*.035;
  function strand(t:number){const theta=angle+.164*t+.063*Math.sin(t*4+angle*7),phi=level+t*.357,rr=(1+.032*Math.sin(angle*9+phi*5)+.044*Math.sin(t*3.14));return V(Math.sin(phi)*Math.cos(theta)*rr*1.04,.25+1.099*Math.cos(phi)+.034*Math.sin(t*5+angle*6),.09+Math.sin(phi)*Math.sin(theta)*rr*1.02)}
  const c=new THREE.CatmullRomCurve3([strand(0),strand(.33),strand(.66),strand(1)]);
  curls.push(new THREE.TubeGeometry(c,7,radius,6,false));
 }
 const locks=new THREE.Mesh(mergeGeometries(curls,false),mat('#161514',.69,.055));curls.forEach(m=>m.dispose());head.add(locks);
 const band=mat('#11161b',.45,.31),pad=mat('#151718',.74,.05);
 function headband(radius:number,off:number,z:number,r:number,m:THREE.Material){
  const path=Array.from({length:51},(_,i)=>{const t=i/50*Math.PI;return V(radius*Math.cos(t),off+1.29*Math.sin(t),z-.035*Math.sin(t))});
  const mesh=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(path),60,r,12,false),m);mesh.castShadow=true;head.add(mesh);
 }
 for(let i=0;i<5;i++)headband(1.215,.18,.04+i*.061,.085,band);
 for(let k of [-1,1]){
  const phones=group(head,k*1.103,-.17,.076);phones.rotation.x=.14;phones.rotation.z=-k*.135;
  const cushion=(x:number,sx:number,sy:number,sz:number,m:THREE.Material)=>sphere(phones,k*x,0,0,sx,sy,sz,m);
  cushion(.0,.248,.666,.53,pad);cushion(.19,.239,.618,.494,band);
  cushion(.257,.185,.552,.452,titanium);cushion(.308,.163,.525,.421,graphite);
  const dial=cyl(phones,.322,.064,k*.459,0,0,band);dial.rotation.z=Math.PI/2;
  const bezel=new THREE.Mesh(new THREE.TorusGeometry(.289,.012,10,64),edge);bezel.rotation.y=Math.PI/2;bezel.position.x=k*.495;phones.add(bezel);
  box(phones,.012,.11,.039,k*.497,.019,0,orange,true);
  box(phones,.136,.494,.144,k*.125,.531,.077,graphite,true);
 }
 // Continuous tapered sleeve geometry along an elbow-to-wrist curve.
 function limb(parent:THREE.Object3D,points:THREE.Vector3[],radii:number[],material:THREE.Material,fold=.035){
  const path=new THREE.CatmullRomCurve3(points),n=72,m=44,frames=path.computeFrenetFrames(n,false),v:number[]=[],uv:number[]=[],ids:number[]=[];
  for(let i=0;i<=n;i++){const t=i/n,p=path.getPointAt(t),rpos=t*(radii.length-1),j=Math.min(radii.length-2,Math.floor(rpos)),r=THREE.MathUtils.lerp(radii[j],radii[j+1],rpos-j);for(let k=0;k<=m;k++){const a=k/m*Math.PI*2,rr=r*(1+fold*Math.sin(i*1.2+a*3)+fold*.7*Math.sin(a*7-i*.43));const q=p.clone().addScaledVector(frames.normals[i],Math.cos(a)*rr).addScaledVector(frames.binormals[i],Math.sin(a)*rr*.86);v.push(q.x,q.y,q.z);uv.push(k/m,t);}}
  for(let i=0;i<n;i++)for(let k=0;k<m;k++){const a=i*(m+1)+k,b=a+m+1;ids.push(a,a+1,b,a+1,b+1,b);}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(ids);geo.computeVertexNormals();const mesh=new THREE.Mesh(geo,material);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
 }
 const fingers:THREE.Group[]=[];
 for(const sign of [-1,1]){
  limb(engineer,[new THREE.Vector3(sign*2.05,1.82,-.68),new THREE.Vector3(sign*2.52,.96,-1.18),new THREE.Vector3(sign*2.36,.38,-2.15),new THREE.Vector3(sign*1.35,.477,-3.75)],[.76,.71,.60,.48,.39],cloth,.036);
  const hand=group(engineer,sign*1.35,.35,-4.02);
  sphere(hand,0,.069,0,.40,.18,.59,skin);
  for(let i=0;i<4;i++){const f=group(hand,-.25+i*.17,.084,-.38);sphere(f,0,-.018,-.20,.077,.075,.28-i*.022,skin);fingers.push(f);}
  const thumb=sphere(hand,-sign*.34,-.025,-.08,.14,.11,.32,skin);thumb.rotation.y=sign*.35;
  // Legs below the desk, visible in the wide final composition.
  limb(engineer,[new THREE.Vector3(sign*1.0,-3.08,.0),new THREE.Vector3(sign*1.05,-3.3,-1.7),new THREE.Vector3(sign*1.15,-3.8,-2.85),new THREE.Vector3(sign*1.2,-7.85,-2.62)],[.87,.80,.64,.52,.4],denim,.055);
  sphere(engineer,sign*1.2,-8.2,-3.05,.43,.39,.91,chairMat);
 }
 // Ergonomic fabric task chair and metal base with castors.
 plate(engineer,4.2,3.75,.33,0,-3.62,.32,chairMat,.36);
 const seatBack=loft(engineer,[[-2.92,.23,.06,0,1.25],[-2.65,1.44,.24,0,1.32],[-1.95,1.82,.30,0,1.40],[-1.1,2.03,.31,0,1.45],[-.15,2.15,.27,0,1.47],[.82,2.08,.25,0,1.48],[1.52,1.80,.19,0,1.52],[1.88,1.15,.14,0,1.55],[2.02,.03,.03,0,1.55]],chairMat,.004);
 for(const sign of [-1,1]){rod(engineer,new THREE.Vector3(sign*1.95,-3.6,.35),new THREE.Vector3(sign*2.25,-1.75,.20),.12,deskSteel);plate(engineer,.42,1.45,.16,sign*2.25,-1.68,-.20,chairMat,.13);}
 cyl(engineer,.28,4.60,0,-6.15,.30,deskSteel);
 for(let i=0;i<5;i++){const angle=i/5*Math.PI*2;const x=2.0*Math.cos(angle),z=.3+2*Math.sin(angle);rod(engineer,new THREE.Vector3(0,-8.2,.3),new THREE.Vector3(x,-8.55,z),.11,deskSteel);sphere(engineer,x,-8.78,z,.28,.28,.28,chairMat);}
 // Workshop wall, warm under-shelf practical and an electronics bench.
 const walnut=mat('#402e20',.59),panel=mat('#14191e',.77,.17),shelf=mat('#272b2e',.5,.44);
 const warm=new THREE.MeshStandardMaterial({color:'#ffc088',emissive:'#ff9242',emissiveIntensity:2.4});
 const cold=new THREE.MeshStandardMaterial({color:'#6996ae',emissive:'#609fce',emissiveIntensity:.8});
 for(let i=0;i<36;i++)box(worktop,.171,16,.16,-9+i*.315,1.4,-6.06,walnut,true);
 for(let i=0;i<23;i++)box(worktop,.18,16,.14,6+i*.318,1.4,-6.06,panel,true);
 box(worktop,9.1,.158,1.35,-3.5,4.32,-5.26,shelf,true);
 box(worktop,8.55,.051,.125,-3.5,4.214,-5.04,warm);
 const paper=mat('#9a8c73',.76),spine=mat('#384551',.74);
 for(let i=0;i<13;i++){
  const h=1.65+.34*Math.sin(6.31+i*1.95);const x=-6.65+i*.256;
  box(worktop,.239,h,.984,x,4.4+h*.5,-5.19,[spine,panel,walnut][i%3],true);
  box(worktop,.175,.025,.01,x,4.62,-4.693,paper);
  box(worktop,.159,.13,.01,x,4.4+h-.29,-4.693,paper);
 }
 for(let i=0;i<3;i++){box(worktop,1.872,.32,.984,-.68,4.59+i*.348,-5.19,graphite,true);box(worktop,.435,.118,.034,-.68,4.59+i*.348,-4.69,edge,true)}
 const scope=group(worktop,4.944,.084,-2.895);scope.rotation.y=-.38;
 box(scope,2.314,1.623,1.319,0,.842,0,panel,true);box(scope,1.283,1.048,.048,-.341,.918,.684,inset,true);
 for(let i=0;i<3;i++)for(let j=0;j<2;j++)cyl(scope,.107,.14,.563+j*.298,.546+.344*i,.704,titanium).rotation.x=Math.PI/2;
 for(let i=0;i<4;i++)cyl(scope,.078,.096,-.79+i*.296,.227,.713,metal).rotation.x=Math.PI/2;
 const wave=new THREE.CatmullRomCurve3(Array.from({length:91},(_,i)=>V(-.93+i*.013,.912+.116*Math.sin(i*.275)+.049*Math.cos(i*.733),.718)));
 scope.add(new THREE.Mesh(new THREE.TubeGeometry(wave,124,.009,6,false),cold));
 const backPanel=group(worktop,3.77,2.76,-5.997);
 box(backPanel,4.23,5.47,.134,0,0,0,panel,true);
 for(let k=0;k<13;k++)box(backPanel,3.9,.03,.07,0,-2.45+k*.395,.077,shelf);
 for(let k=0;k<5;k++){const x=-1.572+k*.372;cyl(backPanel,.12,1.08,x,1.155,.201,k%2?graphite:walnut);cyl(backPanel,.043,.946,x,.147,.201,edge);cyl(backPanel,.128,.08,x,.695,.201,k===2?orange:metal)}
 const speaker=group(worktop,-4.63,.119,-2.305);speaker.rotation.y=.325;
 box(speaker,1.53,2.61,1.485,0,1.31,0,panel,true);for(let y of [.843,2.01]){let r=y<1?.601:.288;cyl(speaker,r,.054,0,y,.751,graphite).rotation.x=Math.PI/2;cyl(speaker,r*.832,.101,0,y,.763,rubber).rotation.x=Math.PI/2;sphere(speaker,0,y,.814,r*.345,r*.345,r*.176,band)}
 // The figure is present in world space even when the lens is inside the device.
 // Concrete connector endpoints; the cable always exists, the camera reveals it.
 const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(-2.15,.362,1.65),new THREE.Vector3(-2.15,.08,2.05),new THREE.Vector3(-1.63,.06,2.27),new THREE.Vector3(-.92,.05,1.99),new THREE.Vector3(-.40,.07,1.22),new THREE.Vector3(-.07,.16,.67)]);
 const cableMat=mat('#151719',.79,.03); const cable=new THREE.Mesh(new THREE.TubeGeometry(curve,96,.024,10,false),cableMat);cable.castShadow=true;scene.add(cable);
 const plugA=group(scene,-2.15,.362,1.76),plugB=group(scene,-.182,.16,.67);
 plugB.rotation.y=-Math.PI/2;plugB.scale.setScalar(.768);
 for(const p of [plugA,plugB]){
  box(p,.289,.132,.279,0,0,0,graphite,true);
  box(p,.25,.094,.127,0,0,-.194,metal,true);box(p,.23,.065,.014,0,0,-.258,inset,true);
  box(p,.296,.139,.033,0,0,-.09,orange,true);
  for(let k=0;k<5;k++)cyl(p,.063-k*.005,.023,0,0,.134+k*.025,rubber).rotation.x=Math.PI/2;
 }
 // Small data pulse follows the actual cable, not a floating particle field.
 const pulseMat=new THREE.MeshStandardMaterial({color:'#c4a27e',emissive:'#e29253',emissiveIntensity:1.6,roughness:.5});
 const signal=new THREE.Mesh(new THREE.SphereGeometry(.026,12,8),pulseMat);scene.add(signal);
 const page=document.createElement('canvas');page.width=1280;page.height=800;const pageCtx=page.getContext('2d')!;
 let oledFrame=-1,screenMode=-1,lastTick=-1,lastMix=-1;
 function update(p:number,time:number,reduced:boolean){
  // Captive screw removal. Extract on axis, lift clear of the posts, then slide back.
  const opening=ease(.121,.181,p)*(1-ease(.452,.49,p)),slide=ease(.159,.227,p)*(1-ease(.416,.462,p));
  const open=ease(.185,.236,p)*(1-ease(.406,.447,p)),explode=ease(.247,.322,p)*(1-ease(.369,.419,p));
  lid.position.set(0,1.31+opening*1.59,-slide*4.48);
  screws.forEach((s,i)=>{
   const phase=[0,3,2,1][i]*.006;
   const twist=ease(.041+phase,.094+phase,p)*(1-ease(.498+phase,.532+phase,p));
   const lift=ease(.085+phase,.118+phase,p)*(1-ease(.48+phase,.503+phase,p));
   s.position.set(i<2?-screwX:screwX,1.45+twist*.425+lift*.425+opening*1.59,(i%2?screwZ:-screwZ)-slide*4.48);
   s.rotation.y=twist*Math.PI*16;
  });
  a.update(open,explode,(p*15)%1,false);
  knob.rotation.y=-.76+ease(.012,.065,p)*.89-ease(.46,.54,p)*.32;
  const ot=Math.floor(p*184);if(ot!==oledFrame){drawOLED(ot);oledFrame=ot;}
  const inserted=ease(.547,.586,p);
  plugA.position.z=1.785+(1-inserted)*.362;plugB.position.x=-.17-(1-ease(.604,.634,p))*.134;
  const az=plugA.position.z+.226,bx=plugB.position.x-.166;
  if(curve.points[5].x!==bx||curve.points[0].z!==az){
    curve.points[5].x=bx;curve.points[0].z=az;curve.points[1].set(-2.16,.148,az+.264);curve.points[2].set(-1.54,.044,2.651-inserted*.22);
    curve.points[4].set(-.355,.107,1.596);
    const old=cable.geometry;cable.geometry=new THREE.TubeGeometry(curve,112,.032,14,false);old.dispose();
  }
  signal.visible=false;
  if(signal.visible)signal.position.copy(curve.getPoint((time%2000)/2000));
  status.emissiveIntensity=.6+inserted*1.3;
  engineer.visible=p>.811;
  // Internal parts are completely enclosed outside the mechanical sequence.
  a.root.visible=p>.116&&p<.492;
  lid.visible=p<.282||p>.397;screws.forEach(s=>s.visible=lid.visible);
  // The radio shield is only in frame at the bench.
  
  const tick=Math.floor(p*142);
  const mode=p<.697?0:p<.744?1:p<.797?2:p<.839?3:4;
  const t0=[0,.697,.744,.797,.839][mode],mix=mode?ease(t0,t0+.009,p):1;
  if(mode!==screenMode||tick!==lastTick&&p>.58||mix!==lastMix){
    screenMode=mode;lastTick=tick;lastMix=mix;
    if(mix<1){screenPaint(mode-1,tick);pageCtx.drawImage(screenCanvas,0,0)}
    screenPaint(mode,tick);
    if(mix<1){screenCtx.globalAlpha=1-mix;screenCtx.drawImage(page,0,-82*mix);screenCtx.globalAlpha=1;}
  }
  const typing=reduced?0:.16*Math.sin(time*.012);
  fingers.forEach((f,i)=>{f.rotation.x=typing*Math.sin(i*1.7+time*.009);});
  head.rotation.y=reduced?0:.11+Math.sin(time*.0012)*.058;
  head.rotation.x=-.15+(reduced?0:.05*Math.sin(time*.0022));

 }

 // Batch static sibling geometry by material and attribute layout. Moving groups stay independent.
 function batchStatic(parent:THREE.Object3D){
  for(const child of [...parent.children])if(child.children.length)batchStatic(child);
  if(parent===scene)return;
  const buckets=new Map<string,THREE.Mesh[]>();
  for(const child of parent.children){
   if(!(child instanceof THREE.Mesh)||child instanceof THREE.InstancedMesh||Array.isArray(child.material)||child.children.length||!child.visible)continue;
   const g=child.geometry,signature=Object.keys(g.attributes).sort().map(k=>k+':'+g.attributes[k].itemSize).join(',');
   const key=child.material.uuid+'|'+!!g.index+'|'+signature+'|'+child.castShadow+'|'+child.receiveShadow;
   const items=buckets.get(key)||[];items.push(child);buckets.set(key,items);
  }
  for(const parts of buckets.values()){
   if(parts.length<3)continue;
   const copies=parts.map(m=>{m.updateMatrix();return m.geometry.clone().applyMatrix4(m.matrix);});
   const combined=mergeGeometries(copies,false);copies.forEach(g=>g.dispose());if(!combined)continue;
   const merged=new THREE.Mesh(combined,parts[0].material);merged.castShadow=parts[0].castShadow;merged.receiveShadow=parts[0].receiveShadow;
   parent.add(merged);for(const mesh of parts){parent.remove(mesh);mesh.geometry.dispose();}
  }
 }
 batchStatic(scene);
 return {scene,update,anchors:a.anchors,engineer,screen,device,ws};

}

const stops=[
 {p:0,pos:[-4.99,3.83,4.77],target:[-2.15,.48,.42],fov:36},
 {p:.046,pos:[-3.31,3.96,4.18],target:[-2.21,.61,.39],fov:38},
 {p:.082,pos:[-3.84,2.14,2.77],target:[-3.38,.914,1.32],fov:33},
 {p:.108,pos:[-3.26,1.65,2.56],target:[-3.50,1.005,1.39],fov:31},
 {p:.14,pos:[-1.71,2.31,4.45],target:[-2.20,.90,.39],fov:46},
 {p:.176,pos:[-1.09,2.13,4.99],target:[-2.15,1.05,.06],fov:43},
 {p:.21,pos:[-1.12,3.99,4.12],target:[-2.15,.72,.03],fov:41},
 {p:.241,pos:[-1.43,3.25,2.46],target:[-2.15,.46,.29],fov:42},
 {p:.267,pos:[-1.64,2.36,1.78],target:[-2.15,.60,.24],fov:35},
 {p:.29,pos:[-1.72,1.74,1.59],target:[-2.12,.76,.25],fov:36},
 {p:.316,pos:[-1.98,1.493,1.095],target:[-2.15,.91,.23],fov:32},
 {p:.345,pos:[-2.028,1.296,.633],target:[-2.15,.98,.23],fov:31},
 {p:.366,pos:[-2.235,1.411,.529],target:[-2.15,.986,.23],fov:30},
 {p:.389,pos:[-2.655,1.94,1.38],target:[-2.15,.742,.234],fov:34},
 {p:.421,pos:[-3.42,2.83,2.54],target:[-2.15,.48,.174],fov:42},
 {p:.45,pos:[-4.05,2.83,4.83],target:[-2.15,.815,.28],fov:41},
 {p:.489,pos:[-3.16,2.68,4.64],target:[-2.15,.59,.37],fov:43},
 {p:.525,pos:[-2.37,1.51,4.13],target:[-2.15,.46,1.21],fov:38},
 {p:.558,pos:[-2.74,.804,2.76],target:[-2.15,.33,1.717],fov:34},
 {p:.583,pos:[-2.44,.703,2.64],target:[-2.15,.339,1.683],fov:33},
 {p:.607,pos:[-1.081,2.397,3.176],target:[-.56,.214,1.41],fov:44},
 {p:.626,pos:[-.468,1.339,1.921],target:[-.11,.198,.696],fov:40},
 {p:.658,pos:[.43,2.68,2.916],target:[2.075,1.375,-1.31],fov:42},
 {p:.689,pos:[1.74,2.31,2.24],target:[2.24,1.635,-1.59],fov:41},
 {p:.734,pos:[2.562,2.152,2.026],target:[2.25,1.67,-1.58],fov:41},
 {p:.791,pos:[2.751,2.35,2.351],target:[2.25,1.665,-1.58],fov:40},
 {p:.833,pos:[1.785,2.426,2.549],target:[2.26,1.63,-1.51],fov:39},
 {p:.867,pos:[.554,2.868,3.05],target:[2.21,1.56,-1.35],fov:40},
 {p:.9,pos:[-2.94,4.15,5.82],target:[1.72,1.55,.02],fov:43},
 {p:.96,pos:[-5.06,5.46,10.28],target:[.76,1.81,2.38],fov:44},
 {p:1,pos:[-4.08,5.77,11.86],target:[.88,1.68,2.46],fov:45}
];
function cameraAt(p:number){
 let j=0;while(j<stops.length-2&&p>stops[j+1].p)j++;
 const a=stops[j],b=stops[j+1],l=stops[Math.max(0,j-1)],r=stops[Math.min(stops.length-1,j+2)],span=b.p-a.p,t=clamp((p-a.p)/span);
 const hermite=(x:number,y:number,prev:number,next:number)=>{
   const m0=.65*(y-prev)*span/Math.max(.001,b.p-l.p),m1=.65*(next-x)*span/Math.max(.001,r.p-a.p);
   return (2*t*t*t-3*t*t+1)*x+(t*t*t-2*t*t+t)*m0+(-2*t*t*t+3*t*t)*y+(t*t*t-t*t)*m1;
 };
 return {pos:new THREE.Vector3(...a.pos.map((x,i)=>hermite(x,b.pos[i],l.pos[i],r.pos[i])) as [number,number,number]),target:new THREE.Vector3(...a.target.map((x,i)=>hermite(x,b.target[i],l.target[i],r.target[i])) as [number,number,number]),fov:hermite(a.fov,b.fov,l.fov,r.fov)};
}
// Optical pass. Linear depth drives both contact shading and the focus falloff.
function filmLens(renderer:THREE.WebGLRenderer){
 const depth=new THREE.DepthTexture(1,1,THREE.UnsignedIntType);
 const target=new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,depthTexture:depth});
 const uniforms={img:{value:target.texture},depthMap:{value:depth},pixel:{value:new THREE.Vector2()},focal:{value:4},iris:{value:1},center:{value:new THREE.Vector2(.5,.5)}};
 const mat=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms,vertexShader:`
 varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`
 varying vec2 v;uniform sampler2D img,depthMap;
 uniform vec2 pixel,center;uniform float focal,iris;
 float zAt(vec2 u){return 2.5/(100.-texture2D(depthMap,u).r*99.975);}
 float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
 void main(){
   float z=zAt(v),noise=hash(gl_FragCoord.xy);
   float coc=smoothstep(.026,.55,abs(1.-focal/z))*iris;
   float rad=.56+coc*min(11.,.009/pixel.y);
   vec3 col=texture2D(img,v).rgb;float total=1.,ao=0.;
   vec2 rot=vec2(cos(noise*6.283),sin(noise*6.283));
   for(int i=0;i<16;i++){
    float f=(float(i)+.5)/16.;
    rot=mat2(-.73737,.67549,-.67549,-.73737)*rot;
    vec2 u=v+pixel*rot*sqrt(f)*rad;
    float weight=1.-.93*smoothstep(.013,.065,(zAt(u)-z)/z);
    vec3 top=texture2D(img,u).rgb;
    col+=min(top,vec3(6.))*weight;total+=weight;
    vec2 offset=rot*pixel*(1.5+f*f*min(25.,.028/pixel.y));
    float d=(z-zAt(v+offset))/z;
    ao+=smoothstep(.001,.01,d)*(1.-smoothstep(.019,.102,d));
   }
   col/=total;
   col*=max(.43,1.-ao*.081);
   vec2 q=(v-center)*vec2(1.21,1.);
   col*=1.-.52*smoothstep(.18,.82,length(q));
   col*=vec3(1.005,1.015,1.045);
   gl_FragColor=vec4(col,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   gl_FragColor.rgb+=(noise-.5)*.013;
 }`});
 const g=new THREE.PlaneGeometry(2,2),screen=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);screen.add(new THREE.Mesh(g,mat));
 return {render(scene:THREE.Scene,camera:THREE.PerspectiveCamera,focus:number,aperture:number,cx:number,cy:number){
  const w=renderer.domElement.width,h=renderer.domElement.height;
  target.setSize(w,h);uniforms.pixel.value.set(1/w,1/h);uniforms.focal.value=focus;uniforms.iris.value=aperture;uniforms.center.value.set(cx,cy);
  renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(screen,cam);
 },dispose(){target.dispose();mat.dispose();g.dispose();depth.dispose();}};
}
function composeShot(camera:THREE.PerspectiveCamera,p:number,aspect:number,editorial:boolean){
 const pose=cameraAt(p),mobile=editorial&&aspect<1.1;
 const macro=ease(.235,.319,p)*(1-ease(.372,.437,p)),sw=ease(.632,.671,p)*(1-ease(.854,.90,p));
 const cx=editorial&&!mobile?.663:.5,cy=mobile?.425:.5;
 const pcb=ease(.198,.239,p)*(1-ease(.255,.282,p));
 const factor=editorial?(mobile?Math.min(.9,aspect/1.30)*(1+.16*macro-.215*sw-.06*pcb):Math.min(1.03,aspect/1.76)*(.867+.066*macro-.196*sw-.115*pcb)):1;
 camera.aspect=aspect;camera.position.copy(pose.pos);camera.lookAt(pose.target);
 // Change camera distance as well as angle to avoid a wide-angle portrait distortion.
 const distance=mobile?Math.max(1.16,Math.tan(pose.fov*Math.PI/360)/(factor*Math.tan(68*Math.PI/360))):1;
 if(mobile)camera.position.lerp(pose.target,1-distance);
 const fov=2*Math.atan(Math.tan(pose.fov*Math.PI/360)/(factor*distance))*180/Math.PI;
 camera.fov=Math.min(80,fov);camera.clearViewOffset();
 if(editorial)camera.setViewOffset(aspect*1000,1000,(.5-cx)*1000*aspect,(cy-.5)*1000,aspect*1000,1000);
 camera.updateProjectionMatrix();
 const focus=camera.position.distanceTo(pose.target)-.17*(1-ease(.04,.078,p))-.036*macro;
 return {focus,aperture:.77+.37*macro-.64*sw-.36*ease(.88,.95,p),cx,cy};
}

const STYLE=`
.engineering-journey[data-backup=true] .ej-film{object-fit:contain;width:76%;left:28%}
.engineering-journey[data-backup=true][data-clean=true] .ej-film{width:100%;left:0}
@media(max-aspect-ratio:11/10){.engineering-journey[data-backup=true] .ej-film{width:100%;left:0;top:7%}}
@media(max-width:390px){.engineering-journey .ej-actions{gap:6px}.engineering-journey .ej-brand b{font-size:16px}.engineering-journey .ej-sticky{padding-inline:16px}}
.engineering-journey{--accent:#f29867;--ivory:#f9f4eb;--gutter:clamp(24px,5.2vw,112px);background:#080b0e;color:var(--ivory);position:relative;width:100%;height:880vh;height:880svh;font-family:var(--font-sans,'Helvetica Neue',Arial,sans-serif);isolation:isolate}
.engineering-journey *{box-sizing:border-box}
.engineering-journey button{cursor:pointer;border:0;background:none;color:inherit;font:inherit;padding:0;letter-spacing:inherit;appearance:none;-webkit-tap-highlight-color:transparent}
.engineering-journey button:focus-visible,.engineering-journey input:focus-visible{outline:2px solid var(--accent);outline-offset:4px}
.ej-sticky{height:100vh;height:100svh;position:sticky;top:0;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;background:#080c10;isolation:isolate;padding:max(28px,4.5vh) var(--gutter) max(22px,4vh)}
.ej-view,.ej-canvas,.ej-view:after,.ej-canvas canvas,.ej-film{position:absolute;inset:0;width:100%;height:100%}
.ej-view{z-index:-1;touch-action:pan-y;pointer-events:none}.ej-canvas canvas{display:block}
.ej-view:after{content:"";background:linear-gradient(90deg,#06090cf7 0%,#070a0edb 20%,#07090d94 31%,#080a0d11 52%,transparent 70%),linear-gradient(0deg,#080a0ded 0%,#080b107d 12%,transparent 28%,transparent 80%,#02030599)}
.ej-top,.ej-footer,.ej-brand,.ej-actions,.ej-play,.ej-nav,.ej-meter,.ej-tag,.ej-cue{display:flex;align-items:center}
.ej-top,.ej-footer,.ej-meter,.ej-nav{justify-content:space-between}
.ej-brand{gap:20px}.ej-brand b{font-size:clamp(18px,1.6vw,26px);letter-spacing:-.058em;font-weight:650}
.ej-brand b i{color:var(--accent);font-style:normal}.ej-brand small{font-size:13px;letter-spacing:-.015em;color:#c7c8c9;border-left:1px solid #ffffff50;padding:3px 0 3px 20px}
.ej-actions{gap:12px}.engineering-journey .ej-play,.engineering-journey .ej-clean{border:1px solid #ffffff55;border-radius:99px;font-size:13px;font-weight:500;height:42px;display:flex;align-items:center;justify-content:center;transition:background .2s,border-color .2s;background:#0c101632}
.engineering-journey .ej-play{padding:0 19px;gap:11px;min-width:113px}.engineering-journey .ej-clean{width:42px}
.engineering-journey .ej-play:hover,.engineering-journey .ej-clean:hover{background:#ffffff1a;border-color:#fff9}
.ej-tri{border-top:5px solid transparent;border-bottom:5px solid transparent;border-left:8px solid var(--accent)}
.ej-pause{height:11px;width:8px;border:solid var(--accent);border-width:0 3px}
.ej-copy{width:36%;position:absolute;left:var(--gutter);top:47%;transform:translateY(-50%);pointer-events:none}
.ej-take{animation:ej-arrive .48s cubic-bezier(.23,.8,.27,1) both}
@keyframes ej-arrive{from{opacity:0;transform:translateY(11px)}to{opacity:1;transform:translateY(0)}}
.ej-tag{font:500 clamp(10px,.81vw,14px) 'SFMono-Regular',Consolas,monospace;letter-spacing:.12em;text-transform:uppercase;color:var(--accent);gap:12px;margin:0 0 clamp(16px,2.8vh,32px)}
.ej-tag:before{content:'';width:30px;height:1px;background:var(--accent)}
.engineering-journey .ej-title{font-size:clamp(35px,4.91vw,112px);font-weight:500;line-height:1.01;letter-spacing:-.061em;color:var(--ivory);margin:0;text-wrap:nowrap}
.ej-title em{display:block;font-family:Georgia,'Times New Roman',serif;font-weight:400;letter-spacing:-.052em;color:#f2b18e;font-size:1.065em;line-height:1.05}
.engineering-journey .ej-desc{font-size:clamp(15px,1.23vw,22px);letter-spacing:-.012em;line-height:1.52;color:#c1c4c8;margin:clamp(16px,3vh,32px) 0 0;max-width:min(32ch,82%);text-wrap:pretty}
.ej-footer{flex-direction:column;align-items:stretch;gap:9px}.ej-meter{width:100%;font-size:12px;letter-spacing:.02em;color:#d6d6d7}
.ej-meter time{font:11px monospace;color:#d0d2d3}.ej-cue{gap:9px}
.ej-timeline{position:relative;height:19px;display:flex;align-items:center}
.ej-track{width:100%;height:2px;background:#ffffff36;position:relative}.ej-fill{width:100%;height:100%;background:var(--accent);transform:scaleX(0);transform-origin:left}
.ej-track:after{content:"";width:8px;height:8px;position:absolute;top:-3px;background:#ffb289;border-radius:50%;left:var(--pos,0%);transform:translateX(-50%)}
.ej-timeline input{opacity:0;position:absolute;width:100%;margin:0;inset:-6px 0;height:31px;cursor:pointer;touch-action:pan-y}
.ej-timeline:focus-within .ej-track{outline:1px solid var(--accent);outline-offset:4px}
.engineering-journey .ej-step{display:flex;align-items:center;gap:8px;font-size:clamp(12px,1vw,17px);color:#b2b7bc;height:34px;transition:color .22s ease}
.engineering-journey .ej-step[aria-current=true],.engineering-journey .ej-step:hover{color:var(--ivory)}
.ej-step:before{content:"";display:block;width:6px;height:6px;border-radius:50%;background:#ffffff42}.ej-step[aria-current=true]:before{background:var(--accent);box-shadow:0 0 10px #ed956680}
.ej-fallback{position:absolute;right:9%;width:32%;top:48%;color:#cfc9bf;line-height:1.55}.ej-film{object-fit:cover}
.engineering-journey[data-clean=true] .ej-copy,.engineering-journey[data-clean=true] .ej-footer,.engineering-journey[data-clean=true] .ej-brand{visibility:hidden}
.engineering-journey[data-clean=true] .ej-view:after{background:none}
.engineering-journey[data-clean=true] .ej-actions{opacity:.24;transition:opacity .2s}.engineering-journey[data-clean=true] .ej-actions:is(:hover,:focus-within){opacity:1}
@media(max-aspect-ratio:11/10){
 .ej-sticky{padding-top:max(20px,3.1svh);padding-bottom:max(14px,2.2svh)}
 .ej-view:after{background:linear-gradient(#05080ce8 0%,#05080cb5 24%,#06080b33 41%,transparent 53%,transparent 72%,#05080cef 91%)}
 .ej-copy{top:12.5%;transform:none;width:88%}.ej-tag{font-size:10px;margin-bottom:11px}.ej-tag:before{width:22px}
 .engineering-journey .ej-title{font-size:min(8.2vw,5.4svh);letter-spacing:-.052em;white-space:normal;text-wrap:balance}
 .ej-title em{display:inline}.engineering-journey .ej-desc{font-size:clamp(13px,1.85svh,18px);margin-top:10px;max-width:43ch;line-height:1.42}
 .ej-brand small{display:none}.ej-footer{gap:3px}.engineering-journey .ej-step{font-size:0;flex:1;justify-content:center;gap:0;height:42px}.ej-step:before{width:7px;height:7px}
 .ej-meter{font-size:11px}.ej-fallback{top:57%;left:var(--gutter);width:76%}.ej-film{object-fit:contain}
 .engineering-journey .ej-play,.engineering-journey .ej-clean{height:37px;font-size:12px}.engineering-journey .ej-clean{width:37px}.engineering-journey .ej-play{padding:0 14px;min-width:98px}
}
@media(min-aspect-ratio:11/10) and (max-width:980px){.engineering-journey .ej-step{font-size:11px}.ej-step:before{display:none}.engineering-journey .ej-step[aria-current=true]{color:var(--accent)}}
@media(max-height:550px) and (orientation:landscape){
 .ej-sticky{padding:12px var(--gutter)}.ej-brand small,.ej-meter,.ej-step:before{display:none}.ej-footer{gap:0}.engineering-journey .ej-title{font-size:min(5.1vw,11vh)}.engineering-journey .ej-desc{font-size:12px;margin-top:10px;line-height:1.3}.ej-tag{margin-bottom:8px;font-size:9px}.ej-copy{top:49%}.engineering-journey .ej-step{font-size:10px;height:28px}.engineering-journey .ej-play,.engineering-journey .ej-clean{height:32px}
}
@media(prefers-reduced-motion:reduce){.engineering-journey{height:360svh}.ej-take{animation:none}}
`;
export interface EngineeringJourneyProps{
 className?:string;
 cinematicDepthOfField?:boolean;
 /** Optional local H.264 render used if WebGL2 is lost or unavailable. */
 fallbackSrc?:string;
 /** Audio file or the 36-second film with audio. Only plays with user consent. */
 soundSrc?:string;
}
const clock=(p:number)=>'00:'+String(Math.floor(36*clamp(p))).padStart(2,'0');
export default function EngineeringJourney({className='',cinematicDepthOfField=true,fallbackSrc,soundSrc}:EngineeringJourneyProps){
 const host=useRef<HTMLElement>(null),viewport=useRef<HTMLDivElement>(null),bar=useRef<HTMLDivElement>(null);
 const slider=useRef<HTMLInputElement>(null),timecode=useRef<HTMLTimeElement>(null);
 const [chapter,setChapter]=useState(0),[fallback,setFallback]=useState(false),[playing,setPlaying]=useState(false),[clean,setClean]=useState(false),[sound,setSound]=useState(false),[reducedMotion,setReducedMotion]=useState(false);
 const playRaf=useRef(0),audio=useRef<HTMLAudioElement>(null),backup=useRef<HTMLVideoElement>(null),actual=useRef(0),isClean=useRef(false);
 const refresh=useRef(()=>{}),lastChapter=useRef(-1);
 function syncUI(p:number){
  actual.current=p;const j=beatAt(p);
  if(lastChapter.current!==j){setChapter(j);lastChapter.current=j;}
  if(bar.current){bar.current.style.transform='scaleX('+p+')';bar.current.parentElement?.style.setProperty('--pos',100*p+'%')}
  if(timecode.current)timecode.current.textContent=clock(p)+' / 00:36';
  if(slider.current){slider.current.value=String(Math.round(p*10000));slider.current.setAttribute('aria-valuetext',beats[j].short+' '+clock(p))}
  const v=backup.current;
  if(v&&v.readyState>=1&&Number.isFinite(v.duration)&&!v.seeking){
   const to=Math.max(0,Math.min(p*v.duration,v.duration-.046));
   if(Math.abs(v.currentTime-to)>.035)v.currentTime=to;
  }
 }
 function stopFilm(){cancelAnimationFrame(playRaf.current);playRaf.current=0;audio.current?.pause();setPlaying(false)}
 function setTime(p:number,smooth=false){
  const el=host.current;if(!el)return;const start=window.scrollY+el.getBoundingClientRect().top,travel=Math.max(1,el.offsetHeight-window.innerHeight);
  window.scrollTo({top:Math.round(start+clamp(p)*travel),behavior:smooth&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'});
 }
 function seek(p:number,smooth=true){stopFilm();setTime(p,smooth)}
 function startAudio(p:number){
  const a=audio.current;if(!a)return;a.currentTime=p*36;
  a.play()?.catch(()=>{if(playRaf.current)setSound(false)});
 }
 function playFilm(){
  if(playRaf.current){stopFilm();return}
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){seek(beats[(chapter+1)%beats.length].at,false);return}
  const begin=actual.current>.995?0:actual.current;let t0=-1;
  if(sound)startAudio(begin);
  setPlaying(true);
  const animate=(t:number)=>{
   if(t0<0)t0=t;
   const p=Math.min(1,begin+(t-t0)/36000);setTime(p);
   if(p<1)playRaf.current=requestAnimationFrame(animate);else stopFilm();
  };
  playRaf.current=requestAnimationFrame(animate);
 }
 useEffect(()=>{
  const cancel=()=>{if(playRaf.current)stopFilm()};
  const hide=()=>{if(document.hidden)cancel()};
  const key=(e:KeyboardEvent)=>{if(['PageUp','PageDown','Home','End','ArrowUp','ArrowDown'].includes(e.key))cancel();if(e.key==='Escape'){isClean.current=false;setClean(false);refresh.current();cancel()}};
  window.addEventListener('wheel',cancel,{passive:true});window.addEventListener('touchmove',cancel,{passive:true});window.addEventListener('keydown',key);document.addEventListener('visibilitychange',hide);
  return()=>{cancelAnimationFrame(playRaf.current);window.removeEventListener('wheel',cancel);window.removeEventListener('touchmove',cancel);window.removeEventListener('keydown',key);document.removeEventListener('visibilitychange',hide)};
 },[]);
 useEffect(()=>{
  const el=host.current,container=viewport.current;if(!el||!container)return;
  let desired=0,current=0,raf=0,lastTime=0,visible=false,dead=false,lost=false;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const scroll=()=>{
    const rect=el.getBoundingClientRect();
    desired=clamp(-rect.top/Math.max(1,rect.height-window.innerHeight));
    if(lost)syncUI(desired);else schedule();
  };
  const change=()=>{setReducedMotion(reduced.matches);stopFilm();scroll()};
  setReducedMotion(reduced.matches);
  let renderer:THREE.WebGLRenderer;
  try{renderer=new THREE.WebGLRenderer({alpha:false,antialias:true,powerPreference:cinematicDepthOfField?'high-performance':'low-power'});}
  catch{
   lost=true;setFallback(true);scroll();window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('resize',scroll);reduced.addEventListener('change',change);
   return()=>{window.removeEventListener('scroll',scroll);window.removeEventListener('resize',scroll);reduced.removeEventListener('change',change)};
  }
  setFallback(false);renderer.setPixelRatio(1);renderer.setClearColor(0x070a0d,1);renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.95;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
  renderer.domElement.setAttribute('aria-label','Animated cutaway of a telemetry node and an engineer at work');renderer.domElement.setAttribute('role','img');container.appendChild(renderer.domElement);
  const scene=new THREE.Scene(),world=buildWorld();scene.add(world.scene);
  let env:THREE.WebGLRenderTarget|null=null;
  try{env=studioEnvironment(renderer);scene.environment=env.texture;scene.environmentIntensity=.56;}catch{renderer.setRenderTarget(null)}
  const camera=new THREE.PerspectiveCamera(36,1,.025,100);
  let lens:ReturnType<typeof filmLens>|null=null;
  if(cinematicDepthOfField&&renderer.extensions.has('EXT_color_buffer_float'))lens=filmLens(renderer);
  scene.add(new THREE.HemisphereLight('#afc5eb','#181821',.29));
  const light=new THREE.DirectionalLight('#e6f4ff',1.35);light.position.set(-5,8,2.6);light.castShadow=true;light.shadow.mapSize.set(1536,1536);light.shadow.camera.left=-9;light.shadow.camera.right=9;light.shadow.camera.top=9;light.shadow.camera.bottom=-9;light.shadow.bias=-.0003;light.shadow.normalBias=.005;light.shadow.radius=4;scene.add(light);
  const fill=new THREE.DirectionalLight('#8fbfff',.81);fill.position.set(6,5,-7);scene.add(fill);
  const rim=new THREE.DirectionalLight('#ff9146',.72);rim.position.set(5,2,-4);scene.add(rim);
  const screenSpill=new THREE.PointLight('#adc8e0',.85,7,2);screenSpill.position.set(2.25,2.0,-.85);scene.add(screenSpill);const lampSpill=new THREE.PointLight('#ff994e',8,8,2);lampSpill.position.set(-5.0,3.15,-3.25);scene.add(lampSpill);
  const softKey=new THREE.DirectionalLight('#b4cce8',.54);softKey.position.set(1,2,5);scene.add(softKey);
  const kicker=new THREE.PointLight('#ff9a4d',20,7,2);kicker.position.set(5.42,5.9,2.58);scene.add(kicker);
  const practical=new THREE.PointLight('#ff9c4b',13,7,1.8);practical.position.set(-2.7,3.855,-4.22);scene.add(practical);
  const blueWall=new THREE.PointLight('#66acfb',10,8,2);blueWall.position.set(4.21,3.41,-3.58);scene.add(blueWall);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(70,70),new THREE.ShadowMaterial({color:0x000000,opacity:.24}));floor.rotation.x=-Math.PI/2;floor.position.y=-9.40;floor.receiveShadow=true;scene.add(floor);
  let aspect=1,avgFrame=16.7,perfCount=0,tier=cinematicDepthOfField?0:2,lastQuality=0;
  const surface=container;
  if(innerWidth<780||!cinematicDepthOfField){light.shadow.mapSize.set(768,768);renderer.shadowMap.enabled=false}
  renderer.shadowMap.autoUpdate=false;let prev=-1;
  function resize(){
   const {width:w,height:h}=surface.getBoundingClientRect();if(!w||!h)return;
   aspect=w/h;
   const maxDpr=Math.min(devicePixelRatio||1,1.75,Math.sqrt((w<780?1024000:2457600)/(w*h)));
   const ratio=maxDpr*(tier===0?1:tier===1?.81:.68);
   renderer.setDrawingBufferSize(Math.round(w),Math.round(h),ratio);
   schedule();
  }
  function schedule(){if(!raf&&visible&&!dead&&!lost&&!document.hidden)raf=requestAnimationFrame(frame)}
  refresh.current=schedule;
  function frame(t:number){
   raf=0;if(dead||lost||!visible||document.hidden)return;
   const elapsed=lastTime?t-lastTime:0;lastTime=t;
   const dt=Math.min(80,elapsed||16);
   const k=(reduced.matches||playRaf.current)?1:1-Math.exp(-dt/84);
   current+=(desired-current)*k;
   if(Math.abs(current-desired)<.00012)current=desired;
   if(elapsed>0&&elapsed<180&&!reduced.matches){
    avgFrame=avgFrame*.954+elapsed*.046;perfCount++;
    if(perfCount>52&&t-lastQuality>1800&&avgFrame>25&&tier<2){tier++;lastQuality=t;perfCount=0;resize()}
   }
   const p=reduced.matches?beats[beatAt(current)].at:current;
   syncUI(current);
   const shot=composeShot(camera,p,aspect,!isClean.current||aspect<1.1);
   world.update(p,p*36000,reduced.matches);
   if(prev<0||p>=.035&&p<=.638||p>=.81||Math.abs(prev-p)>.025){renderer.shadowMap.needsUpdate=true;prev=p}
   if(lens&&tier<2&&!reduced.matches){
    try{lens.render(scene,camera,shot.focus,shot.aperture,shot.cx,shot.cy)}
    catch{renderer.setRenderTarget(null);lens.dispose();lens=null;renderer.render(scene,camera)}
   }else renderer.render(scene,camera);
   if(current!==desired)schedule();
  }
  const obs=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible){lastTime=0;scroll();schedule()}else{cancelAnimationFrame(raf);raf=0;}},{rootMargin:'100px'});
  obs.observe(el);const ro=new ResizeObserver(resize);ro.observe(container);
  function visibility(){if(document.hidden){cancelAnimationFrame(raf);raf=0}else{lastTime=0;schedule()}}
  function contextLost(e:Event){e.preventDefault();lost=true;cancelAnimationFrame(raf);raf=0;setFallback(true)}
  function contextRestored(){lost=false;setFallback(false);resize();scroll()}
  window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('resize',scroll,{passive:true});document.addEventListener('visibilitychange',visibility);reduced.addEventListener('change',change);
  renderer.domElement.addEventListener('webglcontextlost',contextLost);renderer.domElement.addEventListener('webglcontextrestored',contextRestored);
  resize();scroll();current=desired;
  return()=>{
   dead=true;refresh.current=()=>{};cancelAnimationFrame(raf);obs.disconnect();ro.disconnect();
   window.removeEventListener('scroll',scroll);window.removeEventListener('resize',scroll);document.removeEventListener('visibilitychange',visibility);reduced.removeEventListener('change',change);
   renderer.domElement.removeEventListener('webglcontextlost',contextLost);renderer.domElement.removeEventListener('webglcontextrestored',contextRestored);
   const gs=new Set<THREE.BufferGeometry>(),ms=new Set<THREE.Material>(),ts=new Set<THREE.Texture>();
   scene.traverse(o=>{if(o instanceof THREE.Mesh||o instanceof THREE.Line){if(o instanceof THREE.InstancedMesh)o.dispose();gs.add(o.geometry);for(const m of (Array.isArray(o.material)?o.material:[o.material])){ms.add(m);Object.values(m).forEach(v=>{if(v instanceof THREE.Texture)ts.add(v)})}}});
   gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());ts.forEach(t=>t.dispose());env?.dispose();lens?.dispose();light.shadow.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();
  }
 },[cinematicDepthOfField]);
 const beat=beats[chapter];
 return <section ref={host} className={'engineering-journey '+className} data-clean={clean} data-backup={fallback} aria-label="Engineering journey">
  <style>{STYLE}</style>
  <div className="ej-sticky">
   <div className="ej-view">
    <div ref={viewport} className="ej-canvas" style={{visibility:fallback?'hidden':'visible'}}/>
    {fallback&&(fallbackSrc?<video className="ej-film" ref={backup} src={fallbackSrc} preload="auto" muted playsInline onLoadedData={()=>syncUI(actual.current)} onSeeked={()=>syncUI(actual.current)} aria-label="Rendered engineering journey"/>:<p className="ej-fallback">WebGL 2 is unavailable. Scroll to explore the nine chapters.</p>)}
   </div>
   {soundSrc&&<audio ref={audio} src={soundSrc} preload="none"/>}
   <header className="ej-top">
    <div className="ej-brand"><b>Abhradeep Pal<i>.</i></b><small>Engineering journey</small></div>
    <div className="ej-actions">
     {soundSrc&&!reducedMotion&&<button className="ej-clean" type="button" aria-label={sound?'Mute film':'Enable film sound'} title={sound?'Mute film':'Enable film sound'} aria-pressed={sound} onClick={()=>{if(sound)audio.current?.pause();else if(playing)startAudio(actual.current);setSound(!sound)}}>
      <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path d={sound?'M16 8q4 4 0 8M19 5q7 7 0 14':'m16 10 5 5m0-5-5 5'}/></svg>
     </button>}
     <button className="ej-clean" type="button" title={clean?'Show details':'Hide details'} aria-label={clean?'Show details':'Hide details'} aria-pressed={clean} onClick={()=>{isClean.current=!clean;setClean(!clean);refresh.current()}}>
      <svg width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" viewBox="0 0 24 24" aria-hidden="true"><path d={clean?'M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5':'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6'}/></svg>
     </button>
     <button className="ej-play" type="button" aria-pressed={playing} onClick={playFilm}><i className={playing?'ej-pause':'ej-tri'} aria-hidden="true"/>{reducedMotion?'Next shot':playing?'Pause film':'Play film'}</button>
    </div>
   </header>
   <div className="ej-copy"><div key={chapter} className="ej-take">
    <p className="ej-tag">{beat.tag}</p><h2 className="ej-title">{beat.title} <em>{beat.end}</em></h2><p className="ej-desc">{beat.detail}</p>
   </div></div>
   <div className="ej-footer">
    <div className="ej-meter">
     <span className="ej-cue">{playing?'Playing':<><span aria-hidden="true">↓</span> Scroll to explore</>}</span>
     <time ref={timecode}>00:00 / 00:36</time>
    </div>
    <div className="ej-timeline"><div className="ej-track"><div className="ej-fill" ref={bar}/></div>
     <input ref={slider} aria-label="Film position" type="range" min={0} max={10000} defaultValue={0} onPointerDown={stopFilm} onKeyDown={e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();seek(actual.current+(e.key==="ArrowRight"?.01:-.01),false)}}} onChange={e=>seek(+e.currentTarget.value/10000,false)}/>
    </div>
    <nav className="ej-nav" aria-label="Engineering chapters">{beats.map((b,i)=><button type="button" key={b.title} className="ej-step" aria-label={b.short} aria-current={chapter===i} onClick={()=>seek(b.at)}>{b.short}</button>)}</nav>
   </div>
  </div>
 </section>;
}
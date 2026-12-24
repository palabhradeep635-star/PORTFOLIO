/** Tiny roof snow bank and bounded airborne clumps. Mass is moved, not deleted. */
export type RoofClump={x:number;y:number;vx:number;vy:number;r:number;mass:number;age:number;spin:number;angle:number};
export type RoofSnowState={mass:number;clumps:RoofClump[];deposited:number;shed:number;landed:number;cooldown:number};
export type RoofGeometry={left:number;right:number;top:number;ground:number;lane:number};
export const createRoofSnow=():RoofSnowState=>({mass:0,clumps:[],deposited:0,shed:0,landed:0,cooldown:0});
export function depositRoof(state:RoofSnowState,mass:number){
  if(mass>0){state.mass+=mass;state.deposited+=mass;}
}
export function roofSnowDepth(mass:number,width:number){
  return 2.25*-Math.expm1(-Math.max(0,mass)/Math.max(.5,width*.72));
}
/** Source geometry follows the actual sprite cabin plate, leaving the red hat above it. */
export function tractorRoof(x:number,width:number,height:number,ground:number,lane:number):RoofGeometry{
  return {left:x-width*.423,right:x-width*.086,top:ground+.15-height*.79,ground,lane};
}
export function stepRoof(state:RoofSnowState,roof:RoofGeometry,dt:number,velocity:number,previousVelocity:number,low:boolean,rng:()=>number,land:(x:number,mass:number)=>void){
  const width=roof.right-roof.left;
  const deposit=width*.13*dt;depositRoof(state,deposit);
  const acceleration=Math.max(-180,Math.min(180,(velocity-previousVelocity)/Math.max(.001,dt)));
  const overload=Math.max(0,state.mass-width*.9);
  state.cooldown=Math.max(0,state.cooldown-dt);
  const slipping=Math.abs(acceleration)>18 && state.mass>width*.12;
  if(state.cooldown<=0&&state.clumps.length<(low?4:7)&&(slipping||overload>.35)){
    // Acceleration moves loose snow toward the opposite roof edge. Gravity
    // and occasional overload cause small irregular slips even while parked.
    const sign=slipping?-Math.sign(acceleration):(rng()<.5?-1:1);
    const mass=Math.min(state.mass,Math.max(.24,Math.min(width*.48,
      (slipping ? state.mass*(.15+Math.abs(acceleration)/550) : overload*.65)*(0.7+rng()*.6))));
    state.mass-=mass;state.shed+=mass;state.cooldown=.12+rng()*.22;
    state.clumps.push({
      x:sign<0?roof.left:roof.right,y:roof.top-.3-roofSnowDepth(state.mass,width)*.35,
      vx:velocity*.72+sign*(4+rng()*10),vy:-(2+rng()*7),r:.7+Math.sqrt(mass)*.42,
      mass,age:0,spin:sign*(.7+rng()*2.4),angle:rng()*Math.PI
    });
  }
  for(let i=state.clumps.length-1;i>=0;i--){
    const p=state.clumps[i];p.age+=dt;p.vy+=110*dt;
    p.vx*=Math.exp(-dt*.35);p.x+=p.vx*dt;p.y+=p.vy*dt;p.angle+=p.spin*dt;
    if(p.y>=roof.ground||p.age>3||p.x<0||p.x>roof.lane){
      land(Math.max(0,Math.min(roof.lane,p.x)),p.mass);
      state.landed+=p.mass;state.clumps.splice(i,1);
    }
  }
  return deposit; // exactly this much new background snow entered the simulation
}

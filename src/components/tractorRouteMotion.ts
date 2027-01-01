const unit=(n:number)=>Math.min(1,Math.max(0,n));
export const TURN_SECONDS=1.35;
export const LEFT_FACING_FRAME=18;
export type TractorHeading=1|-1;
export function shouldUnload(full:boolean,farEdge:boolean){return full||farEdge;}
/** Turn with grounded yaw and a small inward maneuver; endpoints keep route position. */
export function turnaroundMotion(progress:number,heading:TractorHeading,origin:number,width:number,start:number,end:number){
  const p=unit(progress),ease=p*p*(3-2*p);
  const frame=LEFT_FACING_FRAME*(heading===1?ease:1-ease);
  const available=heading===1?origin-start:end-origin;
  const swing=Math.min(width*.16,Math.max(0,available))*Math.sin(Math.PI*ease);
  const x=origin-heading*swing;
  return {frame,x,finished:p===1,heading:p===1?(-heading as TractorHeading):heading};
}

/** The visible snow bank is tied to the current projected blade mouth; it
 * remains nonzero at every loaded yaw/tilt until the physical mass is poured. */
export function bucketLoadShape(heap:number,capacity:number,lip:{x:number;y:number},tractorX:number,ground:number,lane:number,mobile:boolean,yaw:number){
  if(heap<=.00001)return null;
  const scale=Math.sqrt(Math.max(.035,Math.min(1,heap/capacity)));
  const height=(mobile?5.6:7.7)*scale,width=(mobile?9.5:13)*scale*(.75+.25*Math.abs(yaw));
  const direction=lip.x>=tractorX?1:-1;
  return {x:Math.max(1,Math.min(lane-1,lip.x-direction*width*.24)),y:Math.min(ground-.1,lip.y+.5),width,height};
}

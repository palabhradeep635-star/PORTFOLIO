import assert from 'node:assert/strict';
import { santaGiftPhase, SANTA_GIFT_STOP_SECONDS } from '../src/components/santaGiftPhase';
for (const lane of [80, 320, 640, 1140]) for (const direction of [-1, 1] as const) {
  const mobile=lane<560, spriteW=mobile?26:34, sceneW=mobile?23:30, sceneX=lane*(mobile?.49:.63);
  const duration=Math.max(5,Math.min(14,lane/56))+SANTA_GIFT_STOP_SECONDS;
  const sample=(age:number)=>santaGiftPhase(age,age/duration,lane,spriteW,sceneX,sceneW,direction);
  let visits=0, lastX=sample(0).x, stationary=0, priorFirst=0, priorSecond=0;
  let wave=false, both=false;
  const firstX=lastX;
  for(let i=1;i<=Math.floor(duration*60);i++) {
    const s=sample(i/60);
    assert.ok((s.x-lastX)*direction>=-1e-7);
    if(s.stopped){
      visits++;
      if(Math.abs(s.x-lastX)<1e-7)stationary++;
      assert.ok(Math.abs(s.x-sceneX) >= (sceneW+spriteW)/2-1e-7);
    }
    assert.ok(s.first>=priorFirst&&s.second>=priorSecond);
    if(s.second>0) assert.equal(s.first,1);
    if(s.wave) wave=true;if(s.first===1&&s.second===1)both=true;
    lastX=s.x;priorFirst=s.first;priorSecond=s.second;
  }
  assert.ok(visits>=202&&visits<=205);
  assert.ok(stationary>=201);
  assert.ok(wave&&both);
  assert.equal(sample(duration).giftAlpha,0);
  assert.ok(Math.abs(sample(duration).x-(lane+spriteW/2)*(direction===1?1:0)+spriteW/2*(direction===-1?1:0))<1e-7);
  assert.ok(Math.abs(sample(duration).x-firstX)>=lane);
}
console.log('Santa gift visit verified on four lane widths and both ride directions: 3.4-second stop, sequential gifts, child wave, departure, clean fade.');

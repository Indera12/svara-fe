// Fit regions from the illustrated eyewear plate. Only frames/lenses are
// sampled: the approved face, hair, body and wardrobe remain their own layers.
export const GLASSES_ANCHORS=Object.freeze({
 leftEye:{x:483,y:110},rightEye:{x:536,y:117},bridge:{x:514,y:115}
});
export const GLASSES_FIT=Object.freeze([
 'M459 99 Q483 97 499 105 Q507 108 509 114 L507 122 Q503 130 493 132 Q479 133 465 127 Q457 123 457 115 Q455 106 459 99 Z',
 'M519 113 Q532 107 546 111 L559 115 Q564 117 562 124 L558 134 Q554 141 544 141 Q532 141 523 136 Q519 133 518 124 Q516 117 519 113 Z',
 'M505 111 L519 111 L520 120 L505 120 Z',
 'M445 96 L461 101 L460 112 L447 103 Z'
]);
export function drawGlassesLayer(ctx,layer){
 ctx.save();
 const rim=ctx.createLinearGradient(0,97,0,140);
 rim.addColorStop(0,'#505247');rim.addColorStop(.32,'#171e1a');rim.addColorStop(1,'#30352b');
 for(const d of GLASSES_FIT.slice(0,2)){
  const path=new Path2D(d);
  if(layer==='lenses'){
   const lens=ctx.createLinearGradient(0,99,0,141);
   lens.addColorStop(0,'rgba(17,27,23,.76)');lens.addColorStop(1,'rgba(58,65,42,.47)');
   ctx.fillStyle=lens;ctx.fill(path);
  }
  if(layer==='frames'){
   ctx.strokeStyle='#121a15';ctx.lineWidth=3.7;ctx.stroke(path);
   ctx.strokeStyle=rim;ctx.lineWidth=2.3;ctx.stroke(path);
  }
 }
 if(layer==='frames'){
  ctx.fillStyle=rim;for(const d of GLASSES_FIT.slice(2))ctx.fill(new Path2D(d));
  ctx.strokeStyle='#bcb68c';ctx.lineWidth=.8;
  ctx.stroke(new Path2D('M458 101 Q480 99 499 107 M520 115 Q535 110 549 115'));
  ctx.fillStyle='#c7bf99';ctx.fillRect(460,104,2,1.3);ctx.fillRect(558,117,2,1.3);
 }
 if(layer==='reflections'){
  const lenses=new Path2D();for(const d of GLASSES_FIT.slice(0,2))lenses.addPath(new Path2D(d));ctx.clip(lenses);
  ctx.fillStyle='rgba(255,255,241,.12)';ctx.fill(new Path2D('M468 98 L475 100 L493 137 L485 135 Z M536 109 L541 110 L558 141 L552 142 Z'));
  ctx.strokeStyle='rgba(255,255,246,.24)';ctx.lineWidth=.8;ctx.stroke(new Path2D('M465 105 Q480 102 493 108 M525 116 Q537 112 547 116'));
 }
 ctx.restore();
}
export function drawFittedGlasses(ctx){
 for(const layer of ['lenses','frames','reflections'])drawGlassesLayer(ctx,layer);
}

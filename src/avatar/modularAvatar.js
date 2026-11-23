import { ARTBOARD, SOURCES, fittedLook, bagPlacement } from './modularContract.js';
import { MODULAR_JEWELLERY } from './modularJewellery.js';
import { drawFittedGlasses } from './modularGlasses.js';

const W=ARTBOARD.width,H=ARTBOARD.height;
const imageCache=new Map(),pieceCache=new Map();
let decoding=0;const decodeQueue=[];
async function decodeSlot(){if(decoding>=3)await new Promise(resolve=>decodeQueue.push(resolve));else decoding++;}
function releaseDecode(){const next=decodeQueue.shift();if(next)next();else decoding--;}
const surface=(width=W,height=H)=>{const c=document.createElement('canvas');c.width=width;c.height=height;return c;};
async function load(src) {
 if(!imageCache.has(src))imageCache.set(src,(async()=>{await decodeSlot();try{const img=new Image();img.src=src;await img.decode();queueMicrotask(()=>imageCache.delete(src));return img;}finally{releaseDecode();}})().catch(e=>{imageCache.delete(src);throw e;}));
 return imageCache.get(src);
}
async function cached(key,make) {
 if(!pieceCache.has(key))pieceCache.set(key,make().catch(e=>{pieceCache.delete(key);throw e;}));
 return pieceCache.get(key);
}
export function cacheStats(){return {pieces:pieceCache.size,sourceImages:imageCache.size};}
// Build-time extraction API. The v1 renderer stays available as a visual baseline.
export async function fittedPieceForExport(kind,index=0) {
 if(kind==='body')return {canvas:await baseBody(),x:0,y:0};
 if(kind==='dress')return clothing(index);
 if(kind==='shoes')return feet(index);
 if(kind==='bag')return {canvas:await carriedBag(index),x:0,y:0};
 if(kind==='acc')return jewellery(index);
 throw new RangeError('Unknown fitting piece: '+kind);
}
export async function fittedAttachmentForExport(set,index) {
 const a=MODULAR_JEWELLERY[set][index],c=surface(),ctx=c.getContext('2d');
 if(a.kind==='fitted-glasses')drawFittedGlasses(ctx,await baseBody(),await load(a.src));
 else {
  const img=await load(a.src);ctx.translate(a.x+a.width/2,a.y+a.height/2);ctx.rotate(a.angle*Math.PI/180);
  ctx.drawImage(img,-a.width/2,-a.height/2,a.width,a.height);
 }
 const d=c.getContext('2d').getImageData(0,0,W,H).data;
 let left=W,top=H,right=0,bottom=0;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]){left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x+1);bottom=Math.max(bottom,y+1);}
 const crop=surface(right-left,bottom-top);crop.getContext('2d').drawImage(c,left,top,crop.width,crop.height,0,0,crop.width,crop.height);c.width=c.height=0;
 return {canvas:crop,x:left,y:top,source:a.src,attachmentKind:a.kind||'jewellery'};
}
const drawPiece=(ctx,p)=>ctx.drawImage(p.canvas,p.x,p.y);
async function baseBody() {
 return cached('body',async()=>{
  const c=surface(),ctx=c.getContext('2d',{willReadFrequently:true});
  ctx.save();
  const skinAreas=new Path2D('M200 0 H850 V215 H200 Z M306 260 L364 250 L380 342 Q375 406 360 444 L332 563 L310 650 L302 721 L319 799 L321 850 L242 853 L243 770 L272 630 L273 556 L295 418 L298 343 Z M579 246 L625 246 Q651 263 657 305 L668 457 L724 654 L725 733 L750 797 L747 842 L684 834 L688 749 L665 673 L636 586 L614 506 L607 427 L598 355 Z M315 775 H845 V1280 H315 Z');
  ctx.clip(skinAreas);ctx.drawImage(await load(SOURCES.body),0,0,W,H);ctx.restore();
  ctx.save();ctx.clip(new Path2D('M441 190 L532 187 L538 224 Q545 234 565 243 L579 259 H411 L419 243 Q437 235 443 212 Z'));ctx.drawImage(await load(SOURCES.body),0,0,W,H);ctx.restore();
  // The reference alpha contains the complete outer knuckles. A diagonal
  // anatomical polygon cut them off and made the carrying hand angular.
  ctx.save();ctx.beginPath();ctx.rect(675,690,95,160);ctx.clip();ctx.drawImage(await load(SOURCES.body),0,0,W,H);ctx.restore();
  // Preserve the reference's curved shoulder silhouette. The narrower arm
  // polygons alone clipped it into a flat ledge on sleeveless garments.
  ctx.save();ctx.clip(new Path2D('M285 240 H417 L385 355 L370 420 H285 Z M553 239 H680 V400 H600 L565 315 Z'));ctx.drawImage(await load(SOURCES.body),0,0,W,H);ctx.restore();
  // A short skirt reference supplies exposed upper legs; the neutral fitting
  // shorts must never leak into another garment's hem.
  ctx.clearRect(325,735,355,ARTBOARD.feetJoin-735);
  ctx.drawImage(await load(SOURCES.clothes[1].src),325,735,355,ARTBOARD.feetJoin-735,325,735,355,ARTBOARD.feetJoin-735);
  ctx.save();ctx.clip(new Path2D('M344 754 L410 767 L493 776 L495 1000 L524 1280 L420 1280 L396 1080 L371 955 Z M503 777 L593 755 L656 740 L697 925 L758 1090 L790 1280 L681 1280 L609 1060 L557 934 Z'));
  ctx.drawImage(await load(SOURCES.clothes[0].src),0,0,W,H);ctx.restore();
  // Semantic skin mask within the fully clothed fitting reference. This is
  // renderer masking, not an exported edited bitmap. Never tint garment art.
  const pixels=ctx.getImageData(0,0,W,H),d=pixels.data;
  for(let y=215;y<H;y++)for(let x=0;x<W;x++){
   const k=(y*W+x)*4,r=d[k],g=d[k+1],b=d[k+2];
   if(y>=ARTBOARD.feetJoin){d[k+3]=0;continue;}
   const nail=(y>=735&&y<850&&x>675)||(y>=780&&y<853&&x<325);
   if(!(r-g>22 && g-b>16)&&!nail)d[k+3]=0;
   if(d[k+3]<30)d[k+3]=0;
  }
  ctx.putImageData(pixels,0,0);
  return c;
 });
}
async function clothing(index) {
 return cached('dress-'+index,async()=>{
  const a=SOURCES.clothes[index],[x,y,w,h]=a.bounds,c=surface(w,h),ctx=c.getContext('2d');
  const mask=new Path2D(a.path);
  // Each short hem owns a small fitted skin overlap, avoiding any gap
  // between asymmetric hems and the shared lower legs.
  if(index<4)mask.rect(325,735,395,180);
  // The mint slip needs its full exposed chest/shoulders, rather than the
  // narrow strap polygon joined to the neutral reference's covered chest.
  if(index===5)mask.rect(285,230,395,125);
  ctx.translate(-x,-y);ctx.clip(mask);ctx.drawImage(await load(a.src),0,0,W,H);
  if(index<4){
   // Feather the fitted skin overlap into the common legs, retaining the hem.
   ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='destination-out';
   const fade=ctx.createLinearGradient(0,835-y,0,915-y);fade.addColorStop(0,'transparent');fade.addColorStop(1,'black');
   ctx.fillStyle=fade;ctx.fillRect(0,835-y,c.width,80);
  }
  return {canvas:c,x,y};
 });
}
async function feet(index) {
 return cached('feet-'+index,async()=>{
  const a=SOURCES.shoes[index],[x,y,w,h]=a.crop,c=surface(w,h),ctx=c.getContext('2d');
  ctx.drawImage(await load(a.src),...a.crop,0,0,w,h);
  return {canvas:c,x,y};
 });
}
async function carriedBag(index) {
 return cached('bag-'+index,async()=>{
  const a=SOURCES.bags[index],c=surface(384,Math.round(384*a.crop[3]/a.crop[2])),ctx=c.getContext('2d');
  ctx.drawImage(await load(a.src),...a.crop,0,0,c.width,c.height);
  return c;
 });
}
async function jewellery(index){
 if(index===null)return null;
 return cached('acc-'+index,async()=>{
  const c=surface(),ctx=c.getContext('2d');
  for(const a of MODULAR_JEWELLERY[index]){
   if(a.kind==='fitted-glasses'){drawFittedGlasses(ctx,await baseBody(),await load(a.src));continue;}
   const img=await load(a.src);ctx.save();
   ctx.translate(a.x+a.width/2,a.y+a.height/2);ctx.rotate(a.angle*Math.PI/180);
   ctx.drawImage(img,-a.width/2,-a.height/2,a.width,a.height);ctx.restore();
  }
  // The set remains one cached piece; cropped to the actual attachment bounds.
  const crop=surface(510,740);crop.getContext('2d').drawImage(c,240,80,510,740,0,0,510,740);c.width=c.height=0;
  return {canvas:crop,x:240,y:80};
 });
}
export async function createModularFrame(input) {
 const look=fittedLook(input);
 const [body,garment,foot,bag,jewels]=await Promise.all([baseBody(),clothing(look.dress),feet(look.shoes),carriedBag(look.bag),jewellery(look.acc)]);
 const c=surface(),ctx=c.getContext('2d');
 // Feet go behind hems. Body excludes its original clothes and shoes.
 ctx.save();
 if(SOURCES.clothes[look.dress].feetPath)ctx.clip(new Path2D(SOURCES.clothes[look.dress].feetPath));
 drawPiece(ctx,foot);ctx.restore();
 ctx.save();
 if(SOURCES.clothes[look.dress].hideLegs)ctx.clip(new Path2D('M0 0 H1024 V735 H0 Z M0 735 H325 V860 H0 Z M680 735 H1024 V860 H680 Z'));
 ctx.drawImage(body,0,0);ctx.restore();
 drawPiece(ctx,garment);
 const rect=bagPlacement(look.bag);
 ctx.drawImage(bag,rect.x,rect.y,rect.width,rect.height);
 // Reuse the SAME actual fingers over all handles: no redrawn hand per bag.
 ctx.save();
 ctx.clip(new Path2D('M701 760 Q719 758 732 775 L745 808 L716 821 L690 804 L694 779 Z'));
 ctx.drawImage(body,0,0);ctx.restore();
 if(jewels)drawPiece(ctx,jewels);
 c.dataset.look=JSON.stringify(look);
 return c;
}
export async function preloadFittedPieces() {
 await Promise.all([baseBody(),...Object.keys(SOURCES.clothes).map(i=>clothing(+i)),...Object.keys(SOURCES.shoes).map(i=>feet(+i)),...Object.keys(SOURCES.bags).map(i=>carriedBag(+i)),...MODULAR_JEWELLERY.map((_,i)=>jewellery(i))]);
 imageCache.clear();
}
export class ModularAnimator {
 constructor(canvas,{duration=300,onReady=()=>{},onError=()=>{},renderFrame=createModularFrame}={}) {
  this.canvas=canvas;canvas.width=W;canvas.height=H;this.duration=duration;this.onReady=onReady;this.onError=onError;this.renderFrame=renderFrame;this.token=0;this.raf=0;this.ready=false;this.disposed=false;
 }
 async setLook(look) {
  const token=++this.token;
  try {
   const next=await this.renderFrame(look);
   if(this.disposed||token!==this.token){next.width=next.height=0;return;}
   const prev=this.ready?surface():null;
   if(prev)prev.getContext('2d').drawImage(this.canvas,0,0);
   cancelAnimationFrame(this.raf);
   this.release?.();this.release=()=>{if(prev)prev.width=prev.height=0;next.width=next.height=0;};
   this.ready=true;const ctx=this.canvas.getContext('2d');
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
   const start=performance.now();
   this.canvas.dataset.transitioning=prev&&!reduced?'true':'false';
   const draw=now=>{
    if(this.disposed||token!==this.token)return;
    const p=prev&&!reduced?Math.min(1,(now-start)/this.duration):1,e=p*p*(3-2*p);
    ctx.clearRect(0,0,W,H);
    ctx.globalAlpha=1-e;if(prev)ctx.drawImage(prev,0,0);
    ctx.globalCompositeOperation='lighter';ctx.globalAlpha=e;ctx.drawImage(next,0,0);
    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
    if(p<1)this.raf=requestAnimationFrame(draw);
    else{this.canvas.dataset.transitioning='false';this.canvas.dataset.renderedLook=JSON.stringify(look);if(next.dataset.appearance)this.canvas.dataset.renderedAppearance=next.dataset.appearance;this.release();this.release=null;}
   };
   draw(start);this.onReady(look);
  }catch(error){if(!this.disposed&&token===this.token)this.onError(error);}
 }
 dispose(){this.disposed=true;this.token++;cancelAnimationFrame(this.raf);this.release?.();this.release=null;}
}

import manifest from './layeredManifest.json';
import {fittedLook,CATALOG_COUNTS} from './modularContract.js';
import {ModularAnimator} from './modularAvatar.js';
import {buildMaterialMask,remapMaterial,SKIN_PALETTES,HAIR_PALETTES,normalizeLayeredAppearance,FACE_REGION} from './materialMasks.js';
import {drawGlassesLayer} from './modularGlasses.js';
import {buildSkinCalibration} from './skinCalibration.js';
import {cleanFittedPixels,FOOT_VISIBILITY,BROOCH_OCCLUSION} from './fittedCleanup.js';
import {WRIST_FITS} from './attachmentFits.js';
export const LAYERED_MANIFEST=manifest;
const pieces=new Map(),variants=new Map(),masks=new Map();
const calibrations=new Map();let canonicalSkin;
let active=0;const queue=[];
async function slot(){if(active>=3)await new Promise(resolve=>queue.push(resolve));else active++;}
function release(){const next=queue.shift();if(next)next();else active--;}
const surface=(w=1024,h=1536)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const heads=new Map();
async function headPreset(name){
 if(!heads.has(name))heads.set(name,(async()=>{const image=new Image();image.src='/avatar/layered-v4/head-'+name+'.webp';await image.decode();return image;})().catch(e=>{heads.delete(name);throw e;}));
 return heads.get(name);
}
async function fittedHeadBody(base,a){
 if(a.hairstyle==='original'&&a.face==='original')return base;
 const c=surface(base.width,base.height),ctx=c.getContext('2d');ctx.drawImage(base,0,0);
 if(a.hairstyle!=='original'){
  const head=await headPreset(a.hairstyle);ctx.clearRect(380,0,220,215);ctx.drawImage(head,380,0,220,215);
 }
 if(a.face!=='original'){
  const head=await headPreset(a.face);ctx.save();ctx.clip(new Path2D(FACE_REGION));ctx.drawImage(head,380,0,220,215);ctx.restore();
 }
 const pixels=ctx.getImageData(0,0,c.width,c.height);
 for(let k=0;k<pixels.data.length;k+=4){
  const d=pixels.data;
  if(d[k+3]<30)d[k+3]=0;else if(d[k+3]>240)d[k+3]=255;
 }
 ctx.putImageData(pixels,0,0);return c;
}
export async function getLayeredPart(id){
 const part=manifest.parts[id];if(!part)throw new RangeError('Missing fitted piece '+id);
 if(!pieces.has(id))pieces.set(id,(async()=>{
  const image=new Image();await slot();try{image.src=part.src;await image.decode();}finally{release();}
  // Release decode capacity before waiting for the canonical body; otherwise
  // three concurrently requested garments can deadlock behind the body decode.
  const c=surface(part.width,part.height),ctx=c.getContext('2d');ctx.drawImage(image,0,0);
  if(part.maskKey){const pixels=ctx.getImageData(0,0,c.width,c.height);cleanFittedPixels(part,pixels,id==='body-0'?null:await canonicalWearer());ctx.putImageData(pixels,0,0);}
  return c;
 })().catch(error=>{pieces.delete(id);throw error;}));
 return pieces.get(id);
}
async function canonicalWearer(){
 if(!canonicalSkin)canonicalSkin=(async()=>{
  const body=await getLayeredPart('body-0'),mask=await getMaterialMask('body-0','skin');
  return {pixels:body.getContext('2d').getImageData(0,0,body.width,body.height),mask:mask.getContext('2d').getImageData(0,0,body.width,body.height)};
 })().catch(error=>{canonicalSkin=null;throw error;});
 return canonicalSkin;
}
export async function getMaterialMask(id,material,strokes=[]){
 const key=id+':'+material;
 if(strokes.length||!masks.has(key)){
  const c=await getLayeredPart(id),mask=buildMaterialMask(manifest.parts[id],c.getContext('2d').getImageData(0,0,c.width,c.height),material,strokes);
  if(strokes.length)return mask;masks.set(key,mask);
 }
 return masks.get(key);
}
export async function getAppearancePart(id,appearance={},strokes=[],{calibrate=true}={}){
 const a=normalizeLayeredAppearance(appearance),part=manifest.parts[id],original=await getLayeredPart(id);
 if(!part.maskKey)return original;
 if(a.skin==='original'&&a.hair==='original'&&(id!=='body-0'||(a.hairstyle==='original'&&a.face==='original')))return original;
 const key=id+':'+a.skin+':'+a.hair+':'+calibrate+(id==='body-0'?':'+a.hairstyle+':'+a.face:'');
 if(!strokes.length&&variants.has(key)){const c=variants.get(key);variants.delete(key);variants.set(key,c);return c;}
 const base=id==='body-0'?await fittedHeadBody(original,a):original;
 const c=surface(base.width,base.height),ctx=c.getContext('2d',{willReadFrequently:true});
 const pixels=base.getContext('2d').getImageData(0,0,base.width,base.height);
 const maskFor=async material=>base===original?getMaterialMask(id,material,strokes):buildMaterialMask(part,pixels,material,strokes);
 const skinMask=a.skin!=='original'?await maskFor('skin'):null,hairMask=a.hair!=='original'&&id==='body-0'?await maskFor('hair'):null;
 if(skinMask)remapMaterial(pixels,skinMask.getContext('2d').getImageData(0,0,c.width,c.height),SKIN_PALETTES.find(p=>p.id===a.skin),'skin',calibrate?await getSkinCalibration(id):null);
 if(hairMask)remapMaterial(pixels,hairMask.getContext('2d').getImageData(0,0,c.width,c.height),HAIR_PALETTES.find(p=>p.id===a.hair),'hair');
 ctx.putImageData(pixels,0,0);
 // Bounded colour cache. Never retain appearance × complete outfit frames.
 if(!strokes.length){variants.set(key,c);while(variants.size>12){const oldest=variants.keys().next().value;variants.delete(oldest);}}
 return c;
}
export async function getSkinCalibration(id){
 if(id==='body-0'||!manifest.parts[id]?.maskKey)return null;
 if(!calibrations.has(id))calibrations.set(id,(async()=>{
  const [canonical,base,mask]=await Promise.all([canonicalWearer(),getLayeredPart(id),getMaterialMask(id,'skin')]);
  return buildSkinCalibration(manifest.parts[id],base.getContext('2d').getImageData(0,0,base.width,base.height),mask.getContext('2d').getImageData(0,0,base.width,base.height),canonical.pixels,canonical.mask);
 })().catch(error=>{calibrations.delete(id);throw error;}));
 return calibrations.get(id);
}
export function selectedPartIds(look){
 fittedLook(look);return ['body-0',`dress-${look.dress}`,`shoes-${look.shoes}`,`bag-${look.bag}`,...(look.acc===null?[]:manifest.jewellerySets[look.acc])];
}
export async function createLayeredFrame(input,{appearance={},fittings={},paint={},anchors={},calibrate=true}={}){
 const look=fittedLook(input),ids=selectedPartIds(look),images=await Promise.all(ids.map(id=>getAppearancePart(id,appearance,paint[id]||[],{calibrate})));
 const byId=Object.fromEntries(ids.map((id,i)=>[id,images[i]])),c=surface(),ctx=c.getContext('2d');
 function draw(id,occlusionPath){
  const p=manifest.parts[id],o=fittings[id]||{},origin=manifest.anchors[p.anchor],anchor=anchors[p.anchor]||origin;
  const fit=WRIST_FITS[id];
  const x=p.placement.x+(fit?.dx||0)+(o.dx||0)+(origin?anchor.x-origin.x:0),y=p.placement.y+(fit?.dy||0)+(o.dy||0)+(origin?anchor.y-origin.y:0),scale=p.placement.scale*(o.scale??1);
  const width=(p.placement.width??p.width*p.placement.scale)*(o.scale??1),height=(p.placement.height??p.height*p.placement.scale)*(o.scale??1);
  if(p.attachmentKind==='fitted-glasses'){
   ctx.save();ctx.translate(x-p.x,y-p.y);ctx.translate(p.x,p.y);ctx.rotate((o.rotation||0)*Math.PI/180);ctx.scale(o.scale??1,o.scale??1);ctx.translate(-p.x,-p.y);
   for(const layer of ['lenses','frames','reflections'])drawGlassesLayer(ctx,layer);
   ctx.restore();return;
  }
  if(occlusionPath){
   ctx.save();ctx.translate(x,y);ctx.rotate((o.rotation||0)*Math.PI/180);ctx.scale(width/p.width,height/p.height);ctx.translate(-p.x,-p.y);ctx.clip(new Path2D(occlusionPath));ctx.drawImage(byId[id],p.x,p.y,p.width,p.height);ctx.restore();
  }
  else if(!o.rotation)ctx.drawImage(byId[id],x,y,width,height);
  else{ctx.save();ctx.translate(x,y);ctx.rotate(o.rotation*Math.PI/180);ctx.drawImage(byId[id],0,0,width,height);ctx.restore();}
 }
 const rules=manifest.garmentRules[look.dress],feetPath=FOOT_VISIBILITY[look.dress]||rules.feetPath;ctx.save();if(feetPath)ctx.clip(new Path2D(feetPath));draw(`shoes-${look.shoes}`);ctx.restore();
 // The far arc of a band passes behind the wrist, rather than showing as
 // a complete flat product ellipse on the back of the hand.
 if(look.acc!==null)for(const id of manifest.jewellerySets[look.acc])if(WRIST_FITS[id]?.front)draw(id);
 ctx.save();if(rules.hideLegs)ctx.clip(new Path2D('M0 0 H1024 V735 H0 Z M0 735 H325 V860 H0 Z M680 735 H1024 V860 H680 Z'));draw('body-0');ctx.restore();
 draw(`dress-${look.dress}`);draw(`bag-${look.bag}`);
 ctx.save();ctx.clip(new Path2D('M701 760 Q719 758 732 775 L745 808 L716 821 L690 804 L694 779 Z'));draw('body-0');ctx.restore();
 if(look.acc!==null)for(const id of manifest.jewellerySets[look.acc])draw(id,WRIST_FITS[id]?.front);
 // The halter's raised shell fastener sits in front of crossing necklace chains.
 if(look.dress===4)draw('dress-4',BROOCH_OCCLUSION);
 c.dataset.look=JSON.stringify(look);c.dataset.appearance=JSON.stringify(normalizeLayeredAppearance(appearance));return c;
}
export function layeredCacheStats(){return {pieces:pieces.size,variants:variants.size,masks:masks.size};}
export async function preloadLayeredNeighbors(look,category='dress'){
 const categories=category?[category]:Object.keys(CATALOG_COUNTS);
 const ids=new Set();for(const key of categories)for(const delta of [-1,1]){
  const n=(look[key]+delta+CATALOG_COUNTS[key])%CATALOG_COUNTS[key];
  for(const id of selectedPartIds({...look,[key]:n}))ids.add(id);
 }
 await Promise.all([...ids].map(getLayeredPart));
}
export class LayeredAnimator extends ModularAnimator{
 constructor(canvas,options={}){super(canvas,{...options,renderFrame:look=>createLayeredFrame(look,{appearance:options.getAppearance?.()||{}})});}
}

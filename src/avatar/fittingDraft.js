import manifest from './layeredManifest.json';
import {normalizeLayeredAppearance} from './materialMasks.js';
export const DRAFT_KEY='svara-layered-fitting-draft-v1';
export const emptyDraft=()=>({version:1,bodyFamily:manifest.bodyFamily,appearance:normalizeLayeredAppearance({}),fittings:{},anchors:{},paint:{}});
export function validateFittingDraft(input){
 if(input?.version!==1||input.bodyFamily!==manifest.bodyFamily)throw Error('This file belongs to a different fitting version or body family.');
 const result=emptyDraft();result.appearance=normalizeLayeredAppearance(input.appearance);
 const number=(value,min,max)=>{if(!Number.isFinite(value)||value<min||value>max)throw Error('A fitting value is outside its supported range.');return value;};
 for(const [id,o] of Object.entries(input.fittings||{})){
  if(!manifest.parts[id])throw Error('Unknown fitted piece: '+id);
  result.fittings[id]={dx:number(o.dx??0,-200,200),dy:number(o.dy??0,-200,200),scale:number(o.scale??1,.5,2),rotation:number(o.rotation??0,-45,45)};
 }
 for(const [id,a] of Object.entries(input.anchors||{})){
  if(!manifest.anchors[id])throw Error('Unknown anchor: '+id);
  result.anchors[id]={x:number(a.x,0,1024),y:number(a.y,0,1536)};
 }
 for(const [id,strokes] of Object.entries(input.paint||{})){
  const part=manifest.parts[id];if(!part||!Array.isArray(strokes)||strokes.length>10000)throw Error('Invalid material-mask corrections.');
  result.paint[id]=strokes.map(s=>{
   if(!['skin','hair'].includes(s.material))throw Error('Unknown material mask.');
   return {x:number(s.x,0,part.width),y:number(s.y,0,part.height),radius:number(s.radius,1,50),material:s.material,erase:!!s.erase};
  });
 }
 return result;
}

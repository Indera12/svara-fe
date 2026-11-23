// Authored anatomical regions for the fitted prototype, in artboard coordinates.
// Classification uses the source artwork, never the selected complexion.
import {remapSkin} from './skinTone.js';
export const MASK_REVIEW_STATUS='fitted-v4';
const FACE='M446 107 L455 89 Q470 68 492 59 Q506 52 520 49 L525 43 Q533 58 538 67 L551 84 L556 101 L558 125 L553 146 Q546 167 530 183 Q514 200 500 197 Q474 193 458 175 Q446 162 442 139 L434 135 Z';
const EAR='M418 110 Q433 106 441 120 L442 132 Q435 145 425 140 Q414 136 412 123 Q411 115 418 110 Z';
const SCALP='M521 30 L524 36 L526 50 L523 56 L520 52 L518 35 Z';
const NECK='M440 200 H536 V224 Q549 239 572 245 L584 264 H406 L410 246 Q429 235 437 218 Z';
// Parts contain narrow wearer overlaps as well as fabric. Trace the actual
// neckline / armhole instead of using a chest rectangle over pale garments.
const LEFT_ARM='M315 400 L350 400 L380 540 L350 560 L323 615 L300 680 L275 720 L275 640 Z';
const RIGHT_ARM='M635 395 H675 L720 760 H680 L657 650 L638 580 Z';
const LEGS_0='M325 732 Q400 746 478 764 L492 756 L501 769 Q587 747 660 729 L720 915 H325 Z';
const LEGS_2='M300 753 Q357 786 430 792 Q489 797 510 789 Q593 796 680 770 L720 915 H300 Z';
const LEGS_3='M325 736 L397 752 L405 732 L485 758 L493 763 L570 733 L584 751 L672 730 L720 915 H325 Z';
const definitions={
 body:{skin:[FACE,EAR,SCALP,'M441 158 L535 174 L547 243 L420 243 L430 190 Z','M0 215 H1024 V1536 H0 Z'],excludeSkin:[],hair:['M386 0 H584 V214 H386 Z'],excludeHair:[FACE,EAR,SCALP,'M441 158 L535 174 L547 243 L420 243 L430 190 Z']},
 'dress-0':{skin:['M444 200 L532 200 L545 236 Q540 314 501 397 Q461 321 439 233 Z','M275 550 H355 L320 680 L275 750 Z','M636 544 H720 V915 H680 L661 675 Z',LEGS_0]},
 'dress-1':{skin:['M310 201 H720 V915 H310 Z'],skinHue:33,skinChroma:50},
 'dress-2':{skin:[NECK,'M369 246 L389 245 L390 254 L438 261 L530 263 L589 242 L610 242 L617 318 Q585 335 500 331 Q429 334 382 320 Z',LEFT_ARM,RIGHT_ARM,LEGS_2]},
 'dress-3':{skin:['M444 200 L533 200 L536 249 Q533 337 501 404 Q466 338 442 263 L438 225 Z','M294 248 H398 L384 286 L375 308 L361 348 L349 434 L326 526 H294 Z','M568 239 L653 239 L653 502 L611 441 L610 359 L602 318 L581 280 Z',LEFT_ARM,RIGHT_ARM,LEGS_3]},
 'dress-4':{skin:[NECK,'M300 231 L440 225 L486 248 Q440 289 388 365 Q388 419 375 474 L358 525 L332 580 L300 645 Z','M530 216 L720 234 V610 H643 L626 533 L605 463 L607 356 Q554 285 505 248 Z'],excludeSkin:['M474 250 Q478 241 492 245 Q506 245 513 255 Q518 266 508 275 Q501 281 492 280 Q477 278 473 266 Z']},
 'dress-5':{skin:['M440 200 H533 L552 231 L577 243 L603 317 Q509 345 380 323 L391 250 L417 236 Z','M348 338 L366 380 L355 440 H329 Z','M583 324 L615 325 L643 462 H610 L609 375 Z']},
 'dress-6':{skin:['M438 200 H535 V219 Q491 231 440 218 Z','M557 236 L581 241 L592 278 L572 259 Z','M602 351 H620 V469 H610 L600 399 Z']},
};
for(const id of ['dress-2','dress-3','dress-4','dress-5','dress-6'])Object.assign(definitions[id],{skinHue:33,skinChroma:50});
definitions['dress-5'].skin.push('M285 230 H680 V355 H285 Z');
// The blue square neckline's lowest skin fold extends below its first trace.
// Include the whole warm fold so deeper tones do not retain a tan border.
definitions['dress-2'].skin.push('M360 290 H625 V355 H360 Z');
// Long hems retain a small fitted ankle overlap from their source plate.
// Grade those wearer pixels too, rather than leaving a tan patch on deep feet.
for(const i of [4,5,6])definitions['dress-'+i].skin.push('M325 1260 H870 V1536 H325 Z');
// Warm skin has substantially greater chroma than the ivory shoe materials.
// These limits are fixed for the source artwork, never the selected tone.
for(let i=0;i<13;i++)definitions['shoes-'+i]={skin:['M360 1260 H880 V1536 H360 Z'],skinChroma:50,skinHue:33,skinMinimum:110};
for(const i of [2,6]){
 Object.assign(definitions['shoes-'+i],{skinChroma:70,skinHue:29});
 definitions['shoes-'+i].excludeSkin=[
  'M536 1350 H546 V1440 H505 L508 1384 L519 1367 Z',
  'M697 1378 L713 1381 L733 1396 L729 1454 H697 Z',
 ];
}
// Brown leather shares the skin hue: trace its wearer openings explicitly.
definitions['shoes-0']={skin:[
 'M436 1260 H503 L508 1299 Q510 1310 525 1321 Q539 1336 535 1345 Q528 1364 515 1375 Q505 1389 501 1408 L498 1422 Q466 1425 433 1415 L430 1408 Q444 1384 451 1334 Z',
 'M418 1440 Q428 1434 440 1441 Q456 1445 467 1457 Q446 1467 423 1459 Q416 1456 418 1440 Z',
 'M701 1260 H781 L787 1309 L797 1343 L800 1370 L807 1400 L818 1444 Q781 1456 751 1450 Q747 1443 747 1427 L743 1409 Q735 1392 718 1380 Q700 1366 703 1353 Q706 1343 717 1330 L722 1315 Z',
 'M789 1479 Q799 1465 817 1470 Q831 1472 837 1486 Q815 1494 800 1487 L789 1483 Z',
]};
definitions['shoes-3']={skin:[
 'M436 1260 H506 L512 1301 L519 1358 Q477 1336 445 1340 Q451 1319 443 1288 Z',
 'M445 1352 Q476 1355 507 1371 Q494 1399 480 1405 Q451 1416 415 1402 Q430 1380 445 1352 Z',
 'M701 1260 H775 L785 1320 L798 1379 Q773 1374 749 1392 L741 1367 L727 1338 Q719 1314 714 1290 Z',
 'M750 1398 Q780 1381 803 1388 L820 1425 L833 1443 Q793 1460 760 1447 Q754 1426 750 1398 Z',
]};
export const MATERIAL_MASKS=definitions;

export const SKIN_PALETTES=[
 {id:'original',name:'Original',swatch:'#d89b6c'},
 {id:'fair',name:'Fair',swatch:'#ddb197',base:[221,177,151]},
 {id:'light',name:'Warm light',swatch:'#d39871',base:[211,152,113]},
 {id:'olive',name:'Medium',swatch:'#b5805b',base:[181,128,91]},
 {id:'brown',name:'Brown',swatch:'#8b573d',base:[139,87,61]},
 {id:'deep',name:'Deep',swatch:'#603b2b',base:[96,59,43]},
];
export const HAIR_PALETTES=[
 {id:'original',name:'Espresso',swatch:'#241814'},
 {id:'black',name:'Soft black',swatch:'#171719',shadow:[6,6,8],mid:[22,22,25],highlight:[130,129,132]},
 {id:'chestnut',name:'Chestnut',swatch:'#603b26',shadow:[17,9,6],mid:[64,34,19],highlight:[173,127,89]},
 {id:'auburn',name:'Auburn',swatch:'#773c29',shadow:[22,9,7],mid:[78,32,20],highlight:[193,126,87]},
];
export const HAIRSTYLE_PRESETS=[{id:'original',name:'Soft updo'},{id:'bob',name:'Waved bob'}];
export const FACE_PRESETS=[{id:'original',name:'Defined'},{id:'soft',name:'Soft'}];
export const FACE_REGION=FACE;
export const DEFAULT_LAYERED_APPEARANCE=Object.freeze({skin:'original',hair:'original',hairstyle:'original',face:'original'});
export function normalizeLayeredAppearance(value){
 return {skin:SKIN_PALETTES.some(p=>p.id===value?.skin)?value.skin:'original',hair:HAIR_PALETTES.some(p=>p.id===value?.hair)?value.hair:'original',hairstyle:HAIRSTYLE_PRESETS.some(p=>p.id===value?.hairstyle)?value.hairstyle:'original',face:FACE_PRESETS.some(p=>p.id===value?.face)?value.face:'original'};
}

function regionMask(part,paths,exclude=[]){
 const c=document.createElement('canvas');c.width=part.width;c.height=part.height;
 const ctx=c.getContext('2d');ctx.translate(-part.x,-part.y);ctx.fillStyle='white';
 for(const path of paths||[])ctx.fill(new Path2D(path));
 ctx.globalCompositeOperation='destination-out';for(const path of exclude)ctx.fill(new Path2D(path));
 return c;
}
export function buildMaterialMask(part,pixels,material,strokes=[]){
 const spec=MATERIAL_MASKS[part.maskKey]||{},c=regionMask(part,spec[material],spec[material==='skin'?'excludeSkin':'excludeHair']);
 const ctx=c.getContext('2d'),mask=ctx.getImageData(0,0,c.width,c.height),d=mask.data,original=pixels.data;
 for(let k=0;k<d.length;k+=4){
  const r=original[k],g=original[k+1],b=original[k+2];
  // Colour gating is only a draft boundary aid inside the authored regions.
  // The editor supports painting corrections and exporting explicit masks.
  const max=Math.max(r,g,b),min=Math.min(r,g,b),chroma=max-min;
  const hue=chroma?60*((g-b)/chroma):0;
  let matches=material==='skin'?r===max&&r>(spec.skinMinimum??78)&&g>42&&hue>7&&hue<(spec.skinHue??48)&&chroma>(spec.skinChroma??12):r<132&&g<122&&b<112;
  // Below the head, the body is already an isolated wearer layer. Its exposed
  // skin must not depend on hue. At the head, preserve stray dark hair pixels
  // while accepting blush and the full range of skin highlights.
  if(material==='skin'&&part.id==='body-0'){
   const y=Math.floor(k/(4*c.width)),x=(k/4)%c.width;
   matches=y>=215||(r-g>14&&r-b>22)||(r>205&&r-g>5&&r-b>10);
   // Grade eyelid / brow-surround skin and lipstick with its underlying
   // undertone. Preserve only dark feature ink and neutral sclera, rather
   // than leaving an entire polygon of the old complexion around them.
   // Dark feature ink blends gradually into surrounding skin. A hard red
   // threshold left warm flecks between eyebrow hairs and along the lips.
   // Keep its darkest strokes, but grade the antialiased skin contribution.
   if(y<200&&matches)d[k+3]=Math.round(d[k+3]*Math.max(0,Math.min(1,(r-55)/65)));
   if(y>=104&&y<=128&&x>=462&&x<=556&&chroma<24)matches=false;
   // The original pale nails are a separate material, not skin.
   if(y>740&&y<850&&chroma<58&&r>220)matches=false;
  }
  // Coverage and source opacity are separate. Blurring the source alpha
  // itself under-tinted silhouette edges and left a warm outline on deep skin.
  d[k+3]=d[k+3]&&(matches||!original[k+3])?d[k+3]:0;
 }
 // Remove isolated hue matches on warm ivory / metallic footwear trim.
 // Genuine skin regions remain large; thin material speckles do not.
 if(material==='skin'&&part.kind==='shoes'&&spec.skinChroma){
  const coverage=new Uint8ClampedArray(d);
  for(let y=2;y<c.height-2;y++)for(let x=2;x<c.width-2;x++){
   const k=(y*c.width+x)*4;if(!d[k+3]||!original[k+3])continue;
   let neighbours=0;
   for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const n=((y+dy)*c.width+x+dx)*4;if(coverage[n+3]&&original[n+3])neighbours++;}
   if(neighbours<9)d[k+3]=0;
  }
 }
 ctx.putImageData(mask,0,0);ctx.setTransform(1,0,0,1,0,0);
 // Soften boundary classification before painting explicit corrections.
 const softened=document.createElement('canvas');softened.width=c.width;softened.height=c.height;
 const soft=softened.getContext('2d');soft.filter='blur(0.7px)';soft.drawImage(c,0,0);
 ctx.clearRect(0,0,c.width,c.height);ctx.globalCompositeOperation='source-over';ctx.drawImage(softened,0,0);
 const coverage=ctx.getImageData(0,0,c.width,c.height);
 // Feather inside the classified material. Do not spread skin colour onto
 // a rejected gold, cream-fabric, lip or leather pixel across its boundary.
 for(let k=0;k<d.length;k+=4){
  // Face boundaries already carry feature coverage and path antialiasing.
  // Blurring it a second time restored the old complexion around every tiny
  // brow/eye/lip exclusion, creating a mottled rim on darker tones.
  const faceSkin=material==='skin'&&part.id==='body-0'&&Math.floor(k/(4*c.width))<215;
  coverage.data[k+3]=d[k+3]?Math.round((faceSkin?d[k+3]:coverage.data[k+3])*original[k+3]/255):0;
 }
 ctx.putImageData(coverage,0,0);
 for(const stroke of strokes.filter(s=>s.material===material)){
  ctx.globalCompositeOperation=stroke.erase?'destination-out':'source-over';ctx.fillStyle='white';
  ctx.beginPath();ctx.arc(stroke.x,stroke.y,stroke.radius,0,Math.PI*2);ctx.fill();
 }
 return c;
}
export function remapMaterial(pixels,mask,palette,material,calibration=null){
 if(!palette||palette.id==='original')return;
 if(material==='skin'){remapSkin(pixels,mask,palette,calibration);return;}
 const d=pixels.data,m=mask.data,knots=[5,30,120];
 for(let k=0;k<d.length;k+=4){
  if(!d[k+3]||!m[k+3])continue;
  const y=.2126*d[k]+.7152*d[k+1]+.0722*d[k+2];
  const lower=y<knots[1],lo=lower?knots[0]:knots[1],hi=lower?knots[1]:knots[2];
  const a=lower?palette.shadow:palette.mid,b=lower?palette.mid:palette.highlight,t=Math.max(0,Math.min(1,(y-lo)/(hi-lo)));
  // Divide out original alpha so translucent antialiased edges receive the
  // same material colour as their opaque neighbours.
  const weight=Math.min(1,m[k+3]/d[k+3]);
  for(let channel=0;channel<3;channel++)d[k+channel]=Math.round(d[k+channel]*(1-weight)+(a[channel]+(b[channel]-a[channel])*t)*weight);
 }
}

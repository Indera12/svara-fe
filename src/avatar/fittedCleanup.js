// Repair shared anatomical seams once per piece, before appearance grading.
// Source plates stay untouched. These rules cannot depend on the chosen outfit.
import {buildMaterialMask} from './materialMasks.js';
import {buildSkinCalibration,calibratedSkin} from './skinCalibration.js';
const byte=v=>{v=Math.max(0,Math.min(1,v));return Math.round(255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055));};
export const FOOT_VISIBILITY={
 4:'M0 1395 H590 V1536 H0 Z M590 1400 H1024 V1536 H590 Z',
 5:'M0 1340 H1024 V1536 H0 Z',
 6:'M0 1340 H590 V1536 H0 Z M590 1370 H1024 V1536 H590 Z',
};
export const BROOCH_OCCLUSION='M474 250 Q478 241 492 245 Q506 245 513 255 Q518 266 508 275 Q501 281 492 280 Q477 278 473 266 Z';
function span(data,width,y,left,right){
 let lo=right,hi=left;
 for(let x=left;x<right;x++)if(data[(y*width+x)*4+3]>230){lo=Math.min(lo,x);hi=Math.max(hi,x);}
 return hi>=lo?[lo,hi]:null;
}
function fitAnkleJoins(part,pixels,canonical){
 // Match upper calf skin to the body, then converge to the shoe's own ankle.
 // Preserve strap extensions outside the calf; never warp a strap crossing it.
 // Nothing at/below 1300 (straps, uppers, toes, heels) is resampled.
 const d=pixels.data,source=new Uint8ClampedArray(d),r=canonical.pixels.data;
 for(const [left,right] of [[360,590],[590,880]]){
  const a=span(r,1024,1258,left,right),b=span(r,1024,1278,left,right);if(!a||!b)continue;
  for(let ay=1260;ay<1300;ay++){
   const y=ay-part.y;if(y<0||y>=pixels.height)continue;
   const s=span(source,pixels.width,y,left-part.x,right-part.x);if(!s)continue;
   const calf=x=>{const k=(y*pixels.width+x)*4;return source[k]>source[k+1]&&source[k]-source[k+2]>=35;};
   let skinLeft=s[1],skinRight=s[0];
   for(let x=s[0];x<=s[1];x++)if(source[(y*pixels.width+x)*4+3]>230&&calf(x)){skinLeft=Math.min(skinLeft,x);skinRight=Math.max(skinRight,x);}
   if(skinRight<skinLeft)continue;
   let safe=true;for(let x=skinLeft;x<=skinRight;x++)if(source[(y*pixels.width+x)*4+3]>230&&!calf(x)){safe=false;break;}
   if(!safe)continue;
   const t=Math.max(0,(ay-1278)/22),blend=t*t*(3-2*t);
   const current=ay<1280?span(r,1024,ay,left,right):null;
   const target=b.map((v,j)=>(current?current[j]:v+(b[j]-a[j])*(ay-1278)/20)+s[j]-[skinLeft,skinRight][j]);
   const dest=target.map((v,j)=>(v-part.x)*(1-blend)+s[j]*blend);
   for(let x=left-part.x;x<right-part.x;x++)d[(y*pixels.width+x)*4+3]=0;
   for(let x=Math.floor(dest[0]);x<=Math.ceil(dest[1]);x++){
    const sx=s[0]+(x-dest[0])*(s[1]-s[0])/Math.max(1,dest[1]-dest[0]);
    const x0=Math.floor(sx),f=sx-x0,k=(y*pixels.width+x)*4;
    if(x<0||x>=pixels.width)continue;
    for(let j=0;j<4;j++){
     const v0=x0>=0&&x0<pixels.width?source[(y*pixels.width+x0)*4+j]:0,v1=x0+1>=0&&x0+1<pixels.width?source[(y*pixels.width+x0+1)*4+j]:0;
     d[k+j]=Math.round(v0*(1-f)+v1*f);
    }
   }
  }
 }
}
export function cleanFittedPixels(part,pixels,canonical){
 const d=pixels.data;
 for(let k=0;k<d.length;k+=4){if(d[k+3]<30)d[k+3]=0;else if(d[k+3]>240)d[k+3]=255;}
 if(!canonical||!['dress','shoes'].includes(part.kind))return pixels;
 if(part.kind==='shoes')fitAnkleJoins(part,pixels,canonical);
 const mask=buildMaterialMask(part,pixels,'skin').getContext('2d').getImageData(0,0,pixels.width,pixels.height),m=mask.data;
 const calibration=buildSkinCalibration(part,pixels,mask,canonical.pixels,canonical.mask);
 const channels=new Float32Array(3),src=new Uint8Array(3);
 for(let k=0;k<d.length;k+=4){
  if(!d[k+3])continue;
  const x=k/4%pixels.width,y=Math.floor(k/4/pixels.width),ax=x+part.x,ay=y+part.y;
  const r=d[k],g=d[k+1],b=d[k+2],chroma=Math.max(r,g,b)-Math.min(r,g,b);
  const hue=chroma?60*(g-b)/chroma:0,warm=r>g&&r>b&&chroma>50&&hue>7&&hue<33;
  if(part.kind==='dress'){
   // Every garment ends inward of this hand-only area. Remove all source
   // fingers, including neutral nail highlights and dark creases that hue
   // classification cannot identify. The common body owns the carrying hand.
   if(ay>=735&&ay<835&&ax>=696){d[k+3]=0;continue;}
   // Never retain a second hand/wrist belonging to the garment's source pose.
   // Brown fabric is protected by its authored wearer mask.
   const strayNail=ay>=735&&ax>680&&r>150&&r-g>5&&r-b>8&&chroma>20&&chroma<60;
   if(ay>=650&&ay<860&&(ax<325||ax>675)&&(warm||strayNail)&&(part.index!==0||m[k+3]||strayNail)){d[k+3]=0;continue;}
   // The approved head/body owns the neck. This removes rectangular source
   // neck islands and lets the complete common neck show behind every collar.
   if(ay<230&&m[k+3]&&canonical.pixels.data[(ay*1024+ax)*4+3]>230){d[k+3]=0;continue;}
   if(ay>=1260&&part.index>=4){
    const embeddedShoe=part.index===4?(chroma>45||Math.max(r,g,b)<125):part.index===6?(warm||Math.max(r,g,b)<85):warm;
    if(embeddedShoe){d[k+3]=0;continue;}
   }
  }
  if(!m[k+3]||!calibration)continue;
  // The default tone needs the same seam calibration as custom tones. Fade
  // away from the joint so the original anatomical shading remains intact.
  const neck=part.kind==='dress'&&ay>=230&&ay<260?(260-ay)/30:0;
  const ankle=part.kind==='shoes'&&ay<1330?(1330-ay)/70:0;
  const weight=Math.min(1,Math.max(neck,ankle))*Math.min(1,m[k+3]/d[k+3]);
  if(!weight)continue;
  src[0]=r;src[1]=g;src[2]=b;calibratedSkin(calibration,x,y,src,channels);
  for(let j=0;j<3;j++)d[k+j]=Math.round(d[k+j]*(1-weight)+byte(channels[j])*weight);
 }
 return pixels;
}

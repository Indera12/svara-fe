// Skin grading retains the source's three colour channels and illumination.
// A single luminance-to-palette ramp discards blush, reflected light and warmth.
const sourceMid=[211,148,102];
import {calibratedSkin} from './skinCalibration.js';
import {linearChannel} from './skinColourSpace.js';
export {linearChannel} from './skinColourSpace.js';
const encode=c=>{const v=Math.max(0,Math.min(1,c));return Math.round(255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055));};
const encoded=Uint8ClampedArray.from({length:8193},(_,i)=>encode(i/8192));
const toByte=c=>encoded[Math.max(0,Math.min(8192,Math.round(c*8192)))];
const sourceY=.2126*linearChannel[sourceMid[0]]+.7152*linearChannel[sourceMid[1]]+.0722*linearChannel[sourceMid[2]];
const grades=new Map();
function gradeFor(palette){
 const key=palette.base.join(',');if(grades.has(key))return grades.get(key);
 const target=palette.base.map(n=>linearChannel[n]);
 const targetY=.2126*target[0]+.7152*target[1]+.0722*target[2];
 // Scale studio reflection with the complexion as well as pigment. Keeping
 // a large fixed white reflection made deeper tones look grey and metallic.
 const result={gain:target.map((value,j)=>value/linearChannel[sourceMid[j]]),reflection:.15+.85*Math.min(1,targetY/sourceY)};
 grades.set(key,result);return result;
}
export function remapSkin(pixels,mask,palette,calibration=null){
 if(!palette||palette.id==='original')return;
 const d=pixels.data,m=mask.data,{gain,reflection}=gradeFor(palette);
 const channels=new Float32Array(3),sourceChannels=new Uint8Array(3);
 for(let k=0;k<d.length;k+=4){
  if(!d[k+3]||!m[k+3])continue;
  sourceChannels[0]=d[k];sourceChannels[1]=d[k+1];sourceChannels[2]=d[k+2];
  const pixel=k/4;
  calibratedSkin(calibration,pixel%pixels.width,Math.floor(pixel/pixels.width),sourceChannels,channels);
  const y=.2126*channels[0]+.7152*channels[1]+.0722*channels[2];
  // Separate the source's neutral studio reflection before grading pigment.
  // Multiplying the reflection by a skin-channel gain made fair skin chrome
  // pink and blue. Recombine it with its neutral colour afterwards.
  const blueRatio=linearChannel[sourceMid[2]]/linearChannel[sourceMid[0]];
  const highlight=Math.max(0,Math.min(1,(y-.38)/.3));
  const neutral=Math.min(channels[0],channels[1],channels[2],Math.max(0,(channels[2]-channels[0]*blueRatio)/(1-blueRatio)))*highlight;
  const weight=Math.min(1,m[k+3]/d[k+3]);
  for(let j=0;j<3;j++){
   let value=(channels[j]-neutral)*gain[j]+neutral*reflection;
   // A soft shoulder retains detail when a lighter tone raises highlights.
   if(value>.92)value=.92+.065*(1-Math.exp(-(value-.92)/.065));
   d[k+j]=Math.round(d[k+j]*(1-weight)+toByte(value)*weight);
  }
 }
}

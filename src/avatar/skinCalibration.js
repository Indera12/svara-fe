// Align fitted source plates with one canonical wearer before recolouring.
// This is per-piece calibration in the fixed artboard, never per outfit.
import {linearChannel} from './skinColourSpace.js';
const STEP=24;
const clamp=v=>Math.max(-.55,Math.min(.55,v));
export function buildSkinCalibration(part,source,mask,reference,referenceMask){
 if(part.id==='body-0')return null;
 const cols=Math.ceil(part.width/STEP)+1,rows=Math.ceil(part.height/STEP)+1;
 const buckets=Array.from({length:cols*rows},()=>({n:0,channels:[0,0,0]}));
 const d=source.data,m=mask.data,r=reference.data,rm=referenceMask.data;
 for(let y=0;y<part.height;y+=2)for(let x=0;x<part.width;x+=2){
  const k=(y*part.width+x)*4,rx=part.x+x,ry=part.y+y;
  if(rx<0||ry<0||rx>=reference.width||ry>=reference.height)continue;
  const q=(ry*reference.width+rx)*4;
  if(d[k+3]<240||r[q+3]<240||m[k+3]/d[k+3]<.95||rm[q+3]/r[q+3]<.95)continue;
  const bucket=buckets[Math.round(y/STEP)*cols+Math.round(x/STEP)];bucket.n++;
  for(let j=0;j<3;j++)bucket.channels[j]+=clamp(Math.log((linearChannel[r[q+j]]+.002)/(linearChannel[d[k+j]]+.002)));
 }
 const seeds=[];
 for(let i=0;i<buckets.length;i++)if(buckets[i].n>=6)seeds.push({x:i%cols,y:Math.floor(i/cols),gain:buckets[i].channels.map(v=>v/buckets[i].n)});
 if(!seeds.length)return null;
 const field=new Float32Array(cols*rows*3);
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
  // Nearby constraints dominate; interpolation through uncovered torso skin
  // changes gradually between the neck and each arm's source exposure.
  const nearest=seeds.map(s=>({s,d:(s.x-x)**2+(s.y-y)**2})).sort((a,b)=>a.d-b.d).slice(0,6);
  const sum=[0,0,0];let total=0;
  for(const {s,d:distance} of nearest){const weight=1/(.08+distance)**2;total+=weight;for(let j=0;j<3;j++)sum[j]+=s.gain[j]*weight;}
  for(let j=0;j<3;j++)field[(y*cols+x)*3+j]=Math.exp(sum[j]/total);
 }
 return {field,cols,rows,step:STEP,part,reference,referenceMask,seedCount:seeds.length};
}
export function calibratedSkin(calibration,x,y,sourceChannels,out){
 if(!calibration){for(let j=0;j<3;j++)out[j]=linearChannel[sourceChannels[j]];return out;}
 const {field,cols,rows,step,part,reference,referenceMask}=calibration;
 const fx=Math.min(cols-1,x/step),fy=Math.min(rows-1,y/step),ix=Math.floor(fx),iy=Math.floor(fy),tx=fx-ix,ty=fy-iy;
 const a=(iy*cols+ix)*3,b=(iy*cols+Math.min(cols-1,ix+1))*3,c=(Math.min(rows-1,iy+1)*cols+ix)*3,e=(Math.min(rows-1,iy+1)*cols+Math.min(cols-1,ix+1))*3;
 for(let j=0;j<3;j++)out[j]=linearChannel[sourceChannels[j]]*((field[a+j]*(1-tx)+field[b+j]*tx)*(1-ty)+(field[c+j]*(1-tx)+field[e+j]*tx)*ty);
 const rx=x+part.x,ry=y+part.y;
 if(rx>=0&&ry>=0&&rx<reference.width&&ry<reference.height){
  const q=(ry*reference.width+rx)*4,alpha=reference.data[q+3];
  // Wearer pixels shared by two pieces use the same source detail, removing
  // duplicate arm/neck patches. Partial body edges blend into the fitted art.
  const weight=Math.max(0,Math.min(1,(alpha-190)/55))*Math.max(0,Math.min(1,(referenceMask.data[q+3]/Math.max(1,alpha)-.7)/.25));
  for(let j=0;j<3;j++)out[j]=out[j]*(1-weight)+linearChannel[reference.data[q+j]]*weight;
 }
 return out;
}

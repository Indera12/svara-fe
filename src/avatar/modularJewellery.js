// All attachment coordinates use the same 1024 × 1536 portrait pose.
const part=(id,x,y,width,height,angle=0)=>({src:`/avatar/v2/${id}.webp`,x,y,width,height,angle});
const ears=(id,w=21,h=26)=>[part(`${id}-ear`,422,142,w,h,-6),part(`${id}-ear`,538,158,w*.82,h*.88,6)];
const neck=(id,h=83)=>part(`${id}-neck`,444,231,102,h,3);
export const MODULAR_JEWELLERY=Object.freeze([
 ears('acc-0'),
 [part('acc-1-ring',280,791,12,7,16),part('acc-1-ring',704,794,12,7,-22)],
 [...ears('acc-2',13,32),neck('acc-2',89)],
 [...ears('acc-3',18,18),neck('acc-3',68),part('acc-3-bracelet',688,746,37,17,-14)],
 [...ears('acc-4',17,27),neck('acc-4',108),{...part('acc-4-glasses',445,96,120,46),src:'/avatar/modular-v1/glasses-v3-reference.webp',kind:'fitted-glasses'}],
 [...ears('acc-5',19,19),neck('acc-5',108),part('acc-5-watch',693,719,19,48,-14),part('acc-5-bangle',271,741,10,34,76),part('acc-5-ring',704,794,12,6,-22)]
]);

// A single artboard and attachment system. Catalog-sized combinations are
// planned separately from the assets that have actually passed fitting review.
export const ARTBOARD = Object.freeze({ width:1024, height:1536, feetJoin:1280, hand:{x:715,y:786} });
export const CATALOG_COUNTS = Object.freeze({ dress:7, bag:12, acc:6, shoes:13 });
export const FITTED = Object.freeze(Object.fromEntries(Object.entries(CATALOG_COUNTS).map(([key,n])=>[key,Object.freeze(Array.from({length:n},(_,i)=>i))])));
export const SOURCES = Object.freeze({
 body:'/avatar/modular-v1/body-reference.webp',
 clothes:{
  0:{src:'/avatar/modular-v1/dress-0-reference.webp',bounds:[275,201,445,714],
    path:'M447 204 Q486 223 530 201 L540 219 Q561 227 588 246 Q637 253 658 283 L691 506 L710 550 L658 566 L679 725 Q659 740 605 750 L501 775 L407 749 L297 725 L313 566 L279 553 L299 509 L313 288 Q327 264 395 250 L434 220 Z'},
  1:{src:'/avatar/modular-v1/dress-1-reference.webp',bounds:[310,201,410,714],
    path:'M447 204 Q486 223 530 201 L541 228 Q592 247 626 261 Q653 280 656 316 L612 360 L609 488 L669 738 L582 750 L531 809 L318 732 L349 586 L374 488 L373 358 L313 321 Q310 278 343 265 L434 234 Z'},
  2:{src:'/avatar/modular-v1/dress-2-reference.webp',bounds:[268,201,452,714],
    path:'M447 204 Q486 223 530 201 L542 231 L583 250 Q609 215 644 238 Q684 273 703 320 Q727 371 667 406 L599 416 L609 500 L647 590 L693 791 Q588 822 488 822 Q392 819 306 797 L327 649 L362 521 L377 411 L318 407 Q265 381 270 337 Q273 280 312 250 Q342 229 377 261 L434 230 Z'},
  3:{src:'/avatar/modular-v1/dress-3-reference.webp',bounds:[294,205,426,710],
    path:'M447 204 Q486 223 530 201 L542 231 Q590 244 638 264 L611 352 L598 498 L675 748 Q658 763 623 768 L508 780 L487 765 L402 766 Q346 768 305 750 L316 651 L379 527 L379 351 L347 269 Q403 244 447 220 Z'},
  4:{src:'/avatar/modular-v1/dress-4-reference.webp',bounds:[300,201,500,1247],hideLegs:true,feetPath:'M0 1405 H590 V1536 H0 Z M590 1412 H1024 V1536 H590 Z',
    path:'M447 204 Q485 223 530 201 L545 231 Q593 248 641 265 L609 371 L605 503 Q650 592 654 736 L676 985 L794 1411 Q751 1425 606 1410 L542 891 L538 733 L534 978 L540 1404 Q474 1432 367 1405 L362 1000 L358 805 L318 690 L304 637 L327 493 L372 358 L347 269 Q412 244 447 220 Z'},
  5:{src:'/avatar/modular-v1/dress-5-reference.webp',bounds:[258,201,612,1205],hideLegs:true,feetPath:'M0 1395 H580 V1536 H0 Z M580 1355 H1024 V1536 H580 Z',
    path:'M447 204 Q486 223 530 201 L542 231 L563 244 L589 322 L609 352 L603 493 L650 729 L681 850 L729 1030 L779 1188 L813 1241 L866 1327 L848 1350 L828 1363 L798 1360 Q742 1388 690 1380 L651 1370 Q581 1361 527 1387 Q487 1408 442 1400 L402 1387 L398 1350 Q360 1340 335 1351 Q298 1354 263 1335 L280 1100 L291 921 L311 770 L338 654 L367 522 L383 363 L399 325 L407 250 L434 224 Z'},
  6:{src:'/avatar/modular-v1/dress-6-reference.webp',bounds:[323,201,495,1200],hideLegs:true,feetPath:'M0 1374 H590 V1536 H0 Z M590 1392 H1024 V1536 H590 Z',
    path:'M447 204 Q486 223 530 201 L541 229 L571 250 L603 330 L609 443 L598 506 L634 614 L674 753 L665 792 L706 992 L815 1372 Q758 1399 616 1394 L529 972 L494 738 L495 977 L538 1347 Q486 1399 368 1368 L353 1030 L328 835 L324 710 L347 609 L391 532 L399 453 L374 361 L426 237 Z'}
 },
 shoes:{
  0:{src:'/avatar/modular-v1/mules-reference.webp',crop:[360,1260,520,276]},
  ...Object.fromEntries(Array.from({length:11},(_,n)=>[n+1,{src:`/avatar/modular-v1/shoes-${n+1}-reference.webp`,crop:[360,1260,520,276]}])),
  12:{src:'/avatar/modular-v1/dress-3-reference.webp',crop:[360,1260,520,276]}
 },
 bags:{
  0:{src:'/avatar/modular-v1/bag-0.webp',crop:[68,92,906,1320],grip:[.4945,.018],width:214},
  1:{src:'/avatar/modular-v1/bag-1.webp',crop:[209,133,1077,711],grip:[.5761,.018],width:215},
  3:{src:'/avatar/modular-v1/bag-3.webp',crop:[104,58,1057,1150],grip:[.531,.018],width:205},
  4:{src:'/avatar/modular-v1/bag-4.webp',crop:[155,47,1092,1025],grip:[.4869,.018],width:210},
  5:{src:'/avatar/modular-v1/bag-5.webp',crop:[144,6,1039,1180],grip:[.4785,.018],width:205},
  6:{src:'/avatar/modular-v1/bag-6.webp',crop:[106,17,1031,1226],grip:[.4878,.018],width:205},
  8:{src:'/avatar/modular-v1/bag-8.webp',crop:[200,33,1022,1062],grip:[.4994,.018],width:205},
  9:{src:'/avatar/modular-v1/bag-9.webp',crop:[34,85,979,1325],grip:[.5112,.018],width:205},
  10:{src:'/avatar/modular-v1/bag-10.webp',crop:[55,86,1159,1095],grip:[.5137,.018],width:215},
  11:{src:'/avatar/modular-v1/bag-11.webp',crop:[99,98,948,1139],grip:[.548,.018],width:180},
  2:{src:'/avatar/modular-v1/bag-2.webp',crop:[120,130,1006,1031],grip:[.5,.018],width:214},
  7:{src:'/avatar/modular-v1/bag-7.webp',crop:[117,51,1088,1107],grip:[.5,.025],width:205}
 }
});
export class MissingFittedAssetError extends Error {
 constructor(key,index){super(`No fitted ${key} asset for catalog item ${index}. This combination is not ready for the modular preview.`);this.name='MissingFittedAssetError';}
}
export function validateLook(look) {
 for(const key of Object.keys(CATALOG_COUNTS)) {
  const n=look?.[key];
  if(key==='acc' && n===null)continue;
  if(!Number.isInteger(n)||n<0||n>=CATALOG_COUNTS[key])throw new RangeError(`Invalid ${key} catalog index: ${n}`);
 }
 return look;
}
export function fittedLook(look) {
 validateLook(look);
 for(const [key,choices] of Object.entries(FITTED))if(!(key==='acc'&&look[key]===null)&&!choices.includes(look[key]))throw new MissingFittedAssetError(key,look[key]);
 return {...look};
}
export function bagPlacement(index) {
 const asset=SOURCES.bags[index];
 if(!asset)throw new MissingFittedAssetError('bag',index);
 const height=asset.width*asset.crop[3]/asset.crop[2];
 return {x:ARTBOARD.hand.x-asset.grip[0]*asset.width,y:ARTBOARD.hand.y-asset.grip[1]*height,width:asset.width,height};
}
export function* allCatalogLooks() {
 for(let dress=0;dress<CATALOG_COUNTS.dress;dress++)
 for(let bag=0;bag<CATALOG_COUNTS.bag;bag++)
 for(let acc=0;acc<CATALOG_COUNTS.acc;acc++)
 for(let shoes=0;shoes<CATALOG_COUNTS.shoes;shoes++)yield {dress,bag,acc,shoes};
}
export function* allFittedLooks() {
 for(const dress of FITTED.dress)for(const bag of FITTED.bag)
 for(const acc of FITTED.acc)for(const shoes of FITTED.shoes)yield {dress,bag,acc,shoes};
}
export function fitCoverage() {
 const total=Object.values(CATALOG_COUNTS).reduce((a,b)=>a*b,1);
 const fitted=Object.values(FITTED).reduce((a,b)=>a*b.length,1);
 return {totalCatalogCombinations:total,readyFittingCombinations:fitted,fullCatalogReady:Object.keys(CATALOG_COUNTS).every(k=>FITTED[k].length===CATALOG_COUNTS[k])};
}

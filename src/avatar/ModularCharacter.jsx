import { useEffect,useRef } from 'react';
import { LayeredAnimator,preloadLayeredNeighbors } from './layeredAvatar';

export default function ModularCharacter({look,appearance={},active='dress',retry=0,onReady,onError}){
 const canvas=useRef(null),animator=useRef(null),callbacks=useRef({onReady,onError}),selection=useRef({look,active});
 selection.current={look,active};
 callbacks.current={onReady,onError};
 const appearanceRef=useRef(appearance);appearanceRef.current=appearance;
 useEffect(()=>{
  const renderer=new LayeredAnimator(canvas.current,{getAppearance:()=>appearanceRef.current,onReady:()=>callbacks.current.onReady?.(),onError:e=>callbacks.current.onError?.(e)});
  animator.current=renderer;
  // Prepare other pieces after the current look has become visible.
  let timer=0,closed=false;
  renderer.onReady=()=>{callbacks.current.onReady?.();clearTimeout(timer);timer=setTimeout(()=>{if(!closed)preloadLayeredNeighbors(selection.current.look,selection.current.active).catch(()=>{/* A selected missing asset will surface through onError. */});},350);};
  return()=>{closed=true;clearTimeout(timer);renderer.dispose();animator.current=null;};
 },[]);
 useEffect(()=>{animator.current?.setLook(look);},[look.dress,look.bag,look.shoes,look.acc,appearance.skin,appearance.hair,appearance.hairstyle,appearance.face,retry]);
 useEffect(()=>{if(animator.current?.ready)preloadLayeredNeighbors(look,active).catch(()=>{});},[active]);
 return <canvas ref={canvas} className="fr-character-canvas" width="1024" height="1536" aria-hidden="true" />;
}

import {useEffect,useRef,useState} from 'react';
import {CATEGORIES} from '../outfit/data.js';
import {randomLook} from './randomLook.js';
import {cyclePiece,swipeDirection} from './wardrobe.js';
import {LAYERED_MANIFEST as manifest,createLayeredFrame,getMaterialMask,selectedPartIds,layeredCacheStats} from './layeredAvatar.js';
import {createModularFrame} from './modularAvatar.js';
import {SKIN_PALETTES,HAIR_PALETTES,HAIRSTYLE_PRESETS,FACE_PRESETS} from './materialMasks.js';
import {DRAFT_KEY,emptyDraft,validateFittingDraft} from './fittingDraft.js';


const VIEWS={full:[0,0,1024,1536],portrait:[385,0,230,315],feet:[320,1180,570,356]};
const LABELS={dress:'Clothing',shoes:'Footwear',bag:'Bags',acc:'Jewellery'};
function savedDraft(){try{return validateFittingDraft(JSON.parse(localStorage.getItem(DRAFT_KEY)));}catch{return emptyDraft();}}
function download(blob,name){const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
export default function FittingStudio(){
 const [look,setLook]=useState({dress:4,shoes:0,bag:2,acc:0}),[active,setActive]=useState('dress');
 const [draft,setDraft]=useState(savedDraft),[view,setView]=useState('full'),[selected,setSelected]=useState('dress-4');
 const [tool,setTool]=useState('fit'),[material,setMaterial]=useState('skin'),[radius,setRadius]=useState(12),[overlay,setOverlay]=useState(false),[compare,setCompare]=useState(false);
 const [status,setStatus]=useState('Preparing fitted artwork…'),[error,setError]=useState(''),[historyState,setHistoryState]=useState({undo:0,redo:0});
 const canvas=useRef(null),portrait=useRef(null),reference=useRef(null),token=useRef(0),gesture=useRef(null),current=useRef(draft),history=useRef({undo:[],redo:[]});
 current.current=draft;
 const ids=selectedPartIds(look),part=manifest.parts[selected],fit=draft.fittings[selected]||{dx:0,dy:0,scale:1,rotation:0};
 const changed=Object.keys(draft.fittings).length+Object.keys(draft.anchors).length+Object.values(draft.paint).reduce((n,s)=>n+s.length,0)+(Object.values(draft.appearance).some(value=>value!=='original')?1:0);
 const checkpoint=()=>{history.current.undo.push(current.current);history.current.undo=history.current.undo.slice(-30);history.current.redo=[];syncHistory();};
 const syncHistory=()=>setHistoryState({undo:history.current.undo.length,redo:history.current.redo.length});
 const edit=next=>{checkpoint();setDraft(typeof next==='function'?next(current.current):next);};
 const undo=()=>{const previous=history.current.undo.pop();if(previous){history.current.redo.push(current.current);setDraft(previous);syncHistory();}};
 const redo=()=>{const next=history.current.redo.pop();if(next){history.current.undo.push(current.current);setDraft(next);syncHistory();}};
 const updateFit=patch=>edit(d=>({...d,fittings:{...d.fittings,[selected]:{...fit,...patch}}}));
 useEffect(()=>{if(!ids.includes(selected))setSelected(ids.find(id=>manifest.parts[id].kind===active)||ids[1]);},[look,active]);
 useEffect(()=>{setSelected(ids.find(id=>manifest.parts[id].kind===(active==='acc'?'jewel':active))||ids[1]);},[active]);
 useEffect(()=>{if(selected!=='body-0'&&material==='hair')setMaterial('skin');},[selected,material]);
 useEffect(()=>{try{localStorage.setItem(DRAFT_KEY,JSON.stringify(draft));}catch{/* The editor still works without persistent storage. */}},[draft]);
 useEffect(()=>{
  const id=++token.current;let disposed=false;
  (async()=>{
   const [frame,original]=await Promise.all([createLayeredFrame(look,draft),compare?createModularFrame(look):Promise.resolve(null)]);
   if(disposed||id!==token.current){frame.width=frame.height=0;if(original)original.width=original.height=0;return;}
   const previous=reference.current;reference.current=original;if(previous)previous.width=previous.height=0;
   const [x,y,w,h]=VIEWS[view],c=canvas.current;c.width=w;c.height=h;const ctx=c.getContext('2d');
   ctx.clearRect(0,0,w,h);ctx.drawImage(frame,x,y,w,h,0,0,w,h);
   const p=portrait.current;p.width=460;p.height=630;p.getContext('2d').drawImage(frame,385,0,230,315,0,0,460,630);
   if(compare){ctx.save();ctx.beginPath();ctx.rect(0,0,w/2,h);ctx.clip();ctx.drawImage(original,x,y,w,h,0,0,w,h);ctx.restore();ctx.strokeStyle='#d7ac68';ctx.lineWidth=w/220;ctx.beginPath();ctx.moveTo(w/2,0);ctx.lineTo(w/2,h);ctx.stroke();}
   if(overlay&&part?.maskKey){
    const mask=await getMaterialMask(selected,material,draft.paint[selected]||[]);
    if(disposed||id!==token.current){frame.width=frame.height=0;return;}
    const tint=document.createElement('canvas');tint.width=mask.width;tint.height=mask.height;
    const t=tint.getContext('2d');t.drawImage(mask,0,0);t.globalCompositeOperation='source-in';t.fillStyle=material==='skin'?'#25b59a':'#aa75d3';t.fillRect(0,0,tint.width,tint.height);
    const o=draft.fittings[selected]||{},origin=manifest.anchors[part.anchor],a=draft.anchors[part.anchor]||origin;
    ctx.save();ctx.globalAlpha=.55;ctx.translate(part.placement.x+(o.dx||0)+(origin?a.x-origin.x:0)-x,part.placement.y+(o.dy||0)+(origin?a.y-origin.y:0)-y);ctx.rotate((o.rotation||0)*Math.PI/180);ctx.scale(part.placement.scale*(o.scale??1),part.placement.scale*(o.scale??1));ctx.drawImage(tint,0,0);ctx.restore();
   }
   if(tool==='anchors')for(const [name,defaultAnchor] of Object.entries(manifest.anchors)){
    const a=draft.anchors[name]||defaultAnchor;if(a.x<x||a.x>x+w||a.y<y||a.y>y+h)continue;
    ctx.fillStyle='#284b3c';ctx.strokeStyle='#fffaf0';ctx.lineWidth=w/210;ctx.beginPath();ctx.arc(a.x-x,a.y-y,w/70,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.font=`${Math.max(8,w/40)}px sans-serif`;ctx.fillText(name,a.x-x+w/50,a.y-y);
   }
   c.dataset.look=JSON.stringify(look);c.dataset.appearance=JSON.stringify(draft.appearance);frame.width=frame.height=0;
   setStatus('Fitted artwork ready');setError('');
  })().catch(e=>{if(!disposed&&id===token.current){setError(e.message);setStatus('Preview unavailable');}});
  return()=>{disposed=true;};
 },[look,draft,view,selected,overlay,material,tool,compare]);
 useEffect(()=>()=>{if(reference.current)reference.current.width=reference.current.height=0;},[]);
 function point(event){
  const box=canvas.current.getBoundingClientRect(),[vx,vy,w,h]=VIEWS[view],scale=Math.min(box.width/w,box.height/h);
  return {x:vx+(event.clientX-box.x-(box.width-w*scale)/2)/scale,y:vy+(event.clientY-box.y-(box.height-h*scale)/2)/scale};
 }
 function paintAt(pt,erase){
  if(!part.maskKey)return;
  const o=current.current.fittings[selected]||{},origin=manifest.anchors[part.anchor],a=current.current.anchors[part.anchor]||origin,angle=-(o.rotation||0)*Math.PI/180,s=part.placement.scale*(o.scale??1);
  const dx=pt.x-part.placement.x-(o.dx||0)-(origin?a.x-origin.x:0),dy=pt.y-part.placement.y-(o.dy||0)-(origin?a.y-origin.y:0);
  const x=(dx*Math.cos(angle)-dy*Math.sin(angle))/s,y=(dx*Math.sin(angle)+dy*Math.cos(angle))/s;
  if(x<0||y<0||x>part.width||y>part.height)return;
  setDraft(d=>({...d,paint:{...d.paint,[selected]:[...(d.paint[selected]||[]),{x,y,radius,material,erase}]}}));
 }
 function start(event){
  if(!event.isPrimary||event.button!==0)return;const pt=point(event);canvas.current.setPointerCapture(event.pointerId);
  gesture.current={id:event.pointerId,start:pt,last:pt,screen:{x:event.clientX,y:event.clientY},time:performance.now(),initial:current.current};
  if(tool==='paint'||tool==='erase'){checkpoint();paintAt(pt,tool==='erase');}
  if(tool==='fit')checkpoint();
  if(tool==='anchors'){
   const anchors=Object.entries(manifest.anchors).map(([name,a])=>[name,current.current.anchors[name]||a]);
   const near=anchors.sort((a,b)=>Math.hypot(a[1].x-pt.x,a[1].y-pt.y)-Math.hypot(b[1].x-pt.x,b[1].y-pt.y))[0];
   if(near&&Math.hypot(near[1].x-pt.x,near[1].y-pt.y)<VIEWS[view][2]/20){checkpoint();gesture.current.anchor=near[0];}
  }
 }
 function move(event){
  const g=gesture.current;if(g?.id!==event.pointerId)return;const pt=point(event);
  if(tool==='fit'){
   const f=g.initial.fittings[selected]||{};setDraft(d=>({...d,fittings:{...d.fittings,[selected]:{...f,dx:Math.max(-200,Math.min(200,(f.dx||0)+pt.x-g.start.x)),dy:Math.max(-200,Math.min(200,(f.dy||0)+pt.y-g.start.y))}}}));
  }else if((tool==='paint'||tool==='erase')&&Math.hypot(pt.x-g.last.x,pt.y-g.last.y)>=radius*.3){paintAt(pt,tool==='erase');g.last=pt;}
  else if(tool==='anchors'&&g.anchor)setDraft(d=>({...d,anchors:{...d.anchors,[g.anchor]:{x:Math.max(0,Math.min(1024,pt.x)),y:Math.max(0,Math.min(1536,pt.y))}}}));
 }
 function end(event){
  const g=gesture.current;if(g?.id!==event.pointerId)return;
  if(tool==='browse'){const delta=swipeDirection({x:event.clientX-g.screen.x,y:event.clientY-g.screen.y,elapsed:performance.now()-g.time});if(delta)setLook(l=>cyclePiece(l,active,delta));}
  gesture.current=null;if(canvas.current.hasPointerCapture(event.pointerId))canvas.current.releasePointerCapture(event.pointerId);
 }
 function keys(event){
  if(event.target.closest('input,select,textarea'))return;
  if((event.ctrlKey||event.metaKey)&&event.key==='z'){event.preventDefault();event.shiftKey?redo():undo();return;}
  if(event.key==='ArrowUp'||event.key==='ArrowDown'){event.preventDefault();setLook(l=>cyclePiece(l,active,event.key==='ArrowUp'?1:-1));}
 }
 async function importDraft(event){
  const file=event.target.files[0];if(!file)return;
  try{if(file.size>2*1024*1024)throw Error('Fitting JSON must be smaller than 2 MiB.');edit(validateFittingDraft(JSON.parse(await file.text())));setError('');}catch(e){setError(e.message);}finally{event.target.value='';}
 }
 async function exportMask(){try{const mask=await getMaterialMask(selected,material,draft.paint[selected]||[]);mask.toBlob(blob=>{if(blob)download(blob,`${selected}-${material}-mask.png`);});}catch(e){setError(e.message);}}
 const palettes=(key,label,items)=><fieldset className="fs-palette"><legend>{label}<span>{items.find(p=>p.id===draft.appearance[key])?.name}</span></legend><div>{items.map(p=><button key={p.id} type="button" aria-label={p.name} aria-pressed={draft.appearance[key]===p.id} style={{'--palette':p.swatch}} onClick={()=>edit(d=>({...d,appearance:{...d.appearance,[key]:p.id}}))}><span>{draft.appearance[key]===p.id?'✓':''}</span></button>)}</div></fieldset>;
 return <main className="fitting-studio" onKeyDown={keys}>
  <header className="fs-header"><a className="fs-brand" href="/shop">Svara<span>THE FITTING STUDIO</span></a><div className="fs-header-note"><span className="fs-dot"/>Layered avatar · v1</div><a className="fs-return" href="/shop">Open the shop ↗</a></header>
  <div className="fs-intro"><div><span className="fs-eyebrow">ARTWORK, FITTED WITH CARE</span><h1>Every detail, in place.</h1><p>A workspace for fitting, materials and appearance.</p></div><div className="fs-version"><span>APPROVED BODY</span><strong>01</strong><small>One pose. Reusable pieces.</small></div></div>
  <div className="fs-workspace">
   <aside className="fs-catalog"><h2>The wardrobe.</h2><p className="fs-muted">Explore the same catalog as the shop.</p><div className="fs-categories">{CATEGORIES.map(c=><button key={c.key} aria-pressed={active===c.key} onClick={()=>setActive(c.key)}>{LABELS[c.key]}<small>{c.options.length}</small></button>)}</div><div className="fs-items">{CATEGORIES.find(c=>c.key===active).options.map((item,i)=><button key={item.name} aria-pressed={look[active]===i} onClick={()=>setLook(l=>({...l,[active]:i}))}><img src={item.image} alt="" loading="lazy"/><span>{item.name}</span><small>{String(i+1).padStart(2,'0')}</small></button>)}</div><button className="fs-random" onClick={()=>setLook(l=>randomLook(l,CATEGORIES))}>↝ Randomize outfit</button><p className="fs-muted fs-catalog-note">Appearance stays selected while the wardrobe changes.</p></aside>
   <section className="fs-preview" aria-label="Fitting preview"><div className="fs-preview-top"><div className="fs-view-tabs">{Object.keys(VIEWS).map(v=><button key={v} aria-pressed={view===v} onClick={()=>setView(v)}>{v==='full'?'Full look':v==='portrait'?'Portrait':'Footwear'}</button>)}</div><label><input type="checkbox" checked={compare} onChange={e=>setCompare(e.target.checked)}/> Compare</label></div><div className={`fs-artboard fs-artboard--${view}`}><div className="fs-arch"/><canvas ref={canvas} className={`fs-canvas fs-canvas--${tool}`} tabIndex="0" aria-label="Fitted avatar. Use Up and Down to browse the active category." onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={()=>{gesture.current=null;}} onLostPointerCapture={()=>{gesture.current=null;}}/>{compare&&<div className="fs-compare-labels"><span>Current artwork</span><span>Fitting draft</span></div>}<span className="fs-artboard-note">{tool==='browse'?'Swipe or use ↑ ↓ to explore':tool==='fit'?'Drag the selected piece to adjust its fit':tool==='anchors'?'Drag an attachment point':`Paint the ${material} mask · ${tool==='erase'?'erase':'add'}`}</span></div><div className="fs-preview-bottom"><span role="status">{status}</span><span>{selectedPartIds(look).length} visible pieces · {layeredCacheStats().variants}/12 colour cache</span></div></section>
   <aside className="fs-inspector"><div className="fs-inspector-title"><h2>The details.</h2><span>{changed?'DRAFT':'ORIGINAL'}</span></div><div className="fs-portrait"><canvas ref={portrait} aria-label="Portrait close-up"/><div><span className="fs-eyebrow">APPEARANCE PROOF</span><strong>Same character.<br/>More possibilities.</strong><small>Material masks are drafts for review.</small></div></div>{palettes('skin','Skin tone',SKIN_PALETTES)}{palettes('hair','Hair colour',HAIR_PALETTES)}
    {[['hairstyle','Hairstyle',HAIRSTYLE_PRESETS],['face','Portrait',FACE_PRESETS]].map(([key,label,items])=><label className="fs-field" key={key}>{label}<select value={draft.appearance[key]||'original'} onChange={e=>{const value=e.target.value;edit(d=>({...d,appearance:{...d.appearance,[key]:value}}));}}>{items.map(p=><option value={p.id} key={p.id}>{p.name}</option>)}</select></label>)}
    <div className="fs-divider"/><label className="fs-field">Selected layer<select aria-label="Selected layer" value={selected} onChange={e=>setSelected(e.target.value)}>{ids.map(id=><option key={id} value={id}>{id==='body-0'?'Shared body':id.startsWith('jewel')?(manifest.parts[id].attachmentKind==='fitted-glasses'?'Sunglasses':`Jewellery · part ${manifest.parts[id].index+1}`):`${LABELS[manifest.parts[id].kind]} · ${manifest.parts[id].index+1}`}</option>)}</select></label>
    <div className="fs-tool-tabs">{[['browse','Browse'],['fit','Fit'],['anchors','Anchors'],['paint','Mask +'],['erase','Mask −']].map(([id,name])=><button key={id} aria-pressed={tool===id} disabled={['paint','erase'].includes(id)&&!part.maskKey} onClick={()=>{setTool(id);if(id==='paint'||id==='erase')setOverlay(true);}}>{name}</button>)}</div>
    <div className="fs-fit-fields">{[['dx','Horizontal',-200,200,1],['dy','Vertical',-200,200,1],['scale','Scale',.5,2,.01],['rotation','Rotation',-45,45,.5]].map(([key,label,min,max,step])=><label key={key}>{label}<input type="number" min={min} max={max} step={step} value={Math.round((fit[key]??(key==='scale'?1:0))*100)/100} onChange={e=>{const n=Number(e.target.value);if(Number.isFinite(n)&&n>=min&&n<=max)updateFit({[key]:n});}}/></label>)}</div>
    {part.maskKey&&<div className="fs-mask-tools"><label className="fs-field">Material<select value={material} onChange={e=>setMaterial(e.target.value)}><option value="skin">Skin</option>{selected==='body-0'&&<option value="hair">Hair</option>}</select></label><label className="fs-field">Brush · {radius}px<input type="range" min="2" max="40" value={radius} onChange={e=>setRadius(+e.target.value)}/></label><label className="fs-check"><input type="checkbox" checked={overlay} onChange={e=>setOverlay(e.target.checked)}/> Show material mask</label><button className="fs-text-button" onClick={exportMask}>Export this mask ↗</button></div>}
    <div className="fs-actions"><button disabled={!historyState.undo} onClick={undo}>↶ Undo</button><button disabled={!historyState.redo} onClick={redo}>↷ Redo</button><button onClick={()=>edit(emptyDraft())}>Reset draft</button></div><button className="fs-save" onClick={()=>download(new Blob([JSON.stringify(draft,null,2)],{type:'application/json'}),'svara-fitting-draft-v1.json')}>Save fitting JSON ↗</button><label className="fs-import">Import fitting JSON<input type="file" accept="application/json,.json" onChange={importDraft}/></label><p className="fs-muted fs-disclosure">Saved locally. Fitting drafts do not change the shop or the protected checkpoint. New face and body presets need their own fitted artwork.</p>
   </aside>
  </div>{error&&<p className="fs-error" role="alert">{error}</p>}<footer className="fs-footer"><span>THE SVARA ATELIER</span><p>6,552 outfit combinations. Assembled from reusable artwork.</p><a href="/shop">Back to your wardrobe ↗</a></footer>
 </main>;
}


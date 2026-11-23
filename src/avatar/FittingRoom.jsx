import { useEffect, useId, useRef, useState } from 'react';
import { CATEGORIES } from '../outfit/data';
import { cyclePiece, normalizeLook, swipeDirection } from './wardrobe';
import CharacterCanvas from './ModularCharacter';
import { randomLook } from './randomLook';
import LayeredAppearanceControls,{readAppearance,APPEARANCE_STORAGE} from './LayeredAppearanceControls';


const LABELS = { dress: 'Clothing', bag: 'Bags', acc: 'Jewellery', shoes: 'Footwear' };
const DETAILS = { dress: 'The foundation of your look.', bag: 'A little character, carried with you.', acc: 'Small details. A lasting impression.', shoes: 'Finish on the right note.' };
const iconPaths = {
  dress: 'M8 3h2l2 3 2-3h2l-1 6 4 11H5L9 9 8 3Z',
  bag: 'M5 8h14l1 12H4L5 8ZM8 8V6a4 4 0 0 1 8 0v2',
  acc: 'M8 4a2 2 0 1 0 0 .01M16 4a2 2 0 1 0 0 .01M8 6v3l-3 5 3 5 3-5-3-5m8-3v3l-3 5 3 5 3-5-3-5',
  shoes: 'M4 13V7l5 2 3 6 8 2v3H4v-7Zm0 0h4v7',
};
function Icon({ category }) {
  return <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={iconPaths[category]} /></svg>;
}

export default function FittingRoom({ outfit, onChange, onUse, compact = false }) {
  const hintId = useId();
  const [look, setLook] = useState(() => normalizeLook(outfit));
  const [active, setActive] = useState('dress');
  const [direction, setDirection] = useState(1);
  const [drag, setDrag] = useState(0);
  const [randomized, setRandomized] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [appearance,setAppearance]=useState(readAppearance);
  const changeAppearance=next=>{setAppearance(next);try{localStorage.setItem(APPEARANCE_STORAGE,JSON.stringify(next));}catch{/* Preview still works when storage is unavailable. */}};
  const root = useRef(null), stage = useRef(null), gesture = useRef(null), lookRef = useRef(look);
  const category = CATEGORIES.find(item => item.key === active);
  const selected = category.options[look[active]];
  useEffect(() => {
    const next = normalizeLook(outfit);
    lookRef.current = next;
    setLook(next);
  }, [outfit]);
  useEffect(() => {
    const button = root.current?.querySelector('[data-piece-index="' + look[active] + '"]');
    const rail = button?.parentElement;
    if (button && rail) rail.scrollTo({ left: button.offsetLeft - rail.offsetLeft - rail.clientWidth / 2 + button.clientWidth / 2, behavior: 'smooth' });
  }, [active, look[active]]);

  const commit = (next, delta, isRandom = false) => {
    setRandomized(isRandom);
    setDirection(delta); setError('');
    lookRef.current = next; setLook(next); onChange?.(next);
  };
  const cycle = delta => commit(cyclePiece(lookRef.current, active, delta), delta);
  const randomize = () => commit(randomLook(lookRef.current, CATEGORIES), 1, true);
  const select = index => {
    if (index === lookRef.current[active]) return;
    commit({ ...lookRef.current, [active]: index }, index > lookRef.current[active] ? 1 : -1);
  };
  const keyDown = event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.target.closest('input, textarea, select, [contenteditable="true"], .fr-appearance')) return;
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault(); cycle(event.key === 'ArrowUp' ? 1 : -1);
    }
  };
  useEffect(() => {
    const handle = event => {
      if (event.defaultPrevented) return;
      const modal = document.querySelector('dialog[open]');
      if (modal && !modal.contains(root.current)) return;
      keyDown(event);
    };
    window.addEventListener('keydown',handle);
    return () => window.removeEventListener('keydown',handle);
  }, [active, onChange]);
  const start = event => {
    if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0) || event.target.closest('button')) return;
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, time: performance.now() };
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.focus({ preventScroll: true });
  };
  const move = event => {
    if (gesture.current?.id !== event.pointerId) return;
    const dy = event.clientY - gesture.current.y;
    setDrag(Math.max(-22, Math.min(22, dy * .18)));
  };
  const end = event => {
    if (gesture.current?.id !== event.pointerId) return;
    const delta = swipeDirection({ x: event.clientX - gesture.current.x, y: event.clientY - gesture.current.y, elapsed: performance.now() - gesture.current.time });
    gesture.current = null; setDrag(0);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    if (delta) cycle(delta);
  };
  const cancel = () => { gesture.current = null; setDrag(0); };
  const fail = () => setError('A preview could not load. Your selection is saved; try again.');
  const loadedModel = () => { setLoaded(true); setError(''); };

  return <section ref={root} data-look={JSON.stringify(look)} data-active-category={active} className={`fitting-room ${compact ? 'fitting-room--compact' : ''}`} onKeyDown={keyDown} aria-label="Interactive 2D fitting room">
    <div className="fr-stage" ref={stage} style={{'--fr-preview-drag':`${drag}px`}} data-dragging={drag!==0} tabIndex="0" aria-label={`Model preview. Swipe up or down, or use arrow keys, to change ${LABELS[active].toLowerCase()}.`} aria-describedby={hintId} onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={cancel} onLostPointerCapture={cancel}>
      <div className="fr-stage-heading"><span className="fr-eyebrow">YOUR FITTING ROOM</span><p>A little inspiration. Your own expression.</p></div>
      <span className="fr-studio-label" aria-hidden="true">THE PERSONAL EDIT / SVARA</span>
      
      <div className="fr-arch" aria-hidden="true" />
      <div className="fr-stage-glow" aria-hidden="true" />
      <div className="fr-model" role="img" aria-label={`Studio model wearing ${CATEGORIES.map(cat => cat.options[look[cat.key]].name).join(', ')}`}>
        <div className="fr-floor" aria-hidden="true" />
        <CharacterCanvas retry={attempt} look={look} appearance={appearance} active={active} onReady={loadedModel} onError={fail} />
      </div>
      {!loaded && !error && <div className="fr-loading" role="status"><span />Preparing your studio…</div>}
      {error && <div className="fr-error" role="alert">{error}<button type="button" onClick={() => { setError(''); setAttempt(n => n + 1); }}>Retry preview</button></div>}
      <div className="fr-hotspots" aria-label="Choose a part to style">{CATEGORIES.map(cat => <button type="button" key={cat.key} className={`fr-hotspot fr-hotspot--${cat.key} ${active === cat.key ? 'is-active' : ''}`} aria-pressed={active === cat.key} aria-label={`Style ${LABELS[cat.key].toLowerCase()}`} onClick={() => { setActive(cat.key); stage.current?.focus({ preventScroll: true }); }}><span /><span>{LABELS[cat.key]}</span></button>)}</div>
      <div className="fr-stage-bottom"><span className="fr-model-note">Made personal, by you.</span><p id={hintId}><span aria-hidden="true">↕</span> Swipe up / down to change a piece</p></div>
    </div>

    <aside className="fr-wardrobe" aria-label="Wardrobe controls">
      <div className="fr-wardrobe-header"><span className="fr-eyebrow">MIX. MATCH. MAKE IT YOURS.</span><h2>Your wardrobe.</h2><p>Choose a category. Find your favourite piece.</p></div>
      <div className="fr-wardrobe-browser">
      <div className="fr-tabs" aria-label="Category">{CATEGORIES.map(cat => <button key={cat.key} type="button" className={active === cat.key ? 'is-active' : ''} aria-pressed={active === cat.key} onClick={() => setActive(cat.key)}><Icon category={cat.key} /><span>{LABELS[cat.key]}</span></button>)}</div>
      <div className="fr-current"><div className="fr-current-top"><span className="fr-eyebrow">{LABELS[active]}</span><span className="fr-counter">{String(look[active] + 1).padStart(2, '0')} <span>/ {String(category.options.length).padStart(2, '0')}</span></span></div><h4>{selected.name}</h4><p>{DETAILS[active]}</p></div>
      <div className="fr-product-window" onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={cancel} onLostPointerCapture={cancel} tabIndex="0" aria-label={`${selected.name}. Swipe or use Up and Down to browse.`}>
        <span className="fr-product-caption" aria-hidden="true">IN YOUR LOOK</span>
        <span className="fr-product-circle" aria-hidden="true" />
        <img key={`${active}-${look[active]}`} src={selected.image} alt={selected.name} draggable="false" style={{ '--fr-direction': direction, transform: `translateY(${drag}px)` }} />
        <div className="fr-arrows"><button type="button" onClick={() => cycle(1)} aria-label={`Next ${LABELS[active].toLowerCase()}`}><span aria-hidden="true">↑</span></button><button type="button" onClick={() => cycle(-1)} aria-label={`Previous ${LABELS[active].toLowerCase()}`}><span aria-hidden="true">↓</span></button></div>
      </div>
      <div className="fr-thumbnails" aria-label={`${LABELS[active]} catalog`}>{category.options.map((item, index) => <button type="button" key={item.name} data-piece-index={index} className={look[active] === index ? 'is-selected' : ''} aria-pressed={look[active] === index} aria-label={item.name} title={item.name} onClick={() => select(index)}><img src={item.image} alt="" loading="lazy" draggable="false" /><span className="fr-thumb-number">{String(index + 1).padStart(2, '0')}</span>{look[active] === index && <span className="fr-thumb-check" aria-hidden="true">✓</span>}</button>)}</div>
      <div className="fr-keys" aria-hidden="true"><span>Explore {category.options.length} {LABELS[active].toLowerCase()} pieces</span><span><kbd>↑</kbd><kbd>↓</kbd> to browse</span></div>
      <button type="button" className="fr-randomize" onClick={randomize} aria-label="Randomize look"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 6h3c5 0 7 12 12 12h3m-4-4 4 4-4 4M3 18h3c5 0 7-12 12-12h3m-4-4 4 4-4 4"/></svg><span>Randomize look<small>A fresh combination, just for you</small></span><span className="fr-randomize-arrow" aria-hidden="true">↗</span></button>
      </div>
      <LayeredAppearanceControls appearance={appearance} onChange={changeAppearance}/>
      <div className="fr-summary-heading"><span>Your complete look</span><span>4 pieces</span></div>
      <div className="fr-look-summary" aria-label="Current look">{CATEGORIES.map(cat => <button key={cat.key} type="button" aria-label={`Edit ${LABELS[cat.key].toLowerCase()}: ${cat.options[look[cat.key]].name}`} aria-pressed={active === cat.key} onClick={() => {setActive(cat.key);}} title={cat.options[look[cat.key]].name}><img src={cat.options[look[cat.key]].image} alt="" /><span>{LABELS[cat.key]}</span></button>)}</div>
      <button type="button" className="fr-use-look" onClick={() => onUse?.({ ...lookRef.current })}><span>Use this look</span><span aria-hidden="true">↗</span></button>
      <p className="fr-footnote">Your selections, styled together.</p>
    </aside>
    <span className="fr-live sr-only" role="status" aria-live="polite" aria-atomic="true">{randomized ? `Look randomized. ${CATEGORIES.map(cat=>cat.options[look[cat.key]].name).join(', ')}` : `${LABELS[active]}: ${selected.name}, ${look[active] + 1} of ${category.options.length}`}</span>
  </section>;
}

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { EDITS } from "./looks";
import { CATEGORIES } from "../outfit/data";
import artwork from "./avatarPresentation.json";

// Native dialog gives touch, Escape, focus containment and an inert background.
// This is a view of the existing painting; wardrobe state changes only on Wear.
export default function AvatarSpotlight({ initialId, origin, onClose, onPick, identity }) {
  const dialog = useRef(null);
  const entrance = useRef([]);
  const [selected, setSelected] = useState(initialId);
  const [detail, setDetail] = useState(false);
  const active = EDITS.find((edit) => edit.id === selected) || EDITS[0];
  const garment = CATEGORIES[0].options[active.look.dress];
  const texture = artwork[active.id];
  useEffect(() => {
    const element = dialog.current;
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    // Stop an unfinished chapter scroll before opening an inert, static preview.
    window.scrollTo({ top: window.scrollY, left: window.scrollX, behavior: "instant" });
    document.body.style.overflow = "hidden";
    element.showModal();
    const animations = [];
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches || document.querySelector('.ed-home')?.dataset.motionPaused === 'true';
    if (origin && !still) {
      const img = element.querySelector('.sv-avatar-image-window img');
      const rect = img.getBoundingClientRect();
      const scale = Math.min(rect.width / texture.width, rect.height / texture.height);
      const width = texture.width * scale, height = texture.height * scale;
      const dx = origin.left + origin.width/2 - (rect.left + rect.width/2);
      const dy = origin.top + origin.height/2 - (rect.top + rect.height/2);
      animations.push(img.animate([
        { transform: `translate(${dx}px,${dy}px) scale(${origin.width/width},${origin.height/height})`, opacity: 1 },
        { transform: 'translate(0,0) scale(1)', opacity: 1 },
      ], { duration: 760, easing: 'cubic-bezier(.16,1,.3,1)' }));
      animations.push(element.animate([{backgroundColor:'#102b2300'}, {backgroundColor:'#102b23'}], {duration:400,fill:'backwards'}));
      animations.push(element.querySelector('.sv-avatar-art').animate([{backgroundColor:'#29443700'}, {backgroundColor:'#294437'}], {duration:400,fill:'backwards'}));
      for (const node of element.querySelectorAll('.sv-avatar-copy,.sv-avatar-footer,.sv-avatar-ordinal,.sv-avatar-halo,.sv-avatar-art-caption'))
        animations.push(node.animate([{opacity:0},{opacity:1}], {duration:420,delay:190,fill:'backwards'}));
    }
    entrance.current = animations;
    return () => {
      animations.forEach((animation) => animation.cancel());
      entrance.current = [];
      element.close();
      document.body.style.overflow = overflow;
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, []);
  const settleEntrance = () => { entrance.current.forEach((animation) => animation.finish()); entrance.current = []; };
  const choose = (id) => { settleEntrance(); setSelected(id); };
  const viewDetail = (value) => { settleEntrance(); setDetail(value); };
  const step = (direction) => choose(EDITS[(EDITS.indexOf(active) + direction + EDITS.length) % EDITS.length].id);
  const wrapFocus = (event) => {
    if (event.key !== "Tab") return;
    const buttons = [...dialog.current.querySelectorAll("button:not(:disabled)")].filter((button) => button.getClientRects().length > 0);
    const first = buttons[0], last = buttons.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault(); last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault(); first.focus();
    }
  };
  return createPortal(
    <dialog ref={dialog} className="sv-avatar-spotlight" data-identity={identity} aria-labelledby="sv-avatar-title" onClose={onClose} onKeyDown={wrapFocus} data-look={active.id} data-detail={detail} data-spatial={!!origin}>
      <header className="sv-avatar-topbar">
        <span>SVARA / THE PERSONAL EDIT</span>
        <button type="button" onClick={() => dialog.current.close()} aria-label="Close look preview" autoFocus>Close <span aria-hidden="true">×</span></button>
      </header>
      <div className="sv-avatar-layout">
        <div className="sv-avatar-copy">
          <span className="sv-avatar-kicker">{active.number} / {active.occasion}</span>
          <h2 id="sv-avatar-title">{active.name.split(" ")[0]}<br /><em>{active.name.split(" ").slice(1).join(" ")}</em></h2>
          <p className="sv-avatar-mood">{active.mood}</p>
          <div className="sv-avatar-description" aria-live="polite" aria-atomic="true">
            <span>THE SILHOUETTE</span>
            <h3>{garment.name}</h3>
            <p>A closer look at your next point of view.</p>
          </div>
          <div className="sv-avatar-switch" aria-label="Artwork view">
            <button type="button" aria-pressed={!detail} onClick={() => viewDetail(false)}>Full silhouette</button>
            <button type="button" aria-pressed={detail} onClick={() => viewDetail(true)}>Portrait & detail <span aria-hidden="true">+</span></button>
          </div>
          <button className="sv-avatar-wear" type="button" onClick={() => onPick(active.look)}>Make this look yours <span aria-hidden="true">↗</span></button>
        </div>
        <div className="sv-avatar-art">
          <div className="sv-avatar-mobile-switch" aria-label="Artwork view">
            <button type="button" aria-pressed={!detail} onClick={() => viewDetail(false)}>Full silhouette</button>
            <button type="button" aria-pressed={detail} onClick={() => viewDetail(true)}>Portrait & detail <span aria-hidden="true">+</span></button>
          </div>
          <span className="sv-avatar-ordinal" aria-hidden="true">{active.number}</span>
          <div className="sv-avatar-halo" aria-hidden="true" />
          <div className="sv-avatar-image-window">
            <img key={active.id} src={texture.src} width={texture.width} height={texture.height} alt={`${active.name}: the Svara model wearing ${garment.name}`} decoding="async" />
          </div>
          <div className="sv-avatar-art-caption"><span>{detail ? "A STUDY IN DETAIL" : "A SILHOUETTE, ENTIRELY YOURS"}</span><span>SV / {active.number}</span></div>
        </div>
      </div>
      <footer className="sv-avatar-footer">
        <nav aria-label="Preview a curated avatar">
          {EDITS.map((edit) => <button type="button" key={edit.id} aria-pressed={edit.id === active.id} onClick={() => choose(edit.id)}><span>{edit.number}</span>{edit.name}</button>)}
        </nav>
        <div className="sv-avatar-arrows">
          <button type="button" onClick={() => step(-1)} aria-label="Previous avatar">←</button>
          <button type="button" onClick={() => step(1)} aria-label="Next avatar">→</button>
        </div>
      </footer>
    </dialog>, document.body,
  );
}

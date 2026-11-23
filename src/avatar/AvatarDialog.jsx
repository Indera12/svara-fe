import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import FittingRoom from './FittingRoom';

export default function AvatarDialog({ outfit, onClose, onUse, returnFocus }) {
  const dialog = useRef(null);
  useEffect(() => {
    const previous = returnFocus?.current || document.activeElement;
    dialog.current.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = overflow; requestAnimationFrame(() => previous?.focus?.({ preventScroll: true })); };
  }, []);
  return createPortal(<dialog className="avatar-dialog avatar-dialog--2d" ref={dialog} aria-labelledby="avatar-title" onCancel={event => { event.preventDefault(); onClose(); }}>
    <header className="avatar-header"><div><span className="avatar-eyebrow">SVARA · THE FITTING ROOM</span><h2 id="avatar-title">Make it your own.</h2></div><button type="button" className="avatar-close" onClick={onClose} aria-label="Close fitting room">×</button></header>
    <FittingRoom outfit={outfit} onUse={onUse} compact />
  </dialog>, document.body);
}

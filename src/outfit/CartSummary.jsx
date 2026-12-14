import { useEffect, useRef, useState } from 'react';
import { CATEGORIES, getItem } from './data';
import Reveal from './Reveal';
import { buildSelectionShareUrl, getSelectedProducts } from './shareSelection';

const SVARA_INSTAGRAM_DM = 'https://ig.me/m/svara_ig';

const copyText = async (text) => {
  if (typeof navigator.clipboard?.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch (error) {
      console.error('Clipboard API could not copy the Svara link.', error);
    }
  }

  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.style.position = 'fixed';
  field.style.opacity = '0';
  document.body.appendChild(field);
  field.select();

  let copied = false;
  try {
    copied = document.execCommand('copy');
  } finally {
    field.remove();
  }

  if (!copied) throw new Error('The Svara link could not be copied.');
};

export default function CartSummary({
  outfits,
  onContinueShopping,
  onTryOnAvatar,
  readOnly = false,
}) {
  const hasSelection = outfits.some((outfit) => CATEGORIES.some((cat) => getItem(outfit, cat.key)));
  const selectedProducts = getSelectedProducts(outfits[0]);
  const shareUrl = selectedProducts.length
    ? buildSelectionShareUrl(selectedProducts, window.location.origin)
    : '';
  const [copyStatus, setCopyStatus] = useState('');
  const shareMenuRef = useRef(null);

  useEffect(() => {
    if (!copyStatus) return undefined;
    const timeoutId = window.setTimeout(() => setCopyStatus(''), 5000);
    return () => window.clearTimeout(timeoutId);
  }, [copyStatus]);

  const handleCopyLink = async () => {
    try {
      await copyText(shareUrl);
      setCopyStatus('Link copied. Paste it into your chat.');
    } catch (error) {
      console.error('Could not copy the Svara selection link.', error);
      setCopyStatus('Could not copy the link. Please try again.');
    }

    if (shareMenuRef.current) shareMenuRef.current.open = false;
  };

  return (
    <section className="ob-cart">
      <Reveal className="ob-cart-head ob-cart-head--summary">
        <span className="ob-section-eyebrow">{readOnly ? 'shared Svara look' : 'build this look'}</span>
        <h2 className="ob-moodboard-title">Your Look</h2>
      </Reveal>

      {!hasSelection ? (
        <Reveal className="ob-cart-empty" delay={80}>
          <div className="ob-cart-empty__box">
            <p>Choose your outfit</p>
          </div>
        </Reveal>
      ) : (
        <div className="ob-cart-groups ob-cart-groups--summary">
          {outfits.map((outfit, outfitIndex) => {
            const pieces = CATEGORIES.map((cat) => ({ cat, item: getItem(outfit, cat.key) }))
              .filter(({ item }) => item);

            return (
              <Reveal key={outfitIndex} className="ob-cart-group ob-cart-group--summary" delay={outfitIndex * 120}>
                <div className="ob-flatlay ob-flatlay--cart" aria-label="Selected outfit preview">
                  {pieces.map(({ cat, item }) => (
                    <div key={cat.key} className={`ob-flat-item ob-flat-item--${cat.key}`}>
                      {item.image && <img src={item.image} alt={item.name} />}
                    </div>
                  ))}
                </div>
                {readOnly && (
                  <ul className="ob-shared-look-details">
                    {pieces.map(({ cat, item }) => (
                      <li key={cat.key}>
                        <span>{cat.label}:</span>
                        <strong>{item.name}</strong>
                      </li>
                    ))}
                  </ul>
                )}
              </Reveal>
            );
          })}
        </div>
      )}

      <Reveal className="ob-cart-actions ob-cart-actions--summary" delay={260}>
        {hasSelection && !readOnly && (
          <>
            <div className="ob-share-split">
              <a
                className="ob-primary-btn ob-primary-btn--large ob-primary-btn--full ob-share-main"
                href={SVARA_INSTAGRAM_DM}
                target="_blank"
                rel="noopener noreferrer"
              >
                DM us the look
              </a>
              <details className="ob-share-dropdown" ref={shareMenuRef}>
                <summary className="ob-share-dropdown__trigger" aria-label="More sharing options">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </summary>
                <div className="ob-share-dropdown__menu">
                  <button type="button" onClick={handleCopyLink}>Copy link</button>
                </div>
              </details>
            </div>
            {copyStatus && <p className="ob-cart-dm-note" role="status" aria-live="polite">{copyStatus}</p>}
          </>
        )}
        {!readOnly && hasSelection && (
          <button
            type="button"
            className="ob-ghost-btn ob-ghost-btn--dark ob-ghost-btn--link"
            onClick={onTryOnAvatar}
          >
            Try on avatar
          </button>
        )}
        {!readOnly && (
          <button type="button" className="ob-ghost-btn ob-ghost-btn--dark ob-ghost-btn--link" onClick={onContinueShopping}>
            Continue shopping
          </button>
        )}
      </Reveal>
    </section>
  );
}

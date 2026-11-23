import { useEffect, useState } from 'react';
import AvatarDialog from './avatar/AvatarDialog';
import { CATEGORIES, getItem } from './outfit/data';
import {
  readCartLooks,
  updateCartLook,
} from './outfit/cartStorage';
import './BoxPage.css';

const buildEmailHref = (outfit, lookNumber) => {
  const selectedItems = CATEGORIES.map((category) => ({
    category,
    item: getItem(outfit, category.key),
  })).filter(({ item }) => item);
  const subject = `Svara look ${lookNumber}`;
  const body = [
    'Hi Svara,',
    '',
    `I would like to know more about look ${lookNumber}:`,
    ...selectedItems.map(({ category, item }) => `- ${category.label}: ${item.name}`),
    '',
    'Thank you!',
  ].join('\n');

  return `mailto:hello@svara.co?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};

export default function BoxPage({ onContinueShopping, onEmailLook }) {
  const [looks, setLooks] = useState([]);
  const [activeLook, setActiveLook] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const refreshLooks = () => {
      try {
        setLooks(readCartLooks());
        setError('');
      } catch (loadError) {
        console.error('Could not load Svara box contents.', loadError);
        setError('We could not load your box. Please refresh and try again.');
      }
    };

    refreshLooks();
    window.addEventListener('svaraCartUpdated', refreshLooks);
    window.addEventListener('storage', refreshLooks);
    return () => {
      window.removeEventListener('svaraCartUpdated', refreshLooks);
      window.removeEventListener('storage', refreshLooks);
    };
  }, []);

  const handleUseLook = (outfit) => {
    try {
      setLooks(updateCartLook(activeLook.id, outfit));
      setActiveLook(null);
      setError('');
    } catch (saveError) {
      console.error('Could not update the saved Svara look.', saveError);
      setError('We could not save those changes. Please try again.');
    }
  };

  return (
    <main className="ob-wrap ob-box-page">
      <section className="ob-cart">
        <header className="ob-cart-head ob-cart-head--summary">
          <span className="ob-section-eyebrow">your Svara box</span>
          <h1 className="ob-moodboard-title">Looks you love</h1>
        </header>

        {error && <p className="ob-box-error" role="alert">{error}</p>}

        {!error && looks.length === 0 && (
          <div className="ob-cart-empty">
            <div className="ob-cart-empty__box">
              <p>Your box is waiting for a look.</p>
            </div>
            <div className="ob-cart-actions">
              <button type="button" className="ob-primary-btn" onClick={onContinueShopping}>
                Build a look
              </button>
            </div>
          </div>
        )}

        {!error && looks.length > 0 && (
          <div className="ob-cart-groups">
            {looks.map((savedLook, index) => {
              const lookNumber = index + 1;
              const pieces = CATEGORIES.map((category) => ({
                category,
                item: getItem(savedLook.outfit, category.key),
              })).filter(({ item }) => item);

              return (
                <article className="ob-cart-group ob-box-look" key={savedLook.id}>
                  <div className="ob-cart-group-head">
                    <span>Look {lookNumber}</span>
                    <span>{pieces.length} selected pieces</span>
                  </div>
                  <div className="ob-flatlay ob-flatlay--cart" aria-label={`Look ${lookNumber} preview`}>
                    {pieces.map(({ category, item }) => (
                      <div key={category.key} className={`ob-flat-item ob-flat-item--${category.key}`}>
                        <img src={item.image} alt={item.name} />
                      </div>
                    ))}
                  </div>
                  <ul className="ob-box-items">
                    {pieces.map(({ category, item }) => (
                      <li key={category.key}>
                        <span>{category.label}</span>
                        <strong>{item.name}</strong>
                      </li>
                    ))}
                  </ul>
                  <div className="ob-box-actions">
                    <button
                      type="button"
                      className="ob-primary-btn"
                      onClick={() => setActiveLook(savedLook)}
                    >
                      Try on
                    </button>
                    <a
                      className="ob-ghost-btn"
                      href={buildEmailHref(savedLook.outfit, lookNumber)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={onEmailLook}
                    >
                      Email this look
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {!error && looks.length > 0 && (
          <p className="ob-box-email-note">
            Email opens a message to hello@svara.co with the selected pieces listed.
          </p>
        )}
      </section>

      {activeLook && (
        <AvatarDialog
          outfit={activeLook.outfit}
          onClose={() => setActiveLook(null)}
          onUse={handleUseLook}
        />
      )}
    </main>
  );
}

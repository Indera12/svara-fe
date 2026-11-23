import { CATEGORIES } from './data';

export const CART_STORAGE_KEY = 'svara-cart-looks';

const normalizeLook = (look) => {
  if (
    !look ||
    typeof look !== 'object' ||
    CATEGORIES.some(({ key, options }) =>
      !Number.isInteger(look[key]) || look[key] < 0 || look[key] >= options.length
    )
  ) {
    throw new Error('The outfit selection is incomplete or invalid.');
  }

  return Object.fromEntries(CATEGORIES.map(({ key }) => [key, look[key]]));
};

const normalizeCartEntry = (entry) => {
  if (!entry || typeof entry.id !== 'string' || !entry.id) {
    throw new Error('A saved outfit in the box is invalid.');
  }

  return { id: entry.id, outfit: normalizeLook(entry.outfit) };
};

export const readCartLooks = () => {
  const saved = window.localStorage.getItem(CART_STORAGE_KEY);
  if (!saved) return [];

  const entries = JSON.parse(saved);
  if (!Array.isArray(entries)) {
    throw new Error('Saved box contents are invalid.');
  }

  return entries.map(normalizeCartEntry);
};

const saveCartLooks = (entries) => {
  const looks = entries.map(normalizeCartEntry);
  window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(looks));
  const count = looks.length * CATEGORIES.length;
  window.dispatchEvent(new CustomEvent('svaraCartUpdated', { detail: { count } }));
  return looks;
};

export const addLookToCart = (outfit) => {
  const looks = readCartLooks();
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return saveCartLooks([...looks, { id, outfit: normalizeLook(outfit) }]);
};

export const updateCartLook = (id, outfit) => {
  const looks = readCartLooks();
  if (!looks.some((look) => look.id === id)) {
    throw new Error('The selected outfit is no longer in the box.');
  }

  return saveCartLooks(
    looks.map((look) => (look.id === id ? { ...look, outfit: normalizeLook(outfit) } : look))
  );
};

import { CATEGORIES } from '../outfit/data';

export const normalizeLook = (look = {}) => Object.fromEntries(CATEGORIES.map(category => [
  category.key,
  Number.isInteger(look?.[category.key]) && category.options[look[category.key]]
    ? look[category.key] : 0,
]));

export function cyclePiece(look, key, direction) {
  const category = CATEGORIES.find(item => item.key === key);
  if (!category) return look;
  const current = normalizeLook(look)[key];
  return { ...look, [key]: (current + direction + category.options.length) % category.options.length };
}

export function swipeDirection({ x, y, elapsed }) {
  if (Math.abs(y) < 24 || Math.abs(y) < Math.abs(x) * 1.2) return 0;
  if (Math.abs(y) < 44 && Math.abs(y) / Math.max(elapsed, 1) < 0.3) return 0;
  return y < 0 ? 1 : -1;
}

export const modelImage = index => `/avatar/v2/dress-${index}.webp`;
export const pieceImage = (key, index) => `/avatar/v2/${key}-${index}.webp`;

const imageCache = new Map();
export function preloadImage(url) {
  if (!imageCache.has(url)) {
    const promise = new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => image.decode().then(() => resolve(url)).catch(() => {
        imageCache.delete(url); reject(new Error('This preview could not be decoded.'));
      });
      image.onerror = () => { imageCache.delete(url); reject(new Error('This preview could not be loaded.')); };
      image.src = url;
      if (image.complete && image.naturalWidth) image.onload();
    });
    imageCache.set(url, promise);
  }
  return imageCache.get(url);
}

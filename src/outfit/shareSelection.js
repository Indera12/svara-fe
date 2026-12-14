import { CATEGORIES, emptyOutfit } from './data';

export const getSelectedProducts = (outfit) =>
  CATEGORIES.flatMap((category) => {
    const index = outfit?.[category.key];
    if (!Number.isInteger(index)) return [];

    const item = category.options[index];
    if (!item) return [];

    return [{
      id: `${category.key}:${index}`,
      category: category.label,
      name: item.name,
      imageUrl: item.image,
      price: item.price ?? null,
      productUrl: item.url ?? item.productUrl ?? null,
    }];
  });

export const buildSelectionShareUrl = (products, baseUrl) => {
  const url = new URL('/share', baseUrl);
  url.searchParams.set('items', products.map(({ id }) => id).join(','));
  return url.toString();
};

export const parseSharedOutfit = (search) => {
  const itemIds = new URLSearchParams(search).get('items');
  if (!itemIds) return null;

  const outfit = emptyOutfit();
  const selectedCategories = new Set();
  const ids = itemIds.split(',');
  if (ids.length > CATEGORIES.length) return null;

  for (const id of ids) {
    const match = /^([a-z]+):(\d+)$/.exec(id);
    if (!match) return null;

    const category = CATEGORIES.find(({ key }) => key === match[1]);
    const index = Number(match[2]);
    if (
      !category ||
      selectedCategories.has(category.key) ||
      !Number.isSafeInteger(index) ||
      !category.options[index]
    ) {
      return null;
    }

    outfit[category.key] = index;
    selectedCategories.add(category.key);
  }

  return selectedCategories.size ? outfit : null;
};

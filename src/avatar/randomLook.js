// Draw each category independently: the prototype can explore the entire
// catalog product, not just seven curated outfits.
export function randomLook(current, categories, random = Math.random) {
  const next = Object.fromEntries(categories.map(({ key, options }) => [
    key, Math.min(options.length - 1, Math.floor(random() * options.length)),
  ]));
  if (categories.every(({ key }) => next[key] === current[key])) {
    const category = categories[Math.min(categories.length - 1, Math.floor(random() * categories.length))];
    next[category.key] = (next[category.key] + 1) % category.options.length;
  }
  return next;
}

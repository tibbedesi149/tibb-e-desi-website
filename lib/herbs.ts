/** "Pure Himalayan Shilajit" and "Pure Shilajit" are both listed as Shilajit. */
export const herbName = (ingredient: string) =>
  ingredient
    .replace(/\s*\(.*\)/, '')
    .replace(/^Pure (Himalayan )?/, '')
    .replace(/( Root)? (Extract|Powder|Bark)$/, '');

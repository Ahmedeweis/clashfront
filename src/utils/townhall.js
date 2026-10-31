// All town hall images in src/assets/townhalls, resolved at build time by Vite
const images = import.meta.glob('../assets/townhalls/townhall*.png', { eager: true, import: 'default' });

const DEFAULT_IMAGE = images['../assets/townhalls/townhall_default.png'];

// Accepts a number or a string ("18"), e.g. object keys from grouping by level
export const getTownhallImage = (level) =>
  images[`../assets/townhalls/townhall${Number(level)}.png`] ?? DEFAULT_IMAGE;

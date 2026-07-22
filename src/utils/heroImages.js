import { getStoreImageUrl } from '@/lib/normalizeApi';

const modules = import.meta.glob('../img/*.{png,jpg,jpeg,webp,gif}', {
  eager: true,
  import: 'default',
});

/** Local hero slide URLs, sorted for stable order. */
export const HERO_IMAGES = Object.keys(modules)
  .sort()
  .map((path) => modules[path]);

export const DEFAULT_HERO_FALLBACK =
  'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1600&q=80';

export function buildHeroSlides(store) {
  const storeImage = getStoreImageUrl(store);
  const local = [...HERO_IMAGES];

  if (storeImage) {
    return [storeImage, ...local.filter((src) => src !== storeImage)];
  }

  return local.length > 0 ? local : [DEFAULT_HERO_FALLBACK];
}

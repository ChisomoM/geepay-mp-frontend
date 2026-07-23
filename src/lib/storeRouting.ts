import { storefrontApi } from '@/lib/api/services';
import { getActiveStores } from '@/lib/normalizeApi';

/**
 * Resolves which store slug to load.
 * Priority: URL param → VITE_DEFAULT_STORE_SLUG → first active store from GET /stores.
 */
export async function resolveStoreSlug(slugParam) {
  if (slugParam) return slugParam;

  const stores = await storefrontApi.listStores();
  const active = getActiveStores(stores);

  const envSlug = import.meta.env.VITE_DEFAULT_STORE_SLUG?.trim();
  if (envSlug) {
    const envMatch = active.find((s) => s.slug === envSlug);
    if (envMatch) return envMatch.slug;
  }

  const first = active[0] ?? stores[0];
  if (!first?.slug) {
    throw new Error('No stores are available yet. Please check back soon.');
  }
  return first.slug;
}

export function storeHomePath(slugParam) {
  return slugParam ? `/store/${slugParam}` : '/';
}

export function storeCheckoutPath(slugParam) {
  return slugParam ? `/store/${slugParam}/checkout` : '/checkout';
}

export function storeOrderTrackingPath(slugParam, orderId) {
  return slugParam ? `/store/${slugParam}/orders/${orderId}` : `/orders/${orderId}`;
}

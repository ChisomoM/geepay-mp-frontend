const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Store shape from GET /stores:
 * { stores: [{ id, owner_id, name, slug, description, ussd_code, currency, image_url?, is_active }] }
 */

export function isUuid(value) {
  return typeof value === 'string' && UUID_RE.test(value);
}

function pickArray(response, keys) {
  if (Array.isArray(response)) return response;
  if (!response || typeof response !== 'object') return [];
  for (const key of keys) {
    if (Array.isArray(response[key])) return response[key];
  }
  return [];
}

/** GET /stores → { stores: [...] } */
export function normalizeStoreList(response) {
  return pickArray(response, ['stores', 'items', 'data']);
}

/** GET /stores/:id → store object or { store: {...} } */
export function normalizeStore(response) {
  if (!response || typeof response !== 'object') return null;
  if (response.id && response.slug) return response;
  return response.store ?? response.data ?? null;
}

export function normalizeProductList(response) {
  return pickArray(response, ['products', 'items', 'data']);
}

export function normalizeOrderList(response) {
  return pickArray(response, ['orders', 'items', 'data']);
}

export function normalizeMembershipList(response) {
  return pickArray(response, ['memberships', 'merchant_memberships', 'items', 'data']);
}

export function normalizeOwnerList(response) {
  return pickArray(response, ['owners', 'store_owners', 'items', 'data']);
}

export function findStoreBySlug(stores, slug) {
  const list = normalizeStoreList(stores);
  return list.find((s) => s.slug === slug) ?? null;
}

export function findStoreById(stores, id) {
  const list = normalizeStoreList(stores);
  return list.find((s) => s.id === id) ?? null;
}

export function getActiveStores(stores) {
  return normalizeStoreList(stores).filter((s) => s.is_active !== false);
}

/** Store branding image from API (`image_url`). */
export function getStoreImageUrl(store) {
  return store?.image_url ?? store?.logo_url ?? store?.banner_url ?? null;
}

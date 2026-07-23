import type { Store } from '@/types/store';
import type { Product } from '@/types/product';
import type { Order } from '@/types/order';
import type { Membership } from '@/types/membership';
import type { MenuCategory } from '@/types/menuCategory';
import type { ModifierGroup } from '@/types/modifier';
import type { Table } from '@/types/table';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Store shape from GET /stores:
 * { stores: [{ id, owner_id, name, slug, description, ussd_code, currency, image_url?, is_active }] }
 */

export function isUuid(value: unknown) {
  return typeof value === 'string' && UUID_RE.test(value);
}

function pickArray<T = unknown>(response: any, keys: string[]): T[] {
  if (Array.isArray(response)) return response;
  if (!response || typeof response !== 'object') return [];
  for (const key of keys) {
    if (Array.isArray(response[key])) return response[key];
  }
  return [];
}

/** GET /stores → { stores: [...] } */
export function normalizeStoreList(response: any): Store[] {
  return pickArray<Store>(response, ['stores', 'items', 'data']);
}

/** GET /stores/:id → store object or { store: {...} } */
export function normalizeStore(response: any): Store | null {
  if (!response || typeof response !== 'object') return null;
  if (response.id && response.slug) return response;
  return response.store ?? response.data ?? null;
}

export function normalizeProductList(response: any): Product[] {
  return pickArray<Product>(response, ['products', 'items', 'data']);
}

export function normalizeOrderList(response: any): Order[] {
  return pickArray<Order>(response, ['orders', 'items', 'data']);
}

export function normalizeMembershipList(response: any): Membership[] {
  return pickArray<Membership>(response, ['memberships', 'merchant_memberships', 'items', 'data']);
}

export function normalizeMenuCategoryList(response: any): MenuCategory[] {
  return pickArray<MenuCategory>(response, ['menu_categories', 'items', 'data']);
}

export function normalizeModifierGroupList(response: any): ModifierGroup[] {
  return pickArray<ModifierGroup>(response, ['modifier_groups', 'items', 'data']);
}

export function normalizeTableList(response: any): Table[] {
  return pickArray<Table>(response, ['tables', 'items', 'data']);
}

export function normalizeOwnerList(response: any) {
  return pickArray(response, ['owners', 'store_owners', 'items', 'data']);
}

export function findStoreBySlug(stores: any, slug: string): Store | null {
  const list = normalizeStoreList(stores);
  return list.find((s) => s.slug === slug) ?? null;
}

export function findStoreById(stores: any, id: string): Store | null {
  const list = normalizeStoreList(stores);
  return list.find((s) => s.id === id) ?? null;
}

export function getActiveStores(stores: any): Store[] {
  return normalizeStoreList(stores).filter((s) => s.is_active !== false);
}

/** Store branding image from API (`image_url`). */
export function getStoreImageUrl(store: any) {
  return store?.image_url ?? store?.logo_url ?? store?.banner_url ?? null;
}

/**
 * Fake-REST layer for domains with no backend yet (menu categories, modifier
 * groups, tables, dine-in orders). Backed by localStorage, shaped like a real
 * async API so call sites are indistinguishable from a future secureApi call.
 */

function delay(ms = 180 + Math.random() * 150) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function generateMockId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `mock_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function mockStorageKey(prefix: string, storeId: string) {
  return `geepay_mock_${prefix}_${storeId}`;
}

function readCollection<T>(prefix: string, storeId: string, seed: (storeId: string) => T[]): T[] {
  try {
    const raw = localStorage.getItem(mockStorageKey(prefix, storeId));
    if (raw) return JSON.parse(raw);
    const seeded = seed(storeId);
    localStorage.setItem(mockStorageKey(prefix, storeId), JSON.stringify(seeded));
    return seeded;
  } catch {
    return seed(storeId);
  }
}

function writeCollection<T>(prefix: string, storeId: string, items: T[]) {
  try {
    localStorage.setItem(mockStorageKey(prefix, storeId), JSON.stringify(items));
  } catch {
    /* quota exceeded */
  }
}

export interface MockCollection<T extends { id: string }> {
  list(storeId: string): Promise<T[]>;
  create(storeId: string, payload: Partial<T>): Promise<T>;
  update(storeId: string, id: string, payload: Partial<T>): Promise<T>;
  remove(storeId: string, id: string): Promise<{ id: string }>;
}

/** Creates a per-store mock collection persisted in localStorage, lazily seeded on first read. */
export function createMockCollection<T extends { id: string }>(
  storageKeyPrefix: string,
  seed: (storeId: string) => T[],
): MockCollection<T> {
  return {
    async list(storeId) {
      await delay();
      return readCollection<T>(storageKeyPrefix, storeId, seed);
    },
    async create(storeId, payload) {
      await delay();
      const items = readCollection<T>(storageKeyPrefix, storeId, seed);
      const record = { ...payload, id: generateMockId() } as T;
      writeCollection(storageKeyPrefix, storeId, [...items, record]);
      return record;
    },
    async update(storeId, id, payload) {
      await delay();
      const items = readCollection<T>(storageKeyPrefix, storeId, seed);
      let updated: T | null = null;
      const next = items.map((item) => {
        if (item.id !== id) return item;
        updated = { ...item, ...payload };
        return updated;
      });
      if (!updated) throw new Error(`Record ${id} not found`);
      writeCollection(storageKeyPrefix, storeId, next);
      return updated;
    },
    async remove(storeId, id) {
      await delay();
      const items = readCollection<T>(storageKeyPrefix, storeId, seed);
      writeCollection(storageKeyPrefix, storeId, items.filter((item) => item.id !== id));
      return { id };
    },
  };
}

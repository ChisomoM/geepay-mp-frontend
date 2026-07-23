import { createMockCollection, type MockCollection } from './mockClient';
import type { Table } from '@/types/table';

const SEED_TABLE_COUNT = 10;

function seedTables(storeId: string): Table[] {
  return Array.from({ length: SEED_TABLE_COUNT }, (_, i) => {
    const table_number = String(i + 1);
    const capacity = [2, 2, 4, 4, 4, 6, 6, 2, 8, 4][i] ?? 4;
    const status: Table['status'] = i === 2 ? 'occupied' : i === 5 ? 'reserved' : 'available';
    return {
      id: `seed-table-${storeId}-${i}`,
      store_id: storeId,
      table_number,
      label: `Table ${table_number}`,
      capacity,
      status,
    };
  });
}

export const tableCollection: MockCollection<Table> = createMockCollection('tables', seedTables);

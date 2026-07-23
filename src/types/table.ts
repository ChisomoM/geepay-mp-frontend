export interface Table {
  id: string;
  store_id: string;
  table_number: string;
  label?: string;
  capacity?: number;
  status?: 'available' | 'occupied' | 'reserved' | 'needs_cleaning';
  [key: string]: any;
}

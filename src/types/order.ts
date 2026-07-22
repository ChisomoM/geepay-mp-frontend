export interface OrderItem {
  product_id: string;
  variant_id?: string;
  quantity: number;
  [key: string]: unknown;
}

export interface Order {
  id: string;
  store_id?: string;
  status?: string;
  customer_phone?: string;
  notes?: string;
  fulfillment_type?: string;
  payment_method?: string;
  items?: OrderItem[];
  [key: string]: any;
}

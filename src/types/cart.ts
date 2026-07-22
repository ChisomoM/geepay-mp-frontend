export interface CartLineItem {
  line_id: string;
  product_id: string;
  variant_id?: string | null;
  attributes?: Record<string, unknown>;
  name: string;
  unit_price: number;
  price: number;
  image_url?: string;
  quantity: number;
  variant_label?: string | null;
}

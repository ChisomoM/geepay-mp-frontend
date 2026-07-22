export interface ProductVariant {
  id?: string;
  sku?: string;
  price?: number | string;
  price_adjustment?: number | string;
  attributes?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface Product {
  id: string;
  store_id?: string;
  name: string;
  price?: number | string;
  image_url?: string;
  attribute_schema?: unknown[];
  variants?: ProductVariant[];
  [key: string]: any;
}

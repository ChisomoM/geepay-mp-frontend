export interface Store {
  id: string;
  owner_id?: string;
  merchant_id?: string;
  name: string;
  slug: string;
  description?: string;
  ussd_code?: string;
  currency?: string;
  image_url?: string;
  logo_url?: string;
  banner_url?: string;
  is_active?: boolean;
  store_category?: string;
  member_role?: string;
  [key: string]: any;
}

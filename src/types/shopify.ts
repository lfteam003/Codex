export interface ShopifyOrder {
  id: string;
  name?: string;
  email?: string;
  financial_status?: string;
  fulfillment_status?: string;
  created_at?: string;
  tracking_numbers?: string[];
  tracking_company?: string;
}

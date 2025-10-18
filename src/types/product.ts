export type ProductType = 'one-time' | 'subscription';

export interface Product {
  id: string;
  name: string;
  price: number;
  priceType: ProductType;
  price_type?: string; // DB field
  refundRate: number;
  refund_rate?: number; // DB field
  cost: number;
  client_id?: string; // DB field
  user_id?: string; // DB field
  created_at?: string; // DB field
}

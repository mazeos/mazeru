export type ProductType = 'one-time' | 'subscription';

export interface Product {
  id: string;
  name: string;
  price: number;
  priceType: ProductType;
  price_type?: string; // DB field
  installments?: number; // Number of payment installments
  acquisitionCost: number;
  acquisition_cost?: number; // DB field
  cost: number;
  targetClients?: number; // Target number of clients
  target_clients?: number; // DB field
  targetMonths?: number; // Target timeframe in months
  target_months?: number; // DB field
  isService?: boolean; // true = Done For You, false = Infoproducto
  is_service?: boolean; // DB field
  implementationFee?: number;
  implementation_fee?: number; // DB field
  implementationMonths?: number;
  implementation_months?: number; // DB field
  hasRecurring?: boolean;
  has_recurring?: boolean; // DB field
  recurringAmount?: number;
  recurring_amount?: number; // DB field
  recurringMonths?: number;
  recurring_months?: number; // DB field
  durationMonths?: number; // Duración para infoproductos
  duration_months?: number; // DB field
  client_id?: string; // DB field
  user_id?: string; // DB field
  created_at?: string; // DB field
}

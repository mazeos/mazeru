export type ProductType = 'one-time' | 'subscription';

export interface Product {
  id: string;
  name: string;
  price: number;
  priceType: ProductType;
  refundRate: number;
  cost: number;
}

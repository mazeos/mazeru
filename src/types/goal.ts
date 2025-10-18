export interface Goal {
  id: string;
  client_id: string;
  product_id: string;
  upsell_product_id?: string | null;
  upsellProductId?: string | null; // mapped field
  upsell_conversion_rate?: number;
  upsellConversionRate?: number; // mapped field
  user_id?: string;
  name: string;
  
  // Cost projections
  targetAcquisitionCost: number;
  target_acquisition_cost?: number; // DB field
  targetServiceCost: number;
  target_service_cost?: number; // DB field
  
  // Time and targets
  projectionMonths: number;
  projection_months?: number; // DB field
  targetClients: number;
  target_clients?: number; // DB field
  
  // Calculated metrics
  calculatedLtv?: number;
  calculated_ltv?: number; // DB field
  calculatedCac?: number;
  calculated_cac?: number; // DB field
  cacLtvRatio?: number;
  cac_ltv_ratio?: number; // DB field
  
  created_at?: string;
  updated_at?: string;
}

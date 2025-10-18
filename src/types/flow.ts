export type TrafficSourceType = 
  | 'meta-ads'
  | 'google-ads'
  | 'affiliates'
  | 'referrals'
  | 'organic'
  | 'word-of-mouth';

export type FunnelElementType =
  | 'registration'
  | 'vsl'
  | 'instagram-dm'
  | 'whatsapp'
  | 'calendar'
  | 'show-up-rate'
  | 'whatsapp-opener'
  | 'instagram-opener'
  | 'vsl-calendar'
  | 'form'
  | 'setter-whatsapp'
  | 'setter-ig'
  | 'closer'
  | 'checkout';

export interface TrafficNodeData {
  type: 'traffic';
  sourceType: TrafficSourceType;
  label: string;
  cpm?: number;
  impressions?: number;
  ctr?: number;
  leads?: number;
  investment?: number;
}

export interface FunnelNodeData {
  type: 'funnel';
  elementType: FunnelElementType;
  label: string;
  conversionRate?: number;
  leadsIn?: number;
  leadsOut?: number;
  leadsNotConverted?: number;
  productId?: string;
  revenue?: number;
}

export type NodeData = TrafficNodeData | FunnelNodeData;

export type TrafficSourceType = 
  | 'meta-ads'
  | 'google-ads'
  | 'affiliates'
  | 'referrals'
  | 'organic'
  | 'word-of-mouth'
  | 'ig-reel'
  | 'ig-story'
  | 'ig-carousel'
  | 'tiktok'
  | 'youtube'
  | 'youtube-short';

export type FunnelElementType =
  | 'registration'
  | 'vsl'
  | 'instagram-dm'
  | 'whatsapp'
  | 'calendar'
  
  | 'whatsapp-opener'
  | 'instagram-opener'
  | 'vsl-calendar'
  | 'form'
  | 'setter-whatsapp'
  | 'setter-ig'
  | 'closer'
  | 'checkout'
  | 'ig-profile';

export type ConditionalElementType =
  | 'question'
  | 'decision'
  | 'paths';

export interface ConditionalOption {
  id: string;
  label: string;
  percentage: number;
}

export interface TrafficNodeData {
  type: 'traffic';
  sourceType: TrafficSourceType;
  label: string;
  customName?: string;
  simulationId?: string;
  cpm?: number;
  impressions?: number;
  ctr?: number;
  leads?: number;
  investment?: number;
  // Social media specific fields
  comments?: number;        // For IG Reel, IG Carousel, TikTok, YouTube Short
  views?: number;           // For IG Story
  responseRate?: number;    // For IG Story (%)
  linkClicks?: number;      // For YouTube
}

export interface FunnelNodeData {
  type: 'funnel';
  elementType: FunnelElementType;
  label: string;
  customName?: string;
  simulationId?: string;
  conversionRate?: number;
  leadsIn?: number;
  leadsOut?: number;
  leadsNotConverted?: number;
  productId?: string;
  revenue?: number;
  installments?: number;         // Número de cuotas configurado en la tarjeta
  pifPercentage?: number;        // Porcentaje de Pay in Full (0-100)
  cashCollected?: number;        // Dinero cobrado de inmediato
  pendingInstallments?: number;  // Cuotas pendientes por cobrar
}

export interface ConditionalNodeData {
  type: 'conditional';
  conditionalType: ConditionalElementType;
  label: string;
  customName?: string;
  simulationId?: string;
  question: string;
  options: ConditionalOption[];
  leadsIn?: number;
  isDistribution?: boolean; // true for paths (each path can have 0-100%), false for conditionals (must sum to 100%)
}

export type NodeData = TrafficNodeData | FunnelNodeData | ConditionalNodeData;

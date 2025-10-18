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
  | 'sale';

export type ExecutionState = 'idle' | 'running' | 'success' | 'error';

export interface ExecutionData {
  input?: any;
  output?: any;
  logs?: string[];
  error?: string;
  timestamp?: string;
}

export interface TrafficNodeData {
  type: 'traffic';
  sourceType: TrafficSourceType;
  label: string;
  cpm?: number;
  impressions?: number;
  ctr?: number;
  leads?: number;
  investment?: number;
  executionState?: ExecutionState;
  lastExecutionData?: ExecutionData;
  lastExecutionTime?: string;
  executionCount?: number;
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
  executionState?: ExecutionState;
  lastExecutionData?: ExecutionData;
  lastExecutionTime?: string;
  executionCount?: number;
}

export type NodeData = TrafficNodeData | FunnelNodeData;

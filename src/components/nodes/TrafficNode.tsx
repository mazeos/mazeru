import { Handle, Position, NodeProps } from 'reactflow';
import { Card } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { TrafficNodeData } from '@/types/flow';
import { formatNumber } from '@/lib/utils';
import { NodeExecutionControls } from '../NodeExecutionControls';
import { NodeDataPanel } from '../NodeDataPanel';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../ui/tooltip';
import { 
  DollarSign, 
  Eye, 
  MousePointer, 
  Instagram, 
  Search, 
  Users, 
  Share2, 
  TrendingUp,
  MessageCircle
} from 'lucide-react';

const iconMap = {
  'meta-ads': Instagram,
  'google-ads': Search,
  'affiliates': Users,
  'referrals': Share2,
  'organic': TrendingUp,
  'word-of-mouth': MessageCircle,
};

export const TrafficNode = ({ data, id }: NodeProps<TrafficNodeData>) => {
  const isAdsSource = data.sourceType === 'meta-ads' || data.sourceType === 'google-ads';
  
  // Execution controls handlers - will be passed from FlowCanvas
  const handleExecuteFrom = (nodeId: string) => {
    const event = new CustomEvent('executeFromNode', { detail: { nodeId } });
    window.dispatchEvent(event);
  };

  const handleExecuteTo = (nodeId: string) => {
    const event = new CustomEvent('executeToNode', { detail: { nodeId } });
    window.dispatchEvent(event);
  };

  const calculateLeads = () => {
    if (isAdsSource) {
      if (!data.impressions || !data.ctr) return 0;
      return Math.round((data.impressions * data.ctr) / 100);
    }
    return data.leads || 0;
  };

  const calculateInvestment = () => {
    if (!isAdsSource) return 0;
    if (!data.impressions || !data.cpm) return 0;
    return (data.impressions * data.cpm) / 1000;
  };

  const handleInputChange = (field: keyof TrafficNodeData, value: string) => {
    const numValue = parseFloat(value) || 0;
    // In a real app, this would update the node data through React Flow's state
    (data as any)[field] = numValue;
  };


  const Icon = iconMap[data.sourceType];
  const leads = calculateLeads();
  const investment = calculateInvestment();

  return (
    <Card className="min-w-[280px] bg-card shadow-xl border-2 border-traffic relative">
      {/* Execution controls */}
      <NodeExecutionControls
        nodeId={id}
        executionState={data.executionState}
        executionCount={data.executionCount}
        onExecuteFrom={handleExecuteFrom}
        onExecuteTo={handleExecuteTo}
      />
      {/* Top metrics */}
      <div className="absolute -top-12 right-0 flex flex-col gap-1">
        {isAdsSource && (
          <div className="bg-card border border-border rounded px-3 py-1 flex items-center gap-2 shadow-md">
            <DollarSign className="h-4 w-4 text-primary" />
            <span className="font-bold text-xl">${formatNumber(investment, 2)}</span>
          </div>
        )}
        <div className="bg-card border border-border rounded px-3 py-1 flex items-center gap-2 shadow-md">
          <Users className="h-4 w-4 text-secondary" />
          <span className="font-bold text-xl">{formatNumber(leads)}</span>
        </div>
      </div>

      {/* Main content */}
      <div className="p-6 flex flex-col items-center justify-center min-h-[200px]">
        <div className="mb-4">
          {Icon && <Icon className="h-20 w-20 text-traffic" />}
        </div>

        <div className="w-full space-y-2">
          {isAdsSource ? (
            <>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">CPM ($)</Label>
                <Input
                  type="number"
                  placeholder="0"
                  value={data.cpm || 0}
                  onChange={(e) => handleInputChange('cpm', e.target.value)}
                  className="h-8 text-sm"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Impresiones</Label>
                <Input
                  type="number"
                  placeholder="0"
                  value={data.impressions || 0}
                  onChange={(e) => handleInputChange('impressions', e.target.value)}
                  className="h-8 text-sm"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">CTR (%)</Label>
                <Input
                  type="number"
                  step="0.1"
                  placeholder="0"
                  value={data.ctr || 0}
                  onChange={(e) => handleInputChange('ctr', e.target.value)}
                  className="h-8 text-sm"
                />
              </div>
            </>
          ) : (
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Cantidad de Leads</Label>
              <Input
                type="number"
                placeholder="0"
                value={data.leads || 0}
                onChange={(e) => handleInputChange('leads', e.target.value)}
                className="h-8 text-sm"
              />
            </div>
          )}
        </div>
      </div>

      {/* Bottom label */}
      <div className="bg-traffic text-traffic-foreground p-3 rounded-b-lg">
        <h3 className="font-bold text-sm text-center uppercase tracking-wide">{data.label}</h3>
      </div>

      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Handle 
              type="source" 
              position={Position.Right} 
              className="!bg-traffic !w-4 !h-4 hover:!w-5 hover:!h-5 transition-all cursor-pointer" 
            />
          </TooltipTrigger>
          <TooltipContent>
            <p className="text-sm">Arrastra para conectar al siguiente elemento</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      {/* Data panel */}
      <NodeDataPanel
        nodeId={id}
        lastExecutionData={data.lastExecutionData}
        lastExecutionTime={data.lastExecutionTime}
      />
    </Card>
  );
};

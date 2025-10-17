import { Handle, Position, NodeProps } from 'reactflow';
import { Card } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { TrafficNodeData } from '@/types/flow';
import { DollarSign, Eye, MousePointer } from 'lucide-react';

export const TrafficNode = ({ data, id }: NodeProps<TrafficNodeData>) => {
  const isAdsSource = data.sourceType === 'meta-ads' || data.sourceType === 'google-ads';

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
    return ((data.impressions * data.cpm) / 1000).toFixed(2);
  };

  const handleInputChange = (field: keyof TrafficNodeData, value: string) => {
    const numValue = parseFloat(value) || 0;
    // In a real app, this would update the node data through React Flow's state
    (data as any)[field] = numValue;
  };

  return (
    <Card className="min-w-[280px] bg-card shadow-lg border-2 border-traffic">
      <div className="bg-traffic text-traffic-foreground p-3 rounded-t-lg">
        <h3 className="font-semibold text-sm">{data.label}</h3>
      </div>
      
      <div className="p-4 space-y-3">
        {isAdsSource ? (
          <>
            <div className="space-y-2">
              <Label className="text-xs flex items-center gap-1">
                <DollarSign className="h-3 w-3" />
                CPM ($)
              </Label>
              <Input
                type="number"
                placeholder="0"
                defaultValue={data.cpm}
                onChange={(e) => handleInputChange('cpm', e.target.value)}
                className="h-8 text-sm"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs flex items-center gap-1">
                <Eye className="h-3 w-3" />
                Impresiones
              </Label>
              <Input
                type="number"
                placeholder="0"
                defaultValue={data.impressions}
                onChange={(e) => handleInputChange('impressions', e.target.value)}
                className="h-8 text-sm"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs flex items-center gap-1">
                <MousePointer className="h-3 w-3" />
                CTR (%)
              </Label>
              <Input
                type="number"
                step="0.1"
                placeholder="0"
                defaultValue={data.ctr}
                onChange={(e) => handleInputChange('ctr', e.target.value)}
                className="h-8 text-sm"
              />
            </div>

            <div className="pt-2 border-t border-border space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Inversión:</span>
                <span className="font-semibold">${calculateInvestment()}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Leads:</span>
                <span className="font-semibold text-secondary">{calculateLeads()}</span>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="space-y-2">
              <Label className="text-xs flex items-center gap-1">
                <Eye className="h-3 w-3" />
                Cantidad de Leads
              </Label>
              <Input
                type="number"
                placeholder="0"
                defaultValue={data.leads}
                onChange={(e) => handleInputChange('leads', e.target.value)}
                className="h-8 text-sm"
              />
            </div>

            <div className="pt-2 border-t border-border">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Leads:</span>
                <span className="font-semibold text-secondary">{calculateLeads()}</span>
              </div>
            </div>
          </>
        )}
      </div>

      <Handle type="source" position={Position.Right} className="!bg-traffic !w-3 !h-3" />
    </Card>
  );
};

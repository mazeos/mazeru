import { Handle, Position, NodeProps } from 'reactflow';
import { Card } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { FunnelNodeData } from '@/types/flow';
import { Percent, ArrowRight } from 'lucide-react';

export const FunnelNode = ({ data, id }: NodeProps<FunnelNodeData>) => {
  const calculateLeadsOut = () => {
    if (!data.leadsIn || !data.conversionRate) return 0;
    return Math.round((data.leadsIn * data.conversionRate) / 100);
  };

  const handleInputChange = (field: keyof FunnelNodeData, value: string) => {
    const numValue = parseFloat(value) || 0;
    // In a real app, this would update the node data through React Flow's state
    (data as any)[field] = numValue;
  };

  return (
    <Card className="min-w-[280px] bg-card shadow-lg border-2 border-conversion">
      <div className="bg-conversion text-conversion-foreground p-3 rounded-t-lg">
        <h3 className="font-semibold text-sm">{data.label}</h3>
      </div>
      
      <div className="p-4 space-y-3">
        <div className="space-y-2">
          <Label className="text-xs flex items-center gap-1">
            <Percent className="h-3 w-3" />
            Tasa de Conversión (%)
          </Label>
          <Input
            type="number"
            step="0.1"
            placeholder="0"
            defaultValue={data.conversionRate}
            onChange={(e) => handleInputChange('conversionRate', e.target.value)}
            className="h-8 text-sm"
          />
        </div>

        <div className="pt-2 border-t border-border space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Leads entrantes:</span>
            <span className="font-semibold">{data.leadsIn || 0}</span>
          </div>
          <div className="flex items-center justify-center">
            <ArrowRight className="h-4 w-4 text-muted-foreground" />
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-muted-foreground">Leads salientes:</span>
            <span className="font-semibold text-conversion">{calculateLeadsOut()}</span>
          </div>
        </div>
      </div>

      <Handle type="target" position={Position.Left} className="!bg-conversion !w-3 !h-3" />
      <Handle 
        type="source" 
        position={Position.Right} 
        id="converted"
        className="!bg-green-500 !w-3 !h-3"
        style={{ top: '40%' }}
      />
      <Handle 
        type="source" 
        position={Position.Right} 
        id="not-converted"
        className="!bg-red-500 !w-3 !h-3"
        style={{ top: '60%' }}
      />
      <div className="absolute -right-16 top-[38%] text-xs text-green-500 font-medium">
        ✓
      </div>
      <div className="absolute -right-16 top-[58%] text-xs text-red-500 font-medium">
        ✗
      </div>
    </Card>
  );
};

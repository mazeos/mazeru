import { Handle, Position, NodeProps } from 'reactflow';
import { Card } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { FunnelNodeData } from '@/types/flow';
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
  UserCheck, 
  Video, 
  MessageCircle, 
  Phone, 
  Calendar as CalendarIcon,
  UserPlus,
  Users,
  CheckCircle2
} from 'lucide-react';

const iconMap = {
  'registration': UserPlus,
  'vsl': Video,
  'instagram-dm': MessageCircle,
  'whatsapp': Phone,
  'calendar': CalendarIcon,
};

export const FunnelNode = ({ data, id }: NodeProps<FunnelNodeData>) => {
  const Icon = iconMap[data.elementType];

  const handleInputChange = (field: keyof FunnelNodeData, value: string) => {
    const numValue = parseFloat(value) || 0;
    (data as any)[field] = numValue;
  };

  const handleExecuteFrom = (nodeId: string) => {
    const event = new CustomEvent('executeFromNode', { detail: { nodeId } });
    window.dispatchEvent(event);
  };

  const handleExecuteTo = (nodeId: string) => {
    const event = new CustomEvent('executeToNode', { detail: { nodeId } });
    window.dispatchEvent(event);
  };

  const convertedPercentage = data.conversionRate || 0;
  const notConvertedPercentage = 100 - convertedPercentage;

  return (
    <Card className="min-w-[280px] bg-card shadow-xl border-2 border-conversion relative">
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
        <div className="bg-card border border-border rounded px-3 py-1 flex items-center gap-2 shadow-md">
          <CheckCircle2 className="h-4 w-4 text-green-500" />
          <span className="font-bold text-xl">{formatNumber(data.leadsOut || 0)}</span>
        </div>
        <div className="bg-card border border-border rounded px-3 py-1 flex items-center gap-2 shadow-md">
          <Users className="h-4 w-4 text-primary" />
          <span className="font-bold text-xl">{formatNumber(data.leadsIn || 0)}</span>
        </div>
      </div>

      {/* Main content */}
      <div className="p-6 flex flex-col items-center justify-center min-h-[200px]">
        <div className="mb-4">
          {Icon && <Icon className="h-20 w-20 text-conversion" />}
        </div>

        <div className="w-full mb-3">
          <Label className="text-xs text-muted-foreground mb-1 block text-center">
            Tasa de Conversión (%)
          </Label>
          <Input
            type="number"
            step="0.1"
            placeholder="0"
            defaultValue={data.conversionRate}
            onChange={(e) => handleInputChange('conversionRate', e.target.value)}
            className="h-9 text-sm text-center font-semibold"
          />
        </div>
      </div>

      {/* Bottom label */}
      <div className="bg-muted text-foreground p-3 rounded-b-lg">
        <h3 className="font-bold text-sm text-center uppercase tracking-wide">{data.label}</h3>
      </div>

      {/* Handles and conversion badges */}
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Handle 
              type="target" 
              position={Position.Left} 
              className="!bg-primary !w-4 !h-4 hover:!w-5 hover:!h-5 transition-all" 
            />
          </TooltipTrigger>
          <TooltipContent side="left">
            <p className="text-sm">Conecta desde un elemento anterior</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
      
      {/* Converted handle with badge - Right side */}
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Handle 
              type="source" 
              position={Position.Right} 
              id="converted"
              className="!bg-green-500 !w-4 !h-4 hover:!w-5 hover:!h-5 transition-all cursor-pointer"
              style={{ top: '50%' }}
            />
          </TooltipTrigger>
          <TooltipContent side="right">
            <p className="text-sm font-medium">Convertidos</p>
            <p className="text-xs text-muted-foreground">Arrastra para conectar</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <div className="absolute -right-16 top-[47%] flex items-center gap-1">
        <div className="bg-green-500 text-white rounded-full w-7 h-7 flex items-center justify-center font-bold text-sm">
          Y
        </div>
        <span className="font-bold text-sm">{convertedPercentage}%</span>
      </div>

      {/* Not converted handle with badge - Bottom */}
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Handle 
              type="source" 
              position={Position.Bottom} 
              id="not-converted"
              className="!bg-red-500 !w-4 !h-4 hover:!w-5 hover:!h-5 transition-all cursor-pointer"
              style={{ left: '50%' }}
            />
          </TooltipTrigger>
          <TooltipContent side="bottom">
            <p className="text-sm font-medium">No convertidos</p>
            <p className="text-xs text-muted-foreground">Arrastra para conectar</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-1">
        <div className="bg-red-500 text-white rounded-full w-7 h-7 flex items-center justify-center font-bold text-sm">
          N
        </div>
        <span className="font-bold text-sm">{notConvertedPercentage}%</span>
      </div>

      {/* Data panel */}
      <NodeDataPanel
        nodeId={id}
        lastExecutionData={data.lastExecutionData}
        lastExecutionTime={data.lastExecutionTime}
      />
    </Card>
  );
};

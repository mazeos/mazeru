import { Handle, Position, NodeProps, useReactFlow } from 'reactflow';
import { Card } from '../ui/card';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { FunnelNodeData } from '@/types/flow';
import { formatNumber } from '@/lib/utils';
import { NodeTaskBadge } from '../tasks/NodeTaskBadge';
import { useState } from 'react';
import { TaskTemplateDialog } from '../tasks/TaskTemplateDialog';
import { NodeNameEditor } from './NodeNameEditor';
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
  CheckCircle2,
  Send,
  Mail,
  PlayCircle,
  ClipboardList,
  Target,
  DollarSign,
  ShoppingCart,
  Instagram,
  ArrowRight,
  ArrowDown
} from 'lucide-react';

const iconMap = {
  'registration': UserPlus,
  'vsl': Video,
  'instagram-dm': MessageCircle,
  'whatsapp': Phone,
  'calendar': CalendarIcon,
  'show-up-rate': UserCheck,
  'whatsapp-opener': Send,
  'instagram-opener': Mail,
  'vsl-calendar': PlayCircle,
  'form': ClipboardList,
  'setter-whatsapp': Phone,
  'setter-ig': Target,
  'closer': DollarSign,
  'checkout': ShoppingCart,
  'ig-profile': Instagram,
};

export const FunnelNode = ({ data, id }: NodeProps<FunnelNodeData>) => {
  const { setNodes } = useReactFlow();
  const [showTaskDialog, setShowTaskDialog] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const Icon = iconMap[data.elementType];

  const handleInputChange = (field: keyof FunnelNodeData, value: string) => {
    let numValue = parseFloat(value) || 0;
    
    if (field === 'conversionRate') {
      numValue = Math.min(Math.max(numValue, 0), 100);
    }
    
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === id) {
          return {
            ...node,
            data: {
              ...node.data,
              [field]: numValue,
            },
          };
        }
        return node;
      })
    );
  };

  const handleCustomNameSave = (name: string) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === id) {
          return {
            ...node,
            data: {
              ...node.data,
              customName: name || undefined,
            },
          };
        }
        return node;
      })
    );
  };

  const handleDoubleClick = () => {
    setIsEditingName(true);
  };

  const convertedPercentage = data.conversionRate || 0;
  const notConvertedPercentage = 100 - convertedPercentage;

  return (
    <>
      <Card 
        className="w-[240px] bg-card rounded-xl shadow-md border-l-4 border-l-conversion hover:shadow-lg transition-shadow cursor-pointer overflow-hidden"
      >
        <NodeNameEditor
          customName={data.customName}
          onSave={handleCustomNameSave}
          isEditing={isEditingName}
          onEditingChange={setIsEditingName}
        />
        
        {/* Header - doble clic para editar nombre */}
        <div 
          className="px-3 py-2.5 flex items-center gap-2 border-b border-border"
          onDoubleClick={handleDoubleClick}
        >
          {Icon && <Icon className="h-5 w-5 text-conversion shrink-0" />}
          <span className="text-sm font-semibold truncate flex-1">
            {data.customName || data.label}
          </span>
          <NodeTaskBadge
            nodeId={id}
            simulationId={data.simulationId || ''}
            onClick={() => setShowTaskDialog(true)}
          />
        </div>

        {/* Metrics - doble clic para abrir tareas */}
        <div 
          className="px-3 py-2 flex flex-wrap gap-1.5 bg-muted/30"
          onDoubleClick={() => setShowTaskDialog(true)}
        >
          <Badge variant="metric-primary" className="gap-1 text-[10px]">
            <Users className="h-3 w-3" />
            {formatNumber(data.leadsIn || 0)}
          </Badge>
          <Badge variant="metric-success" className="gap-1 text-[10px]">
            <CheckCircle2 className="h-3 w-3" />
            {formatNumber(data.leadsOut || 0)}
          </Badge>
        </div>

        {/* Input area */}
        <div className="p-3">
          <div className="relative">
            <Input
              type="number"
              step="0.1"
              min="0"
              max="100"
              placeholder="0"
              value={data.conversionRate || 0}
              onChange={(e) => handleInputChange('conversionRate', e.target.value)}
              onDoubleClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => e.stopPropagation()}
              className="h-10 text-center text-lg font-bold pr-8"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">%</span>
          </div>
          <span className="text-[10px] text-muted-foreground block text-center mt-1">Tasa de Conversión</span>
        </div>

        {/* Footer with conversion indicators */}
        <div className="bg-muted/50 px-3 py-2 flex items-center justify-between">
          <div className="flex items-center gap-1">
            <ArrowRight className="h-3 w-3 text-conversion" />
            <span className="text-xs font-bold text-conversion">{convertedPercentage}%</span>
          </div>
          <div className="flex items-center gap-1">
            <ArrowDown className="h-3 w-3 text-destructive" />
            <span className="text-xs font-bold text-destructive">{notConvertedPercentage}%</span>
          </div>
        </div>

        {/* Handles */}
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Handle 
                type="target" 
                position={Position.Left}
                id="main-flow"
                className="!bg-primary !w-3 !h-3 hover:!w-4 hover:!h-4 transition-all" 
              />
            </TooltipTrigger>
            <TooltipContent side="left">
              <p className="text-xs">Flujo principal</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Handle 
                type="target" 
                position={Position.Top}
                id="follow-up"
                className="!bg-accent !w-3 !h-3 hover:!w-4 hover:!h-4 transition-all" 
                style={{ left: '50%' }}
              />
            </TooltipTrigger>
            <TooltipContent side="top">
              <p className="text-xs font-medium">Seguimiento</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Handle 
                type="source" 
                position={Position.Right} 
                id="converted"
                className="!bg-conversion !w-3 !h-3 hover:!w-4 hover:!h-4 transition-all cursor-pointer !z-50"
                style={{ top: '50%' }}
              />
            </TooltipTrigger>
            <TooltipContent side="right">
              <p className="text-xs font-medium">Convertidos</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Handle 
                type="source" 
                position={Position.Bottom} 
                id="not-converted"
                className="!bg-destructive !w-3 !h-3 hover:!w-4 hover:!h-4 transition-all cursor-pointer !z-50"
                style={{ left: '50%' }}
              />
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p className="text-xs font-medium">No convertidos</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </Card>

      {data.simulationId && (
        <TaskTemplateDialog
          elementType={data.elementType}
          simulationId={data.simulationId}
          nodeId={id}
          open={showTaskDialog}
          onOpenChange={setShowTaskDialog}
        />
      )}
    </>
  );
};
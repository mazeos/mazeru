import { Handle, Position, NodeProps, useReactFlow } from 'reactflow';
import { Card } from '../ui/card';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import { TrafficNodeData } from '@/types/flow';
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
  DollarSign, 
  Instagram, 
  Search, 
  Users, 
  Share2, 
  TrendingUp,
  MessageCircle,
  Film,
  ImageIcon,
  PlaySquare,
  Youtube
} from 'lucide-react';

const iconMap = {
  'meta-ads': Instagram,
  'google-ads': Search,
  'affiliates': Users,
  'referrals': Share2,
  'organic': TrendingUp,
  'word-of-mouth': MessageCircle,
  'ig-reel': Film,
  'ig-story': Instagram,
  'ig-carousel': ImageIcon,
  'tiktok': PlaySquare,
  'youtube': Youtube,
  'youtube-short': PlaySquare,
};

export const TrafficNode = ({ data, id }: NodeProps<TrafficNodeData>) => {
  const { setNodes } = useReactFlow();
  const [showTaskDialog, setShowTaskDialog] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const isAdsSource = data.sourceType === 'meta-ads' || data.sourceType === 'google-ads';
  const isSocialMedia = ['ig-reel', 'ig-story', 'ig-carousel', 'tiktok', 'youtube', 'youtube-short'].includes(data.sourceType);

  const calculateLeads = () => {
    if (isAdsSource) {
      if (!data.impressions || !data.ctr) return 0;
      return Math.round((data.impressions * data.ctr) / 100);
    }
    
    if (data.sourceType === 'ig-story' && data.views && data.responseRate) {
      return Math.round((data.views * data.responseRate) / 100);
    }
    if (['ig-reel', 'ig-carousel', 'tiktok', 'youtube-short'].includes(data.sourceType) && data.comments) {
      return data.comments;
    }
    if (data.sourceType === 'youtube' && data.linkClicks) {
      return data.linkClicks;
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

  const Icon = iconMap[data.sourceType];
  const leads = calculateLeads();
  const investment = calculateInvestment();

  return (
    <>
      <Card 
        className="w-[240px] bg-card rounded-xl shadow-md border-l-4 border-l-traffic hover:shadow-lg transition-shadow cursor-pointer overflow-hidden"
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
          {Icon && <Icon className="h-5 w-5 text-traffic shrink-0" />}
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
          {isAdsSource && (
            <Badge variant="metric-warning" className="gap-1 text-[10px]">
              <DollarSign className="h-3 w-3" />
              ${formatNumber(investment, 2)}
            </Badge>
          )}
          <Badge variant="metric-primary" className="gap-1 text-[10px]">
            <Users className="h-3 w-3" />
            {formatNumber(leads)}
          </Badge>
        </div>

        {/* Input area */}
        <div className="p-3 space-y-2">
          {isAdsSource ? (
            <>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-[10px] text-muted-foreground block mb-1">CPM ($)</span>
                  <Input
                    type="number"
                    placeholder="0"
                    value={data.cpm || 0}
                    onChange={(e) => handleInputChange('cpm', e.target.value)}
                    onDoubleClick={(e) => e.stopPropagation()}
                    onKeyDown={(e) => e.stopPropagation()}
                    className="h-8 text-sm text-center font-medium"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-muted-foreground block mb-1">CTR (%)</span>
                  <Input
                    type="number"
                    step="0.1"
                    placeholder="0"
                    value={data.ctr || 0}
                    onChange={(e) => handleInputChange('ctr', e.target.value)}
                    onDoubleClick={(e) => e.stopPropagation()}
                    onKeyDown={(e) => e.stopPropagation()}
                    className="h-8 text-sm text-center font-medium"
                  />
                </div>
              </div>
              <div>
                <span className="text-[10px] text-muted-foreground block mb-1">Impresiones</span>
                <Input
                  type="number"
                  placeholder="0"
                  value={data.impressions || 0}
                  onChange={(e) => handleInputChange('impressions', e.target.value)}
                  onDoubleClick={(e) => e.stopPropagation()}
                  onKeyDown={(e) => e.stopPropagation()}
                  className="h-8 text-sm text-center font-medium"
                />
              </div>
            </>
          ) : data.sourceType === 'ig-story' ? (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <span className="text-[10px] text-muted-foreground block mb-1">Vistas</span>
                <Input
                  type="number"
                  placeholder="0"
                  value={data.views || 0}
                  onChange={(e) => handleInputChange('views', e.target.value)}
                  onDoubleClick={(e) => e.stopPropagation()}
                  onKeyDown={(e) => e.stopPropagation()}
                  className="h-8 text-sm text-center font-medium"
                />
              </div>
              <div>
                <span className="text-[10px] text-muted-foreground block mb-1">% Resp.</span>
                <Input
                  type="number"
                  step="0.1"
                  placeholder="0"
                  value={data.responseRate || 0}
                  onChange={(e) => handleInputChange('responseRate', e.target.value)}
                  onDoubleClick={(e) => e.stopPropagation()}
                  onKeyDown={(e) => e.stopPropagation()}
                  className="h-8 text-sm text-center font-medium"
                />
              </div>
            </div>
          ) : data.sourceType === 'youtube' ? (
            <div>
              <span className="text-[10px] text-muted-foreground block mb-1">Clicks en Enlace</span>
              <Input
                type="number"
                placeholder="0"
                value={data.linkClicks || 0}
                onChange={(e) => handleInputChange('linkClicks', e.target.value)}
                onDoubleClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.stopPropagation()}
                className="h-8 text-sm text-center font-medium"
              />
            </div>
          ) : ['ig-reel', 'ig-carousel', 'tiktok', 'youtube-short'].includes(data.sourceType) ? (
            <div>
              <span className="text-[10px] text-muted-foreground block mb-1">Comentarios</span>
              <Input
                type="number"
                placeholder="0"
                value={data.comments || 0}
                onChange={(e) => handleInputChange('comments', e.target.value)}
                onDoubleClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.stopPropagation()}
                className="h-8 text-sm text-center font-medium"
              />
            </div>
          ) : (
            <div>
              <span className="text-[10px] text-muted-foreground block mb-1">Leads</span>
              <Input
                type="number"
                placeholder="0"
                value={data.leads || 0}
                onChange={(e) => handleInputChange('leads', e.target.value)}
                onDoubleClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.stopPropagation()}
                className="h-8 text-sm text-center font-medium"
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-traffic text-traffic-foreground px-3 py-1.5">
          <span className="text-[10px] font-semibold uppercase tracking-wide">{data.label}</span>
        </div>

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Handle 
                type="source" 
                position={Position.Right} 
                className="!bg-traffic !w-3 !h-3 hover:!w-4 hover:!h-4 transition-all cursor-pointer" 
              />
            </TooltipTrigger>
            <TooltipContent>
              <p className="text-xs">Conectar al siguiente elemento</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </Card>

      {data.simulationId && (
        <TaskTemplateDialog
          elementType={data.sourceType}
          simulationId={data.simulationId}
          nodeId={id}
          open={showTaskDialog}
          onOpenChange={setShowTaskDialog}
        />
      )}
    </>
  );
};
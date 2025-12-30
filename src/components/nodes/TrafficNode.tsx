import { Handle, Position, NodeProps, useReactFlow } from 'reactflow';
import { Card } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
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
  Eye, 
  MousePointer, 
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
    
    // Social media calculations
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
        className="min-w-[280px] bg-card shadow-xl border-2 border-traffic relative cursor-pointer"
        onDoubleClick={handleDoubleClick}
      >
        <NodeNameEditor
          customName={data.customName}
          onSave={handleCustomNameSave}
          isEditing={isEditingName}
          onEditingChange={setIsEditingName}
        />
        <NodeTaskBadge
          nodeId={id}
          simulationId={data.simulationId || ''}
          onClick={() => setShowTaskDialog(true)}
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
                  onDoubleClick={(e) => e.stopPropagation()}
                  onKeyDown={(e) => e.stopPropagation()}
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
                  onDoubleClick={(e) => e.stopPropagation()}
                  onKeyDown={(e) => e.stopPropagation()}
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
                  onDoubleClick={(e) => e.stopPropagation()}
                  onKeyDown={(e) => e.stopPropagation()}
                  className="h-8 text-sm"
                />
              </div>
            </>
          ) : data.sourceType === 'ig-story' ? (
            <>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">Cantidad de Vistas</Label>
                <Input
                  type="number"
                  placeholder="0"
                  value={data.views || 0}
                  onChange={(e) => handleInputChange('views', e.target.value)}
                  onDoubleClick={(e) => e.stopPropagation()}
                  onKeyDown={(e) => e.stopPropagation()}
                  className="h-8 text-sm"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">% de Respuestas</Label>
                <Input
                  type="number"
                  step="0.1"
                  placeholder="0"
                  value={data.responseRate || 0}
                  onChange={(e) => handleInputChange('responseRate', e.target.value)}
                  onDoubleClick={(e) => e.stopPropagation()}
                  onKeyDown={(e) => e.stopPropagation()}
                  className="h-8 text-sm"
                />
              </div>
            </>
          ) : data.sourceType === 'youtube' ? (
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Clicks en el Enlace</Label>
              <Input
                type="number"
                placeholder="0"
                value={data.linkClicks || 0}
                onChange={(e) => handleInputChange('linkClicks', e.target.value)}
                onDoubleClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.stopPropagation()}
                className="h-8 text-sm"
              />
            </div>
          ) : ['ig-reel', 'ig-carousel', 'tiktok', 'youtube-short'].includes(data.sourceType) ? (
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Cantidad de Comentarios</Label>
              <Input
                type="number"
                placeholder="0"
                value={data.comments || 0}
                onChange={(e) => handleInputChange('comments', e.target.value)}
                onDoubleClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.stopPropagation()}
                className="h-8 text-sm"
              />
            </div>
          ) : (
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Cantidad de Leads</Label>
              <Input
                type="number"
                placeholder="0"
                value={data.leads || 0}
                onChange={(e) => handleInputChange('leads', e.target.value)}
                onDoubleClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.stopPropagation()}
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

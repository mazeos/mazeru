import { Handle, Position, NodeProps, useReactFlow } from 'reactflow';
import { Badge } from '../ui/badge';
import { ConditionalNodeData } from '@/types/flow';
import { formatNumber } from '@/lib/utils';
import { NodeTaskBadge } from '../tasks/NodeTaskBadge';
import { useState } from 'react';
import { TaskTemplateDialog } from '../tasks/TaskTemplateDialog';
import { NodeNameEditor } from './NodeNameEditor';
import { ConditionalConfigDialog } from './ConditionalConfigDialog';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../ui/tooltip';
import { 
  HelpCircle,
  GitBranch,
  Split,
  Filter,
  Users
} from 'lucide-react';

const iconMap: Record<string, any> = {
  'question': HelpCircle,
  'decision': GitBranch,
  'ab-test': Split,
  'segment': Filter,
};

export const ConditionalNode = ({ data, id }: NodeProps<ConditionalNodeData>) => {
  const { setNodes } = useReactFlow();
  const [showTaskDialog, setShowTaskDialog] = useState(false);
  const [showConfigDialog, setShowConfigDialog] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const Icon = iconMap[data.conditionalType] || HelpCircle;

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

  const handleConfigSave = (question: string, options: ConditionalNodeData['options']) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === id) {
          return {
            ...node,
            data: {
              ...node.data,
              question,
              options,
            },
          };
        }
        return node;
      })
    );
  };

  const handleDoubleClickHeader = () => {
    setIsEditingName(true);
  };

  const handleDoubleClickContent = () => {
    setShowConfigDialog(true);
  };

  // Calculate handle positions based on number of options
  const getHandlePositions = () => {
    const options = data.options || [];
    const count = Math.max(options.length, 2);
    
    // Distribute handles on the right side of the diamond
    const positions: { top: string; option: typeof options[0] }[] = [];
    
    if (count === 2) {
      positions.push({ top: '25%', option: options[0] });
      positions.push({ top: '75%', option: options[1] });
    } else if (count === 3) {
      positions.push({ top: '20%', option: options[0] });
      positions.push({ top: '50%', option: options[1] });
      positions.push({ top: '80%', option: options[2] });
    } else if (count >= 4) {
      options.forEach((opt, i) => {
        const top = 15 + (i * (70 / (count - 1)));
        positions.push({ top: `${top}%`, option: opt });
      });
    }
    
    return positions;
  };

  const handlePositions = getHandlePositions();

  return (
    <>
      {/* Diamond container */}
      <div className="relative w-[180px] h-[180px]">
        {/* Diamond shape */}
        <div 
          className="absolute inset-0 bg-card border-2 border-conditional shadow-lg cursor-pointer transition-all hover:shadow-xl hover:border-conditional/80"
          style={{
            transform: 'rotate(45deg)',
            transformOrigin: 'center center',
            top: '25%',
            left: '25%',
            width: '50%',
            height: '50%',
            borderRadius: '8px',
          }}
        />
        
        {/* Content (counter-rotated to stay readable) */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10">
          <NodeNameEditor
            customName={data.customName}
            onSave={handleCustomNameSave}
            isEditing={isEditingName}
            onEditingChange={setIsEditingName}
          />
          
          {/* Header - doble clic para editar nombre */}
          <div 
            className="flex flex-col items-center gap-1 pointer-events-auto cursor-pointer"
            onDoubleClick={handleDoubleClickHeader}
          >
            <Icon className="h-6 w-6 text-conditional" />
            <span className="text-xs font-semibold text-center px-2 max-w-[140px] truncate">
              {data.customName || data.label}
            </span>
            <NodeTaskBadge
              nodeId={id}
              simulationId={data.simulationId || ''}
              onClick={() => setShowTaskDialog(true)}
            />
          </div>

          {/* Question preview - doble clic para configurar */}
          <div 
            className="mt-1 pointer-events-auto cursor-pointer"
            onDoubleClick={handleDoubleClickContent}
          >
            <p className="text-[10px] text-muted-foreground text-center px-2 max-w-[140px] line-clamp-2">
              {data.question || 'Doble clic para configurar'}
            </p>
          </div>

          {/* Leads indicator */}
          <Badge variant="metric-primary" className="mt-1 gap-1 text-[10px] pointer-events-none">
            <Users className="h-3 w-3" />
            {formatNumber(data.leadsIn || 0)}
          </Badge>
        </div>

        {/* Input Handle - Left point of diamond */}
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Handle 
                type="target" 
                position={Position.Left}
                id="input"
                className="!bg-primary !w-3 !h-3 hover:!w-4 hover:!h-4 transition-all !-left-1.5"
                style={{ top: '50%', transform: 'translateY(-50%)' }}
              />
            </TooltipTrigger>
            <TooltipContent side="left">
              <p className="text-xs">Entrada</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        {/* Output Handles - Right side, one per option */}
        {handlePositions.map((pos, index) => (
          <TooltipProvider key={pos.option?.id || index}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Handle 
                  type="source" 
                  position={Position.Right}
                  id={`option-${pos.option?.id || index}`}
                  className="!bg-conditional !w-3 !h-3 hover:!w-4 hover:!h-4 transition-all !-right-1.5"
                  style={{ top: pos.top, transform: 'translateY(-50%)' }}
                />
              </TooltipTrigger>
              <TooltipContent side="right">
                <p className="text-xs font-medium">
                  {pos.option?.label || `Opción ${index + 1}`}: {pos.option?.percentage || 50}%
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ))}
      </div>

      {/* Config Dialog */}
      <ConditionalConfigDialog
        open={showConfigDialog}
        onOpenChange={setShowConfigDialog}
        question={data.question}
        options={data.options}
        onSave={handleConfigSave}
      />

      {/* Task Dialog */}
      {data.simulationId && (
        <TaskTemplateDialog
          elementType={data.conditionalType}
          simulationId={data.simulationId}
          nodeId={id}
          open={showTaskDialog}
          onOpenChange={setShowTaskDialog}
        />
      )}
    </>
  );
};

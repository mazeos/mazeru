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
      {/* Vertical layout container */}
      <div className="flex flex-col items-center gap-2">
        {/* Name editor popup */}
        <NodeNameEditor
          customName={data.customName}
          onSave={handleCustomNameSave}
          isEditing={isEditingName}
          onEditingChange={setIsEditingName}
        />

        {/* Top section - Name (outside diamond) */}
        <div 
          className="flex items-center gap-1 cursor-pointer hover:opacity-80 transition-opacity"
          onDoubleClick={handleDoubleClickHeader}
        >
          <span className="text-sm font-semibold text-center max-w-[160px] truncate">
            {data.customName || data.label}
          </span>
        </div>

        {/* Diamond container */}
        <div className="relative w-[120px] h-[120px]">
          {/* Diamond shape */}
          <div 
            className="absolute bg-card border-2 border-conditional shadow-lg cursor-pointer transition-all hover:shadow-xl hover:border-conditional/80"
            style={{
              transform: 'rotate(45deg)',
              transformOrigin: 'center center',
              top: '25%',
              left: '25%',
              width: '50%',
              height: '50%',
              borderRadius: '6px',
            }}
            onDoubleClick={handleDoubleClickContent}
          />
          
          {/* Content (centered over diamond) */}
          <div 
            className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10"
          >
            <div 
              className="flex flex-col items-center gap-1 pointer-events-auto cursor-pointer"
              onDoubleClick={handleDoubleClickContent}
            >
              <Icon className="h-5 w-5 text-conditional" />
              <p className="text-[9px] text-muted-foreground text-center px-2 max-w-[100px] line-clamp-2">
                {data.question || 'Doble clic para configurar'}
              </p>
            </div>
          </div>

          {/* Input Handle - Left */}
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

          {/* Output Handles - Right side */}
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

        {/* Bottom section - Badges (outside diamond) */}
        <div className="flex items-center gap-2">
          <Badge variant="metric-primary" className="gap-1 text-[10px]">
            <Users className="h-3 w-3" />
            {formatNumber(data.leadsIn || 0)}
          </Badge>
          <NodeTaskBadge
            nodeId={id}
            simulationId={data.simulationId || ''}
            onClick={() => setShowTaskDialog(true)}
          />
        </div>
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

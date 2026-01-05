import { Handle, Position, NodeProps, useReactFlow, useUpdateNodeInternals } from 'reactflow';
import { Badge } from '../ui/badge';
import { ConditionalNodeData, ConditionalOption } from '@/types/flow';
import { formatNumber } from '@/lib/utils';
import { NodeTaskBadge } from '../tasks/NodeTaskBadge';
import { useState, useEffect } from 'react';
import { TaskTemplateDialog } from '../tasks/TaskTemplateDialog';
import { NodeNameEditor } from './NodeNameEditor';
import { ConditionalConfigDialog } from './ConditionalConfigDialog';
import { 
  HelpCircle,
  GitBranch,
  Split,
  Filter,
  Users,
  Pencil
} from 'lucide-react';

const iconMap: Record<string, any> = {
  'question': HelpCircle,
  'decision': GitBranch,
  'paths': Split,
};

export const ConditionalNode = ({ data, id }: NodeProps<ConditionalNodeData>) => {
  const { setNodes } = useReactFlow();
  const updateNodeInternals = useUpdateNodeInternals();
  const [showTaskDialog, setShowTaskDialog] = useState(false);
  const [showConfigDialog, setShowConfigDialog] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const Icon = iconMap[data.conditionalType] || HelpCircle;
  const isPathsNode = data.conditionalType === 'paths';

  // Force ReactFlow to re-register handles when options change
  useEffect(() => {
    updateNodeInternals(id);
  }, [id, data.options, updateNodeInternals]);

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

  // Calculate handle positions based on number of options - DYNAMIC for any count
  // IMPORTANT: Index 0 is at TOP, higher indices go DOWN
  const getHandlePositions = () => {
    const options = data.options || [];
    const optionCount = Math.max(options.length, 2);
    
    const positions: { top: string; option: ConditionalOption | undefined; index: number }[] = [];
    
    // Generate positions dynamically for ANY number of options
    // Index 0 = top position (15%), last index = bottom position (85%)
    for (let i = 0; i < optionCount; i++) {
      // Distribute uniformly between 15% and 85% of height
      const topPercent = optionCount === 1 
        ? 50 
        : 15 + (i * (70 / (optionCount - 1)));
      
      positions.push({ 
        top: `${topPercent}%`, 
        option: options[i],
        index: i
      });
    }
    
    return positions;
  };

  const handlePositions = getHandlePositions();
  const containerHeight = Math.max(180, 60 + (handlePositions.length * 30));

  // Generate a unique key based on options to force ReactFlow to re-register handles
  const optionsKey = (data.options || []).map(o => o.id).join('-');

  return (
    <>
      {/* Diamond container with extended width for labels - dynamic height */}
      {/* Key forces re-render when options change, ensuring handles are re-registered */}
      <div key={optionsKey} className="relative w-[240px]" style={{ height: `${containerHeight}px` }}>
        {/* Diamond shape - centered in the left portion */}
        <div 
          className={`absolute bg-card border-2 shadow-lg cursor-pointer transition-all hover:shadow-xl ${
            isPathsNode 
              ? 'border-purple-500 hover:border-purple-400' 
              : 'border-conditional hover:border-conditional/80'
          }`}
          style={{
            transform: 'rotate(45deg)',
            transformOrigin: 'center center',
            top: '25%',
            left: '15%',
            width: '90px',
            height: '90px',
            borderRadius: '8px',
          }}
        />
        
        {/* Label above diamond - show customName or question */}
        {(data.customName || data.question) && !isEditingName && (
          <div 
            className="absolute flex items-center gap-1 pointer-events-auto cursor-pointer"
            style={{ top: '5%', left: '50%', transform: 'translateX(-50%)' }}
            onDoubleClick={handleDoubleClickHeader}
          >
            <span className="text-[10px] font-medium text-foreground whitespace-nowrap bg-background/80 px-1.5 py-0.5 rounded">
              {data.customName || data.question}
            </span>
            <Pencil className="h-2.5 w-2.5 text-muted-foreground flex-shrink-0" />
          </div>
        )}

        {/* Name editor when editing */}
        {isEditingName && (
          <div 
            className="absolute pointer-events-auto z-20"
            style={{ top: '5%', left: '0', width: '150px' }}
          >
            <NodeNameEditor
              customName={data.customName}
              onSave={handleCustomNameSave}
              isEditing={isEditingName}
              onEditingChange={setIsEditingName}
            />
          </div>
        )}

        {/* Icon inside diamond - lower z-index to not block handles */}
        <div 
          className="absolute flex items-center justify-center pointer-events-auto cursor-pointer"
          style={{ top: '25%', left: '15%', width: '90px', height: '90px' }}
          onDoubleClick={handleDoubleClickContent}
        >
          <Icon className={`h-6 w-6 ${isPathsNode ? 'text-purple-500' : 'text-conditional'}`} />
        </div>

        {/* Leads indicator - below diamond */}
        <div 
          className="absolute flex items-center gap-1 pointer-events-auto"
          style={{ bottom: '0', left: '15%', width: '90px', justifyContent: 'center' }}
          onDoubleClick={handleDoubleClickHeader}
        >
          <Badge variant="metric-primary" className="gap-1 text-[9px]">
            <Users className="h-2.5 w-2.5" />
            {formatNumber(data.leadsIn || 0)}
          </Badge>
          <NodeTaskBadge
            nodeId={id}
            simulationId={data.simulationId || ''}
            onClick={() => setShowTaskDialog(true)}
          />
        </div>

        {/* Input Handle - Left point of diamond */}
        <Handle 
          type="target" 
          position={Position.Left}
          id="input"
          className="!bg-primary !w-3 !h-3 hover:!w-4 hover:!h-4 transition-all !z-50"
          style={{ top: '50%', left: '0' }}
        />

        {/* Output Handles - Each option gets its own handle with high z-index */}
        {handlePositions.map((pos, index) => (
          <Handle 
            key={`handle-${index}`}
            type="source" 
            position={Position.Right}
            id={`option-${index}`}
            className={`!w-3 !h-3 hover:!w-4 hover:!h-4 transition-all !z-50 ${
              isPathsNode ? '!bg-purple-500' : '!bg-conditional'
            }`}
            style={{ 
              top: pos.top, 
              right: '0',
            }}
          />
        ))}

        {/* Labels next to handles */}
        {handlePositions.map((pos, index) => (
          <div 
            key={`label-${index}`}
            className="absolute flex items-center pointer-events-none"
            style={{ 
              top: pos.top, 
              right: '16px',
              transform: 'translateY(-50%)',
            }}
          >
            <span className={`text-[10px] font-medium whitespace-nowrap bg-background/80 px-1 rounded ${
              isPathsNode ? 'text-purple-500' : 'text-conditional'
            }`}>
              {pos.option?.label || `Opción ${index + 1}`} ({pos.option?.percentage || 50}%)
            </span>
          </div>
        ))}
      </div>

      {/* Config Dialog */}
      <ConditionalConfigDialog
        open={showConfigDialog}
        onOpenChange={setShowConfigDialog}
        question={data.question}
        options={data.options}
        onSave={handleConfigSave}
        isDistribution={isPathsNode}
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

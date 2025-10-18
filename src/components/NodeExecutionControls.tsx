import { Play, Square, Loader2, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from './ui/tooltip';
import { ExecutionState } from '@/types/flow';
import { cn } from '@/lib/utils';

interface NodeExecutionControlsProps {
  nodeId: string;
  executionState?: ExecutionState;
  executionCount?: number;
  onExecuteFrom: (nodeId: string) => void;
  onExecuteTo: (nodeId: string) => void;
  onToggleDataPanel?: (nodeId: string) => void;
  isPanelOpen?: boolean;
}

export const NodeExecutionControls = ({
  nodeId,
  executionState = 'idle',
  executionCount = 0,
  onExecuteFrom,
  onExecuteTo,
  onToggleDataPanel,
  isPanelOpen = false
}: NodeExecutionControlsProps) => {
  const getStateIcon = () => {
    switch (executionState) {
      case 'running':
        return <Loader2 className="h-3 w-3 animate-spin" />;
      case 'success':
        return <CheckCircle2 className="h-3 w-3" />;
      case 'error':
        return <XCircle className="h-3 w-3" />;
      default:
        return <Clock className="h-3 w-3" />;
    }
  };

  const getStateColor = () => {
    switch (executionState) {
      case 'running':
        return 'bg-blue-500';
      case 'success':
        return 'bg-green-500';
      case 'error':
        return 'bg-red-500';
      default:
        return 'bg-muted';
    }
  };

  const getStateBadgeVariant = () => {
    switch (executionState) {
      case 'running':
        return 'default';
      case 'success':
        return 'default';
      case 'error':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  return (
    <div className="absolute -top-8 left-0 flex items-center gap-1 z-10">
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              size="icon"
              variant="ghost"
              className="h-6 w-6 bg-background hover:bg-primary hover:text-primary-foreground shadow-sm border"
              onClick={(e) => {
                e.stopPropagation();
                onExecuteFrom(nodeId);
              }}
            >
              <Play className="h-3 w-3" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p className="text-xs">Ejecutar desde aquí</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              size="icon"
              variant="ghost"
              className="h-6 w-6 bg-background hover:bg-primary hover:text-primary-foreground shadow-sm border"
              onClick={(e) => {
                e.stopPropagation();
                onExecuteTo(nodeId);
              }}
            >
              <Square className="h-3 w-3" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p className="text-xs">Ejecutar hasta aquí</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <Badge 
        variant={getStateBadgeVariant()}
        className={cn(
          "h-6 px-2 flex items-center gap-1",
          getStateColor()
        )}
      >
        {getStateIcon()}
        <span className="text-xs font-medium">{executionCount}</span>
      </Badge>

      {onToggleDataPanel && (
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                size="icon"
                variant={isPanelOpen ? "default" : "ghost"}
                className="h-6 w-6 bg-background hover:bg-primary hover:text-primary-foreground shadow-sm border"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleDataPanel(nodeId);
                }}
              >
                <Clock className="h-3 w-3" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p className="text-xs">Ver datos de ejecución</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      )}
    </div>
  );
};

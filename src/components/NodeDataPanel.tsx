import { useState } from 'react';
import { ChevronDown, ChevronUp, Copy, CheckCircle2 } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ExecutionData } from '@/types/flow';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface NodeDataPanelProps {
  nodeId: string;
  lastExecutionData?: ExecutionData;
  lastExecutionTime?: string;
  isOpen?: boolean;
}

export const NodeDataPanel = ({
  nodeId,
  lastExecutionData,
  lastExecutionTime,
  isOpen = false
}: NodeDataPanelProps) => {
  const [expanded, setExpanded] = useState(isOpen);
  const [copied, setCopied] = useState(false);

  if (!lastExecutionData) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(lastExecutionData, null, 2));
      setCopied(true);
      toast.success('Datos copiados al portapapeles');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error('Error al copiar datos');
    }
  };

  return (
    <div className={cn(
      "absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-lg shadow-lg z-20 overflow-hidden transition-all",
      expanded ? "max-h-96" : "max-h-10"
    )}>
      <div 
        className="flex items-center justify-between p-2 cursor-pointer hover:bg-muted/50"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs">
            Última ejecución
          </Badge>
          {lastExecutionTime && (
            <span className="text-xs text-muted-foreground">
              {new Date(lastExecutionTime).toLocaleString()}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <Button
            size="icon"
            variant="ghost"
            className="h-6 w-6"
            onClick={(e) => {
              e.stopPropagation();
              handleCopy();
            }}
          >
            {copied ? <CheckCircle2 className="h-3 w-3 text-green-500" /> : <Copy className="h-3 w-3" />}
          </Button>
          {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </div>
      </div>

      {expanded && (
        <div className="p-3 border-t border-border max-h-80 overflow-y-auto">
          {lastExecutionData.input !== undefined && (
            <div className="mb-3">
              <h4 className="text-xs font-semibold mb-1 text-muted-foreground">Entrada:</h4>
              <pre className="text-xs bg-muted p-2 rounded overflow-x-auto">
                {JSON.stringify(lastExecutionData.input, null, 2)}
              </pre>
            </div>
          )}

          {lastExecutionData.output !== undefined && (
            <div className="mb-3">
              <h4 className="text-xs font-semibold mb-1 text-muted-foreground">Salida:</h4>
              <pre className="text-xs bg-muted p-2 rounded overflow-x-auto">
                {JSON.stringify(lastExecutionData.output, null, 2)}
              </pre>
            </div>
          )}

          {lastExecutionData.logs && lastExecutionData.logs.length > 0 && (
            <div className="mb-3">
              <h4 className="text-xs font-semibold mb-1 text-muted-foreground">Logs:</h4>
              <div className="text-xs bg-muted p-2 rounded space-y-1">
                {lastExecutionData.logs.map((log, index) => (
                  <div key={index} className="font-mono">{log}</div>
                ))}
              </div>
            </div>
          )}

          {lastExecutionData.error && (
            <div>
              <h4 className="text-xs font-semibold mb-1 text-destructive">Error:</h4>
              <div className="text-xs bg-destructive/10 text-destructive p-2 rounded">
                {lastExecutionData.error}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

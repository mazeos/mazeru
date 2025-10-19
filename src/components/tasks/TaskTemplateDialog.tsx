import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { useTaskTemplates } from '@/hooks/useTaskTemplates';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';

interface TaskTemplateDialogProps {
  elementType: string;
  simulationId: string;
  nodeId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const TaskTemplateDialog = ({
  elementType,
  simulationId,
  nodeId,
  open,
  onOpenChange,
}: TaskTemplateDialogProps) => {
  const { templates, applyTemplate } = useTaskTemplates(elementType);
  const [dontShowAgain, setDontShowAgain] = useState(false);

  const handleApplyTemplate = async () => {
    await applyTemplate(elementType, simulationId, nodeId);
    if (dontShowAgain) {
      localStorage.setItem('hideTaskTemplateDialog', 'true');
    }
    onOpenChange(false);
  };

  const handleSkip = () => {
    if (dontShowAgain) {
      localStorage.setItem('hideTaskTemplateDialog', 'true');
    }
    onOpenChange(false);
  };

  const priorityColors = {
    high: 'bg-destructive/10 text-destructive',
    medium: 'bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400',
    low: 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400',
  };

  const priorityLabels = {
    high: 'Alta',
    medium: 'Media',
    low: 'Baja',
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>¿Agregar tareas de implementación?</DialogTitle>
          <DialogDescription>
            Hemos preparado un checklist de tareas para ayudarte a implementar este elemento.
            Puedes editarlas después según tus necesidades.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-[400px] pr-4">
          <div className="space-y-3">
            {templates.map((template, index) => (
              <div
                key={template.id}
                className="flex gap-3 p-3 rounded-lg border border-border bg-card"
              >
                <div className="flex items-center justify-center w-6 h-6 rounded-full bg-muted text-sm font-medium">
                  {index + 1}
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-medium text-sm">{template.title}</h4>
                    <Badge variant="outline" className={priorityColors[template.priority]}>
                      {priorityLabels[template.priority]}
                    </Badge>
                  </div>
                  {template.description && (
                    <p className="text-xs text-muted-foreground">
                      {template.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>

        <div className="flex items-center space-x-2">
          <Checkbox
            id="dontShow"
            checked={dontShowAgain}
            onCheckedChange={(checked) => setDontShowAgain(checked as boolean)}
          />
          <label
            htmlFor="dontShow"
            className="text-sm text-muted-foreground cursor-pointer"
          >
            No mostrar de nuevo
          </label>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleSkip}>
            Agregar después
          </Button>
          <Button onClick={handleApplyTemplate}>
            Agregar {templates.length} tareas
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

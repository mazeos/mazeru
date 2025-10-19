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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useTaskTemplates } from '@/hooks/useTaskTemplates';
import { useTasks } from '@/hooks/useTasks';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { TaskTemplate, TaskPriority } from '@/types/task';
import { Plus, Trash2 } from 'lucide-react';
import { z } from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { CreateTaskDialog } from './CreateTaskDialog';

interface TaskTemplateDialogProps {
  elementType: string;
  simulationId: string;
  nodeId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface CustomTask {
  tempId: string;
  title: string;
  description: string;
  priority: TaskPriority;
}

export const TaskTemplateDialog = ({
  elementType,
  simulationId,
  nodeId,
  open,
  onOpenChange,
}: TaskTemplateDialogProps) => {
  const { templates } = useTaskTemplates(elementType);
  const { createTask } = useTasks();
  const [selectedTemplates, setSelectedTemplates] = useState<Set<string>>(new Set());
  const [customTasks, setCustomTasks] = useState<CustomTask[]>([]);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [dontShowAgain, setDontShowAgain] = useState(false);

  // Select all templates by default when dialog opens
  useState(() => {
    if (templates.length > 0 && selectedTemplates.size === 0) {
      setSelectedTemplates(new Set(templates.map(t => t.id)));
    }
  });

  const toggleTemplate = (templateId: string) => {
    const newSelected = new Set(selectedTemplates);
    if (newSelected.has(templateId)) {
      newSelected.delete(templateId);
    } else {
      newSelected.add(templateId);
    }
    setSelectedTemplates(newSelected);
  };

  const handleCreateManualTask = (task: {
    title: string;
    description: string;
    priority: TaskPriority;
  }) => {
    const newTask: CustomTask = {
      tempId: `custom-${Date.now()}`,
      ...task,
    };
    setCustomTasks([...customTasks, newTask]);
  };

  const removeCustomTask = (tempId: string) => {
    setCustomTasks(customTasks.filter(t => t.tempId !== tempId));
  };

  const handleApplyTasks = async () => {
    const selectedTemplateList = templates.filter(t => selectedTemplates.has(t.id));
    const totalTasks = selectedTemplateList.length + customTasks.length;

    if (totalTasks === 0) {
      onOpenChange(false);
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('No user found');

      // Create tasks from selected templates
      const templateTasks = selectedTemplateList.map((template, index) => ({
        user_id: user.id,
        simulation_id: simulationId,
        node_id: nodeId,
        title: template.title,
        description: template.description || '',
        priority: template.priority,
        status: 'todo' as const,
        order_index: index,
      }));

      // Create custom tasks
      const manualTasksData = customTasks.map((task, index) => ({
        user_id: user.id,
        simulation_id: simulationId,
        node_id: nodeId,
        title: task.title,
        description: task.description,
        priority: task.priority,
        status: 'todo' as const,
        order_index: selectedTemplateList.length + index,
      }));

      // Insert all tasks
      const allTasks = [...templateTasks, ...manualTasksData];
      for (const task of allTasks) {
        await createTask.mutateAsync(task);
      }

      if (dontShowAgain) {
        localStorage.setItem('hideTaskTemplateDialog', 'true');
      }

      onOpenChange(false);
      // Reset state
      setSelectedTemplates(new Set());
      setCustomTasks([]);
    } catch (error) {
      console.error('Error creating tasks:', error);
    }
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

  const totalSelected = selectedTemplates.size + customTasks.length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>¿Agregar tareas de implementación?</DialogTitle>
          <DialogDescription>
            Selecciona las tareas sugeridas que quieres agregar y crea tareas personalizadas si lo necesitas.
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="flex-1 pr-4">
          <div className="space-y-4">
            {/* Template tasks with checkboxes */}
            {templates.length > 0 && (
              <div className="space-y-2">
                <h3 className="font-medium text-sm">Tareas sugeridas</h3>
                <div className="space-y-2">
                  {templates.map((template) => (
                    <div
                      key={template.id}
                      className="flex gap-3 p-3 rounded-lg border border-border bg-card hover:bg-accent/50 transition-colors"
                    >
                      <Checkbox
                        checked={selectedTemplates.has(template.id)}
                        onCheckedChange={() => toggleTemplate(template.id)}
                        className="mt-1"
                      />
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
              </div>
            )}

            {/* Custom tasks list */}
            {customTasks.length > 0 && (
              <div className="space-y-2">
                <h3 className="font-medium text-sm">Tareas personalizadas</h3>
                <div className="space-y-2">
                  {customTasks.map((task) => (
                    <div
                      key={task.tempId}
                      className="flex gap-3 p-3 rounded-lg border border-border bg-card"
                    >
                      <div className="flex-1 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-medium text-sm">{task.title}</h4>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className={priorityColors[task.priority]}>
                              {priorityLabels[task.priority]}
                            </Badge>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeCustomTask(task.tempId)}
                              className="h-6 w-6 p-0"
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                        {task.description && (
                          <p className="text-xs text-muted-foreground">
                            {task.description}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Add manual task button */}
            <Button
              variant="outline"
              onClick={() => setShowCreateDialog(true)}
              className="w-full gap-2"
            >
              <Plus className="h-4 w-4" />
              Agregar tarea manual
            </Button>
          </div>
        </ScrollArea>

        <div className="flex items-center space-x-2 pt-4 border-t">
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
          <Button onClick={handleApplyTasks} disabled={totalSelected === 0}>
            Agregar {totalSelected} {totalSelected === 1 ? 'tarea' : 'tareas'}
          </Button>
        </DialogFooter>
      </DialogContent>

      <CreateTaskDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        onTaskCreate={handleCreateManualTask}
      />
    </Dialog>
  );
};

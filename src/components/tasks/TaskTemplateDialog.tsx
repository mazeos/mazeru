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

const taskSchema = z.object({
  title: z.string().trim().min(1, 'El título es requerido').max(200, 'Máximo 200 caracteres'),
  description: z.string().trim().max(1000, 'Máximo 1000 caracteres'),
  priority: z.enum(['low', 'medium', 'high']),
});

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
  const [showManualForm, setShowManualForm] = useState(false);
  const [dontShowAgain, setDontShowAgain] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [manualTask, setManualTask] = useState({
    title: '',
    description: '',
    priority: 'medium' as TaskPriority,
  });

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

  const validateManualTask = (): boolean => {
    try {
      taskSchema.parse(manualTask);
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        error.errors.forEach((err) => {
          if (err.path[0]) {
            newErrors[err.path[0].toString()] = err.message;
          }
        });
        setErrors(newErrors);
      }
      return false;
    }
  };

  const addManualTask = () => {
    if (!validateManualTask()) return;

    const newTask: CustomTask = {
      tempId: `custom-${Date.now()}`,
      title: manualTask.title.trim(),
      description: manualTask.description.trim(),
      priority: manualTask.priority,
    };

    setCustomTasks([...customTasks, newTask]);
    setManualTask({ title: '', description: '', priority: 'medium' });
    setShowManualForm(false);
    setErrors({});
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
      setShowManualForm(false);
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

            {/* Manual task form */}
            {showManualForm ? (
              <div className="space-y-3 p-4 rounded-lg border border-border bg-muted/50">
                <h3 className="font-medium text-sm">Nueva tarea personalizada</h3>
                
                <div className="space-y-2">
                  <Label htmlFor="manual-title">Título *</Label>
                  <Input
                    id="manual-title"
                    value={manualTask.title}
                    onChange={(e) => setManualTask({ ...manualTask, title: e.target.value })}
                    placeholder="Ej: Configurar cuenta publicitaria"
                    maxLength={200}
                    className={errors.title ? 'border-destructive' : ''}
                  />
                  {errors.title && (
                    <p className="text-xs text-destructive">{errors.title}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="manual-description">Descripción</Label>
                  <Textarea
                    id="manual-description"
                    value={manualTask.description}
                    onChange={(e) => setManualTask({ ...manualTask, description: e.target.value })}
                    placeholder="Describe los pasos o detalles..."
                    rows={3}
                    maxLength={1000}
                    className={errors.description ? 'border-destructive' : ''}
                  />
                  {errors.description && (
                    <p className="text-xs text-destructive">{errors.description}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="manual-priority">Prioridad</Label>
                  <Select
                    value={manualTask.priority}
                    onValueChange={(value: TaskPriority) =>
                      setManualTask({ ...manualTask, priority: value })
                    }
                  >
                    <SelectTrigger id="manual-priority">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Baja</SelectItem>
                      <SelectItem value="medium">Media</SelectItem>
                      <SelectItem value="high">Alta</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex gap-2">
                  <Button onClick={addManualTask} size="sm">
                    Agregar tarea
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowManualForm(false);
                      setManualTask({ title: '', description: '', priority: 'medium' });
                      setErrors({});
                    }}
                    size="sm"
                  >
                    Cancelar
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                variant="outline"
                onClick={() => setShowManualForm(true)}
                className="w-full gap-2"
              >
                <Plus className="h-4 w-4" />
                Agregar tarea manual
              </Button>
            )}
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
    </Dialog>
  );
};

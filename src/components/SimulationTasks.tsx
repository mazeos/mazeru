import { useMemo, useState } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { KanbanColumn } from '@/components/tasks/KanbanColumn';
import { TaskDialog } from '@/components/tasks/TaskDialog';
import { TaskCard } from '@/components/tasks/TaskCard';
import { useTasks } from '@/hooks/useTasks';
import { Task, TaskStatus } from '@/types/task';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';

interface SimulationTasksProps {
  simulationId: string;
}

export const SimulationTasks = ({ simulationId }: SimulationTasksProps) => {
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const { tasks, updateTaskStatus } = useTasks(simulationId);

  const { data: enrichedTasks = [] } = useQuery({
    queryKey: ['enriched-tasks', tasks, simulationId],
    queryFn: async () => {
      if (!tasks.length) return [];

      const { data: simulation } = await supabase
        .from('simulations')
        .select('name, client_id')
        .eq('id', simulationId)
        .single();

      return tasks.map(task => ({
        ...task,
        simulation_name: simulation?.name,
        node_label: task.node_id.split('-')[0],
      }));
    },
    enabled: tasks.length > 0,
  });

  const tasksByStatus = useMemo(() => {
    return {
      todo: enrichedTasks.filter(t => t.status === 'todo'),
      in_progress: enrichedTasks.filter(t => t.status === 'in_progress'),
      done: enrichedTasks.filter(t => t.status === 'done'),
    };
  }, [enrichedTasks]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const task = enrichedTasks.find(t => t.id === event.active.id);
    setActiveTask(task || null);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    if (activeId === overId) return;

    const activeStatus = ['todo', 'in_progress', 'done'].find(status =>
      tasksByStatus[status as TaskStatus].some(t => t.id === activeId)
    ) as TaskStatus | undefined;

    const overStatus = ['todo', 'in_progress', 'done'].includes(overId)
      ? (overId as TaskStatus)
      : (['todo', 'in_progress', 'done'].find(status =>
          tasksByStatus[status as TaskStatus].some(t => t.id === overId)
        ) as TaskStatus | undefined);

    if (!activeStatus || !overStatus) return;

    if (activeStatus !== overStatus) {
      updateTaskStatus.mutate({ id: activeId, status: overStatus });
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveTask(null);
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Tareas de Implementación</h2>
        <p className="text-muted-foreground">
          Gestiona las tareas específicas de esta simulación
        </p>
      </div>

      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 overflow-x-auto pb-4">
          <KanbanColumn
            status="todo"
            title="Por Hacer"
            tasks={tasksByStatus.todo}
            onTaskClick={setSelectedTask}
          />
          <KanbanColumn
            status="in_progress"
            title="En Progreso"
            tasks={tasksByStatus.in_progress}
            onTaskClick={setSelectedTask}
          />
          <KanbanColumn
            status="done"
            title="Completadas"
            tasks={tasksByStatus.done}
            onTaskClick={setSelectedTask}
          />
        </div>

        <DragOverlay>
          {activeTask ? (
            <TaskCard task={activeTask} onClick={() => {}} />
          ) : null}
        </DragOverlay>
      </DndContext>

      <TaskDialog
        task={selectedTask}
        open={!!selectedTask}
        onOpenChange={(open) => !open && setSelectedTask(null)}
      />
    </div>
  );
};

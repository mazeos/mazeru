import { useState, useMemo } from 'react';
import { DndContext, DragEndEvent, closestCorners } from '@dnd-kit/core';
import { useTasks } from '@/hooks/useTasks';
import { KanbanColumn } from './tasks/KanbanColumn';
import { TaskDialog } from './tasks/TaskDialog';
import { Task, TaskStatus } from '@/types/task';
import { TaskFilters } from './tasks/TaskFilters';

interface SimulationTasksProps {
  simulationId: string;
}

export const SimulationTasks = ({ simulationId }: SimulationTasksProps) => {
  const { tasks, updateTaskStatus } = useTasks(simulationId);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesSearch = !searchQuery || 
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description?.toLowerCase().includes(searchQuery.toLowerCase());
      
      return matchesSearch;
    });
  }, [tasks, searchQuery]);

  const todoTasks = filteredTasks.filter(t => t.status === 'todo');
  const inProgressTasks = filteredTasks.filter(t => t.status === 'in_progress');
  const doneTasks = filteredTasks.filter(t => t.status === 'done');

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over) return;
    
    const taskId = active.id as string;
    const newStatus = over.id as TaskStatus;
    
    await updateTaskStatus.mutateAsync({ id: taskId, status: newStatus });
  };

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
    setDialogOpen(true);
  };

  return (
    <div className="px-6 py-4 space-y-4">
      <div>
        <h2 className="text-2xl font-bold mb-2">Tareas de Implementación</h2>
        <p className="text-muted-foreground">
          Gestiona las tareas necesarias para implementar esta simulación
        </p>
      </div>

      <div className="flex items-center gap-4">
        <input
          type="text"
          placeholder="Buscar tareas..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex h-10 w-full max-w-sm rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        />
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>{tasks.length} tareas totales</span>
        </div>
      </div>

      <DndContext onDragEnd={handleDragEnd} collisionDetection={closestCorners}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <KanbanColumn
            status="todo"
            title="Por Hacer"
            tasks={todoTasks}
            onTaskClick={handleTaskClick}
          />
          <KanbanColumn
            status="in_progress"
            title="En Progreso"
            tasks={inProgressTasks}
            onTaskClick={handleTaskClick}
          />
          <KanbanColumn
            status="done"
            title="Completadas"
            tasks={doneTasks}
            onTaskClick={handleTaskClick}
          />
        </div>
      </DndContext>

      <TaskDialog
        task={selectedTask}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </div>
  );
};

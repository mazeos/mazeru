import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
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
import { arrayMove } from '@dnd-kit/sortable';
import { TaskFilters } from '@/components/tasks/TaskFilters';
import { KanbanColumn } from '@/components/tasks/KanbanColumn';
import { TaskDialog } from '@/components/tasks/TaskDialog';
import { TaskCard } from '@/components/tasks/TaskCard';
import { useTasks } from '@/hooks/useTasks';
import { Task, TaskStatus } from '@/types/task';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { Kanban, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function TasksKanban() {
  const navigate = useNavigate();
  const [selectedClient, setSelectedClient] = useState<string | null>(null);
  const [selectedSimulation, setSelectedSimulation] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const { tasks, updateTaskStatus } = useTasks(selectedSimulation || undefined);

  const { data: enrichedTasks = [] } = useQuery({
    queryKey: ['enriched-tasks', tasks],
    queryFn: async () => {
      if (!tasks.length) return [];

      const simulationIds = [...new Set(tasks.map(t => t.simulation_id))];
      const { data: simulations } = await supabase
        .from('simulations')
        .select('id, name, client_id')
        .in('id', simulationIds);

      const clientIds = simulations ? [...new Set(simulations.map(s => s.client_id))] : [];
      const { data: clients } = await supabase
        .from('clients')
        .select('id, name')
        .in('id', clientIds);

      return tasks.map(task => {
        const simulation = simulations?.find(s => s.id === task.simulation_id);
        const client = clients?.find(c => c.id === simulation?.client_id);
        return {
          ...task,
          simulation_name: simulation?.name,
          client_name: client?.name,
          node_label: task.node_id.split('-')[0],
        };
      });
    },
    enabled: tasks.length > 0,
  });

  const filteredTasks = useMemo(() => {
    let filtered = enrichedTasks;

    if (selectedClient) {
      filtered = filtered.filter(t => {
        const simulation = enrichedTasks.find(et => et.id === t.id);
        return simulation?.client_name === selectedClient;
      });
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        t =>
          t.title.toLowerCase().includes(query) ||
          t.description?.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [enrichedTasks, selectedClient, searchQuery]);

  const tasksByStatus = useMemo(() => {
    return {
      todo: filteredTasks.filter(t => t.status === 'todo'),
      in_progress: filteredTasks.filter(t => t.status === 'in_progress'),
      done: filteredTasks.filter(t => t.status === 'done'),
    };
  }, [filteredTasks]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const task = filteredTasks.find(t => t.id === event.active.id);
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
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 space-y-6">
        <div className="space-y-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/dashboard')}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver
          </Button>
          
          <div className="flex items-center gap-3">
            <Kanban className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">Mis Tareas de Implementación</h1>
          </div>
        </div>

        <TaskFilters
          onClientChange={setSelectedClient}
          onSimulationChange={setSelectedSimulation}
          onSearchChange={setSearchQuery}
        />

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
    </div>
  );
}

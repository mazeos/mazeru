import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Task, TaskStatus } from '@/types/task';
import { TaskCard } from './TaskCard';
import { ScrollArea } from '@/components/ui/scroll-area';

interface KanbanColumnProps {
  status: TaskStatus;
  title: string;
  tasks: (Task & { simulation_name?: string; node_label?: string })[];
  onTaskClick: (task: Task) => void;
}

export const KanbanColumn = ({ status, title, tasks, onTaskClick }: KanbanColumnProps) => {
  const { setNodeRef } = useDroppable({
    id: status,
  });

  const statusIcons = {
    todo: '📋',
    in_progress: '⚙️',
    done: '✅',
  };

  return (
    <div className="flex-1 min-w-[300px] bg-muted/30 rounded-lg border border-border">
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm flex items-center gap-2">
            <span>{statusIcons[status]}</span>
            {title}
          </h3>
          <span className="text-xs text-muted-foreground bg-background px-2 py-1 rounded-full">
            {tasks.length}
          </span>
        </div>
      </div>
      <ScrollArea className="h-[calc(100vh-280px)]">
        <div ref={setNodeRef} className="p-3 space-y-2 min-h-[200px]">
          <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onClick={() => onTaskClick(task)}
              />
            ))}
          </SortableContext>
          {tasks.length === 0 && (
            <div className="text-center text-muted-foreground text-sm py-8">
              No hay tareas aquí
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
};

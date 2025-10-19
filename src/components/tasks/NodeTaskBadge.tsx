import { Badge } from '@/components/ui/badge';
import { CheckSquare } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface NodeTaskBadgeProps {
  nodeId: string;
  simulationId: string;
  onClick?: () => void;
}

export const NodeTaskBadge = ({ nodeId, simulationId, onClick }: NodeTaskBadgeProps) => {
  const { data: tasks = [] } = useQuery({
    queryKey: ['node-tasks', nodeId, simulationId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('node_tasks')
        .select('*')
        .eq('node_id', nodeId)
        .eq('simulation_id', simulationId);

      if (error) throw error;
      return data || [];
    },
  });

  const completedTasks = tasks.filter(t => t.status === 'done').length;
  const totalTasks = tasks.length;

  if (totalTasks === 0) return null;

  const isComplete = completedTasks === totalTasks;

  return (
    <Badge
      className={`absolute -top-2 -right-2 cursor-pointer hover:scale-110 transition-transform ${
        isComplete
          ? 'bg-green-500 hover:bg-green-600 text-white'
          : 'bg-orange-500 hover:bg-orange-600 text-white'
      }`}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
    >
      <CheckSquare className="h-3 w-3 mr-1" />
      {completedTasks}/{totalTasks}
    </Badge>
  );
};

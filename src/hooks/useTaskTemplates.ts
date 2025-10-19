import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { TaskTemplate } from '@/types/task';
import { toast } from '@/hooks/use-toast';

export const useTaskTemplates = (elementType?: string) => {
  const queryClient = useQueryClient();

  const templatesQuery = useQuery({
    queryKey: ['task-templates', elementType],
    queryFn: async () => {
      let query = supabase
        .from('task_templates')
        .select('*')
        .order('order_index', { ascending: true });

      if (elementType) {
        query = query.eq('element_type', elementType);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as TaskTemplate[];
    },
  });

  const createTemplate = useMutation({
    mutationFn: async (template: Omit<TaskTemplate, 'id' | 'created_at' | 'updated_at' | 'is_default'>) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('No user found');

      const { data, error } = await supabase
        .from('task_templates')
        .insert({ ...template, user_id: user.id, is_default: false })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['task-templates'] });
      toast({ title: 'Template creado exitosamente' });
    },
    onError: () => {
      toast({ title: 'Error al crear template', variant: 'destructive' });
    },
  });

  const updateTemplate = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<TaskTemplate> & { id: string }) => {
      const { data, error } = await supabase
        .from('task_templates')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['task-templates'] });
      toast({ title: 'Template actualizado' });
    },
    onError: () => {
      toast({ title: 'Error al actualizar template', variant: 'destructive' });
    },
  });

  const deleteTemplate = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('task_templates')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['task-templates'] });
      toast({ title: 'Template eliminado' });
    },
    onError: () => {
      toast({ title: 'Error al eliminar template', variant: 'destructive' });
    },
  });

  const applyTemplate = async (
    elementType: string,
    simulationId: string,
    nodeId: string
  ) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('No user found');

    const { data: templates, error: templatesError } = await supabase
      .from('task_templates')
      .select('*')
      .eq('element_type', elementType)
      .order('order_index', { ascending: true });

    if (templatesError) throw templatesError;

    const tasks = templates.map((template, index) => ({
      user_id: user.id,
      simulation_id: simulationId,
      node_id: nodeId,
      title: template.title,
      description: template.description,
      priority: template.priority,
      status: 'todo' as const,
      order_index: index,
    }));

    const { error: insertError } = await supabase
      .from('node_tasks')
      .insert(tasks);

    if (insertError) throw insertError;

    queryClient.invalidateQueries({ queryKey: ['tasks'] });
    toast({ title: `${tasks.length} tareas agregadas desde template` });
  };

  return {
    templates: templatesQuery.data || [],
    isLoading: templatesQuery.isLoading,
    createTemplate,
    updateTemplate,
    deleteTemplate,
    applyTemplate,
  };
};

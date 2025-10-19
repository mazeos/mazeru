export type TaskStatus = 'todo' | 'in_progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  user_id: string;
  simulation_id: string;
  node_id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  order_index: number;
  created_at: string;
  updated_at: string;
}

export interface TaskTemplate {
  id: string;
  user_id?: string;
  element_type: string;
  title: string;
  description?: string;
  priority: TaskPriority;
  order_index: number;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface TaskWithNodeInfo extends Task {
  node_label?: string;
  element_type?: string;
  simulation_name?: string;
  client_name?: string;
}

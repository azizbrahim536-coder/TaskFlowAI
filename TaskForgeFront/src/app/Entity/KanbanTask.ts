export type TaskPriority =
  | 'LOW'
  | 'MEDIUM'
  | 'HIGH';

export type TaskStatus =
  | 'TODO'
  | 'IN_PROGRESS'
  | 'DONE';

export interface KanbanTask {
  id?: number;

  title: string;
  description: string;

  priority: TaskPriority;
  status: TaskStatus;

  dueDate: string | null;
  position: number;

  createdAt?: string;
  updatedAt?: string;
}

export interface TaskStatistics {
  total: number;
  todo: number;
  inProgress: number;
  done: number;
  overdue: number;
}

export interface TaskFilters {
  search?: string;
  status?: TaskStatus | '';
  priority?: TaskPriority | '';
}

export interface TaskPositionRequest {
  id: number;
  status: TaskStatus;
  position: number;
}

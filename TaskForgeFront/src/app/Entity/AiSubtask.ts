import {
  KanbanTask,
  TaskPriority
} from './KanbanTask';

export type AiLanguage =
  | 'fr'
  | 'en'
  | 'ar';

export interface GenerateSubtasksRequest {
  projectTitle: string;
  description: string;
  finalDueDate: string | null;
  subtaskCount: number;
  defaultPriority: TaskPriority;
  language: AiLanguage;
}

export interface GenerateSubtasksResponse {
  projectTitle: string;
  taskCount: number;
  tasks: KanbanTask[];
}

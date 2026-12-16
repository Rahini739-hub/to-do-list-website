export type Priority = 'Low' | 'Medium' | 'High';

export type TaskFilter = 'all' | 'active' | 'completed';

export type ScreenId = 'home' | 'explore' | 'insights' | 'tasks';

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  priority: Priority;
  dueDate: string | null;
  createdAt: number;
  completedAt: number | null;
}

export interface UserProfile {
  name: string;
  focusGoal: string;
}

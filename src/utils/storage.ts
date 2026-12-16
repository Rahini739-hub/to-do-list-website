import { Priority, Task, TaskFilter, UserProfile } from '../types/task';

const TASKS_STORAGE_KEY = 'taskflow_floating_tasks_v1';
const FILTER_STORAGE_KEY = 'taskflow_floating_filter_v1';
const PROFILE_STORAGE_KEY = 'taskflow_floating_profile_v1';

const VALID_PRIORITIES = new Set<Priority>(['Low', 'Medium', 'High']);
const VALID_FILTERS = new Set<TaskFilter>(['all', 'active', 'completed']);
export const MAX_TITLE_LENGTH = 200;

/**
 * Returns today's local date formatted as YYYY-MM-DD.
 */
export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Converts a timestamp (ms) into local YYYY-MM-DD.
 */
export function toLocalDateString(timestamp: number): string {
  const d = new Date(timestamp);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Formats an optional YYYY-MM-DD date string into a friendly relative label.
 */
export function formatDueDate(dateStr: string | null): string | null {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return null;
  }

  const todayStr = getTodayDateString();
  if (dateStr === todayStr) return 'Today';

  const [year, month, day] = dateStr.split('-').map(Number);
  const target = new Date(year, month - 1, day);
  const now = new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round((target.getTime() - todayMidnight.getTime()) / 86400000);

  if (diffDays === 1) return 'Tomorrow';
  if (diffDays === -1) return 'Yesterday';

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    ...(year !== now.getFullYear() ? { year: 'numeric' } : {}),
  }).format(target);
}

function sanitizeTask(raw: unknown): Task | null {
  if (!raw || typeof raw !== 'object') return null;

  const record = raw as Record<string, unknown>;
  const id = typeof record.id === 'string' ? record.id.trim() : '';
  const rawTitle = typeof record.title === 'string' ? record.title : '';
  const title = rawTitle.trim().slice(0, MAX_TITLE_LENGTH);
  const completed = Boolean(record.completed);
  const priority: Priority = VALID_PRIORITIES.has(record.priority as Priority)
    ? (record.priority as Priority)
    : 'Medium';
  const dueDate =
    typeof record.dueDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(record.dueDate)
      ? record.dueDate
      : null;
  const createdAt =
    typeof record.createdAt === 'number' && Number.isFinite(record.createdAt)
      ? record.createdAt
      : Date.now();
  const completedAt =
    completed && typeof record.completedAt === 'number' && Number.isFinite(record.completedAt)
      ? record.completedAt
      : completed
        ? createdAt
        : null;

  if (!id || !title) return null;

  return {
    id,
    title,
    completed,
    priority,
    dueDate,
    createdAt,
    completedAt,
  };
}

export function loadTasks(): Task[] {
  try {
    const raw = window.localStorage.getItem(TASKS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(sanitizeTask)
      .filter((t): t is Task => t !== null)
      .sort((a, b) => b.createdAt - a.createdAt);
  } catch (error) {
    console.warn('TASKFLOW: Unable to load tasks from LocalStorage.', error);
    return [];
  }
}

export function saveTasks(tasks: Task[]): void {
  try {
    window.localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.warn('TASKFLOW: Unable to save tasks to LocalStorage.', error);
  }
}

export function loadFilter(): TaskFilter {
  try {
    const saved = window.localStorage.getItem(FILTER_STORAGE_KEY);
    return saved && VALID_FILTERS.has(saved as TaskFilter) ? (saved as TaskFilter) : 'all';
  } catch (error) {
    console.warn('TASKFLOW: Unable to load filter from LocalStorage.', error);
    return 'all';
  }
}

export function saveFilter(filter: TaskFilter): void {
  try {
    window.localStorage.setItem(FILTER_STORAGE_KEY, filter);
  } catch (error) {
    console.warn('TASKFLOW: Unable to save filter to LocalStorage.', error);
  }
}

export function loadProfile(): UserProfile {
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return { name: 'Creator', focusGoal: 'Build steady momentum' };
    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    return {
      name: typeof parsed.name === 'string' && parsed.name.trim() ? parsed.name.trim().slice(0, 32) : 'Creator',
      focusGoal:
        typeof parsed.focusGoal === 'string' && parsed.focusGoal.trim()
          ? parsed.focusGoal.trim().slice(0, 60)
          : 'Build steady momentum',
    };
  } catch {
    return { name: 'Creator', focusGoal: 'Build steady momentum' };
  }
}

export function saveProfile(profile: UserProfile): void {
  try {
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch (error) {
    console.warn('TASKFLOW: Unable to save profile to LocalStorage.', error);
  }
}

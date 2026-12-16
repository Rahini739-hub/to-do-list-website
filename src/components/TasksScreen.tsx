import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Layers, Plus, Trash2 } from 'lucide-react';
import { FormEvent, useRef, useState } from 'react';
import { Task, TaskFilter } from '../types/task';
import { MAX_TITLE_LENGTH } from '../utils/storage';
import { FloatingInput } from './FloatingInput';
import { LiquidGlassCard } from './LiquidGlassCard';
import { LiquidMetalButton } from './LiquidMetalButton';
import { TaskCard } from './TaskCard';

interface TasksScreenProps {
  tasks: Task[];
  filter: TaskFilter;
  onChangeFilter: (filter: TaskFilter) => void;
  onQuickAddTask: (title: string) => void;
  onToggleTask: (id: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onRequestClearCompleted: () => void;
  onOpenCapture: () => void;
}

const FILTERS: { id: TaskFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'completed', label: 'Completed' },
];

/**
 * Dedicated Task Management Screen:
 * - Inline Futuristic Input + Liquid Metal Add bar (Enter or button)
 * - Segmented All / Active / Completed spring-animated filter bar
 * - Liquid Glass task cards with AnimatedTaskCheckbox, edit & delete
 */
export function TasksScreen({
  tasks,
  filter,
  onChangeFilter,
  onQuickAddTask,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  onRequestClearCompleted,
  onOpenCapture,
}: TasksScreenProps) {
  const [quickTitle, setQuickTitle] = useState('');
  const [quickError, setQuickError] = useState('');
  const quickInputRef = useRef<HTMLInputElement>(null);

  const totalCount = tasks.length;
  const completedCount = tasks.filter((t) => t.completed).length;
  const activeCount = totalCount - completedCount;

  const counts: Record<TaskFilter, number> = {
    all: totalCount,
    active: activeCount,
    completed: completedCount,
  };

  const visibleTasks = tasks.filter((task) => {
    if (filter === 'active') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true;
  });

  const handleQuickSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = quickTitle.trim().slice(0, MAX_TITLE_LENGTH);
    if (!trimmed) {
      setQuickError('Enter a task title before adding.');
      quickInputRef.current?.focus();
      return;
    }
    onQuickAddTask(trimmed);
    setQuickTitle('');
    setQuickError('');
  };

  return (
    <motion.section
      key="tasks-screen"
      className="screen-stack"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      aria-label="Your Tasks"
    >
      <header className="screen-heading-row">
        <div>
          <h1 className="screen-heading">Your Tasks</h1>
          <p className="screen-subtext">
            {totalCount} total {totalCount === 1 ? 'task' : 'tasks'} · {activeCount} active ·{' '}
            {completedCount} completed
          </p>
        </div>

        <LiquidMetalButton
          variant="obsidian"
          disabled={completedCount === 0}
          onClick={onRequestClearCompleted}
        >
          <Trash2 size={16} aria-hidden="true" />
          <span>Clear Completed</span>
        </LiquidMetalButton>
      </header>

      {/* Inline Futuristic Quick Add Bar */}
      <form onSubmit={handleQuickSubmit} noValidate className="inline-quick-form">
        <div className="inline-quick-row">
          <div className="inline-quick-input-wrap">
            <FloatingInput
              ref={quickInputRef}
              id="inline-task-input"
              label="Add a new task..."
              maxLength={MAX_TITLE_LENGTH}
              value={quickTitle}
              hasError={Boolean(quickError)}
              ariaDescribedBy={quickError ? 'inline-task-error' : undefined}
              onChange={(val) => {
                setQuickTitle(val);
                if (quickError && val.trim().length > 0) setQuickError('');
              }}
            />
          </div>
          <LiquidMetalButton type="submit" variant="lime">
            <Plus size={18} aria-hidden="true" />
            <span>Add Task</span>
          </LiquidMetalButton>
        </div>
        {quickError && (
          <div id="inline-task-error" className="inline-validation" role="alert">
            <AlertCircle size={16} aria-hidden="true" />
            <span>{quickError}</span>
          </div>
        )}
      </form>

      {/* Glass Segmented Filter Bar */}
      <div>
        <div className="filter-glass-bar" role="tablist" aria-label="Task filters">
          {FILTERS.map((opt) => {
            const isSelected = filter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`filter-pill-tab ${isSelected ? 'is-active' : ''}`}
                onClick={() => onChangeFilter(opt.id)}
              >
                {isSelected && (
                  <motion.span
                    layoutId="tasks-filter-highlight"
                    className="filter-pill-highlight"
                    transition={{ type: 'spring', stiffness: 430, damping: 32 }}
                  />
                )}
                <span>{opt.label}</span>
                <span className="filter-tab-badge">{counts[opt.id]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Floating Task Cards or Contextual Empty State */}
      {visibleTasks.length > 0 ? (
        <div className="focus-cards-stack">
          <AnimatePresence initial={false}>
            {visibleTasks.map((task, idx) => (
              <TaskCard
                key={task.id}
                task={task}
                index={idx}
                onToggle={onToggleTask}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
              />
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <LiquidGlassCard tone="chrome" className="empty-glass">
          <div className={`empty-circle ${filter === 'active' && totalCount > 0 ? 'is-lime' : ''}`}>
            {filter === 'active' && totalCount > 0 ? (
              <CheckCircle2 size={24} aria-hidden="true" />
            ) : (
              <Layers size={24} aria-hidden="true" />
            )}
          </div>

          <h2 className="explore-card-title" style={{ margin: '4px 0 0' }}>
            {filter === 'all' && 'Your task canvas is clear'}
            {filter === 'active' &&
              (totalCount > 0 ? 'All active tasks complete' : 'No active tasks')}
            {filter === 'completed' && 'No completed tasks yet'}
          </h2>

          <p className="screen-subtext" style={{ maxWidth: '34ch' }}>
            {filter === 'all' && 'Use the field above or tap + to add a task with due date and priority.'}
            {filter === 'active' &&
              (totalCount > 0
                ? 'You have checked off every item in your active queue.'
                : 'Tasks you create will appear here while active.')}
            {filter === 'completed' && 'Check off an active task to track finished milestones.'}
          </p>

          <LiquidMetalButton variant="chrome" onClick={onOpenCapture}>
            <Plus size={18} aria-hidden="true" />
            <span>Open Quick Capture</span>
          </LiquidMetalButton>
        </LiquidGlassCard>
      )}
    </motion.section>
  );
}

import { motion, useReducedMotion } from 'framer-motion';
import { Calendar, Pencil, Trash2 } from 'lucide-react';
import { Task } from '../types/task';
import { formatDueDate } from '../utils/storage';
import { AnimatedTaskCheckbox } from './AnimatedTaskCheckbox';

interface TaskCardProps {
  task: Task;
  index?: number;
  compact?: boolean;
  subtleFloat?: boolean;
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

/**
 * Floating translucent Liquid Glass task card with AnimatedTaskCheckbox,
 * unboxed typographic metadata, optional due date, and edit/delete controls.
 */
export function TaskCard({
  task,
  index = 0,
  compact = false,
  subtleFloat = false,
  onToggle,
  onEdit,
  onDelete,
}: TaskCardProps) {
  const formattedDue = formatDueDate(task.dueDate);
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 14, scale: 0.97 }}
      animate={{
        opacity: 1,
        y: subtleFloat && !prefersReducedMotion ? [0, -3, 0] : 0,
        scale: 1,
      }}
      exit={{ opacity: 0, x: 24, scale: 0.95 }}
      transition={{
        opacity: { duration: 0.25, delay: Math.min(index * 0.04, 0.2) },
        scale: { duration: 0.25 },
        y:
          subtleFloat && !prefersReducedMotion
            ? { duration: 4.8 + (index % 3) * 0.8, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 0.28, delay: Math.min(index * 0.04, 0.2), ease: [0.16, 1, 0.3, 1] },
        layout: { duration: 0.25, ease: [0.16, 1, 0.3, 1] },
      }}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.99 }}
      className={`floating-task-card ${task.completed ? 'is-completed' : ''}`}
    >
      <div className="floating-task-left">
        <AnimatedTaskCheckbox
          checked={task.completed}
          label={
            task.completed ? `Mark "${task.title}" as active` : `Mark "${task.title}" as completed`
          }
          onToggle={() => onToggle(task.id)}
        />

        <div className="floating-task-body">
          <span className="task-title-display">{task.title}</span>

          <div className="task-meta-line">
            <span className="priority-indicator">
              <span className={`priority-orb priority-orb--${task.priority}`} aria-hidden="true" />
              <span>{task.priority}</span>
            </span>

            {formattedDue && (
              <>
                <span aria-hidden="true">·</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Calendar size={12} aria-hidden="true" />
                  <span>{formattedDue}</span>
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {!compact && (
        <div className="task-card-controls">
          <button
            type="button"
            className="icon-btn"
            onClick={() => onEdit(task)}
            aria-label={`Edit task: ${task.title}`}
            title="Edit task"
          >
            <Pencil size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => onDelete(task.id)}
            aria-label={`Delete task: ${task.title}`}
            title="Delete task"
          >
            <Trash2 size={16} aria-hidden="true" />
          </button>
        </div>
      )}
    </motion.article>
  );
}

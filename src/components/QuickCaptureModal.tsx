import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, X } from 'lucide-react';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { Priority, Task } from '../types/task';
import { getTodayDateString, MAX_TITLE_LENGTH } from '../utils/storage';
import { FloatingInput } from './FloatingInput';
import { LiquidMetalButton } from './LiquidMetalButton';

interface QuickCaptureModalProps {
  isOpen: boolean;
  editingTask: Task | null;
  presetTitle?: string;
  presetPriority?: Priority;
  onClose: () => void;
  onSave: (data: { title: string; priority: Priority; dueDate: string | null }) => void;
}

const PRIORITIES: Priority[] = ['Low', 'Medium', 'High'];

/**
 * Floating Glass Quick Capture Modal for creating and editing tasks.
 */
export function QuickCaptureModal({
  isOpen,
  editingTask,
  presetTitle = '',
  presetPriority = 'Medium',
  onClose,
  onSave,
}: QuickCaptureModalProps) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Priority>('Medium');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (editingTask) {
      setTitle(editingTask.title);
      setPriority(editingTask.priority);
      setDueDate(editingTask.dueDate ?? '');
    } else {
      setTitle(presetTitle);
      setPriority(presetPriority);
      setDueDate('');
    }
    setError('');

    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [isOpen, editingTask, presetTitle, presetPriority]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim().slice(0, MAX_TITLE_LENGTH);
    if (!trimmed) {
      setError('Please enter a task description before adding.');
      inputRef.current?.focus();
      return;
    }

    onSave({
      title: trimmed,
      priority,
      dueDate: dueDate.trim() ? dueDate : null,
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="capture-modal-heading"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            className="glass-modal-panel"
            initial={{ opacity: 0, y: 34, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 28, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
          >
            <div className="sheet-grab-bar" aria-hidden="true" />

            <div className="card-header-row">
              <h2 id="capture-modal-heading" className="modal-heading-xl">
                {editingTask ? 'EDIT TASK' : "WHAT'S ON YOUR MIND?"}
              </h2>
              <button
                type="button"
                className="icon-btn"
                onClick={onClose}
                aria-label="Close Quick Capture"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              noValidate
              style={{ display: 'flex', flexDirection: 'column', gap: 18 }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div className="card-header-row">
                  <span className="kicker-label">Task Details</span>
                  <span className="screen-subtext" style={{ margin: 0 }}>
                    {title.length} / {MAX_TITLE_LENGTH}
                  </span>
                </div>

                <FloatingInput
                  ref={inputRef}
                  id="capture-desc-input"
                  label="Task Description"
                  maxLength={MAX_TITLE_LENGTH}
                  value={title}
                  hasError={Boolean(error)}
                  ariaDescribedBy={error ? 'capture-desc-error' : undefined}
                  onChange={(val) => {
                    setTitle(val);
                    if (error && val.trim().length > 0) {
                      setError('');
                    }
                  }}
                />

                {error && (
                  <div id="capture-desc-error" className="inline-validation" role="alert">
                    <AlertCircle size={16} aria-hidden="true" />
                    <span>{error}</span>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <span className="kicker-label">Priority</span>
                <div className="priority-grid-3" role="radiogroup" aria-label="Task priority">
                  {PRIORITIES.map((p) => (
                    <button
                      key={p}
                      type="button"
                      role="radio"
                      aria-checked={priority === p}
                      className={`priority-chip-btn ${priority === p ? 'is-selected' : ''}`}
                      onClick={() => setPriority(p)}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <FloatingInput
                    id="capture-due-date"
                    type="date"
                    label="Due Date (optional)"
                    value={dueDate}
                    onChange={setDueDate}
                  />
                </div>
                <LiquidMetalButton
                  variant="obsidian"
                  className="liquid-btn--compact"
                  onClick={() => setDueDate(getTodayDateString())}
                >
                  Today
                </LiquidMetalButton>
                {dueDate && (
                  <LiquidMetalButton
                    variant="obsidian"
                    className="liquid-btn--compact"
                    onClick={() => setDueDate('')}
                    ariaLabel="Clear due date"
                  >
                    Clear
                  </LiquidMetalButton>
                )}
              </div>

              <div className="modal-actions-grid">
                <LiquidMetalButton variant="obsidian" onClick={onClose}>
                  Cancel
                </LiquidMetalButton>
                <LiquidMetalButton type="submit" variant="lime">
                  {editingTask ? 'Save Changes' : 'Add Task'}
                </LiquidMetalButton>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

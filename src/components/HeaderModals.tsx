import { AnimatePresence, motion } from 'framer-motion';
import { Bell, Check, User, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { Task, UserProfile } from '../types/task';
import { formatDueDate, getTodayDateString } from '../utils/storage';
import { FloatingInput } from './FloatingInput';
import { LiquidMetalButton } from './LiquidMetalButton';

interface NotificationsModalProps {
  isOpen: boolean;
  tasks: Task[];
  onClose: () => void;
  onToggleTask: (id: string) => void;
  onGoToTasks: () => void;
}

/**
 * Real functional Reminders modal triggered by the floating circular Bell control.
 * Lists active tasks due today or marked High priority.
 */
export function NotificationsModal({
  isOpen,
  tasks,
  onClose,
  onToggleTask,
  onGoToTasks,
}: NotificationsModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const todayStr = getTodayDateString();
  const urgentTasks = tasks.filter(
    (t) => !t.completed && (t.dueDate === todayStr || t.priority === 'High')
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="modal-overlay modal-overlay--center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="notifications-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            className="glass-modal-panel"
            style={{ maxWidth: 440, borderRadius: 28, padding: 24 }}
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 14 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
          >
            <div className="card-header-row">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className="explore-circle-icon" style={{ width: 38, height: 38 }}>
                  <Bell size={17} aria-hidden="true" />
                </span>
                <h2 id="notifications-modal-title" style={{ margin: 0, fontSize: '1.15rem' }}>
                  Priority &amp; Today Reminders
                </h2>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={onClose}
                aria-label="Close reminders"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            {urgentTasks.length > 0 ? (
              <div className="focus-cards-stack" style={{ maxHeight: 280, overflowY: 'auto' }}>
                {urgentTasks.map((task) => {
                  const dueLabel = formatDueDate(task.dueDate);
                  return (
                    <div
                      key={task.id}
                      className="glass-metric-row"
                      style={{ gap: 10, padding: '10px 12px' }}
                    >
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div className="task-title-display" style={{ fontSize: '0.92rem' }}>
                          {task.title}
                        </div>
                        <div className="task-meta-line" style={{ marginTop: 2 }}>
                          <span>{task.priority}</span>
                          {dueLabel && <span>· {dueLabel}</span>}
                        </div>
                      </div>
                      <LiquidMetalButton
                        variant="lime"
                        className="liquid-btn--compact"
                        onClick={() => onToggleTask(task.id)}
                      >
                        <Check size={14} aria-hidden="true" />
                        <span>Done</span>
                      </LiquidMetalButton>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="screen-subtext" style={{ margin: 0 }}>
                No urgent or due-today reminders pending right now.
              </p>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <LiquidMetalButton variant="obsidian" onClick={onClose}>
                Close
              </LiquidMetalButton>
              <LiquidMetalButton
                variant="cobalt"
                onClick={() => {
                  onClose();
                  onGoToTasks();
                }}
              >
                Open Tasks
              </LiquidMetalButton>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface ProfileModalProps {
  isOpen: boolean;
  profile: UserProfile;
  tasks: Task[];
  onClose: () => void;
  onSaveProfile: (next: UserProfile) => void;
}

/**
 * Real functional Workspace Profile modal triggered by the floating circular User control.
 */
export function ProfileModal({
  isOpen,
  profile,
  tasks,
  onClose,
  onSaveProfile,
}: ProfileModalProps) {
  const [name, setName] = useState(profile.name);
  const [focusGoal, setFocusGoal] = useState(profile.focusGoal);

  useEffect(() => {
    if (!isOpen) return;
    setName(profile.name);
    setFocusGoal(profile.focusGoal);
  }, [isOpen, profile]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const completed = tasks.filter((t) => t.completed).length;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      name: name.trim().slice(0, 32) || 'Creator',
      focusGoal: focusGoal.trim().slice(0, 60) || 'Build steady momentum',
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="modal-overlay modal-overlay--center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="profile-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            className="glass-modal-panel"
            style={{ maxWidth: 430, borderRadius: 28, padding: 24 }}
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 14 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
          >
            <div className="card-header-row">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className="explore-circle-icon" style={{ width: 38, height: 38 }}>
                  <User size={17} aria-hidden="true" />
                </span>
                <div>
                  <h2 id="profile-modal-title" style={{ margin: 0, fontSize: '1.15rem' }}>
                    Workspace Profile
                  </h2>
                  <p className="screen-subtext" style={{ margin: 0 }}>
                    {completed} completed · {tasks.length} total tasks
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={onClose}
                aria-label="Close profile"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
            >
              <FloatingInput
                id="profile-name-input"
                label="Display Name"
                maxLength={32}
                value={name}
                onChange={setName}
              />

              <FloatingInput
                id="profile-goal-input"
                label="Personal Focus Motto"
                maxLength={60}
                value={focusGoal}
                onChange={setFocusGoal}
              />

              <div className="modal-actions-grid">
                <LiquidMetalButton variant="obsidian" onClick={onClose}>
                  Cancel
                </LiquidMetalButton>
                <LiquidMetalButton type="submit" variant="lime">
                  Save Profile
                </LiquidMetalButton>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

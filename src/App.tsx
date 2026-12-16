import { AnimatePresence, MotionConfig, motion, useMotionValue, useSpring } from 'framer-motion';
import { X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ConfirmDialog } from './components/ConfirmDialog';
import { ExploreScreen } from './components/ExploreScreen';
import { FloatingNav } from './components/FloatingNav';
import { NotificationsModal, ProfileModal } from './components/HeaderModals';
import { HomeScreen } from './components/HomeScreen';
import { InsightsScreen } from './components/InsightsScreen';
import { LiquidMetalButton } from './components/LiquidMetalButton';
import { QuickCaptureModal } from './components/QuickCaptureModal';
import { TasksScreen } from './components/TasksScreen';
import { Priority, ScreenId, Task, TaskFilter, UserProfile } from './types/task';
import {
  loadFilter,
  loadProfile,
  loadTasks,
  saveFilter,
  saveProfile,
  saveTasks,
} from './utils/storage';

const UNDO_DURATION_MS = 5000;

function generateId(): string {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') {
    return window.crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [filter, setFilter] = useState<TaskFilter>(() => loadFilter());
  const [profile, setProfile] = useState<UserProfile>(() => loadProfile());
  const [activeScreen, setActiveScreen] = useState<ScreenId>('home');

  // Quick Capture modal state
  const [isCaptureOpen, setIsCaptureOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [presetTitle, setPresetTitle] = useState('');
  const [presetPriority, setPresetPriority] = useState<Priority>('Medium');

  // Secondary modals
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // 5-second Undo Toast
  const [pendingUndo, setPendingUndo] = useState<{ task: Task; index: number } | null>(null);
  const [undoToastKey, setUndoToastKey] = useState(0);
  const undoTimerRef = useRef<number | null>(null);

  // Accessibility live announcement
  const [announcement, setAnnouncement] = useState('');

  // Subtle ambient background light parallax
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const parallaxX = useSpring(pointerX, { stiffness: 40, damping: 20 });
  const parallaxY = useSpring(pointerY, { stiffness: 40, damping: 20 });

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const rx = e.clientX / Math.max(window.innerWidth, 1) - 0.5;
      const ry = e.clientY / Math.max(window.innerHeight, 1) - 0.5;
      pointerX.set(rx * 28);
      pointerY.set(ry * 28);
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [pointerX, pointerY]);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    saveFilter(filter);
  }, [filter]);

  useEffect(() => {
    saveProfile(profile);
  }, [profile]);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current !== null) {
        window.clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  const announce = useCallback((message: string) => {
    setAnnouncement('');
    window.setTimeout(() => setAnnouncement(message), 20);
  }, []);

  const openQuickCaptureAdd = useCallback(() => {
    setEditingTask(null);
    setPresetTitle('');
    setPresetPriority('Medium');
    setIsCaptureOpen(true);
  }, []);

  const openQuickCaptureEdit = useCallback((task: Task) => {
    setEditingTask(task);
    setPresetTitle('');
    setPresetPriority(task.priority);
    setIsCaptureOpen(true);
  }, []);

  const openQuickCapturePreset = useCallback((title: string, priority: Priority) => {
    setEditingTask(null);
    setPresetTitle(title);
    setPresetPriority(priority);
    setIsCaptureOpen(true);
  }, []);

  const handleSaveCapture = useCallback(
    (data: { title: string; priority: Priority; dueDate: string | null }) => {
      if (editingTask) {
        setTasks((prev) =>
          prev.map((item) =>
            item.id === editingTask.id
              ? { ...item, title: data.title, priority: data.priority, dueDate: data.dueDate }
              : item
          )
        );
        announce(`Task updated: ${data.title}`);
      } else {
        setTasks((prev) => {
          const topCreated = prev.length > 0 ? prev[0].createdAt : 0;
          const newTask: Task = {
            id: generateId(),
            title: data.title,
            completed: false,
            priority: data.priority,
            dueDate: data.dueDate,
            createdAt: Math.max(Date.now(), topCreated + 1),
            completedAt: null,
          };
          return [newTask, ...prev];
        });
        announce(`Task added: ${data.title}`);
      }

      setIsCaptureOpen(false);
      setEditingTask(null);
    },
    [editingTask, announce]
  );

  const handleQuickAddTask = useCallback(
    (title: string) => {
      setTasks((prev) => {
        const topCreated = prev.length > 0 ? prev[0].createdAt : 0;
        const newTask: Task = {
          id: generateId(),
          title,
          completed: false,
          priority: 'Medium',
          dueDate: null,
          createdAt: Math.max(Date.now(), topCreated + 1),
          completedAt: null,
        };
        return [newTask, ...prev];
      });
      announce(`Task added: ${title}`);
    },
    [announce]
  );

  const handleToggleTask = useCallback(
    (id: string) => {
      setTasks((prev) =>
        prev.map((task) => {
          if (task.id !== id) return task;
          const nextCompleted = !task.completed;
          announce(
            nextCompleted ? `Task completed: ${task.title}` : `Task marked active: ${task.title}`
          );
          return {
            ...task,
            completed: nextCompleted,
            completedAt: nextCompleted ? Date.now() : null,
          };
        })
      );
    },
    [announce]
  );

  const dismissUndoToast = useCallback(() => {
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
    setPendingUndo(null);
  }, []);

  const handleDeleteTask = useCallback(
    (id: string) => {
      setTasks((prev) => {
        const index = prev.findIndex((t) => t.id === id);
        if (index === -1) return prev;
        const removed = prev[index];

        if (undoTimerRef.current !== null) {
          window.clearTimeout(undoTimerRef.current);
        }
        setPendingUndo({ task: removed, index });
        setUndoToastKey((k) => k + 1);
        undoTimerRef.current = window.setTimeout(() => {
          setPendingUndo(null);
          undoTimerRef.current = null;
        }, UNDO_DURATION_MS);

        announce(`Deleted "${removed.title}".`);
        return prev.filter((t) => t.id !== id);
      });
    },
    [announce]
  );

  const handleUndoDelete = useCallback(() => {
    if (!pendingUndo) return;
    const { task, index } = pendingUndo;
    setTasks((prev) => {
      const next = [...prev];
      next.splice(Math.min(index, next.length), 0, task);
      return next;
    });
    dismissUndoToast();
    announce(`Restored task: ${task.title}`);
  }, [pendingUndo, dismissUndoToast, announce]);

  const handleConfirmClearCompleted = useCallback(() => {
    setTasks((prev) => prev.filter((t) => !t.completed));
    if (pendingUndo?.task.completed) {
      dismissUndoToast();
    }
    setIsConfirmOpen(false);
    announce('Cleared completed tasks.');
  }, [pendingUndo, dismissUndoToast, announce]);

  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <MotionConfig reducedMotion="user">
      <div className="app-stage">
        {/* Screen-reader live region */}
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {announcement}
        </div>

        {/* Ambient Cobalt & Lime Atmospheric Lighting */}
        <div className="ambient-backdrop" aria-hidden="true">
          <motion.div className="ambient-cobalt-bloom" style={{ x: parallaxX, y: parallaxY }} />
          <motion.div
            className="ambient-cobalt-orbit"
            animate={{ scale: [1, 1.09, 1], opacity: [0.8, 1, 0.8] }}
            transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="ambient-lime-whisper"
            animate={{ y: [0, -18, 0] }}
            transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="floating-halo floating-halo--top"
            animate={{ y: [0, -14, 0], rotate: [0, 10, 0] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.div
            className="floating-halo floating-halo--bottom"
            animate={{ y: [0, 12, 0], rotate: [0, -8, 0] }}
            transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>

        {/* Centered Responsive Container */}
        <main className="app-shell">
          <AnimatePresence mode="wait">
            {activeScreen === 'home' && (
              <HomeScreen
                key="home"
                tasks={tasks}
                profile={profile}
                onToggleTask={handleToggleTask}
                onEditTask={openQuickCaptureEdit}
                onDeleteTask={handleDeleteTask}
                onOpenCapture={openQuickCaptureAdd}
                onNavigate={setActiveScreen}
                onOpenNotifications={() => setIsNotificationsOpen(true)}
                onOpenProfile={() => setIsProfileOpen(true)}
              />
            )}

            {activeScreen === 'explore' && (
              <ExploreScreen key="explore" onPrefillCapture={openQuickCapturePreset} />
            )}

            {activeScreen === 'insights' && <InsightsScreen key="insights" tasks={tasks} />}

            {activeScreen === 'tasks' && (
              <TasksScreen
                key="tasks"
                tasks={tasks}
                filter={filter}
                onChangeFilter={setFilter}
                onQuickAddTask={handleQuickAddTask}
                onToggleTask={handleToggleTask}
                onEditTask={openQuickCaptureEdit}
                onDeleteTask={handleDeleteTask}
                onRequestClearCompleted={() => setIsConfirmOpen(true)}
                onOpenCapture={openQuickCaptureAdd}
              />
            )}
          </AnimatePresence>
        </main>

        {/* Persistent Floating Bottom Navigation Dock */}
        <FloatingNav
          activeScreen={activeScreen}
          onSelectScreen={setActiveScreen}
          onOpenQuickCapture={openQuickCaptureAdd}
        />

        {/* Quick Capture Floating Glass Modal */}
        <QuickCaptureModal
          isOpen={isCaptureOpen}
          editingTask={editingTask}
          presetTitle={presetTitle}
          presetPriority={presetPriority}
          onClose={() => {
            setIsCaptureOpen(false);
            setEditingTask(null);
          }}
          onSave={handleSaveCapture}
        />

        {/* Clear Completed Confirmation Modal */}
        <ConfirmDialog
          isOpen={isConfirmOpen}
          completedCount={completedCount}
          onCancel={() => setIsConfirmOpen(false)}
          onConfirm={handleConfirmClearCompleted}
        />

        {/* Floating Circular Header Modals (Reminders & Profile) */}
        <NotificationsModal
          isOpen={isNotificationsOpen}
          tasks={tasks}
          onClose={() => setIsNotificationsOpen(false)}
          onToggleTask={handleToggleTask}
          onGoToTasks={() => setActiveScreen('tasks')}
        />

        <ProfileModal
          isOpen={isProfileOpen}
          profile={profile}
          tasks={tasks}
          onClose={() => setIsProfileOpen(false)}
          onSaveProfile={(next) => {
            setProfile(next);
            announce('Workspace profile saved.');
          }}
        />

        {/* 5-Second Undo Toast */}
        <AnimatePresence>
          {pendingUndo && (
            <motion.div
              key={undoToastKey}
              className="undo-toast"
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 18, x: '-50%' }}
              animate={{ opacity: 1, y: 0, x: '-50%' }}
              exit={{ opacity: 0, y: 14, x: '-50%' }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              <span className="undo-toast-msg">
                Deleted &ldquo;
                {pendingUndo.task.title.length > 26
                  ? `${pendingUndo.task.title.slice(0, 26)}…`
                  : pendingUndo.task.title}
                &rdquo;
              </span>
              <div className="undo-toast-actions">
                <LiquidMetalButton
                  variant="lime"
                  className="liquid-btn--compact"
                  onClick={handleUndoDelete}
                >
                  Undo
                </LiquidMetalButton>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={dismissUndoToast}
                  aria-label="Dismiss notification"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>
              <motion.div
                className="undo-bar-line"
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: UNDO_DURATION_MS / 1000, ease: 'linear' }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

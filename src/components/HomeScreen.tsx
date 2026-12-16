import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Bell, Plus, User } from 'lucide-react';
import { ScreenId, Task, UserProfile } from '../types/task';
import { getTodayDateString } from '../utils/storage';
import { CircularProgress } from './CircularProgress';
import { LiquidGlassCard } from './LiquidGlassCard';
import { LiquidMetalButton } from './LiquidMetalButton';
import { TaskCard } from './TaskCard';

interface HomeScreenProps {
  tasks: Task[];
  profile: UserProfile;
  onToggleTask: (id: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onOpenCapture: () => void;
  onNavigate: (screen: ScreenId) => void;
  onOpenNotifications: () => void;
  onOpenProfile: () => void;
}

/**
 * Futuristic Liquid Metal & Glass Home Screen:
 * - Clean 3-part header (Wordmark, Reminders, Profile)
 * - Display greeting & tabular date
 * - Hero Liquid Glass card with Chrome Silver Liquid Metal Quick Capture CTA
 * - Liquid Progress Indicator & Today's Focus preview
 */
export function HomeScreen({
  tasks,
  profile,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  onOpenCapture,
  onNavigate,
  onOpenNotifications,
  onOpenProfile,
}: HomeScreenProps) {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const active = total - completed;
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

  const todayStr = getTodayDateString();
  const formattedDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date());

  const urgentCount = tasks.filter(
    (t) => !t.completed && (t.dueDate === todayStr || t.priority === 'High')
  ).length;

  const priorityOrder: Record<Task['priority'], number> = { High: 0, Medium: 1, Low: 2 };
  const focusTasks = [...tasks]
    .sort((a, b) => {
      if (a.completed !== b.completed) return Number(a.completed) - Number(b.completed);
      const aToday = a.dueDate === todayStr ? 0 : 1;
      const bToday = b.dueDate === todayStr ? 0 : 1;
      if (aToday !== bToday) return aToday - bToday;
      return priorityOrder[a.priority] - priorityOrder[b.priority] || b.createdAt - a.createdAt;
    })
    .slice(0, 3);

  const assistantGuidance =
    total === 0
      ? `Welcome, ${profile.name}. Capture one clear priority to spark your day.`
      : active === 0
        ? `Every task is complete, ${profile.name}. Take a breath or queue what is next.`
        : `${active} active ${active === 1 ? 'task' : 'tasks'} in motion — stay locked on your top priority.`;

  return (
    <motion.section
      key="home-screen"
      className="screen-stack"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      aria-label="Home"
    >
      {/* Top Bar: Clean Wordmark + Circular Metallic Controls */}
      <header className="home-top-bar">
        <div className="brand-lockup">
          <span className="brand-logo-orb" aria-hidden="true">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
              <path
                d="M5 12.5L9.5 17L19 7.5"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="brand-name">TASKFLOW</span>
        </div>

        <div className="header-circular-controls">
          <motion.button
            type="button"
            className="circle-glass-btn"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.92 }}
            onClick={onOpenNotifications}
            aria-label={
              urgentCount > 0
                ? `Open reminders (${urgentCount} priority or today items)`
                : 'Open reminders'
            }
          >
            <Bell size={18} aria-hidden="true" />
            {urgentCount > 0 && <span className="notif-badge" aria-hidden="true" />}
          </motion.button>

          <motion.button
            type="button"
            className="circle-glass-btn"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.92 }}
            onClick={onOpenProfile}
            aria-label="Open workspace profile"
          >
            <User size={18} aria-hidden="true" />
          </motion.button>
        </div>
      </header>

      {/* Date & Oversized Display Headline */}
      <div className="greeting-block">
        <motion.div
          className="date-kicker"
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          <time dateTime={todayStr}>{formattedDate}</time>
          <span aria-hidden="true">·</span>
          <span className="mono-metric">{percentage}% complete</span>
        </motion.div>

        <motion.h1
          className="oversized-greeting"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
        >
          Build deliberate daily momentum.
        </motion.h1>
      </div>

      {/* Hero Liquid Glass Card with Chrome Silver Liquid Metal CTA */}
      <LiquidGlassCard tone="cobalt" delay={0.08} className="hero-assistant-card">
        <div className="hero-assistant-row">
          <div className="hero-assistant-left">
            <motion.div
              className="hero-orb-badge"
              animate={{ scale: [1, 1.06, 1], rotate: [0, 12, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              aria-hidden="true"
            >
              <span className="hero-orb-glow" />
              <span className="hero-orb-core" />
            </motion.div>

            <div className="hero-assistant-copy">
              <h2 className="hero-assistant-title">Your day. Your momentum.</h2>
              <p className="hero-assistant-sub">{assistantGuidance}</p>
            </div>
          </div>

          <LiquidMetalButton variant="chrome" onClick={onOpenCapture}>
            <Plus size={18} aria-hidden="true" />
            <span>Quick Capture</span>
          </LiquidMetalButton>
        </div>
      </LiquidGlassCard>

      {/* Layered Two-Column Bento: Liquid Progress Indicator + Today's Focus */}
      <div className="home-grid">
        <LiquidGlassCard
          tone="chrome"
          delay={0.12}
          className="daily-progress-card"
          ariaLabel="Daily progress"
        >
          <div className="card-header-row">
            <span className="kicker-label">Daily Progress</span>
            <span className="ratio-readout">
              {completed} / {total} tasks
            </span>
          </div>

          <div className="ring-layout">
            <CircularProgress percentage={percentage} size={154} strokeWidth={11} caption="Flow" />

            <div className="ring-metrics-stack">
              <div className="metric-hairline-row">
                <span className="glass-metric-name">Total</span>
                <strong className="glass-metric-num">{total}</strong>
              </div>
              <div className="metric-hairline-row">
                <span className="glass-metric-name">Active</span>
                <strong className="glass-metric-num">{active}</strong>
              </div>
              <div className="metric-hairline-row">
                <span className="glass-metric-name">Completed</span>
                <strong className="glass-metric-num glass-metric-num--lime">{completed}</strong>
              </div>
            </div>
          </div>

          <div className="linear-bar-track">
            <motion.div
              className="linear-bar-fill"
              initial={{ width: '0%' }}
              animate={{ width: `${percentage}%` }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>
        </LiquidGlassCard>

        <LiquidGlassCard
          tone="default"
          delay={0.16}
          className="todays-focus-card"
          ariaLabel="Today's focus"
        >
          <div className="card-header-row">
            <span className="kicker-label">Today&apos;s Focus</span>
            <button type="button" className="link-action" onClick={() => onNavigate('tasks')}>
              <span>All tasks</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </div>

          {focusTasks.length > 0 ? (
            <div className="focus-cards-stack">
              <AnimatePresence initial={false}>
                {focusTasks.map((task, idx) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    index={idx}
                    compact
                    subtleFloat
                    onToggle={onToggleTask}
                    onEdit={onEditTask}
                    onDelete={onDeleteTask}
                  />
                ))}
              </AnimatePresence>
            </div>
          ) : (
            <div className="empty-glass" style={{ padding: '24px 12px' }}>
              <p className="screen-subtext" style={{ margin: 0 }}>
                No focus tasks queued yet. Tap Quick Capture or + to create your first task.
              </p>
            </div>
          )}
        </LiquidGlassCard>
      </div>
    </motion.section>
  );
}

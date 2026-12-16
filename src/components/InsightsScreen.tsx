import { animate, motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { Priority, Task } from '../types/task';
import { getTodayDateString, toLocalDateString } from '../utils/storage';
import { CircularProgress } from './CircularProgress';
import { LiquidGlassCard } from './LiquidGlassCard';

interface InsightsScreenProps {
  tasks: Task[];
}

function AnimatedCounter({ value }: { value: number }) {
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const controls = animate(display, value, {
      duration: 0.45,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return <>{display}</>;
}

/**
 * Insights Screen displaying Liquid Progress visualization, tabular counters,
 * daily progress, and a 7-day weekly activity chart powered by real task data.
 */
export function InsightsScreen({ tasks }: InsightsScreenProps) {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const active = total - completed;
  const overallPercent = total === 0 ? 0 : Math.round((completed / total) * 100);

  const todayStr = getTodayDateString();
  const todayTasks = tasks.filter((t) => t.dueDate === todayStr || toLocalDateString(t.createdAt) === todayStr);
  const todayCompleted = todayTasks.filter((t) => t.completed).length;
  const dailyPercent =
    todayTasks.length === 0 ? 0 : Math.round((todayCompleted / todayTasks.length) * 100);

  const weeklyData = useMemo(() => {
    const now = new Date();
    const days: { dateKey: string; label: string; count: number; isToday: boolean }[] = [];

    for (let offset = 6; offset >= 0; offset -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
      const key = toLocalDateString(d.getTime());
      const label = new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(d).slice(0, 3);

      const count = tasks.filter((task) => {
        const createdDay = toLocalDateString(task.createdAt);
        const completedDay = task.completedAt ? toLocalDateString(task.completedAt) : null;
        return createdDay === key || task.dueDate === key || completedDay === key;
      }).length;

      days.push({
        dateKey: key,
        label,
        count,
        isToday: offset === 0,
      });
    }

    const maxCount = Math.max(1, ...days.map((item) => item.count));
    return { days, maxCount };
  }, [tasks]);

  const priorities: Priority[] = ['High', 'Medium', 'Low'];

  return (
    <motion.section
      key="insights-screen"
      className="screen-stack"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      aria-label="Insights"
    >
      <header className="screen-heading-row">
        <div>
          <h1 className="screen-heading">Insights</h1>
          <p className="screen-subtext">Live analytics derived from your persistent tasks</p>
        </div>
      </header>

      <div className="insights-layout">
        <LiquidGlassCard tone="cobalt" delay={0.05} className="insights-ring-panel">
          <span className="kicker-label">Completion Visualization</span>
          <CircularProgress
            percentage={overallPercent}
            size={192}
            strokeWidth={13}
            caption="Complete"
          />
          <p className="screen-subtext" style={{ margin: 0 }}>
            {total === 0
              ? 'Add tasks to measure your completion rate.'
              : `${completed} of ${total} tasks finished`}
          </p>
        </LiquidGlassCard>

        <div className="focus-cards-stack" style={{ gap: 16 }}>
          <div className="insights-counters">
            <LiquidGlassCard tone="chrome" delay={0.08} className="counter-glass-tile">
              <span className="counter-label">Total</span>
              <strong className="counter-num">
                <AnimatedCounter value={total} />
              </strong>
            </LiquidGlassCard>

            <LiquidGlassCard tone="default" delay={0.12} className="counter-glass-tile">
              <span className="counter-label">Active</span>
              <strong className="counter-num">
                <AnimatedCounter value={active} />
              </strong>
            </LiquidGlassCard>

            <LiquidGlassCard tone="lime" delay={0.16} className="counter-glass-tile">
              <span className="counter-label">Completed</span>
              <strong className="counter-num counter-num--lime">
                <AnimatedCounter value={completed} />
              </strong>
            </LiquidGlassCard>
          </div>

          <LiquidGlassCard tone="default" delay={0.14} className="weekly-chart-panel">
            <div className="card-header-row">
              <span className="kicker-label">Daily Progress</span>
              <span className="ratio-readout">{dailyPercent}%</span>
            </div>
            <p className="screen-subtext" style={{ margin: 0 }}>
              {todayTasks.length === 0
                ? 'No tasks logged or due today yet.'
                : `${todayCompleted} of ${todayTasks.length} tasks active today completed`}
            </p>
            <div className="linear-bar-track">
              <motion.div
                className="linear-bar-fill"
                initial={{ width: '0%' }}
                animate={{ width: `${dailyPercent}%` }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
          </LiquidGlassCard>

          <LiquidGlassCard tone="chrome" delay={0.2} className="weekly-chart-panel">
            <div className="card-header-row">
              <span className="kicker-label">Weekly Activity</span>
              <span className="screen-subtext" style={{ margin: 0 }}>
                Last 7 days
              </span>
            </div>

            <div className="weekly-bars" role="img" aria-label="7-day task activity chart">
              {weeklyData.days.map((day) => {
                const heightPct =
                  day.count === 0 ? 6 : Math.max(16, Math.round((day.count / weeklyData.maxCount) * 100));
                return (
                  <div key={day.dateKey} className="weekly-col">
                    <span className="weekly-count-num">{day.count}</span>
                    <div className="weekly-bar-track">
                      <motion.div
                        className={`weekly-bar-fill ${day.isToday ? 'is-today' : ''}`}
                        initial={{ height: '0%' }}
                        animate={{ height: `${heightPct}%` }}
                        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                      />
                    </div>
                    <span className={`weekly-day-label ${day.isToday ? 'is-today' : ''}`}>
                      {day.label}
                    </span>
                  </div>
                );
              })}
            </div>

            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', paddingTop: 4 }}>
              {priorities.map((p) => {
                const count = tasks.filter((t) => t.priority === p).length;
                return (
                  <span key={p} className="task-meta-line">
                    <span className={`priority-orb priority-orb--${p}`} aria-hidden="true" />
                    <span>
                      {p}: {count}
                    </span>
                  </span>
                );
              })}
            </div>
          </LiquidGlassCard>
        </div>
      </div>
    </motion.section>
  );
}

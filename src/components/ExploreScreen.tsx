import { motion } from 'framer-motion';
import { Clock, Compass, Flame, Plus, RefreshCw, Zap } from 'lucide-react';
import { useState } from 'react';
import { Priority } from '../types/task';
import { LiquidGlassCard } from './LiquidGlassCard';
import { LiquidMetalButton } from './LiquidMetalButton';

interface ExploreScreenProps {
  onPrefillCapture: (title: string, priority: Priority) => void;
}

const DAILY_QUOTES = [
  'Momentum belongs to those who finish one meaningful priority before checking the noise.',
  'Great days are designed in small, deliberate blocks of uninterrupted focus.',
  'Action creates clarity; start with the smallest step on your most important task.',
  'Consistency beats intensity. Protect your daily cadence one completed card at a time.',
];

interface ExploreCard {
  id: string;
  tag: 'Focus Recommendation' | 'Productivity Tip';
  title: string;
  body: string;
  presetTitle: string;
  priority: Priority;
  icon: 'flame' | 'clock' | 'zap' | 'compass';
}

const EXPLORE_CARDS: ExploreCard[] = [
  {
    id: 'explore-mit',
    tag: 'Focus Recommendation',
    title: 'Lock Your Anchor Task',
    body: 'Choose one high-impact task that makes today feel accomplished the moment it is done.',
    presetTitle: 'Finish my #1 anchor priority for today',
    priority: 'High',
    icon: 'flame',
  },
  {
    id: 'explore-sprint',
    tag: 'Productivity Tip',
    title: '25-Minute Deep Sprint',
    body: 'Set a focused timer, silence distractions, and push one task across the finish line.',
    presetTitle: 'Run a 25-minute deep focus sprint',
    priority: 'High',
    icon: 'clock',
  },
  {
    id: 'explore-quickwin',
    tag: 'Productivity Tip',
    title: 'Two-Minute Reset',
    body: 'Clear a quick administrative item immediately to unlock mental bandwidth.',
    presetTitle: 'Clear one quick 2-minute task',
    priority: 'Low',
    icon: 'zap',
  },
  {
    id: 'explore-review',
    tag: 'Focus Recommendation',
    title: 'Tomorrow’s Launchpad',
    body: 'Queue one clear Medium or High priority for tomorrow before ending your day.',
    presetTitle: 'Review active queue and set tomorrow’s top task',
    priority: 'Medium',
    icon: 'compass',
  },
];

function renderExploreIcon(kind: ExploreCard['icon']) {
  if (kind === 'flame') return <Flame size={19} aria-hidden="true" />;
  if (kind === 'clock') return <Clock size={19} aria-hidden="true" />;
  if (kind === 'zap') return <Zap size={19} aria-hidden="true" />;
  return <Compass size={19} aria-hidden="true" />;
}

/**
 * Explore Screen featuring Liquid Glass cards and Liquid Metal CTA controls.
 */
export function ExploreScreen({ onPrefillCapture }: ExploreScreenProps) {
  const initialIdx = new Date().getDate() % DAILY_QUOTES.length;
  const [quoteIdx, setQuoteIdx] = useState(initialIdx);

  return (
    <motion.section
      key="explore-screen"
      className="screen-stack"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      aria-label="Explore"
    >
      <header className="screen-heading-row">
        <div>
          <h1 className="screen-heading">Explore</h1>
          <p className="screen-subtext">Daily motivation, focus methods, and curated habits</p>
        </div>
      </header>

      <LiquidGlassCard tone="cobalt" delay={0.05} className="explore-quote-panel">
        <div className="card-header-row">
          <span className="kicker-label">Daily Motivational Message</span>
          <LiquidMetalButton
            variant="obsidian"
            className="liquid-btn--compact"
            onClick={() => setQuoteIdx((prev) => (prev + 1) % DAILY_QUOTES.length)}
          >
            <RefreshCw size={15} aria-hidden="true" />
            <span>Next Prompt</span>
          </LiquidMetalButton>
        </div>

        <motion.p
          key={quoteIdx}
          className="editorial-quote"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          &ldquo;{DAILY_QUOTES[quoteIdx]}&rdquo;
        </motion.p>
      </LiquidGlassCard>

      <div className="explore-grid">
        {EXPLORE_CARDS.map((item, idx) => (
          <LiquidGlassCard
            key={item.id}
            tone={idx % 2 === 0 ? 'chrome' : 'default'}
            float
            hoverLift
            floatDuration={5 + idx * 0.65}
            delay={0.08 + idx * 0.05}
            className="explore-card"
          >
            <div className="explore-card-top">
              <span className="explore-circle-icon">{renderExploreIcon(item.icon)}</span>
              <div>
                <span className="kicker-label">{item.tag}</span>
                <h2 className="explore-card-title">{item.title}</h2>
                <p className="explore-card-body">{item.body}</p>
              </div>
            </div>

            <LiquidMetalButton
              variant="cobalt"
              onClick={() => onPrefillCapture(item.presetTitle, item.priority)}
            >
              <Plus size={16} aria-hidden="true" />
              <span>Add to Tasks</span>
            </LiquidMetalButton>
          </LiquidGlassCard>
        ))}
      </div>
    </motion.section>
  );
}

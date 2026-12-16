import { motion } from 'framer-motion';
import { BarChart3, CheckSquare, Compass, Home } from 'lucide-react';
import { ScreenId } from '../types/task';
import { MagneticFab } from './MagneticFab';

interface FloatingNavProps {
  activeScreen: ScreenId;
  onSelectScreen: (screen: ScreenId) => void;
  onOpenQuickCapture: () => void;
}

/**
 * 2. Floating Glass Navigation:
 * Detached floating pill-shaped dark glass dock with Chrome Silver specular edge,
 * spring-animated active indicator, glowing icons, and center Magnetic FAB.
 */
export function FloatingNav({
  activeScreen,
  onSelectScreen,
  onOpenQuickCapture,
}: FloatingNavProps) {
  const renderTab = (id: ScreenId, label: string, Icon: typeof Home) => {
    const isActive = activeScreen === id;
    return (
      <motion.button
        key={id}
        type="button"
        role="tab"
        aria-selected={isActive}
        className={`dock-tab-btn ${isActive ? 'is-active' : ''}`}
        onClick={() => onSelectScreen(id)}
        whileTap={{ scale: 0.92 }}
      >
        {isActive && (
          <motion.span
            layoutId="dock-active-glow"
            className="dock-active-glow"
            transition={{ type: 'spring', stiffness: 440, damping: 30 }}
          />
        )}
        <motion.span
          animate={{ scale: isActive ? 1.12 : 1, y: isActive ? -1 : 0 }}
          transition={{ type: 'spring', stiffness: 420, damping: 24 }}
          style={{ display: 'inline-flex' }}
        >
          <Icon size={20} strokeWidth={2.1} aria-hidden="true" />
        </motion.span>
        <span className="dock-tab-label">{label}</span>
      </motion.button>
    );
  };

  return (
    <div className="dock-anchor">
      <nav className="floating-dock" aria-label="Primary navigation" role="tablist">
        {renderTab('home', 'Home', Home)}
        {renderTab('explore', 'Explore', Compass)}

        <MagneticFab onClick={onOpenQuickCapture} />

        {renderTab('insights', 'Insights', BarChart3)}
        {renderTab('tasks', 'Tasks', CheckSquare)}
      </nav>
    </div>
  );
}

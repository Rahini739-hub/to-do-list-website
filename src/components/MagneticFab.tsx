import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { Plus } from 'lucide-react';
import { MouseEvent, useRef } from 'react';

interface MagneticFabProps {
  onClick: () => void;
  ariaLabel?: string;
  className?: string;
}

/**
 * 4. Magnetic Floating Action Button:
 * Circular 3D Chrome Silver & Acid Lime metallic action button with real
 * pointer-reactive magnetic attraction, rotating reflection, and spring press.
 */
export function MagneticFab({
  onClick,
  ariaLabel = 'Open Quick Capture to add a task',
  className = '',
}: MagneticFabProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const magX = useSpring(rawX, { stiffness: 320, damping: 20, mass: 0.4 });
  const magY = useSpring(rawY, { stiffness: 320, damping: 20, mass: 0.4 });

  const handleMouseMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (prefersReducedMotion || !buttonRef.current) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    rawX.set(Math.max(-9, Math.min(9, dx * 0.28)));
    rawY.set(Math.max(-9, Math.min(9, dy * 0.28)));
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      className="magnetic-fab-wrap"
      animate={prefersReducedMotion ? undefined : { y: [-16, -20, -16] }}
      initial={{ y: -16 }}
      transition={{
        y: { duration: 4.2, repeat: Infinity, ease: 'easeInOut' },
      }}
    >
      <motion.button
        ref={buttonRef}
        type="button"
        style={{ x: magX, y: magY }}
        className={`dock-center-plus ${className}`.trim()}
        onClick={onClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        aria-label={ariaLabel}
        whileHover={{ scale: 1.09 }}
        whileTap={{ scale: 0.91 }}
        transition={{ type: 'spring', stiffness: 440, damping: 22 }}
      >
        <span className="magnetic-fab-halo" aria-hidden="true" />
        <span className="magnetic-fab-sheen" aria-hidden="true" />
        <Plus size={26} strokeWidth={2.5} aria-hidden="true" />
      </motion.button>
    </motion.div>
  );
}

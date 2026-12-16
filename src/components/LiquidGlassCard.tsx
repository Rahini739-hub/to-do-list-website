import { motion, useReducedMotion } from 'framer-motion';
import { MouseEvent, ReactNode, useRef } from 'react';

export type GlassTone = 'default' | 'cobalt' | 'chrome' | 'lime';

interface LiquidGlassCardProps {
  children: ReactNode;
  tone?: GlassTone;
  className?: string;
  float?: boolean;
  floatDuration?: number;
  delay?: number;
  hoverLift?: boolean;
  ariaLabel?: string;
}

/**
 * 3. Liquid Glass Card:
 * Multi-layered translucent dark glass surface with Chrome Silver specular edge,
 * pointer-reactive surface reflection, Cobalt/Lime rim lighting, and gentle floating motion.
 */
export function LiquidGlassCard({
  children,
  tone = 'default',
  className = '',
  float = false,
  floatDuration = 5.4,
  delay = 0,
  hoverLift = false,
  ariaLabel,
}: LiquidGlassCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100;
    const yPct = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100;
    cardRef.current.style.setProperty('--gx', `${xPct.toFixed(1)}%`);
    cardRef.current.style.setProperty('--gy', `${yPct.toFixed(1)}%`);
  };

  const toneClass = tone === 'default' ? '' : `liquid-glass-card--${tone}`;

  return (
    <motion.section
      ref={cardRef}
      aria-label={ariaLabel}
      onMouseMove={handleMouseMove}
      initial={{ opacity: 0, y: 14 }}
      animate={{
        opacity: 1,
        y: float && !prefersReducedMotion ? [0, -4, 0] : 0,
      }}
      whileHover={hoverLift ? { y: -4 } : undefined}
      transition={{
        opacity: { duration: 0.34, delay },
        y:
          float && !prefersReducedMotion
            ? { duration: floatDuration, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 0.34, delay, ease: [0.16, 1, 0.3, 1] },
      }}
      className={`glass-shell liquid-glass-card ${toneClass} ${className}`.trim()}
    >
      <span className="liquid-glass-reflection" aria-hidden="true" />
      <span className="liquid-glass-inner-rim" aria-hidden="true" />
      <div className="liquid-glass-content">{children}</div>
    </motion.section>
  );
}

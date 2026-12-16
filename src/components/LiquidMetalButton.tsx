import { motion } from 'framer-motion';
import { MouseEvent, ReactNode, useRef } from 'react';

export type LiquidVariant = 'chrome' | 'lime' | 'cobalt' | 'obsidian';

interface LiquidMetalButtonProps {
  children: ReactNode;
  variant?: LiquidVariant;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  className?: string;
  ariaLabel?: string;
  onClick?: () => void;
}

/**
 * 1. Liquid Metal Button:
 * 3D metallic surface with pointer-tracking glossy reflection, rotating conic
 * chrome/cobalt/lime bezel, moving diagonal light streak, and spring 3D press.
 */
export function LiquidMetalButton({
  children,
  variant = 'chrome',
  type = 'button',
  disabled = false,
  className = '',
  ariaLabel,
  onClick,
}: LiquidMetalButtonProps) {
  const btnRef = useRef<HTMLButtonElement>(null);

  const handleMouseMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (disabled || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100;
    const yPct = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100;
    btnRef.current.style.setProperty('--mx', `${xPct.toFixed(1)}%`);
    btnRef.current.style.setProperty('--my', `${yPct.toFixed(1)}%`);
  };

  const handleMouseLeave = () => {
    if (!btnRef.current) return;
    btnRef.current.style.setProperty('--mx', '50%');
    btnRef.current.style.setProperty('--my', '30%');
  };

  return (
    <motion.button
      ref={btnRef}
      type={type}
      disabled={disabled}
      aria-label={ariaLabel}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      whileHover={disabled ? undefined : { y: -2, scale: 1.018 }}
      whileTap={disabled ? undefined : { y: 2, scale: 0.965 }}
      transition={{ type: 'spring', stiffness: 460, damping: 24 }}
      className={`liquid-btn liquid-btn--${variant} ${className}`.trim()}
    >
      <span className="liquid-btn-rim" aria-hidden="true" />
      <span className="liquid-btn-specular" aria-hidden="true" />
      <span className="liquid-btn-shimmer" aria-hidden="true" />
      <span className="liquid-btn-content">{children}</span>
    </motion.button>
  );
}

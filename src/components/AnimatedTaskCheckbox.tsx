import { AnimatePresence, motion } from 'framer-motion';

interface AnimatedTaskCheckboxProps {
  checked: boolean;
  label: string;
  onToggle: () => void;
}

/**
 * 5. Animated Task Checkbox:
 * Custom interactive checkbox featuring Chrome Silver resting bezel,
 * Electric Cobalt hover halo, and a multi-stage Acid Lime liquid pop + checkmark stroke.
 */
export function AnimatedTaskCheckbox({
  checked,
  label,
  onToggle,
}: AnimatedTaskCheckboxProps) {
  return (
    <motion.button
      type="button"
      className={`task-check-btn ${checked ? 'is-checked' : ''}`}
      onClick={onToggle}
      whileTap={{ scale: 0.85 }}
      aria-pressed={checked}
      aria-label={label}
    >
      <motion.span
        className="task-check-ring"
        animate={checked ? { scale: [1, 1.24, 0.94, 1] } : { scale: 1 }}
        transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
      >
        <AnimatePresence initial={false}>
          {checked && (
            <motion.span
              key="check-ripple"
              className="task-check-ripple"
              initial={{ scale: 0.65, opacity: 0.95 }}
              animate={{ scale: 1.9, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            />
          )}
        </AnimatePresence>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <motion.path
            d="M5 12.5L9.5 17L19 7.5"
            stroke="#08090D"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={false}
            animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          />
        </svg>
      </motion.span>
    </motion.button>
  );
}

import { AnimatePresence, motion } from 'framer-motion';
import { Trash2 } from 'lucide-react';
import { useEffect } from 'react';
import { LiquidMetalButton } from './LiquidMetalButton';

interface ConfirmDialogProps {
  isOpen: boolean;
  completedCount: number;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDialog({
  isOpen,
  completedCount,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onCancel]);

  const noun = completedCount === 1 ? 'task' : 'tasks';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="modal-overlay modal-overlay--center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-clear-heading"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onCancel();
          }}
        >
          <motion.div
            className="glass-modal-panel"
            style={{ maxWidth: 420, borderRadius: 28, padding: 24 }}
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
              <div className="empty-circle" style={{ width: 44, height: 44, flexShrink: 0 }}>
                <Trash2 size={18} aria-hidden="true" />
              </div>
              <div>
                <h2
                  id="confirm-clear-heading"
                  style={{ margin: '0 0 6px', fontSize: '1.15rem', fontWeight: 700 }}
                >
                  Clear completed tasks?
                </h2>
                <p className="screen-subtext" style={{ margin: 0 }}>
                  This will remove {completedCount} completed {noun} from your list. Active tasks
                  remain untouched.
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <LiquidMetalButton variant="obsidian" onClick={onCancel}>
                Cancel
              </LiquidMetalButton>
              <LiquidMetalButton variant="cobalt" onClick={onConfirm}>
                Clear Completed
              </LiquidMetalButton>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

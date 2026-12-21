import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

// The one toy sheet every menu, filter and drawer uses.
export default function ToySheet({ open, onClose, title, subtitle, children, maxHeight = '82vh' }) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center">
          <motion.button
            type="button"
            aria-label="Close"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="absolute inset-0"
            style={{ background: 'rgba(10,6,16,0.62)' }}
          />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
            className="relative w-full max-w-md mx-auto"
            style={{
              maxHeight,
              background: 'var(--toy-panel)',
              borderTop: '3px solid var(--toy-outline)',
              borderLeft: '3px solid var(--toy-outline)',
              borderRight: '3px solid var(--toy-outline)',
              borderTopLeftRadius: 26,
              borderTopRightRadius: 26,
              boxShadow: '0 -8px 0 rgba(10,6,16,0.35)',
              paddingBottom: 'calc(env(safe-area-inset-bottom) + 16px)',
            }}
          >
            <div className="flex items-center justify-between gap-2 px-4 pt-3 pb-2">
              <div className="min-w-0">
                {title && (
                  <h2 className="toy-font text-[15px] font-extrabold truncate" style={{ color: 'var(--toy-cream)' }}>
                    {title}
                  </h2>
                )}
                {subtitle && (
                  <p className="text-[11px] truncate" style={{ color: 'var(--toy-ink-soft)' }}>{subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="toy-press w-10 h-10 shrink-0 flex items-center justify-center no-tap-highlight"
                style={{ background: 'var(--toy-cream)', border: '2.5px solid var(--toy-outline)', borderRadius: 999, boxShadow: '0 3px 0 var(--toy-outline)' }}
              >
                <X className="w-4 h-4" style={{ color: '#1E1626' }} strokeWidth={3} />
              </button>
            </div>
            <div className="px-4 pb-2 overflow-y-auto scrollbar-hide" style={{ maxHeight: 'calc(82vh - 76px)' }}>
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
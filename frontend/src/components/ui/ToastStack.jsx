import { AnimatePresence, motion } from 'framer-motion';

export const ToastStack = ({ toasts }) => (
  <div className="fixed right-4 top-4 z-[90] flex max-w-sm flex-col gap-3">
    <AnimatePresence>
      {toasts.map((toast) => (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: -10, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.96 }}
          className={`glass-panel rounded-2xl px-4 py-3 text-sm ${
            toast.type === 'error' ? 'border-rose-400/60' : 'border-cyan-300/40'
          }`}
        >
          {toast.message}
        </motion.div>
      ))}
    </AnimatePresence>
  </div>
);

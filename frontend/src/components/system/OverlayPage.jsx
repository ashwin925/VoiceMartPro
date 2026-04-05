import { AnimatePresence, motion } from 'framer-motion';

export const OverlayPage = ({ open, title, subtitle, children }) => (
  <AnimatePresence>
    {open ? (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/75 px-4 py-10 backdrop-blur-xl"
      >
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.98 }}
          className="glass-panel-strong w-full max-w-4xl rounded-[2rem] p-6"
        >
          <div className="mb-5">
            <h2 className="font-display text-3xl font-semibold text-white">{title}</h2>
            {subtitle ? <p className="mt-2 text-sm text-slate-200">{subtitle}</p> : null}
          </div>
          {children}
        </motion.div>
      </motion.div>
    ) : null}
  </AnimatePresence>
);

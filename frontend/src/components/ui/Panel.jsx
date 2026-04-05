import { motion } from 'framer-motion';

export const Panel = ({ title, subtitle, children, actions }) => (
  <motion.section
    initial={{ opacity: 0, y: 18 }}
    animate={{ opacity: 1, y: 0 }}
    className="glass-panel rounded-[2rem] p-6"
  >
    <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div>
        <h2 className="font-display text-2xl font-semibold text-white">{title}</h2>
        {subtitle ? <p className="mt-2 max-w-2xl text-sm text-slate-200">{subtitle}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
    {children}
  </motion.section>
);

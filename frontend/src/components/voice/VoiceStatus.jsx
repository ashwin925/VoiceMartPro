import { motion } from 'framer-motion';

export const VoiceStatus = ({ currentMode, activePage, lastCommand, feedback, listening }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    className="glass-panel mb-6 grid gap-3 rounded-[2rem] px-5 py-4 text-sm text-slate-100 md:grid-cols-4"
  >
    <div>
      <div className="text-xs uppercase tracking-[0.24em] text-cyan-200">Mode</div>
      <div className="mt-1 font-semibold text-white">
        {currentMode === 'mode2' ? 'Mode 2 - Blind' : 'Mode 1 - Deaf'}
      </div>
    </div>
    <div>
      <div className="text-xs uppercase tracking-[0.24em] text-cyan-200">Active Page</div>
      <div className="mt-1 font-semibold capitalize text-white">{activePage.replace('-', ' ')}</div>
    </div>
    <div>
      <div className="text-xs uppercase tracking-[0.24em] text-cyan-200">Last Command</div>
      <div className="mt-1 font-semibold text-white">{lastCommand || 'Waiting'}</div>
    </div>
    <div>
      <div className="text-xs uppercase tracking-[0.24em] text-cyan-200">Voice Engine</div>
      <div className="mt-1 font-semibold text-white">{listening ? 'Listening' : 'Standby'}</div>
      <div className="mt-1 text-xs text-slate-300">{feedback}</div>
    </div>
  </motion.div>
);

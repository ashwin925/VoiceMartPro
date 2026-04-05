import { Mic, MicOff } from 'lucide-react';
import { motion } from 'framer-motion';

export const MicButton = ({ armed, onClick, className = '', compact = false }) => (
  <motion.button
    whileTap={{ scale: 0.94 }}
    whileHover={{ scale: 1.03 }}
    onClick={onClick}
    className={`rounded-full border shadow-2xl transition ${
      armed
        ? 'border-cyan-300/70 bg-cyan-400/30 text-white'
        : 'border-white/15 bg-slate-900/70 text-slate-100'
    } ${compact ? 'p-3' : 'fixed bottom-6 right-6 z-40 p-5'} ${className}`}
    aria-label="Activate voice system"
  >
    {armed ? <Mic size={compact ? 18 : 24} /> : <MicOff size={compact ? 18 : 24} />}
  </motion.button>
);

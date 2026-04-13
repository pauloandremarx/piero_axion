import { AnimatePresence, motion } from 'framer-motion';
import type { BaseComponentProps } from '@/types/ui';
import { useLocation } from 'react-router-dom';

export default function PageTransition({ children }: BaseComponentProps) {
  const location = useLocation();

  return (
    <AnimatePresence initial={false} mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

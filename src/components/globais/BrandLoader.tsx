import { motion } from 'framer-motion';

interface BrandLoaderProps {
  fullscreen?: boolean;
}

export default function BrandLoader({ fullscreen = true }: BrandLoaderProps) {
  return (
    <div
      className={`${
        fullscreen ? 'fixed inset-0 z-[120]' : 'min-h-[60svh] w-full'
      } flex items-center justify-center bg-ivory`}
    >
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="flex flex-col items-center gap-4 text-center"
      >
        <div className="space-y-2">
          <p className="text-[10px] font-semibold uppercase tracking-[0.42em] text-tobacco/70">
            Piero Axiom
          </p>
          <h1 className="font-display text-4xl tracking-[0.18em] text-noir tablet:text-5xl">
            PIERO AXIOM
          </h1>
        </div>
        <div className="relative h-px w-28 overflow-hidden bg-noir/10">
          <motion.span
            initial={{ x: '-110%' }}
            animate={{ x: '110%' }}
            transition={{ repeat: Infinity, duration: 1.25, ease: 'easeInOut' }}
            className="absolute inset-y-0 left-0 w-1/2 bg-tobacco/55"
          />
        </div>
      </motion.div>
    </div>
  );
}

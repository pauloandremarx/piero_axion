import { motion } from 'framer-motion';
import { ArrowDownRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const mp4VideoUrl = `${import.meta.env.BASE_URL}mulher-banner.mp4`;
const webmVideoUrl = `${import.meta.env.BASE_URL}mulher-banner.webm`;
const fallbackImageUrl = `${import.meta.env.BASE_URL}img/mulher-banner-1.png`;

export default function HeroVideo() {
  return (
    <section className="w-full">
      <div className="hero-stage hero-stage-desktop relative overflow-hidden bg-noir">
        <video
          className="safari-video-fix absolute inset-0 h-full w-full object-cover"
          poster={fallbackImageUrl}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          disablePictureInPicture
        >
          <source src={mp4VideoUrl} type="video/mp4" />
          <source src={webmVideoUrl} type="video/webm" />
        </video>

        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(37,23,15,0.42)_0%,rgba(28,16,11,0.54)_45%,rgba(16,9,7,0.72)_100%)]" />

        <div className="absolute inset-0 flex items-center justify-center px-[1em]">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-4xl text-center text-ivory"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-sand/90">
              Piero Axiom
            </p>
            <h1 className="mt-4 font-display text-4xl leading-[0.92] tablet:text-6xl desktop:text-[5rem]">
              O essencial, sem ruído.
            </h1>
          </motion.div>
        </div>

        <div className="absolute inset-x-0 bottom-0 px-[1em] pb-5 tablet:pb-7 desktop:pb-9">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center justify-center gap-3 tablet:flex-row"
          >
            <Link
              to="/produtos"
              className="hero-action-surface inline-flex h-10 items-center justify-center gap-2 border border-white/20 bg-[rgba(255,255,255,0.08)] px-5 text-[10px] font-semibold uppercase tracking-[0.24em] text-ivory transition duration-300 hover:bg-[rgba(255,255,255,0.18)]"
            >
              Explorar coleção
              <ArrowDownRight className="h-4 w-4" />
            </Link>
            <Link
              to="/categoria/mulher"
              className="hero-action-surface inline-flex h-10 items-center justify-center gap-2 border border-white/20 bg-[rgba(14,10,8,0.18)] px-5 text-[10px] font-semibold uppercase tracking-[0.24em] text-ivory transition duration-300 hover:bg-[rgba(255,255,255,0.18)]"
            >
              Ver selecao
              <ArrowDownRight className="h-4 w-4" />
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

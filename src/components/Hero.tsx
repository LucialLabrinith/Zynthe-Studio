import React, { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  HelpCircle,
  SlidersHorizontal,
  Sun,
  Moon,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { StudioButton } from './StudioButton';

interface HeroProps {
  onExploreWork: () => void;
  onStartProject: () => void;
  onOpenFaq: () => void;
  onOpenPricing: () => void;
}

const HERO_VIDEO_DARK = '/assets/aistudio/gemini_generated_video_e4242287_3d2e32d9.mp4';
const HERO_VIDEO_BRIGHT = '/assets/aistudio/gemini_generated_video_d89bcf6c_8f14322c.mp4';
const MAX_VIDEO_RETRIES = 2;

interface PersistentVideoProps {
  src: string;
  isActive: boolean;
  label: string;
}

const PersistentLoopVideo: React.FC<PersistentVideoProps> = ({
  src,
  isActive,
  label,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const retryTimerRef = useRef<number | null>(null);
  const retryCountRef = useRef(0);
  const hasPlayedOnceRef = useRef(false);

  const ensurePlaying = (video: HTMLVideoElement | null) => {
    if (!video || !video.paused) return;
    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    video.playsInline = true;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Ignore transient autoplay promises rejected by browser power/policy rules
      });
    }
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isActive) {
      retryCountRef.current = 0;
      ensurePlaying(video);
    } else if (hasPlayedOnceRef.current) {
      video.pause();
    }

    const handleVisibility = () => {
      if (!document.hidden && isActive) {
        ensurePlaying(videoRef.current);
      }
    };

    const handleOnline = () => {
      if (isActive && videoRef.current && videoRef.current.error) {
        retryCountRef.current = 0;
        videoRef.current.load();
        ensurePlaying(videoRef.current);
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('online', handleOnline);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('online', handleOnline);
      if (retryTimerRef.current !== null) {
        window.clearTimeout(retryTimerRef.current);
        retryTimerRef.current = null;
      }
    };
  }, [isActive]);

  const handleEnded = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    if (!isActive) return;
    const v = e.currentTarget;
    v.currentTime = 0;
    ensurePlaying(v);
  };

  const handleError = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    if (!isActive || retryCountRef.current >= MAX_VIDEO_RETRIES) return;
    const v = e.currentTarget;
    if (retryTimerRef.current !== null) {
      window.clearTimeout(retryTimerRef.current);
    }
    const attempt = retryCountRef.current;
    retryCountRef.current += 1;
    const delayMs = attempt === 0 ? 4000 : 10000;
    retryTimerRef.current = window.setTimeout(() => {
      retryTimerRef.current = null;
      if (!document.hidden && isActive) {
        v.load();
        ensurePlaying(v);
      }
    }, delayMs);
  };

  return (
    <video
      ref={videoRef}
      src={src}
      autoPlay={isActive}
      loop
      muted
      playsInline
      preload={isActive ? 'metadata' : 'none'}
      aria-label={label}
      aria-hidden={!isActive}
      onPlaying={() => {
        hasPlayedOnceRef.current = true;
        retryCountRef.current = 0;
      }}
      onCanPlay={(e) => {
        if (isActive) ensurePlaying(e.currentTarget);
      }}
      onEnded={handleEnded}
      onError={handleError}
      className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-300 ${
        isActive ? 'opacity-100 z-[1]' : 'opacity-0 z-0 pointer-events-none'
      }`}
    />
  );
};

export const Hero: React.FC<HeroProps> = ({
  onExploreWork,
  onStartProject,
  onOpenFaq,
  onOpenPricing,
}) => {
  const { isDark, toggleTheme } = useTheme();
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      className={`relative pt-20 sm:pt-20 sm:min-h-[560px] lg:min-h-[640px] flex flex-col justify-center border-b transition-colors overflow-hidden isolate ${
        isDark
          ? 'bg-[#0b0c0e] border-[#1f2228] text-[#F3F1EC]'
          : 'bg-[#FAF8F5] border-[#E8E2D7] text-[#14171A]'
      }`}
    >
      {/* Architectural Gold Hairline Geometry on Left Written Canvas + Diagonal Trapezoid Seam */}
      <svg
        className="hidden sm:block absolute inset-0 w-full h-full pointer-events-none z-10"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <line
          x1="12"
          y1="0"
          x2="45"
          y2="100"
          stroke={isDark ? 'rgba(216,199,165,0.12)' : 'rgba(165,139,85,0.14)'}
          strokeWidth="0.12"
        />
        <line
          x1="0"
          y1="42"
          x2="52"
          y2="82"
          stroke={isDark ? 'rgba(216,199,165,0.10)' : 'rgba(165,139,85,0.12)'}
          strokeWidth="0.12"
        />
        <line
          x1="28"
          y1="0"
          x2="0"
          y2="34"
          stroke={isDark ? 'rgba(216,199,165,0.12)' : 'rgba(165,139,85,0.14)'}
          strokeWidth="0.12"
        />
        {/* Exact Geometric Match to w-[58%] + 22% left cut: top (54.76, 0) -> bottom (42, 100) */}
        <line
          x1="54.76"
          y1="0"
          x2="42"
          y2="100"
          stroke={isDark ? '#D8C7A5' : '#A58B55'}
          strokeWidth="0.28"
        />
      </svg>

      {/* Subtle Ambient Light Behind Left Editorial Headers */}
      <div
        className="absolute inset-0 pointer-events-none -z-10"
        style={{
          background: isDark
            ? 'radial-gradient(ellipse 55% 60% at 22% 45%, rgba(216,199,165,0.08), transparent 70%)'
            : 'radial-gradient(ellipse 60% 65% at 22% 45%, rgba(255,255,255,0.95), rgba(243,237,225,0.4) 60%, transparent 80%)',
        }}
        aria-hidden="true"
      />

      {/* LEFT SIDE: Headers, Copy & Actions Strictly on Left */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-6 pb-8 sm:py-12 md:py-14 lg:py-16 relative z-10">
        <div className="w-full sm:w-[42%] md:w-[41%] flex flex-col justify-center text-left">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-wrap items-center gap-2 text-[10.5px] sm:text-[11px] font-mono tracking-[0.24em] uppercase text-[#8C6E33] dark:text-[#D8C7A5] mb-3.5"
          >
            <span>DESIGN</span>
            <span aria-hidden="true">·</span>
            <span>DEVELOPMENT</span>
            <span aria-hidden="true">·</span>
            <span>AI INNOVATION</span>
          </motion.div>

          <h1 className="font-sans font-bold tracking-tight leading-[0.94] mb-4">
            <span className="block text-[2.45rem] sm:text-5xl md:text-6xl lg:text-[68px] text-[#9A7B3E] dark:text-[#D8C7A5]">
              ZYNTHE
            </span>
            <span
              className={`block text-[2.45rem] sm:text-5xl md:text-6xl lg:text-[68px] ${
                isDark ? 'text-[#FAF8F5]' : 'text-[#14171A]'
              }`}
            >
              STUDIO
            </span>
          </h1>

          <p
            className={`font-serif text-xl sm:text-2xl font-normal italic mb-3 ${
              isDark ? 'text-[#EAE6DC]' : 'text-[#2B2F36]'
            }`}
          >
            Create. Innovate. Evolve.
          </p>

          <p
            className={`font-sans text-sm sm:text-base font-light leading-relaxed mb-5 max-w-md ${
              isDark ? 'text-[#B4B7BF]' : 'text-[#4A505C]'
            }`}
          >
            Crafting bespoke websites, intelligent AI web apps, and iconic brand identities in Mumbai &amp; worldwide — formerly ArkAja Studio.
          </p>

          {/* Unboxed Rate Summary */}
          <div
            className={`flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs tracking-wide mb-7 pb-4 border-b max-w-md ${
              isDark ? 'text-[#9BA1AE] border-white/10' : 'text-[#555B66] border-[#14171A]/10'
            }`}
          >
            <span className="font-medium text-[#14171A] dark:text-[#FAF8F5]">Websites ₹10,000</span>
            <span aria-hidden="true">·</span>
            <span className="font-medium text-[#14171A] dark:text-[#FAF8F5]">Web Apps ₹15,000</span>
            <span aria-hidden="true">·</span>
            <span>Starter ₹2,499</span>
            <span aria-hidden="true">·</span>
            <span>48–72h Turnaround</span>
          </div>

          {/* Uniquely Shaped CTA Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <StudioButton
              type="button"
              shape="chamfer"
              variant="gold"
              onClick={onExploreWork}
            >
              <span>Explore Our Work</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </StudioButton>

            <StudioButton
              type="button"
              shape="arch"
              variant="primary"
              onClick={onStartProject}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Get Started</span>
            </StudioButton>

            <StudioButton
              type="button"
              shape="ticket"
              variant="outline"
              onClick={onOpenFaq}
            >
              <HelpCircle className="w-3.5 h-3.5 text-[#A58B55] dark:text-[#D8C7A5]" />
              <span>FAQ Page</span>
            </StudioButton>

            <StudioButton
              type="button"
              shape="wing"
              variant="outline"
              onClick={toggleTheme}
              title={isDark ? 'Switch to Bright Mode' : 'Switch to Dark Mode'}
            >
              {isDark ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#D8C7A5]" />
                  <span>Bright Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#8C6E33]" />
                  <span>Dark Mode</span>
                </>
              )}
            </StudioButton>

            <StudioButton
              type="button"
              shape="leaf"
              variant="ghost"
              onClick={onOpenPricing}
              className="underline underline-offset-4 decoration-[#C6A46A]/60"
            >
              <span>Rate Card</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </StudioButton>
          </div>
        </div>
      </div>

      {/* SINGLE PERSISTENT RIGHT/BOTTOM VIDEO TRAPEZOID (Always mounted, loops cleanly without rate spikes) */}
      <div
        className={`relative w-full h-[235px] sm:h-auto sm:absolute sm:inset-y-0 sm:right-0 sm:w-[58%] hero-trapezoid-right z-0 overflow-hidden border-t sm:border-t-0 ${
          isDark
            ? 'bg-[#0b0c0e] border-[#D8C7A5]/45'
            : 'bg-[#FAF8F5] border-[#A58B55]/45'
        }`}
      >
        <PersistentLoopVideo
          src={HERO_VIDEO_BRIGHT}
          isActive={!isDark}
          label="Zynthe Studio bright theme interactive interfaces video"
        />
        <PersistentLoopVideo
          src={HERO_VIDEO_DARK}
          isActive={isDark}
          label="Zynthe Studio dark theme interactive interfaces video"
        />
      </div>
    </section>
  );
};

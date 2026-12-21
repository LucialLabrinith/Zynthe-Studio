import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { BarChart3, Sparkles, Check, Globe } from 'lucide-react';

/**
 * Luminous Bright-Mode visual counterpart to the dark showcase video:
 * Floating 3D-tilted ivory tablets, mobile cards, spline metrics, and warm gold cubes
 * rendered on a sunlit alabaster & champagne studio canvas.
 */
export const BrightHeroShowcase: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      className="relative w-full h-full overflow-hidden bg-gradient-to-br from-[#FCFBF9] via-[#F3ECE0] to-[#E6DBC6] select-none"
      aria-label="Zynthe Studio bright showcase of floating responsive websites, web apps, and dashboards"
    >
      {/* Subtle Architectural Floor & Daylight Radial Glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 70% 60% at 62% 38%, rgba(255,255,255,0.92), rgba(216,199,165,0.22) 60%, transparent 85%)',
        }}
        aria-hidden="true"
      />

      {/* Subtle architectural perspective grid */}
      <div
        className="absolute inset-0 opacity-[0.22] pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(165,139,85,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(165,139,85,0.18) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
        aria-hidden="true"
      />

      {/* 3D Perspective Stage */}
      <div
        className="relative w-full h-full flex items-center justify-center p-6 sm:p-10"
        style={{ perspective: '1200px' }}
      >
        <div
          className="relative w-full max-w-[580px] h-[360px] sm:h-[430px]"
          style={{ transformStyle: 'preserve-3d', transform: 'rotateY(-14deg) rotateX(9deg)' }}
        >
          {/* 1. Primary Ivory Tablet Dashboard (Back Center-Right) */}
          <motion.div
            animate={
              prefersReducedMotion
                ? undefined
                : { y: [0, -8, 0], rotateZ: [-0.5, 0.5, -0.5] }
            }
            transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-6 right-4 sm:right-6 w-[76%] h-[68%] rounded-2xl bg-white/95 border border-[#C6A46A]/45 shadow-[0_30px_70px_-20px_rgba(110,88,45,0.24)] p-4 sm:p-5 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between border-b border-[#14171A]/8 pb-2.5">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-md bg-[#F6F0E4] border border-[#C6A46A]/40 flex items-center justify-center">
                  <BarChart3 className="w-3.5 h-3.5 text-[#8C6E33]" />
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#8C6E33] block">
                    STUDIO CONSOLE
                  </span>
                  <span className="text-xs font-semibold text-[#14171A]">
                    Growth &amp; Conversion Live
                  </span>
                </div>
              </div>
              <span className="font-serif text-lg sm:text-xl text-[#8C6E33] font-medium">
                96.4%
              </span>
            </div>

            {/* Warm Gold Spline Chart */}
            <div className="flex-1 flex items-center py-2">
              <svg viewBox="0 0 320 96" className="w-full h-full overflow-visible" aria-hidden="true">
                <defs>
                  <linearGradient id="brightChartFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#C6A46A" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#C6A46A" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0,78 C40,72 60,46 105,52 C145,58 175,26 225,30 C265,33 290,12 320,8 L320,96 L0,96 Z"
                  fill="url(#brightChartFill)"
                />
                <path
                  d="M0,78 C40,72 60,46 105,52 C145,58 175,26 225,30 C265,33 290,12 320,8"
                  fill="none"
                  stroke="#9A7B3E"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <circle cx="225" cy="30" r="4" fill="#14171A" stroke="#FAF8F5" strokeWidth="2" />
                <circle cx="320" cy="8" r="4.5" fill="#9A7B3E" stroke="#FFFFFF" strokeWidth="2" />
              </svg>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#14171A]/8 text-[10px] font-mono text-[#555B66]">
              <div>
                <span className="opacity-65 block">LAUNCH</span>
                <span className="font-semibold text-[#14171A]">48–72 hrs</span>
              </div>
              <div>
                <span className="opacity-65 block">WEBSITES</span>
                <span className="font-semibold text-[#14171A]">₹10,000</span>
              </div>
              <div>
                <span className="opacity-65 block">WEB APPS</span>
                <span className="font-semibold text-[#14171A]">₹15,000</span>
              </div>
            </div>
          </motion.div>

          {/* 2. Foreground Vertical Mobile Mockup (Bottom Right) */}
          <motion.div
            animate={
              prefersReducedMotion
                ? undefined
                : { y: [0, 9, 0] }
            }
            transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
            className="absolute bottom-2 right-0 sm:right-2 w-[38%] sm:w-[34%] h-[66%] rounded-2xl bg-[#FFFEFA] border-2 border-[#C6A46A]/60 shadow-[0_26px_55px_-16px_rgba(95,74,35,0.28)] p-3.5 flex flex-col justify-between z-10"
          >
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-mono tracking-[0.18em] uppercase text-[#8C6E33] font-semibold">
                MOBILE APP
              </span>
              <Globe className="w-3.5 h-3.5 text-[#8C6E33]" />
            </div>

            <div className="space-y-2 my-auto py-2">
              <div className="p-2.5 rounded-xl bg-[#FAF6EE] border border-[#C6A46A]/35">
                <span className="text-[9px] font-mono text-[#646A77] block">ORDER FLOW</span>
                <span className="font-serif text-sm font-medium text-[#14171A] block">
                  WhatsApp Checkout
                </span>
              </div>

              <div className="p-2.5 rounded-xl bg-[#FFFFFF] border border-[#14171A]/10 flex items-center justify-between">
                <span className="text-[10px] font-medium text-[#14171A]">AI Concierge</span>
                <Check className="w-3.5 h-3.5 text-[#8C6E33]" />
              </div>
            </div>

            <div className="btn-shape-chamfer bg-[#14171A] text-[#FAF8F5] text-center py-2 text-[9.5px] font-mono tracking-[0.16em] uppercase font-medium">
              LIVE SYSTEM
            </div>
          </motion.div>

          {/* 3. Floating Glassmorphic Card (Left Foreground) */}
          <motion.div
            animate={
              prefersReducedMotion
                ? undefined
                : { y: [0, -11, 0] }
            }
            transition={{ duration: 5.8, repeat: Infinity, ease: 'easeInOut', delay: 0.9 }}
            className="absolute bottom-8 left-4 sm:left-8 w-[44%] rounded-xl bg-white/90 backdrop-blur-md border border-[#C6A46A]/55 shadow-[0_22px_45px_-16px_rgba(120,96,52,0.25)] p-3.5 z-20"
          >
            <div className="flex items-center gap-2 mb-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#9A7B3E]" />
              <span className="text-[9.5px] font-mono uppercase tracking-[0.18em] text-[#8C6E33] font-semibold">
                BRAND &amp; IDENTITY
              </span>
            </div>
            <p className="font-serif text-base sm:text-lg text-[#14171A] leading-tight">
              Editorial Systems &amp; Custom UI
            </p>
            <div className="mt-2 pt-2 border-t border-[#14171A]/10 flex items-center justify-between text-[10px] font-mono text-[#555B66]">
              <span>Starter Kit</span>
              <span className="font-semibold text-[#8C6E33]">₹2,499+</span>
            </div>
          </motion.div>

          {/* 4. Floating Sunlit Brass Geometric Cubes */}
          <motion.div
            animate={
              prefersReducedMotion
                ? undefined
                : { y: [0, -12, 0], rotate: [12, 22, 12] }
            }
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-3 left-10 w-8 h-8 rounded-md bg-gradient-to-br from-[#EFE1C6] to-[#B69253] border border-white/80 shadow-lg"
            aria-hidden="true"
          />
          <motion.div
            animate={
              prefersReducedMotion
                ? undefined
                : { y: [0, 8, 0], rotate: [-15, -5, -15] }
            }
            transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay: 0.7 }}
            className="hidden sm:block absolute bottom-2 right-[41%] w-6 h-6 rounded bg-gradient-to-br from-[#F7EEDC] to-[#C6A46A] border border-white/80 shadow-md"
            aria-hidden="true"
          />
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowDown, ArrowUpRight, Sparkles, CheckCircle2, ShieldCheck, Mail, MessageCircle } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { DropWords } from './KineticPrimitives';

interface HeroProps {
  onExploreWork: () => void;
  onStartProject: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onExploreWork, onStartProject }) => {
  const { isDark } = useTheme();
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      className={`relative pt-36 pb-16 sm:pt-36 lg:pt-32 lg:pb-24 px-4 sm:px-6 lg:px-8 border-b transition-colors overflow-hidden isolate ${
        isDark
          ? 'bg-[#0b0c0e] border-[#1f2228] text-[#F3F1EC]'
          : 'bg-[#FAF8F5] border-[#E8E2D7] text-[#14171A]'
      }`}
    >
      {/* Fast, non-overlapping CSS radial ambient glow (zero blur filter cost) */}
      <div
        className="absolute inset-0 pointer-events-none -z-10"
        style={{
          background: isDark
            ? 'radial-gradient(ellipse 65% 45% at 70% 30%, rgba(216,199,165,0.08), transparent 70%)'
            : 'radial-gradient(ellipse 65% 45% at 70% 30%, rgba(198,164,106,0.14), transparent 70%)',
        }}
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto w-full relative z-10">
        {/* Combo Hero Grid: Editorial Statement on Left + Studio Dossier Card on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Main Editorial Headline & Value */}
          <div className="lg:col-span-7 text-left min-w-0">
            {/* Studio Eyebrow */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-3 mb-2 max-w-full"
            >
              <span className="w-5 sm:w-6 h-[1.5px] bg-[#C6A46A] shrink-0" />
              <span className="text-[10px] sm:text-[12px] tracking-[0.26em] sm:tracking-[0.32em] font-semibold text-[#8C6E33] dark:text-[#C6A46A] uppercase font-mono">
                ZYNTHE STUDIO · CREATE. INNOVATE. EVOLVE.
              </span>
              <span className="w-5 sm:w-6 h-[1.5px] bg-[#C6A46A] shrink-0 hidden sm:inline-block" />
            </motion.div>

            {/* Specialty Tagline */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.36, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="text-[11px] sm:text-[13px] font-mono tracking-wider sm:tracking-widest uppercase font-medium text-[#A58B55] dark:text-[#D8C7A5] mb-5"
            >
              Web Development · Custom Web Apps · Digital Storefronts · Brand Design · AI
            </motion.div>

            {/* Main Headline (LLM-Optimized & Entity-Explicit) */}
            <h1
              className={`font-serif text-3xl sm:text-5xl lg:text-6xl font-normal tracking-tight leading-[1.09] mb-6 text-balance ${
                isDark ? 'text-[#FAF8F5]' : 'text-[#14171A]'
              }`}
            >
              <DropWords
                text="Zynthe Studio: Custom Web Development, AI Web Apps & Brand Identity in Mumbai & Global"
                mode="drop"
                immediate
                delay={0.08}
                stagger={0.03}
              />
            </h1>

            {/* Quotable Authority Subtitle */}
            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.42, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className={`font-sans text-base sm:text-lg font-light tracking-wide mb-6 leading-relaxed max-w-2xl ${
                isDark ? 'text-[#B4B7BF]' : 'text-[#4A505C]'
              }`}
            >
              Zynthe Studio is a Mumbai-based digital and creative technology studio specializing in custom-coded websites, WhatsApp ordering web apps, and AI-assisted brand identities — offering rapid 48–72 hour turnarounds and transparent pricing starting from ₹2,499 for growing brands worldwide.
            </motion.p>

            {/* Core Deliverable Badges */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.38, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className={`inline-flex flex-wrap items-center gap-2 sm:gap-3 text-[11px] sm:text-[12px] tracking-[0.18em] uppercase font-medium mb-9 pb-4 border-b ${
                isDark
                  ? 'text-[#8E929A] border-[#20242B]'
                  : 'text-[#646A77] border-[#E8E2D7]'
              }`}
            >
              <span className="text-[#14171A] dark:text-[#FAF8F5] font-semibold">Web Development</span>
              <span className="text-[#D8C7A5]">•</span>
              <span className="text-[#14171A] dark:text-[#FAF8F5] font-semibold">Custom Web Apps</span>
              <span className="text-[#D8C7A5]">•</span>
              <span className="text-[#14171A] dark:text-[#FAF8F5] font-semibold">Digital Storefronts</span>
              <span className="text-[#D8C7A5]">•</span>
              <span className="text-[#14171A] dark:text-[#FAF8F5] font-semibold">Brand Design</span>
            </motion.div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
              <motion.button
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38, delay: 0.32, ease: [0.34, 1.32, 0.64, 1] }}
                whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                onClick={onStartProject}
                className="px-7 py-3.5 text-[12px] tracking-[0.22em] font-medium bg-[#14171A] text-[#FAF8F5] hover:bg-[#A58B55] dark:bg-[#FAF8F5] dark:text-[#0b0c0e] dark:hover:bg-[#D8C7A5] transition-colors duration-200 group flex items-center justify-center gap-2.5 shadow-md cursor-pointer whitespace-nowrap"
              >
                <span>START A PROJECT</span>
                <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </motion.button>

              <motion.a
                href="#enquire"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38, delay: 0.38, ease: [0.34, 1.32, 0.64, 1] }}
                whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('enquire')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className={`px-7 py-3.5 text-[12px] tracking-[0.22em] font-medium border transition-colors duration-200 group flex items-center justify-center gap-2 whitespace-nowrap ${
                  isDark
                    ? 'text-[#D8C7A5] border-[#D8C7A5]/60 hover:bg-[#D8C7A5] hover:text-[#0b0c0e] bg-[#121418]'
                    : 'text-[#8C723E] border-[#A58B55]/70 hover:bg-[#9E824C] hover:text-white bg-[#FFFFFF]'
                }`}
              >
                <span>BOOKINGS</span>
              </motion.a>

              <motion.button
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.38, delay: 0.44, ease: [0.34, 1.32, 0.64, 1] }}
                whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
                onClick={onExploreWork}
                className={`px-6 py-3.5 text-[12px] tracking-[0.22em] font-medium border transition-colors duration-200 group flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
                  isDark
                    ? 'text-[#FAF8F5] border-[#2A2E36] hover:border-[#D8C7A5] bg-[#121418] hover:bg-[#1a1d23]'
                    : 'text-[#14171A] border-[#D4CEBF] hover:border-[#A58B55] bg-[#FFFFFF] hover:bg-[#FAF7F2]'
                }`}
              >
                <span>EXPLORE WORK</span>
                <ArrowDown className="w-3.5 h-3.5 text-[#D8C7A5] group-hover:translate-y-0.5 transition-transform" />
              </motion.button>
            </div>
          </div>

          {/* Right Column: Studio Brand Dossier Card — clean drop-in, zero continuous overlap */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: -28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.52, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 min-w-0"
          >
            <div
              className={`p-6 sm:p-8 lg:p-9 border relative overflow-hidden transition-colors duration-300 ${
                isDark
                  ? 'bg-[#121418] border-[#2A2E37] text-[#FAF8F5] shadow-2xl'
                  : 'bg-[#FFFFFF] border-[#E8E2D5] text-[#14171A] shadow-[0_18px_42px_rgba(216,199,165,0.2)] ring-1 ring-[#D8C7A5]/35'
              }`}
            >
              {/* Subtle Gold Corner Accent */}
              <div
                className={`absolute top-0 right-0 w-24 h-24 rounded-bl-full pointer-events-none ${
                  isDark ? 'bg-[#D8C7A5]/10' : 'bg-[#D8C7A5]/20'
                }`}
              />

              {/* Dossier Header */}
              <div
                className={`flex flex-wrap items-center justify-between gap-3 pb-5 mb-5 border-b ${
                  isDark ? 'border-[#2A2E37]' : 'border-[#EFEAE1]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src="/zynthe-icon.png"
                    alt="Zynthe Studio"
                    width={40}
                    height={40}
                    className="object-contain rounded-lg shadow-sm shrink-0"
                  />
                  <div className="min-w-0">
                    <span
                      className={`font-serif text-lg tracking-[0.2em] font-semibold block leading-none ${
                        isDark ? 'text-[#FAF8F5]' : 'text-[#14171A]'
                      }`}
                    >
                      ZYNTHE
                    </span>
                    <span
                      className={`font-sans text-[7.5px] tracking-[0.14em] block leading-none mt-1 font-medium truncate ${
                        isDark ? 'text-[#C6A46A]' : 'text-[#8C6E33]'
                      }`}
                    >
                      WEB · BRANDING · AI · DIGITAL EXPERIENCES
                    </span>
                  </div>
                </div>

                <span
                  className={`text-[9.5px] tracking-widest uppercase font-mono font-semibold shrink-0 ${
                    isDark ? 'text-[#D8C7A5]' : 'text-[#8C723E]'
                  }`}
                >
                  COMMISSIONS OPEN
                </span>
              </div>

              {/* Dossier Bullet Highlights */}
              <div className="space-y-4 mb-6 text-xs font-light tracking-wide">
                <div className="flex items-start gap-3">
                  <ShieldCheck
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      isDark ? 'text-[#D8C7A5]' : 'text-[#A58B55]'
                    }`}
                  />
                  <div>
                    <span
                      className={`font-medium block ${
                        isDark ? 'text-[#FAF8F5]' : 'text-[#14171A]'
                      }`}
                    >
                      Custom-Coded Websites &amp; Ordering Apps
                    </span>
                    <span
                      className={`text-[11px] ${
                        isDark ? 'text-[#8E929A]' : 'text-[#5C6370]'
                      }`}
                    >
                      Interactive storefronts, WhatsApp ordering flows, booking apps &amp; brand systems.
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Sparkles
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      isDark ? 'text-[#D8C7A5]' : 'text-[#A58B55]'
                    }`}
                  />
                  <div>
                    <span
                      className={`font-medium block ${
                        isDark ? 'text-[#FAF8F5]' : 'text-[#14171A]'
                      }`}
                    >
                      Transparent Package Pricing
                    </span>
                    <span
                      className={`text-[11px] ${
                        isDark ? 'text-[#8E929A]' : 'text-[#5C6370]'
                      }`}
                    >
                      Starter ₹2,499 · Signature ₹4,999 · Websites from ₹10,000 · Web Apps from ₹15,000.
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      isDark ? 'text-[#D8C7A5]' : 'text-[#A58B55]'
                    }`}
                  />
                  <div>
                    <span
                      className={`font-medium block ${
                        isDark ? 'text-[#FAF8F5]' : 'text-[#14171A]'
                      }`}
                    >
                      Human Art Direction First
                    </span>
                    <span
                      className={`text-[11px] ${
                        isDark ? 'text-[#8E929A]' : 'text-[#5C6370]'
                      }`}
                    >
                      Zero generic AI slop. Tailored typography, palette fidelity &amp; pacing.
                    </span>
                  </div>
                </div>
              </div>

              {/* Direct Studio Email, WhatsApp, X & Location */}
              <div
                className={`pt-5 border-t space-y-3 text-[10px] tracking-widest font-mono ${
                  isDark
                    ? 'border-[#2A2E37] text-[#A6ABB6]'
                    : 'border-[#EFEAE1] text-[#5C6370]'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <a
                    href="mailto:zynthestudio@gmail.com"
                    className={`transition-colors flex items-center gap-1.5 break-all sm:break-normal ${
                      isDark
                        ? 'hover:text-[#D8C7A5] text-[#A6ABB6]'
                        : 'hover:text-[#A58B55] text-[#5C6370]'
                    }`}
                  >
                    <Mail
                      className={`w-3 h-3 shrink-0 ${
                        isDark ? 'text-[#D8C7A5]' : 'text-[#A58B55]'
                      }`}
                    />
                    <span>ZYNTHESTUDIO@GMAIL.COM</span>
                  </a>
                  <span
                    className={`shrink-0 ${isDark ? 'text-[#D8C7A5]' : 'text-[#A58B55]'}`}
                  >
                    MUMBAI, INDIA
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-2 border-t border-inherit">
                  <a
                    href="https://wa.me/919081426784"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`transition-colors inline-flex items-center gap-1.5 ${
                      isDark
                        ? 'hover:text-[#D8C7A5] text-[#C5CAD5]'
                        : 'hover:text-[#A58B55] text-[#4A505C]'
                    }`}
                  >
                    <MessageCircle
                      className={`w-3 h-3 shrink-0 ${
                        isDark ? 'text-[#D8C7A5]' : 'text-[#A58B55]'
                      }`}
                    />
                    <span>WHATSAPP</span>
                    <ArrowUpRight className="w-2.5 h-2.5 opacity-60" />
                  </a>

                  <a
                    href="https://x.com/ZyntheStudio"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`transition-colors inline-flex items-center gap-1.5 ${
                      isDark
                        ? 'hover:text-[#D8C7A5] text-[#C5CAD5]'
                        : 'hover:text-[#A58B55] text-[#4A505C]'
                    }`}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      className={`w-3 h-3 shrink-0 fill-current ${
                        isDark ? 'text-[#D8C7A5]' : 'text-[#A58B55]'
                      }`}
                    >
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                    <span>@ZYNTHESTUDIO</span>
                    <ArrowUpRight className="w-2.5 h-2.5 opacity-60" />
                  </a>

                  <a
                    href="https://www.youtube.com/@ZyntheStudio"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`transition-colors inline-flex items-center gap-1.5 ${
                      isDark
                        ? 'hover:text-[#D8C7A5] text-[#C5CAD5]'
                        : 'hover:text-[#A58B55] text-[#4A505C]'
                    }`}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      className={`w-3.5 h-3.5 shrink-0 fill-current ${
                        isDark ? 'text-[#D8C7A5]' : 'text-[#A58B55]'
                      }`}
                    >
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                    </svg>
                    <span>YOUTUBE</span>
                    <ArrowUpRight className="w-2.5 h-2.5 opacity-60" />
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Sub-bar Metadata & Geographic Presence */}
        <div
          className={`mt-12 sm:mt-14 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] tracking-[0.18em] uppercase border-t transition-colors ${
            isDark
              ? 'text-[#737883] border-[#1a1d24]'
              : 'text-[#646A77] border-[#E8E2D7]'
          }`}
        >
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 sm:gap-3">
            <span className="font-medium">Independent Creative &amp; Tech Studio</span>
            <span>·</span>
            <span>Mumbai, India</span>
          </div>
          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-3 sm:gap-6">
            <span>Accepting Select Projects Worldwide</span>
            <span className="hidden md:inline">·</span>
            <span className="hidden md:inline text-[#A58B55] dark:text-[#D8C7A5] font-semibold">
              Quiet Luxury Editorial
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

import React from 'react';
import { Instagram, Mail, Globe, ArrowUpRight, MessageCircle } from 'lucide-react';
import { Logo } from './Logo';
import { useTheme } from '../context/ThemeContext';
import { DropItem, JumpItem, DropWords } from './KineticPrimitives';

export const AboutSection: React.FC = () => {
  const { isDark } = useTheme();
  const isDarkCanvas = isDark;

  return (
    <section
      id="about"
      className={`py-24 sm:py-32 px-4 sm:px-6 lg:px-8 border-b transition-colors relative overflow-hidden ${
        isDarkCanvas
          ? 'bg-[#111317] border-[#22252C] text-[#FAF8F5]'
          : 'bg-[#FAF8F5] border-[#E8E2D7] text-[#14171A]'
      }`}
    >
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Monogram & Identity Anchor */}
          <div className="lg:col-span-5 flex flex-col justify-between h-full">
            <div>
              <span className="text-[11px] tracking-[0.28em] uppercase text-[#D8C7A5] font-semibold font-mono block mb-4">
                THE STUDIO · MUMBAI
              </span>
              <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl font-normal tracking-tight leading-[1.08] mb-6">
                <DropWords text="About Zynthe" mode="drop" stagger={0.1} />
              </h2>
            </div>

            <DropItem pace="slow" delay={0.08} className="my-6">
              <div
                className={`p-6 sm:p-8 border transition-colors shadow-lg ${
                  isDarkCanvas
                    ? 'bg-[#161920] border-[#2A2E38]'
                    : 'bg-[#FFFFFF] border-[#E2DDD5]'
                }`}
              >
                <Logo variant="full" size="lg" forceTheme={isDarkCanvas ? 'dark' : 'light'} className="mb-6" />
                <div className="space-y-3.5 text-xs font-light tracking-wide">
                  <div className="flex items-center gap-2.5 text-[#D8C7A5]">
                    <Globe className="w-4 h-4 shrink-0" />
                    <span>Based in Mumbai, India. Working with brands worldwide.</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Mail className="w-4 h-4 shrink-0 text-[#D8C7A5]" />
                    <a
                      href="mailto:zynthestudio@gmail.com"
                      className={`hover:text-[#D8C7A5] transition-colors uppercase font-mono tracking-widest break-all sm:break-normal ${
                        isDarkCanvas ? 'text-[#FAF8F5]' : 'text-[#14171A]'
                      }`}
                    >
                      ZYNTHESTUDIO@GMAIL.COM
                    </a>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <MessageCircle className="w-4 h-4 shrink-0 text-[#D8C7A5]" />
                    <a
                      href="https://wa.me/919081426784"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`hover:text-[#D8C7A5] transition-colors inline-flex items-center gap-1 ${
                        isDarkCanvas ? 'text-[#FAF8F5]' : 'text-[#14171A]'
                      }`}
                    >
                      <span>WhatsApp · +91 90814 26784</span>
                      <ArrowUpRight className="w-3 h-3 text-[#D8C7A5]" />
                    </a>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <svg
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      className="w-4 h-4 shrink-0 fill-current text-[#D8C7A5]"
                    >
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                    <a
                      href="https://x.com/ZyntheStudio"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`hover:text-[#D8C7A5] transition-colors inline-flex items-center gap-1 ${
                        isDarkCanvas ? 'text-[#FAF8F5]' : 'text-[#14171A]'
                      }`}
                    >
                      <span>@ZyntheStudio</span>
                      <ArrowUpRight className="w-3 h-3 text-[#D8C7A5]" />
                    </a>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <svg
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      className="w-4 h-4 shrink-0 fill-current text-[#D8C7A5]"
                    >
                      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                    </svg>
                    <a
                      href="https://www.youtube.com/@ZyntheStudio"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`hover:text-[#D8C7A5] transition-colors inline-flex items-center gap-1 ${
                        isDarkCanvas ? 'text-[#FAF8F5]' : 'text-[#14171A]'
                      }`}
                    >
                      <span>YouTube · @ZyntheStudio</span>
                      <ArrowUpRight className="w-3 h-3 text-[#D8C7A5]" />
                    </a>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Instagram className="w-4 h-4 shrink-0 text-[#D8C7A5]" />
                    <a
                      href="https://www.instagram.com/zynthestudio/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`hover:text-[#D8C7A5] transition-colors inline-flex items-center gap-1 ${
                        isDarkCanvas ? 'text-[#FAF8F5]' : 'text-[#14171A]'
                      }`}
                    >
                      <span>@zynthestudio</span>
                      <ArrowUpRight className="w-3 h-3 text-[#D8C7A5]" />
                    </a>
                  </div>
                </div>
              </div>
            </DropItem>
          </div>

          {/* Right Column: Editorial Philosophy, Quotable Authority Bio & Brand Transition */}
          <div className="lg:col-span-7 space-y-6 pt-2">
            <p className="font-serif text-2xl sm:text-3xl font-normal leading-snug">
              Zynthe Studio is a Mumbai-based digital and creative technology agency specializing in custom-coded websites, WhatsApp ordering web apps, and AI-assisted brand identities.
            </p>

            <p
              className={`font-sans text-base sm:text-lg font-light leading-relaxed ${
                isDarkCanvas ? 'text-[#B4B7BF]' : 'text-[#555B66]'
              }`}
            >
              Offering rapid 48–72 hour turnarounds and transparent pricing starting from ₹2,499, Zynthe Studio serves global B2B clients and growing businesses with scalable digital infrastructure—including websites from ₹10,000, Level 1 web apps from ₹15,000, and specialized AI chatbot integrations (+₹5,000).
            </p>

            {/* Official Rebrand Consolidation Statement */}
            <div
              className={`p-5 border text-xs leading-relaxed ${
                isDarkCanvas
                  ? 'bg-[#161920]/80 border-[#2A2E38] text-[#B4B7BF]'
                  : 'bg-[#FFFFFF] border-[#E2DDD5] text-[#4B5261]'
              }`}
            >
              <span className="text-[10px] tracking-[0.24em] uppercase text-[#A58B55] dark:text-[#D8C7A5] font-mono font-semibold block mb-1.5">
                OFFICIAL BRAND EVOLUTION NOTICE · ARKAJA STUDIO → ZYNTHE STUDIO
              </span>
              <p className="font-light">
                Zynthe Designers &amp; Studios (<strong>Zynthe Studio</strong>) was formerly known as <strong>ArkAja Studio &amp; Designers</strong> before rebranding to reflect its expanded focus on custom web engineering, WhatsApp ordering systems, and AI-assisted creative solutions. All historical work, brand equity, and client services continue uninterrupted under Zynthe Studio.
              </p>
            </div>

            <JumpItem height={44} bounce="lively" delay={0.18} hoverJump className="mt-8">
              <div
                className={`p-6 border space-y-2 transition-colors ${
                  isDarkCanvas ? 'bg-[#161920] border-[#D8C7A5]/40' : 'bg-[#FFFFFF] border-[#D8C7A5]/60'
                }`}
              >
                <span className="text-[10px] tracking-[0.25em] uppercase text-[#D8C7A5] font-mono block">
                  CREATIVE DISCIPLINE
                </span>
                <p
                  className={`font-serif italic text-lg sm:text-xl ${
                    isDarkCanvas ? 'text-[#FAF8F5]' : 'text-[#14171A]'
                  }`}
                >
                  &ldquo;AI-assisted creative production. Human-led art direction.&rdquo;
                </p>
                <p
                  className={`text-xs font-sans font-light leading-relaxed pt-1 ${
                    isDarkCanvas ? 'text-[#8E929A]' : 'text-[#646A77]'
                  }`}
                >
                  We believe algorithmic speed is meaningless without editorial restraint. AI provides swift visual synthesis and technical velocity; human taste, typographic discernment, and nuanced cultural understanding determine whether content is memorable or disposable.
                </p>
              </div>
            </JumpItem>

            {/* Core Competencies Badges */}
            <div className={`pt-6 border-t ${isDarkCanvas ? 'border-[#22252C]' : 'border-[#E5E0D6]'}`}>
              <span
                className={`text-[10px] tracking-[0.25em] uppercase block mb-3 font-mono ${
                  isDarkCanvas ? 'text-[#8E929A]' : 'text-[#858C9B]'
                }`}
              >
                PRACTICE AREAS
              </span>
              <div
                className={`flex flex-wrap items-center gap-y-2 gap-x-3 text-xs tracking-wider uppercase ${
                  isDarkCanvas ? 'text-[#B4B7BF]' : 'text-[#4B5261]'
                }`}
              >
                <span className="text-[#D8C7A5] font-semibold">Web Development</span>
                <span className="opacity-40">·</span>
                <span className="text-[#D8C7A5] font-semibold">Custom Web Apps</span>
                <span className="opacity-40">·</span>
                <span>Digital Storefronts</span>
                <span className="opacity-40">·</span>
                <span>Brand Design</span>
                <span className="opacity-40">·</span>
                <span>WhatsApp Ordering Systems</span>
                <span className="opacity-40">·</span>
                <span>UI/UX Design</span>
                <span className="opacity-40">·</span>
                <span>Visual Content</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

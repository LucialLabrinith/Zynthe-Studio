import React from 'react';
import { Logo } from './Logo';
import { useTheme } from '../context/ThemeContext';
import { Mail, Instagram, MessageCircle, ArrowUpRight } from 'lucide-react';

export const Footer: React.FC = () => {
  const { isDark } = useTheme();
  const isDarkCanvas = isDark;

  const instagramUrl = 'https://www.instagram.com/zynthestudio/';
  const twitterUrl = 'https://x.com/ZyntheStudio';
  const youtubeUrl = 'https://www.youtube.com/@ZyntheStudio';
  const whatsappUrl = 'https://wa.me/919081426784';
  const gmailAddress = 'ZYNTHESTUDIO@GMAIL.COM';

  const navLinks = [
    { label: 'WORK', href: '#work' },
    { label: 'SERVICES', href: '#services' },
    { label: 'PROCESS', href: '#process' },
    { label: 'PRICING', href: '#pricing' },
    { label: 'ABOUT', href: '#about' },
    { label: 'ENQUIRE', href: '#enquire' },
  ];

  return (
    <footer
      className={`border-t pt-16 pb-12 px-4 sm:px-6 lg:px-8 transition-colors ${
        isDarkCanvas
          ? 'bg-[#08090b] border-[#1f2228] text-[#A6ABB5]'
          : 'bg-[#FAF8F5] border-[#E8E2D7] text-[#555B66]'
      }`}
    >
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-16 border-b border-inherit">
          {/* Brand Column */}
          <div className="lg:col-span-5 space-y-4">
            <Logo variant="full" size="md" forceTheme={isDarkCanvas ? 'dark' : 'light'} />
            <p
              className={`font-serif text-lg font-normal italic pt-2 ${
                isDarkCanvas ? 'text-[#FAF8F5]' : 'text-[#14171A]'
              }`}
            >
              &ldquo;Create. Innovate. Evolve.&rdquo;
            </p>
            <p className="text-xs tracking-[0.2em] uppercase font-mono opacity-80">
              Web • Branding • AI • Digital Experiences
            </p>
            <div className="pt-2 text-xs font-light space-y-1">
              <p>Mumbai, India · Working with brands worldwide.</p>
              <p className="opacity-80">
                Formerly known as <strong>ArkAja Studio &amp; Designers</strong>.
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="lg:col-span-3 space-y-3">
            <span
              className={`text-[10px] tracking-[0.28em] uppercase font-mono block mb-2 font-semibold ${
                isDarkCanvas ? 'text-[#D8C7A5]' : 'text-[#8C6E33]'
              }`}
            >
              NAVIGATION
            </span>
            <ul className="space-y-2 text-xs tracking-wider font-medium">
              {navLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className={`transition-colors inline-block py-0.5 ${
                      isDarkCanvas ? 'hover:text-[#FAF8F5]' : 'hover:text-[#14171A]'
                    }`}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="/pricing"
                  className={`transition-colors inline-flex items-center gap-1 py-0.5 ${
                    isDarkCanvas ? 'text-[#D8C7A5] hover:text-[#FAF8F5]' : 'text-[#8C6E33] hover:text-[#14171A]'
                  }`}
                >
                  <span>FULL RATE CARD (/PRICING)</span>
                  <ArrowUpRight className="w-3 h-3 opacity-70" />
                </a>
              </li>
            </ul>
          </div>

          {/* Contact & Social Column */}
          <div className="lg:col-span-4 space-y-4">
            <span
              className={`text-[10px] tracking-[0.28em] uppercase font-mono block mb-2 font-semibold ${
                isDarkCanvas ? 'text-[#D8C7A5]' : 'text-[#8C6E33]'
              }`}
            >
              STUDIO CONNECT
            </span>
            <div className="space-y-2.5 text-xs font-light">
              <a
                href={`mailto:${gmailAddress}`}
                className={`flex items-center gap-2 transition-colors ${
                  isDarkCanvas ? 'hover:text-[#FAF8F5]' : 'hover:text-[#14171A]'
                }`}
              >
                <Mail className={`w-3.5 h-3.5 shrink-0 ${isDarkCanvas ? 'text-[#D8C7A5]' : 'text-[#8C6E33]'}`} />
                <span className="font-mono break-all sm:break-normal">{gmailAddress}</span>
              </a>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center gap-2 transition-colors ${
                  isDarkCanvas ? 'hover:text-[#FAF8F5]' : 'hover:text-[#14171A]'
                }`}
              >
                <MessageCircle className={`w-3.5 h-3.5 shrink-0 ${isDarkCanvas ? 'text-[#D8C7A5]' : 'text-[#8C6E33]'}`} />
                <span>WhatsApp · +91 90814 26784</span>
                <ArrowUpRight className="w-3 h-3 opacity-60" />
              </a>

              <a
                href={twitterUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center gap-2 transition-colors ${
                  isDarkCanvas ? 'hover:text-[#FAF8F5]' : 'hover:text-[#14171A]'
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className={`w-3.5 h-3.5 shrink-0 fill-current ${isDarkCanvas ? 'text-[#D8C7A5]' : 'text-[#8C6E33]'}`}
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
                <span>X / Twitter · @ZyntheStudio</span>
                <ArrowUpRight className="w-3 h-3 opacity-60" />
              </a>

              <a
                href={youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center gap-2 transition-colors ${
                  isDarkCanvas ? 'hover:text-[#FAF8F5]' : 'hover:text-[#14171A]'
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className={`w-3.5 h-3.5 shrink-0 fill-current ${isDarkCanvas ? 'text-[#D8C7A5]' : 'text-[#8C6E33]'}`}
                >
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
                <span>YouTube · @ZyntheStudio</span>
                <ArrowUpRight className="w-3 h-3 opacity-60" />
              </a>

              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center gap-2 transition-colors ${
                  isDarkCanvas ? 'hover:text-[#FAF8F5]' : 'hover:text-[#14171A]'
                }`}
              >
                <Instagram className={`w-3.5 h-3.5 shrink-0 ${isDarkCanvas ? 'text-[#D8C7A5]' : 'text-[#8C6E33]'}`} />
                <span>Instagram · @zynthestudio</span>
                <ArrowUpRight className="w-3 h-3 opacity-60" />
              </a>
            </div>

            <div className="pt-4 border-t border-inherit">
              <span className="text-[10px] tracking-[0.2em] uppercase opacity-70 block mb-1">
                POSITIONING
              </span>
              <p className="text-[11px] font-light leading-relaxed">
                AI-assisted creative production. Human-led art direction.
              </p>
            </div>
          </div>
        </div>

        {/* Engineered From Scratch Trust Line & Availability Status */}
        <div className="pt-8 pb-5 border-b border-inherit/50 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] font-mono tracking-wide">
          <span className={isDarkCanvas ? 'text-[#C5CAD5]' : 'text-[#3F4550]'}>
            Custom designed &amp; engineered from scratch by Zynthe Designers &amp; Studios
          </span>
          <span
            className={`inline-flex items-center gap-2 text-[10.5px] tracking-wider uppercase font-semibold ${
              isDarkCanvas ? 'text-[#FAF8F5]' : 'text-[#14171A]'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full animate-pulse ${
                isDarkCanvas ? 'bg-emerald-400' : 'bg-emerald-600'
              }`}
              aria-hidden="true"
            />
            <span>Available for projects</span>
          </span>
        </div>

        {/* Bottom Legal & Disclosure Line */}
        <div className="pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] opacity-75 font-light">
          <div>
            © 2026 Zynthe Designers &amp; Studios (formerly known as ArkAja Studio &amp; Designers). All rights reserved.
          </div>

          <p className="text-center md:text-right max-w-xl text-[10.5px] leading-relaxed">
            Portfolio projects marked <span>CONCEPT PROJECT</span> are independent creative concepts and are not represented as commissioned client work.
          </p>
        </div>
      </div>
    </footer>
  );
};

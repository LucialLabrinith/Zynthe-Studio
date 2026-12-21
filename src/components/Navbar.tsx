import React, { useState, useEffect } from 'react';
import { Logo } from './Logo';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import {
  Menu,
  X,
  Sparkles,
  Search,
  Sun,
  Moon,
  ShieldCheck,
  Lock,
} from 'lucide-react';

export type AppRoutePath =
  | '/'
  | '/builder'
  | '/pricing'
  | '/faq'
  | '/enquire'
  | `/work/${string}`
  | `/services/${string}`;

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string, sectionId?: string) => void;
  onOpenAdvisor: () => void;
  onOpenSearch: () => void;
  onOpenAccount: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPath,
  onNavigate,
  onOpenAdvisor,
  onOpenSearch,
  onOpenAccount,
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isDark, toggleTheme } = useTheme();
  const { isOwner } = useAuth();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems: Array<{ label: string; path: string; sectionId?: string }> = [
    { label: 'WORK', path: '/', sectionId: 'work' },
    { label: 'SERVICES', path: '/', sectionId: 'services' },
    { label: 'CONFIGURATOR', path: '/builder' },
    { label: 'PRICING', path: '/pricing' },
    { label: 'FAQ', path: '/faq' },
  ];

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    path: string,
    sectionId?: string
  ) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    onNavigate(path, sectionId);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-200 ${
        isScrolled
          ? isDark
            ? 'bg-[#0b0c0e]/92 border-b border-white/[0.08] shadow-[0_8px_32px_-12px_rgba(0,0,0,0.65)]'
            : 'bg-[#FAF8F5]/94 border-b border-[#14171A]/[0.08] shadow-[0_8px_30px_-14px_rgba(20,23,26,0.12)]'
          : isDark
          ? 'bg-[#0b0c0e]/85 border-b border-white/[0.06]'
          : 'bg-[#FAF8F5]/88 border-b border-[#14171A]/[0.06]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3">
        <div className="flex items-center justify-between gap-2 sm:gap-6 min-w-0">
          {/* Zone 1: Clean Single Brand Wordmark */}
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            className="shrink-0 min-w-0 focus:outline-none focus-visible:ring-1 focus-visible:ring-[#D8C7A5]"
            aria-label="Zynthe Studio Home"
          >
            <Logo variant="full" size="md" />
          </a>

          {/* Zone 2: Clean Typography Nav Links */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Main Navigation">
            {navItems.map((item) => {
              const isActive =
                item.path === '/'
                  ? currentPath === '/' && item.sectionId === undefined
                  : currentPath.startsWith(item.path);
              return (
                <a
                  key={item.label}
                  href={item.sectionId ? `/#${item.sectionId}` : item.path}
                  onClick={(e) => handleLinkClick(e, item.path, item.sectionId)}
                  className={`text-[11px] tracking-[0.2em] font-medium transition-colors whitespace-nowrap shrink-0 relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:h-[1px] after:transition-all after:duration-200 ${
                    isDark ? 'after:bg-[#D8C7A5]' : 'after:bg-[#8C6E33]'
                  } ${
                    isActive
                      ? isDark
                        ? 'text-[#FAF8F5] after:w-full'
                        : 'text-[#14171A] after:w-full'
                      : isDark
                      ? 'text-[#B4B7BF] hover:text-[#FAF8F5] after:w-0 hover:after:w-full'
                      : 'text-[#555B66] hover:text-[#14171A] after:w-0 hover:after:w-full'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Distinctly Shaped Action Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Search — Ticket Shape */}
            <button
              type="button"
              onClick={onOpenSearch}
              className={`btn-shape-ticket px-2.5 sm:px-3 py-2 border transition-colors flex items-center gap-1.5 text-[10px] font-mono tracking-widest uppercase cursor-pointer whitespace-nowrap ${
                isDark
                  ? 'border-[#262B34] text-[#A6ABB6] hover:text-[#FAF8F5] bg-[#14161B]'
                  : 'border-[#E0D9CE] text-[#555B66] hover:text-[#14171A] bg-[#FFFFFF]'
              }`}
              title="Search Portfolio, Services & FAQ (Cmd+K)"
              aria-label="Search"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">SEARCH</span>
            </button>

            {/* Theme Toggle — Octagon / Leaf Shape */}
            <button
              type="button"
              onClick={toggleTheme}
              className={`rounded-tr-xl rounded-bl-xl px-2.5 sm:px-3 py-2 border transition-colors flex items-center gap-1.5 text-[10px] font-mono tracking-widest uppercase cursor-pointer whitespace-nowrap ${
                isDark
                  ? 'border-[#262B34] text-[#D8C7A5] hover:border-[#D8C7A5] bg-[#14161B]'
                  : 'border-[#E0D9CE] text-[#8C6E33] hover:border-[#A58B55] bg-[#FFFFFF]'
              }`}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle Theme Mode"
            >
              {isDark ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{isDark ? 'DARK' : 'LIGHT'}</span>
            </button>

            {/* Director Access — Rounded Arch Pill */}
            <button
              type="button"
              onClick={onOpenAccount}
              className={`hidden md:flex items-center gap-1.5 px-3 py-2 rounded-full border text-[10px] tracking-widest uppercase font-mono transition-colors cursor-pointer whitespace-nowrap ${
                isOwner
                  ? 'border-[#D8C7A5] bg-[#D8C7A5]/15 text-[#D8C7A5]'
                  : isDark
                  ? 'border-[#262B34] text-[#C5CAD5] hover:border-[#D8C7A5] bg-[#14161B]'
                  : 'border-[#E0D9CE] text-[#555B66] hover:border-[#A58B55] bg-[#FFFFFF]'
              }`}
              title="Studio Director Access"
            >
              {isOwner ? (
                <ShieldCheck className="w-3.5 h-3.5 text-[#D8C7A5]" />
              ) : (
                <Lock className="w-3 h-3 text-[#8C6E33] dark:text-[#D8C7A5]" />
              )}
              <span className="hidden xl:inline">{isOwner ? 'STUDIO' : 'DIRECTOR'}</span>
            </button>

            {/* Ask Aja — Asymmetric Arch */}
            <button
              type="button"
              onClick={onOpenAdvisor}
              className={`hidden sm:flex rounded-tl-2xl rounded-br-2xl px-3.5 py-2 text-[10.5px] font-mono tracking-[0.14em] uppercase font-medium transition-colors whitespace-nowrap cursor-pointer items-center gap-1.5 border ${
                isDark
                  ? 'text-[#D8C7A5] border-[#D8C7A5]/45 hover:border-[#D8C7A5] bg-[#14161a]'
                  : 'text-[#7A5E29] border-[#8C6E33]/45 hover:border-[#8C6E33] bg-[#FFFFFF]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>ASK AJA</span>
            </button>

            {/* Primary CTA — Chamfered Polygon */}
            <a
              href="/enquire"
              onClick={(e) => handleLinkClick(e, '/enquire')}
              className={`btn-shape-chamfer px-3 sm:px-5 py-2 sm:py-2.5 text-[10px] sm:text-[10.5px] font-mono tracking-[0.14em] sm:tracking-[0.18em] uppercase font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isDark
                  ? 'text-[#0b0c0e] bg-[#FAF8F5] hover:bg-[#D8C7A5]'
                  : 'text-[#FFFFFF] bg-[#14171A] hover:bg-[#9E824C]'
              }`}
            >
              <span className="sm:hidden">BOOK</span>
              <span className="hidden sm:inline">BOOK PROJECT</span>
            </a>

            {/* Mobile Menu Trigger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              className={`lg:hidden p-2 transition-colors ${
                isDark ? 'text-[#FAF8F5]' : 'text-[#14171A]'
              }`}
              aria-label={mobileMenuOpen ? 'Close Menu' : 'Open Menu'}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Clean Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className={`lg:hidden border-t px-6 py-6 space-y-4 ${
            isDark ? 'bg-[#0e1014] border-[#24272D]' : 'bg-[#FAF8F5] border-[#E8E2D7]'
          }`}
        >
          <div className="flex flex-col gap-3">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.sectionId ? `/#${item.sectionId}` : item.path}
                onClick={(e) => handleLinkClick(e, item.path, item.sectionId)}
                className={`text-sm tracking-[0.2em] font-mono py-1.5 ${
                  isDark ? 'text-[#F3F1EC]' : 'text-[#14171A]'
                }`}
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAccount();
              }}
              className="text-left text-xs tracking-[0.18em] font-mono py-1.5 text-[#8C6E33] dark:text-[#D8C7A5]"
            >
              {isOwner ? 'STUDIO DIRECTOR PORTAL' : 'DIRECTOR ACCESS'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

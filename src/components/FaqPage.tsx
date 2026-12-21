import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  MessageSquare,
  Search,
  X,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { STUDIO_FAQS, type FaqEntry } from '../data/faqData';
import { StudioButton, type ButtonShape } from './StudioButton';

interface FaqPageProps {
  onBackHome: () => void;
  onNavigateRoute: (route: string) => void;
  onOpenAdvisor: () => void;
}

export const FaqPage: React.FC<FaqPageProps> = ({
  onBackHome,
  onNavigateRoute,
  onOpenAdvisor,
}) => {
  const { isDark } = useTheme();
  const [activeCategory, setActiveCategory] = useState<
    'ALL' | FaqEntry['category']
  >('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFaqId, setActiveFaqId] = useState<string | null>(null);

  const filteredFaqs = useMemo(() => {
    return STUDIO_FAQS.filter((item) => {
      if (activeCategory !== 'ALL' && item.category !== activeCategory) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, searchQuery]);

  const activeIndex = useMemo(() => {
    if (!activeFaqId) return -1;
    return filteredFaqs.findIndex((item) => item.id === activeFaqId);
  }, [activeFaqId, filteredFaqs]);

  const activeFaq = activeIndex >= 0 ? filteredFaqs[activeIndex] : null;

  const goPrev = useCallback(() => {
    if (filteredFaqs.length === 0 || activeIndex < 0) return;
    const prevIdx = (activeIndex - 1 + filteredFaqs.length) % filteredFaqs.length;
    setActiveFaqId(filteredFaqs[prevIdx].id);
  }, [activeIndex, filteredFaqs]);

  const goNext = useCallback(() => {
    if (filteredFaqs.length === 0 || activeIndex < 0) return;
    const nextIdx = (activeIndex + 1) % filteredFaqs.length;
    setActiveFaqId(filteredFaqs[nextIdx].id);
  }, [activeIndex, filteredFaqs]);

  useEffect(() => {
    if (!activeFaq) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveFaqId(null);
      } else if (e.key === 'ArrowLeft') {
        goPrev();
      } else if (e.key === 'ArrowRight') {
        goNext();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeFaq, goPrev, goNext]);

  const categories: Array<{
    id: 'ALL' | FaqEntry['category'];
    label: string;
    shape: ButtonShape;
  }> = [
    { id: 'ALL', label: 'All Questions', shape: 'chamfer' },
    { id: 'PRICING', label: 'Pricing & Billing', shape: 'arch' },
    { id: 'TURNAROUND', label: 'Turnarounds', shape: 'ticket' },
    { id: 'AI_WEB_APPS', label: 'AI & Web Apps', shape: 'leaf' },
    { id: 'BRAND_STUDIO', label: 'Location & Brand History', shape: 'wing' },
  ];

  return (
    <section
      className={`pt-28 pb-20 px-4 sm:px-6 lg:px-8 min-h-screen transition-colors ${
        isDark ? 'bg-[#0b0c0e] text-[#F3F1EC]' : 'bg-[#FAF8F5] text-[#14171A]'
      }`}
    >
      <div className="max-w-6xl mx-auto">
        {/* Top Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-5 border-b border-[#14171A]/10 dark:border-white/10">
          <StudioButton type="button" shape="ribbon" variant="outline" onClick={onBackHome}>
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Studio</span>
          </StudioButton>

          <div className="flex flex-wrap items-center gap-2.5">
            <StudioButton
              type="button"
              shape="ticket"
              variant="outline"
              onClick={() => onNavigateRoute('/pricing')}
            >
              <span>View Rate Card</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </StudioButton>

            <StudioButton
              type="button"
              shape="wing"
              variant="gold"
              onClick={() => onNavigateRoute('/enquire')}
            >
              <span>Contact Studio</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </StudioButton>
          </div>
        </div>

        {/* Compact Header + Search Row */}
        <div className="mb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <span className="text-[11px] font-mono tracking-[0.26em] uppercase text-[#8C6E33] dark:text-[#D8C7A5] font-semibold block mb-2.5">
              Zynthe Studio Guide · Mumbai &amp; Global
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl font-normal tracking-tight mb-3 text-balance">
              Frequently Asked Questions
            </h1>
            <p
              className={`font-sans text-sm sm:text-base font-light max-w-2xl leading-relaxed ${
                isDark ? 'text-[#B4B7BF]' : 'text-[#555B66]'
              }`}
            >
              Select any question below to open a small pop-out with the full answer, pricing figures, and quick links.
            </p>
          </div>

          <div className="relative w-full lg:w-80 shrink-0">
            <Search className="w-4 h-4 text-[#8E929A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search pricing, timelines, ArkAja..."
              className={`w-full pl-10 pr-4 py-2.5 text-sm border focus:outline-none transition-colors ${
                isDark
                  ? 'bg-[#121418] border-white/12 text-[#FAF8F5] focus:border-[#D8C7A5]'
                  : 'bg-white border-[#14171A]/12 text-[#14171A] focus:border-[#A58B55]'
              }`}
            />
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap items-center gap-2.5 mb-8">
          {categories.map((cat) => (
            <StudioButton
              key={cat.id}
              type="button"
              shape={cat.shape}
              variant={activeCategory === cat.id ? 'primary' : 'outline'}
              onClick={() => setActiveCategory(cat.id)}
            >
              <span>{cat.label}</span>
            </StudioButton>
          ))}
        </div>

        {/* Compact FAQ Question Tiles (Zero clutter, click opens small pop-out) */}
        {filteredFaqs.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {filteredFaqs.map((faq, idx) => {
              const itemIndex = String(idx + 1).padStart(2, '0');
              const isSelected = activeFaqId === faq.id;

              return (
                <button
                  key={faq.id}
                  type="button"
                  onClick={() => setActiveFaqId(faq.id)}
                  className={`group text-left flex flex-col justify-between p-4 border transition-all duration-200 cursor-pointer hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A58B55] dark:focus-visible:outline-[#D8C7A5] min-h-[124px] ${
                    isSelected
                      ? isDark
                        ? 'bg-[#171A21] border-[#D8C7A5]'
                        : 'bg-[#F3EFE6] border-[#A58B55]'
                      : isDark
                      ? 'bg-[#121418] border-white/12 hover:border-[#D8C7A5]/60'
                      : 'bg-white border-[#14171A]/12 hover:border-[#A58B55]/70'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2 text-[10.5px] font-mono tracking-wider text-[#8C6E33] dark:text-[#D8C7A5] mb-2">
                      <span className="tabular-nums">{itemIndex}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{faq.categoryLabel}</span>
                    </div>

                    <h2 className="font-serif text-[1.1rem] leading-[1.3] font-normal tracking-tight group-hover:text-[#A58B55] dark:group-hover:text-[#D8C7A5] transition-colors">
                      {faq.question}
                    </h2>
                  </div>

                  <div className="pt-3 mt-2.5 border-t border-[#14171A]/8 dark:border-white/8 flex items-center justify-between text-[10px] font-mono tracking-[0.14em] uppercase text-[#6D7380] dark:text-[#9BA1AE]">
                    <span>View answer</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#8C6E33] dark:text-[#D8C7A5] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="py-10 text-center space-y-4 border-t border-b border-[#14171A]/10 dark:border-white/10">
            <p className="font-serif text-2xl font-normal">
              No questions matched &ldquo;{searchQuery}&rdquo;.
            </p>
            <StudioButton
              type="button"
              shape="crest"
              variant="outline"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('ALL');
              }}
            >
              Show All Questions
            </StudioButton>
          </div>
        )}

        {/* Bottom Direct Action: Contact Page OR Ask Aja */}
        <div className="mt-12 pt-7 border-t border-[#14171A]/10 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h3 className="font-serif text-2xl sm:text-3xl font-normal mb-1">
              Still have a question?
            </h3>
            <p className={`text-sm font-light ${isDark ? 'text-[#9BA1AE]' : 'text-[#555B66]'}`}>
              Send an enquiry on our Contact page or chat live with Aja, our studio advisor.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <StudioButton
              type="button"
              shape="chamfer"
              variant="primary"
              onClick={() => onNavigateRoute('/enquire')}
            >
              <span>Go to Contact Page</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </StudioButton>
            <StudioButton
              type="button"
              shape="crest"
              variant="gold"
              onClick={onOpenAdvisor}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Ask Aja</span>
            </StudioButton>
          </div>
        </div>
      </div>

      {/* Small Compact FAQ Answer Pop-Out */}
      {activeFaq && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="faq-popout-question"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px]"
          onClick={() => setActiveFaqId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`faq-popout-enter w-full max-w-[430px] border shadow-2xl p-5 ${
              isDark
                ? 'bg-[#121418] border-[#D8C7A5]/45 text-[#F3F1EC]'
                : 'bg-[#FFFFFF] border-[#A58B55]/55 text-[#14171A]'
            }`}
          >
            {/* Small Pop-Out Header */}
            <div className="flex items-center justify-between gap-3 pb-3 mb-3.5 border-b border-[#14171A]/10 dark:border-white/10">
              <div className="text-[10.5px] font-mono tracking-[0.16em] uppercase text-[#8C6E33] dark:text-[#D8C7A5] truncate">
                <span className="tabular-nums">
                  {String(activeIndex + 1).padStart(2, '0')} /{' '}
                  {String(filteredFaqs.length).padStart(2, '0')}
                </span>
                <span className="mx-1.5" aria-hidden="true">
                  ·
                </span>
                <span>{activeFaq.categoryLabel}</span>
              </div>

              <button
                type="button"
                aria-label="Close answer pop-out"
                onClick={() => setActiveFaqId(null)}
                className={`w-9 h-9 flex items-center justify-center border transition-colors cursor-pointer shrink-0 ${
                  isDark
                    ? 'border-white/15 hover:border-[#D8C7A5] text-[#F3F1EC]'
                    : 'border-[#14171A]/15 hover:border-[#A58B55] text-[#14171A]'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Question + Answer Content */}
            <div className="space-y-3">
              <h2
                id="faq-popout-question"
                className="font-serif text-xl sm:text-2xl leading-snug font-normal tracking-tight text-balance"
              >
                {activeFaq.question}
              </h2>

              <p
                className={`font-sans text-[13.5px] sm:text-sm leading-relaxed font-normal ${
                  isDark ? 'text-[#D6DAE2]' : 'text-[#323842]'
                }`}
              >
                {activeFaq.answer}
              </p>

              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-mono text-[#6D7380] dark:text-[#A0A7B4] pt-0.5">
                {activeFaq.highlights.map((h, i) => (
                  <React.Fragment key={h}>
                    <span>{h}</span>
                    {i < activeFaq.highlights.length - 1 && (
                      <span aria-hidden="true">·</span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* Small Pop-Out Footer Controls */}
            <div className="mt-5 pt-4 border-t border-[#14171A]/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-2.5">
              <StudioButton
                type="button"
                shape="step"
                variant="gold"
                onClick={() => {
                  const route = activeFaq.relatedRoute;
                  setActiveFaqId(null);
                  onNavigateRoute(route);
                }}
                className="!py-2 !px-4 !min-h-[38px] text-[10px]"
              >
                <span>{activeFaq.relatedLabel}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </StudioButton>

              {filteredFaqs.length > 1 && (
                <div className="flex items-center gap-1.5">
                  <StudioButton
                    type="button"
                    shape="ribbon"
                    variant="outline"
                    onClick={goPrev}
                    aria-label="Previous question"
                    className="!px-3 !py-2 !min-h-[38px]"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </StudioButton>
                  <StudioButton
                    type="button"
                    shape="wing"
                    variant="outline"
                    onClick={goNext}
                    aria-label="Next question"
                    className="!px-3 !py-2 !min-h-[38px]"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </StudioButton>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

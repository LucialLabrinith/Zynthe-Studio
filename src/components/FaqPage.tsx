import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  MessageSquare,
  Search,
  Send,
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

type FirstCardStyle = 'plane' | 'page';
type TransitionKind = 'flip-next' | 'flip-prev' | 'page-first' | 'plane-first';

interface LeavingCardState {
  faq: FaqEntry;
  index: number;
  kind: Exclude<TransitionKind, 'flip-prev'>;
  key: number;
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
  const [firstCardStyle, setFirstCardStyle] = useState<FirstCardStyle>('plane');
  const [leavingCard, setLeavingCard] = useState<LeavingCardState | null>(null);
  const [incomingAnim, setIncomingAnim] = useState<'none' | 'promote' | 'flip-prev'>('none');
  const [animCounter, setAnimCounter] = useState(0);
  const timerRef = useRef<number | null>(null);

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

  const clearPendingTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearPendingTimer();
  }, [clearPendingTimer]);

  const openFaqCard = useCallback(
    (id: string) => {
      clearPendingTimer();
      setLeavingCard(null);
      setIncomingAnim('none');
      setActiveFaqId(id);
    },
    [clearPendingTimer]
  );

  const closeFaqCard = useCallback(() => {
    clearPendingTimer();
    setLeavingCard(null);
    setIncomingAnim('none');
    setActiveFaqId(null);
  }, [clearPendingTimer]);

  const goPrev = useCallback(() => {
    if (filteredFaqs.length <= 1 || activeIndex < 0) return;
    clearPendingTimer();
    const prevIdx = (activeIndex - 1 + filteredFaqs.length) % filteredFaqs.length;
    setLeavingCard(null);
    setAnimCounter((c) => c + 1);
    setIncomingAnim('flip-prev');
    setActiveFaqId(filteredFaqs[prevIdx].id);
  }, [activeIndex, filteredFaqs, clearPendingTimer]);

  const goNext = useCallback(() => {
    if (filteredFaqs.length <= 1 || activeIndex < 0) return;
    const currentFaq = filteredFaqs[activeIndex];
    const nextIdx = (activeIndex + 1) % filteredFaqs.length;
    const isFirstCard = activeIndex === 0;
    const kind: Exclude<TransitionKind, 'flip-prev'> = isFirstCard
      ? firstCardStyle === 'plane'
        ? 'plane-first'
        : 'page-first'
      : 'flip-next';

    const nextKey = Date.now() + animCounter;
    clearPendingTimer();
    setAnimCounter((c) => c + 1);
    setLeavingCard({ faq: currentFaq, index: activeIndex, kind, key: nextKey });
    setIncomingAnim('promote');
    setActiveFaqId(filteredFaqs[nextIdx].id);

    const cleanupDelay = kind === 'plane-first' ? 1280 : kind === 'page-first' ? 740 : 600;
    timerRef.current = window.setTimeout(() => {
      setLeavingCard(null);
      timerRef.current = null;
    }, cleanupDelay);
  }, [activeIndex, filteredFaqs, firstCardStyle, animCounter, clearPendingTimer]);

  useEffect(() => {
    if (!activeFaq) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeFaqCard();
      } else if (e.key === 'ArrowLeft') {
        goPrev();
      } else if (e.key === 'ArrowRight') {
        goNext();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeFaq, closeFaqCard, goPrev, goNext]);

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

  // Shared gold-bordered card surface helper
  const goldCardSurface = isDark
    ? 'bg-gradient-to-br from-[#161920] via-[#121418] to-[#0f1115] border-[1.5px] border-[#D8C7A5]/65 shadow-[0_18px_48px_-14px_rgba(0,0,0,0.8),0_0_0_1px_rgba(216,199,165,0.14)_inset]'
    : 'bg-gradient-to-br from-[#FFFFFF] via-[#FFFDFA] to-[#F7F1E5] border-[1.5px] border-[#B89448]/75 shadow-[0_18px_44px_-14px_rgba(140,110,51,0.28),0_0_0_1px_rgba(216,199,165,0.35)_inset]';

  const goldBackCardSurface = isDark
    ? 'bg-[#111318] border border-[#D8C7A5]/35 shadow-[0_14px_30px_-14px_rgba(0,0,0,0.75)]'
    : 'bg-[#FBF7EE] border border-[#C6A259]/45 shadow-[0_12px_28px_-14px_rgba(140,110,51,0.22)]';

  // Upcoming stacked peek cards inside the pop-out
  const peekCard1 =
    filteredFaqs.length > 1 && activeIndex >= 0
      ? filteredFaqs[(activeIndex + 1) % filteredFaqs.length]
      : null;
  const peekCard2 =
    filteredFaqs.length > 2 && activeIndex >= 0
      ? filteredFaqs[(activeIndex + 2) % filteredFaqs.length]
      : null;

  const renderCardBody = (
    faq: FaqEntry,
    idx: number,
    isInteractive: boolean
  ) => (
    <>
      {/* Inner hairline golden frame accent */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-[6px] rounded-[14px] border ${
          isDark ? 'border-[#D8C7A5]/18' : 'border-[#B89448]/22'
        }`}
      />

      {/* Pop-Out Header */}
      <div className="relative z-10 flex items-center justify-between gap-2 pb-3 mb-3.5 border-b border-[#B89448]/20 dark:border-[#D8C7A5]/15">
        <div className="text-[10.5px] font-mono tracking-[0.15em] uppercase text-[#8C6E33] dark:text-[#D8C7A5] truncate">
          <span className="tabular-nums font-semibold">
            {String(idx + 1).padStart(2, '0')} / {String(filteredFaqs.length).padStart(2, '0')}
          </span>
          <span className="mx-1.5" aria-hidden="true">
            ·
          </span>
          <span>{faq.categoryLabel}</span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {isInteractive && idx === 0 && (
            <button
              type="button"
              onClick={() =>
                setFirstCardStyle((prev) => (prev === 'plane' ? 'page' : 'plane'))
              }
              title={
                firstCardStyle === 'plane'
                  ? 'First card tears & flies like a paper aeroplane (click to switch to page flip)'
                  : 'First card flips like a page (click to switch to paper aeroplane)'
              }
              className={`h-8 px-2.5 rounded-full flex items-center gap-1 text-[9.5px] font-mono tracking-wider uppercase border transition-colors cursor-pointer ${
                isDark
                  ? 'border-[#D8C7A5]/45 text-[#D8C7A5] hover:bg-[#D8C7A5]/12'
                  : 'border-[#B89448]/55 text-[#7A5E26] hover:bg-[#B89448]/10'
              }`}
            >
              {firstCardStyle === 'plane' ? (
                <>
                  <Send className="w-3 h-3" />
                  <span>Plane</span>
                </>
              ) : (
                <>
                  <BookOpen className="w-3 h-3" />
                  <span>Page</span>
                </>
              )}
            </button>
          )}

          {isInteractive && (
            <button
              type="button"
              aria-label="Close answer pop-out"
              onClick={closeFaqCard}
              className={`w-8 h-8 rounded-full flex items-center justify-center border transition-colors cursor-pointer shrink-0 ${
                isDark
                  ? 'border-[#D8C7A5]/35 hover:border-[#D8C7A5] text-[#F3F1EC]'
                  : 'border-[#B89448]/40 hover:border-[#9A7831] text-[#14171A]'
              }`}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Question + Answer Content */}
      <div className="relative z-10 space-y-3">
        <h2
          id={isInteractive ? 'faq-popout-question' : undefined}
          className="font-serif text-xl sm:text-2xl leading-snug font-normal tracking-tight text-balance"
        >
          {faq.question}
        </h2>

        <p
          className={`font-sans text-[13.5px] sm:text-sm leading-relaxed font-normal ${
            isDark ? 'text-[#D6DAE2]' : 'text-[#323842]'
          }`}
        >
          {faq.answer}
        </p>

        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-mono text-[#6D7380] dark:text-[#A0A7B4] pt-0.5">
          {faq.highlights.map((h, i) => (
            <React.Fragment key={h}>
              <span>{h}</span>
              {i < faq.highlights.length - 1 && <span aria-hidden="true">·</span>}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Pop-Out Footer Controls */}
      <div className="relative z-10 mt-5 pt-4 border-t border-[#B89448]/20 dark:border-[#D8C7A5]/15 flex flex-wrap items-center justify-between gap-2.5">
        <StudioButton
          type="button"
          shape="step"
          variant="gold"
          onClick={() => {
            if (!isInteractive) return;
            const route = faq.relatedRoute;
            closeFaqCard();
            onNavigateRoute(route);
          }}
          className="!py-2 !px-4 !min-h-[38px] text-[10px]"
        >
          <span>{faq.relatedLabel}</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </StudioButton>

        {filteredFaqs.length > 1 && (
          <div className="flex items-center gap-1.5">
            <StudioButton
              type="button"
              shape="ribbon"
              variant="outline"
              onClick={isInteractive ? goPrev : undefined}
              aria-label="Previous question"
              className="!px-3 !py-2 !min-h-[38px]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </StudioButton>
            <StudioButton
              type="button"
              shape="wing"
              variant="outline"
              onClick={isInteractive ? goNext : undefined}
              aria-label="Next question"
              className="!px-3 !py-2 !min-h-[38px]"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </StudioButton>
          </div>
        )}
      </div>
    </>
  );

  return (
    <section
      className={`pt-28 pb-20 px-4 sm:px-6 lg:px-8 min-h-screen transition-colors overflow-x-hidden ${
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
              Tap any golden-framed card to pop open the stacked deck—flip through each answer like a real card, or watch Card 01 tear off and soar as a paper aeroplane.
            </p>
          </div>

          <div className="relative w-full lg:w-80 shrink-0">
            <Search className="w-4 h-4 text-[#8E929A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search pricing, timelines, ArkAja..."
              className={`w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border focus:outline-none transition-colors ${
                isDark
                  ? 'bg-[#121418] border-[#D8C7A5]/30 text-[#FAF8F5] focus:border-[#D8C7A5]'
                  : 'bg-white border-[#B89448]/35 text-[#14171A] focus:border-[#9A7831]'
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

        {/* Stacked Golden-Bordered Rounded FAQ Card Grid */}
        {filteredFaqs.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredFaqs.map((faq, idx) => {
              const itemIndex = String(idx + 1).padStart(2, '0');
              const isSelected = activeFaqId === faq.id;

              return (
                <div key={faq.id} className="group relative pt-1.5 pr-1.5 pb-1.5">
                  {/* Second card tucked behind */}
                  <div
                    aria-hidden="true"
                    className={`absolute inset-x-2.5 top-2.5 bottom-0 rounded-2xl border transition-transform duration-300 ease-out rotate-[2.2deg] group-hover:rotate-[4.2deg] group-hover:translate-x-1 group-hover:translate-y-0.5 ${
                      isDark
                        ? 'bg-[#0e1014] border-[#D8C7A5]/22'
                        : 'bg-[#F5EEDD] border-[#C6A259]/35'
                    }`}
                  />
                  {/* First card tucked directly behind */}
                  <div
                    aria-hidden="true"
                    className={`absolute inset-x-1.5 top-1.5 bottom-1 rounded-2xl border transition-transform duration-300 ease-out -rotate-[1.4deg] group-hover:-rotate-[2.8deg] group-hover:-translate-x-0.5 group-hover:translate-y-0.5 ${
                      isDark
                        ? 'bg-[#12151c] border-[#D8C7A5]/32'
                        : 'bg-[#FBF6EA] border-[#C6A259]/50'
                    }`}
                  />

                  {/* Main golden-bordered rounded front card */}
                  <button
                    type="button"
                    onClick={() => openFaqCard(faq.id)}
                    className={`relative w-full text-left flex flex-col justify-between p-4 rounded-2xl border-[1.5px] transition-all duration-200 cursor-pointer group-hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A58B55] dark:focus-visible:outline-[#D8C7A5] min-h-[138px] ${
                      isSelected
                        ? isDark
                          ? 'bg-gradient-to-br from-[#1C2029] to-[#121418] border-[#E5D4B0] shadow-[0_14px_30px_-10px_rgba(216,199,165,0.3)]'
                          : 'bg-gradient-to-br from-[#FFFDF7] to-[#F3E9D4] border-[#9E7B32] shadow-[0_14px_30px_-10px_rgba(140,110,51,0.3)]'
                        : isDark
                        ? 'bg-gradient-to-br from-[#151820] to-[#101216] border-[#D8C7A5]/55 hover:border-[#E5D4B0] shadow-[0_10px_24px_-12px_rgba(0,0,0,0.7)]'
                        : 'bg-gradient-to-br from-[#FFFFFF] to-[#F9F3E6] border-[#B89448]/60 hover:border-[#9E7B32] shadow-[0_10px_24px_-12px_rgba(140,110,51,0.2)]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[10.5px] font-mono tracking-wider text-[#8C6E33] dark:text-[#D8C7A5] mb-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="tabular-nums font-semibold">{itemIndex}</span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{faq.categoryLabel}</span>
                        </div>
                        {idx === 0 && (
                          <span
                            title="First card launches as a paper plane or page flip"
                            className="shrink-0 text-[9px] uppercase tracking-widest opacity-80"
                          >
                            {firstCardStyle === 'plane' ? '✈' : '↗'}
                          </span>
                        )}
                      </div>

                      <h2 className="font-serif text-[1.1rem] leading-[1.3] font-normal tracking-tight group-hover:text-[#9A7831] dark:group-hover:text-[#E5D4B0] transition-colors">
                        {faq.question}
                      </h2>
                    </div>

                    <div className="pt-3 mt-2.5 border-t border-[#B89448]/20 dark:border-[#D8C7A5]/15 flex items-center justify-between text-[10px] font-mono tracking-[0.14em] uppercase text-[#6D7380] dark:text-[#9BA1AE]">
                      <span>Flip card</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#8C6E33] dark:text-[#D8C7A5] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                  </button>
                </div>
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

      {/* Stacked Golden-Bordered FAQ Deck Pop-Out */}
      {activeFaq && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="faq-popout-question"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/50 backdrop-blur-[3px] overflow-hidden"
          onClick={closeFaqCard}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="faq-popout-enter relative w-full max-w-[440px]"
            style={{ perspective: '1600px' }}
          >
            {/* Layered Card 3 (furthest behind, peeking lower-right) */}
            {peekCard2 && (
              <div
                aria-hidden="true"
                className={`absolute inset-0 rounded-[20px] pointer-events-none transition-all duration-300 translate-y-[18px] translate-x-[12px] rotate-[3deg] scale-[0.92] opacity-65 ${goldBackCardSurface}`}
              >
                <div className="absolute bottom-2.5 inset-x-4 flex justify-between text-[9px] font-mono tracking-widest uppercase text-[#8C6E33]/60 dark:text-[#D8C7A5]/50">
                  <span>{String(((activeIndex + 2) % filteredFaqs.length) + 1).padStart(2, '0')}</span>
                  <span className="truncate max-w-[180px]">{peekCard2.categoryLabel}</span>
                </div>
              </div>
            )}

            {/* Layered Card 2 (directly behind top card, peeking lower-left) */}
            {peekCard1 && (
              <div
                aria-hidden="true"
                className={`absolute inset-0 rounded-[20px] pointer-events-none transition-all duration-300 translate-y-[10px] -translate-x-[7px] -rotate-[1.8deg] scale-[0.96] opacity-90 ${goldBackCardSurface}`}
              >
                <div
                  className={`absolute inset-[5px] rounded-[15px] border ${
                    isDark ? 'border-[#D8C7A5]/15' : 'border-[#B89448]/22'
                  }`}
                />
                <div className="absolute bottom-2 inset-x-4 flex justify-between text-[9px] font-mono tracking-widest uppercase text-[#8C6E33]/75 dark:text-[#D8C7A5]/65">
                  <span>Next · {String(((activeIndex + 1) % filteredFaqs.length) + 1).padStart(2, '0')}</span>
                  <span className="truncate max-w-[210px]">{peekCard1.question}</span>
                </div>
              </div>
            )}

            {/* Active Front Golden Card */}
            <div
              key={activeFaq.id}
              className={`relative z-20 rounded-[20px] p-5 sm:p-6 ${goldCardSurface} ${
                incomingAnim === 'flip-prev'
                  ? 'faq-card-flip-prev'
                  : incomingAnim === 'promote'
                  ? 'faq-deck-promote'
                  : ''
              }`}
            >
              {renderCardBody(activeFaq, activeIndex, true)}
            </div>

            {/* Outgoing Card Layer (physical card flip / page flip / tear-to-plane) */}
            {leavingCard && (
              <div
                key={leavingCard.key}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-30"
              >
                {/* Actual leaving card */}
                <div
                  className={`absolute inset-0 rounded-[20px] p-5 sm:p-6 ${goldCardSurface} ${
                    leavingCard.kind === 'plane-first'
                      ? 'faq-tear-fold'
                      : leavingCard.kind === 'page-first'
                      ? 'faq-page-turn-first'
                      : 'faq-card-flip-next'
                  }`}
                >
                  {renderCardBody(leavingCard.faq, leavingCard.index, false)}
                  {/* Page-turn metallic gold sheen during flip */}
                  {leavingCard.kind === 'page-first' && (
                    <div
                      className={`absolute inset-0 rounded-[20px] bg-gradient-to-r ${
                        isDark
                          ? 'from-black/35 via-[#D8C7A5]/15 to-transparent'
                          : 'from-[#8C6E33]/18 via-white/40 to-transparent'
                      }`}
                    />
                  )}
                </div>

                {/* Perforated top tear strip drifting off for Card 01 Paper Plane */}
                {leavingCard.kind === 'plane-first' && (
                  <>
                    <div
                      className={`faq-tear-strip absolute -top-1 inset-x-0 h-5 rounded-t-[20px] border-t-[1.5px] border-x-[1.5px] ${
                        isDark
                          ? 'bg-[#191d26] border-[#D8C7A5]/70'
                          : 'bg-[#FFF9ED] border-[#B89448]/80'
                      }`}
                      style={{
                        clipPath:
                          'polygon(0% 0%, 100% 0%, 100% 70%, 92% 100%, 84% 62%, 76% 100%, 67% 58%, 58% 98%, 50% 62%, 41% 100%, 32% 60%, 23% 98%, 14% 62%, 6% 100%, 0% 72%)',
                      }}
                    />

                    {/* Subtle curved gold dotted flight trail */}
                    <svg
                      viewBox="0 0 540 240"
                      fill="none"
                      className="absolute left-1/2 top-1/2 -translate-x-[18%] -translate-y-[82%] w-[460px] sm:w-[540px] h-[220px] overflow-visible"
                    >
                      <path
                        d="M 20 198 C 120 175, 220 92, 345 64 C 415 48, 470 28, 520 6"
                        stroke={isDark ? '#D8C7A5' : '#A58B55'}
                        strokeWidth="2"
                        strokeLinecap="round"
                        className="faq-plane-trail"
                      />
                    </svg>

                    {/* Origami Golden Paper Aeroplane taking flight */}
                    <div className="faq-paper-plane-fly absolute left-1/2 top-1/2 -ml-9 -mt-7 w-20 h-14 drop-shadow-[0_12px_18px_rgba(165,139,85,0.45)]">
                      <svg viewBox="0 0 96 64" fill="none" className="w-full h-full">
                        {/* Top bright wing */}
                        <polygon
                          points="4,24 94,6 32,38"
                          fill={isDark ? '#E9D9B8' : '#FFFDF6'}
                          stroke={isDark ? '#D8C7A5' : '#A58B55'}
                          strokeWidth="1.6"
                          strokeLinejoin="round"
                        />
                        {/* Inner crease fold */}
                        <polygon
                          points="32,38 94,6 44,46"
                          fill={isDark ? '#B99C67' : '#DFC793'}
                          stroke={isDark ? '#8C6E33' : '#A58B55'}
                          strokeWidth="1.2"
                          strokeLinejoin="round"
                        />
                        {/* Lower shaded tail keel */}
                        <polygon
                          points="32,38 44,46 36,58"
                          fill={isDark ? '#8C6E33' : '#C3A361'}
                          stroke={isDark ? '#6D5422' : '#967432'}
                          strokeWidth="1.1"
                          strokeLinejoin="round"
                        />
                        {/* Right wing flap */}
                        <polygon
                          points="44,46 94,6 68,54"
                          fill={isDark ? '#D8C7A5' : '#F4E8CA'}
                          stroke={isDark ? '#A58B55' : '#A58B55'}
                          strokeWidth="1.5"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Subtle helper hint right beneath the deck */}
            <p className="relative z-10 mt-6 text-center text-[10.5px] font-mono tracking-[0.14em] uppercase text-[#E9DEC8]/90">
              {activeIndex === 0
                ? `Click Next to ${
                    firstCardStyle === 'plane'
                      ? 'tear & fly Card 01 like a paper plane'
                      : 'flip Card 01 like a page'
                  }`
                : 'Click Next / Prev or use arrow keys to flip the deck'}
            </p>
          </div>
        </div>
      )}
    </section>
  );
};

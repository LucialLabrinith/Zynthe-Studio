import React, { useState, useRef, useCallback, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  MoveHorizontal,
  X,
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Lock,
  ArrowUpRight,
  Sparkles,
  Laptop,
  Smartphone,
  RotateCcw,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { LiveCakeShopDemo } from './LiveCakeShopDemo';
import { LiveNexoraDemo } from './LiveNexoraDemo';
import { StudioButton } from './StudioButton';

interface RedesignDemoItem {
  id: 'cute' | 'professional';
  styleTag: string;
  title: string;
  subtitle: string;
  url: string;
  beforeSrc: string;
  afterSrc: string;
  afterBg: string;
  accentHex: string;
}

const REDESIGN_DEMOS: RedesignDemoItem[] = [
  {
    id: 'cute',
    styleTag: 'Bakery Storefront',
    title: "Vera's Cake Shop",
    subtitle: 'WhatsApp ordering storefront, interactive cake customizer & cart',
    url: 'verascakeshop.in',
    beforeSrc: '/assets/redesign-demos/vera-before.png',
    afterSrc: '/assets/redesign-demos/vera-after.png',
    afterBg: '#FDF5F1',
    accentHex: '#D85A7F',
  },
  {
    id: 'professional',
    styleTag: 'SaaS Platform',
    title: 'Nexora',
    subtitle: 'Edge telemetry dashboard, pricing estimator & workspace launcher',
    url: 'nexora.io',
    beforeSrc: '/assets/redesign-demos/nexora-before.png',
    afterSrc: '/assets/redesign-demos/nexora-after.png',
    afterBg: '#F8F5FC',
    accentHex: '#7C4DFF',
  },
];

const INITIAL_POSITION = 50;

export const BeforeAfterSlider: React.FC = () => {
  const { isDark } = useTheme();
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [isLiveCakeOpen, setIsLiveCakeOpen] = useState<boolean>(false);
  const [isLiveNexoraOpen, setIsLiveNexoraOpen] = useState<boolean>(false);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [inlinePreviewMode, setInlinePreviewMode] = useState<'after' | 'before'>('after');
  const [deviceFrame, setDeviceFrame] = useState<'mac' | 'iphone'>('mac');
  const [position, setPosition] = useState<number>(INITIAL_POSITION);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [showPullHint, setShowPullHint] = useState<boolean>(true);
  const [viewportWidth, setViewportWidth] = useState<number>(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const activeDemo = REDESIGN_DEMOS[activeIndex];

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const demoParam = params.get('demo');
    if (demoParam === 'cake-shop' || window.location.hash === '#cake-shop-demo') {
      setIsLiveCakeOpen(true);
    } else if (demoParam === 'nexora' || window.location.hash === '#nexora-demo') {
      setIsLiveNexoraOpen(true);
    }
  }, []);

  const openLiveDemoFor = (id: 'cute' | 'professional') => {
    setIsOpen(false);
    if (id === 'cute') setIsLiveCakeOpen(true);
    else setIsLiveNexoraOpen(true);
  };

  useEffect(() => {
    if (!isOpen) return;
    const el = containerRef.current;
    if (!el) return;

    const updateWidth = () => {
      setViewportWidth(el.clientWidth);
    };
    updateWidth();

    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    window.addEventListener('resize', updateWidth);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateWidth);
    };
  }, [isOpen, activeIndex]);

  const updatePositionFromClientX = useCallback((clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const rawPercent = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.max(0, Math.min(100, rawPercent));
    setPosition(clamped);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button[data-slider-action]')) {
      return;
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    setShowPullHint(false);
    setIsDragging(true);
    updatePositionFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updatePositionFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
  };

  const slideToAfter = useCallback(() => {
    setShowPullHint(false);
    setIsDragging(false);
    setPosition(0);
  }, []);

  const slideToBefore = useCallback(() => {
    setShowPullHint(false);
    setIsDragging(false);
    setPosition(100);
  }, []);

  const slideToSplit = useCallback(() => {
    setShowPullHint(false);
    setIsDragging(false);
    setPosition(50);
  }, []);

  const handleLeftArrowClick = useCallback(() => {
    setShowPullHint(false);
    setIsDragging(false);
    setPosition((prev) => (prev > 60 ? 50 : 0));
  }, []);

  const handleRightArrowClick = useCallback(() => {
    setShowPullHint(false);
    setIsDragging(false);
    setPosition((prev) => (prev < 40 ? 50 : 100));
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handleLeftArrowClick();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleRightArrowClick();
    } else if (e.key === 'Home') {
      e.preventDefault();
      slideToAfter();
    } else if (e.key === 'End') {
      e.preventDefault();
      slideToBefore();
    }
  };

  const handleSwitchDemo = (idx: number) => {
    setActiveIndex(idx);
    setPosition(INITIAL_POSITION);
    setShowPullHint(true);
  };

  const openDemoAt = (idx: number) => {
    setActiveIndex(idx);
    setPosition(INITIAL_POSITION);
    setShowPullHint(true);
    setIsOpen(true);
  };

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onEsc);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onEsc);
    };
  }, [isOpen]);

  const panelTransition = isDragging
    ? 'none'
    : 'width 0.55s cubic-bezier(0.22, 1, 0.36, 1)';
  const handleTransition = isDragging
    ? 'none'
    : 'left 0.55s cubic-bezier(0.22, 1, 0.36, 1)';

  const isMobileViewport = viewportWidth > 0 && viewportWidth < 640;
  const paneMinWidth = viewportWidth
    ? `${Math.round(isMobileViewport ? viewportWidth : viewportWidth * 0.5)}px`
    : '50%';

  const beforeDimOpacity =
    position < 28 ? Math.min(0.42, ((28 - position) / 28) * 0.42) : 0;
  const afterDimOpacity =
    100 - position < 28 ? Math.min(0.42, ((28 - (100 - position)) / 28) * 0.42) : 0;

  // Fullscreen Apple macOS Safari Comparison Window Modal
  const modalContent = (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4 md:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Apple Safari Website Redesign Comparison"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-black/75 backdrop-blur-md cursor-pointer"
            aria-hidden="true"
          />

          {/* Apple macOS Sequoia Window Shell */}
          <motion.div
            initial={{ opacity: 0, scale: 0.985, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.985, y: 8 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className={`relative z-10 w-full h-full flex flex-col rounded-[22px] border overflow-hidden shadow-[0_40px_110px_-20px_rgba(0,0,0,0.85)] ${
              isDark
                ? 'bg-[#17191f] border-white/[0.16] text-[#FAF8F5]'
                : 'bg-[#F5F5F7] border-black/[0.14] text-[#1D1D1F]'
            }`}
          >
            {/* Unified Apple Safari Toolbar */}
            <div
              className={`px-4 sm:px-6 py-2.5 border-b flex flex-wrap items-center justify-between gap-3 shrink-0 ${
                isDark
                  ? 'bg-[#20232b] border-white/[0.1]'
                  : 'bg-[#ECECEF]/95 border-black/[0.08]'
              }`}
            >
              {/* Left: macOS Traffic Lights + Tab Switcher */}
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 shrink-0" aria-hidden="true">
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="w-3 h-3 rounded-full bg-[#FF5F56] hover:brightness-90 cursor-pointer"
                    aria-label="Close Safari window"
                  />
                  <span className="w-3 h-3 rounded-full bg-[#FFBD2E]" />
                  <span className="w-3 h-3 rounded-full bg-[#27C93F]" />
                </div>

                {/* Apple Segmented Site Tabs */}
                <div
                  className={`inline-flex p-0.5 rounded-lg ${
                    isDark ? 'bg-black/35' : 'bg-black/[0.06]'
                  }`}
                >
                  {REDESIGN_DEMOS.map((demo, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <button
                        key={demo.id}
                        type="button"
                        onClick={() => handleSwitchDemo(idx)}
                        className={`px-3 py-1 rounded-md text-[11px] font-medium transition-all cursor-pointer ${
                          isActive
                            ? isDark
                              ? 'bg-[#2f333e] text-white shadow-sm'
                              : 'bg-white text-[#1D1D1F] shadow-sm'
                            : isDark
                            ? 'text-[#A6ABB6] hover:text-white'
                            : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                        }`}
                      >
                        {demo.title}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Center: Safari Address Pill */}
              <div
                className={`hidden md:flex items-center justify-center gap-1.5 px-4 py-1 rounded-lg min-w-[230px] text-[11px] font-medium ${
                  isDark
                    ? 'bg-black/35 text-[#D1D5DB] border border-white/[0.08]'
                    : 'bg-white/90 text-[#1D1D1F] border border-black/[0.06] shadow-xs'
                }`}
              >
                <Lock className="w-3 h-3 opacity-60 shrink-0" />
                <span>{activeDemo.url}</span>
              </div>

              {/* Right: Apple Segmented View Switch + Interactive Live Trigger + Close */}
              <div className="flex items-center gap-2 ml-auto">
                <div
                  className={`hidden sm:inline-flex p-0.5 rounded-lg ${
                    isDark ? 'bg-black/35' : 'bg-black/[0.06]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={slideToBefore}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all cursor-pointer ${
                      position >= 85
                        ? isDark
                          ? 'bg-[#D8C7A5] text-[#0b0c0e]'
                          : 'bg-white text-[#1D1D1F] shadow-sm'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                  >
                    Before
                  </button>
                  <button
                    type="button"
                    onClick={slideToSplit}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all cursor-pointer ${
                      position > 15 && position < 85
                        ? isDark
                          ? 'bg-[#D8C7A5] text-[#0b0c0e]'
                          : 'bg-white text-[#1D1D1F] shadow-sm'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                  >
                    50 / 50
                  </button>
                  <button
                    type="button"
                    onClick={slideToAfter}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all cursor-pointer ${
                      position <= 15
                        ? isDark
                          ? 'bg-[#D8C7A5] text-[#0b0c0e]'
                          : 'bg-white text-[#1D1D1F] shadow-sm'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                  >
                    After
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => openLiveDemoFor(activeDemo.id)}
                  className="px-3.5 py-1.5 rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white text-[11px] font-medium transition-colors inline-flex items-center gap-1.5 cursor-pointer shrink-0 shadow-sm"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Open Live Site</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className={`p-1.5 rounded-full border transition-colors cursor-pointer ${
                    isDark
                      ? 'border-white/15 bg-white/5 hover:bg-white/10 text-white'
                      : 'border-black/10 bg-white hover:bg-black/5 text-[#1D1D1F]'
                  }`}
                  aria-label="Close Safari Comparison"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Safari Push-Aside Comparison Canvas */}
            <div
              ref={containerRef}
              role="slider"
              tabIndex={0}
              aria-label={`${activeDemo.title} Before and After website comparison slider`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(position)}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onKeyDown={handleKeyDown}
              className="relative flex-1 min-h-0 w-full overflow-hidden flex select-none touch-none cursor-ew-resize focus:outline-none"
            >
              {/* LEFT PANE: BEFORE */}
              <div
                className="relative h-full overflow-hidden shrink-0 bg-white"
                style={{ width: `${position}%`, transition: panelTransition }}
              >
                <div
                  className="absolute top-0 right-0 bottom-0 bg-white flex items-center justify-center p-2 sm:p-4"
                  style={{ minWidth: paneMinWidth, width: '100%' }}
                >
                  <img
                    key={`${activeDemo.id}-before`}
                    src={activeDemo.beforeSrc}
                    alt={`${activeDemo.title} — Before generic website`}
                    draggable={false}
                    className="w-full h-full object-contain object-center block select-none pointer-events-none"
                  />
                  <div className="pointer-events-none absolute bottom-3 left-3 px-3 py-1 rounded-full bg-black/75 backdrop-blur-md text-white text-[10px] font-medium">
                    Before · Generic Layout
                  </div>
                  <div
                    className="pointer-events-none absolute inset-0 bg-black transition-opacity duration-150"
                    style={{ opacity: beforeDimOpacity }}
                  />
                </div>
              </div>

              {/* RIGHT PANE: AFTER */}
              <div
                className="relative h-full overflow-hidden shrink-0"
                style={{
                  width: `${100 - position}%`,
                  transition: panelTransition,
                  backgroundColor: activeDemo.afterBg,
                }}
              >
                <div
                  className="absolute top-0 left-0 bottom-0 flex items-center justify-center p-1 sm:p-2"
                  style={{
                    minWidth: paneMinWidth,
                    width: '100%',
                    backgroundColor: activeDemo.afterBg,
                  }}
                >
                  <img
                    key={`${activeDemo.id}-after`}
                    src={activeDemo.afterSrc}
                    alt={`${activeDemo.title} — After Zynthe Studio redesign`}
                    draggable={false}
                    className="w-full h-full object-contain object-center block select-none pointer-events-none"
                  />
                  <button
                    type="button"
                    data-slider-action="live-demo"
                    onClick={(e) => {
                      e.stopPropagation();
                      openLiveDemoFor(activeDemo.id);
                    }}
                    className="pointer-events-auto absolute bottom-3 right-3 px-4 py-2 rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white text-[11px] font-medium shadow-lg inline-flex items-center gap-1.5 transition-transform hover:scale-105 cursor-pointer z-10"
                  >
                    <span>Try Live Interactive Site</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <div
                    className="pointer-events-none absolute inset-0 bg-black transition-opacity duration-150"
                    style={{ opacity: afterDimOpacity }}
                  />
                </div>
              </div>

              {/* VERTICAL APPLE HANDLE */}
              <div
                className="pointer-events-none absolute top-0 bottom-0 z-20 -translate-x-1/2"
                style={{ left: `${position}%`, transition: handleTransition }}
              >
                <div className="h-full w-[2.5px] bg-[#0071E3] shadow-[0_0_18px_rgba(0,113,227,0.55)]" />
                <div
                  className={`pointer-events-auto absolute top-1/2 -translate-y-1/2 flex items-center rounded-full border transition-transform duration-150 overflow-hidden backdrop-blur-md ${
                    position < 8
                      ? 'left-2 translate-x-0'
                      : position > 92
                      ? 'right-2 translate-x-0'
                      : 'left-1/2 -translate-x-1/2'
                  } ${isDragging ? 'scale-105' : 'scale-100'} ${
                    isDark
                      ? 'bg-[#1c1e24]/90 border-white/25 text-white shadow-2xl'
                      : 'bg-white/95 border-black/15 text-[#1D1D1F] shadow-xl'
                  }`}
                >
                  <button
                    type="button"
                    data-slider-action="left"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleLeftArrowClick();
                    }}
                    aria-label="Slide left to expand After"
                    className="w-9 h-10 flex items-center justify-center hover:bg-[#0071E3] hover:text-white transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <div className="w-7 h-10 flex items-center justify-center border-x border-black/10 dark:border-white/15 cursor-ew-resize">
                    <MoveHorizontal className="w-3.5 h-3.5 opacity-75" />
                  </div>
                  <button
                    type="button"
                    data-slider-action="right"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRightArrowClick();
                    }}
                    aria-label="Slide right to expand Before"
                    className="w-9 h-10 flex items-center justify-center hover:bg-[#0071E3] hover:text-white transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <AnimatePresence>
                  {showPullHint && (
                    <motion.button
                      type="button"
                      data-slider-action="reveal"
                      onClick={(e) => {
                        e.stopPropagation();
                        slideToAfter();
                      }}
                      initial={{ opacity: 0, y: 10, scale: 0.94 }}
                      animate={{ opacity: 1, y: [0, -4, 0], scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{
                        opacity: { duration: 0.25 },
                        y: { repeat: Infinity, duration: 1.8, ease: 'easeInOut' },
                      }}
                      className="pointer-events-auto cursor-pointer absolute top-1/2 left-1/2 -translate-x-1/2 -mt-[68px] whitespace-nowrap z-30"
                    >
                      <div className="px-4 py-1.5 rounded-full bg-[#1D1D1F] text-white text-[11px] font-medium flex items-center gap-1.5 shadow-xl border border-white/15">
                        <ArrowLeft className="w-3 h-3" />
                        <span>Drag or tap to compare</span>
                        <ArrowRight className="w-3 h-3" />
                      </div>
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  // =========================================================================
  // HOMEPAGE: APPLE STUDIO DISPLAY & macOS SAFARI HARDWARE SHOWCASE
  // =========================================================================
  return (
    <>
      <div className="space-y-8">
        {/* Clean Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="text-[11px] font-mono tracking-[0.26em] uppercase text-[#8C6E33] dark:text-[#D8C7A5] font-semibold block mb-2">
              APPLE SAFARI &amp; DEVICE PREVIEW · LIVE WEB BUILDS
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-normal tracking-tight">
              Website Builds &amp; Interactive Studio Display
            </h2>
            <p
              className={`font-sans text-sm sm:text-base font-light mt-2 max-w-2xl ${
                isDark ? 'text-[#9BA1AE]' : 'text-[#555B66]'
              }`}
            >
              Inspect our coded websites inside an Apple macOS Safari &amp; iPhone frame—switch projects, compare before/after transformations, or launch the full live storefront.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <StudioButton
              type="button"
              shape="chamfer"
              variant="gold"
              onClick={() => openLiveDemoFor(activeDemo.id)}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Launch {activeDemo.title} Live</span>
            </StudioButton>

            <StudioButton
              type="button"
              shape="ticket"
              variant="outline"
              onClick={() => openDemoAt(activeIndex)}
            >
              <MoveHorizontal className="w-3.5 h-3.5 text-[#8C6E33] dark:text-[#D8C7A5]" />
              <span>Compare Before &amp; After</span>
            </StudioButton>
          </div>
        </div>

        {/* Anodized Apple Studio Display Outer Shell */}
        <div className="flex flex-col items-center">
          <div
            className={`w-full rounded-[26px] p-2.5 sm:p-4 border transition-colors shadow-[0_32px_70px_-24px_rgba(0,0,0,0.28)] ${
              isDark
                ? 'bg-gradient-to-b from-[#23262e] to-[#15171c] border-white/[0.14]'
                : 'bg-gradient-to-b from-[#EAEAEA] to-[#D6D7DC] border-[#BDBFC7]'
            }`}
          >
            {/* Inner Rounded macOS Display Screen */}
            <div
              className={`rounded-[16px] overflow-hidden border flex flex-col ${
                isDark
                  ? 'bg-[#111317] border-white/10 text-[#F5F5F7]'
                  : 'bg-[#FFFFFF] border-black/[0.08] text-[#1D1D1F]'
              }`}
            >
              {/* macOS Sequoia Safari Top Window Chrome */}
              <div
                className={`px-3.5 sm:px-5 py-2.5 border-b flex flex-wrap items-center justify-between gap-3 ${
                  isDark
                    ? 'bg-[#1c1f27] border-white/[0.09]'
                    : 'bg-[#F5F5F7] border-black/[0.07]'
                }`}
              >
                {/* macOS Window Traffic Lights + Project Tabs */}
                <div className="flex items-center gap-3.5">
                  <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                    <span className="w-3 h-3 rounded-full bg-[#FF5F56] shadow-xs" />
                    <span className="w-3 h-3 rounded-full bg-[#FFBD2E] shadow-xs" />
                    <span className="w-3 h-3 rounded-full bg-[#27C93F] shadow-xs" />
                  </div>

                  {/* Apple Segmented Site Switcher */}
                  <div
                    className={`inline-flex p-0.5 rounded-lg ${
                      isDark ? 'bg-black/40' : 'bg-black/[0.06]'
                    }`}
                  >
                    {REDESIGN_DEMOS.map((demo, idx) => {
                      const active = idx === activeIndex;
                      return (
                        <button
                          key={demo.id}
                          type="button"
                          onClick={() => setActiveIndex(idx)}
                          className={`px-3 py-1 rounded-md text-[11px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                            active
                              ? isDark
                                ? 'bg-[#2c303b] text-white shadow-sm'
                                : 'bg-white text-[#1D1D1F] shadow-sm'
                              : isDark
                              ? 'text-[#9BA1AE] hover:text-white'
                              : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                          }`}
                        >
                          {demo.title}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Centered Safari Smart Search Bar Pill */}
                <div
                  className={`hidden lg:flex items-center justify-between gap-3 px-3.5 py-1 rounded-lg min-w-[260px] text-[11px] ${
                    isDark
                      ? 'bg-[#111318] text-[#D1D5DB] border border-white/[0.08]'
                      : 'bg-white text-[#1D1D1F] border border-black/[0.07] shadow-xs'
                  }`}
                >
                  <div className="flex items-center gap-1.5 mx-auto">
                    <Lock className="w-3 h-3 text-[#27C93F] shrink-0" />
                    <span className="font-medium">{activeDemo.url}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setInlinePreviewMode((m) => (m === 'after' ? 'before' : 'after'))
                    }
                    title="Toggle After / Before preview"
                    className="opacity-55 hover:opacity-100 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                  </button>
                </div>

                {/* Right: After/Before Toggle + Mac / iPhone Switch */}
                <div className="flex items-center gap-2 ml-auto">
                  <div
                    className={`inline-flex p-0.5 rounded-lg ${
                      isDark ? 'bg-black/40' : 'bg-black/[0.06]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setInlinePreviewMode('after')}
                      className={`px-2.5 py-1 rounded-md text-[10.5px] font-medium transition-all cursor-pointer ${
                        inlinePreviewMode === 'after'
                          ? isDark
                            ? 'bg-[#2c303b] text-white shadow-sm'
                            : 'bg-white text-[#1D1D1F] shadow-sm'
                          : 'opacity-65 hover:opacity-100'
                      }`}
                    >
                      Zynthe Build
                    </button>
                    <button
                      type="button"
                      onClick={() => setInlinePreviewMode('before')}
                      className={`px-2.5 py-1 rounded-md text-[10.5px] font-medium transition-all cursor-pointer ${
                        inlinePreviewMode === 'before'
                          ? isDark
                            ? 'bg-[#2c303b] text-white shadow-sm'
                            : 'bg-white text-[#1D1D1F] shadow-sm'
                          : 'opacity-65 hover:opacity-100'
                      }`}
                    >
                      Before
                    </button>
                  </div>

                  <div
                    className={`inline-flex p-0.5 rounded-lg ${
                      isDark ? 'bg-black/40' : 'bg-black/[0.06]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setDeviceFrame('mac')}
                      aria-label="Mac Safari desktop view"
                      className={`p-1.5 rounded-md transition-all cursor-pointer ${
                        deviceFrame === 'mac'
                          ? isDark
                            ? 'bg-[#2c303b] text-white shadow-sm'
                            : 'bg-white text-[#1D1D1F] shadow-sm'
                          : 'opacity-60 hover:opacity-100'
                      }`}
                    >
                      <Laptop className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeviceFrame('iphone')}
                      aria-label="iPhone mobile view"
                      className={`p-1.5 rounded-md transition-all cursor-pointer ${
                        deviceFrame === 'iphone'
                          ? isDark
                            ? 'bg-[#2c303b] text-white shadow-sm'
                            : 'bg-white text-[#1D1D1F] shadow-sm'
                          : 'opacity-60 hover:opacity-100'
                      }`}
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Screen Viewport Inside Apple Hardware */}
              <div
                className="relative w-full min-h-[340px] sm:min-h-[450px] lg:min-h-[500px] flex items-center justify-center p-4 sm:p-6 overflow-hidden cursor-pointer group"
                style={{
                  backgroundColor:
                    inlinePreviewMode === 'before' ? '#FFFFFF' : activeDemo.afterBg,
                }}
                onClick={() => openLiveDemoFor(activeDemo.id)}
              >
                {deviceFrame === 'mac' ? (
                  <img
                    src={
                      inlinePreviewMode === 'before'
                        ? activeDemo.beforeSrc
                        : activeDemo.afterSrc
                    }
                    alt={`${activeDemo.title} — ${inlinePreviewMode} preview`}
                    referrerPolicy="no-referrer"
                    className="w-full max-h-[470px] object-contain rounded-lg shadow-sm group-hover:scale-[1.01] transition-transform duration-300"
                  />
                ) : (
                  /* Realistic Apple iPhone Titanium Frame with Dynamic Island */
                  <div className="w-[270px] sm:w-[300px] h-[460px] rounded-[44px] border-[9px] border-[#1d1f24] bg-white shadow-[0_28px_60px_-16px_rgba(0,0,0,0.45)] overflow-hidden flex flex-col relative">
                    <div className="h-6 bg-white/95 flex items-center justify-center shrink-0 pt-1.5">
                      <div className="w-20 h-4 rounded-full bg-[#111215]" aria-hidden="true" />
                    </div>
                    <div className="flex-1 min-h-0 overflow-hidden bg-white p-1.5">
                      <img
                        src={
                          inlinePreviewMode === 'before'
                            ? activeDemo.beforeSrc
                            : activeDemo.afterSrc
                        }
                        alt={`${activeDemo.title} iPhone view`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top rounded-[24px]"
                      />
                    </div>
                  </div>
                )}

                {/* Subtle Floating Apple Action Bar inside Screen Bottom */}
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="absolute bottom-4 inset-x-4 flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-black/75 backdrop-blur-md text-white shadow-xl border border-white/15"
                >
                  <div className="min-w-0">
                    <span className="text-[10px] uppercase tracking-wider text-white/65 block">
                      {activeDemo.styleTag} · {inlinePreviewMode === 'after' ? 'Custom Redesign' : 'Before Layout'}
                    </span>
                    <span className="text-xs sm:text-sm font-medium truncate block">
                      {activeDemo.title} — {activeDemo.subtitle}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openDemoAt(activeIndex)}
                      className="px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-[11px] font-medium transition-colors cursor-pointer"
                    >
                      Split Compare
                    </button>
                    <button
                      type="button"
                      onClick={() => openLiveDemoFor(activeDemo.id)}
                      className="px-4 py-1.5 rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white text-[11px] font-medium transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Open Interactive App</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Machined Aluminum Apple Studio Display Neck & Stand Base */}
          <div className="hidden sm:flex flex-col items-center pointer-events-none select-none" aria-hidden="true">
            <div
              className={`w-28 h-8 border-x ${
                isDark
                  ? 'bg-gradient-to-b from-[#17191f] to-[#23262e] border-white/10'
                  : 'bg-gradient-to-b from-[#C9CBD1] to-[#E2E3E8] border-black/10'
              }`}
            />
            <div
              className={`w-56 h-2.5 rounded-b-lg shadow-md border ${
                isDark
                  ? 'bg-gradient-to-r from-[#1f2229] via-[#2c303a] to-[#1f2229] border-white/10'
                  : 'bg-gradient-to-r from-[#D3D5DC] via-[#F2F3F6] to-[#D3D5DC] border-black/10'
              }`}
            />
          </div>
        </div>
      </div>

      {typeof document !== 'undefined' ? createPortal(modalContent, document.body) : null}

      <LiveCakeShopDemo
        isOpen={isLiveCakeOpen}
        onClose={() => setIsLiveCakeOpen(false)}
        onSwitchToCompare={() => {
          setIsLiveCakeOpen(false);
          openDemoAt(0);
        }}
      />

      <LiveNexoraDemo
        isOpen={isLiveNexoraOpen}
        onClose={() => setIsLiveNexoraOpen(false)}
        onSwitchToCompare={() => {
          setIsLiveNexoraOpen(false);
          openDemoAt(1);
        }}
      />
    </>
  );
};

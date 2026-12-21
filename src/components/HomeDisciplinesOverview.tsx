import React from 'react';
import { ArrowUpRight, SlidersHorizontal, CreditCard, HelpCircle, Send } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { STUDIO_SERVICES } from '../data/servicesData';
import { StudioButton, type ButtonShape } from './StudioButton';

interface HomeDisciplinesOverviewProps {
  onSelectService: (serviceId: string) => void;
  onNavigateRoute: (path: string) => void;
}

const CARD_CTA_SHAPES: ButtonShape[] = [
  'chamfer',
  'arch',
  'ticket',
  'wing',
  'leaf',
  'step',
  'wing-rev',
  'crest',
];

export const HomeDisciplinesOverview: React.FC<HomeDisciplinesOverviewProps> = ({
  onSelectService,
  onNavigateRoute,
}) => {
  const { isDark } = useTheme();

  const processSteps = [
    { num: '01', title: 'Scope', detail: 'Pick fixed packages or checkboxes on /builder.' },
    { num: '02', title: 'Direction', detail: 'Visual art direction tailored to your sector.' },
    { num: '03', title: 'Build', detail: '48–72h rapid engineering & deployment.' },
    { num: '04', title: 'Launch', detail: 'Custom domain live with SEO & schema ready.' },
  ];

  return (
    <section
      id="services"
      className={`py-20 sm:py-24 px-4 sm:px-6 lg:px-8 border-b transition-colors ${
        isDark
          ? 'bg-[#0d0f13] border-[#1f2228] text-[#F3F1EC]'
          : 'bg-[#FAF8F5] border-[#E8E2D7] text-[#14171A]'
      }`}
    >
      <div className="max-w-7xl mx-auto">
        {/* Clean Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <span className="text-[11px] font-mono tracking-[0.28em] uppercase text-[#8C6E33] dark:text-[#D8C7A5] font-semibold block mb-2.5">
              CLICKABLE DISCIPLINE PAGES · TRANSPARENT RATES
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-normal tracking-tight mb-3">
              Services, Scope &amp; Dedicated Detail Pages
            </h2>
            <p
              className={`font-sans text-sm sm:text-base font-light leading-relaxed ${
                isDark ? 'text-[#A6ABB5]' : 'text-[#555B66]'
              }`}
            >
              Rather than crowding the homepage with long checklists, open any service card below to inspect deliverables, 3D concept frames, and booking options—or jump straight to our Configurator, Rate Card, or FAQ page.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <StudioButton
              type="button"
              shape="chamfer"
              variant="gold"
              onClick={() => onNavigateRoute('/builder')}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Scope Configurator</span>
            </StudioButton>
            <StudioButton
              type="button"
              shape="ticket"
              variant="outline"
              onClick={() => onNavigateRoute('/pricing')}
            >
              <CreditCard className="w-3.5 h-3.5 text-[#8C6E33] dark:text-[#D8C7A5]" />
              <span>Full Rate Card</span>
            </StudioButton>
          </div>
        </div>

        {/* 8 Clickable Service Cards (Routes to /services/:id) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-14">
          {STUDIO_SERVICES.map((svc, idx) => {
            const btnShape = CARD_CTA_SHAPES[idx % CARD_CTA_SHAPES.length];
            return (
              <div
                key={svc.id}
                onClick={() => onSelectService(svc.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectService(svc.id);
                  }
                }}
                className={`group p-6 border flex flex-col justify-between gap-5 cursor-pointer transition-all duration-200 ${
                  isDark
                    ? 'bg-[#121418] border-white/[0.09] hover:border-[#D8C7A5]/65'
                    : 'bg-[#FFFFFF] border-[#14171A]/[0.09] hover:border-[#A58B55]/65 shadow-sm'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-[#8C6E33] dark:text-[#D8C7A5] font-semibold">
                      0{idx + 1} · {svc.category || 'STUDIO'}
                    </span>
                    <span className="text-xs font-mono font-semibold text-[#14171A] dark:text-[#FAF8F5]">
                      {svc.priceText}
                    </span>
                  </div>
                  <h3 className="font-serif text-xl sm:text-2xl font-normal tracking-tight mb-2 group-hover:text-[#8C6E33] dark:group-hover:text-[#D8C7A5] transition-colors">
                    {svc.title}
                  </h3>
                  <p
                    className={`text-xs font-light leading-relaxed line-clamp-3 ${
                      isDark ? 'text-[#9BA1AE]' : 'text-[#555B66]'
                    }`}
                  >
                    {svc.description}
                  </p>
                </div>

                <div className="pt-2">
                  <StudioButton
                    type="button"
                    shape={btnShape}
                    variant="outline"
                    className="w-full justify-between text-[10px]"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectService(svc.id);
                    }}
                  >
                    <span>Open Service Page</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </StudioButton>
                </div>
              </div>
            );
          })}
        </div>

        {/* Concise 4-Step Workflow Strip + Quick Links to Sub-Pages */}
        <div
          className={`p-6 sm:p-8 border flex flex-col lg:flex-row lg:items-center justify-between gap-8 ${
            isDark
              ? 'bg-[#121418] border-white/[0.09]'
              : 'bg-[#FFFFFF] border-[#14171A]/[0.09]'
          }`}
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 flex-1">
            {processSteps.map((st) => (
              <div key={st.num} className="space-y-1">
                <span className="text-[10px] font-mono tracking-[0.22em] uppercase text-[#8C6E33] dark:text-[#D8C7A5] font-semibold block">
                  {st.num} · {st.title}
                </span>
                <p className={`text-xs font-light ${isDark ? 'text-[#A6ABB5]' : 'text-[#555B66]'}`}>
                  {st.detail}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <StudioButton
              type="button"
              shape="arch"
              variant="outline"
              onClick={() => onNavigateRoute('/faq')}
            >
              <HelpCircle className="w-3.5 h-3.5 text-[#8C6E33] dark:text-[#D8C7A5]" />
              <span>Questions &amp; FAQ</span>
            </StudioButton>

            <StudioButton
              type="button"
              shape="wing"
              variant="primary"
              onClick={() => onNavigateRoute('/enquire')}
            >
              <Send className="w-3.5 h-3.5" />
              <span>Start Brief</span>
            </StudioButton>
          </div>
        </div>
      </div>
    </section>
  );
};

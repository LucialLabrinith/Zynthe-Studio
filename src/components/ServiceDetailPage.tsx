import React, { useMemo } from 'react';
import { ServiceItem, Project } from '../types';
import { useTheme } from '../context/ThemeContext';
import { ThreeDGalleryStage, ThreeDGalleryItem } from './ThreeDGalleryStage';
import { StudioButton } from './StudioButton';
import { ArrowLeft, ArrowUpRight, Check, Layers } from 'lucide-react';
import { getEmbeddedAsset } from '../data/embeddedAssets';
import { BeforeAfterSlider } from './BeforeAfterSlider';

interface ServiceDetailPageProps {
  service: ServiceItem;
  allServices: ServiceItem[];
  projects: Project[];
  onBackHome: () => void;
  onSelectService: (serviceId: string) => void;
  onOpenConfigurator: (serviceTitle: string) => void;
  onOpenEnquiry: (serviceTitle: string) => void;
  onOpenProject: (project: Project) => void;
}

export const ServiceDetailPage: React.FC<ServiceDetailPageProps> = ({
  service,
  allServices,
  projects,
  onBackHome,
  onSelectService,
  onOpenConfigurator,
  onOpenEnquiry,
  onOpenProject,
}) => {
  const { isDark } = useTheme();

  // Map authentic project imagery + website redesigns onto 3D structures for this discipline
  const stageItems: ThreeDGalleryItem[] = useMemo(() => {
    return projects.map((p) => {
      const rawSrc = p.images[0] || '';
      return {
        id: p.id,
        title: p.title,
        subtitle: p.tagline,
        category: p.category,
        imageUrl: getEmbeddedAsset(rawSrc) || rawSrc,
        accentColor: p.colorPalette?.[2] || '#D8C7A5',
      };
    });
  }, [projects]);

  return (
    <section
      className={`pt-28 pb-24 px-4 sm:px-6 lg:px-8 min-h-screen transition-colors ${
        isDark ? 'bg-[#0b0c0e] text-[#F3F1EC]' : 'bg-[#FAF8F5] text-[#14171A]'
      }`}
    >
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Top Breadcrumb + Sibling Discipline Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#14171A]/10 dark:border-white/10">
          <StudioButton type="button" shape="ribbon" variant="outline" onClick={onBackHome}>
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Disciplines</span>
          </StudioButton>

          <div className="flex flex-wrap items-center gap-3">
            <StudioButton
              type="button"
              shape="chamfer"
              variant="gold"
              onClick={() => onOpenConfigurator(service.title)}
            >
              <span>Select in Configurator</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </StudioButton>
            <StudioButton
              type="button"
              shape="crest"
              variant="primary"
              onClick={() => onOpenEnquiry(service.title)}
            >
              <span>Book Directly</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </StudioButton>
          </div>
        </div>

        {/* Service Details Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-center gap-2.5 text-[11px] font-mono tracking-[0.22em] uppercase text-[#8C6E33] dark:text-[#D8C7A5]">
              <Layers className="w-3.5 h-3.5" />
              <span>{service.category || 'DISCIPLINE'}</span>
              <span aria-hidden="true">·</span>
              <span>{service.priceText || 'Custom Quote'}</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl font-normal tracking-tight">
              {service.title}
            </h1>

            <p
              className={`font-sans text-base sm:text-lg font-light leading-relaxed ${
                isDark ? 'text-[#B4B7BF]' : 'text-[#4A505C]'
              }`}
            >
              {service.description}
            </p>

            <div className="pt-4">
              <span className="text-[11px] font-mono tracking-[0.22em] uppercase text-[#8C6E33] dark:text-[#D8C7A5] font-semibold block mb-4">
                TECHNICAL &amp; CREATIVE DELIVERABLES
              </span>
              <ul className="space-y-3 border-t border-b border-[#14171A]/10 dark:border-white/10 py-5">
                {service.includes.map((inc) => (
                  <li key={inc} className="flex items-start gap-3 text-sm font-light">
                    <Check className="w-4 h-4 text-[#A58B55] dark:text-[#D8C7A5] shrink-0 mt-0.5" />
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <StudioButton
                type="button"
                shape="arch"
                variant="primary"
                onClick={() => onOpenConfigurator(service.title)}
              >
                <span>Open Interactive Checkboxes &amp; Estimator</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </StudioButton>
              <StudioButton
                type="button"
                shape="ticket"
                variant="outline"
                onClick={() => onOpenEnquiry(service.title)}
              >
                <span>Submit Project Brief</span>
              </StudioButton>
            </div>
          </div>

          {/* Right: Other Disciplines Switcher */}
          <div
            className={`lg:col-span-5 p-6 sm:p-8 border ${
              isDark ? 'bg-[#121418] border-white/10' : 'bg-white border-[#14171A]/10'
            }`}
          >
            <span className="text-[10px] font-mono tracking-[0.24em] uppercase text-[#8C6E33] dark:text-[#D8C7A5] block mb-4">
              EXPLORE OTHER STUDIO PAGES
            </span>
            <div className="space-y-2.5">
              {allServices.map((s) => {
                const active = s.id === service.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onSelectService(s.id)}
                    className={`w-full text-left px-4 py-3 border flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      active
                        ? 'border-[#A58B55] dark:border-[#D8C7A5] bg-[#A58B55]/10 dark:bg-[#D8C7A5]/10 font-medium'
                        : 'border-inherit opacity-80 hover:opacity-100'
                    }`}
                  >
                    <span className="text-xs font-mono tracking-wider uppercase truncate">
                      {s.title}
                    </span>
                    <span className="text-[11px] font-mono text-[#8C6E33] dark:text-[#D8C7A5] shrink-0">
                      {s.priceText}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {(service.category === 'WEBSITES' || service.category === 'DEVELOPMENT' || service.category === 'AI') && (
          <BeforeAfterSlider />
        )}

        {/* 3D Showcase for this Discipline */}
        <ThreeDGalleryStage
          items={stageItems}
          eyebrow={`${service.title} · 3D CONCEPT MODELS`}
          heading="Related Studio Work in 3D · Click Any Picture to Open"
          enableGlobalKeyboard
          heightClass="h-[380px] sm:h-[460px]"
          actionLabel="Open Concept Detail"
          onSelectItem={(item) => {
            const found = projects.find((p) => p.id === item.id);
            if (found) onOpenProject(found);
          }}
        />
      </div>
    </section>
  );
};

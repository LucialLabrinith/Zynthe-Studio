import React, { useState, useMemo } from 'react';
import { Project, ProjectCategory } from '../types';
import { useTheme } from '../context/ThemeContext';
import { Search, ArrowUpRight } from 'lucide-react';
import { getEmbeddedAsset } from '../data/embeddedAssets';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import { StudioButton, type ButtonShape } from './StudioButton';
import {
  DropItem,
  JumpItem,
  DropWords,
  KineticImage,
  type ImageRevealVariant,
} from './KineticPrimitives';

interface PortfolioGridProps {
  projects: Project[];
  uploadedAssets: Record<string, string[]>;
  onSelectProject: (project: Project) => void;
}

export const PortfolioGrid: React.FC<PortfolioGridProps> = ({
  projects,
  uploadedAssets,
  onSelectProject,
}) => {
  const { isDark } = useTheme();
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const categories: Array<{ id: ProjectCategory; shape: ButtonShape }> = [
    { id: 'ALL', shape: 'chamfer' },
    { id: 'BEAUTY', shape: 'arch' },
    { id: 'FASHION', shape: 'ticket' },
    { id: 'HOSPITALITY', shape: 'leaf' },
  ];

  const cardBtnShapes: ButtonShape[] = ['wing', 'step', 'arch', 'ticket', 'chamfer'];

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const matchesCategory =
        activeCategory === 'ALL' || project.category === activeCategory;
      if (!matchesCategory) return false;
      if (!searchQuery.trim()) return true;

      const q = searchQuery.toLowerCase().trim();
      return (
        project.title.toLowerCase().includes(q) ||
        project.category.toLowerCase().includes(q) ||
        project.description.toLowerCase().includes(q) ||
        project.tagline.toLowerCase().includes(q)
      );
    });
  }, [projects, activeCategory, searchQuery]);

  return (
    <section
      id="work"
      className={`py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-b transition-colors relative overflow-hidden isolate ${
        isDark
          ? 'bg-[#0b0c0e] border-[#1f2228] text-[#FAF8F5]'
          : 'bg-[#FAF8F5] border-[#E8E2D7] text-[#14171A]'
      }`}
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <span className="text-[11px] tracking-[0.26em] uppercase text-[#A58B55] dark:text-[#D8C7A5] font-semibold font-mono block mb-2">
              Selected Work Index
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-normal tracking-tight">
              <DropWords text="Concept Directions & Case Studies" mode="drop" stagger={0.07} />
            </h2>
            <p
              className={`font-sans text-sm sm:text-base font-light mt-2 max-w-xl ${
                isDark ? 'text-[#8E929A]' : 'text-[#646A77]'
              }`}
            >
              Select any study to open its full clickable page with 3D artwork views, creative directions, and deliverables.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter concepts..."
              className={`w-full text-xs px-3.5 py-2.5 pl-9 border focus:outline-none transition-colors ${
                isDark
                  ? 'bg-[#121418] border-[#24272D] text-[#FAF8F5] placeholder-[#717682] focus:border-[#D8C7A5]'
                  : 'bg-[#FFFFFF] border-[#DCD6CA] text-[#14171A] placeholder-[#8E94A0] focus:border-[#A58B55]'
              }`}
            />
            <Search className="w-3.5 h-3.5 text-[#8E929A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Distinctly Shaped Category Filters */}
        <div
          className={`flex flex-wrap items-center gap-2.5 pb-6 mb-10 border-b ${
            isDark ? 'border-[#22252C]' : 'border-[#E5E0D6]'
          }`}
        >
          {categories.map((cat) => (
            <StudioButton
              key={cat.id}
              type="button"
              shape={cat.shape}
              variant={activeCategory === cat.id ? 'primary' : 'outline'}
              onClick={() => setActiveCategory(cat.id)}
              className="!py-2 !min-h-[38px]"
            >
              {cat.id}
            </StudioButton>
          ))}
          <span className="text-[11px] tracking-[0.2em] opacity-60 hidden sm:inline font-mono ml-auto">
            {filteredProjects.length} {filteredProjects.length === 1 ? 'CONCEPT' : 'CONCEPTS'}
          </span>
        </div>

        {/* Uncongested Editorial Grid */}
        {filteredProjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch relative isolate">
            {filteredProjects.map((project, index) => {
              const isLarge = index === 0 || index === 3;
              const colSpan = isLarge ? 'lg:col-span-7 min-w-0' : 'lg:col-span-5 min-w-0';
              const projectUploads = uploadedAssets[project.slug] || [];
              const firstImage = project.images[0] || projectUploads[0] || '';
              const imageVariants: ImageRevealVariant[] = [
                'strips-v',
                'checker',
                'strips-h',
                'checker-diagonal',
              ];
              const imageVariant = imageVariants[index % imageVariants.length];
              const motionSlot = index % 4;
              const entranceDelay = (index % 2) * 0.06;

              const cardInner = (
                <article
                  onClick={() => onSelectProject(project)}
                  className={`h-full group cursor-pointer flex flex-col justify-between border transition-colors duration-300 p-5 sm:p-7 relative overflow-hidden ${
                    isDark
                      ? 'bg-[#111317] border-white/[0.09] hover:border-[#D8C7A5]/70'
                      : 'bg-[#FFFFFF] border-[#14171A]/[0.09] hover:border-[#A58B55]/80'
                  }`}
                >
                  {/* Quiet Unboxed Metadata */}
                  <div className="flex items-center justify-between gap-2 mb-4 text-[10px] tracking-[0.22em] uppercase font-mono">
                    <div className="flex items-center gap-2 min-w-0 truncate">
                      <span className="text-[#A58B55] dark:text-[#D8C7A5] font-semibold">
                        {project.category}
                      </span>
                      <span aria-hidden="true" className="opacity-40">·</span>
                      <span className="opacity-70 truncate">{project.label}</span>
                    </div>
                    <span className="opacity-60 shrink-0 tabular-nums">{project.year}</span>
                  </div>

                  {/* Image Frame */}
                  <div
                    className={`aspect-[16/10] w-full border mb-5 overflow-hidden relative flex items-center justify-center ${
                      isDark ? 'bg-[#16181f] border-white/[0.08]' : 'bg-[#FDFBF7] border-[#14171A]/[0.08]'
                    }`}
                  >
                    <KineticImage
                      src={firstImage}
                      alt={`${project.title} - ${project.tagline}`}
                      variant={imageVariant}
                      stripsCount={5}
                      cols={4}
                      rows={3}
                      delay={entranceDelay + 0.06}
                      revealKey={`${activeCategory}-${project.id}`}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                      loading="lazy"
                      onError={(e) => {
                        const target = e.currentTarget;
                        if (!target.dataset.fallbackApplied) {
                          target.dataset.fallbackApplied = 'true';
                          const embedded = getEmbeddedAsset(firstImage || target.src || '');
                          if (embedded && embedded !== target.src) target.src = embedded;
                        }
                      }}
                    />
                  </div>

                  {/* Concise Info & Uniquely Shaped Open-Page Trigger */}
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-1">
                    <div className="min-w-0">
                      <h3 className="font-serif text-2xl sm:text-3xl font-normal tracking-tight group-hover:text-[#A58B55] dark:group-hover:text-[#D8C7A5] transition-colors">
                        {project.title}
                      </h3>
                      <p
                        className={`font-sans text-xs sm:text-sm font-light line-clamp-1 mt-1 ${
                          isDark ? 'text-[#8E929A]' : 'text-[#646A77]'
                        }`}
                      >
                        {project.tagline} · {project.images.length + projectUploads.length} plates
                      </p>
                    </div>

                    <StudioButton
                      type="button"
                      shape={cardBtnShapes[index % cardBtnShapes.length]}
                      variant="outline"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectProject(project);
                      }}
                      className="!py-2 !min-h-[38px] shrink-0"
                    >
                      <span>OPEN PAGE</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </StudioButton>
                  </div>
                </article>
              );

              if (motionSlot === 0) {
                return (
                  <DropItem key={`${activeCategory}-${project.id}`} pace="heavy" delay={entranceDelay} hoverJump className={colSpan}>
                    {cardInner}
                  </DropItem>
                );
              }
              if (motionSlot === 1) {
                return (
                  <JumpItem key={`${activeCategory}-${project.id}`} height={24} bounce="lively" delay={entranceDelay} hoverJump className={colSpan}>
                    {cardInner}
                  </JumpItem>
                );
              }
              return (
                <DropItem key={`${activeCategory}-${project.id}`} pace="fast" delay={entranceDelay} hoverJump className={colSpan}>
                  {cardInner}
                </DropItem>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-16 border border-inherit p-8">
            <h3 className="font-serif text-2xl mb-4 font-normal">No matching projects.</h3>
            <StudioButton
              type="button"
              shape="crest"
              variant="primary"
              onClick={() => {
                setActiveCategory('ALL');
                setSearchQuery('');
              }}
            >
              Reset Filter
            </StudioButton>
          </div>
        )}

        {/* Website Redesign Showcase */}
        <BeforeAfterSlider />
      </div>
    </section>
  );
};

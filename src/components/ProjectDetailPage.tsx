import React, { useState, useMemo } from 'react';
import { Project } from '../types';
import { useTheme } from '../context/ThemeContext';
import { ThreeDGalleryStage, ThreeDGalleryItem } from './ThreeDGalleryStage';
import { StudioButton } from './StudioButton';
import { getEmbeddedAsset } from '../data/embeddedAssets';
import { ArrowLeft, ArrowUpRight, Check, Upload, CheckCircle2, Palette, Sparkles } from 'lucide-react';
import { BeforeAfterSlider } from './BeforeAfterSlider';

interface ProjectDetailPageProps {
  project: Project;
  allProjects: Project[];
  uploadedAssets: Record<string, string[]>;
  onBackHome: () => void;
  onSelectProject: (project: Project) => void;
  onConfigureSimilar: (serviceLabel: string) => void;
  onAssetUploaded?: (slug: string, url: string) => void;
}

export const ProjectDetailPage: React.FC<ProjectDetailPageProps> = ({
  project,
  allProjects,
  uploadedAssets,
  onBackHome,
  onSelectProject,
  onConfigureSimilar,
  onAssetUploaded,
}) => {
  const { isDark } = useTheme();
  const [isUploading, setIsUploading] = useState(false);
  const [uploadNotice, setUploadNotice] = useState('');

  const projectUploads = uploadedAssets[project.slug] || [];
  const allImages = useMemo(
    () =>
      [...projectUploads, ...project.images]
        .filter(Boolean)
        .map((src) => getEmbeddedAsset(src) || src),
    [projectUploads, project.images]
  );

  // Build 3D structures for every visual & creative direction inside this project
  const project3DItems: ThreeDGalleryItem[] = useMemo(() => {
    const base = allImages.length > 0 ? allImages : ['/zynthe-og-card.png'];
    return base.map((imgUrl, idx) => {
      const dir = project.creativeDirections[idx % Math.max(project.creativeDirections.length, 1)];
      return {
        id: `${project.id}-slide-${idx}`,
        title: dir?.title || `${project.title} Visual ${idx + 1}`,
        subtitle: dir?.subtitle || project.tagline,
        category: `${project.title} · PLATE ${idx + 1}`,
        imageUrl: imgUrl,
        accentColor: project.colorPalette?.[2] || '#D8C7A5',
      };
    });
  }, [allImages, project]);

  const currentIdx = allProjects.findIndex((p) => p.id === project.id);
  const nextProject =
    allProjects.length > 1
      ? allProjects[(currentIdx + 1) % allProjects.length]
      : null;

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    setUploadNotice('');
    try {
      const reader = new FileReader();
      reader.onload = async (ev) => {
        const base64Data = ev.target?.result as string;
        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ projectSlug: project.slug, base64Data }),
        });
        const data = await res.json();
        if (data.success && data.url) {
          onAssetUploaded?.(project.slug, data.url);
          setUploadNotice('Artwork added to this project’s 3D showcase.');
        } else {
          setUploadNotice('Failed to save artwork.');
        }
        setIsUploading(false);
      };
      reader.readAsDataURL(file);
    } catch {
      setUploadNotice('Upload failed.');
      setIsUploading(false);
    }
  };

  return (
    <section
      className={`pt-28 pb-24 px-4 sm:px-6 lg:px-8 min-h-screen transition-colors ${
        isDark ? 'bg-[#0b0c0e] text-[#F3F1EC]' : 'bg-[#FAF8F5] text-[#14171A]'
      }`}
    >
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Breadcrumb Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#14171A]/10 dark:border-white/10">
          <StudioButton type="button" shape="ribbon" variant="outline" onClick={onBackHome}>
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Portfolio</span>
          </StudioButton>

          <div className="flex flex-wrap items-center gap-3">
            {nextProject && (
              <StudioButton
                type="button"
                shape="wing"
                variant="outline"
                onClick={() => onSelectProject(nextProject)}
              >
                <span>Next Case Study: {nextProject.title}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </StudioButton>
            )}
            <StudioButton
              type="button"
              shape="chamfer"
              variant="gold"
              onClick={() => onConfigureSimilar(`${project.title} Concept Direction`)}
            >
              <span>Commission Similar Direction</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </StudioButton>
          </div>
        </div>

        {/* Project Editorial Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8">
            <div className="flex items-center gap-2.5 text-[11px] font-mono tracking-[0.22em] uppercase text-[#8C6E33] dark:text-[#D8C7A5] mb-3">
              <span>{project.category}</span>
              <span aria-hidden="true">·</span>
              <span>{project.label}</span>
              <span aria-hidden="true">·</span>
              <span>{project.year}</span>
            </div>
            <h1 className="font-serif text-4xl sm:text-6xl font-normal tracking-tight mb-4">
              {project.title}
            </h1>
            <p
              className={`font-sans text-base sm:text-lg font-light leading-relaxed max-w-2xl ${
                isDark ? 'text-[#B4B7BF]' : 'text-[#4A505C]'
              }`}
            >
              {project.description}
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-between gap-4">
            <label
              className={`btn-shape-ticket cursor-pointer inline-flex items-center gap-2 px-5 py-2.5 border font-mono text-[11px] tracking-[0.16em] uppercase transition-colors ${
                isDark
                  ? 'border-[#D8C7A5]/45 text-[#D8C7A5] hover:bg-[#D8C7A5]/10'
                  : 'border-[#A58B55]/55 text-[#8C6E33] hover:bg-[#A58B55]/10'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{isUploading ? 'Uploading...' : 'Add Visual to 3D Stage'}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleUploadFile}
                className="sr-only"
              />
            </label>
            {uploadNotice && (
              <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {uploadNotice}
              </span>
            )}
          </div>
        </div>

        {/* Interactive 3D Exhibition of This Project's Artwork */}
        <ThreeDGalleryStage
          items={project3DItems}
          eyebrow={
            project3DItems.length === 1
              ? `${project.title} · SCULPTED 3D PLATE`
              : project3DItems.length <= 3
              ? `${project.title} · CONTINUOUS 3D CASSETTE FLOW`
              : `${project.title} · REVOLVING 3D EXHIBITION`
          }
          heading={
            project3DItems.length === 1
              ? 'Stationary 3D Gallery Frame · Click Picture to Enlarge'
              : project3DItems.length <= 3
              ? 'Continuous Left–Right Cassette Cascade · Click Any Picture to Open'
              : 'Interactive 3D Artwork Stage · Click Any Picture to Open'
          }
          enableGlobalKeyboard
          autoAdvanceMs={4200}
          heightClass="h-[420px] sm:h-[510px]"
        />

        {/* Scope, Directions & Color Palette Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4">
          <div className="lg:col-span-7 space-y-6">
            <div>
              <span className="text-[11px] font-mono tracking-[0.24em] uppercase text-[#8C6E33] dark:text-[#D8C7A5] font-semibold block mb-3">
                CREATIVE DIRECTIONS
              </span>
              <div className="divide-y divide-[#14171A]/10 dark:divide-white/10 border-t border-b border-[#14171A]/10 dark:border-white/10">
                {project.creativeDirections.map((dir, i) => (
                  <div key={`${dir.title}-${i}`} className="py-5">
                    <div className="flex items-center justify-between gap-4 mb-1">
                      <h2 className="font-serif text-xl sm:text-2xl font-normal">{dir.title}</h2>
                      {dir.format && (
                        <span className="text-[10px] font-mono tracking-widest uppercase opacity-65">
                          {dir.format}
                        </span>
                      )}
                    </div>
                    {dir.subtitle && (
                      <p className="text-xs font-mono text-[#8C6E33] dark:text-[#D8C7A5] mb-2">
                        {dir.subtitle}
                      </p>
                    )}
                    {dir.description && (
                      <p className={`text-sm font-light ${isDark ? 'text-[#9BA1AE]' : 'text-[#555B66]'}`}>
                        {dir.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-8">
            <div
              className={`p-6 sm:p-8 border ${
                isDark ? 'bg-[#121418] border-white/10' : 'bg-white border-[#14171A]/10'
              }`}
            >
              <span className="text-[10px] font-mono tracking-[0.24em] uppercase text-[#8C6E33] dark:text-[#D8C7A5] block mb-4">
                DELIVERABLES &amp; PRODUCTION
              </span>
              <ul className="space-y-2.5 text-sm font-light mb-6">
                {project.services.map((svc) => (
                  <li key={svc} className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-[#A58B55] dark:text-[#D8C7A5] shrink-0" />
                    <span>{svc}</span>
                  </li>
                ))}
              </ul>

              {project.colorPalette && project.colorPalette.length > 0 && (
                <div className="pt-5 border-t border-inherit">
                  <div className="flex items-center gap-2 text-[10px] font-mono tracking-[0.22em] uppercase opacity-70 mb-3">
                    <Palette className="w-3.5 h-3.5 text-[#A58B55] dark:text-[#D8C7A5]" />
                    <span>COLOR ARCHITECTURE</span>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {project.colorPalette.map((hex) => (
                      <div key={hex} className="flex items-center gap-2">
                        <span
                          className="w-6 h-6 border border-white/20 shadow-sm"
                          style={{ backgroundColor: hex }}
                        />
                        <span className="text-[11px] font-mono opacity-80">{hex}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-8 pt-5 border-t border-inherit flex flex-wrap gap-3">
                <StudioButton
                  type="button"
                  shape="arch"
                  variant="primary"
                  onClick={() => onConfigureSimilar(project.title)}
                  className="w-full"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Build Similar Project Scope</span>
                </StudioButton>
              </div>
            </div>
          </div>
        </div>

        {/* Live Interactive Website Redesign Comparison Drawer */}
        <BeforeAfterSlider />
      </div>
    </section>
  );
};

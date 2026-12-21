import { useState, useEffect, useMemo, useCallback, lazy, Suspense } from 'react';
import { PORTFOLIO_PROJECTS } from './data/portfolioData';
import { STUDIO_SERVICES } from './data/servicesData';
import { getEmbeddedAsset } from './data/embeddedAssets';
import { Project, CustomBuilderState, PricingPackage } from './types';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { HomeDisciplinesOverview } from './components/HomeDisciplinesOverview';
import { AboutSection } from './components/AboutSection';
import { Footer } from './components/Footer';
import { RevealSection } from './components/RevealSection';
import { StudioButton, type ButtonShape } from './components/StudioButton';
import type { StudioPaymentConfig } from './components/PaymentModal';
import type { ThreeDGalleryItem } from './components/ThreeDGalleryStage';
import { ArrowLeft, ArrowUpRight, Sparkles } from 'lucide-react';
import { subscribeToPortfolioProjects } from './lib/firebase';

const BeforeAfterSlider = lazy(() =>
  import('./components/BeforeAfterSlider').then((m) => ({ default: m.BeforeAfterSlider }))
);
const ProjectDetailPage = lazy(() =>
  import('./components/ProjectDetailPage').then((m) => ({ default: m.ProjectDetailPage }))
);
const ServiceDetailPage = lazy(() =>
  import('./components/ServiceDetailPage').then((m) => ({ default: m.ServiceDetailPage }))
);
const FaqPage = lazy(() =>
  import('./components/FaqPage').then((m) => ({ default: m.FaqPage }))
);
const ProjectBuilder = lazy(() =>
  import('./components/ProjectBuilder').then((m) => ({ default: m.ProjectBuilder }))
);
const PricingSection = lazy(() =>
  import('./components/PricingSection').then((m) => ({ default: m.PricingSection }))
);
const EnquirySection = lazy(() =>
  import('./components/EnquirySection').then((m) => ({ default: m.EnquirySection }))
);
const PaymentModal = lazy(() =>
  import('./components/PaymentModal').then((m) => ({ default: m.PaymentModal }))
);
const StudioConcierge = lazy(() =>
  import('./components/StudioConcierge').then((m) => ({ default: m.StudioConcierge }))
);
const SearchModal = lazy(() =>
  import('./components/SearchModal').then((m) => ({ default: m.SearchModal }))
);
const StudioOwnerModal = lazy(() =>
  import('./components/StudioOwnerModal').then((m) => ({ default: m.StudioOwnerModal }))
);
const ThreeDGalleryStage = lazy(() =>
  import('./components/ThreeDGalleryStage').then((m) => ({ default: m.ThreeDGalleryStage }))
);

const normalizePath = (raw: string): string => {
  if (!raw) return '/';
  const cleaned = raw.replace(/\/+$/, '');
  return cleaned === '' ? '/' : cleaned;
};

function StudioApp() {
  const { isDark } = useTheme();
  const [currentPath, setCurrentPath] = useState<string>(() =>
    typeof window !== 'undefined' ? normalizePath(window.location.pathname) : '/'
  );
  const [isAdvisorOpen, setIsAdvisorOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [uploadedAssets, setUploadedAssets] = useState<Record<string, string[]>>({});
  const [studioConfig, setStudioConfig] = useState<StudioPaymentConfig>({});
  const [builderPrefill, setBuilderPrefill] = useState<CustomBuilderState | null>(null);
  const [packagePrefill, setPackagePrefill] = useState<string | null>(null);
  const [customProjects, setCustomProjects] = useState<Project[]>([]);
  const [builderPaymentPkg, setBuilderPaymentPkg] = useState<PricingPackage | null>(null);
  const [workCategory, setWorkCategory] = useState<'ALL' | 'BEAUTY' | 'FASHION' | 'HOSPITALITY'>('ALL');

  // Sync browser Back/Forward buttons with SPA path state
  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = useCallback((rawPath: string, sectionId?: string) => {
    const targetPath = normalizePath(rawPath);
    if (typeof window !== 'undefined') {
      const nextUrl = sectionId ? `${targetPath}#${sectionId}` : targetPath;
      if (window.location.pathname !== targetPath || sectionId) {
        window.history.pushState({}, '', nextUrl);
      }
    }
    setCurrentPath(targetPath);

    if (sectionId) {
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 60);
    } else if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  // Keyboard shortcut: Cmd+K or Ctrl+K opens search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Fetch Studio configuration, server assets, and subscribe to Firestore real-time portfolio projects
  useEffect(() => {
    const fetchJsonSafe = async (url: string) => {
      const res = await fetch(url);
      if (!res.ok) return null;
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) return null;
      return res.json();
    };

    fetchJsonSafe('/api/config')
      .then((data) => {
        if (data) setStudioConfig(data);
      })
      .catch((err) => console.log('Config fetch note:', err));

    fetchJsonSafe('/api/projects-assets')
      .then((data) => {
        if (data?.assets) {
          setUploadedAssets(data.assets);
        }
      })
      .catch((err) => console.log('Asset fetch note:', err));

    fetchJsonSafe('/api/custom-projects')
      .then((data) => {
        if (data?.projects && Array.isArray(data.projects)) {
          setCustomProjects(data.projects);
        }
      })
      .catch((err) => console.log('Custom projects fetch note:', err));

    const unsubscribe = subscribeToPortfolioProjects((firestoreProjects) => {
      if (firestoreProjects && Array.isArray(firestoreProjects) && firestoreProjects.length > 0) {
        const formatted: Project[] = firestoreProjects.map((p: any) => ({
          id: p.id,
          slug: p.slug || p.id,
          title: p.title,
          category: (p.category as any) || 'FASHION',
          label: 'CONCEPT PROJECT',
          productionLabel: 'AI-ASSISTED CREATIVE PRODUCTION',
          tagline: p.subtitle || p.tagline || 'Editorial Brand Direction',
          description: p.description || 'Editorial campaign visual direction created by Zynthe Studio.',
          services: p.deliverables || p.services || ['Bespoke creative direction'],
          creativeDirections: p.creativeDirections || [
            {
              title: `${p.title} · Editorial Direction`,
              subtitle: p.subtitle || 'Visual Direction',
              description: p.description || '',
              format: 'post',
            },
          ],
          images: p.images || (p.thumbnail ? [p.thumbnail] : []),
          colorPalette: p.colorPalette || ['#121418', '#FAF8F5', '#D8C7A5'],
          year: p.year || '2026',
        }));
        setCustomProjects(formatted);
      }
    });

    return () => unsubscribe();
  }, []);

  // Merge default authentic curated projects with real-time custom projects
  const allPortfolioProjects = useMemo(() => {
    const customIds = new Set(customProjects.map((p) => p.id));
    const baseWithoutDuplicates = PORTFOLIO_PROJECTS.filter((p) => !customIds.has(p.id));
    return [...customProjects, ...baseWithoutDuplicates];
  }, [customProjects]);

  // Determine active clickable sub-page model
  const activeWorkSlug = currentPath.startsWith('/work/')
    ? currentPath.slice('/work/'.length)
    : null;
  const activeProject = useMemo(
    () =>
      activeWorkSlug
        ? allPortfolioProjects.find((p) => p.slug === activeWorkSlug || p.id === activeWorkSlug) ||
          allPortfolioProjects[0]
        : null,
    [activeWorkSlug, allPortfolioProjects]
  );

  const activeServiceId = currentPath.startsWith('/services/')
    ? currentPath.slice('/services/'.length)
    : null;
  const activeService = useMemo(
    () =>
      activeServiceId
        ? STUDIO_SERVICES.find((s) => s.id === activeServiceId) || STUDIO_SERVICES[0]
        : null,
    [activeServiceId]
  );

  // Sync canonical URL, document title, OpenGraph URLs, and Schema.org JSON-LD per route
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const origin = window.location.origin;
    const canonicalUrl = `${origin}${currentPath}`;

    let routeTitle =
      'Zynthe Designers & Studios (Zynthe Studio) | Custom Web Development, AI Web Apps & Brand Identity';
    if (currentPath === '/faq') {
      routeTitle = 'Frequently Asked Questions | Zynthe Studio (formerly ArkAja Studio)';
    } else if (currentPath === '/pricing') {
      routeTitle = 'Pricing & Fixed Rate Card (₹2,499 – ₹15,000+) | Zynthe Studio';
    } else if (currentPath === '/builder') {
      routeTitle = 'Scope Configurator & Interactive Estimator | Zynthe Studio';
    } else if (currentPath === '/enquire') {
      routeTitle = 'Book a Project Brief | Zynthe Studio';
    } else if (activeProject) {
      routeTitle = `${activeProject.title} · Case Study | Zynthe Studio`;
    } else if (activeService) {
      routeTitle = `${activeService.title} (${activeService.priceText}) | Zynthe Studio`;
    }
    document.title = routeTitle;

    let canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    const setMeta = (selector: string, attr: 'property' | 'name', key: string, content: string) => {
      let tag = document.querySelector<HTMLMetaElement>(selector);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attr, key);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };

    setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMeta('meta[property="og:title"]', 'property', 'og:title', routeTitle);
    setMeta('meta[property="og:image"]', 'property', 'og:image', `${origin}/zynthe-og-card.png`);
    setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', `${origin}/zynthe-og-card.png`);

    const jsonLdEl = document.getElementById('zynthe-jsonld');
    if (jsonLdEl && jsonLdEl.textContent) {
      try {
        const parsed = JSON.parse(jsonLdEl.textContent);
        if (Array.isArray(parsed['@graph'])) {
          parsed['@graph'] = parsed['@graph'].map((node: Record<string, unknown>) => ({
            ...node,
            url: origin,
            ...(node.logo ? { logo: `${origin}/zynthe-icon.png` } : {}),
            ...(node.image ? { image: `${origin}/zynthe-og-card.png` } : {}),
          }));
          jsonLdEl.textContent = JSON.stringify(parsed);
        }
      } catch {
        // Keep static JSON-LD intact if parsing fails
      }
    }
  }, [currentPath, activeProject, activeService]);

  const handleAssetUploaded = (slug: string, url: string) => {
    setUploadedAssets((prev) => {
      const current = prev[slug] || [];
      return {
        ...prev,
        [slug]: [url, ...current],
      };
    });
  };

  const handleContinueFromBuilderToEnquiry = (state: CustomBuilderState) => {
    setBuilderPrefill(state);
    navigateTo('/enquire');
  };

  const handleSelectPackageForEnquiry = (pkgName: string) => {
    setPackagePrefill(pkgName);
    navigateTo('/enquire');
  };

  // Put ALL portfolio plates across all projects into the homepage 3D stage (no duplicate grid below)
  const home3DItems: ThreeDGalleryItem[] = useMemo(() => {
    const filteredProjects = allPortfolioProjects.filter(
      (p) => workCategory === 'ALL' || p.category === workCategory
    );

    return filteredProjects.flatMap((p) => {
      const uploads = uploadedAssets[p.slug] || [];
      const uniqueUrls = Array.from(
        new Set(
          [...uploads, ...p.images]
            .filter(Boolean)
            .map((raw) => getEmbeddedAsset(raw) || raw)
        )
      );

      return uniqueUrls.map((imageUrl, idx) => {
        const dir =
          p.creativeDirections[idx % Math.max(p.creativeDirections.length, 1)];
        const suffix = uniqueUrls.length > 1 ? ` · Plate 0${idx + 1}` : '';
        return {
          id: `work:${p.slug}::${idx}`,
          title: `${p.title}${suffix}`,
          subtitle: dir?.title || p.tagline,
          category: `${p.category} · ${p.title}`,
          imageUrl,
          accentColor: p.colorPalette?.[2] || '#D8C7A5',
        };
      });
    });
  }, [allPortfolioProjects, uploadedAssets, workCategory]);

  const handleSelect3DItem = (item: ThreeDGalleryItem) => {
    if (item.id.startsWith('work:')) {
      const slugPart = item.id.slice('work:'.length).split('::')[0];
      navigateTo(`/work/${slugPart}`);
    } else if (item.id.startsWith('service:')) {
      navigateTo(`/services/${item.id.slice('service:'.length)}`);
    } else {
      navigateTo('/builder');
    }
  };

  const renderDedicatedTopBar = (eyebrow: string, nextRouteLabel: string, nextRoutePath: string) => (
    <div className="pt-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#14171A]/10 dark:border-white/10">
        <div className="flex items-center gap-4">
          <StudioButton
            type="button"
            shape="ribbon"
            variant="outline"
            onClick={() => navigateTo('/')}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Studio</span>
          </StudioButton>
          <span className="hidden sm:inline text-[10px] font-mono tracking-[0.24em] uppercase text-[#8C6E33] dark:text-[#D8C7A5]">
            {eyebrow}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <StudioButton
            type="button"
            shape="ticket"
            variant="outline"
            onClick={() => navigateTo('/faq')}
          >
            <span>FAQ Page</span>
          </StudioButton>
          <StudioButton
            type="button"
            shape="wing"
            variant="gold"
            onClick={() => navigateTo(nextRoutePath)}
          >
            <span>{nextRouteLabel}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </StudioButton>
        </div>
      </div>
    </div>
  );

  const renderActiveRoute = () => {
    if (currentPath === '/faq') {
      return (
        <FaqPage
          onBackHome={() => navigateTo('/')}
          onNavigateRoute={(route) => navigateTo(route)}
          onOpenAdvisor={() => setIsAdvisorOpen(true)}
        />
      );
    }

    if (activeProject) {
      return (
        <ProjectDetailPage
          project={activeProject}
          allProjects={allPortfolioProjects}
          uploadedAssets={uploadedAssets}
          onBackHome={() => navigateTo('/', 'work')}
          onSelectProject={(proj) => navigateTo(`/work/${proj.slug}`)}
          onConfigureSimilar={(serviceLabel) => {
            setPackagePrefill(serviceLabel);
            navigateTo('/builder');
          }}
          onAssetUploaded={handleAssetUploaded}
        />
      );
    }

    if (activeService) {
      return (
        <ServiceDetailPage
          service={activeService}
          allServices={STUDIO_SERVICES}
          projects={allPortfolioProjects}
          onBackHome={() => navigateTo('/', 'services')}
          onSelectService={(id) => navigateTo(`/services/${id}`)}
          onOpenConfigurator={(title) => {
            setPackagePrefill(title);
            navigateTo('/builder');
          }}
          onOpenEnquiry={(title) => handleSelectPackageForEnquiry(title)}
          onOpenProject={(proj) => navigateTo(`/work/${proj.slug}`)}
        />
      );
    }

    if (currentPath === '/builder') {
      return (
        <div className="min-h-screen">
          {renderDedicatedTopBar(
            'DEDICATED SCOPE & CHECKBOX CONFIGURATOR',
            'View Rate Card',
            '/pricing'
          )}
          <ProjectBuilder
            onContinueToEnquiry={handleContinueFromBuilderToEnquiry}
            onOpenAdvisor={() => setIsAdvisorOpen(true)}
            onPayFixedSubtotal={(amountInr, bundleTitle, items) => {
              setBuilderPaymentPkg({
                id: `builder-bundle-${Date.now()}`,
                name: 'Custom Service Scope Bundle',
                priceInr: `₹${amountInr.toLocaleString('en-IN')}`,
                priceInrNumber: amountInr,
                priceUsd: `$${Math.round(amountInr / 83.5)}`,
                priceEur: `€${Math.round(amountInr / 91.0)}`,
                subtitle: bundleTitle,
                features: items,
                delivery: '5–7 Business Days / Priority as selected',
                ctaText: `PAY ₹${amountInr.toLocaleString('en-IN')} (RAZORPAY)`,
              });
            }}
          />
        </div>
      );
    }

    if (currentPath === '/pricing') {
      return (
        <div className="min-h-screen">
          {renderDedicatedTopBar(
            'TRANSPARENT PRICING & RATE CARD',
            'Scope Configurator',
            '/builder'
          )}
          <PricingSection
            config={studioConfig}
            onOpenBuilder={() => navigateTo('/builder')}
            onSelectPackageForEnquiry={handleSelectPackageForEnquiry}
          />
        </div>
      );
    }

    if (currentPath === '/enquire') {
      return (
        <div className="min-h-screen">
          {renderDedicatedTopBar(
            'PROJECT COMMISSION & BOOKING BRIEF',
            'Configure Scope First',
            '/builder'
          )}
          <EnquirySection
            prefillBuilderState={builderPrefill}
            prefillPackage={packagePrefill}
          />
        </div>
      );
    }

    // Default uncluttered Home Route (`/`)
    const categoryTabs: Array<{ id: 'ALL' | 'BEAUTY' | 'FASHION' | 'HOSPITALITY'; label: string; shape: ButtonShape }> = [
      { id: 'ALL', label: 'ALL PLATES', shape: 'chamfer' },
      { id: 'BEAUTY', label: 'BEAUTY', shape: 'arch' },
      { id: 'FASHION', label: 'FASHION', shape: 'ticket' },
      { id: 'HOSPITALITY', label: 'HOSPITALITY', shape: 'leaf' },
    ];

    return (
      <>
        {/* 1. Left-Aligned Headers & Right-Aligned Trapezoid Video / Bright Showcase */}
        <Hero
          onExploreWork={() => {
            const el = document.getElementById('work') || document.getElementById('stage-3d');
            el?.scrollIntoView({ behavior: 'smooth' });
          }}
          onStartProject={() => navigateTo('/builder')}
          onOpenFaq={() => navigateTo('/faq')}
          onOpenPricing={() => navigateTo('/pricing')}
        />

        {/* 2. ALL Studio Pictures Presented Once in 3D Stage (Click Any 3D Pic to Open Case Study) */}
        <section
          id="work"
          className={`py-14 sm:py-20 px-4 sm:px-6 lg:px-8 border-b transition-colors ${
            isDark ? 'bg-[#0b0c0e] border-[#1f2228]' : 'bg-[#FAF8F5] border-[#E8E2D7]'
          }`}
        >
          <div id="stage-3d" className="max-w-7xl mx-auto">
            <Suspense
              fallback={
                <div
                  className={`w-full h-[340px] sm:h-[520px] lg:h-[580px] rounded-2xl border animate-pulse ${
                    isDark ? 'bg-[#101218] border-[#1f2228]' : 'bg-[#F0EBE1] border-[#E8E2D7]'
                  }`}
                />
              }
            >
              <ThreeDGalleryStage
                items={home3DItems}
                eyebrow="COMPLETE PORTFOLIO · ALL PLATES IN 3D"
                heading="3D Exhibition Stage · Click Any Picture to Open Case Study"
                enableGlobalKeyboard
                onSelectItem={handleSelect3DItem}
                actionLabel="Open Project"
                headerControlsSlot={
                  <div className="flex flex-wrap items-center gap-1.5 mr-1">
                    {categoryTabs.map((tab) => (
                      <StudioButton
                        key={tab.id}
                        type="button"
                        shape={tab.shape}
                        variant={workCategory === tab.id ? 'primary' : 'outline'}
                        onClick={() => setWorkCategory(tab.id)}
                        className="!px-3 !py-1.5 !min-h-[34px] text-[10px]"
                      >
                        <span>{tab.label}</span>
                      </StudioButton>
                    ))}
                  </div>
                }
              />
            </Suspense>
          </div>
        </section>

        {/* 3. Apple macOS Safari / Studio Display Interactive Website Viewer */}
        <section
          id="websites"
          className={`py-14 sm:py-20 px-4 sm:px-6 lg:px-8 border-b transition-colors ${
            isDark ? 'bg-[#0d0f14] border-[#1f2228]' : 'bg-[#F5F1E9] border-[#E8E2D7]'
          }`}
        >
          <div className="max-w-7xl mx-auto">
            <Suspense
              fallback={
                <div
                  className={`w-full h-[360px] sm:h-[460px] rounded-2xl border animate-pulse ${
                    isDark ? 'bg-[#101218] border-[#1f2228]' : 'bg-[#EAE3D5] border-[#E8E2D7]'
                  }`}
                />
              }
            >
              <BeforeAfterSlider />
            </Suspense>
          </div>
        </section>

        {/* 4. Clickable Discipline Index & Detail-Page Router */}
        <RevealSection variant="jump" pace="medium">
          <HomeDisciplinesOverview
            onSelectService={(serviceId) => navigateTo(`/services/${serviceId}`)}
            onNavigateRoute={(route) => navigateTo(route)}
          />
        </RevealSection>

        {/* 5. Concise Studio Identity & Rebrand Anchor */}
        <RevealSection variant="jump" pace="medium">
          <AboutSection />
        </RevealSection>
      </>
    );
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-300 relative selection:bg-[#D8C7A5] selection:text-[#0b0c0e] ${
        isDark ? 'bg-[#0b0c0e] text-[#F3F1EC]' : 'bg-[#FAF8F5] text-[#14171A]'
      }`}
    >
      {/* Editorial Navigation */}
      <Navbar
        currentPath={currentPath}
        onNavigate={navigateTo}
        onOpenAdvisor={() => setIsAdvisorOpen(true)}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenAccount={() => setIsAccountOpen(true)}
      />

      <main>
        <Suspense
          fallback={
            <div
              className={`min-h-[60vh] flex items-center justify-center ${
                isDark ? 'bg-[#0b0c0e]' : 'bg-[#FAF8F5]'
              }`}
            >
              <div className="w-6 h-6 rounded-full border-2 border-[#D8C7A5] border-t-transparent animate-spin" />
            </div>
          }
        >
          {renderActiveRoute()}
        </Suspense>
      </main>

      {/* Builder Direct Payment Modal */}
      {builderPaymentPkg && (
        <Suspense fallback={null}>
          <PaymentModal
            pkg={builderPaymentPkg}
            config={studioConfig}
            onClose={() => setBuilderPaymentPkg(null)}
            onProceedToEnquiry={(name) => {
              handleSelectPackageForEnquiry(name);
              setBuilderPaymentPkg(null);
            }}
          />
        </Suspense>
      )}

      {/* Footer */}
      <Footer onNavigate={navigateTo} />

      {/* Global Search Modal */}
      {isSearchOpen && (
        <Suspense fallback={null}>
          <SearchModal
            isOpen={isSearchOpen}
            onClose={() => setIsSearchOpen(false)}
            allProjects={allPortfolioProjects}
            onSelectProject={(proj) => {
              setIsSearchOpen(false);
              navigateTo(`/work/${proj.slug}`);
            }}
            onNavigateToSection={(id) => {
              setIsSearchOpen(false);
              if (id === 'builder') navigateTo('/builder');
              else if (id === 'pricing') navigateTo('/pricing');
              else if (id === 'faq') navigateTo('/faq');
              else if (id === 'enquire') navigateTo('/enquire');
              else navigateTo('/', id);
            }}
            onOpenAdvisor={() => {
              setIsSearchOpen(false);
              setIsAdvisorOpen(true);
            }}
          />
        </Suspense>
      )}

      {/* Studio Owner / Director Modal (Real-time Enquiries & Project Publisher) */}
      {isAccountOpen && (
        <Suspense fallback={null}>
          <StudioOwnerModal
            isOpen={isAccountOpen}
            onClose={() => setIsAccountOpen(false)}
            customProjects={customProjects}
            onProjectAdded={(newProj) => {
              setCustomProjects((prev) => {
                const filtered = prev.filter((p) => p.id !== newProj.id);
                return [newProj, ...filtered];
              });
            }}
            onProjectDeleted={(deletedId) => {
              setCustomProjects((prev) => prev.filter((p) => p.id !== deletedId));
            }}
          />
        </Suspense>
      )}

      {/* AI Studio Advisor ("Aja") Drawer */}
      {isAdvisorOpen && (
        <Suspense fallback={null}>
          <StudioConcierge
            isOpen={isAdvisorOpen}
            onClose={() => setIsAdvisorOpen(false)}
            onOpenBuilder={() => {
              setIsAdvisorOpen(false);
              navigateTo('/builder');
            }}
          />
        </Suspense>
      )}

      {/* Clean Asymmetric Floating Aja Button (Zero pulsing dots or clutter) */}
      {!isAdvisorOpen && (
        <div className="fixed bottom-5 right-5 z-40">
          <StudioButton
            type="button"
            shape="arch"
            variant="outline"
            onClick={() => setIsAdvisorOpen(true)}
            className="shadow-2xl border-[#A58B55]/55 dark:border-[#D8C7A5]/55"
            aria-label="Open Aja, Studio Advisor"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#A58B55] dark:text-[#D8C7A5]" />
            <span>Ask Aja</span>
          </StudioButton>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <StudioApp />
      </AuthProvider>
    </ThemeProvider>
  );
}

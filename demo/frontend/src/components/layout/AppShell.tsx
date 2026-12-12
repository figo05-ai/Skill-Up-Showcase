import { Suspense, useEffect, useState, type CSSProperties } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Eye, Info, ShieldCheck, X } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { useDemo } from '@/contexts/DemoContext';
import { useI18n } from '@/i18n/useI18n';
import { Logo } from '@/components/shared/Logo';
import { navItems } from '@/app/navigation';
import { cn } from '@/utils/cn';

export function AppShell() {
  const { state, actions } = useDemo();
  const { t } = useI18n();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname]);

  useEffect(() => {
    const current = navItems.find((item) =>
      item.to === '/' ? location.pathname === '/' : location.pathname.startsWith(item.to),
    );
    document.title = `${current ? t(current.labelKey) : t('app.name')} · Skill-Up Showcase`;
  }, [location.pathname, t]);

  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  const viewer = state.preferences.role === 'viewer';

  return (
    <div className="min-h-screen bg-canvas">
      <a href="#main-content" className="skip-link">
        {t('common.skipToContent')}
      </a>
      <div
        className="lg:grid lg:grid-cols-[var(--sidebar-w)_minmax(0,1fr)]"
        style={{ '--sidebar-w': collapsed ? '88px' : '272px' } as CSSProperties}
      >
        <Sidebar
          collapsed={collapsed}
          onToggleCollapsed={() => setCollapsed((current) => !current)}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />
        <div className="flex min-h-screen min-w-0 flex-col">
          <Topbar onOpenMenu={() => setMobileOpen(true)} />

          {state.preferences.showDemoBanner ? (
            <div className="border-b border-brand-100 bg-brand-50/80">
              <div className="mx-auto flex w-full max-w-[1600px] items-start gap-2.5 px-4 py-2.5 sm:px-6 lg:px-8">
                <Info className="mt-0.5 size-4 shrink-0 text-brand-700" aria-hidden="true" />
                <div className="min-w-0 flex-1 text-[11px] leading-5 text-brand-950/75 sm:text-xs">
                  <span className="font-bold text-brand-900">{t('demoBanner.title')}.</span>{' '}
                  <span>{t('demoBanner.body')}</span>
                </div>
                <button
                  type="button"
                  onClick={() => actions.updatePreferences({ showDemoBanner: false })}
                  className="rounded-md p-1 text-brand-700/60 transition-colors hover:bg-brand-100 hover:text-brand-900"
                  aria-label={t('common.dismiss')}
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : null}

          {viewer ? (
            <div className="border-b border-amber-200/70 bg-amber-50/80">
              <div className="mx-auto flex w-full max-w-[1600px] items-start gap-2.5 px-4 py-2.5 sm:px-6 lg:px-8">
                <Eye className="mt-0.5 size-4 shrink-0 text-amber-700" aria-hidden="true" />
                <div className="text-[11px] leading-5 text-amber-950/80 sm:text-xs">
                  <span className="font-bold text-amber-900">{t('role.bannerTitle')}.</span>{' '}
                  <span>{t('role.bannerBody')}</span>
                </div>
              </div>
            </div>
          ) : null}

          <main id="main-content" className="min-w-0 flex-1">
            <Suspense fallback={<PageFallback />}>
              <div key={location.pathname} className="animate-fade-in">
                <Outlet />
              </div>
            </Suspense>
          </main>

          <footer className="border-t border-line/80 bg-white/60">
            <div className="mx-auto flex w-full max-w-[1600px] flex-col items-center justify-between gap-2 px-4 py-4 text-[11px] text-slate-500 sm:flex-row sm:px-6 lg:px-8">
              <p>{t('app.copyright')}</p>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="size-3.5" aria-hidden="true" />
                  {t('app.frontendOnly')}
                </span>
                <span className="size-1 rounded-full bg-slate-300" aria-hidden="true" />
                <span>React 19 · Vite</span>
                <Link
                  to="/settings"
                  className="hidden items-center gap-1.5 hover:text-slate-700 sm:inline-flex"
                  aria-label={t('nav.settings')}
                >
                  <Logo compact className="scale-75" />
                </Link>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}

export function PageFallback() {
  return (
    <div className={cn('page-container space-y-5')} aria-busy="true" aria-label="Loading page">
      <div className="space-y-2">
        <div className="h-7 w-48 animate-pulse rounded-lg bg-slate-200/70" />
        <div className="h-4 w-80 max-w-full animate-pulse rounded bg-slate-200/50" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-28 animate-pulse rounded-2xl border border-line bg-white" />
        ))}
      </div>
      <div className="h-72 animate-pulse rounded-2xl border border-line bg-white" />
      <div className="h-56 animate-pulse rounded-2xl border border-line bg-white" />
    </div>
  );
}

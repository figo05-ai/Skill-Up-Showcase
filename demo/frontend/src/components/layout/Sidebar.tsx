import type { CSSProperties } from 'react';
import { NavLink } from 'react-router-dom';
import { ChevronsLeft, DatabaseZap, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { navSections } from '@/app/navigation';
import { useI18n } from '@/i18n/useI18n';
import { Logo, LogoMark } from '@/components/shared/Logo';
import { cn } from '@/utils/cn';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapsed: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  isMobile?: boolean;
}

function SidebarContent({ collapsed, onToggleCollapsed, onCloseMobile, isMobile }: SidebarProps) {
  const { t } = useI18n();
  return (
    <div className="flex h-full flex-col">
      <div
        className={cn(
          'flex h-[72px] shrink-0 items-center border-b border-slate-100 px-4',
          collapsed && !isMobile ? 'justify-center' : 'justify-between',
        )}
      >
        {collapsed && !isMobile ? <LogoMark className="size-9" /> : <Logo />}
        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
            aria-label={t('topbar.closeMenu')}
            autoFocus
          >
            <X className="size-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapsed}
            className={cn(
              'rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700',
              collapsed && 'hidden',
            )}
            aria-label={collapsed ? t('nav.expand') : t('nav.collapse')}
          >
            {collapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-3" aria-label="Main navigation">
        {collapsed && !isMobile ? (
          <div className="flex justify-center pb-2">
            <button
              type="button"
              onClick={onToggleCollapsed}
              className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
              aria-label={t('nav.expand')}
            >
              <ChevronsLeft className="size-4 rtl:rotate-180" />
            </button>
          </div>
        ) : null}
        <div className="space-y-4">
          {navSections.map((section) => (
            <div key={section.labelKey}>
              {!collapsed || isMobile ? (
                <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">
                  {t(section.labelKey)}
                </p>
              ) : (
                <div className="mx-auto mb-2 h-px w-6 bg-slate-200" aria-hidden="true" />
              )}
              <ul className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.to === '/'}
                        onClick={onCloseMobile}
                        title={collapsed && !isMobile ? t(item.labelKey) : undefined}
                        aria-label={t(item.labelKey)}
                        className={({ isActive }) =>
                          cn(
                            'group flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-semibold transition-colors duration-150',
                            collapsed && !isMobile ? 'justify-center px-0' : '',
                            isActive
                              ? 'nav-active'
                              : 'text-slate-600 hover:bg-slate-100/80 hover:text-ink',
                          )
                        }
                      >
                        {({ isActive }) => (
                          <>
                            <Icon
                              className={cn(
                                'size-[18px] shrink-0',
                                isActive ? 'text-white' : 'text-slate-500 group-hover:text-slate-600',
                              )}
                              aria-hidden="true"
                            />
                            {!collapsed || isMobile ? <span className="truncate">{t(item.labelKey)}</span> : null}
                            {isActive && (!collapsed || isMobile) ? (
                              <span className="ms-auto size-1.5 rounded-full bg-white/70" aria-hidden="true" />
                            ) : null}
                          </>
                        )}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </nav>

      <div className="shrink-0 border-t border-slate-100 p-3">
        {collapsed && !isMobile ? (
          <div className="flex justify-center py-1.5" title={t('nav.demoNote')}>
            <span className="inline-flex size-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">
              <DatabaseZap className="size-4" aria-hidden="true" />
            </span>
          </div>
        ) : (
          <div className="rounded-xl border border-brand-100 bg-brand-50/60 p-3">
            <div className="flex items-center gap-2 text-brand-800">
              <DatabaseZap className="size-4 shrink-0" aria-hidden="true" />
              <p className="text-xs font-bold">{t('nav.demoMode')}</p>
            </div>
            <p className="mt-1.5 text-[11px] leading-5 text-brand-900/80">{t('nav.demoNote')}</p>
            <p className="mt-2 border-t border-brand-100 pt-2 text-[10px] font-medium text-brand-800/80">
              {t('app.version')} · 2026
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export function Sidebar(props: SidebarProps) {
  const { mobileOpen, onCloseMobile, collapsed } = props;
  const { t } = useI18n();
  const style = { '--sidebar-w': collapsed ? '88px' : '272px' } as CSSProperties;

  return (
    <>
      <aside
        style={style}
        className="sticky top-0 hidden h-screen w-[var(--sidebar-w)] shrink-0 border-e border-line bg-white lg:block"
      >
        <SidebarContent {...props} isMobile={false} />
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div
            className="absolute inset-0 bg-ink/45 backdrop-blur-[2px] animate-fade-in"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t('topbar.menu')}
            className="absolute inset-y-0 start-0 w-[min(300px,88vw)] border-e border-line bg-white shadow-float animate-slide-over"
          >
            <SidebarContent {...props} isMobile />
          </div>
        </div>
      ) : null}
    </>
  );
}

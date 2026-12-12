import { useMemo } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Building2,
  Check,
  ChevronDown,
  CircleAlert,
  Globe2,
  Menu,
  Settings,
  ShieldCheck,
  UserRound,
  Users,
} from 'lucide-react';
import { navItems } from '@/app/navigation';
import { useDemo } from '@/contexts/DemoContext';
import { useI18n } from '@/i18n/useI18n';
import { usePopover } from '@/hooks/usePopover';
import { useToast } from '@/contexts/ToastContext';
import { DEMO_TODAY } from '@/utils/date';
import { cn } from '@/utils/cn';
import { Avatar } from '@/components/ui/Avatar';
import { buttonStyles } from '@/components/ui/Button';

export function Topbar({ onOpenMenu }: { onOpenMenu: () => void }) {
  const { state, actions } = useDemo();
  const { t, tx, language, number } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();

  const workspaceMenu = usePopover();
  const roleMenu = usePopover();
  const notificationMenu = usePopover();
  const accountMenu = usePopover();

  const activeOrgId = state.preferences.activeOrganizationId;
  const scopeOrg =
    activeOrgId === 'all'
      ? null
      : (state.organizations.find((org) => org.id === activeOrgId) ?? null);

  const currentNav = navItems.find((item) =>
    item.to === '/' ? location.pathname === '/' : location.pathname.startsWith(item.to),
  );

  const scopedEmployeeIds = useMemo(
    () =>
      new Set(
        state.employees
          .filter((employee) => activeOrgId === 'all' || employee.organizationId === activeOrgId)
          .map((employee) => employee.id),
      ),
    [state.employees, activeOrgId],
  );

  const overdueTasks = useMemo(
    () =>
      state.tasks.filter(
        (task) =>
          task.status !== 'done' &&
          task.dueDate < DEMO_TODAY &&
          (activeOrgId === 'all' || task.organizationId === activeOrgId),
      ),
    [state.tasks, activeOrgId],
  );

  const leaveToday = useMemo(
    () =>
      state.attendance.filter(
        (record) =>
          record.date === DEMO_TODAY &&
          record.status === 'leave' &&
          scopedEmployeeIds.has(record.employeeId),
      ),
    [state.attendance, scopedEmployeeIds],
  );

  const totalAlerts = overdueTasks.length + (leaveToday.length > 0 ? 1 : 0);

  const changeLanguage = () => {
    actions.updatePreferences({ language: language === 'ar' ? 'en' : 'ar' });
  };

  const changeRole = (role: 'admin' | 'viewer') => {
    actions.updatePreferences({ role });
    roleMenu.close();
    toast(role === 'admin' ? t('role.changedAdmin') : t('role.changedViewer'), undefined, 'info');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line/90 bg-white/88 backdrop-blur-xl">
      <div className="flex h-[72px] items-center gap-2 px-3 sm:px-5 lg:px-7">
        <button
          type="button"
          onClick={onOpenMenu}
          className={cn(buttonStyles('secondary', 'icon'), 'shrink-0 lg:hidden')}
          aria-label={t('topbar.menu')}
        >
          <Menu className="size-5" aria-hidden="true" />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-[11px] text-slate-500">
            <span className="hidden sm:inline">{t('topbar.workspace')}</span>
            <span className="hidden text-slate-300 sm:inline">/</span>
            <span className="truncate font-semibold text-slate-500">{tx(scopeOrg?.name) || t('common.allOrganizations')}</span>
          </div>
          <p className="mt-0.5 truncate text-sm font-bold text-ink">
            {currentNav ? t(currentNav.labelKey) : t('app.name')}
          </p>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <div className="relative hidden md:block" ref={workspaceMenu.ref}>
            <button
              type="button"
              onClick={workspaceMenu.toggle}
              className={cn(buttonStyles('secondary', 'md', 'h-9 gap-2 px-2.5'), 'max-w-[230px]')}
              aria-expanded={workspaceMenu.open}
              aria-haspopup="listbox"
            >
              <Building2 className="size-4 text-slate-500" aria-hidden="true" />
              <span className="truncate text-xs">
                {tx(scopeOrg?.name) || t('common.allOrganizations')}
              </span>
              <ChevronDown className="size-3.5 text-slate-500" aria-hidden="true" />
            </button>
            {workspaceMenu.open ? (
              <div className="absolute end-0 top-full z-50 mt-2 w-72 rounded-xl border border-line bg-white p-1.5 shadow-float animate-fade-in">
                <p className="px-2.5 pb-1.5 pt-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {t('topbar.workspace')}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    actions.updatePreferences({ activeOrganizationId: 'all' });
                    workspaceMenu.close();
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-start text-sm text-slate-700 transition-colors hover:bg-slate-50"
                >
                  <span className="inline-flex size-7 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                    <Users className="size-3.5" aria-hidden="true" />
                  </span>
                  <span className="flex-1">{t('common.allOrganizations')}</span>
                  {activeOrgId === 'all' ? <Check className="size-4 text-brand-600" aria-hidden="true" /> : null}
                </button>
                {state.organizations.map((org) => (
                  <button
                    key={org.id}
                    type="button"
                    onClick={() => {
                      actions.updatePreferences({ activeOrganizationId: org.id });
                      workspaceMenu.close();
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-start text-sm text-slate-700 transition-colors hover:bg-slate-50"
                  >
                    <span
                      className={cn(
                        'inline-flex size-7 items-center justify-center rounded-lg text-[10px] font-bold',
                        org.accent === 'emerald'
                          ? 'bg-brand-50 text-brand-700'
                          : 'bg-amber-50 text-amber-700',
                      )}
                    >
                      {org.shortName.slice(0, 2)}
                    </span>
                    <span className="flex-1 truncate">
                      <span className="block text-xs font-semibold text-ink">{tx(org.name)}</span>
                      <span className="block text-[10px] text-slate-500">{tx(org.city)}</span>
                    </span>
                    {activeOrgId === org.id ? <Check className="size-4 text-brand-600" aria-hidden="true" /> : null}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <button
            type="button"
            onClick={changeLanguage}
            className={buttonStyles('secondary', 'md', 'h-9 gap-1.5 px-2.5')}
            title={t('topbar.switchLanguage')}
          >
            <Globe2 className="size-4 text-slate-500" aria-hidden="true" />
            <span className="text-[11px] font-bold">{language === 'ar' ? 'EN' : 'ع'}</span>
            <span className="sr-only">{t('topbar.switchLanguage')}</span>
          </button>

          <div className="relative" ref={roleMenu.ref}>
            <button
              type="button"
              onClick={roleMenu.toggle}
              className={cn(buttonStyles('secondary', 'md', 'h-9 gap-1.5 px-2.5'))}
              aria-expanded={roleMenu.open}
              aria-haspopup="menu"
              title={t('role.switchLabel')}
            >
              {state.preferences.role === 'admin' ? (
                <ShieldCheck className="size-4 text-brand-600" aria-hidden="true" />
              ) : (
                <UserRound className="size-4 text-amber-600" aria-hidden="true" />
              )}
              <span className="hidden text-[11px] font-bold sm:inline">
                {t(state.preferences.role === 'admin' ? 'role.admin' : 'role.viewer')}
              </span>
            </button>
            {roleMenu.open ? (
              <div
                role="menu"
                className="absolute end-0 top-full z-50 mt-2 w-72 rounded-xl border border-line bg-white p-1.5 shadow-float animate-fade-in"
              >
                <p className="px-2.5 pb-1.5 pt-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {t('role.switchLabel')}
                </p>
                {(['admin', 'viewer'] as const).map((role) => (
                  <button
                    key={role}
                    type="button"
                    role="menuitemradio"
                    aria-checked={state.preferences.role === role}
                    onClick={() => changeRole(role)}
                    className={cn(
                      'flex w-full items-start gap-2.5 rounded-lg p-2.5 text-start transition-colors hover:bg-slate-50',
                      state.preferences.role === role && 'bg-brand-50/60',
                    )}
                  >
                    <span
                      className={cn(
                        'mt-0.5 inline-flex size-7 items-center justify-center rounded-lg',
                        role === 'admin'
                          ? 'bg-brand-100 text-brand-700'
                          : 'bg-amber-100 text-amber-700',
                      )}
                    >
                      {role === 'admin' ? (
                        <ShieldCheck className="size-3.5" aria-hidden="true" />
                      ) : (
                        <UserRound className="size-3.5" aria-hidden="true" />
                      )}
                    </span>
                    <span className="flex-1">
                      <span className="block text-xs font-bold text-ink">
                        {t(role === 'admin' ? 'role.adminFull' : 'role.viewerFull')}
                      </span>
                      <span className="mt-0.5 block text-[11px] leading-4 text-slate-500">
                        {t(role === 'admin' ? 'role.adminHint' : 'role.viewerHint')}
                      </span>
                    </span>
                    {state.preferences.role === role ? (
                      <Check className="mt-0.5 size-4 text-brand-600" aria-hidden="true" />
                    ) : null}
                  </button>
                ))}
                <p className="mx-1 mt-1 flex items-start gap-1.5 border-t border-slate-100 px-1.5 py-2 text-[10px] leading-4 text-slate-500">
                  <CircleAlert className="mt-0.5 size-3 shrink-0" aria-hidden="true" />
                  {t('topbar.roleNotice')}
                </p>
              </div>
            ) : null}
          </div>

          <div className="relative" ref={notificationMenu.ref}>
            <button
              type="button"
              onClick={notificationMenu.toggle}
              className={cn(buttonStyles('secondary', 'icon', 'relative h-9 w-9'))}
              aria-label={`${t('topbar.notifications')} (${totalAlerts})`}
              aria-expanded={notificationMenu.open}
            >
              <Bell className="size-[18px] text-slate-500" aria-hidden="true" />
              {totalAlerts > 0 ? (
                <span className="absolute -end-0.5 -top-0.5 flex min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold leading-4 text-white">
                  {number(totalAlerts)}
                </span>
              ) : null}
            </button>
            {notificationMenu.open ? (
              <div className="absolute end-0 top-full z-50 mt-2 w-[min(340px,calc(100vw-24px))] overflow-hidden rounded-xl border border-line bg-white shadow-float animate-fade-in">
                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                  <p className="text-sm font-bold text-ink">{t('topbar.notifications')}</p>
                  <span className="text-[10px] text-slate-500">{t('topbar.notificationsHint')}</span>
                </div>
                <div className="max-h-80 overflow-y-auto p-2">
                  {overdueTasks.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        notificationMenu.close();
                        navigate('/tasks');
                      }}
                      className="flex w-full items-start gap-3 rounded-lg p-2.5 text-start transition-colors hover:bg-slate-50"
                    >
                      <span className="mt-0.5 inline-flex size-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                        <CircleAlert className="size-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-semibold text-ink">
                          {number(overdueTasks.length)} {t('topbar.overdue')}
                        </span>
                        <span className="mt-0.5 block text-[11px] leading-4 text-slate-500">
                          {t('topbar.overdueHint')}
                        </span>
                      </span>
                    </button>
                  ) : null}
                  {leaveToday.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        notificationMenu.close();
                        navigate('/attendance');
                      }}
                      className="flex w-full items-start gap-3 rounded-lg p-2.5 text-start transition-colors hover:bg-slate-50"
                    >
                      <span className="mt-0.5 inline-flex size-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                        <UserRound className="size-4" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-semibold text-ink">
                          {number(leaveToday.length)} {t('topbar.leaveToday')}
                        </span>
                        <span className="mt-0.5 block text-[11px] leading-4 text-slate-500">
                          {t('status.leave')} · {t('common.today')}
                        </span>
                      </span>
                    </button>
                  ) : null}
                  {totalAlerts === 0 ? (
                    <p className="px-3 py-8 text-center text-xs text-slate-500">{t('topbar.noNotifications')}</p>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>

          <div className="relative" ref={accountMenu.ref}>
            <button
              type="button"
              onClick={accountMenu.toggle}
              className="flex items-center gap-2 rounded-xl p-1 transition-colors hover:bg-slate-100"
              aria-haspopup="menu"
              aria-expanded={accountMenu.open}
            >
              <span className="sr-only">{t('topbar.account')}</span>
              <Avatar name={t('topbar.demoUser')} tone="emerald" size="sm" />
              <span className="hidden min-w-0 text-start xl:block">
                <span className="block max-w-28 truncate text-xs font-bold text-ink">
                  {t('topbar.demoUser')}
                </span>
                <span className="block text-[10px] text-slate-500">
                  {t(state.preferences.role === 'admin' ? 'role.admin' : 'role.viewer')}
                </span>
              </span>
              <ChevronDown className="hidden size-3.5 text-slate-500 xl:block" aria-hidden="true" />
            </button>
            {accountMenu.open ? (
              <div className="absolute end-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-xl border border-line bg-white shadow-float animate-fade-in">
                <div className="border-b border-slate-100 bg-slate-50/60 px-4 py-3">
                  <p className="text-sm font-bold text-ink">{t('topbar.demoUser')}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">{t('topbar.roleNotice')}</p>
                </div>
                <div className="p-1.5">
                  <Link
                    to="/settings"
                    onClick={accountMenu.close}
                    className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-slate-700 transition-colors hover:bg-slate-50"
                  >
                    <Settings className="size-4 text-slate-500" aria-hidden="true" />
                    {t('nav.settings')}
                  </Link>
                  <div className="mx-2.5 mt-1 flex items-center justify-between border-t border-slate-100 py-2 text-[11px] text-slate-500">
                    <span>{t('settings.language')}</span>
                    <span className="font-semibold text-slate-700">
                      {language === 'ar' ? t('common.arabic') : t('common.english')}
                    </span>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}

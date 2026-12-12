import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Database,
  Download,
  Eye,
  HardDrive,
  Info,
  Languages,
  LockKeyhole,
  RefreshCcw,
  ServerOff,
  ShieldCheck,
  Sparkles,
  UserCog,
  Users,
} from 'lucide-react';
import { useDemo } from '@/contexts/DemoContext';
import { useI18n } from '@/i18n/useI18n';
import { useToast } from '@/contexts/ToastContext';
import { useAdminMode } from '@/hooks/useAdminMode';
import { PageHeader, SegmentedControl } from '@/components/ui/Misc';
import { SectionCard } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Select, Toggle } from '@/components/ui/Form';
import { ConfirmDialog } from '@/components/ui/Modal';
import { storageSize, STORAGE_KEY } from '@/services/demoStorage';
import { DEMO_TODAY } from '@/utils/date';
import { cn } from '@/utils/cn';

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 KB';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function SettingsPage() {
  const { state, actions } = useDemo();
  const { t, tx, language, number, date } = useI18n();
  const { toast } = useToast();
  const isAdmin = useAdminMode();
  const [resetOpen, setResetOpen] = useState(false);

  const preferences = state.preferences;
  const dataSize = useMemo(() => formatBytes(storageSize(state)), [state]);

  const update = (patch: Parameters<typeof actions.updatePreferences>[0]) => {
    actions.updatePreferences(patch);
  };

  const reset = () => {
    actions.resetDemo();
    toast(t('settings.resetDone'));
  };

  return (
    <div className="page-container space-y-5">
      <PageHeader
        title={t('settings.title')}
        subtitle={t('settings.subtitle')}
        eyebrow={
          <Badge tone="green" dot>
            {t('app.demo')} · {t('app.version')}
          </Badge>
        }
        actions={
          <Badge tone="slate">
            <ServerOff className="size-3" aria-hidden="true" />
            {t('settings.limitations.frontend')}
          </Badge>
        }
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-7">
          <SectionCard title={t('settings.section.interface')} subtitle={t('settings.section.interfaceHint')}>
            <div className="space-y-5">
              <div>
                <p className="mb-2 flex items-center gap-2 text-xs font-bold text-slate-700">
                  <Languages className="size-4 text-slate-500" aria-hidden="true" />
                  {t('settings.language')}
                </p>
                <SegmentedControl
                  options={[
                    { value: 'ar', label: t('common.arabic') },
                    { value: 'en', label: t('common.english') },
                  ]}
                  value={language}
                  onChange={(value) => update({ language: value })}
                  ariaLabel={t('settings.language')}
                  fullWidth
                />
                <p className="mt-1.5 text-[10px] text-slate-500">{t('settings.languageHint')}</p>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <p className="mb-2 flex items-center gap-2 text-xs font-bold text-slate-700">
                  <UserCog className="size-4 text-slate-500" aria-hidden="true" />
                  {t('settings.role')}
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {(['admin', 'viewer'] as const).map((role) => {
                    const active = preferences.role === role;
                    const Icon = role === 'admin' ? ShieldCheck : Eye;
                    return (
                      <button
                        key={role}
                        type="button"
                        aria-pressed={active}
                        onClick={() => update({ role })}
                        className={cn(
                          'rounded-xl border p-3 text-start transition-colors',
                          active
                            ? 'border-brand-300 bg-brand-50/60 ring-1 ring-brand-100'
                            : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50',
                        )}
                      >
                        <span className="flex items-center gap-2">
                          <span className={cn('inline-flex size-8 items-center justify-center rounded-lg', active ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-500')}>
                            <Icon className="size-4" aria-hidden="true" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-xs font-bold text-ink">
                              {t(role === 'admin' ? 'role.adminFull' : 'role.viewerFull')}
                            </span>
                            <span className="mt-0.5 block text-[10px] leading-4 text-slate-500">
                              {t(role === 'admin' ? 'role.adminHint' : 'role.viewerHint')}
                            </span>
                          </span>
                          {active ? <CheckCircle2 className="size-4 shrink-0 text-brand-600" aria-hidden="true" /> : null}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-slate-50 px-2.5 py-2 text-[10px] leading-5 text-slate-500">
                  <LockKeyhole className="mt-0.5 size-3 shrink-0" aria-hidden="true" />
                  {t('settings.roleHint')}
                </p>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <label className="mb-1.5 flex items-center gap-2 text-xs font-bold text-slate-700" htmlFor="settings-workspace">
                  {t('settings.workspace')}
                </label>
                <Select
                  id="settings-workspace"
                  value={preferences.activeOrganizationId}
                  onChange={(event) => update({ activeOrganizationId: event.target.value })}
                >
                  <option value="all">{t('common.allOrganizations')}</option>
                  {state.organizations.map((org) => (
                    <option key={org.id} value={org.id}>
                      {tx(org.name)}
                    </option>
                  ))}
                </Select>
                <p className="mt-1.5 text-[10px] text-slate-500">{t('settings.workspaceHint')}</p>
              </div>

              <div className="space-y-3 border-t border-slate-100 pt-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-slate-700">{t('settings.showBanner')}</p>
                    <p className="mt-0.5 text-[10px] leading-4 text-slate-500">{t('settings.showBannerHint')}</p>
                  </div>
                  <Toggle
                    checked={preferences.showDemoBanner}
                    onChange={(checked) => update({ showDemoBanner: checked })}
                    label={t('settings.showBanner')}
                  />
                </div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-slate-700">{t('settings.reduceMotion')}</p>
                    <p className="mt-0.5 text-[10px] leading-4 text-slate-500">{t('settings.reduceMotionHint')}</p>
                  </div>
                  <Toggle
                    checked={preferences.reduceMotion}
                    onChange={(checked) => update({ reduceMotion: checked })}
                    label={t('settings.reduceMotion')}
                  />
                </div>
              </div>
            </div>
          </SectionCard>

          <SectionCard
            title={t('settings.section.limitations')}
            subtitle={t('settings.aboutBody')}
            action={<Badge tone="amber">{t('app.frontendOnly')}</Badge>}
          >
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {[
                { icon: ServerOff, text: t('settings.limitations.frontend') },
                { icon: LockKeyhole, text: t('settings.limitations.auth') },
                { icon: Database, text: t('settings.limitations.data') },
                { icon: Sparkles, text: t('settings.limitations.jobs') },
                { icon: Download, text: t('settings.limitations.export') },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.text} className="flex items-start gap-2 rounded-lg border border-slate-100 bg-slate-50/50 px-2.5 py-2 text-[10px] leading-5 text-slate-500">
                    <Icon className="mt-0.5 size-3.5 shrink-0 text-slate-500" aria-hidden="true" />
                    {item.text}
                  </li>
                );
              })}
            </ul>
          </SectionCard>
        </div>

        <div className="space-y-4 xl:col-span-5">
          <SectionCard title={t('settings.section.demoData')} subtitle={t('settings.section.demoDataHint')}>
            <dl className="grid grid-cols-2 gap-2">
              {[
                { label: t('settings.data.employees'), value: state.employees.length, icon: Users },
                { label: t('settings.data.attendance'), value: state.attendance.length, icon: Database },
                { label: t('settings.data.tasks'), value: state.tasks.length, icon: CheckCircle2 },
                { label: t('settings.data.clients'), value: state.clients.length, icon: Users },
                { label: t('settings.data.orgs'), value: state.organizations.length, icon: Database },
                { label: t('settings.data.certificates'), value: state.certificates.length, icon: Sparkles },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="rounded-xl border border-slate-100 bg-slate-50/40 p-3">
                    <dt className="flex items-center gap-1 text-[10px] text-slate-500">
                      <Icon className="size-3" aria-hidden="true" />
                      <span className="truncate">{item.label}</span>
                    </dt>
                    <dd className="mt-1 text-lg font-bold tabular-nums text-ink">{number(item.value)}</dd>
                  </div>
                );
              })}
            </dl>
            <div className="mt-3 space-y-2 border-t border-slate-100 pt-3 text-[10px]">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1 text-slate-500">
                  <HardDrive className="size-3" aria-hidden="true" />
                  {t('settings.data.storage')}
                </span>
                <span className="font-semibold text-slate-600">{dataSize}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500">{t('settings.snapshotDate')}</span>
                <span className="font-semibold text-slate-600">{date(DEMO_TODAY)}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-500">{t('settings.storageKey')}</span>
                <code className="max-w-[200px] truncate rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-500" dir="ltr">
                  {STORAGE_KEY}
                </code>
              </div>
            </div>
          </SectionCard>

          <SectionCard title={t('settings.section.reset')} subtitle={t('settings.section.resetHint')}>
            <div className="space-y-3">
              <div className="flex items-start gap-2 rounded-lg border border-rose-100 bg-rose-50/50 px-3 py-2.5 text-[10px] leading-5 text-rose-900/70">
                <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                {t('settings.resetConfirmBody')}
              </div>
              {isAdmin ? (
                <Button variant="danger" className="w-full" onClick={() => setResetOpen(true)}>
                  <RefreshCcw className="size-4" aria-hidden="true" />
                  {t('settings.reset')}
                </Button>
              ) : (
                <p className="rounded-lg border border-dashed border-slate-300 px-3 py-2 text-[11px] text-slate-500">
                  {t('role.bannerBody')}
                </p>
              )}
            </div>
          </SectionCard>

          <SectionCard title={t('settings.section.about')} subtitle={t('app.tagline')}>
            <p className="text-xs leading-6 text-slate-500">{t('settings.aboutBody')}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {['React 19', 'TypeScript', 'Vite', 'Tailwind CSS 4', 'React Router', 'Recharts', 'Lucide'].map((tech) => (
                <span key={tech} className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                  {tech}
                </span>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[10px]">
              <span className="text-slate-500">{t('settings.version')}</span>
              <span className="font-semibold text-slate-600">1.0.0</span>
            </div>
          </SectionCard>
        </div>
      </div>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title={t('settings.resetConfirmTitle')}
        body={t('settings.resetConfirmBody')}
        confirmLabel={t('settings.resetConfirm')}
        cancelLabel={t('common.cancel')}
        tone="danger"
        onConfirm={reset}
      />
    </div>
  );
}

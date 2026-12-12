import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Award,
  Check,
  Download,
  FileText,
  Info,
  SearchX,
  Sparkles,
  UserRound,
  Users,
} from 'lucide-react';
import { useDemo } from '@/contexts/DemoContext';
import { useI18n } from '@/i18n/useI18n';
import { useToast } from '@/contexts/ToastContext';
import { useAdminMode } from '@/hooks/useAdminMode';
import type { CertificateKind, CertificateTemplate, Employee } from '@/types';
import { PageHeader, SegmentedControl } from '@/components/ui/Misc';
import { SectionCard, Progress } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input, SearchInput, Select } from '@/components/ui/Form';
import { EmptyState } from '@/components/ui/Table';
import { Avatar } from '@/components/ui/Avatar';
import { createId } from '@/utils/random';
import { DEMO_TODAY } from '@/utils/date';
import { generateCertificatePng } from '@/utils/certificatePng';
import { CertificatePreview } from './CertificatePreview';
import {
  buildCertificateContent,
  certificateKinds,
  certificateSerial,
  certificateTemplates,
} from './certificateContent';
import { cn } from '@/utils/cn';

const templateLabels: Record<CertificateTemplate, 'certificates.template.classic' | 'certificates.template.modern' | 'certificates.template.minimal'> = {
  classic: 'certificates.template.classic',
  modern: 'certificates.template.modern',
  minimal: 'certificates.template.minimal',
};

const kindLabels: Record<CertificateKind, 'certificates.kind.appreciation' | 'certificates.kind.training' | 'certificates.kind.employee_month'> = {
  appreciation: 'certificates.kind.appreciation',
  training: 'certificates.kind.training',
  employee_month: 'certificates.kind.employee_month',
};

export function CertificatesPage() {
  const { state, actions } = useDemo();
  const { t, tx, language, number, dateTime } = useI18n();
  const { toast } = useToast();
  const isAdmin = useAdminMode();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [template, setTemplate] = useState<CertificateTemplate>('classic');
  const [kind, setKind] = useState<CertificateKind>('appreciation');
  const [issueDate, setIssueDate] = useState(DEMO_TODAY);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [readyIds, setReadyIds] = useState<string[]>([]);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const scope = state.preferences.activeOrganizationId;
  const scopedEmployees = useMemo(
    () => state.employees.filter((employee) => scope === 'all' || employee.organizationId === scope),
    [state.employees, scope],
  );

  useEffect(() => {
    const requested = searchParams.get('employee');
    if (!requested) return;
    if (state.employees.some((employee) => employee.id === requested)) {
      setSelectedIds((current) => (current.includes(requested) ? current : [requested, ...current]));
    }
    const next = new URLSearchParams(searchParams);
    next.delete('employee');
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams, state.employees]);

  useEffect(() => {
    if (selectedIds.length > 0 || scopedEmployees.length === 0) return;
    const requested = searchParams.get('employee');
    if (requested) return;
    setSelectedIds([scopedEmployees[0]!.id]);
    // Intentionally runs only when a workspace with employees is first available.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scopedEmployees.length]);

  useEffect(() => {
    setSelectedIds((current) => {
      const allowed = new Set(scopedEmployees.map((employee) => employee.id));
      const retained = current.filter((id) => allowed.has(id));
      if (retained.length === current.length) return current;
      return retained.length > 0 ? retained : scopedEmployees[0] ? [scopedEmployees[0].id] : [];
    });
  }, [scopedEmployees]);

  const visibleEmployees = useMemo(() => {
    const query = search.trim().toLowerCase();
    return scopedEmployees
      .filter((employee) => {
        if (!query) return true;
        return [employee.name.ar, employee.name.en, employee.employeeCode, employee.email]
          .join(' ')
          .toLowerCase()
          .includes(query);
      })
      .sort((a, b) => tx(a.name).localeCompare(tx(b.name), language));
  }, [scopedEmployees, search, language, tx]);

  const selectedEmployees = selectedIds
    .map((id) => state.employees.find((employee) => employee.id === id))
    .filter((employee): employee is Employee => Boolean(employee));

  const previewEmployee = selectedEmployees[0] ?? scopedEmployees[0] ?? null;
  const previewOrganization = previewEmployee
    ? state.organizations.find((org) => org.id === previewEmployee.organizationId)
    : null;
  const serial = previewEmployee ? certificateSerial(previewEmployee.id, issueDate, 0) : '';

  const content = useMemo(() => {
    if (!previewEmployee || !previewOrganization) return null;
    return buildCertificateContent({
      employee: previewEmployee,
      organization: previewOrganization,
      kind,
      issueDate,
      language,
      t,
    });
  }, [previewEmployee, previewOrganization, kind, issueDate, language, t]);

  const toggleEmployee = (id: string) => {
    if (generating) return;
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  };

  const downloadFor = async (employee: Employee, index = 0) => {
    const organization = state.organizations.find((org) => org.id === employee.organizationId);
    if (!organization) return;
    const employeeSerial = certificateSerial(employee.id, issueDate, index);
    const employeeContent = buildCertificateContent({
      employee,
      organization,
      kind,
      issueDate,
      language,
      t,
    });
    setDownloadingId(employee.id);
    try {
      await generateCertificatePng({
        content: employeeContent,
        template,
        language,
        serial: employeeSerial,
      });
      toast(t('certificates.downloaded'), tx(employee.name));
    } catch {
      toast(t('error.title'), t('error.body'), 'error');
    } finally {
      setDownloadingId(null);
    }
  };

  const runGeneration = async () => {
    if (!isAdmin || selectedEmployees.length === 0 || generating) return;
    const batch = [...selectedEmployees];
    setGenerating(true);
    setProgress(0);
    setReadyIds([]);
    for (let index = 0; index < batch.length; index += 1) {
      await new Promise((resolve) => window.setTimeout(resolve, 180));
      setProgress(Math.round(((index + 1) / batch.length) * 100));
    }
    setGenerating(false);
    setReadyIds(batch.map((employee) => employee.id));
    const first = batch[0]!;
    const organization = state.organizations.find((org) => org.id === first.organizationId);
    if (organization) {
      actions.addCertificateLog({
        id: createId('cert-log'),
        employeeIds: batch.map((employee) => employee.id),
        template,
        kind,
        issuedAt: new Date().toISOString(),
        issuedBy: organization.managerName,
        organizationId: organization.id,
      });
    }
    toast(t('certificates.batchDone'), `${number(batch.length)} × ${t(kindLabels[kind])}`);
  };

  const selectVisible = () => {
    if (generating) return;
    setSelectedIds((current) => {
      const merged = new Set([...current, ...visibleEmployees.map((employee) => employee.id)]);
      return [...merged];
    });
  };

  return (
    <div className="page-container space-y-5">
      <PageHeader
        title={t('certificates.title')}
        subtitle={t('certificates.subtitle')}
        eyebrow={
          <>
            <Badge tone="green" dot>
              {t('common.simulated')}
            </Badge>
            <span className="text-[11px] text-slate-500">{t('certificates.historyLimited')}</span>
          </>
        }
        actions={
          <>
            {previewEmployee ? (
              <Button
                variant="secondary"
                loading={downloadingId === previewEmployee.id}
                onClick={() => previewEmployee && downloadFor(previewEmployee)}
              >
                <Download className="size-4" aria-hidden="true" />
                {t('certificates.downloadPng')}
              </Button>
            ) : null}
            {!isAdmin ? (
              <Badge tone="amber" dot>
                {t('role.viewerFull')}
              </Badge>
            ) : null}
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-4">
          <SectionCard
            title={t('certificates.selectEmployees')}
            subtitle={`${number(selectedIds.length)} ${t('certificates.selectedCount')}`}
            action={
              <Badge tone="green">{number(selectedIds.length)}</Badge>
            }
            flush
          >
            <div className="space-y-2 border-b border-slate-100 p-3">
              <SearchInput
                value={search}
                onValueChange={setSearch}
                placeholder={t('certificates.search')}
                aria-label={t('common.search')}
              />
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={selectVisible}
                  disabled={generating}
                  className="text-[11px] font-semibold text-brand-700 hover:text-brand-800 disabled:opacity-50"
                >
                  {t('certificates.selectAllVisible')}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedIds([])}
                  disabled={generating}
                  className="text-[11px] font-medium text-slate-500 hover:text-slate-700 disabled:opacity-50"
                >
                  {t('certificates.clear')}
                </button>
              </div>
            </div>
            <ul className="max-h-[340px] overflow-y-auto p-1.5" aria-label={t('certificates.selectEmployees')}>
              {visibleEmployees.map((employee) => {
                const checked = selectedIds.includes(employee.id);
                return (
                  <li key={employee.id}>
                    <label
                      className={cn(
                        'flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 transition-colors',
                        checked ? 'bg-brand-50/70' : 'hover:bg-slate-50',
                        generating && 'cursor-not-allowed opacity-70',
                      )}
                    >
                      <span
                        className={cn(
                          'inline-flex size-4 shrink-0 items-center justify-center rounded border',
                          checked ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 bg-white',
                        )}
                        aria-hidden="true"
                      >
                        {checked ? <Check className="size-3" /> : null}
                      </span>
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={generating}
                        onChange={() => toggleEmployee(employee.id)}
                        className="sr-only"
                      />
                      <Avatar name={tx(employee.name)} tone={employee.avatarTone} size="xs" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-semibold text-slate-700">{tx(employee.name)}</span>
                        <span className="block truncate text-[10px] text-slate-500">{employee.employeeCode} · {tx(employee.department)}</span>
                      </span>
                    </label>
                  </li>
                );
              })}
              {visibleEmployees.length === 0 ? (
                <li>
                  <EmptyState compact icon={<SearchX className="size-5" />} title={t('common.noResults')} description={t('common.noResultsHint')} />
                </li>
              ) : null}
            </ul>
          </SectionCard>

          <SectionCard title={t('certificates.generate')} subtitle={t('certificates.simulatedTitle')}>
            <div className="space-y-3">
              <div className="flex items-start gap-2 rounded-lg border border-amber-200/70 bg-amber-50/70 p-2.5 text-[10px] leading-5 text-amber-900/80">
                <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                <p>{t('certificates.simulatedBody')}</p>
              </div>
              {!isAdmin ? (
                <p className="rounded-lg border border-dashed border-slate-300 px-3 py-2 text-[11px] text-slate-500">
                  {t('certificates.viewerDisabled')}
                </p>
              ) : (
                <Button
                  className="w-full"
                  onClick={runGeneration}
                  loading={generating}
                  disabled={selectedIds.length === 0}
                >
                  <Sparkles className="size-4" aria-hidden="true" />
                  {generating ? t('certificates.generating') : t('certificates.generateBulk')}
                </Button>
              )}
              {generating || progress > 0 ? (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-slate-600">{t('certificates.progress')}</span>
                    <span className="font-bold tabular-nums text-brand-700">{number(progress)}%</span>
                  </div>
                  <Progress value={progress} tone={progress === 100 ? 'green' : 'blue'} label={t('certificates.progress')} />
                </div>
              ) : null}
              {readyIds.length > 0 ? (
                <div className="rounded-lg border border-brand-100 bg-brand-50/50 p-2.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold text-brand-900">
                    <Check className="size-3.5" aria-hidden="true" />
                    {t('certificates.completed')}
                  </p>
                  <ul className="mt-2 space-y-1">
                    {readyIds.map((id, index) => {
                      const employee = state.employees.find((item) => item.id === id);
                      if (!employee) return null;
                      return (
                        <li key={id} className="flex items-center gap-2 rounded-md bg-white px-2 py-1.5">
                          <span className="min-w-0 flex-1 truncate text-[11px] text-slate-600">{tx(employee.name)}</span>
                          <button
                            type="button"
                            onClick={() => downloadFor(employee, index)}
                            disabled={downloadingId === employee.id}
                            className="rounded p-1 text-brand-700 transition-colors hover:bg-brand-50 disabled:opacity-40"
                            aria-label={`${t('certificates.downloadPng')} — ${tx(employee.name)}`}
                          >
                            <Download className="size-3.5" aria-hidden="true" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : null}
            </div>
          </SectionCard>
        </div>

        <div className="space-y-4 xl:col-span-8">
          <SectionCard
            title={t('certificates.preview')}
            subtitle={previewEmployee ? `${t('certificates.previewFor')} ${tx(previewEmployee.name)}` : t('certificates.previewHint')}
            action={<Badge tone="slate">{serial || '—'}</Badge>}
            contentClassName="space-y-4 bg-[#f8faf8]"
          >
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_180px_150px]">
              <SegmentedControl
                options={certificateTemplates.map((value) => ({ value, label: t(templateLabels[value]) }))}
                value={template}
                onChange={setTemplate}
                ariaLabel={t('certificates.template')}
                size="sm"
                fullWidth
              />
              <Select
                value={kind}
                onChange={(event) => setKind(event.target.value as CertificateKind)}
                aria-label={t('certificates.kind')}
                className="h-9 text-xs"
              >
                {certificateKinds.map((value) => (
                  <option key={value} value={value}>
                    {t(kindLabels[value])}
                  </option>
                ))}
              </Select>
              <Input
                type="date"
                value={issueDate}
                max={DEMO_TODAY}
                onChange={(event) => setIssueDate(event.target.value || DEMO_TODAY)}
                aria-label={t('certificates.issueDate')}
                className="h-9 text-xs"
              />
            </div>

            {content ? (
              <CertificatePreview content={content} template={template} serial={serial} />
            ) : (
              <EmptyState
                icon={<Award className="size-5" aria-hidden="true" />}
                title={t('certificates.noSelection')}
                compact
              />
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <UserRound className="size-3" aria-hidden="true" />
                {t('certificates.issueDate')}: {content?.issuedOn ?? '—'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FileText className="size-3" aria-hidden="true" />
                {t('certificates.downloadPng')} · PNG · 1680 × 1188
              </span>
            </div>
          </SectionCard>

          <SectionCard
            title={t('certificates.generatedLog')}
            subtitle={t('certificates.historyLimited')}
            action={<Badge tone="slate">{number(state.certificates.length)}</Badge>}
            flush
          >
            {state.certificates.length === 0 ? (
              <EmptyState title={t('certificates.noLog')} compact icon={<Users className="size-5" aria-hidden="true" />} />
            ) : (
              <ul className="divide-y divide-slate-100">
                {state.certificates.map((log) => (
                  <li key={log.id} className="flex flex-wrap items-center gap-2 px-4 py-2.5 text-xs">
                    <span className="inline-flex size-7 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                      <Award className="size-3.5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-slate-700">
                        {t(kindLabels[log.kind])} · {t(templateLabels[log.template])}
                      </span>
                      <span className="block truncate text-[10px] text-slate-500">
                        {t('certificates.logSummary', { count: log.employeeIds.length })} · {dateTime(log.issuedAt)}
                      </span>
                    </span>
                    <Badge tone="slate">{number(log.employeeIds.length)}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
        </div>
      </div>
    </div>
  );
}

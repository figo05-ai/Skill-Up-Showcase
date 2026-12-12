import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Building2,
  CalendarCheck2,
  CheckCircle2,
  Handshake,
  ListChecks,
  Pencil,
  Plus,
  SearchX,
  Users,
} from 'lucide-react';
import { useDemo } from '@/contexts/DemoContext';
import { useI18n } from '@/i18n/useI18n';
import { useAdminMode } from '@/hooks/useAdminMode';
import type { Organization } from '@/types';
import { PageHeader, StatCard } from '@/components/ui/Misc';
import { SectionCard } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { SearchInput } from '@/components/ui/Form';
import { EmptyState } from '@/components/ui/Table';
import { attendanceRate } from '@/utils/attendance';
import { DEMO_TODAY } from '@/utils/date';
import { cn } from '@/utils/cn';
import { OrganizationForm } from './OrganizationForm';
import { OrganizationDrawer } from './OrganizationDrawer';

export function OrganizationsPage() {
  const { state, actions } = useDemo();
  const { t, tx, number, percent, date } = useI18n();
  const isAdmin = useAdminMode();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Organization | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Organization | null>(null);

  const scope = state.preferences.activeOrganizationId;

  const summaries = useMemo(
    () =>
      state.organizations.map((organization) => {
        const employees = state.employees.filter(
          (employee) => employee.organizationId === organization.id,
        );
        const employeeIds = new Set(employees.map((employee) => employee.id));
        const today = state.attendance.filter(
          (record) => record.date === DEMO_TODAY && employeeIds.has(record.employeeId),
        );
        return {
          organization,
          employees: employees.length,
          clients: state.clients.filter(
            (client) => client.organizationId === organization.id && client.status === 'active',
          ).length,
          rate: attendanceRate(today),
          openTasks: state.tasks.filter(
            (task) => task.organizationId === organization.id && task.status !== 'done',
          ).length,
        };
      }),
    [state],
  );

  const filtered = summaries.filter(({ organization }) => {
    const query = search.trim().toLowerCase();
    if (!query) return true;
    return [organization.name.ar, organization.name.en, organization.industry.ar, organization.industry.en, organization.city.ar, organization.city.en]
      .join(' ')
      .toLowerCase()
      .includes(query);
  });

  const totals = {
    employees: state.employees.length,
    activeClients: state.clients.filter((client) => client.status === 'active').length,
    openTasks: state.tasks.filter((task) => task.status !== 'done').length,
  };

  return (
    <div className="page-container space-y-5">
      <PageHeader
        title={t('organizations.title')}
        subtitle={t('organizations.subtitle')}
        actions={
          isAdmin ? (
            <Button
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              <Plus className="size-4" aria-hidden="true" />
              {t('organizations.add')}
            </Button>
          ) : (
            <Badge tone="amber" dot>
              {t('role.viewerFull')}
            </Badge>
          )
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label={t('organizations.title')} value={number(state.organizations.length)} hint={t('app.frontendOnly')} icon={Building2} tone="green" />
        <StatCard label={t('employees.stats.total')} value={number(totals.employees)} hint={t('common.allOrganizations')} icon={Users} tone="blue" />
        <StatCard label={t('dashboard.kpi.clients')} value={number(totals.activeClients)} hint={t('common.active')} icon={Handshake} tone="amber" />
        <StatCard label={t('tasks.stats.open')} value={number(totals.openTasks)} hint={t('common.allOrganizations')} icon={ListChecks} tone="violet" />
      </div>

      <div className="surface flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
        <SearchInput
          value={search}
          onValueChange={setSearch}
          placeholder={t('common.searchPlaceholder')}
          aria-label={t('common.search')}
          className="w-full sm:max-w-md"
        />
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
          <span>{t('organizations.activeFilter')}:</span>
          <Badge tone={scope === 'all' ? 'slate' : 'green'} dot>
            {scope === 'all'
              ? t('common.allOrganizations')
              : tx(state.organizations.find((org) => org.id === scope)?.name)}
          </Badge>
          {scope !== 'all' ? (
            <button
              type="button"
              onClick={() => actions.updatePreferences({ activeOrganizationId: 'all' })}
              className="font-semibold text-brand-700 hover:text-brand-800"
            >
              {t('organizations.clearFilter')}
            </button>
          ) : null}
        </div>
      </div>

      {filtered.length === 0 ? (
        <section className="surface">
          <EmptyState
            icon={<SearchX className="size-5" aria-hidden="true" />}
            title={t('organizations.empty')}
            description={t('common.noResultsHint')}
          />
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {filtered.map(({ organization, employees, clients, rate, openTasks }) => {
            const active = scope === organization.id;
            return (
              <article
                key={organization.id}
                className={cn(
                  'surface relative overflow-hidden p-5 transition-colors',
                  active ? 'border-brand-300 ring-1 ring-brand-100' : '',
                )}
              >
                <span
                  className={cn(
                    'absolute inset-x-0 top-0 h-[3px]',
                    organization.accent === 'emerald' ? 'bg-brand-500' : 'bg-amber-400',
                  )}
                  aria-hidden="true"
                />
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <span
                      className={cn(
                        'inline-flex size-12 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-white shadow-sm',
                        organization.accent === 'emerald' ? 'bg-brand-600' : 'bg-amber-700',
                      )}
                    >
                      {organization.shortName.slice(0, 2)}
                    </span>
                    <div className="min-w-0">
                      <h2 className="truncate text-sm font-bold text-ink">{tx(organization.name)}</h2>
                      <p className="mt-0.5 truncate text-[11px] text-slate-500">
                        {tx(organization.industry)} · {tx(organization.city)}
                      </p>
                      <p className="mt-1 text-[10px] text-slate-500">{tx(organization.legalName)}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <Badge tone={organization.status === 'active' ? 'green' : 'slate'} dot>
                      {t(`status.${organization.status}`)}
                    </Badge>
                    {isAdmin ? (
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(organization);
                          setFormOpen(true);
                        }}
                        className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
                        aria-label={`${t('common.edit')} ${tx(organization.name)}`}
                      >
                        <Pencil className="size-4" aria-hidden="true" />
                      </button>
                    ) : null}
                  </div>
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <OrgStat icon={Users} label={t('organizations.stats.employees')} value={number(employees)} />
                  <OrgStat icon={Handshake} label={t('organizations.stats.clients')} value={number(clients)} />
                  <OrgStat icon={CalendarCheck2} label={t('organizations.stats.attendance')} value={percent(rate)} />
                  <OrgStat icon={ListChecks} label={t('organizations.stats.tasks')} value={number(openTasks)} />
                </dl>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <div className="min-w-0 text-[10px] text-slate-500">
                    <p className="truncate" dir="ltr">{organization.email}</p>
                    <p className="mt-0.5" dir="ltr">{organization.phone}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {active ? (
                      <Badge tone="green" dot>
                        {t('organizations.activeFilter')}
                      </Badge>
                    ) : (
                      <button
                        type="button"
                        onClick={() => actions.updatePreferences({ activeOrganizationId: organization.id })}
                        className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 text-[11px] font-semibold text-slate-600 transition-colors hover:border-brand-200 hover:bg-brand-50 hover:text-brand-800"
                      >
                        <CheckCircle2 className="size-3.5" aria-hidden="true" />
                        {t('organizations.filterWorkspace')}
                      </button>
                    )}
                    <Button variant="secondary" size="sm" onClick={() => setSelected(organization)}>
                      {t('common.details')}
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <SectionCard
        title={t('app.snapshot')}
        subtitle={`${t('settings.snapshotDate')} · ${date(DEMO_TODAY)}`}
        action={<Badge tone="green">{t('app.frontendOnly')}</Badge>}
      >
        <p className="text-xs leading-6 text-slate-500">{t('demoBanner.body')}</p>
      </SectionCard>

      <OrganizationForm open={formOpen} organization={editing} onClose={() => setFormOpen(false)} />
      <OrganizationDrawer
        organization={selected}
        onClose={() => setSelected(null)}
        onEdit={(organization) => {
          setSelected(null);
          setEditing(organization);
          setFormOpen(true);
        }}
      />
    </div>
  );
}

function OrgStat({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Users;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg bg-slate-50/80 px-2.5 py-2">
      <dt className="flex items-center gap-1 text-[10px] text-slate-500">
        <Icon className="size-3" aria-hidden="true" />
        <span className="truncate">{label}</span>
      </dt>
      <dd className="mt-1 text-sm font-bold tabular-nums text-slate-700">{value}</dd>
    </div>
  );
}

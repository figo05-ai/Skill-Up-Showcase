import { useMemo } from 'react';
import { Building2, CheckCircle2, Pencil, Users, Handshake, CalendarCheck2 } from 'lucide-react';
import type { Organization } from '@/types';
import { useDemo } from '@/contexts/DemoContext';
import { useI18n } from '@/i18n/useI18n';
import { useAdminMode } from '@/hooks/useAdminMode';
import { Drawer } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { Progress } from '@/components/ui/Card';
import { DetailGrid } from '@/components/ui/Misc';
import { ClientStatusBadge } from '@/components/shared/StatusBadge';
import { attendanceRate } from '@/utils/attendance';
import { DEMO_TODAY } from '@/utils/date';

export function OrganizationDrawer({
  organization,
  onClose,
  onEdit,
}: {
  organization: Organization | null;
  onClose: () => void;
  onEdit: (organization: Organization) => void;
}) {
  const { state, actions } = useDemo();
  const { t, tx, number, percent, date } = useI18n();
  const isAdmin = useAdminMode();

  const data = useMemo(() => {
    if (!organization) return null;
    const employees = state.employees.filter((employee) => employee.organizationId === organization.id);
    const ids = new Set(employees.map((employee) => employee.id));
    const today = state.attendance.filter(
      (record) => record.date === DEMO_TODAY && ids.has(record.employeeId),
    );
    const clients = state.clients.filter((client) => client.organizationId === organization.id);
    const departments = new Map<string, { name: typeof employees[number]['department']; count: number }>();
    for (const employee of employees) {
      const key = employee.department.en;
      const current = departments.get(key);
      if (current) current.count += 1;
      else departments.set(key, { name: employee.department, count: 1 });
    }
    return {
      employees,
      clients,
      today,
      rate: attendanceRate(today),
      tasks: state.tasks.filter(
        (task) => task.organizationId === organization.id && task.status !== 'done',
      ),
      departments: [...departments.values()].sort((a, b) => b.count - a.count),
    };
  }, [organization, state]);

  const filterWorkspace = () => {
    if (!organization) return;
    actions.updatePreferences({ activeOrganizationId: organization.id });
    onClose();
  };

  return (
    <Drawer
      open={Boolean(organization)}
      onClose={onClose}
      title={organization ? tx(organization.name) : t('organizations.title')}
      subtitle={organization ? `${organization.shortName} · ${tx(organization.city)}` : undefined}
      width="lg"
      footer={
        organization ? (
          <>
            {isAdmin ? (
              <Button variant="secondary" onClick={() => onEdit(organization)}>
                <Pencil className="size-4" aria-hidden="true" />
                {t('organizations.edit')}
              </Button>
            ) : null}
            <Button onClick={filterWorkspace}>
              <CheckCircle2 className="size-4" aria-hidden="true" />
              {t('organizations.filterWorkspace')}
            </Button>
          </>
        ) : null
      }
    >
      {organization && data ? (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-100 bg-gradient-to-br from-slate-50 via-white to-white p-4">
            <div className="flex items-start gap-3">
              <span className="inline-flex size-12 items-center justify-center rounded-xl bg-brand-600 text-sm font-bold text-white shadow-sm">
                {organization.shortName.slice(0, 2)}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-bold text-ink">{tx(organization.legalName)}</h3>
                  <Badge tone={organization.status === 'active' ? 'green' : 'slate'} dot>
                    {t(`status.${organization.status}`)}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {tx(organization.industry)} · {tx(organization.city)}
                </p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-3 divide-x divide-slate-200/70 rtl:divide-x-reverse">
              <div className="px-2 text-center">
                <p className="text-lg font-bold tabular-nums text-ink">{number(data.employees.length)}</p>
                <p className="text-[10px] text-slate-500">{t('organizations.stats.employees')}</p>
              </div>
              <div className="px-2 text-center">
                <p className="text-lg font-bold tabular-nums text-ink">{percent(data.rate)}</p>
                <p className="text-[10px] text-slate-500">{t('organizations.stats.attendance')}</p>
              </div>
              <div className="px-2 text-center">
                <p className="text-lg font-bold tabular-nums text-ink">{number(data.tasks.length)}</p>
                <p className="text-[10px] text-slate-500">{t('organizations.stats.tasks')}</p>
              </div>
            </div>
          </div>

          <section>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
              {t('organizations.detail.contact')}
            </h4>
            <DetailGrid
              items={[
                { label: t('organizations.manager'), value: tx(organization.managerName) },
                { label: t('common.email'), value: <span dir="ltr">{organization.email}</span> },
                { label: t('common.phone'), value: <span dir="ltr">{organization.phone}</span> },
                { label: t('organizations.cr'), value: <span className="tabular-nums">{organization.crNumber}</span> },
                { label: t('organizations.laborOffice'), value: organization.laborOfficeId },
                { label: t('organizations.founded'), value: date(organization.foundedAt) },
                { label: t('common.address'), value: tx(organization.address), wide: true },
              ]}
            />
          </section>

          <section className="border-t border-slate-100 pt-5">
            <div className="mb-3 flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {t('organizations.detail.departments')}
              </h4>
              <Building2 className="size-4 text-slate-300" aria-hidden="true" />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {data.departments.map((department) => (
                <div key={department.name.en}>
                  <div className="mb-1 flex items-center justify-between text-[11px]">
                    <span className="truncate text-slate-600">{tx(department.name)}</span>
                    <span className="font-semibold text-slate-700">{number(department.count)}</span>
                  </div>
                  <Progress value={(department.count / Math.max(1, data.employees.length)) * 100} tone="green" label={`${t('organizations.detail.departments')} — ${tx(department.name)}`} />
                </div>
              ))}
              {data.departments.length === 0 ? (
                <p className="text-xs text-slate-500">{t('common.noData')}</p>
              ) : null}
            </div>
          </section>

          <section className="border-t border-slate-100 pt-5">
            <div className="mb-3 flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {t('organizations.detail.people')}
              </h4>
              <Button variant="ghost" size="sm" onClick={filterWorkspace}>
                <Users className="size-3.5" aria-hidden="true" />
                {t('organizations.detail.viewEmployees')}
              </Button>
            </div>
            <ul className="space-y-1.5">
              {data.employees.slice(0, 6).map((employee) => (
                <li key={employee.id} className="flex items-center gap-2.5 rounded-lg border border-slate-100 px-3 py-2">
                  <Avatar name={tx(employee.name)} tone={employee.avatarTone} size="xs" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-semibold text-slate-700">{tx(employee.name)}</span>
                    <span className="block truncate text-[10px] text-slate-500">{tx(employee.department)}</span>
                  </span>
                  <span className="text-[10px] text-slate-500">{employee.employeeCode}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="border-t border-slate-100 pt-5">
            <div className="mb-3 flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {t('organizations.detail.clients')}
              </h4>
              <Handshake className="size-4 text-slate-300" aria-hidden="true" />
            </div>
            <ul className="space-y-1.5">
              {data.clients.map((client) => (
                <li key={client.id} className="flex items-center gap-2 rounded-lg border border-slate-100 px-3 py-2">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-semibold text-slate-700">{tx(client.name)}</span>
                    <span className="block text-[10px] text-slate-500">{tx(client.city)} · {number(client.workforceSize)} {t('clients.card.workforce')}</span>
                  </span>
                  <ClientStatusBadge status={client.status} />
                </li>
              ))}
              {data.clients.length === 0 ? (
                <li className="text-xs text-slate-500">{t('common.noData')}</li>
              ) : null}
            </ul>
          </section>

          <div className="flex items-start gap-2 rounded-xl bg-brand-50/60 p-3 text-[11px] leading-5 text-brand-900/70">
            <CalendarCheck2 className="mt-0.5 size-4 shrink-0 text-brand-700" aria-hidden="true" />
            <p>
              {t('organizations.activeFilter')}: <strong>{state.preferences.activeOrganizationId === organization.id ? t('common.yes') : t('common.no')}</strong>
              {' · '}
              {t('app.snapshot')} {date(DEMO_TODAY)}
            </p>
          </div>
        </div>
      ) : null}
    </Drawer>
  );
}

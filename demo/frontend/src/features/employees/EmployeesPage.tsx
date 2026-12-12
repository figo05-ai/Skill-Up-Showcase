import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ChevronDown,
  Eye,
  Pencil,
  Plus,
  SearchX,
  SlidersHorizontal,
  UserRoundCheck,
  UserRoundX,
  Users,
  Wifi,
} from 'lucide-react';
import { useDemo } from '@/contexts/DemoContext';
import { useI18n } from '@/i18n/useI18n';
import { useAdminMode } from '@/hooks/useAdminMode';
import type { Employee, EmployeeStatus } from '@/types';
import { PageHeader, StatCard } from '@/components/ui/Misc';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input, SearchInput, Select } from '@/components/ui/Form';
import { Pagination, DataTable, EmptyState, type DataTableColumn } from '@/components/ui/Table';
import { Avatar } from '@/components/ui/Avatar';
import { Progress } from '@/components/ui/Card';
import { EmployeeStatusBadge } from '@/components/shared/StatusBadge';
import { filterEmployees, paginate, type EmployeeSort } from './employeeFilters';
import { EmployeeForm } from './EmployeeForm';
import { EmployeeDrawer } from './EmployeeDrawer';
import { DEMO_TODAY } from '@/utils/date';

const statusOptions: EmployeeStatus[] = ['active', 'remote', 'on_leave', 'inactive'];

export function EmployeesPage() {
  const { state, actions } = useDemo();
  const { t, tx, language, number, percent, date } = useI18n();
  const isAdmin = useAdminMode();
  const [searchParams, setSearchParams] = useSearchParams();

  const scope = state.preferences.activeOrganizationId;
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('all');
  const [status, setStatus] = useState<EmployeeStatus | 'all'>('all');
  const [sort, setSort] = useState<EmployeeSort>('name');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    if (searchParams.get('create') !== '1') return;
    if (isAdmin) {
      setEditing(null);
      setFormOpen(true);
    }
    const next = new URLSearchParams(searchParams);
    next.delete('create');
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams, isAdmin]);

  const scopedEmployees = useMemo(
    () => state.employees.filter((employee) => scope === 'all' || employee.organizationId === scope),
    [state.employees, scope],
  );

  const departments = useMemo(() => {
    const map = new Map<string, Employee['department']>();
    scopedEmployees.forEach((employee) => map.set(employee.department.en, employee.department));
    return [...map.entries()].sort((a, b) => tx(a[1]).localeCompare(tx(b[1]), language));
  }, [scopedEmployees, language, tx]);

  const filtered = useMemo(
    () =>
      filterEmployees(state.employees, {
        search,
        department,
        status,
        organizationId: scope,
        sort,
        language,
      }),
    [state.employees, search, department, status, scope, sort, language],
  );

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const rows = paginate(filtered, Math.min(page, pageCount), pageSize);
  const selected = state.employees.find((employee) => employee.id === selectedId) ?? null;

  useEffect(() => {
    setPage(1);
  }, [search, department, status, scope, sort, pageSize]);

  const totals = {
    total: scopedEmployees.length,
    active: scopedEmployees.filter((employee) => employee.status === 'active').length,
    remote: scopedEmployees.filter((employee) => employee.status === 'remote').length,
    leave: scopedEmployees.filter((employee) => employee.status === 'on_leave').length,
  };

  const organizationName = (id: string) => {
    const org = state.organizations.find((item) => item.id === id);
    return org ? tx(org.name) : id;
  };
  const organizationShort = (id: string) => state.organizations.find((item) => item.id === id)?.shortName ?? '';

  const columns: Array<DataTableColumn<Employee>> = [
    {
      key: 'employee',
      header: t('employees.table.employee'),
      cell: (employee) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={tx(employee.name)} tone={employee.avatarTone} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-ink">{tx(employee.name)}</p>
            <p className="mt-0.5 truncate text-[10px] text-slate-500" dir="ltr">
              {employee.employeeCode} · {employee.email}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: t('employees.table.role'),
      cell: (employee) => {
        const job = state.jobTitles.find((title) => title.id === employee.jobTitleId);
        return (
          <div>
            <p className="text-xs font-medium text-slate-700">{tx(job?.title)}</p>
            <p className="mt-0.5 text-[10px] text-slate-500">{tx(employee.department)}</p>
          </div>
        );
      },
    },
    {
      key: 'org',
      header: t('employees.table.org'),
      cell: (employee) => (
        <Badge tone={employee.organizationId === state.organizations[0]?.id ? 'green' : 'amber'}>
          {organizationShort(employee.organizationId)} · {organizationName(employee.organizationId)}
        </Badge>
      ),
    },
    {
      key: 'status',
      header: t('employees.table.status'),
      cell: (employee) => <EmployeeStatusBadge status={employee.status} />,
    },
    {
      key: 'joined',
      header: t('employees.table.joined'),
      cell: (employee) => <span className="whitespace-nowrap text-xs text-slate-500">{date(employee.joiningDate)}</span>,
    },
    {
      key: 'attendance',
      header: t('employees.table.attendance'),
      cell: (employee) => (
        <div className="flex items-center gap-2">
          <Progress value={employee.attendancePercentage} tone="green" className="w-14" label={`${t('employees.attendanceRate')} — ${tx(employee.name)}`} />
          <span className="text-[11px] font-semibold tabular-nums text-slate-600">{percent(employee.attendancePercentage)}</span>
        </div>
      ),
    },
    {
      key: 'actions',
      header: <span className="sr-only">{t('common.actions')}</span>,
      align: 'end',
      cell: (employee) => (
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => setSelectedId(employee.id)}
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-brand-50 hover:text-brand-700"
            aria-label={`${t('common.view')} ${tx(employee.name)}`}
          >
            <Eye className="size-4" aria-hidden="true" />
          </button>
          {isAdmin ? (
            <button
              type="button"
              onClick={() => {
                setEditing(employee);
                setFormOpen(true);
              }}
              className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
              aria-label={`${t('common.edit')} ${tx(employee.name)}`}
            >
              <Pencil className="size-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      ),
    },
  ];

  return (
    <div className="page-container space-y-5">
      <PageHeader
        title={t('employees.title')}
        subtitle={t('employees.subtitle')}
        actions={
          isAdmin ? (
            <Button
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              <Plus className="size-4" aria-hidden="true" />
              {t('employees.add')}
            </Button>
          ) : (
            <Badge tone="amber" dot>
              {t('role.viewerFull')}
            </Badge>
          )
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label={t('employees.stats.total')} value={number(totals.total)} hint={t('dashboard.kpi.employeesHint')} icon={Users} tone="green" />
        <StatCard label={t('employees.stats.active')} value={number(totals.active)} hint={t('common.active')} icon={UserRoundCheck} tone="blue" />
        <StatCard label={t('employees.stats.remote')} value={number(totals.remote)} hint={t('status.remote')} icon={Wifi} tone="violet" />
        <StatCard label={t('employees.stats.leave')} value={number(totals.leave)} hint={t('status.on_leave')} icon={UserRoundX} tone="amber" />
      </div>

      <section className="surface p-3 sm:p-4" aria-label={t('common.filters')}>
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-[minmax(220px,1.3fr)_repeat(3,minmax(140px,0.7fr))]">
          <SearchInput
            value={search}
            onValueChange={setSearch}
            placeholder={t('employees.searchPlaceholder')}
            aria-label={t('common.search')}
          />
          <Select
            value={scope}
            onChange={(event) => actions.updatePreferences({ activeOrganizationId: event.target.value })}
            aria-label={t('common.organization')}
          >
            <option value="all">{t('common.allOrganizations')}</option>
            {state.organizations.map((org) => (
              <option key={org.id} value={org.id}>
                {tx(org.name)}
              </option>
            ))}
          </Select>
          <Select value={department} onChange={(event) => setDepartment(event.target.value)} aria-label={t('common.department')}>
            <option value="all">{t('common.allDepartments')}</option>
            {departments.map(([key, name]) => (
              <option key={key} value={key}>
                {tx(name)}
              </option>
            ))}
          </Select>
          <Select
            value={status}
            onChange={(event) => setStatus(event.target.value as EmployeeStatus | 'all')}
            aria-label={t('common.status')}
          >
            <option value="all">{t('common.allStatuses')}</option>
            {statusOptions.map((option) => (
              <option key={option} value={option}>
                {t(`status.${option}`)}
              </option>
            ))}
          </Select>
        </div>
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
          <p className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
            <SlidersHorizontal className="size-3.5 text-slate-500" aria-hidden="true" />
            <span className="font-semibold text-slate-700">{number(filtered.length)}</span> {t('common.results')}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
              <span className="sr-only">{t('common.filter')}</span>
              <ChevronDown className="size-3.5 text-slate-500" aria-hidden="true" />
              <Select value={sort} onChange={(event) => setSort(event.target.value as EmployeeSort)} className="h-8 w-auto min-w-36 text-xs" aria-label={t('common.filter')}>
                <option value="name">{t('employees.sort.name')}</option>
                <option value="joining">{t('employees.sort.joining')}</option>
                <option value="attendance">{t('employees.sort.attendance')}</option>
                <option value="department">{t('employees.sort.department')}</option>
              </Select>
            </label>
            <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
              <span>{t('employees.pageSize')}</span>
              <Input
                type="number"
                min={4}
                max={40}
                value={pageSize}
                onChange={(event) => setPageSize(Math.min(40, Math.max(4, Number(event.target.value) || 8)))}
                className="h-8 w-16 text-center text-xs tabular-nums"
                aria-label={t('employees.pageSize')}
              />
            </label>
          </div>
        </div>
      </section>

      <section className="surface overflow-hidden">
        {rows.length === 0 ? (
          <EmptyState
            icon={<SearchX className="size-5" aria-hidden="true" />}
            title={t('employees.empty')}
            description={t('employees.emptyHint')}
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setSearch('');
                  setDepartment('all');
                  setStatus('all');
                }}
              >
                {t('common.clear')}
              </Button>
            }
          />
        ) : (
          <>
            <DataTable
              columns={columns}
              rows={rows}
              rowKey={(employee) => employee.id}
              caption={t('employees.title')}
              minWidth="1040px"
              onRowClick={(employee) => setSelectedId(employee.id)}
            />
            <Pagination
              page={Math.min(page, pageCount)}
              pageSize={pageSize}
              total={filtered.length}
              onPageChange={setPage}
              itemLabel={t('common.employees')}
            />
          </>
        )}
      </section>

      <p className="text-center text-[10px] text-slate-500">
        {t('app.snapshot')} {date(DEMO_TODAY)}
      </p>

      <EmployeeForm
        open={formOpen}
        employee={editing}
        defaultOrganizationId={scope}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
      />
      <EmployeeDrawer employee={selected} onClose={() => setSelectedId(null)} />
    </div>
  );
}

import { useMemo, useState } from 'react';
import {
  BriefcaseBusiness,
  Building2,
  Eye,
  Layers3,
  Pencil,
  Plus,
  SearchX,
  Users,
} from 'lucide-react';
import { useDemo } from '@/contexts/DemoContext';
import { useI18n } from '@/i18n/useI18n';
import { useAdminMode } from '@/hooks/useAdminMode';
import type { JobTitle } from '@/types';
import { PageHeader, StatCard } from '@/components/ui/Misc';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { SearchInput, Select } from '@/components/ui/Form';
import { DataTable, EmptyState, type DataTableColumn } from '@/components/ui/Table';
import { JobTitleForm } from './JobTitleForm';
import { JobTitleEmployeesModal } from './JobTitleEmployeesModal';

type Sort = 'title' | 'employees';

export function JobTitlesPage() {
  const { state } = useDemo();
  const { t, tx, language, number } = useI18n();
  const isAdmin = useAdminMode();
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('all');
  const [sort, setSort] = useState<Sort>('title');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<JobTitle | null>(null);
  const [viewing, setViewing] = useState<JobTitle | null>(null);

  const scope = state.preferences.activeOrganizationId;
  const scopedEmployees = state.employees.filter(
    (employee) => scope === 'all' || employee.organizationId === scope,
  );

  const departments = useMemo(() => {
    const map = new Map<string, JobTitle['department']>();
    state.jobTitles.forEach((job) => map.set(job.department.en, job.department));
    return [...map.values()].sort((a, b) => tx(a).localeCompare(tx(b), language));
  }, [state.jobTitles, language, tx]);

  const rows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return state.jobTitles
      .filter((job) => {
        if (department !== 'all' && job.department.en !== department) return false;
        if (!query) return true;
        return [job.title.ar, job.title.en, job.department.ar, job.department.en]
          .join(' ')
          .toLowerCase()
          .includes(query);
      })
      .map((job) => ({
        job,
        employees: scopedEmployees.filter((employee) => employee.jobTitleId === job.id).length,
      }))
      .sort((a, b) =>
        sort === 'employees'
          ? b.employees - a.employees
          : tx(a.job.title).localeCompare(tx(b.job.title), language),
      );
  }, [state.jobTitles, search, department, sort, scopedEmployees, language, tx]);

  const coveredEmployees = scopedEmployees.filter((employee) =>
    state.jobTitles.some((job) => job.id === employee.jobTitleId),
  ).length;

  const columns: Array<DataTableColumn<(typeof rows)[number]>> = [
    {
      key: 'title',
      header: t('jobTitles.table.title'),
      cell: ({ job }) => (
        <div className="flex items-center gap-2.5">
          <span className="inline-flex size-8 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
            <BriefcaseBusiness className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-ink">{tx(job.title)}</p>
            <p className="mt-0.5 truncate text-[10px] text-slate-500">
              {job.defaultDuties[0] ? tx(job.defaultDuties[0]) : t('jobTitles.noDuties')}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'department',
      header: t('jobTitles.table.department'),
      cell: ({ job }) => <span className="text-xs text-slate-600">{tx(job.department)}</span>,
    },
    {
      key: 'level',
      header: t('jobTitles.table.level'),
      cell: ({ job }) => (
        <Badge
          tone={job.level === 'lead' ? 'violet' : job.level === 'senior' ? 'blue' : job.level === 'mid' ? 'green' : 'slate'}
        >
          {t(`level.${job.level}`)}
        </Badge>
      ),
    },
    {
      key: 'employees',
      header: t('jobTitles.table.employees'),
      cell: ({ job, employees }) => (
        <button
          type="button"
          onClick={() => setViewing(job)}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-brand-700 transition-colors hover:bg-brand-50"
        >
          <Users className="size-3.5" aria-hidden="true" />
          <span className="tabular-nums">{number(employees)}</span>
        </button>
      ),
    },
    {
      key: 'duties',
      header: t('jobTitles.table.duties'),
      cell: ({ job }) => (
        <span className="text-xs tabular-nums text-slate-500">{number(job.defaultDuties.length)}</span>
      ),
    },
    {
      key: 'actions',
      header: <span className="sr-only">{t('common.actions')}</span>,
      align: 'end',
      cell: ({ job }) => (
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => setViewing(job)}
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-brand-50 hover:text-brand-700"
            aria-label={`${t('jobTitles.searchEmployees')} ${tx(job.title)}`}
          >
            <Eye className="size-4" aria-hidden="true" />
          </button>
          {isAdmin ? (
            <button
              type="button"
              onClick={() => {
                setEditing(job);
                setFormOpen(true);
              }}
              className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
              aria-label={`${t('common.edit')} ${tx(job.title)}`}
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
        title={t('jobTitles.title')}
        subtitle={t('jobTitles.subtitle')}
        actions={
          isAdmin ? (
            <Button
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              <Plus className="size-4" aria-hidden="true" />
              {t('jobTitles.add')}
            </Button>
          ) : (
            <Badge tone="amber" dot>
              {t('role.viewerFull')}
            </Badge>
          )
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label={t('jobTitles.stats.total')} value={number(state.jobTitles.length)} icon={BriefcaseBusiness} tone="green" />
        <StatCard label={t('jobTitles.stats.departments')} value={number(departments.length)} icon={Building2} tone="blue" />
        <StatCard label={t('jobTitles.stats.covered')} value={number(coveredEmployees)} icon={Users} tone="violet" />
        <StatCard
          label={t('jobTitles.stats.duties')}
          value={number(state.jobTitles.reduce((sum, job) => sum + job.defaultDuties.length, 0))}
          icon={Layers3}
          tone="amber"
        />
      </div>

      <section className="surface p-3 sm:p-4">
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-[minmax(220px,1fr)_180px_180px]">
          <SearchInput
            value={search}
            onValueChange={setSearch}
            placeholder={t('jobTitles.searchPlaceholder')}
            aria-label={t('common.search')}
          />
          <Select value={department} onChange={(event) => setDepartment(event.target.value)} aria-label={t('common.department')}>
            <option value="all">{t('common.allDepartments')}</option>
            {departments.map((item) => (
              <option key={item.en} value={item.en}>
                {tx(item)}
              </option>
            ))}
          </Select>
          <Select value={sort} onChange={(event) => setSort(event.target.value as Sort)} aria-label={t('common.filter')}>
            <option value="title">{t('jobTitles.sort.title')}</option>
            <option value="employees">{t('jobTitles.sort.employees')}</option>
          </Select>
        </div>
        <div className="mt-2.5 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
          <span className="font-semibold text-slate-700">{number(rows.length)}</span> {t('common.results')}
          {scope !== 'all' ? <span className="ms-2 text-slate-500">· {t('app.demo')}</span> : null}
        </div>
      </section>

      <section className="surface overflow-hidden">
        {rows.length === 0 ? (
          <EmptyState
            icon={<SearchX className="size-5" aria-hidden="true" />}
            title={t('jobTitles.empty')}
            description={t('common.noResultsHint')}
          />
        ) : (
          <DataTable
            columns={columns}
            rows={rows}
            rowKey={({ job }) => job.id}
            caption={t('jobTitles.title')}
            minWidth="820px"
            onRowClick={({ job }) => setViewing(job)}
          />
        )}
      </section>

      <JobTitleForm open={formOpen} jobTitle={editing} onClose={() => setFormOpen(false)} />
      <JobTitleEmployeesModal jobTitle={viewing} onClose={() => setViewing(null)} />
    </div>
  );
}

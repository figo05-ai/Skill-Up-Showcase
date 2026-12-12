import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  Clock3,
  Download,
  Pencil,
  SearchX,
  Timer,
  TrendingUp,
  UserCheck,
  UserX,
} from 'lucide-react';
import { useDemo } from '@/contexts/DemoContext';
import { useI18n } from '@/i18n/useI18n';
import { useAdminMode } from '@/hooks/useAdminMode';
import type { AttendanceRecord, AttendanceStatus, Employee } from '@/types';
import { PageHeader, StatCard } from '@/components/ui/Misc';
import { Progress } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button, buttonStyles } from '@/components/ui/Button';
import { Input, SearchInput, Select } from '@/components/ui/Form';
import { DataTable, EmptyState, Pagination, type DataTableColumn } from '@/components/ui/Table';
import { AttendanceStatusBadge } from '@/components/shared/StatusBadge';
import { attendanceRate } from '@/utils/attendance';
import { DEMO_TODAY, isWeekend, previousWorkingDays, workingDaysBetween } from '@/utils/date';
import { AttendanceForm } from './AttendanceForm';
import { computeAttendanceDay } from './attendanceMetrics';

interface AttendanceRow {
  record: AttendanceRecord;
  employee: Employee;
}

const statuses: AttendanceStatus[] = ['present', 'late', 'remote', 'leave', 'absent'];

export function AttendancePage() {
  const { state, actions } = useDemo();
  const { t, tx, language, number, percent, date, dateLong, time, hours } = useI18n();
  const isAdmin = useAdminMode();
  const [selectedDate, setSelectedDate] = useState(DEMO_TODAY);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<AttendanceStatus | 'all'>('all');
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [editing, setEditing] = useState<AttendanceRecord | null>(null);

  const scope = state.preferences.activeOrganizationId;
  const summary = useMemo(
    () => computeAttendanceDay(state, selectedDate, scope),
    [state, selectedDate, scope],
  );

  const stripDays = useMemo(() => {
    const days = previousWorkingDays(DEMO_TODAY, 8);
    if (!days.includes(selectedDate) && !isWeekend(selectedDate) && selectedDate >= days[0]! && selectedDate <= DEMO_TODAY) {
      days.push(selectedDate);
      days.sort();
    }
    return days.slice(-9).map((day) => ({
      day,
      rate: attendanceRate(
        state.attendance.filter(
          (record) =>
            record.date === day &&
            (scope === 'all' ||
              state.employees.find((employee) => employee.id === record.employeeId)?.organizationId === scope),
        ),
      ),
    }));
  }, [selectedDate, state, scope]);

  const rows = useMemo(() => {
    const query = search.trim().toLowerCase();
    const employeeMap = new Map(state.employees.map((employee) => [employee.id, employee]));
    return state.attendance
      .filter((record) => record.date === selectedDate)
      .map((record) => ({ record, employee: employeeMap.get(record.employeeId) }))
      .filter((row): row is AttendanceRow => Boolean(row.employee))
      .filter(({ employee }) => scope === 'all' || employee.organizationId === scope)
      .filter(({ record }) => status === 'all' || record.status === status)
      .filter(({ employee }) => {
        if (!query) return true;
        return [employee.name.ar, employee.name.en, employee.employeeCode, employee.email]
          .join(' ')
          .toLowerCase()
          .includes(query);
      })
      .sort((a, b) => a.employee.name[language].localeCompare(b.employee.name[language], language));
  }, [state.attendance, state.employees, selectedDate, scope, status, search, language]);

  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const visibleRows = rows.slice((Math.min(page, pageCount) - 1) * pageSize, Math.min(page, pageCount) * pageSize);

  useEffect(() => {
    setPage(1);
  }, [search, status, scope, selectedDate]);

  const editingEmployee = editing
    ? state.employees.find((employee) => employee.id === editing.employeeId)
    : null;

  const availableRange = `${date(workingDaysBetween('2026-09-01', DEMO_TODAY)[0] ?? DEMO_TODAY)} — ${date(DEMO_TODAY)}`;

  const columns: Array<DataTableColumn<AttendanceRow>> = [
    {
      key: 'employee',
      header: t('attendance.table.employee'),
      cell: ({ employee }) => (
        <div className="flex items-center gap-2.5">
          <span className="inline-flex size-8 items-center justify-center rounded-full bg-slate-100 text-[10px] font-bold text-slate-600">
            {tx(employee.name).slice(0, 1)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-ink">{tx(employee.name)}</p>
            <p className="mt-0.5 text-[10px] text-slate-500">
              {employee.employeeCode} · {tx(employee.department)}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: 'org',
      header: t('attendance.table.org'),
      cell: ({ employee }) => (
        <span className="whitespace-nowrap text-[11px] text-slate-500">
          {state.organizations.find((org) => org.id === employee.organizationId)?.shortName}
        </span>
      ),
    },
    {
      key: 'checkIn',
      header: t('attendance.table.checkIn'),
      cell: ({ record }) => <span className="whitespace-nowrap text-xs tabular-nums text-slate-600">{time(record.checkIn)}</span>,
    },
    {
      key: 'checkOut',
      header: t('attendance.table.checkOut'),
      cell: ({ record }) => <span className="whitespace-nowrap text-xs tabular-nums text-slate-600">{time(record.checkOut)}</span>,
    },
    {
      key: 'hours',
      header: t('attendance.table.hours'),
      cell: ({ record }) => (
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md bg-slate-50 px-2 py-1 text-[11px] font-semibold tabular-nums text-slate-600">
          <Clock3 className="size-3 text-slate-500" aria-hidden="true" />
          {hours(record.workHours)}
        </span>
      ),
    },
    {
      key: 'status',
      header: t('attendance.table.status'),
      cell: ({ record }) => <AttendanceStatusBadge status={record.status} />,
    },
    {
      key: 'note',
      header: t('attendance.table.note'),
      cell: ({ record }) => <span className="line-clamp-1 max-w-40 text-[11px] text-slate-500">{tx(record.note) || '—'}</span>,
    },
    {
      key: 'actions',
      header: <span className="sr-only">{t('common.actions')}</span>,
      align: 'end',
      cell: ({ record }) =>
        isAdmin ? (
          <button
            type="button"
            onClick={() => setEditing(record)}
            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
            aria-label={`${t('attendance.editTitle')} · ${tx(state.employees.find((employee) => employee.id === record.employeeId)?.name)}`}
          >
            <Pencil className="size-4" aria-hidden="true" />
          </button>
        ) : (
          <span className="text-[10px] text-slate-500">—</span>
        ),
    },
  ];

  return (
    <div className="page-container space-y-5">
      <PageHeader
        title={t('attendance.title')}
        subtitle={t('attendance.subtitle')}
        eyebrow={
          <>
            <Badge tone="green" dot>
              {t('app.demo')}
            </Badge>
            <span className="text-[11px] text-slate-500">
              {t('attendance.snapshotHint')} {date(DEMO_TODAY)}
            </span>
          </>
        }
        actions={
          <>
            <Link to="/reports" className={buttonStyles('secondary', 'md')}>
              <TrendingUp className="size-4" aria-hidden="true" />
              {t('reports.tab.attendance')}
            </Link>
            {!isAdmin ? (
              <Badge tone="amber" dot>
                {t('role.viewerFull')}
              </Badge>
            ) : null}
          </>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={t('attendance.stats.rate')}
          value={percent(summary.rate)}
          hint={`${number(summary.total)} ${t('attendance.stats.records')}`}
          icon={TrendingUp}
          tone="green"
          footer={<Progress value={summary.rate} tone="green" label={t('attendance.stats.rate')} />}
        />
        <StatCard label={t('attendance.stats.present')} value={number(summary.counts.present)} hint={`+ ${number(summary.counts.remote)} ${t('attendance.stats.remote')}`} icon={UserCheck} tone="blue" />
        <StatCard label={t('attendance.stats.late')} value={number(summary.counts.late)} hint={t('attendance.stats.late')} icon={Timer} tone="amber" />
        <StatCard label={t('attendance.stats.absent')} value={number(summary.counts.absent)} hint={`${number(summary.counts.leave)} ${t('attendance.stats.leave')}`} icon={UserX} tone="rose" />
      </div>

      <section className="surface p-3 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
            <CalendarDays className="size-4 text-slate-500" aria-hidden="true" />
            {dateLong(selectedDate)}
          </p>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-slate-50 px-2.5 py-1 text-[10px] font-medium text-slate-500">
              {t('attendance.stats.avgHours')}: <strong className="text-slate-700">{hours(summary.averageHours)}</strong>
            </span>
            <Badge tone="violet">{number(summary.counts.remote)} {t('attendance.stats.remote')}</Badge>
            <Badge tone="amber">{number(summary.counts.leave)} {t('attendance.stats.leave')}</Badge>
          </div>
        </div>

        <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1 scrollbar-none" aria-label={t('attendance.date')}>
          {stripDays.map((item) => {
            const active = item.day === selectedDate;
            return (
              <button
                key={item.day}
                type="button"
                onClick={() => setSelectedDate(item.day)}
                aria-pressed={active}
                className={`group flex min-w-[76px] flex-1 flex-col rounded-xl border p-2 text-center transition-colors ${
                  active
                    ? 'border-brand-600 bg-brand-600 text-white'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-brand-200 hover:bg-brand-50/40'
                }`}
              >
                <span className={`text-[10px] font-medium ${active ? 'text-white' : 'text-slate-500'}`}>
                  {date(item.day, false)}
                </span>
                <span className="mt-1 text-sm font-bold tabular-nums">{percent(item.rate)}</span>
                <span className={`mx-auto mt-1.5 h-1 w-8 overflow-hidden rounded-full ${active ? 'bg-white/20' : 'bg-slate-100'}`} aria-hidden="true">
                  <span
                    className={`block h-full rounded-full ${active ? 'bg-white' : 'bg-brand-500'}`}
                    style={{ width: `${item.rate}%` }}
                  />
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2.5 border-t border-slate-100 pt-3 md:grid-cols-2 xl:grid-cols-[180px_minmax(220px,1fr)_180px_180px]">
          <label className="block">
            <span className="sr-only">{t('attendance.date')}</span>
            <Input
              type="date"
              value={selectedDate}
              max={DEMO_TODAY}
              onChange={(event) => setSelectedDate(event.target.value || DEMO_TODAY)}
              aria-label={t('attendance.date')}
            />
          </label>
          <SearchInput
            value={search}
            onValueChange={setSearch}
            placeholder={t('attendance.searchPlaceholder')}
            aria-label={t('common.search')}
          />
          <Select value={status} onChange={(event) => setStatus(event.target.value as AttendanceStatus | 'all')} aria-label={t('common.status')}>
            <option value="all">{t('common.allStatuses')}</option>
            {statuses.map((item) => (
              <option key={item} value={item}>
                {t(`status.${item}`)}
              </option>
            ))}
          </Select>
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
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500">
          <span>{availableRange}</span>
          <Button variant="ghost" size="sm" onClick={() => setSelectedDate(DEMO_TODAY)}>
            <CalendarDays className="size-3.5" aria-hidden="true" />
            {t('common.today')}
          </Button>
        </div>
        {isWeekend(selectedDate) ? (
          <div className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-800">
            <strong>{t('attendance.weekendNotice')}</strong> {t('attendance.weekendHint')}
          </div>
        ) : null}
      </section>

      <section className="surface overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3">
          <div>
            <h2 className="text-sm font-bold text-ink">{t('attendance.stats.records')}</h2>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {number(rows.length)} {t('common.results')} · {date(selectedDate)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 text-[10px] text-slate-500 sm:inline-flex">
              <Download className="size-3" aria-hidden="true" />
              {t('common.demoOnly')}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-50 px-2 py-1 text-[10px] font-semibold text-slate-600">
              <Clock3 className="size-3" aria-hidden="true" />
              {t('attendance.stats.avgHours')}: {hours(summary.averageHours)}
            </span>
          </div>
        </div>

        {visibleRows.length === 0 ? (
          <EmptyState
            icon={<SearchX className="size-5" aria-hidden="true" />}
            title={t('attendance.empty')}
            description={t('attendance.emptyHint')}
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setSearch('');
                  setStatus('all');
                  setSelectedDate(DEMO_TODAY);
                }}
              >
                {t('common.today')}
              </Button>
            }
          />
        ) : (
          <>
            <DataTable
              columns={columns}
              rows={visibleRows}
              rowKey={({ record }) => record.id}
              caption={`${t('attendance.title')} — ${date(selectedDate)}`}
              minWidth="980px"
            />
            <Pagination
              page={Math.min(page, pageCount)}
              pageSize={pageSize}
              total={rows.length}
              onPageChange={setPage}
              itemLabel={t('attendance.stats.records')}
            />
          </>
        )}
      </section>

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-[10px] text-slate-500">
        <span className="font-semibold text-slate-600">{t('attendance.legend')}:</span>
        {statuses.map((item) => (
          <AttendanceStatusBadge key={item} status={item} />
        ))}
        <span className="ms-auto">{t('attendance.weekendHint')}</span>
      </div>

      <AttendanceForm
        open={Boolean(editing)}
        record={editing}
        employeeName={editingEmployee ? tx(editingEmployee.name) : ''}
        onClose={() => setEditing(null)}
      />
    </div>
  );
}

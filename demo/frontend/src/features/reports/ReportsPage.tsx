import { useMemo, useState } from 'react';
import {
  CalendarCheck2,
  CircleAlert,
  Clock3,
  Download,
  Handshake,
  Info,
  ListChecks,
  TrendingUp,
  UserX,
  Users,
} from 'lucide-react';
import { useDemo } from '@/contexts/DemoContext';
import { useI18n } from '@/i18n/useI18n';
import { PageHeader, SegmentedControl, StatCard } from '@/components/ui/Misc';
import { SectionCard } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Form';
import { DataTable, EmptyState, type DataTableColumn } from '@/components/ui/Table';
import { Progress } from '@/components/ui/Card';
import { PriorityBadge, TaskStatusBadge } from '@/components/shared/StatusBadge';
import { Avatar } from '@/components/ui/Avatar';
import { downloadCsv, slugifyFile } from '@/utils/csv';
import { addDays, DEMO_TODAY } from '@/utils/date';
import { computeReports, daysOverdue, type PerformanceReportRow } from './reportCalculations';
import {
  AttendanceStatusDonut,
  DailyAttendanceChart,
  PriorityDonut,
  TaskStatusChart,
  TopPerformersChart,
} from './ReportCharts';

type Tab = 'attendance' | 'performance' | 'tasks';

export function ReportsPage() {
  const { state, actions } = useDemo();
  const { t, tx, number, percent, decimal, date, hours } = useI18n();
  const [tab, setTab] = useState<Tab>('attendance');
  const [from, setFrom] = useState(addDays(DEMO_TODAY, -29));
  const [to, setTo] = useState(DEMO_TODAY);
  const scope = state.preferences.activeOrganizationId;

  const validRange = from <= to;
  const data = useMemo(
    () => (validRange ? computeReports(state, from, to, scope) : null),
    [state, from, to, scope, validRange],
  );

  const exportFile = (name: string, headers: string[], rows: Array<Array<string | number | null>>) => {
    downloadCsv(`${slugifyFile(`skillup-${name}-${from}-${to}`)}.csv`, headers, rows);
  };

  const exportAttendance = () => {
    if (!data) return;
    exportFile(
      'attendance',
      [
        t('common.date'),
        t('attendance.stats.records'),
        t('status.present'),
        t('status.late'),
        t('status.absent'),
        t('status.remote'),
        t('status.leave'),
        t('reports.table.attendance'),
      ],
      data.attendance.daily.map((row) => [
        row.date,
        row.total,
        row.present,
        row.late,
        row.absent,
        row.remote,
        row.leave,
        Math.round(row.rate * 10) / 10,
      ]),
    );
  };

  const exportPerformance = () => {
    if (!data) return;
    exportFile(
      'performance',
      [
        t('reports.table.employee'),
        t('common.department'),
        t('reports.table.attendance'),
        t('reports.table.tasksAssigned'),
        t('reports.table.tasksDone'),
        t('reports.table.completion'),
        t('reports.table.score'),
      ],
      data.performance.map((row) => [
        tx(row.employee.name),
        tx(row.employee.department),
        Math.round(row.attendance * 10) / 10,
        row.tasksAssigned,
        row.tasksDone,
        Math.round(row.completion * 10) / 10,
        Math.round(row.score * 10) / 10,
      ]),
    );
  };

  const exportTasks = () => {
    if (!data) return;
    exportFile(
      'tasks',
      [
        t('reports.table.task'),
        t('tasks.details.code'),
        t('reports.table.assignee'),
        t('reports.table.status'),
        t('reports.table.priority'),
        t('reports.table.due'),
        t('reports.table.daysOverdue'),
      ],
      data.tasks.tasks.map((task) => {
        const assignee = state.employees.find((employee) => employee.id === task.assignedTo);
        return [
          tx(task.title),
          task.code,
          tx(assignee?.name),
          t(`status.${task.status}`),
          t(`priority.${task.priority}`),
          task.dueDate,
          task.status !== 'done' && task.dueDate < DEMO_TODAY ? daysOverdue(task.dueDate) : 0,
        ];
      }),
    );
  };

  const performanceColumns: Array<DataTableColumn<PerformanceReportRow>> = [
    {
      key: 'employee',
      header: t('reports.table.employee'),
      cell: (row) => (
        <div className="flex items-center gap-2">
          <Avatar name={tx(row.employee.name)} tone={row.employee.avatarTone} size="xs" />
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-ink">{tx(row.employee.name)}</p>
            <p className="truncate text-[10px] text-slate-500">{tx(row.employee.department)}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'attendance',
      header: t('reports.table.attendance'),
      cell: (row) => (
        <div className="flex items-center gap-2">
          <Progress value={row.attendance} tone="green" className="w-14" label={`${t('reports.table.attendance')} — ${tx(row.employee.name)}`} />
          <span className="text-[11px] font-semibold tabular-nums text-slate-600">{percent(row.attendance)}</span>
        </div>
      ),
    },
    { key: 'assigned', header: t('reports.table.tasksAssigned'), align: 'center', cell: (row) => <span className="text-xs tabular-nums text-slate-600">{number(row.tasksAssigned)}</span> },
    { key: 'done', header: t('reports.table.tasksDone'), align: 'center', cell: (row) => <span className="text-xs tabular-nums text-slate-600">{number(row.tasksDone)}</span> },
    { key: 'completion', header: t('reports.table.completion'), cell: (row) => <span className="text-xs font-medium tabular-nums text-slate-600">{percent(row.completion)}</span> },
    {
      key: 'score',
      header: t('reports.table.score'),
      cell: (row) => (
        <Badge tone={row.score >= 80 ? 'green' : row.score >= 60 ? 'amber' : 'slate'}>
          {decimal(row.score, 1)}
        </Badge>
      ),
    },
  ];

  const absenceRows = data?.attendance.records.filter((record) => record.status === 'absent') ?? [];

  return (
    <div className="page-container space-y-5">
      <PageHeader
        title={t('reports.title')}
        subtitle={t('reports.subtitle')}
        eyebrow={
          <>
            <Badge tone="green" dot>
              {t('reports.generatedBy')}
            </Badge>
            <span className="text-[11px] text-slate-500">
              {date(from)} — {date(to)}
            </span>
          </>
        }
      />

      <section className="surface space-y-3 p-3 sm:p-4">
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-[minmax(180px,0.8fr)_minmax(290px,1.2fr)_220px_auto]">
          <div className="flex min-w-0 flex-col justify-center">
            <span className="text-[11px] font-bold text-slate-600">{t('reports.range')}</span>
            <div className="mt-1 flex flex-wrap gap-1">
              {[7, 30, 90].map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => {
                    setFrom(addDays(DEMO_TODAY, -(days - 1)));
                    setTo(DEMO_TODAY);
                  }}
                  className="rounded-md border border-slate-200 px-2 py-1 text-[10px] font-medium text-slate-500 transition-colors hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700"
                >
                  {number(days)} {t('reports.days')}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label>
              <span className="mb-1 block text-[10px] font-semibold text-slate-500">{t('reports.from')}</span>
              <Input
                type="date"
                value={from}
                max={DEMO_TODAY}
                aria-label={t('reports.from')}
                onChange={(event) => setFrom(event.target.value)}
              />
            </label>
            <label>
              <span className="mb-1 block text-[10px] font-semibold text-slate-500">{t('reports.to')}</span>
              <Input
                type="date"
                value={to}
                max={DEMO_TODAY}
                aria-label={t('reports.to')}
                onChange={(event) => setTo(event.target.value)}
              />
            </label>
          </div>
          <label>
            <span className="mb-1 block text-[10px] font-semibold text-slate-500">{t('reports.filterOrg')}</span>
            <Select value={scope} onChange={(event) => actions.updatePreferences({ activeOrganizationId: event.target.value })}>
              <option value="all">{t('common.allOrganizations')}</option>
              {state.organizations.map((org) => (
                <option key={org.id} value={org.id}>
                  {tx(org.name)}
                </option>
              ))}
            </Select>
          </label>
          <div className="flex items-end">
            <Button
              className="w-full xl:w-auto"
              onClick={tab === 'attendance' ? exportAttendance : tab === 'performance' ? exportPerformance : exportTasks}
              disabled={!data}
            >
              <Download className="size-4" aria-hidden="true" />
              {t('reports.export')}
            </Button>
          </div>
        </div>
        {!validRange ? (
          <p className="flex items-center gap-1.5 text-xs text-rose-600">
            <CircleAlert className="size-3.5" aria-hidden="true" />
            {t('reports.validation.range')}
          </p>
        ) : (
          <p className="flex items-center gap-1.5 border-t border-slate-100 pt-2 text-[10px] text-slate-500">
            <Info className="size-3" aria-hidden="true" />
            {t('reports.note')}
          </p>
        )}
      </section>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <SegmentedControl
          options={[
            { value: 'attendance', label: t('reports.tab.attendance'), icon: CalendarCheck2 },
            { value: 'performance', label: t('reports.tab.performance'), icon: Users },
            { value: 'tasks', label: t('reports.tab.tasks'), icon: ListChecks },
          ]}
          value={tab}
          onChange={setTab}
          ariaLabel={t('reports.title')}
        />
        {data ? (
          <p className="text-[10px] text-slate-500">
            {t('reports.generatedBy')} · {date(from)} — {date(to)}
          </p>
        ) : null}
      </div>

      {!data ? (
        <section className="surface">
          <EmptyState icon={<CircleAlert className="size-5" aria-hidden="true" />} title={t('reports.empty')} description={t('reports.validation.range')} />
        </section>
      ) : tab === 'attendance' ? (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label={t('reports.kpi.attendanceRate')} value={percent(data.attendance.rate)} hint={`${number(data.attendance.workdays)} ${t('reports.kpi.workdays')}`} icon={TrendingUp} tone="green" footer={<Progress value={data.attendance.rate} tone="green" label={t('reports.kpi.attendanceRate')} />} />
            <StatCard label={t('reports.kpi.avgHours')} value={hours(data.attendance.averageHours)} hint={t('reports.workedHours')} icon={Clock3} tone="blue" />
            <StatCard label={t('reports.kpi.late')} value={number(data.attendance.late)} hint={t('status.late')} icon={CalendarCheck2} tone="amber" />
            <StatCard label={t('reports.kpi.absences')} value={number(data.attendance.absences)} hint={t('status.absent')} icon={UserX} tone="rose" />
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            <SectionCard className="xl:col-span-8" title={t('reports.chart.daily')} subtitle={t('reports.chart.dailySubtitle')} action={<Badge tone="slate">{number(data.attendance.records.length)} {t('reports.kpi.records')}</Badge>}>
              {data.attendance.daily.length === 0 ? <EmptyState title={t('reports.empty')} description={t('reports.emptyHint')} compact /> : <DailyAttendanceChart rows={data.attendance.daily} />}
            </SectionCard>
            <SectionCard className="xl:col-span-4" title={t('reports.chart.status')} subtitle={t('reports.chart.statusSubtitle')}>
              {data.attendance.records.length === 0 ? <EmptyState title={t('reports.empty')} compact /> : <AttendanceStatusDonut counts={data.attendance.statusCounts} />}
            </SectionCard>
          </div>

          <SectionCard title={t('reports.chart.departments')} subtitle={t('reports.chart.departmentsSubtitle')} flush>
            {data.attendance.departments.length === 0 ? (
              <EmptyState title={t('reports.empty')} compact />
            ) : (
              <div className="table-scroll">
                <table className="table-base">
                  <thead>
                    <tr>
                      <th>{t('reports.table.department')}</th>
                      <th>{t('reports.table.employees')}</th>
                      <th>{t('reports.table.attendance')}</th>
                      <th>{t('reports.table.avgHours')}</th>
                      <th>{t('reports.table.late')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.attendance.departments.map((row) => (
                      <tr key={row.key}>
                        <td className="text-xs font-semibold text-slate-700">{tx(row.name)}</td>
                        <td className="text-xs tabular-nums text-slate-500">{number(row.employees)}</td>
                        <td>
                          <div className="flex items-center gap-2">
                            <Progress value={row.rate} className="w-20" label={`${t('reports.table.attendance')} — ${tx(row.name)}`} />
                            <span className="text-xs font-semibold tabular-nums text-slate-600">{percent(row.rate)}</span>
                          </div>
                        </td>
                        <td className="text-xs tabular-nums text-slate-500">{hours(row.averageHours)}</td>
                        <td><Badge tone={row.late > 0 ? 'amber' : 'slate'}>{number(row.late)}</Badge></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </SectionCard>
        </>
      ) : tab === 'performance' ? (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label={t('reports.table.employees')} value={number(data.performance.length)} hint={t('common.employees')} icon={Users} tone="green" />
            <StatCard label={t('reports.kpi.completedTasks')} value={number(data.performance.reduce((sum, row) => sum + row.tasksDone, 0))} hint={t('status.done')} icon={ListChecks} tone="blue" />
            <StatCard label={t('reports.table.score')} value={decimal(data.performance.length === 0 ? 0 : data.performance.reduce((sum, row) => sum + row.score, 0) / data.performance.length, 1)} hint={t('reports.scoreHint')} icon={TrendingUp} tone="violet" />
            <StatCard label={t('reports.kpi.overdue')} value={number(data.tasks.overdue.length)} hint={t('tasks.stats.overdue')} icon={CircleAlert} tone="rose" />
          </div>

          <SectionCard title={t('reports.chart.topPerformers')} subtitle={t('reports.chart.topPerformersSubtitle')} action={<Badge tone="green">{t('reports.generatedBy')}</Badge>}>
            {data.performance.length === 0 ? <EmptyState title={t('reports.empty')} compact /> : <TopPerformersChart rows={data.performance} />}
          </SectionCard>

          <SectionCard title={t('reports.tab.performance')} subtitle={t('reports.scoreHint')} flush>
            {data.performance.length === 0 ? (
              <EmptyState title={t('reports.empty')} description={t('reports.emptyHint')} compact />
            ) : (
              <DataTable
                columns={performanceColumns}
                rows={data.performance}
                rowKey={(row) => row.employee.id}
                caption={t('reports.tab.performance')}
                minWidth="820px"
              />
            )}
          </SectionCard>
        </>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label={t('reports.table.task')} value={number(data.tasks.tasks.length)} hint={t('reports.chart.taskStatusSubtitle')} icon={ListChecks} tone="green" />
            <StatCard label={t('reports.kpi.completedTasks')} value={number(data.tasks.completed)} hint={t('status.done')} icon={CalendarCheck2} tone="blue" />
            <StatCard label={t('reports.kpi.overdue')} value={number(data.tasks.overdue.length)} hint={t('tasks.stats.overdue')} icon={CircleAlert} tone="rose" />
            <StatCard label={t('priority.urgent')} value={number(data.tasks.priorityCounts.urgent)} hint={t('tasks.filter.priority')} icon={Handshake} tone="amber" />
          </div>

          <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            <SectionCard className="xl:col-span-7" title={t('reports.chart.taskStatus')} subtitle={t('reports.chart.taskStatusSubtitle')}>
              {data.tasks.tasks.length === 0 ? <EmptyState title={t('reports.empty')} compact /> : <TaskStatusChart counts={data.tasks.statusCounts} />}
            </SectionCard>
            <SectionCard className="xl:col-span-5" title={t('reports.chart.priority')} subtitle={t('reports.chart.taskStatusSubtitle')}>
              {data.tasks.tasks.length === 0 ? <EmptyState title={t('reports.empty')} compact /> : <PriorityDonut counts={data.tasks.priorityCounts} />}
            </SectionCard>
          </div>

          <SectionCard title={t('reports.overdueTitle')} subtitle={t('reports.overdueSubtitle')} flush>
            {data.tasks.overdue.length === 0 ? (
              <EmptyState title={t('reports.noOverdue')} description={t('reports.overdueSubtitle')} compact />
            ) : (
              <div className="table-scroll">
                <table className="table-base">
                  <thead>
                    <tr>
                      <th>{t('reports.table.task')}</th>
                      <th>{t('reports.table.assignee')}</th>
                      <th>{t('reports.table.priority')}</th>
                      <th>{t('reports.table.status')}</th>
                      <th>{t('reports.table.due')}</th>
                      <th>{t('reports.table.daysOverdue')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.tasks.overdue.map((task) => {
                      const assignee = state.employees.find((employee) => employee.id === task.assignedTo);
                      return (
                        <tr key={task.id}>
                          <td>
                            <p className="text-xs font-semibold text-slate-700">{tx(task.title)}</p>
                            <p className="text-[10px] text-slate-500">{task.code}</p>
                          </td>
                          <td>
                            <div className="flex items-center gap-1.5">
                              {assignee ? <Avatar name={tx(assignee.name)} tone={assignee.avatarTone} size="xs" /> : null}
                              <span className="text-xs text-slate-600">{tx(assignee?.name)}</span>
                            </div>
                          </td>
                          <td><PriorityBadge priority={task.priority} /></td>
                          <td><TaskStatusBadge status={task.status} /></td>
                          <td className="text-xs text-slate-500">{date(task.dueDate)}</td>
                          <td><Badge tone="red">{number(daysOverdue(task.dueDate))} {t('reports.days')}</Badge></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </SectionCard>
        </>
      )}

      <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
        <p className="flex items-start gap-2 text-[10px] leading-5 text-slate-500">
          <Info className="mt-0.5 size-3.5 shrink-0 text-slate-500" aria-hidden="true" />
          <span>
            {t('reports.note')} {t('settings.limitations.export')}
            {absenceRows.length > 0 ? ` ${number(absenceRows.length)} ${t('reports.kpi.absences')}.` : ''}
          </span>
        </p>
      </div>
    </div>
  );
}

import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Award,
  Building2,
  CalendarCheck2,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  Handshake,
  ListChecks,
  Plus,
  Users,
} from 'lucide-react';
import { useDemo } from '@/contexts/DemoContext';
import { useI18n } from '@/i18n/useI18n';
import { useAdminMode } from '@/hooks/useAdminMode';
import { PageHeader, StatCard } from '@/components/ui/Misc';
import { SectionCard, Progress } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { buttonStyles } from '@/components/ui/Button';
import { ChartEmpty } from '@/components/shared/charts';
import { DEMO_TODAY } from '@/utils/date';
import { cn } from '@/utils/cn';
import { computeDashboard } from './dashboardMetrics';
import { AttendanceTrendChart } from './AttendanceTrendChart';
import { TaskDistributionChart } from './TaskDistributionChart';
import { RecentActivityList } from './RecentActivity';

export function DashboardPage() {
  const { state, actions } = useDemo();
  const { t, tx, number, percent, date } = useI18n();
  const isAdmin = useAdminMode();
  const scope = state.preferences.activeOrganizationId;

  const metrics = useMemo(() => computeDashboard(state, scope), [state, scope]);
  const averageRate =
    metrics.trend.length === 0
      ? 0
      : metrics.trend.reduce((sum, point) => sum + point.rate, 0) / metrics.trend.length;

  const orgShare = state.organizations.map((org) => ({
    org,
    count: metrics.employees.filter((employee) => employee.organizationId === org.id).length,
  }));
  const maxDepartment = Math.max(...metrics.departments.map((department) => department.count), 1);

  return (
    <div className="page-container space-y-5">
      <PageHeader
        title={t('dashboard.title')}
        subtitle={t('dashboard.subtitle')}
        eyebrow={
          <>
            <Badge tone="green" dot>
              {t('app.demo')}
            </Badge>
            <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
              <CalendarDays className="size-3.5 text-slate-500" aria-hidden="true" />
              {date(DEMO_TODAY)}
            </span>
          </>
        }
        meta={
          <p className="text-xs text-slate-500">
            {t('app.snapshot')} <span className="font-semibold text-slate-600">{date(DEMO_TODAY)}</span>
          </p>
        }
        actions={
          <>
            <Link to="/reports" className={buttonStyles('secondary', 'md')}>
              <ArrowUpRight className="size-4" aria-hidden="true" />
              {t('dashboard.quick.viewReports')}
            </Link>
            {isAdmin ? (
              <Link to="/employees?create=1" className={buttonStyles('primary', 'md')}>
                <Plus className="size-4" aria-hidden="true" />
                {t('employees.add')}
              </Link>
            ) : null}
          </>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={t('dashboard.kpi.employees')}
          value={number(metrics.employees.length)}
          hint={t('dashboard.kpi.employeesHint')}
          icon={Users}
          tone="green"
          footer={
            <div>
              <div className="flex h-1.5 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
                {orgShare.map(({ org, count }, index) => (
                  <span
                    key={org.id}
                    className={index === 0 ? 'bg-brand-500' : 'bg-amber-400'}
                    style={{ width: `${metrics.employees.length ? (count / metrics.employees.length) * 100 : 0}%` }}
                  />
                ))}
              </div>
              <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500">
                {orgShare.map(({ org, count }) => (
                  <span key={org.id} className="inline-flex items-center gap-1">
                    <span
                      className={cn('size-1.5 rounded-full', org.accent === 'emerald' ? 'bg-brand-500' : 'bg-amber-400')}
                      aria-hidden="true"
                    />
                    {tx(org.name)} · {number(count)}
                  </span>
                ))}
              </div>
            </div>
          }
        />
        <StatCard
          label={t('dashboard.kpi.attendance')}
          value={percent(metrics.todayRate)}
          delta={metrics.attendanceDelta}
          deltaLabel={t('dashboard.vsPrev')}
          icon={CalendarCheck2}
          tone="blue"
          footer={
            <div>
              <div className="flex h-1.5 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
                <span className="bg-brand-500" style={{ width: `${segments.ratio(metrics.todayAttended - metrics.todayRemote - metrics.todayLate, metrics.todayRecords.length)}%` }} />
                <span className="bg-sky-400" style={{ width: `${segments.ratio(metrics.todayRemote, metrics.todayRecords.length)}%` }} />
                <span className="bg-amber-400" style={{ width: `${segments.ratio(metrics.todayLate, metrics.todayRecords.length)}%` }} />
                <span className="bg-violet-300" style={{ width: `${segments.ratio(metrics.todayLeave, metrics.todayRecords.length)}%` }} />
                <span className="bg-rose-300" style={{ width: `${segments.ratio(metrics.todayAbsent, metrics.todayRecords.length)}%` }} />
              </div>
              <p className="mt-2 text-[10px] text-slate-500">
                {number(metrics.todayAttended)} / {number(metrics.todayRecords.length)} {t('attendance.stats.records')}
              </p>
            </div>
          }
        />
        <StatCard
          label={t('dashboard.kpi.tasks')}
          value={percent(metrics.completionRate)}
          hint={`${number(metrics.taskCounts.done)} / ${number(metrics.tasks.length)}`}
          icon={ListChecks}
          tone="violet"
          footer={
            <div>
              <Progress value={metrics.completionRate} tone="green" label={t('dashboard.kpi.tasks')} />
              <p className="mt-2 text-[10px] text-slate-500">
                {number(metrics.openTasks)} {t('dashboard.openTasks')} · {number(metrics.overdueTasks)} {t('tasks.stats.overdue')}
              </p>
            </div>
          }
        />
        <StatCard
          label={t('dashboard.kpi.clients')}
          value={number(metrics.activeClients)}
          hint={t('dashboard.kpi.clientsHint')}
          icon={Handshake}
          tone="amber"
          footer={
            <div>
              <Progress
                value={metrics.clients.length === 0 ? 0 : (metrics.activeClients / metrics.clients.length) * 100}
                tone="amber"
                label={t('dashboard.kpi.clients')}
              />
              <p className="mt-2 text-[10px] text-slate-500">
                {number(metrics.clients.length)} {t('common.total')} · {number(metrics.activeClients)} {t('common.active')}
              </p>
            </div>
          }
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <SectionCard
          className="xl:col-span-8"
          title={t('dashboard.trend.title')}
          subtitle={t('dashboard.trend.subtitle')}
          action={
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2 py-1 text-[11px] font-semibold text-brand-700">
              <span className="size-1.5 rounded-full bg-brand-500" aria-hidden="true" />
              {percent(averageRate, 1)} {t('common.overview')}
            </span>
          }
        >
          {metrics.trend.length === 0 ? (
            <ChartEmpty message={t('reports.empty')} />
          ) : (
            <>
              <AttendanceTrendChart data={metrics.trend} />
              <div className="mt-3 grid grid-cols-3 divide-x divide-slate-100 rounded-xl border border-slate-100 bg-slate-50/50 py-2.5 rtl:divide-x-reverse">
                <MiniMetric label={t('dashboard.trend.rate')} value={percent(metrics.todayRate, 1)} />
                <MiniMetric label={t('attendance.stats.remote')} value={number(metrics.todayRemote)} />
                <MiniMetric label={t('attendance.stats.late')} value={number(metrics.todayLate)} />
              </div>
            </>
          )}
        </SectionCard>

        <SectionCard
          className="xl:col-span-4"
          title={t('dashboard.tasks.title')}
          subtitle={t('dashboard.tasks.subtitle')}
          action={<Badge tone="violet">{number(metrics.openTasks)} {t('dashboard.openTasks')}</Badge>}
        >
          <TaskDistributionChart
            counts={metrics.taskCounts}
            total={metrics.tasks.length}
            completionRate={metrics.completionRate}
          />
        </SectionCard>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-12">
        <SectionCard
          className="xl:col-span-4"
          title={t('dashboard.departments.title')}
          subtitle={t('dashboard.departments.subtitle')}
          action={
            <Link to="/employees" className="text-[11px] font-semibold text-brand-700 hover:text-brand-800">
              {t('dashboard.viewAll')}
            </Link>
          }
        >
          <ul className="space-y-3.5">
            {metrics.departments.slice(0, 5).map((department) => (
              <li key={department.key}>
                <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-medium text-slate-600">{tx(department.name)}</span>
                  <span className="shrink-0 font-bold tabular-nums text-slate-800">{number(department.count)}</span>
                </div>
                <Progress value={(department.count / maxDepartment) * 100} tone="green" label={`${t('dashboard.departments.title')} — ${tx(department.name)}`} />
              </li>
            ))}
            {metrics.departments.length === 0 ? (
              <li className="py-6 text-center text-xs text-slate-500">{t('common.noData')}</li>
            ) : null}
          </ul>
        </SectionCard>

        <SectionCard
          className="xl:col-span-4"
          title={t('dashboard.orgs.title')}
          subtitle={t('dashboard.orgs.subtitle')}
          action={
            <Link to="/organizations" className="text-[11px] font-semibold text-brand-700 hover:text-brand-800">
              {t('common.details')}
            </Link>
          }
          contentClassName="space-y-3"
        >
          {metrics.orgSummaries.map((summary) => {
            const active = scope === summary.organization.id;
            return (
              <button
                key={summary.organization.id}
                type="button"
                onClick={() =>
                  actions.updatePreferences({
                    activeOrganizationId: active ? 'all' : summary.organization.id,
                  })
                }
                className={cn(
                  'w-full rounded-xl border p-3 text-start transition-all duration-150 hover:border-brand-200 hover:bg-brand-50/30',
                  active ? 'border-brand-300 bg-brand-50/40 shadow-sm' : 'border-slate-100 bg-white',
                )}
                aria-pressed={active}
              >
                <div className="flex items-start gap-2.5">
                  <span
                    className={cn(
                      'inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold',
                      summary.organization.accent === 'emerald'
                        ? 'bg-brand-100 text-brand-800'
                        : 'bg-amber-100 text-amber-800',
                    )}
                  >
                    {summary.organization.shortName.slice(0, 2)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-bold text-ink">
                      {tx(summary.organization.name)}
                    </span>
                    <span className="mt-0.5 block text-[10px] text-slate-500">
                      {tx(summary.organization.city)} · {tx(summary.organization.industry)}
                    </span>
                  </span>
                  {active ? <CheckCircle2 className="size-4 shrink-0 text-brand-600" aria-hidden="true" /> : null}
                </div>
                <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-100/80 pt-2.5">
                  <OrgMetric label={t('organizations.stats.employees')} value={number(summary.employees)} />
                  <OrgMetric label={t('organizations.stats.attendance')} value={percent(summary.attendanceRate)} />
                  <OrgMetric label={t('organizations.stats.tasks')} value={number(summary.openTasks)} />
                </dl>
              </button>
            );
          })}
        </SectionCard>

        <SectionCard
          className="xl:col-span-4"
          title={t('dashboard.activity.title')}
          subtitle={t('dashboard.activity.subtitle')}
          action={
            <span className="inline-flex items-center gap-1 text-[10px] text-slate-500">
              <CircleAlert className="size-3" aria-hidden="true" />
              {t('app.demo')}
            </span>
          }
        >
          <RecentActivityList activities={metrics.activities} />
        </SectionCard>
      </div>

      <div className="surface flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex size-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
            <Building2 className="size-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-bold text-ink">{t('dashboard.quick.title')}</p>
            <p className="text-[11px] text-slate-500">
              {t('dashboard.workforce')} · {number(metrics.activeEmployees)} {t('common.active')} · {number(metrics.remoteEmployees)} {t('status.remote')}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {isAdmin ? (
            <Link to="/tasks?create=1" className={buttonStyles('secondary', 'sm')}>
              <Plus className="size-3.5" aria-hidden="true" />
              {t('dashboard.quick.addTask')}
            </Link>
          ) : null}
          <Link to="/certificates" className={buttonStyles('secondary', 'sm')}>
            <Award className="size-3.5" aria-hidden="true" />
            {t('dashboard.quick.certificates')}
          </Link>
        </div>
      </div>
    </div>
  );
}

const segments = {
  ratio(value: number, total: number) {
    if (total <= 0) return 0;
    return Math.max(0, (value / total) * 100);
  },
};

function MiniMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="px-3 text-center">
      <p className="text-sm font-bold tabular-nums text-slate-800">{value}</p>
      <p className="mt-0.5 truncate text-[10px] text-slate-500">{label}</p>
    </div>
  );
}

function OrgMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="truncate text-[10px] text-slate-500">{label}</dt>
      <dd className="mt-0.5 text-xs font-bold tabular-nums text-slate-700">{value}</dd>
    </div>
  );
}

import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Award, CalendarClock, CheckSquare2, Clock3, TrendingUp } from 'lucide-react';
import type { Employee } from '@/types';
import { useDemo } from '@/contexts/DemoContext';
import { useI18n } from '@/i18n/useI18n';
import { Drawer } from '@/components/ui/Modal';
import { buttonStyles } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { DetailGrid } from '@/components/ui/Misc';
import { AttendanceStatusBadge, EmployeeStatusBadge, TaskStatusBadge } from '@/components/shared/StatusBadge';
import { attendanceRate } from '@/utils/attendance';
import { DEMO_TODAY, previousWorkingDays } from '@/utils/date';
import { monthTenure } from './employeeFilters';

export function EmployeeDrawer({
  employee,
  onClose,
}: {
  employee: Employee | null;
  onClose: () => void;
}) {
  const { state } = useDemo();
  const { t, tx, number, percent, date, hours } = useI18n();

  const data = useMemo(() => {
    if (!employee) return null;
    const organization = state.organizations.find((org) => org.id === employee.organizationId);
    const job = state.jobTitles.find((title) => title.id === employee.jobTitleId);
    const recentDays = new Set(previousWorkingDays(DEMO_TODAY, 20));
    const records = state.attendance
      .filter((record) => record.employeeId === employee.id)
      .sort((a, b) => b.date.localeCompare(a.date));
    const recent = records.slice(0, 5);
    const rate = attendanceRate(records.filter((record) => recentDays.has(record.date)));
    const tasks = state.tasks
      .filter((task) => task.assignedTo === employee.id)
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    const openTasks = tasks.filter((task) => task.status !== 'done');
    const overdue = openTasks.filter((task) => task.dueDate < DEMO_TODAY).length;
    return {
      organization,
      job,
      records,
      recent,
      rate,
      tasks,
      openTasks,
      overdue,
      tenure: monthTenure(employee.joiningDate, DEMO_TODAY),
    };
  }, [employee, state]);

  return (
    <Drawer
      open={Boolean(employee)}
      onClose={onClose}
      title={employee ? tx(employee.name) : t('employees.details.title')}
      subtitle={
        employee
          ? `${employee.employeeCode} · ${tx(data?.job?.title)}`
          : undefined
      }
      width="lg"
      footer={
        employee ? (
          <>
            <button type="button" onClick={onClose} className={buttonStyles('secondary', 'md')}>
              {t('common.close')}
            </button>
            <Link
              to={`/certificates?employee=${employee.id}`}
              onClick={onClose}
              className={buttonStyles('primary', 'md')}
            >
              <Award className="size-4" aria-hidden="true" />
              {t('employees.details.viewCertificate')}
            </Link>
          </>
        ) : null
      }
    >
      {employee && data ? (
        <div className="space-y-6">
          <div className="flex flex-col gap-4 rounded-2xl border border-slate-100 bg-gradient-to-br from-brand-50/70 via-white to-white p-4 sm:flex-row sm:items-center">
            <Avatar name={tx(employee.name)} tone={employee.avatarTone} size="xl" square />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-bold text-ink">{tx(employee.name)}</h3>
                <EmployeeStatusBadge status={employee.status} />
              </div>
              <p className="mt-1 text-xs text-slate-500">{employee.email}</p>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <Badge tone="slate">{tx(data.organization?.name)}</Badge>
                <Badge tone="green">{tx(employee.department)}</Badge>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 divide-x divide-slate-100 rounded-xl border border-line bg-white rtl:divide-x-reverse">
            <Metric
              icon={TrendingUp}
              label={t('employees.attendanceRate')}
              value={percent(data.rate)}
              hint={`${t('reports.days')} 20`}
            />
            <Metric
              icon={CheckSquare2}
              label={t('employees.details.openTasks')}
              value={number(data.openTasks.length)}
              hint={data.overdue > 0 ? `${number(data.overdue)} ${t('tasks.stats.overdue')}` : t('common.today')}
            />
            <Metric
              icon={Clock3}
              label={t('employees.details.tenure')}
              value={number(data.tenure)}
              hint={t('employees.details.months')}
            />
          </div>

          <section>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
              {t('employees.details.employment')}
            </h4>
            <DetailGrid
              items={[
                { label: t('employees.details.code'), value: <span className="font-mono text-xs">{employee.employeeCode}</span> },
                { label: t('employees.details.nationalId'), value: <span className="tabular-nums">{employee.nationalId}</span> },
                { label: t('employees.form.phone'), value: <span dir="ltr">{employee.phone}</span> },
                { label: t('employees.details.manager'), value: tx(employee.managerName) || '—' },
                { label: t('employees.joiningDate'), value: date(employee.joiningDate) },
                { label: t('employees.form.contract'), value: t(`contract.${employee.contractType}`) },
                { label: t('employees.form.attendancePercentage'), value: percent(employee.attendancePercentage) },
                { label: t('employees.details.monthlyHours'), value: `${number(employee.monthlyWorkHours)} ${t('common.hours')}` },
              ]}
            />
          </section>

          <section className="border-t border-slate-100 pt-5">
            <div className="mb-3 flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {t('employees.details.recentAttendance')}
              </h4>
              <CalendarClock className="size-4 text-slate-300" aria-hidden="true" />
            </div>
            {data.recent.length === 0 ? (
              <p className="rounded-lg border border-dashed border-slate-200 px-3 py-6 text-center text-xs text-slate-500">
                {t('employees.details.noAttendance')}
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 rounded-xl border border-line">
                {data.recent.map((record) => (
                  <li key={record.id} className="flex items-center gap-3 px-3 py-2.5 text-xs">
                    <span className="w-24 shrink-0 text-slate-500">{date(record.date)}</span>
                    <AttendanceStatusBadge status={record.status} />
                    <span className="ms-auto inline-flex items-center gap-1 text-slate-500">
                      <Clock3 className="size-3" aria-hidden="true" />
                      {hours(record.workHours)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="border-t border-slate-100 pt-5">
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
              {t('employees.details.openTasks')}
            </h4>
            {data.openTasks.length === 0 ? (
              <p className="rounded-lg border border-dashed border-slate-200 px-3 py-6 text-center text-xs text-slate-500">
                {t('employees.details.noTasks')}
              </p>
            ) : (
              <ul className="space-y-2">
                {data.openTasks.slice(0, 4).map((task) => (
                  <li key={task.id} className="flex items-start gap-2 rounded-lg border border-slate-100 px-3 py-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-slate-700">{tx(task.title)}</p>
                      <p className="mt-0.5 text-[10px] text-slate-500">
                        {task.code} · {t('tasks.details.dueDate')} {date(task.dueDate)}
                      </p>
                    </div>
                    <TaskStatusBadge status={task.status} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      ) : null}
    </Drawer>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: typeof TrendingUp;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="px-3 py-3 text-center">
      <Icon className="mx-auto size-4 text-brand-600" aria-hidden="true" />
      <p className="mt-1.5 text-lg font-bold leading-none tabular-nums text-ink">{value}</p>
      <p className="mt-1 text-[10px] font-medium text-slate-500">{label}</p>
      <p className="mt-0.5 text-[10px] text-slate-500">{hint}</p>
    </div>
  );
}

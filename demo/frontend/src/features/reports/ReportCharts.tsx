import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { AttendanceStatus, TaskPriority, TaskStatus } from '@/types';
import { chartColors, chartTooltipStyle, useChartAnimation } from '@/components/shared/charts';
import { useI18n } from '@/i18n/useI18n';
import type { DailyAttendanceRow, PerformanceReportRow } from './reportCalculations';

export const attendanceStatusColors: Record<AttendanceStatus, string> = {
  present: chartColors.brand,
  late: chartColors.amber,
  remote: chartColors.blue,
  leave: chartColors.violet,
  absent: chartColors.rose,
};

const statusOrder: AttendanceStatus[] = ['present', 'late', 'remote', 'leave', 'absent'];

export function DailyAttendanceChart({ rows }: { rows: DailyAttendanceRow[] }) {
  const { t, language, isRtl, percent, date } = useI18n();
  const animation = useChartAnimation();
  const tooltip = chartTooltipStyle(language);

  return (
    <figure className="m-0" aria-label={t('reports.chart.daily')}>
      <div className="h-[250px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={rows} margin={{ top: 8, right: 4, left: 4, bottom: 0 }}>
            <defs>
              <linearGradient id="report-attendance" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={chartColors.brand} stopOpacity={0.2} />
                <stop offset="100%" stopColor={chartColors.brand} stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 4" vertical={false} stroke="#edf1ee" />
            <XAxis
              dataKey="date"
              reversed={isRtl}
              tickFormatter={(value: string) => date(value, false)}
              tick={{ fontSize: 10, fill: '#64748b' }}
              axisLine={false}
              tickLine={false}
              minTickGap={24}
              dy={6}
            />
            <YAxis
              orientation={isRtl ? 'right' : 'left'}
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              tickFormatter={(value: number) => `${value}%`}
              tick={{ fontSize: 10, fill: '#64748b' }}
              axisLine={false}
              tickLine={false}
              width={38}
            />
            <Tooltip
              {...tooltip}
              formatter={(value) => [percent(Number(value)), t('dashboard.trend.rate')]}
              labelFormatter={(label) => date(String(label))}
              cursor={{ stroke: '#cbd5d0', strokeDasharray: '3 3' }}
            />
            <Area
              type="monotone"
              dataKey="rate"
              stroke={chartColors.brand}
              strokeWidth={2.2}
              fill="url(#report-attendance)"
              activeDot={{ r: 4, stroke: '#fff', strokeWidth: 2, fill: chartColors.brand }}
              isAnimationActive={animation}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <p className="sr-only">
        {rows.map((row) => `${date(row.date)}: ${percent(row.rate)}`).join('، ')}
      </p>
    </figure>
  );
}

export function AttendanceStatusDonut({
  counts,
}: {
  counts: Record<AttendanceStatus, number>;
}) {
  const { t, language, number } = useI18n();
  const animation = useChartAnimation();
  const tooltip = chartTooltipStyle(language);
  const data = statusOrder.map((status) => ({
    status,
    name: t(`status.${status}`),
    value: counts[status],
  }));
  const total = statusOrder.reduce((sum, status) => sum + counts[status], 0);

  return (
    <div>
      <div className="relative mx-auto h-[168px] w-full max-w-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={50} outerRadius={72} paddingAngle={2} cornerRadius={4} stroke="none" isAnimationActive={animation}>
              {data.map((item) => (
                <Cell key={item.status} fill={attendanceStatusColors[item.status]} />
              ))}
            </Pie>
            <Tooltip {...tooltip} formatter={(value, name) => [number(Number(value)), String(name)]} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-bold leading-none text-ink">{number(total)}</span>
          <span className="mt-1 text-[10px] text-slate-500">{t('reports.kpi.records')}</span>
        </div>
      </div>
      <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5">
        {statusOrder.map((status) => (
          <li key={status} className="flex items-center gap-1.5 text-[10px]">
            <span className="size-1.5 rounded-full" style={{ backgroundColor: attendanceStatusColors[status] }} />
            <span className="flex-1 text-slate-500">{t(`status.${status}`)}</span>
            <span className="font-bold tabular-nums text-slate-700">{number(counts[status])}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function TopPerformersChart({ rows }: { rows: PerformanceReportRow[] }) {
  const { t, tx, language, isRtl, percent } = useI18n();
  const animation = useChartAnimation();
  const tooltip = chartTooltipStyle(language);
  const data = rows.slice(0, 8).map((row) => ({
    name: tx(row.employee.name),
    score: Math.round(row.score * 10) / 10,
    attendance: row.attendance,
    completion: row.completion,
  }));

  return (
    <figure className="m-0" aria-label={t('reports.chart.topPerformers')}>
      <div className="h-[290px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 0, right: isRtl ? 8 : 16, left: isRtl ? 16 : 8, bottom: 0 }}>
            <CartesianGrid horizontal={false} strokeDasharray="3 4" stroke="#edf1ee" />
            <XAxis
              type="number"
              domain={[0, 100]}
              reversed={isRtl}
              tickFormatter={(value: number) => `${value}%`}
              tick={{ fontSize: 9, fill: '#64748b' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="name"
              orientation={isRtl ? 'right' : 'left'}
              width={isRtl ? 130 : 120}
              tick={{ fontSize: 10, fill: '#647482' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              {...tooltip}
              formatter={(value, name) => [
                percent(Number(value), 1),
                String(name),
              ]}
              cursor={{ fill: '#f4f7f5' }}
            />
            <Bar dataKey="score" name={t('reports.table.score')} radius={[0, 5, 5, 0]} barSize={12} isAnimationActive={animation}>
              {data.map((item, index) => (
                <Cell key={item.name} fill={index < 3 ? chartColors.brand : '#9fd9c2'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}

const taskStatusColors: Record<TaskStatus, string> = {
  todo: chartColors.slate,
  in_progress: chartColors.blue,
  review: chartColors.amber,
  done: chartColors.brand,
};

export function TaskStatusChart({ counts }: { counts: Record<TaskStatus, number> }) {
  const { t, language, number } = useI18n();
  const animation = useChartAnimation();
  const tooltip = chartTooltipStyle(language);
  const data = (['todo', 'in_progress', 'review', 'done'] as TaskStatus[]).map((status) => ({
    status,
    name: t(`status.${status}`),
    value: counts[status],
  }));

  return (
    <figure className="m-0" aria-label={t('reports.chart.taskStatus')}>
      <div className="h-[240px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 4" vertical={false} stroke="#edf1ee" />
            <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
            <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
            <Tooltip {...tooltip} formatter={(value, name) => [number(Number(value)), String(name)]} cursor={{ fill: '#f4f7f5' }} />
            <Bar dataKey="value" name={t('reports.table.task')} radius={[5, 5, 0, 0]} barSize={34} isAnimationActive={animation}>
              {data.map((item) => (
                <Cell key={item.status} fill={taskStatusColors[item.status]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}

const priorityColors: Record<TaskPriority, string> = {
  low: chartColors.slate,
  medium: chartColors.blue,
  high: chartColors.amber,
  urgent: chartColors.rose,
};

export function PriorityDonut({ counts }: { counts: Record<TaskPriority, number> }) {
  const { t, language, number } = useI18n();
  const animation = useChartAnimation();
  const tooltip = chartTooltipStyle(language);
  const priorities: TaskPriority[] = ['low', 'medium', 'high', 'urgent'];
  const data = priorities.map((priority) => ({
    priority,
    name: t(`priority.${priority}`),
    value: counts[priority],
  }));
  const total = priorities.reduce((sum, priority) => sum + counts[priority], 0);

  return (
    <div>
      <div className="relative mx-auto h-[160px] w-full max-w-[210px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={47} outerRadius={68} paddingAngle={2} cornerRadius={4} stroke="none" isAnimationActive={animation}>
              {data.map((item) => (
                <Cell key={item.priority} fill={priorityColors[item.priority]} />
              ))}
            </Pie>
            <Tooltip {...tooltip} formatter={(value, name) => [number(Number(value)), String(name)]} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-bold leading-none text-ink">{number(total)}</span>
          <span className="mt-1 text-[10px] text-slate-500">{t('reports.table.task')}</span>
        </div>
      </div>
      <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5">
        {priorities.map((priority) => (
          <li key={priority} className="flex items-center gap-1.5 text-[10px]">
            <span className="size-1.5 rounded-full" style={{ backgroundColor: priorityColors[priority] }} />
            <span className="flex-1 text-slate-500">{t(`priority.${priority}`)}</span>
            <span className="font-bold tabular-nums text-slate-700">{number(counts[priority])}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

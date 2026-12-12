import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { TaskStatus } from '@/types';
import { chartColors, chartTooltipStyle, useChartAnimation } from '@/components/shared/charts';
import { useI18n } from '@/i18n/useI18n';

const statusColors: Record<TaskStatus, string> = {
  todo: chartColors.slate,
  in_progress: chartColors.blue,
  review: chartColors.amber,
  done: chartColors.brand,
};

const statusOrder: TaskStatus[] = ['todo', 'in_progress', 'review', 'done'];

export function TaskDistributionChart({
  counts,
  total,
  completionRate,
}: {
  counts: Record<TaskStatus, number>;
  total: number;
  completionRate: number;
}) {
  const { t, language, number, percent } = useI18n();
  const animation = useChartAnimation();
  const tooltip = chartTooltipStyle(language);
  const data = statusOrder
    .map((status) => ({ status, name: t(`status.${status}`), value: counts[status] }))
    .filter((item) => item.value > 0);

  return (
    <div>
      <div className="relative mx-auto h-[190px] w-full max-w-[240px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={58}
              outerRadius={82}
              paddingAngle={3}
              cornerRadius={5}
              stroke="none"
              isAnimationActive={animation}
              animationDuration={650}
            >
              {data.map((item) => (
                <Cell key={item.status} fill={statusColors[item.status]} />
              ))}
            </Pie>
            <Tooltip {...tooltip} formatter={(value, name) => [number(Number(value)), String(name)]} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[26px] font-bold leading-none tracking-tight text-ink">
            {percent(completionRate)}
          </span>
          <span className="mt-1 text-[10px] font-semibold text-slate-500">{t('dashboard.completed')}</span>
        </div>
      </div>
      <ul className="mt-1 grid grid-cols-2 gap-x-3 gap-y-2">
        {statusOrder.map((status) => (
          <li key={status} className="flex items-center gap-2 text-[11px]">
            <span
              className="size-2 shrink-0 rounded-full"
              style={{ backgroundColor: statusColors[status] }}

            />
            <span className="flex-1 truncate text-slate-500">{t(`status.${status}`)}</span>
            <span className="font-bold tabular-nums text-slate-700">{number(counts[status])}</span>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-[11px]">
        <span className="text-slate-500">{t('dashboard.totalTasks')}</span>
        <span className="font-bold text-slate-700">{number(total)}</span>
      </div>
    </div>
  );
}

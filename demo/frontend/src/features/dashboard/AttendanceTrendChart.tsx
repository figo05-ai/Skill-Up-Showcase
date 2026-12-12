import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { chartColors, chartTooltipStyle, useChartAnimation } from '@/components/shared/charts';
import { useI18n } from '@/i18n/useI18n';
import type { TrendPoint } from './dashboardMetrics';

export function AttendanceTrendChart({ data }: { data: TrendPoint[] }) {
  const { t, language, isRtl, percent, number, date } = useI18n();
  const animation = useChartAnimation();
  const tooltip = chartTooltipStyle(language);

  return (
    <figure aria-label={t('dashboard.trend.title')} className="m-0">
      <div className="h-[248px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: isRtl ? 4 : 4, left: isRtl ? 4 : 4, bottom: 0 }}>
            <defs>
              <linearGradient id="attendance-area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={chartColors.brand} stopOpacity={0.22} />
                <stop offset="100%" stopColor={chartColors.brand} stopOpacity={0.015} />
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
              minTickGap={22}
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
              fill="url(#attendance-area)"
              activeDot={{ r: 4, strokeWidth: 2, stroke: '#fff', fill: chartColors.brand }}
              isAnimationActive={animation}
              animationDuration={650}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="sr-only">
        {t('dashboard.trend.subtitle')}:{' '}
        {data.map((point) => `${date(point.date, false)} ${percent(point.rate)}`).join('، ')}
      </figcaption>
      <p className="sr-only">
        {number(data.reduce((sum, point) => sum + point.attended, 0))} attended records in the chart.
      </p>
    </figure>
  );
}

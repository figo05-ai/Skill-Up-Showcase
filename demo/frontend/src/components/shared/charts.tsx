import { useDemo } from '@/contexts/DemoContext';

export const chartColors = {
  brand: '#0a8f5c',
  brandLight: '#77d2ab',
  brandPale: '#d4f2e2',
  blue: '#0284c7',
  teal: '#0d9488',
  amber: '#e0a128',
  violet: '#7c3aed',
  slate: '#94a3b8',
  rose: '#e11d48',
};

export const donutColors = [chartColors.brand, chartColors.blue, chartColors.amber, chartColors.violet, chartColors.slate];

export function useChartAnimation(): boolean {
  const { state } = useDemo();
  return !state.preferences.reduceMotion;
}

export function chartTooltipStyle(language: 'ar' | 'en') {
  return {
    contentStyle: {
      borderRadius: 12,
      border: '1px solid #e2e8e4',
      boxShadow: '0 12px 32px -18px rgba(17,34,47,0.3)',
      background: '#ffffff',
      fontSize: 12,
      fontFamily:
        language === 'ar'
          ? "'Tajawal', 'Inter Variable', sans-serif"
          : "'Inter Variable', 'Tajawal', sans-serif",
      direction: language === 'ar' ? ('rtl' as const) : ('ltr' as const),
      padding: '8px 12px',
    },
    labelStyle: { color: '#11222f', fontWeight: 700, marginBottom: 4 },
    itemStyle: { color: '#475569', padding: 0 },
  };
}

export function ChartEmpty({ message }: { message: string }) {
  return (
    <div className="flex h-[240px] items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50">
      <p className="text-xs text-slate-500">{message}</p>
    </div>
  );
}

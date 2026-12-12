import type { ReactNode } from 'react';
import { ArrowDownRight, ArrowUpRight, Minus, type LucideIcon } from 'lucide-react';
import { cn } from '@/utils/cn';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  eyebrow?: ReactNode;
  actions?: ReactNode;
  meta?: ReactNode;
  className?: string;
}

export function PageHeader({ title, subtitle, eyebrow, actions, meta, className }: PageHeaderProps) {
  return (
    <header className={cn('flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between', className)}>
      <div className="min-w-0">
        {eyebrow ? <div className="mb-2 flex flex-wrap items-center gap-2">{eyebrow}</div> : null}
        <h1 className="text-[26px] font-bold leading-tight tracking-[-0.025em] text-ink sm:text-[30px]">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-1.5 max-w-3xl text-sm leading-6 text-slate-500">{subtitle}</p>
        ) : null}
        {meta ? <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5">{meta}</div> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

const statTones = {
  green: { chip: 'bg-brand-50 text-brand-700 ring-brand-100', accent: 'bg-brand-500' },
  blue: { chip: 'bg-sky-50 text-sky-700 ring-sky-100', accent: 'bg-sky-500' },
  amber: { chip: 'bg-amber-50 text-amber-700 ring-amber-100', accent: 'bg-amber-500' },
  violet: { chip: 'bg-violet-50 text-violet-700 ring-violet-100', accent: 'bg-violet-500' },
  rose: { chip: 'bg-rose-50 text-rose-700 ring-rose-100', accent: 'bg-rose-500' },
  slate: { chip: 'bg-slate-100 text-slate-600 ring-slate-200', accent: 'bg-slate-400' },
};

interface StatCardProps {
  label: string;
  value: ReactNode;
  hint?: string;
  icon: LucideIcon;
  tone?: keyof typeof statTones;
  delta?: number;
  deltaLabel?: string;
  footer?: ReactNode;
  className?: string;
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'green',
  delta,
  deltaLabel,
  footer,
  className,
}: StatCardProps) {
  const deltaTone =
    delta == null ? 'slate' : delta > 0 ? 'text-emerald-700 bg-emerald-50' : delta < 0 ? 'text-rose-700 bg-rose-50' : 'text-slate-600 bg-slate-100';
  const DeltaIcon = delta == null || delta === 0 ? Minus : delta > 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <article className={cn('surface relative overflow-hidden p-4 sm:p-5', className)}>
      <span className={cn('absolute inset-x-0 top-0 h-[2px] opacity-70', statTones[tone].accent)} aria-hidden="true" />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-500">{label}</p>
          <p className="mt-2 text-[28px] font-bold leading-none tracking-[-0.035em] text-ink tabular-nums">
            {value}
          </p>
        </div>
        <span className={cn('rounded-xl p-2.5 ring-1 ring-inset', statTones[tone].chip)}>
          <Icon className="size-[18px]" aria-hidden="true" />
        </span>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
        {delta != null ? (
          <span className={cn('inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-semibold', deltaTone)}>
            <DeltaIcon className="size-3" aria-hidden="true" />
            {Math.abs(delta).toFixed(0)}%
          </span>
        ) : null}
        {deltaLabel ? <span>{deltaLabel}</span> : null}
        {hint ? <span className={cn(deltaLabel ? 'text-slate-500' : '')}>{hint}</span> : null}
      </div>
      {footer ? <div className="mt-3">{footer}</div> : null}
    </article>
  );
}

interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: LucideIcon;
  count?: number;
}

interface SegmentedControlProps<T extends string> {
  options: Array<SegmentedOption<T>>;
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  size?: 'sm' | 'md';
  fullWidth?: boolean;
  className?: string;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  size = 'md',
  fullWidth = false,
  className,
}: SegmentedControlProps<T>) {
  return (
    <div
      className={cn(
        'inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-xl border border-line bg-white p-1 shadow-[0_1px_2px_rgba(15,23,42,0.03)] scrollbar-none',
        fullWidth && 'flex w-full',
        className,
      )}
      role="group"
      aria-label={ariaLabel}
    >
      {options.map((option) => {
        const Icon = option.icon;
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={cn(
              'inline-flex flex-1 shrink-0 items-center justify-center gap-1.5 rounded-lg font-semibold transition-colors duration-150',
              size === 'sm' ? 'h-7 px-2.5 text-[11px]' : 'h-8 px-3 text-xs',
              active
                ? 'bg-brand-600 text-white shadow-[0_4px_10px_-6px_rgba(10,143,92,0.9)]'
                : 'text-slate-600 hover:bg-slate-100 hover:text-ink',
            )}
          >
            {Icon ? <Icon className="size-3.5" aria-hidden="true" /> : null}
            <span>{option.label}</span>
            {option.count != null ? (
              <span
                className={cn(
                  'rounded-full px-1.5 text-[10px] font-bold tabular-nums',
                  active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500',
                )}
              >
                {option.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

interface DefinitionItem {
  label: string;
  value: ReactNode;
  wide?: boolean;
}

export function DetailGrid({ items, className }: { items: DefinitionItem[]; className?: string }) {
  return (
    <dl className={cn('grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2', className)}>
      {items.map((item) => (
        <div key={item.label} className={cn('min-w-0', item.wide && 'sm:col-span-2')}>
          <dt className="text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-500">{item.label}</dt>
          <dd className="mt-1 break-words text-sm font-medium text-slate-800">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function AdminOnlyHint({ children }: { children: ReactNode }) {
  return (
    <p className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-2.5 py-1.5 text-[11px] font-medium text-slate-500">
      {children}
    </p>
  );
}

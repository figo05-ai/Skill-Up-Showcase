import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

export function Card({ className, children, ...props }: CardProps) {
  return (
    <div className={cn('surface', className)} {...props}>
      {children}
    </div>
  );
}

interface SectionCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  contentClassName?: string;
  flush?: boolean;
}

export function SectionCard({
  title,
  subtitle,
  action,
  children,
  className,
  contentClassName,
  flush = false,
  ...props
}: SectionCardProps) {
  return (
    <section className={cn('surface min-w-0 overflow-hidden', className)} {...props}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div className="min-w-0">
          <h2 className="text-[15px] font-bold tracking-[-0.01em] text-ink">{title}</h2>
          {subtitle ? <p className="mt-0.5 text-xs leading-5 text-slate-500">{subtitle}</p> : null}
        </div>
        {action ? <div className="flex shrink-0 items-center gap-2">{action}</div> : null}
      </div>
      <div className={cn(flush ? '' : 'p-4 sm:p-5', contentClassName)}>{children}</div>
    </section>
  );
}

interface ProgressProps {
  value: number;
  tone?: 'green' | 'amber' | 'blue' | 'red';
  className?: string;
  label: string;
}

const progressTones = {
  green: 'bg-brand-500',
  amber: 'bg-amber-500',
  blue: 'bg-sky-500',
  red: 'bg-rose-500',
};

export function Progress({ value, tone = 'green', className, label }: ProgressProps) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div
      className={cn('h-1.5 w-full overflow-hidden rounded-full bg-slate-100', className)}
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div
        className={cn('h-full rounded-full transition-[width] duration-500', progressTones[tone])}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

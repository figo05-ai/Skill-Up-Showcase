import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';
import type { AvatarTone } from '@/types';
import { initials } from '@/utils/format';

const avatarTones: Record<AvatarTone, string> = {
  emerald: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
  teal: 'bg-teal-100 text-teal-800 ring-teal-200',
  blue: 'bg-sky-100 text-sky-800 ring-sky-200',
  indigo: 'bg-indigo-100 text-indigo-800 ring-indigo-200',
  violet: 'bg-violet-100 text-violet-800 ring-violet-200',
  amber: 'bg-amber-100 text-amber-800 ring-amber-200',
  rose: 'bg-rose-100 text-rose-800 ring-rose-200',
  slate: 'bg-slate-100 text-slate-700 ring-slate-200',
};

const sizes = {
  xs: 'size-7 text-[10px]',
  sm: 'size-8 text-[11px]',
  md: 'size-10 text-xs',
  lg: 'size-14 text-base',
  xl: 'size-20 text-xl',
};

interface AvatarProps {
  name: string;
  tone?: AvatarTone;
  size?: keyof typeof sizes;
  className?: string;
  square?: boolean;
  children?: ReactNode;
}

export function Avatar({ name, tone = 'emerald', size = 'md', className, square, children }: AvatarProps) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center font-bold ring-1 ring-inset select-none',
        square ? 'rounded-xl' : 'rounded-full',
        avatarTones[tone],
        sizes[size],
        className,
      )}
      aria-hidden={children ? undefined : true}
      title={children ? undefined : name}
    >
      {children ?? initials(name)}
    </span>
  );
}

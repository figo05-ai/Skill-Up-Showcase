import { cn } from '@/utils/cn';

interface LogoProps {
  compact?: boolean;
  className?: string;
  inverted?: boolean;
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn('size-9', className)} role="img" aria-hidden="true">
      <defs>
        <linearGradient id="skillup-mark" x1="4" y1="2" x2="36" y2="38" gradientUnits="userSpaceOnUse">
          <stop stopColor="#12A56D" />
          <stop offset="0.55" stopColor="#0A8F5C" />
          <stop offset="1" stopColor="#06543B" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#skillup-mark)" />
      <path
        d="M11 27.5c7.7 0 13.5-5.1 13.5-13.2"
        fill="none"
        stroke="white"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <path d="M21.2 10.2h7.2v7.2" fill="none" stroke="white" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M10.4 22.7c-.2-5.1 3.4-8.8 8.5-8.9.2 5.1-3.4 8.8-8.5 8.9Z"
        fill="#ACE5C9"
        fillOpacity="0.95"
      />
      <circle cx="30.5" cy="29.5" r="2" fill="#F4C96B" />
    </svg>
  );
}

export function Logo({ compact = false, className, inverted = false }: LogoProps) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <LogoMark />
      {!compact ? (
        <div className="min-w-0 leading-none">
          <p className={cn('font-sans text-[19px] font-bold tracking-[-0.03em]', inverted ? 'text-white' : 'text-ink')}>
            Skill<span className="text-brand-600">Up</span>
          </p>
          <p className={cn('mt-1 text-[10px] font-medium tracking-[0.08em] uppercase', inverted ? 'text-white/60' : 'text-slate-500')}>
            HRMS Showcase
          </p>
        </div>
      ) : null}
    </div>
  );
}

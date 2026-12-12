import { Award } from 'lucide-react';
import type { CertificateTemplate } from '@/types';
import { cn } from '@/utils/cn';
import type { CertificateContent } from './certificateContent';

const palette: Record<
  CertificateTemplate,
  { frame: string; background: string; ink: string; muted: string; accent: string; accentSoft: string }
> = {
  classic: {
    frame: 'border border-[#d8c9a3]',
    background: 'bg-[#fffdf7]',
    ink: 'text-[#14281f]',
    muted: 'text-[#59695f]',
    accent: 'text-brand-700',
    accentSoft: 'bg-brand-50',
  },
  modern: {
    frame: 'border border-[#dfe9e3]',
    background: 'bg-white',
    ink: 'text-[#10241d]',
    muted: 'text-[#59695f]',
    accent: 'text-brand-700',
    accentSoft: 'bg-brand-50',
  },
  minimal: {
    frame: 'border border-[#d7e0da]',
    background: 'bg-[#fbfcfb]',
    ink: 'text-[#23302a]',
    muted: 'text-[#5b6a61]',
    accent: 'text-[#274e3d]',
    accentSoft: 'bg-[#f0f4f1]',
  },
};

export function CertificatePreview({
  content,
  template,
  serial,
}: {
  content: CertificateContent;
  template: CertificateTemplate;
  serial: string;
}) {
  const style = palette[template];

  return (
    <div
      className={cn(
        'relative mx-auto flex aspect-[1.414/1] w-full max-w-[720px] flex-col overflow-hidden rounded-xl shadow-[0_12px_40px_-28px_rgba(17,34,47,0.45)]',
        style.frame,
        style.background,
      )}
    >
      {template === 'classic' ? (
        <>
          <div className="pointer-events-none absolute inset-2.5 rounded-md border border-[#d8c9a3]/70" />
          <div className="absolute inset-x-0 top-0 h-[5px] bg-brand-700" />
          <div className="absolute inset-x-0 bottom-0 h-[5px] bg-brand-700" />
        </>
      ) : null}
      {template === 'modern' ? (
        <>
          <div className="absolute inset-y-0 start-0 w-[26px] bg-brand-700" />
          <div className="absolute inset-y-0 start-[26px] w-[5px] bg-[#e8b955]" />
          <div className="pointer-events-none absolute -end-10 -top-10 size-40 rounded-full bg-brand-600/[0.06]" />
          <div className="pointer-events-none absolute -bottom-16 -start-10 size-44 rounded-full bg-[#e8b955]/10" />
        </>
      ) : null}
      {template === 'minimal' ? (
        <div className="absolute inset-x-0 top-0 mx-auto h-1 w-20 rounded-b bg-[#274e3d]" />
      ) : null}

      <div className="relative flex min-h-0 flex-1 flex-col items-center px-[7%] pb-[5%] pt-[5.5%] text-center">
        <div className="flex items-center gap-1.5">
          <span className={cn('inline-flex size-[clamp(22px,2.6vw,32px)] items-center justify-center rounded-lg text-white', template === 'minimal' ? 'bg-[#274e3d]' : 'bg-brand-700')}>
            <Award className="size-[55%]" aria-hidden="true" />
          </span>
          <span className={cn('font-sans text-[clamp(10px,1.3vw,14px)] font-bold tracking-[0.16em]', style.ink)}>
            SKILL-UP
          </span>
        </div>

        <p className={cn('mt-[1.6%] text-[clamp(8px,0.95vw,11px)] font-semibold tracking-wide', style.accent)}>
          {content.organizationName}
        </p>

        <h2 className={cn('mt-[2%] text-[clamp(17px,3.1vw,38px)] font-bold leading-tight', style.ink)}>
          {content.title}
        </h2>

        <p className={cn('mt-[2.2%] text-[clamp(8px,0.9vw,11px)]', style.muted)}>{content.presentedTo}</p>
        <p className={cn('mt-[0.8%] text-[clamp(18px,3.4vw,44px)] font-bold leading-tight', style.accent)}>
          {content.employeeName}
        </p>

        <span className={cn('mt-[2%] h-px w-[42%]', template === 'minimal' ? 'bg-[#d7e0da]' : 'bg-[#d8c9a3]/80')} aria-hidden="true" />

        <p className={cn('mt-[2%] max-w-[92%] text-[clamp(8px,1.05vw,13px)] leading-[1.9]', style.muted)}>
          {content.body}
        </p>

        <div className="mt-auto flex w-full items-end justify-between gap-4 pt-[4%]">
          <div className="w-[34%] text-center">
            <div className={cn('mx-auto h-px w-full', template === 'minimal' ? 'bg-[#d7e0da]' : 'bg-[#d8c9a3]/80')} />
            <p className={cn('mt-1.5 truncate text-[clamp(7px,0.9vw,11px)] font-bold', style.ink)}>
              {content.managerName}
            </p>
            <p className={cn('text-[clamp(6px,0.7vw,9px)]', style.muted)}>{content.signatureLabel}</p>
          </div>

          <div className="flex shrink-0 flex-col items-center gap-0.5">
            <span className={cn('inline-flex size-[clamp(30px,4vw,48px)] items-center justify-center rounded-full ring-1', style.accentSoft, template === 'minimal' ? 'ring-[#c7d3cc]' : 'ring-[#d8c9a3]')}>
              <Award className={cn('size-[48%]', style.accent)} aria-hidden="true" />
            </span>
            <span className={cn('text-[clamp(5px,0.6vw,8px)] font-semibold tracking-wider', style.muted)}>
              {content.watermark}
            </span>
          </div>

          <div className="w-[34%] text-center">
            <div className={cn('mx-auto h-px w-full', template === 'minimal' ? 'bg-[#d7e0da]' : 'bg-[#d8c9a3]/80')} />
            <p className={cn('mt-1.5 text-[clamp(7px,0.9vw,11px)] font-bold', style.ink)}>{content.issuedOn}</p>
            <p className={cn('text-[clamp(6px,0.7vw,9px)]', style.muted)}>{content.issueDateLabel}</p>
          </div>
        </div>

        <div className={cn('mt-[2.5%] flex w-full items-center justify-between text-[clamp(5px,0.65vw,8px)]', style.muted)}>
          <span className="truncate">{content.certificateNumber}: {serial}</span>
          <span className="font-semibold tracking-wider">{content.watermark}</span>
        </div>
      </div>
    </div>
  );
}

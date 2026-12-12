import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { useI18n } from '@/i18n/useI18n';
import { buttonStyles } from '@/components/ui/Button';

export function NotFoundPage() {
  const { t } = useI18n();
  return (
    <div className="page-container flex min-h-[60vh] items-center justify-center">
      <div className="max-w-md text-center">
        <span className="dotted-canvas mx-auto flex size-20 items-center justify-center rounded-3xl border border-line bg-white text-brand-700 shadow-card">
          <Compass className="size-8" aria-hidden="true" />
        </span>
        <p className="mt-5 text-[11px] font-bold tracking-[0.2em] text-slate-500">404</p>
        <h1 className="mt-2 text-2xl font-bold text-ink">{t('notFound.title')}</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">{t('notFound.body')}</p>
        <Link to="/" className={buttonStyles('primary', 'md', 'mt-5')}>
          {t('notFound.back')}
        </Link>
      </div>
    </div>
  );
}

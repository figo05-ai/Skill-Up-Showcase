import {
  Award,
  CalendarCheck2,
  CheckCircle2,
  Handshake,
  ListChecks,
  UserRound,
} from 'lucide-react';
import type { ActivityEvent, ActivityType } from '@/types';
import { useI18n } from '@/i18n/useI18n';
import type { TranslationKey } from '@/i18n/translations';
import { cn } from '@/utils/cn';

const activityLabelKeys: Record<ActivityType, TranslationKey> = {
  employee: 'activity.employee_added',
  attendance: 'activity.attendance_updated',
  task: 'activity.task_moved',
  client: 'activity.client_added',
  certificate: 'activity.certificates_generated',
  settings: 'activity.settings_updated',
};

const activityStyles: Record<ActivityType, { className: string; icon: typeof Award }> = {
  employee: { className: 'bg-sky-50 text-sky-600', icon: UserRound },
  attendance: { className: 'bg-amber-50 text-amber-600', icon: CalendarCheck2 },
  task: { className: 'bg-indigo-50 text-indigo-600', icon: ListChecks },
  client: { className: 'bg-brand-50 text-brand-700', icon: Handshake },
  certificate: { className: 'bg-violet-50 text-violet-600', icon: Award },
  settings: { className: 'bg-slate-100 text-slate-600', icon: CheckCircle2 },
};

export function RecentActivityList({ activities }: { activities: ActivityEvent[] }) {
  const { t, tx, date } = useI18n();

  if (activities.length === 0) {
    return <p className="py-10 text-center text-xs text-slate-500">{t('dashboard.noActivity')}</p>;
  }

  return (
    <ol className="relative space-y-0">
      {activities.map((activity, index) => {
        const style = activityStyles[activity.type];
        const Icon = style.icon;
        return (
          <li key={activity.id} className="relative flex gap-3 pb-4 last:pb-0">
            {index < activities.length - 1 ? (
              <span className="absolute start-[15px] top-8 h-[calc(100%-24px)] w-px bg-slate-100" aria-hidden="true" />
            ) : null}
            <span className={cn('relative z-[1] mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg', style.className)}>
              <Icon className="size-3.5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-ink">{t(activityLabelKeys[activity.type])}</p>
              <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-500">{tx(activity.detail)}</p>
              <p className="mt-1 text-[10px] text-slate-500">
                {tx(activity.actor)} · {date(activity.date.slice(0, 10))}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

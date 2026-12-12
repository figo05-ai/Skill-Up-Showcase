import { CalendarDays, ChevronLeft, ChevronRight, Handshake } from 'lucide-react';
import type { DragEvent } from 'react';
import type { Task, TaskStatus } from '@/types';
import { useDemo } from '@/contexts/DemoContext';
import { useI18n } from '@/i18n/useI18n';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Card';
import { PriorityBadge } from '@/components/shared/StatusBadge';
import { DEMO_TODAY } from '@/utils/date';
import { cn } from '@/utils/cn';

const priorityAccent = {
  low: 'bg-slate-300',
  medium: 'bg-sky-400',
  high: 'bg-amber-400',
  urgent: 'bg-rose-500',
};

const order: TaskStatus[] = ['todo', 'in_progress', 'review', 'done'];

export function TaskCard({
  task,
  onOpen,
  onMove,
  isAdmin,
  onDragStart,
  onDragEnd,
}: {
  task: Task;
  onOpen: () => void;
  onMove: (status: TaskStatus) => void;
  isAdmin: boolean;
  onDragStart: (event: DragEvent<HTMLElement>) => void;
  onDragEnd: () => void;
}) {
  const { state } = useDemo();
  const { t, tx, isRtl, percent, date } = useI18n();
  const assignee = state.employees.find((employee) => employee.id === task.assignedTo);
  const client = task.clientId ? state.clients.find((item) => item.id === task.clientId) : null;
  const overdue = task.status !== 'done' && task.dueDate < DEMO_TODAY;
  const index = order.indexOf(task.status);
  const previous = order[index - 1];
  const next = order[index + 1];

  return (
    <article
      draggable={isAdmin}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      className={cn(
        'group relative overflow-hidden rounded-xl border border-slate-200/90 bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.035)] transition-[border-color,box-shadow,transform] duration-150',
        isAdmin && 'cursor-grab hover:border-brand-200 hover:shadow-[0_8px_20px_-16px_rgba(17,34,47,0.5)] active:cursor-grabbing',
      )}
    >
      <span className={cn('absolute inset-y-0 start-0 w-[2.5px]', priorityAccent[task.priority])} aria-hidden="true" />

      <div className="flex items-start justify-between gap-2 ps-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <PriorityBadge priority={task.priority} />
          {overdue ? (
            <Badge tone="red" dot>
              {t('tasks.card.overdue')}
            </Badge>
          ) : null}
        </div>
        <span className="shrink-0 font-mono text-[10px] text-slate-500">{task.code}</span>
      </div>

      <button
        type="button"
        onClick={onOpen}
        className="mt-2 block w-full ps-1 text-start"
        aria-label={`${t('tasks.card.open')}: ${tx(task.title)}`}
      >
        <h3 className="line-clamp-2 text-[13px] font-bold leading-5 text-ink transition-colors group-hover:text-brand-800">
          {tx(task.title)}
        </h3>
      </button>

      {client ? (
        <p className="mt-1.5 inline-flex max-w-full items-center gap-1 truncate ps-1 text-[10px] text-slate-500">
          <Handshake className="size-3 shrink-0" aria-hidden="true" />
          <span className="truncate">{tx(client.name)}</span>
        </p>
      ) : null}

      <div className="mt-3 ps-1">
        <div className="mb-1 flex items-center justify-between text-[10px]">
          <span className="text-slate-500">{t('tasks.card.progress')}</span>
          <span className="font-bold tabular-nums text-slate-500">{percent(task.progress)}</span>
        </div>
        <Progress value={task.progress} tone={task.status === 'done' ? 'green' : overdue ? 'amber' : 'green'} label={`${t('tasks.card.progress')} — ${tx(task.title)}`} />
      </div>

      <div className="mt-3 flex items-center gap-2 ps-1">
        {assignee ? (
          <>
            <Avatar name={tx(assignee.name)} tone={assignee.avatarTone} size="xs" />
            <span className="min-w-0 flex-1 truncate text-[10px] font-medium text-slate-500">{tx(assignee.name)}</span>
          </>
        ) : (
          <span className="min-w-0 flex-1 text-[10px] text-slate-500">{t('common.notAvailable')}</span>
        )}
        <span
          className={cn(
            'inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium tabular-nums',
            overdue ? 'bg-rose-50 text-rose-700' : 'bg-slate-50 text-slate-500',
          )}
        >
          <CalendarDays className="size-2.5" aria-hidden="true" />
          {date(task.dueDate, false)}
        </span>
      </div>

      {isAdmin ? (
        <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2">
          <span className="ps-1 text-[10px] text-slate-500">{t('tasks.card.open')}</span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={!previous}
              onClick={() => previous && onMove(previous)}
              className="rounded-md p-1 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:pointer-events-none disabled:opacity-30"
              aria-label={`${t('tasks.card.movePrev')}: ${tx(task.title)}`}
            >
              {isRtl ? <ChevronRight className="size-3.5" aria-hidden="true" /> : <ChevronLeft className="size-3.5" aria-hidden="true" />}
            </button>
            <button
              type="button"
              disabled={!next}
              onClick={() => next && onMove(next)}
              className="rounded-md p-1 text-slate-500 transition-colors hover:bg-brand-50 hover:text-brand-700 disabled:pointer-events-none disabled:opacity-30"
              aria-label={`${t('tasks.card.moveNext')}: ${tx(task.title)}`}
            >
              {isRtl ? <ChevronLeft className="size-3.5" aria-hidden="true" /> : <ChevronRight className="size-3.5" aria-hidden="true" />}
            </button>
          </div>
        </div>
      ) : null}
    </article>
  );
}

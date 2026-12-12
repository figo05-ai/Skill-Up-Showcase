import {
  Building2,
  CalendarDays,
  CheckSquare2,
  Handshake,
  Pencil,
  UserRound,
} from 'lucide-react';
import type { Task, TaskStatus } from '@/types';
import { useDemo } from '@/contexts/DemoContext';
import { useI18n } from '@/i18n/useI18n';
import { useToast } from '@/contexts/ToastContext';
import { useAdminMode } from '@/hooks/useAdminMode';
import { Drawer } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Card';
import { DetailGrid, SegmentedControl } from '@/components/ui/Misc';
import { PriorityBadge, TaskStatusBadge } from '@/components/shared/StatusBadge';
import { DEMO_TODAY } from '@/utils/date';
import { progressForTransition } from './taskTransitions';

const statuses: TaskStatus[] = ['todo', 'in_progress', 'review', 'done'];



export function TaskDrawer({
  task,
  onClose,
  onEdit,
}: {
  task: Task | null;
  onClose: () => void;
  onEdit: (task: Task) => void;
}) {
  const { state, actions } = useDemo();
  const { t, tx, percent, date } = useI18n();
  const { toast } = useToast();
  const isAdmin = useAdminMode();
  const assignee = task ? state.employees.find((employee) => employee.id === task.assignedTo) : null;
  const client = task?.clientId ? state.clients.find((item) => item.id === task.clientId) : null;
  const organization = task ? state.organizations.find((org) => org.id === task.organizationId) : null;
  const overdue = task ? task.status !== 'done' && task.dueDate < DEMO_TODAY : false;

  const moveTo = (status: TaskStatus) => {
    if (!task || !isAdmin) return;
    actions.updateTask(task.id, {
      status,
      progress: progressForTransition(task.progress, status),
    });
    toast(t('tasks.moved'), `${task.code} · ${t(`status.${status}`)}`);
  };

  return (
    <Drawer
      open={Boolean(task)}
      onClose={onClose}
      title={task ? tx(task.title) : t('tasks.title')}
      subtitle={task ? `${task.code} · ${tx(organization?.name)}` : undefined}
      width="lg"
      footer={
        task ? (
          <>
            <Button variant="secondary" onClick={onClose}>
              {t('common.close')}
            </Button>
            {isAdmin ? (
              <Button onClick={() => onEdit(task)}>
                <Pencil className="size-4" aria-hidden="true" />
                {t('tasks.edit')}
              </Button>
            ) : null}
          </>
        ) : null
      }
    >
      {task ? (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <TaskStatusBadge status={task.status} />
              <PriorityBadge priority={task.priority} />
              {overdue ? (
                <Badge tone="red" dot>
                  {t('tasks.card.overdue')}
                </Badge>
              ) : null}
            </div>
            <p className="mt-3 text-sm leading-7 text-slate-600">{tx(task.description)}</p>
            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between text-[11px]">
                <span className="font-medium text-slate-500">{t('tasks.details.progress')}</span>
                <span className="font-bold tabular-nums text-slate-700">{percent(task.progress)}</span>
              </div>
              <Progress value={task.progress} tone={overdue ? 'amber' : 'green'} label={t('tasks.details.progress')} />
            </div>
          </div>

          {isAdmin ? (
            <section>
              <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                {t('tasks.details.status')}
              </h4>
              <SegmentedControl
                options={statuses.map((status) => ({ value: status, label: t(`status.${status}`) }))}
                value={task.status}
                onChange={moveTo}
                ariaLabel={t('tasks.details.status')}
                fullWidth
              />
              <p className="mt-1.5 text-[10px] text-slate-500">{t('tasks.dragHint')}</p>
            </section>
          ) : null}

          <section className="border-t border-slate-100 pt-5">
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
              {t('tasks.details.assignment')}
            </h4>
            <div className="flex items-center gap-3 rounded-xl border border-line px-3 py-2.5">
              {assignee ? (
                <>
                  <Avatar name={tx(assignee.name)} tone={assignee.avatarTone} size="md" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-ink">{tx(assignee.name)}</p>
                    <p className="truncate text-[10px] text-slate-500">{tx(assignee.department)} · {assignee.employeeCode}</p>
                  </div>
                  <UserRound className="size-4 text-slate-300" aria-hidden="true" />
                </>
              ) : (
                <p className="text-xs text-slate-500">{t('common.notAvailable')}</p>
              )}
            </div>
          </section>

          <section>
            <DetailGrid
              items={[
                {
                  label: t('tasks.details.dueDate'),
                  value: (
                    <span className={overdue ? 'font-semibold text-rose-600' : ''}>
                      {date(task.dueDate)}
                      {overdue ? ` · ${daysOverdue(task.dueDate)} ${t('reports.days')}` : ''}
                    </span>
                  ),
                },
                { label: t('tasks.details.organization'), value: tx(organization?.name) },
                {
                  label: t('tasks.details.client'),
                  value: client ? tx(client.name) : t('tasks.details.noClient'),
                },
                { label: t('tasks.details.created'), value: date(task.createdAt.slice(0, 10)) },
                { label: t('tasks.details.updatedBy'), value: tx(task.createdBy) },
                { label: t('tasks.details.code'), value: <span className="font-mono text-xs">{task.code}</span> },
              ]}
            />
          </section>

          <div className="grid grid-cols-2 gap-2">
            <MiniInfo icon={CalendarDays} label={t('tasks.details.dueDate')} value={date(task.dueDate, false)} />
            <MiniInfo icon={Handshake} label={t('tasks.details.client')} value={client ? tx(client.name) : t('tasks.details.noClient')} />
            <MiniInfo icon={Building2} label={t('tasks.details.organization')} value={organization?.shortName ?? tx(organization?.name)} />
            <MiniInfo icon={CheckSquare2} label={t('tasks.details.progress')} value={percent(task.progress)} />
          </div>

          <p className="text-[10px] text-slate-500">
            {t('app.demo')} · {percent(task.progress)} · {t('tasks.details.progress')}
          </p>
        </div>
      ) : null}
    </Drawer>
  );
}

function daysOverdue(dueDate: string): number {
  return Math.max(
    1,
    Math.round((new Date(`${DEMO_TODAY}T12:00:00`).getTime() - new Date(`${dueDate}T12:00:00`).getTime()) / 86_400_000),
  );
}

function MiniInfo({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof CalendarDays;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-slate-100 px-2.5 py-2">
      <Icon className="size-3.5 shrink-0 text-slate-500" aria-hidden="true" />
      <div className="min-w-0">
        <p className="truncate text-[10px] text-slate-500">{label}</p>
        <p className="truncate text-[11px] font-semibold text-slate-600">{value}</p>
      </div>
    </div>
  );
}

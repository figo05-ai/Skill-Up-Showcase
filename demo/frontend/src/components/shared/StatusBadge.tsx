import { useI18n } from '@/i18n/useI18n';
import type {
  AttendanceStatus,
  ClientStatus,
  EmployeeStatus,
  TaskPriority,
  TaskStatus,
} from '@/types';
import { Badge, type BadgeTone } from '@/components/ui/Badge';

const employeeTones: Record<EmployeeStatus, BadgeTone> = {
  active: 'green',
  remote: 'blue',
  on_leave: 'amber',
  inactive: 'slate',
};

const attendanceTones: Record<AttendanceStatus, BadgeTone> = {
  present: 'green',
  late: 'amber',
  absent: 'red',
  remote: 'blue',
  leave: 'violet',
};

const taskTones: Record<TaskStatus, BadgeTone> = {
  todo: 'slate',
  in_progress: 'blue',
  review: 'amber',
  done: 'green',
};

const priorityTones: Record<TaskPriority, BadgeTone> = {
  low: 'slate',
  medium: 'blue',
  high: 'amber',
  urgent: 'red',
};

export function EmployeeStatusBadge({ status }: { status: EmployeeStatus }) {
  const { t } = useI18n();
  return (
    <Badge tone={employeeTones[status]} dot>
      {t(`status.${status}`)}
    </Badge>
  );
}

export function AttendanceStatusBadge({ status }: { status: AttendanceStatus }) {
  const { t } = useI18n();
  return (
    <Badge tone={attendanceTones[status]} dot>
      {t(`status.${status}`)}
    </Badge>
  );
}

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  const { t } = useI18n();
  return (
    <Badge tone={taskTones[status]} dot>
      {t(`status.${status}`)}
    </Badge>
  );
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  const { t } = useI18n();
  return <Badge tone={priorityTones[priority]}>{t(`priority.${priority}`)}</Badge>;
}

export function ClientStatusBadge({ status }: { status: ClientStatus }) {
  const { t } = useI18n();
  return (
    <Badge tone={status === 'active' ? 'green' : 'slate'} dot>
      {t(`status.${status}`)}
    </Badge>
  );
}

export function ActiveDot({ tone = 'green' }: { tone?: 'green' | 'amber' | 'slate' }) {
  const colors = {
    green: 'bg-emerald-500',
    amber: 'bg-amber-500',
    slate: 'bg-slate-400',
  };
  return <span className={`inline-block size-1.5 rounded-full ${colors[tone]}`} aria-hidden="true" />;
}

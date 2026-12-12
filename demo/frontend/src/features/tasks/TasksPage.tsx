import { useEffect, useMemo, useState, type DragEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CalendarDays,
  CircleAlert,
  GripVertical,
  ListChecks,
  Plus,
  SearchX,
  TimerReset,
  CircleDashed,
  Eye,
  CheckCheck,
} from 'lucide-react';
import type { Task, TaskPriority, TaskStatus } from '@/types';
import { useDemo } from '@/contexts/DemoContext';
import { useI18n } from '@/i18n/useI18n';
import { useToast } from '@/contexts/ToastContext';
import { useAdminMode } from '@/hooks/useAdminMode';
import { PageHeader, StatCard } from '@/components/ui/Misc';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { SearchInput, Select } from '@/components/ui/Form';
import { EmptyState } from '@/components/ui/Table';
import { DEMO_TODAY } from '@/utils/date';
import { cn } from '@/utils/cn';
import { TaskCard } from './TaskCard';
import { TaskForm } from './TaskForm';
import { TaskDrawer } from './TaskDrawer';
import { progressForTransition } from './taskTransitions';

const statusOrder: TaskStatus[] = ['todo', 'in_progress', 'review', 'done'];
const priorities: TaskPriority[] = ['low', 'medium', 'high', 'urgent'];
const priorityOrder: Record<TaskPriority, number> = { urgent: 0, high: 1, medium: 2, low: 3 };

const statusStyles: Record<TaskStatus, { dot: string; text: string }> = {
  todo: { dot: 'bg-slate-400', text: 'text-slate-500' },
  in_progress: { dot: 'bg-sky-500', text: 'text-sky-700' },
  review: { dot: 'bg-amber-500', text: 'text-amber-700' },
  done: { dot: 'bg-brand-500', text: 'text-brand-700' },
};

export function TasksPage() {
  const { state, actions } = useDemo();
  const { t, tx, number, date } = useI18n();
  const { toast } = useToast();
  const isAdmin = useAdminMode();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [priority, setPriority] = useState<TaskPriority | 'all'>('all');
  const [assignee, setAssignee] = useState('all');
  const [formOpen, setFormOpen] = useState(false);
  const [formTask, setFormTask] = useState<Task | null>(null);
  const [formStatus, setFormStatus] = useState<TaskStatus>('todo');
  const [drawerId, setDrawerId] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<TaskStatus | null>(null);

  const scope = state.preferences.activeOrganizationId;

  useEffect(() => {
    if (searchParams.get('create') !== '1') return;
    if (isAdmin) {
      setFormTask(null);
      setFormStatus('todo');
      setFormOpen(true);
    }
    const next = new URLSearchParams(searchParams);
    next.delete('create');
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams, isAdmin]);

  const scopedTasks = useMemo(
    () => state.tasks.filter((task) => scope === 'all' || task.organizationId === scope),
    [state.tasks, scope],
  );

  const scopedEmployees = useMemo(
    () => state.employees.filter((employee) => scope === 'all' || employee.organizationId === scope),
    [state.employees, scope],
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return scopedTasks
      .filter((task) => (priority === 'all' ? true : task.priority === priority))
      .filter((task) => (assignee === 'all' ? true : task.assignedTo === assignee))
      .filter((task) => {
        if (!query) return true;
        const employee = state.employees.find((item) => item.id === task.assignedTo);
        return [task.title.ar, task.title.en, task.code, employee?.name.ar, employee?.name.en]
          .join(' ')
          .toLowerCase()
          .includes(query);
      })
      .sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority] || a.dueDate.localeCompare(b.dueDate));
  }, [scopedTasks, priority, assignee, search, state.employees]);

  const grouped = useMemo(
    () =>
      statusOrder.reduce<Record<TaskStatus, Task[]>>(
        (result, status) => {
          result[status] = filtered.filter((task) => task.status === status);
          return result;
        },
        { todo: [], in_progress: [], review: [], done: [] },
      ),
    [filtered],
  );

  const counts = useMemo(
    () => ({
      todo: scopedTasks.filter((task) => task.status === 'todo').length,
      in_progress: scopedTasks.filter((task) => task.status === 'in_progress').length,
      review: scopedTasks.filter((task) => task.status === 'review').length,
      done: scopedTasks.filter((task) => task.status === 'done').length,
      open: scopedTasks.filter((task) => task.status !== 'done').length,
      overdue: scopedTasks.filter((task) => task.status !== 'done' && task.dueDate < DEMO_TODAY).length,
    }),
    [scopedTasks],
  );

  const selectedTask = state.tasks.find((task) => task.id === drawerId) ?? null;

  const moveTask = (task: Task, status: TaskStatus) => {
    if (!isAdmin) return;
    actions.updateTask(task.id, {
      status,
      progress: progressForTransition(task.progress, status),
    });
    toast(t('tasks.moved'), `${tx(task.title)} · ${t(`status.${status}`)}`);
  };

  const openCreate = (status: TaskStatus) => {
    setFormTask(null);
    setFormStatus(status);
    setFormOpen(true);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>, status: TaskStatus) => {
    event.preventDefault();
    setDragOver(null);
    if (!isAdmin) return;
    const id = event.dataTransfer.getData('text/plain') || draggingId;
    const task = state.tasks.find((item) => item.id === id);
    if (task && task.status !== status) moveTask(task, status);
    setDraggingId(null);
  };

  return (
    <div className="page-container space-y-5">
      <PageHeader
        title={t('tasks.title')}
        subtitle={t('tasks.subtitle')}
        eyebrow={
          <>
            <Badge tone="green" dot>
              {t('app.demo')}
            </Badge>
            {counts.overdue > 0 ? (
              <Badge tone="red" dot>
                {number(counts.overdue)} {t('tasks.stats.overdue')}
              </Badge>
            ) : null}
            <span className="text-[11px] text-slate-500">
              {t('app.snapshot')} {date(DEMO_TODAY)}
            </span>
          </>
        }
        actions={
          isAdmin ? (
            <Button onClick={() => openCreate('todo')}>
              <Plus className="size-4" aria-hidden="true" />
              {t('tasks.add')}
            </Button>
          ) : (
            <Badge tone="amber" dot>
              {t('role.viewerFull')}
            </Badge>
          )
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label={t('tasks.stats.open')} value={number(counts.open)} hint={t('dashboard.openTasks')} icon={ListChecks} tone="green" />
        <StatCard label={t('tasks.stats.progress')} value={number(counts.in_progress)} hint={t('status.in_progress')} icon={TimerReset} tone="blue" />
        <StatCard label={t('tasks.stats.review')} value={number(counts.review)} hint={t('status.review')} icon={Eye} tone="amber" />
        <StatCard label={t('tasks.stats.done')} value={number(counts.done)} hint={t('status.done')} icon={CheckCheck} tone="violet" />
      </div>

      <section className="surface p-3 sm:p-4">
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-[minmax(220px,1.2fr)_180px_200px_200px]">
          <SearchInput value={search} onValueChange={setSearch} placeholder={t('tasks.searchPlaceholder')} aria-label={t('common.search')} />
          <Select value={priority} onChange={(event) => setPriority(event.target.value as TaskPriority | 'all')} aria-label={t('tasks.filter.priority')}>
            <option value="all">{t('common.allPriorities')}</option>
            {priorities.map((item) => (
              <option key={item} value={item}>
                {t(`priority.${item}`)}
              </option>
            ))}
          </Select>
          <Select value={assignee} onChange={(event) => setAssignee(event.target.value)} aria-label={t('tasks.filter.assignee')}>
            <option value="all">{t('tasks.filter.assignee')}</option>
            {scopedEmployees.map((employee) => (
              <option key={employee.id} value={employee.id}>
                {tx(employee.name)}
              </option>
            ))}
          </Select>
          <Select
            value={scope}
            onChange={(event) => actions.updatePreferences({ activeOrganizationId: event.target.value })}
            aria-label={t('common.organization')}
          >
            <option value="all">{t('common.allOrganizations')}</option>
            {state.organizations.map((org) => (
              <option key={org.id} value={org.id}>
                {tx(org.name)}
              </option>
            ))}
          </Select>
        </div>
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
          <p>
            <span className="font-semibold text-slate-700">{number(filtered.length)}</span> {t('common.results')}
            {counts.overdue > 0 ? (
              <span className="ms-2 inline-flex items-center gap-1 text-rose-600">
                <CircleAlert className="size-3" aria-hidden="true" />
                {number(counts.overdue)} {t('tasks.stats.overdue')}
              </span>
            ) : null}
          </p>
          {isAdmin ? (
            <p className="inline-flex items-center gap-1.5 text-slate-500">
              <GripVertical className="size-3.5" aria-hidden="true" />
              {t('tasks.dragHint')}
            </p>
          ) : null}
        </div>
      </section>

      {filtered.length === 0 ? (
        <section className="surface">
          <EmptyState
            icon={<SearchX className="size-5" aria-hidden="true" />}
            title={t('tasks.empty')}
            description={t('tasks.emptyHint')}
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setSearch('');
                  setPriority('all');
                  setAssignee('all');
                }}
              >
                {t('common.clear')}
              </Button>
            }
          />
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          {statusOrder.map((status) => {
            const style = statusStyles[status];
            const isOver = dragOver === status;
            return (
              <div
                key={status}
                onDragOver={
                  isAdmin
                    ? (event) => {
                        event.preventDefault();
                        event.dataTransfer.dropEffect = 'move';
                        setDragOver(status);
                      }
                    : undefined
                }
                onDragLeave={() => setDragOver((current) => (current === status ? null : current))}
                onDrop={(event) => handleDrop(event, status)}
                className={cn(
                  'flex min-w-0 flex-col rounded-2xl border bg-slate-50/60 transition-colors',
                  isOver ? 'border-brand-300 bg-brand-50/60' : 'border-line',
                )}
              >
                <div className="flex items-center gap-2 px-3 py-2.5">
                  <span className={cn('size-2 rounded-full', style.dot)} aria-hidden="true" />
                  <h2 className={cn('text-xs font-bold', style.text)}>{t(`status.${status}`)}</h2>
                  <span className="rounded-full bg-white px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-slate-500 ring-1 ring-slate-200/70">
                    {number(grouped[status].length)}
                  </span>
                  {isAdmin ? (
                    <button
                      type="button"
                      onClick={() => openCreate(status)}
                      className="ms-auto rounded-md p-1 text-slate-500 transition-colors hover:bg-white hover:text-brand-700"
                      aria-label={`${t('tasks.add')} — ${t(`status.${status}`)}`}
                    >
                      <Plus className="size-3.5" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
                <div className="flex-1 space-y-2 px-2 pb-2">
                  {grouped[status].length === 0 ? (
                    <div className="flex min-h-24 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white/50 px-3 text-center">
                      <CircleDashed className="size-4 text-slate-300" aria-hidden="true" />
                      <p className="mt-1 text-[10px] text-slate-500">{t('tasks.board.empty')}</p>
                    </div>
                  ) : (
                    grouped[status].map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        isAdmin={isAdmin}
                        onOpen={() => setDrawerId(task.id)}
                        onMove={(nextStatus) => moveTask(task, nextStatus)}
                        onDragStart={(event) => {
                          setDraggingId(task.id);
                          event.dataTransfer.setData('text/plain', task.id);
                          event.dataTransfer.effectAllowed = 'move';
                        }}
                        onDragEnd={() => {
                          setDraggingId(null);
                          setDragOver(null);
                        }}
                      />
                    ))
                  )}
                </div>
                {isAdmin ? (
                  <div className="border-t border-slate-100 px-3 py-1.5 text-[10px] text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <CalendarDays className="size-2.5" aria-hidden="true" />
                      {t('tasks.dragHint')}
                    </span>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}

      <TaskForm
        open={formOpen}
        task={formTask}
        initialStatus={formStatus}
        onClose={() => {
          setFormOpen(false);
          setFormTask(null);
        }}
      />
      <TaskDrawer
        task={selectedTask}
        onClose={() => setDrawerId(null)}
        onEdit={(task) => {
          setDrawerId(null);
          setFormTask(task);
          setFormOpen(true);
        }}
      />
    </div>
  );
}

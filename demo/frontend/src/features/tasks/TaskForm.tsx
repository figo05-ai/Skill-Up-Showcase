import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useDemo } from '@/contexts/DemoContext';
import { useI18n } from '@/i18n/useI18n';
import { useToast } from '@/contexts/ToastContext';
import { useAdminMode } from '@/hooks/useAdminMode';
import type { Task, TaskDraft, TaskPriority, TaskStatus } from '@/types';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Field, Input, Select, Textarea } from '@/components/ui/Form';
import { DEMO_TODAY, addDays } from '@/utils/date';

interface FormState {
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  assignedTo: string;
  clientId: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  progress: number;
}

const priorities: TaskPriority[] = ['low', 'medium', 'high', 'urgent'];
const statuses: TaskStatus[] = ['todo', 'in_progress', 'review', 'done'];

function progressForStatus(status: TaskStatus): number {
  switch (status) {
    case 'done':
      return 100;
    case 'review':
      return 80;
    case 'in_progress':
      return 35;
    default:
      return 0;
  }
}

export function TaskForm({
  open,
  task,
  initialStatus = 'todo',
  onClose,
}: {
  open: boolean;
  task: Task | null;
  initialStatus?: TaskStatus;
  onClose: () => void;
}) {
  const { state, actions } = useDemo();
  const { t, tx } = useI18n();
  const { toast } = useToast();
  const isAdmin = useAdminMode();
  const [form, setForm] = useState<FormState>(() => ({
    titleAr: '',
    titleEn: '',
    descriptionAr: '',
    descriptionEn: '',
    assignedTo: state.employees[0]?.id ?? '',
    clientId: '',
    priority: 'medium',
    status: initialStatus,
    dueDate: addDays(DEMO_TODAY, 7),
    progress: 0,
  }));
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});

  useEffect(() => {
    if (!open) return;
    setErrors({});
    if (task) {
      setForm({
        titleAr: task.title.ar,
        titleEn: task.title.en,
        descriptionAr: task.description.ar,
        descriptionEn: task.description.en,
        assignedTo: task.assignedTo,
        clientId: task.clientId ?? '',
        priority: task.priority,
        status: task.status,
        dueDate: task.dueDate,
        progress: task.progress,
      });
    } else {
      const defaultEmployee =
        state.employees.find(
          (employee) =>
            state.preferences.activeOrganizationId === 'all' ||
            employee.organizationId === state.preferences.activeOrganizationId,
        ) ?? state.employees[0];
      setForm({
        titleAr: '',
        titleEn: '',
        descriptionAr: '',
        descriptionEn: '',
        assignedTo: defaultEmployee?.id ?? '',
        clientId: '',
        priority: 'medium',
        status: initialStatus,
        dueDate: addDays(DEMO_TODAY, 7),
        progress: progressForStatus(initialStatus),
      });
    }
  }, [open, task, initialStatus, state.employees, state.preferences.activeOrganizationId]);

  const assignee = state.employees.find((employee) => employee.id === form.assignedTo);
  const clients = useMemo(
    () => state.clients.filter((client) => client.organizationId === assignee?.organizationId),
    [state.clients, assignee?.organizationId],
  );

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!isAdmin || !assignee) return;
    const next: Partial<Record<keyof FormState, string>> = {};
    if (!form.titleAr.trim()) next.titleAr = t('tasks.validation.title');
    if (!form.titleEn.trim()) next.titleEn = t('tasks.validation.title');
    if (!form.assignedTo) next.assignedTo = t('tasks.validation.assignee');
    if (!form.dueDate) next.dueDate = t('tasks.validation.dueDate');
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    if (task) {
      actions.updateTask(task.id, {
        title: { ar: form.titleAr.trim(), en: form.titleEn.trim() },
        description: { ar: form.descriptionAr.trim() || form.titleAr.trim(), en: form.descriptionEn.trim() || form.titleEn.trim() },
        organizationId: assignee.organizationId,
        assignedTo: form.assignedTo,
        clientId: form.clientId || null,
        priority: form.priority,
        status: form.status,
        progress: form.status === 'done' ? 100 : form.progress,
        dueDate: form.dueDate,
      });
      toast(t('tasks.saved'), form.titleAr);
    } else {
      const draft: TaskDraft = {
        title: { ar: form.titleAr.trim(), en: form.titleEn.trim() },
        description: { ar: form.descriptionAr.trim() || form.titleAr.trim(), en: form.descriptionEn.trim() || form.titleEn.trim() },
        organizationId: assignee.organizationId,
        assignedTo: form.assignedTo,
        clientId: form.clientId || null,
        priority: form.priority,
        status: form.status,
        progress: form.status === 'done' ? 100 : form.progress,
        dueDate: form.dueDate,
      };
      actions.addTask(draft);
      toast(t('tasks.added'), form.titleAr);
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={task ? t('tasks.edit') : t('tasks.add')}
      description={task ? task.code : tx(assignee?.department)}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" form="task-form">
            {task ? t('common.saveChanges') : t('tasks.add')}
          </Button>
        </>
      }
    >
      <form id="task-form" onSubmit={submit} noValidate className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={t('tasks.form.titleAr')} htmlFor="task-title-ar" required error={errors.titleAr}>
            <Input id="task-title-ar" value={form.titleAr} onChange={(event) => set('titleAr', event.target.value)} error={Boolean(errors.titleAr)} />
          </Field>
          <Field label={t('tasks.form.titleEn')} htmlFor="task-title-en" required error={errors.titleEn}>
            <Input id="task-title-en" value={form.titleEn} onChange={(event) => set('titleEn', event.target.value)} error={Boolean(errors.titleEn)} dir="ltr" className="text-start" />
          </Field>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={t('tasks.form.descriptionAr')} htmlFor="task-desc-ar">
            <Textarea id="task-desc-ar" value={form.descriptionAr} onChange={(event) => set('descriptionAr', event.target.value)} rows={3} />
          </Field>
          <Field label={t('tasks.form.descriptionEn')} htmlFor="task-desc-en">
            <Textarea id="task-desc-en" value={form.descriptionEn} onChange={(event) => set('descriptionEn', event.target.value)} rows={3} dir="ltr" className="text-start" />
          </Field>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={t('tasks.form.assignee')} htmlFor="task-assignee" required error={errors.assignedTo}>
            <Select
              id="task-assignee"
              value={form.assignedTo}
              onChange={(event) => {
                set('assignedTo', event.target.value);
                set('clientId', '');
              }}
              error={Boolean(errors.assignedTo)}
            >
              {state.organizations.map((org) => (
                <optgroup key={org.id} label={tx(org.name)}>
                  {state.employees
                    .filter((employee) => employee.organizationId === org.id)
                    .map((employee) => (
                      <option key={employee.id} value={employee.id}>
                        {tx(employee.name)} — {tx(employee.department)}
                      </option>
                    ))}
                </optgroup>
              ))}
            </Select>
          </Field>
          <Field label={t('tasks.form.client')} htmlFor="task-client" hint={t('common.optional')}>
            <Select id="task-client" value={form.clientId} onChange={(event) => set('clientId', event.target.value)}>
              <option value="">{t('tasks.details.noClient')}</option>
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {tx(client.name)}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t('tasks.form.priority')} htmlFor="task-priority">
            <Select id="task-priority" value={form.priority} onChange={(event) => set('priority', event.target.value as TaskPriority)}>
              {priorities.map((priority) => (
                <option key={priority} value={priority}>
                  {t(`priority.${priority}`)}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t('tasks.form.status')} htmlFor="task-status">
            <Select
              id="task-status"
              value={form.status}
              onChange={(event) => {
                const status = event.target.value as TaskStatus;
                setForm((current) => ({ ...current, status, progress: progressForStatus(status) }));
              }}
            >
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {t(`status.${status}`)}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t('tasks.form.dueDate')} htmlFor="task-due" required error={errors.dueDate}>
            <Input id="task-due" type="date" value={form.dueDate} onChange={(event) => set('dueDate', event.target.value)} error={Boolean(errors.dueDate)} />
          </Field>
          <Field label={`${t('tasks.form.progress')} — ${form.progress}%`} htmlFor="task-progress">
            <input
              id="task-progress"
              type="range"
              min={0}
              max={100}
              step={5}
              value={form.progress}
              onChange={(event) => set('progress', Number(event.target.value))}
              className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-brand-600"
            />
          </Field>
        </div>
      </form>
    </Modal>
  );
}

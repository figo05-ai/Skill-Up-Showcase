import { useMemo } from 'react';
import { BriefcaseBusiness, CalendarDays, Handshake, ListChecks, Mail, MapPin, Phone } from 'lucide-react';
import type { Client } from '@/types';
import { useDemo } from '@/contexts/DemoContext';
import { useI18n } from '@/i18n/useI18n';
import { useAdminMode } from '@/hooks/useAdminMode';
import { Drawer } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { DetailGrid } from '@/components/ui/Misc';
import { ClientStatusBadge, PriorityBadge, TaskStatusBadge } from '@/components/shared/StatusBadge';
import { DEMO_TODAY } from '@/utils/date';

export function ClientDrawer({
  client,
  onClose,
  onEdit,
}: {
  client: Client | null;
  onClose: () => void;
  onEdit: (client: Client) => void;
}) {
  const { state } = useDemo();
  const { t, tx, number, date } = useI18n();
  const isAdmin = useAdminMode();

  const data = useMemo(() => {
    if (!client) return null;
    const tasks = state.tasks
      .filter((task) => task.clientId === client.id)
      .sort((a, b) => b.dueDate.localeCompare(a.dueDate));
    const organization = state.organizations.find((org) => org.id === client.organizationId);
    return {
      tasks,
      openTasks: tasks.filter((task) => task.status !== 'done').length,
      organization,
    };
  }, [client, state]);

  return (
    <Drawer
      open={Boolean(client)}
      onClose={onClose}
      title={client ? tx(client.name) : t('clients.title')}
      subtitle={client ? `${tx(client.city)} · ${client.crNumber}` : undefined}
      width="lg"
      footer={
        client ? (
          <>
            <Button variant="secondary" onClick={onClose}>
              {t('common.close')}
            </Button>
            {isAdmin ? <Button onClick={() => onEdit(client)}>{t('clients.edit')}</Button> : null}
          </>
        ) : null
      }
    >
      {client && data ? (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-100 bg-gradient-to-br from-brand-50/60 via-white to-white p-4">
            <div className="flex items-start gap-3">
              <span className="inline-flex size-12 items-center justify-center rounded-xl bg-white text-sm font-bold text-brand-700 shadow-sm ring-1 ring-brand-100">
                {client.name.en.slice(0, 2).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-bold text-ink">{tx(client.name)}</h3>
                  <ClientStatusBadge status={client.status} />
                </div>
                <p className="mt-1 text-xs text-slate-500">{tx(client.industry)} · {tx(data.organization?.name)}</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-3 divide-x divide-slate-200/70 rtl:divide-x-reverse">
              <div className="px-2 text-center">
                <p className="text-lg font-bold tabular-nums text-ink">{number(client.workforceSize)}</p>
                <p className="text-[10px] text-slate-500">{t('clients.card.workforce')}</p>
              </div>
              <div className="px-2 text-center">
                <p className="text-lg font-bold tabular-nums text-ink">{number(data.openTasks)}</p>
                <p className="text-[10px] text-slate-500">{t('tasks.stats.open')}</p>
              </div>
              <div className="px-2 text-center">
                <p className="text-lg font-bold tabular-nums text-ink">{number(data.tasks.length)}</p>
                <p className="text-[10px] text-slate-500">{t('clients.card.tasks')}</p>
              </div>
            </div>
          </div>

          <section>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
              {t('clients.details.company')}
            </h4>
            <DetailGrid
              items={[
                { label: t('clients.details.org'), value: tx(data.organization?.name) },
                { label: t('clients.details.industry'), value: tx(client.industry) },
                { label: t('clients.details.cr'), value: <span className="tabular-nums">{client.crNumber}</span> },
                { label: t('clients.details.laborOffice'), value: client.laborOfficeId },
                { label: t('clients.details.joined'), value: date(client.joinedAt) },
                { label: t('clients.details.workforce'), value: number(client.workforceSize) },
                { label: t('common.address'), value: tx(client.address), wide: true },
              ]}
            />
          </section>

          <section className="border-t border-slate-100 pt-5">
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
              {t('clients.details.contact')}
            </h4>
            <div className="rounded-xl border border-line p-4">
              <p className="text-sm font-semibold text-ink">{tx(client.contactName)}</p>
              <div className="mt-2 space-y-1.5 text-xs text-slate-500">
                <p className="flex items-center gap-2"><Mail className="size-3.5 text-slate-500" aria-hidden="true" /><span dir="ltr">{client.email}</span></p>
                <p className="flex items-center gap-2"><Phone className="size-3.5 text-slate-500" aria-hidden="true" /><span dir="ltr">{client.phone}</span></p>
                <p className="flex items-center gap-2"><MapPin className="size-3.5 text-slate-500" aria-hidden="true" />{tx(client.city)}</p>
              </div>
            </div>
          </section>

          <section className="border-t border-slate-100 pt-5">
            <div className="mb-3 flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {t('clients.details.tasks')}
              </h4>
              <Badge tone="slate">
                <CalendarDays className="size-3" aria-hidden="true" />
                {t('app.snapshot')} {date(DEMO_TODAY, false)}
              </Badge>
            </div>
            {data.tasks.length === 0 ? (
              <p className="rounded-lg border border-dashed border-slate-200 px-3 py-6 text-center text-xs text-slate-500">
                {t('clients.details.noTasks')}
              </p>
            ) : (
              <ul className="space-y-2">
                {data.tasks.slice(0, 5).map((task) => (
                  <li key={task.id} className="rounded-lg border border-slate-100 px-3 py-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <p className="min-w-0 flex-1 truncate text-xs font-semibold text-slate-700">{tx(task.title)}</p>
                      <TaskStatusBadge status={task.status} />
                    </div>
                    <div className="mt-1.5 flex items-center gap-2 text-[10px] text-slate-500">
                      <PriorityBadge priority={task.priority} />
                      <span>{task.code}</span>
                      <span>·</span>
                      <span>{date(task.dueDate)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <div className="grid grid-cols-3 gap-2">
            <MiniInfo icon={Handshake} label={t('clients.details.org')} value={data.organization?.shortName ?? ''} />
            <MiniInfo icon={ListChecks} label={t('clients.card.tasks')} value={number(data.tasks.length)} />
            <MiniInfo icon={BriefcaseBusiness} label={t('clients.details.workforce')} value={number(client.workforceSize)} />
          </div>
        </div>
      ) : null}
    </Drawer>
  );
}

function MiniInfo({ icon: Icon, label, value }: { icon: typeof Handshake; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-slate-100 px-2.5 py-2">
      <Icon className="size-3.5 text-slate-500" aria-hidden="true" />
      <div className="min-w-0">
        <p className="truncate text-[10px] text-slate-500">{label}</p>
        <p className="truncate text-[11px] font-semibold text-slate-600">{value}</p>
      </div>
    </div>
  );
}

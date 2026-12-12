import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Building2,
  Handshake,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  SearchX,
  Users,
} from 'lucide-react';
import { useDemo } from '@/contexts/DemoContext';
import { useI18n } from '@/i18n/useI18n';
import { useAdminMode } from '@/hooks/useAdminMode';
import type { Client } from '@/types';
import { PageHeader, StatCard } from '@/components/ui/Misc';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { SearchInput, Select } from '@/components/ui/Form';
import { EmptyState } from '@/components/ui/Table';
import { Avatar } from '@/components/ui/Avatar';
import { ClientStatusBadge } from '@/components/shared/StatusBadge';
import { ClientForm } from './ClientForm';
import { ClientDrawer } from './ClientDrawer';

type Sort = 'name' | 'workforce';

export function ClientsPage() {
  const { state, actions } = useDemo();
  const { t, tx, language, number } = useI18n();
  const isAdmin = useAdminMode();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [city, setCity] = useState('all');
  const [sort, setSort] = useState<Sort>('name');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Client | null>(null);
  const [selected, setSelected] = useState<Client | null>(null);

  const scope = state.preferences.activeOrganizationId;

  const scoped = useMemo(
    () => state.clients.filter((client) => scope === 'all' || client.organizationId === scope),
    [state.clients, scope],
  );

  const cities = useMemo(() => {
    const map = new Map<string, Client['city']>();
    scoped.forEach((client) => map.set(client.city.en, client.city));
    return [...map.values()].sort((a, b) => tx(a).localeCompare(tx(b), language));
  }, [scoped, language, tx]);

  const clients = useMemo(() => {
    const query = search.trim().toLowerCase();
    return scoped
      .filter((client) => status === 'all' || client.status === status)
      .filter((client) => city === 'all' || client.city.en === city)
      .filter((client) => {
        if (!query) return true;
        return [client.name.ar, client.name.en, client.contactName.ar, client.contactName.en, client.crNumber]
          .join(' ')
          .toLowerCase()
          .includes(query);
      })
      .sort((a, b) =>
        sort === 'workforce'
          ? b.workforceSize - a.workforceSize
          : tx(a.name).localeCompare(tx(b.name), language),
      );
  }, [scoped, search, status, city, sort, language, tx]);

  const openTasks = (clientId: string) =>
    state.tasks.filter((task) => task.clientId === clientId && task.status !== 'done').length;

  return (
    <div className="page-container space-y-5">
      <PageHeader
        title={t('clients.title')}
        subtitle={t('clients.subtitle')}
        actions={
          isAdmin ? (
            <Button
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              <Plus className="size-4" aria-hidden="true" />
              {t('clients.add')}
            </Button>
          ) : (
            <Badge tone="amber" dot>
              {t('role.viewerFull')}
            </Badge>
          )
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label={t('clients.stats.total')} value={number(scoped.length)} hint={t('common.allOrganizations')} icon={Handshake} tone="green" />
        <StatCard label={t('clients.stats.active')} value={number(scoped.filter((client) => client.status === 'active').length)} hint={t('common.active')} icon={Building2} tone="blue" />
        <StatCard label={t('clients.stats.workforce')} value={number(scoped.reduce((sum, client) => sum + client.workforceSize, 0))} hint={t('clients.card.workforce')} icon={Users} tone="violet" />
        <StatCard label={t('clients.stats.openTasks')} value={number(scoped.reduce((sum, client) => sum + openTasks(client.id), 0))} hint={t('tasks.stats.open')} icon={ArrowUpRight} tone="amber" />
      </div>

      <section className="surface p-3 sm:p-4">
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 xl:grid-cols-[minmax(220px,1.2fr)_160px_160px_160px_180px]">
          <SearchInput value={search} onValueChange={setSearch} placeholder={t('clients.searchPlaceholder')} aria-label={t('common.search')} />
          <Select value={status} onChange={(event) => setStatus(event.target.value as typeof status)} aria-label={t('common.status')}>
            <option value="all">{t('common.allStatuses')}</option>
            <option value="active">{t('common.active')}</option>
            <option value="inactive">{t('common.inactive')}</option>
          </Select>
          <Select value={city} onChange={(event) => setCity(event.target.value)} aria-label={t('common.city')}>
            <option value="all">{t('clients.filter.city')}</option>
            {cities.map((item) => (
              <option key={item.en} value={item.en}>
                {tx(item)}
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
          <Select value={sort} onChange={(event) => setSort(event.target.value as Sort)} aria-label={t('common.filter')}>
            <option value="name">{t('employees.sort.name')}</option>
            <option value="workforce">{t('clients.stats.workforce')}</option>
          </Select>
        </div>
        <div className="mt-2.5 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
          <span className="font-semibold text-slate-700">{number(clients.length)}</span> {t('common.results')}
        </div>
      </section>

      {clients.length === 0 ? (
        <section className="surface">
          <EmptyState
            icon={<SearchX className="size-5" aria-hidden="true" />}
            title={t('clients.empty')}
            description={t('clients.emptyHint')}
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setSearch('');
                  setStatus('all');
                  setCity('all');
                }}
              >
                {t('common.clear')}
              </Button>
            }
          />
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {clients.map((client) => {
            const tasks = openTasks(client.id);
            const organization = state.organizations.find((org) => org.id === client.organizationId);
            return (
              <article key={client.id} className="surface flex flex-col p-4 transition-shadow hover:shadow-[0_10px_30px_-22px_rgba(17,34,47,0.32)]">
                <div className="flex items-start gap-3">
                  <Avatar name={tx(client.name)} tone={client.accent} size="md" square />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="truncate text-sm font-bold text-ink">{tx(client.name)}</h2>
                      <ClientStatusBadge status={client.status} />
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-slate-500">{tx(client.industry)}</p>
                    <p className="mt-1 flex items-center gap-1 text-[10px] text-slate-500">
                      <MapPin className="size-3" aria-hidden="true" />
                      {tx(client.city)} · {organization?.shortName}
                    </p>
                  </div>
                </div>

                <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50/50 px-3 py-2.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{t('clients.card.contact')}</p>
                  <p className="mt-0.5 truncate text-xs font-semibold text-slate-700">{tx(client.contactName)}</p>
                  <div className="mt-1 flex items-center gap-3 text-[10px] text-slate-500">
                    <span className="inline-flex min-w-0 items-center gap-1 truncate" dir="ltr">
                      <Mail className="size-3 shrink-0" aria-hidden="true" />
                      {client.email}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1" dir="ltr">
                      <Phone className="size-3" aria-hidden="true" />
                      {client.phone}
                    </span>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2">
                  <div className="rounded-lg bg-brand-50/50 px-2 py-1.5 text-center">
                    <p className="text-sm font-bold tabular-nums text-brand-800">{number(client.workforceSize)}</p>
                    <p className="text-[10px] text-brand-800">{t('clients.card.workforce')}</p>
                  </div>
                  <div className="rounded-lg bg-slate-50 px-2 py-1.5 text-center">
                    <p className="text-sm font-bold tabular-nums text-slate-700">{number(tasks)}</p>
                    <p className="text-[10px] text-slate-500">{t('clients.card.tasks')}</p>
                  </div>
                  <div className="rounded-lg bg-slate-50 px-2 py-1.5 text-center">
                    <p className="text-sm font-bold tabular-nums text-slate-700">{number(state.tasks.filter((task) => task.clientId === client.id).length)}</p>
                    <p className="text-[10px] text-slate-500">{t('common.total')}</p>
                  </div>
                </div>

                <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-[10px] text-slate-500">{t('organizations.cr')}: <span className="tabular-nums">{client.crNumber}</span></span>
                  <div className="flex items-center gap-1">
                    {isAdmin ? (
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(client);
                          setFormOpen(true);
                        }}
                        className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
                        aria-label={`${t('common.edit')} ${tx(client.name)}`}
                      >
                        <Pencil className="size-4" aria-hidden="true" />
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => setSelected(client)}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2.5 text-[11px] font-semibold text-slate-600 transition-colors hover:border-brand-200 hover:bg-brand-50 hover:text-brand-800"
                    >
                      {t('clients.card.view')}
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ClientForm
        open={formOpen}
        client={editing}
        defaultOrganizationId={scope}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
      />
      <ClientDrawer
        client={selected}
        onClose={() => setSelected(null)}
        onEdit={(client) => {
          setSelected(null);
          setEditing(client);
          setFormOpen(true);
        }}
      />
    </div>
  );
}

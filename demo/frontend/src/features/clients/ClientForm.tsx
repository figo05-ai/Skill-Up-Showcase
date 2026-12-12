import { useEffect, useState, type FormEvent } from 'react';
import { useDemo } from '@/contexts/DemoContext';
import { useI18n } from '@/i18n/useI18n';
import { useToast } from '@/contexts/ToastContext';
import { useAdminMode } from '@/hooks/useAdminMode';
import type { AvatarTone, Client, ClientDraft } from '@/types';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Field, Input, Select } from '@/components/ui/Form';
import { DEMO_TODAY } from '@/utils/date';

const tones: AvatarTone[] = ['emerald', 'teal', 'blue', 'indigo', 'violet', 'amber', 'rose', 'slate'];

interface FormState {
  nameAr: string;
  nameEn: string;
  organizationId: string;
  industryAr: string;
  industryEn: string;
  cityAr: string;
  cityEn: string;
  addressAr: string;
  addressEn: string;
  contactAr: string;
  contactEn: string;
  email: string;
  phone: string;
  crNumber: string;
  laborOfficeId: string;
  workforceSize: string;
  status: 'active' | 'inactive';
  joinedAt: string;
}

const empty = (organizationId: string): FormState => ({
  nameAr: '',
  nameEn: '',
  organizationId,
  industryAr: '',
  industryEn: '',
  cityAr: '',
  cityEn: '',
  addressAr: '',
  addressEn: '',
  contactAr: '',
  contactEn: '',
  email: '',
  phone: '',
  crNumber: '',
  laborOfficeId: '',
  workforceSize: '10',
  status: 'active',
  joinedAt: DEMO_TODAY,
});

export function ClientForm({
  open,
  client,
  defaultOrganizationId,
  onClose,
}: {
  open: boolean;
  client: Client | null;
  defaultOrganizationId: string;
  onClose: () => void;
}) {
  const { state, actions } = useDemo();
  const { t, tx } = useI18n();
  const { toast } = useToast();
  const isAdmin = useAdminMode();
  const [form, setForm] = useState<FormState>(() => empty(state.organizations[0]!.id));
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});

  useEffect(() => {
    if (!open) return;
    setErrors({});
    if (client) {
      setForm({
        nameAr: client.name.ar,
        nameEn: client.name.en,
        organizationId: client.organizationId,
        industryAr: client.industry.ar,
        industryEn: client.industry.en,
        cityAr: client.city.ar,
        cityEn: client.city.en,
        addressAr: client.address.ar,
        addressEn: client.address.en,
        contactAr: client.contactName.ar,
        contactEn: client.contactName.en,
        email: client.email,
        phone: client.phone,
        crNumber: client.crNumber,
        laborOfficeId: client.laborOfficeId,
        workforceSize: String(client.workforceSize),
        status: client.status,
        joinedAt: client.joinedAt,
      });
    } else {
      setForm(
        empty(
          defaultOrganizationId === 'all'
            ? state.organizations[0]!.id
            : defaultOrganizationId,
        ),
      );
    }
  }, [open, client, defaultOrganizationId, state.organizations]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!isAdmin) return;
    const next: Partial<Record<keyof FormState, string>> = {};
    if (!form.nameAr.trim()) next.nameAr = t('common.required');
    if (!form.nameEn.trim()) next.nameEn = t('common.required');
    if (!form.contactAr.trim()) next.contactAr = t('common.required');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = t('employees.validation.email');
    if (form.phone.replace(/\D/g, '').length < 9) next.phone = t('employees.validation.phone');
    if (!form.crNumber.trim()) next.crNumber = t('common.required');
    if (!Number.isFinite(Number(form.workforceSize)) || Number(form.workforceSize) < 0) next.workforceSize = t('common.required');
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const draft: ClientDraft = {
      name: { ar: form.nameAr.trim(), en: form.nameEn.trim() },
      organizationId: form.organizationId,
      industry: {
        ar: form.industryAr.trim() || form.nameAr.trim(),
        en: form.industryEn.trim() || form.nameEn.trim(),
      },
      city: { ar: form.cityAr.trim(), en: form.cityEn.trim() },
      address: { ar: form.addressAr.trim(), en: form.addressEn.trim() },
      contactName: { ar: form.contactAr.trim(), en: form.contactEn.trim() || form.contactAr.trim() },
      email: form.email,
      phone: form.phone,
      crNumber: form.crNumber,
      laborOfficeId: form.laborOfficeId,
      workforceSize: Number(form.workforceSize),
      status: form.status,
      joinedAt: form.joinedAt,
      accent: client?.accent ?? tones[state.clients.length % tones.length]!,
    };
    if (client) {
      actions.updateClient(client.id, draft);
      toast(t('clients.saved'), form.nameAr);
    } else {
      actions.addClient(draft);
      toast(t('clients.added'), form.nameAr);
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={client ? t('clients.edit') : t('clients.add')}
      description={client ? client.crNumber : tx(state.organizations.find((org) => org.id === form.organizationId)?.name)}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" form="client-form">
            {client ? t('common.saveChanges') : t('clients.add')}
          </Button>
        </>
      }
    >
      <form id="client-form" onSubmit={submit} noValidate className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={t('clients.form.nameAr')} htmlFor="client-name-ar" required error={errors.nameAr}>
            <Input id="client-name-ar" value={form.nameAr} onChange={(event) => set('nameAr', event.target.value)} error={Boolean(errors.nameAr)} />
          </Field>
          <Field label={t('clients.form.nameEn')} htmlFor="client-name-en" required error={errors.nameEn}>
            <Input id="client-name-en" value={form.nameEn} onChange={(event) => set('nameEn', event.target.value)} error={Boolean(errors.nameEn)} dir="ltr" className="text-start" />
          </Field>
          <Field label={t('clients.form.organization')} htmlFor="client-org">
            <Select id="client-org" value={form.organizationId} onChange={(event) => set('organizationId', event.target.value)}>
              {state.organizations.map((org) => (
                <option key={org.id} value={org.id}>
                  {tx(org.name)}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={t('clients.form.status')} htmlFor="client-status">
            <Select id="client-status" value={form.status} onChange={(event) => set('status', event.target.value as FormState['status'])}>
              <option value="active">{t('common.active')}</option>
              <option value="inactive">{t('common.inactive')}</option>
            </Select>
          </Field>
          <Field label={t('clients.form.industryAr')} htmlFor="client-industry-ar">
            <Input id="client-industry-ar" value={form.industryAr} onChange={(event) => set('industryAr', event.target.value)} />
          </Field>
          <Field label={t('clients.form.industryEn')} htmlFor="client-industry-en">
            <Input id="client-industry-en" value={form.industryEn} onChange={(event) => set('industryEn', event.target.value)} dir="ltr" className="text-start" />
          </Field>
          <Field label={t('clients.form.cityAr')} htmlFor="client-city-ar">
            <Input id="client-city-ar" value={form.cityAr} onChange={(event) => set('cityAr', event.target.value)} />
          </Field>
          <Field label={t('clients.form.cityEn')} htmlFor="client-city-en">
            <Input id="client-city-en" value={form.cityEn} onChange={(event) => set('cityEn', event.target.value)} dir="ltr" className="text-start" />
          </Field>
          <Field label={t('clients.form.contactAr')} htmlFor="client-contact-ar" required error={errors.contactAr}>
            <Input id="client-contact-ar" value={form.contactAr} onChange={(event) => set('contactAr', event.target.value)} error={Boolean(errors.contactAr)} />
          </Field>
          <Field label={t('clients.form.contactEn')} htmlFor="client-contact-en">
            <Input id="client-contact-en" value={form.contactEn} onChange={(event) => set('contactEn', event.target.value)} dir="ltr" className="text-start" />
          </Field>
          <Field label={t('clients.form.email')} htmlFor="client-email" required error={errors.email}>
            <Input id="client-email" type="email" value={form.email} onChange={(event) => set('email', event.target.value)} error={Boolean(errors.email)} dir="ltr" className="text-start" />
          </Field>
          <Field label={t('clients.form.phone')} htmlFor="client-phone" required error={errors.phone}>
            <Input id="client-phone" value={form.phone} onChange={(event) => set('phone', event.target.value)} error={Boolean(errors.phone)} dir="ltr" className="text-start" />
          </Field>
          <Field label={t('clients.form.cr')} htmlFor="client-cr" required error={errors.crNumber}>
            <Input id="client-cr" value={form.crNumber} onChange={(event) => set('crNumber', event.target.value)} error={Boolean(errors.crNumber)} dir="ltr" className="text-start tabular-nums" />
          </Field>
          <Field label={t('clients.form.laborOffice')} htmlFor="client-labor">
            <Input id="client-labor" value={form.laborOfficeId} onChange={(event) => set('laborOfficeId', event.target.value)} dir="ltr" className="text-start" />
          </Field>
          <Field label={t('clients.form.workforce')} htmlFor="client-workforce" error={errors.workforceSize}>
            <Input id="client-workforce" type="number" min={0} max={9999} value={form.workforceSize} onChange={(event) => set('workforceSize', event.target.value)} error={Boolean(errors.workforceSize)} className="tabular-nums" />
          </Field>
          <Field label={t('clients.form.joinedAt')} htmlFor="client-joined">
            <Input id="client-joined" type="date" value={form.joinedAt} max={DEMO_TODAY} onChange={(event) => set('joinedAt', event.target.value)} />
          </Field>
          <Field label={t('clients.form.addressAr')} htmlFor="client-address-ar" className="sm:col-span-2">
            <Input id="client-address-ar" value={form.addressAr} onChange={(event) => set('addressAr', event.target.value)} />
          </Field>
          <Field label={t('clients.form.addressEn')} htmlFor="client-address-en" className="sm:col-span-2">
            <Input id="client-address-en" value={form.addressEn} onChange={(event) => set('addressEn', event.target.value)} dir="ltr" className="text-start" />
          </Field>
        </div>
      </form>
    </Modal>
  );
}

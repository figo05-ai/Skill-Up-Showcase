import { useEffect, useState, type FormEvent } from 'react';
import { useDemo } from '@/contexts/DemoContext';
import { useI18n } from '@/i18n/useI18n';
import { useToast } from '@/contexts/ToastContext';
import { useAdminMode } from '@/hooks/useAdminMode';
import type { Organization, OrganizationDraft } from '@/types';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Field, Input, Select } from '@/components/ui/Form';

interface FormState {
  nameAr: string;
  nameEn: string;
  shortName: string;
  legalNameAr: string;
  legalNameEn: string;
  industryAr: string;
  industryEn: string;
  cityAr: string;
  cityEn: string;
  addressAr: string;
  addressEn: string;
  managerAr: string;
  managerEn: string;
  email: string;
  phone: string;
  crNumber: string;
  laborOfficeId: string;
  foundedAt: string;
  status: 'active' | 'inactive';
}

const empty: FormState = {
  nameAr: '',
  nameEn: '',
  shortName: '',
  legalNameAr: '',
  legalNameEn: '',
  industryAr: '',
  industryEn: '',
  cityAr: '',
  cityEn: '',
  addressAr: '',
  addressEn: '',
  managerAr: '',
  managerEn: '',
  email: '',
  phone: '',
  crNumber: '',
  laborOfficeId: '',
  foundedAt: '2024-01-01',
  status: 'active',
};

export function OrganizationForm({
  open,
  organization,
  onClose,
}: {
  open: boolean;
  organization: Organization | null;
  onClose: () => void;
}) {
  const { actions } = useDemo();
  const { t } = useI18n();
  const { toast } = useToast();
  const isAdmin = useAdminMode();
  const [form, setForm] = useState<FormState>(empty);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});

  useEffect(() => {
    if (!open) return;
    setErrors({});
    if (!organization) {
      setForm(empty);
      return;
    }
    setForm({
      nameAr: organization.name.ar,
      nameEn: organization.name.en,
      shortName: organization.shortName,
      legalNameAr: organization.legalName.ar,
      legalNameEn: organization.legalName.en,
      industryAr: organization.industry.ar,
      industryEn: organization.industry.en,
      cityAr: organization.city.ar,
      cityEn: organization.city.en,
      addressAr: organization.address.ar,
      addressEn: organization.address.en,
      managerAr: organization.managerName.ar,
      managerEn: organization.managerName.en,
      email: organization.email,
      phone: organization.phone,
      crNumber: organization.crNumber,
      laborOfficeId: organization.laborOfficeId,
      foundedAt: organization.foundedAt,
      status: organization.status,
    });
  }, [open, organization]);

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
    if (!form.shortName.trim()) next.shortName = t('common.required');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = t('employees.validation.email');
    if (form.phone.replace(/\D/g, '').length < 9) next.phone = t('employees.validation.phone');
    if (!form.crNumber.trim()) next.crNumber = t('common.required');
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const draft: OrganizationDraft = {
      name: { ar: form.nameAr, en: form.nameEn },
      legalName: { ar: form.legalNameAr || form.nameAr, en: form.legalNameEn || form.nameEn },
      shortName: form.shortName,
      industry: { ar: form.industryAr || form.nameAr, en: form.industryEn || form.nameEn },
      city: { ar: form.cityAr, en: form.cityEn },
      address: { ar: form.addressAr, en: form.addressEn },
      managerName: { ar: form.managerAr, en: form.managerEn },
      email: form.email,
      phone: form.phone,
      crNumber: form.crNumber,
      laborOfficeId: form.laborOfficeId,
      foundedAt: form.foundedAt,
      status: form.status,
      accent: organization?.accent ?? 'emerald',
    };
    if (organization) {
      actions.updateOrganization(organization.id, draft);
      toast(t('organizations.saved'), form.nameAr);
    } else {
      actions.addOrganization(draft);
      toast(t('organizations.added'), form.nameAr);
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={organization ? t('organizations.edit') : t('organizations.add')}
      description={organization ? organization.shortName : undefined}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" form="organization-form">
            {organization ? t('common.saveChanges') : t('organizations.add')}
          </Button>
        </>
      }
    >
      <form id="organization-form" onSubmit={submit} noValidate className="space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={t('organizations.form.nameAr')} htmlFor="org-name-ar" required error={errors.nameAr}>
            <Input id="org-name-ar" value={form.nameAr} onChange={(event) => set('nameAr', event.target.value)} error={Boolean(errors.nameAr)} />
          </Field>
          <Field label={t('organizations.form.nameEn')} htmlFor="org-name-en" required error={errors.nameEn}>
            <Input id="org-name-en" value={form.nameEn} onChange={(event) => set('nameEn', event.target.value)} error={Boolean(errors.nameEn)} dir="ltr" className="text-start" />
          </Field>
          <Field label={t('organizations.form.shortName')} htmlFor="org-short" required error={errors.shortName}>
            <Input id="org-short" value={form.shortName} onChange={(event) => set('shortName', event.target.value.toUpperCase().slice(0, 6))} error={Boolean(errors.shortName)} dir="ltr" className="text-start" />
          </Field>
          <Field label={t('organizations.form.industryAr')} htmlFor="org-industry-ar">
            <Input id="org-industry-ar" value={form.industryAr} onChange={(event) => set('industryAr', event.target.value)} />
          </Field>
          <Field label={t('organizations.form.industryEn')} htmlFor="org-industry-en">
            <Input id="org-industry-en" value={form.industryEn} onChange={(event) => set('industryEn', event.target.value)} dir="ltr" className="text-start" />
          </Field>
          <Field label={t('organizations.form.cityAr')} htmlFor="org-city-ar">
            <Input id="org-city-ar" value={form.cityAr} onChange={(event) => set('cityAr', event.target.value)} />
          </Field>
          <Field label={t('organizations.form.cityEn')} htmlFor="org-city-en">
            <Input id="org-city-en" value={form.cityEn} onChange={(event) => set('cityEn', event.target.value)} dir="ltr" className="text-start" />
          </Field>
          <Field label={t('organizations.manager')} htmlFor="org-manager-ar">
            <Input id="org-manager-ar" value={form.managerAr} onChange={(event) => set('managerAr', event.target.value)} />
          </Field>
          <Field label={t('organizations.form.managerEn')} htmlFor="org-manager-en">
            <Input id="org-manager-en" value={form.managerEn} onChange={(event) => set('managerEn', event.target.value)} dir="ltr" className="text-start" />
          </Field>
          <Field label={t('organizations.form.email')} htmlFor="org-email" required error={errors.email}>
            <Input id="org-email" type="email" value={form.email} onChange={(event) => set('email', event.target.value)} error={Boolean(errors.email)} dir="ltr" className="text-start" />
          </Field>
          <Field label={t('organizations.form.phone')} htmlFor="org-phone" required error={errors.phone}>
            <Input id="org-phone" value={form.phone} onChange={(event) => set('phone', event.target.value)} error={Boolean(errors.phone)} dir="ltr" className="text-start" />
          </Field>
          <Field label={t('organizations.form.cr')} htmlFor="org-cr" required error={errors.crNumber}>
            <Input id="org-cr" value={form.crNumber} onChange={(event) => set('crNumber', event.target.value)} error={Boolean(errors.crNumber)} dir="ltr" className="text-start tabular-nums" />
          </Field>
          <Field label={t('organizations.form.laborOffice')} htmlFor="org-labor">
            <Input id="org-labor" value={form.laborOfficeId} onChange={(event) => set('laborOfficeId', event.target.value)} dir="ltr" className="text-start" />
          </Field>
          <Field label={t('organizations.form.founded')} htmlFor="org-founded">
            <Input id="org-founded" type="date" value={form.foundedAt} onChange={(event) => set('foundedAt', event.target.value)} />
          </Field>
          <Field label={t('common.status')} htmlFor="org-status">
            <Select id="org-status" value={form.status} onChange={(event) => set('status', event.target.value as FormState['status'])}>
              <option value="active">{t('common.active')}</option>
              <option value="inactive">{t('common.inactive')}</option>
            </Select>
          </Field>
          <Field label={t('organizations.form.addressAr')} htmlFor="org-address-ar" className="sm:col-span-2">
            <Input id="org-address-ar" value={form.addressAr} onChange={(event) => set('addressAr', event.target.value)} />
          </Field>
          <Field label={t('organizations.form.addressEn')} htmlFor="org-address-en" className="sm:col-span-2">
            <Input id="org-address-en" value={form.addressEn} onChange={(event) => set('addressEn', event.target.value)} dir="ltr" className="text-start" />
          </Field>
        </div>
      </form>
    </Modal>
  );
}

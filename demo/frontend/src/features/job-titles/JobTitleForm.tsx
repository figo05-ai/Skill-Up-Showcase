import { useEffect, useState, type FormEvent } from 'react';
import { useDemo } from '@/contexts/DemoContext';
import { useI18n } from '@/i18n/useI18n';
import { useToast } from '@/contexts/ToastContext';
import { useAdminMode } from '@/hooks/useAdminMode';
import type { EmployeeLevel, JobTitle, JobTitleDraft } from '@/types';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Field, Input, Select, Textarea } from '@/components/ui/Form';

interface FormState {
  titleAr: string;
  titleEn: string;
  departmentAr: string;
  departmentEn: string;
  level: EmployeeLevel;
  dutiesAr: string;
  dutiesEn: string;
}

const empty: FormState = {
  titleAr: '',
  titleEn: '',
  departmentAr: '',
  departmentEn: '',
  level: 'mid',
  dutiesAr: '',
  dutiesEn: '',
};

export function JobTitleForm({
  open,
  jobTitle,
  onClose,
}: {
  open: boolean;
  jobTitle: JobTitle | null;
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
    if (!jobTitle) {
      setForm(empty);
      return;
    }
    setForm({
      titleAr: jobTitle.title.ar,
      titleEn: jobTitle.title.en,
      departmentAr: jobTitle.department.ar,
      departmentEn: jobTitle.department.en,
      level: jobTitle.level,
      dutiesAr: jobTitle.defaultDuties.map((duty) => duty.ar).join('\n'),
      dutiesEn: jobTitle.defaultDuties.map((duty) => duty.en).join('\n'),
    });
  }, [open, jobTitle]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!isAdmin) return;
    const next: Partial<Record<keyof FormState, string>> = {};
    if (!form.titleAr.trim()) next.titleAr = t('common.required');
    if (!form.titleEn.trim()) next.titleEn = t('common.required');
    if (!form.departmentAr.trim()) next.departmentAr = t('common.required');
    if (!form.departmentEn.trim()) next.departmentEn = t('common.required');
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    const dutiesAr = form.dutiesAr.split('\n').map((item) => item.trim()).filter(Boolean);
    const dutiesEn = form.dutiesEn.split('\n').map((item) => item.trim()).filter(Boolean);
    const max = Math.max(dutiesAr.length, dutiesEn.length);
    const draft: JobTitleDraft = {
      title: { ar: form.titleAr.trim(), en: form.titleEn.trim() },
      department: { ar: form.departmentAr.trim(), en: form.departmentEn.trim() },
      level: form.level,
      defaultDuties: Array.from({ length: max }, (_, index) => ({
        ar: dutiesAr[index] ?? '',
        en: dutiesEn[index] ?? '',
      })).filter((duty) => duty.ar || duty.en),
    };
    if (jobTitle) {
      actions.updateJobTitle(jobTitle.id, draft);
      toast(t('jobTitles.saved'), form.titleAr);
    } else {
      actions.addJobTitle(draft);
      toast(t('jobTitles.added'), form.titleAr);
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={jobTitle ? t('jobTitles.edit') : t('jobTitles.add')}
      description={jobTitle ? jobTitle.id : undefined}
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" form="job-title-form">
            {jobTitle ? t('common.saveChanges') : t('common.add')}
          </Button>
        </>
      }
    >
      <form id="job-title-form" onSubmit={submit} noValidate className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={t('jobTitles.form.titleAr')} htmlFor="jt-title-ar" required error={errors.titleAr}>
            <Input id="jt-title-ar" value={form.titleAr} onChange={(event) => set('titleAr', event.target.value)} error={Boolean(errors.titleAr)} />
          </Field>
          <Field label={t('jobTitles.form.titleEn')} htmlFor="jt-title-en" required error={errors.titleEn}>
            <Input id="jt-title-en" value={form.titleEn} onChange={(event) => set('titleEn', event.target.value)} error={Boolean(errors.titleEn)} dir="ltr" className="text-start" />
          </Field>
          <Field label={t('jobTitles.form.departmentAr')} htmlFor="jt-dep-ar" required error={errors.departmentAr}>
            <Input id="jt-dep-ar" value={form.departmentAr} onChange={(event) => set('departmentAr', event.target.value)} error={Boolean(errors.departmentAr)} />
          </Field>
          <Field label={t('jobTitles.form.departmentEn')} htmlFor="jt-dep-en" required error={errors.departmentEn}>
            <Input id="jt-dep-en" value={form.departmentEn} onChange={(event) => set('departmentEn', event.target.value)} error={Boolean(errors.departmentEn)} dir="ltr" className="text-start" />
          </Field>
          <Field label={t('jobTitles.form.level')} htmlFor="jt-level">
            <Select id="jt-level" value={form.level} onChange={(event) => set('level', event.target.value as EmployeeLevel)}>
              {(['junior', 'mid', 'senior', 'lead'] as EmployeeLevel[]).map((level) => (
                <option key={level} value={level}>
                  {t(`level.${level}`)}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label={t('jobTitles.form.dutiesAr')} htmlFor="jt-duties-ar" hint={t('common.optional')}>
          <Textarea id="jt-duties-ar" value={form.dutiesAr} onChange={(event) => set('dutiesAr', event.target.value)} rows={4} />
        </Field>
        <Field label={t('jobTitles.form.dutiesEn')} htmlFor="jt-duties-en" hint={t('common.optional')}>
          <Textarea id="jt-duties-en" value={form.dutiesEn} onChange={(event) => set('dutiesEn', event.target.value)} rows={4} dir="ltr" className="text-start" />
        </Field>
      </form>
    </Modal>
  );
}

import { useEffect, useState, type FormEvent } from 'react';
import { useDemo } from '@/contexts/DemoContext';
import { useI18n } from '@/i18n/useI18n';
import { useToast } from '@/contexts/ToastContext';
import { useAdminMode } from '@/hooks/useAdminMode';
import type { AvatarTone, Employee, EmployeeDraft, EmployeeStatus } from '@/types';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Field, Input, Select } from '@/components/ui/Form';
import { DEMO_TODAY } from '@/utils/date';

const avatarTones: AvatarTone[] = [
  'emerald',
  'teal',
  'blue',
  'indigo',
  'violet',
  'amber',
  'rose',
  'slate',
];

interface FormState {
  nameAr: string;
  nameEn: string;
  email: string;
  phone: string;
  nationalId: string;
  organizationId: string;
  jobTitleId: string;
  joiningDate: string;
  status: EmployeeStatus;
  attendancePercentage: string;
  monthlyWorkHours: string;
  contractType: 'full_time' | 'part_time' | 'contract';
}

const emptyState = (organizationId: string): FormState => ({
  nameAr: '',
  nameEn: '',
  email: '',
  phone: '',
  nationalId: '',
  organizationId,
  jobTitleId: '',
  joiningDate: DEMO_TODAY,
  status: 'active',
  attendancePercentage: '100',
  monthlyWorkHours: '176',
  contractType: 'full_time',
});

interface EmployeeFormProps {
  open: boolean;
  employee: Employee | null;
  defaultOrganizationId: string;
  onClose: () => void;
}

export function EmployeeForm({
  open,
  employee,
  defaultOrganizationId,
  onClose,
}: EmployeeFormProps) {
  const { state, actions } = useDemo();
  const { t, tx } = useI18n();
  const { toast } = useToast();
  const isAdmin = useAdminMode();
  const [form, setForm] = useState<FormState>(() => emptyState(defaultOrganizationId));
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});

  useEffect(() => {
    if (!open) return;
    if (employee) {
      setForm({
        nameAr: employee.name.ar,
        nameEn: employee.name.en,
        email: employee.email,
        phone: employee.phone,
        nationalId: employee.nationalId,
        organizationId: employee.organizationId,
        jobTitleId: employee.jobTitleId,
        joiningDate: employee.joiningDate,
        status: employee.status,
        attendancePercentage: String(employee.attendancePercentage),
        monthlyWorkHours: String(employee.monthlyWorkHours),
        contractType: employee.contractType,
      });
    } else {
      setForm(emptyState(defaultOrganizationId === 'all' ? state.organizations[0]!.id : defaultOrganizationId));
    }
    setErrors({});
  }, [open, employee, defaultOrganizationId, state.organizations]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const validate = (): boolean => {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (!form.nameAr.trim()) next.nameAr = t('employees.validation.name');
    if (!form.nameEn.trim()) next.nameEn = t('employees.validation.nameEn');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = t('employees.validation.email');
    if (form.phone.replace(/\D/g, '').length < 9) next.phone = t('employees.validation.phone');
    if (!/^\d{10}$/.test(form.nationalId)) next.nationalId = t('employees.validation.nationalId');
    if (!form.organizationId) next.organizationId = t('common.required');
    if (!form.jobTitleId) next.jobTitleId = t('common.required');
    if (!form.joiningDate) next.joiningDate = t('employees.validation.date');
    const percentage = Number(form.attendancePercentage);
    if (!Number.isFinite(percentage) || percentage < 0 || percentage > 100) {
      next.attendancePercentage = t('employees.validation.attendance');
    }
    if (!Number.isFinite(Number(form.monthlyWorkHours)) || Number(form.monthlyWorkHours) <= 0) {
      next.monthlyWorkHours = t('common.required');
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!isAdmin || !validate()) return;
    const job = state.jobTitles.find((title) => title.id === form.jobTitleId);
    const organization = state.organizations.find((org) => org.id === form.organizationId);
    if (!job || !organization) return;
    const draft: EmployeeDraft = {
      name: { ar: form.nameAr.trim(), en: form.nameEn.trim() },
      email: form.email.trim(),
      phone: form.phone.trim(),
      nationalId: form.nationalId.trim(),
      organizationId: form.organizationId,
      jobTitleId: form.jobTitleId,
      department: job.department,
      joiningDate: form.joiningDate,
      status: form.status,
      attendancePercentage: Number(form.attendancePercentage),
      monthlyWorkHours: Number(form.monthlyWorkHours),
      contractType: form.contractType,
      managerName: organization.managerName,
      avatarTone: employee?.avatarTone ?? avatarTones[state.employees.length % avatarTones.length]!,
    };
    if (employee) {
      actions.updateEmployee(employee.id, draft);
      toast(t('employees.saved'), tx(employee.name));
    } else {
      actions.addEmployee(draft);
      toast(t('employees.added'), `${form.nameAr} · ${organization.shortName}`);
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={employee ? t('employees.edit') : t('employees.addTitle')}
      description={employee ? `${employee.employeeCode} · ${tx(employee.name)}` : t('employees.form.nameHint')}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" form="employee-form">
            {employee ? t('common.saveChanges') : t('employees.add')}
          </Button>
        </>
      }
    >
      <form id="employee-form" onSubmit={onSubmit} noValidate className="space-y-6">
        <section>
          <h3 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            <span className="inline-flex size-5 items-center justify-center rounded-md bg-slate-100 text-[10px] text-slate-500">1</span>
            {t('employees.form.sectionPersonal')}
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label={t('employees.form.nameAr')} htmlFor="emp-name-ar" required error={errors.nameAr}>
              <Input
                id="emp-name-ar"
                value={form.nameAr}
                onChange={(event) => set('nameAr', event.target.value)}
                error={Boolean(errors.nameAr)}
                placeholder={t('employees.form.nameArPlaceholder')}
                autoComplete="off"
              />
            </Field>
            <Field label={t('employees.form.nameEn')} htmlFor="emp-name-en" required error={errors.nameEn}>
              <Input
                id="emp-name-en"
                value={form.nameEn}
                onChange={(event) => set('nameEn', event.target.value)}
                error={Boolean(errors.nameEn)}
                placeholder="e.g. Noura Al-Harbi"
                dir="ltr"
                className="text-start"
                autoComplete="off"
              />
            </Field>
            <Field label={t('employees.form.email')} htmlFor="emp-email" required error={errors.email} hint={t('employees.form.emailHint')}>
              <Input
                id="emp-email"
                type="email"
                value={form.email}
                onChange={(event) => set('email', event.target.value)}
                error={Boolean(errors.email)}
                dir="ltr"
                className="text-start"
                placeholder="name@example.example"
              />
            </Field>
            <Field label={t('employees.form.phone')} htmlFor="emp-phone" required error={errors.phone}>
              <Input
                id="emp-phone"
                value={form.phone}
                onChange={(event) => set('phone', event.target.value)}
                error={Boolean(errors.phone)}
                dir="ltr"
                className="text-start"
                placeholder="+9665XXXXXXXX"
              />
            </Field>
            <Field label={t('employees.form.nationalId')} htmlFor="emp-national" required error={errors.nationalId}>
              <Input
                id="emp-national"
                value={form.nationalId}
                onChange={(event) => set('nationalId', event.target.value.replace(/\D/g, '').slice(0, 10))}
                error={Boolean(errors.nationalId)}
                dir="ltr"
                className="text-start tabular-nums"
                inputMode="numeric"
                maxLength={10}
                placeholder="10XXXXXXXX"
              />
            </Field>
          </div>
        </section>

        <section className="border-t border-slate-100 pt-5">
          <h3 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            <span className="inline-flex size-5 items-center justify-center rounded-md bg-slate-100 text-[10px] text-slate-500">2</span>
            {t('employees.form.sectionWork')}
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label={t('employees.form.organization')} htmlFor="emp-org" required error={errors.organizationId}>
              <Select
                id="emp-org"
                value={form.organizationId}
                onChange={(event) => set('organizationId', event.target.value)}
                error={Boolean(errors.organizationId)}
              >
                {state.organizations.map((org) => (
                  <option key={org.id} value={org.id}>
                    {tx(org.name)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={t('employees.form.jobTitle')} htmlFor="emp-job" required error={errors.jobTitleId}>
              <Select
                id="emp-job"
                value={form.jobTitleId}
                onChange={(event) => set('jobTitleId', event.target.value)}
                error={Boolean(errors.jobTitleId)}
              >
                <option value="">{t('common.select')}</option>
                {state.jobTitles.map((job) => (
                  <option key={job.id} value={job.id}>
                    {tx(job.title)} — {tx(job.department)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={t('employees.form.department')} htmlFor="emp-department">
              <Input
                id="emp-department"
                value={tx(state.jobTitles.find((job) => job.id === form.jobTitleId)?.department) || ''}
                readOnly
                className="bg-slate-50"
              />
            </Field>
            <Field label={t('employees.form.joiningDate')} htmlFor="emp-joined" required error={errors.joiningDate}>
              <Input
                id="emp-joined"
                type="date"
                value={form.joiningDate}
                max={DEMO_TODAY}
                onChange={(event) => set('joiningDate', event.target.value)}
                error={Boolean(errors.joiningDate)}
              />
            </Field>
            <Field label={t('employees.form.status')} htmlFor="emp-status">
              <Select id="emp-status" value={form.status} onChange={(event) => set('status', event.target.value as EmployeeStatus)}>
                {(['active', 'remote', 'on_leave', 'inactive'] as EmployeeStatus[]).map((status) => (
                  <option key={status} value={status}>
                    {t(`status.${status}`)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={t('employees.form.contract')} htmlFor="emp-contract">
              <Select
                id="emp-contract"
                value={form.contractType}
                onChange={(event) => set('contractType', event.target.value as FormState['contractType'])}
              >
                <option value="full_time">{t('contract.full_time')}</option>
                <option value="part_time">{t('contract.part_time')}</option>
                <option value="contract">{t('contract.contract')}</option>
              </Select>
            </Field>
          </div>
        </section>

        <section className="border-t border-slate-100 pt-5">
          <h3 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            <span className="inline-flex size-5 items-center justify-center rounded-md bg-slate-100 text-[10px] text-slate-500">3</span>
            {t('employees.form.sectionContract')}
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label={t('employees.form.attendancePercentage')} htmlFor="emp-attendance" error={errors.attendancePercentage}>
              <Input
                id="emp-attendance"
                type="number"
                min={0}
                max={100}
                value={form.attendancePercentage}
                onChange={(event) => set('attendancePercentage', event.target.value)}
                error={Boolean(errors.attendancePercentage)}
                className="tabular-nums"
              />
            </Field>
            <Field label={t('employees.form.monthlyHours')} htmlFor="emp-hours" error={errors.monthlyWorkHours}>
              <Input
                id="emp-hours"
                type="number"
                min={1}
                max={400}
                value={form.monthlyWorkHours}
                onChange={(event) => set('monthlyWorkHours', event.target.value)}
                error={Boolean(errors.monthlyWorkHours)}
                className="tabular-nums"
              />
            </Field>
          </div>
        </section>
      </form>
    </Modal>
  );
}

import type { JobTitle } from '@/types';
import { useDemo } from '@/contexts/DemoContext';
import { useI18n } from '@/i18n/useI18n';
import { Modal } from '@/components/ui/Modal';
import { Avatar } from '@/components/ui/Avatar';
import { EmployeeStatusBadge } from '@/components/shared/StatusBadge';

export function JobTitleEmployeesModal({
  jobTitle,
  onClose,
}: {
  jobTitle: JobTitle | null;
  onClose: () => void;
}) {
  const { state } = useDemo();
  const { t, tx } = useI18n();
  const employees = jobTitle
    ? state.employees.filter((employee) => employee.jobTitleId === jobTitle.id)
    : [];

  return (
    <Modal
      open={Boolean(jobTitle)}
      onClose={onClose}
      title={jobTitle ? tx(jobTitle.title) : t('jobTitles.employeesWithRole')}
      description={jobTitle ? tx(jobTitle.department) : undefined}
      size="md"
      footer={<button type="button" onClick={onClose} className="inline-flex h-10 items-center rounded-lg border border-line bg-white px-4 text-sm font-semibold text-ink hover:bg-slate-50">{t('common.close')}</button>}
    >
      {jobTitle ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{t('jobTitles.duties')}</p>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
              {jobTitle.defaultDuties.map((duty, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="mt-1.5 size-1 shrink-0 rounded-full bg-brand-500" aria-hidden="true" />
                  {tx(duty)}
                </li>
              ))}
              {jobTitle.defaultDuties.length === 0 ? (
                <li className="text-slate-500">{t('jobTitles.noDuties')}</li>
              ) : null}
            </ul>
          </div>
          <div>
            <p className="mb-2 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <span>{t('jobTitles.employeesWithRole')}</span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] text-slate-600">{employees.length}</span>
            </p>
            {employees.length === 0 ? (
              <p className="rounded-lg border border-dashed border-slate-200 px-3 py-6 text-center text-xs text-slate-500">
                {t('jobTitles.noEmployees')}
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 rounded-xl border border-line">
                {employees.map((employee) => (
                  <li key={employee.id} className="flex items-center gap-2.5 px-3 py-2.5">
                    <Avatar name={tx(employee.name)} tone={employee.avatarTone} size="sm" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-semibold text-slate-700">{tx(employee.name)}</span>
                      <span className="block text-[10px] text-slate-500">{employee.employeeCode}</span>
                    </span>
                    <EmployeeStatusBadge status={employee.status} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : null}
    </Modal>
  );
}

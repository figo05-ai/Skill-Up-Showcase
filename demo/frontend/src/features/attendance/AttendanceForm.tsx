import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Clock3, Info } from 'lucide-react';
import type { AttendanceRecord, AttendanceStatus } from '@/types';
import { useDemo } from '@/contexts/DemoContext';
import { useI18n } from '@/i18n/useI18n';
import { useToast } from '@/contexts/ToastContext';
import { useAdminMode } from '@/hooks/useAdminMode';
import {
  calculateWorkHours,
  isValidTimeRange,
  statusRequiresTime,
} from '@/utils/attendance';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Field, Input, Select, Textarea } from '@/components/ui/Form';

interface FormState {
  status: AttendanceStatus;
  checkIn: string;
  checkOut: string;
  noteAr: string;
  noteEn: string;
}

const statuses: AttendanceStatus[] = ['present', 'late', 'remote', 'leave', 'absent'];

export function AttendanceForm({
  open,
  record,
  employeeName,
  onClose,
}: {
  open: boolean;
  record: AttendanceRecord | null;
  employeeName: string;
  onClose: () => void;
}) {
  const { actions } = useDemo();
  const { t, hours } = useI18n();
  const { toast } = useToast();
  const isAdmin = useAdminMode();
  const [form, setForm] = useState<FormState>({
    status: 'present',
    checkIn: '',
    checkOut: '',
    noteAr: '',
    noteEn: '',
  });
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !record) return;
    setError(null);
    setForm({
      status: record.status,
      checkIn: record.checkIn ?? '',
      checkOut: record.checkOut ?? '',
      noteAr: record.note?.ar ?? '',
      noteEn: record.note?.en ?? '',
    });
  }, [open, record]);

  const calculatedHours = useMemo(
    () => calculateWorkHours(form.checkIn || null, form.checkOut || null),
    [form.checkIn, form.checkOut],
  );

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!isAdmin || !record) return;
    const needsTime = statusRequiresTime(form.status);
    if (needsTime) {
      if (!form.checkIn || !form.checkOut) {
        setError(t('attendance.validation.requiredTime'));
        return;
      }
      if (!isValidTimeRange(form.checkIn, form.checkOut)) {
        setError(t('attendance.validation.timeRange'));
        return;
      }
    }
    const checkIn = needsTime ? form.checkIn : null;
    const checkOut = needsTime ? form.checkOut : null;
    const note = form.noteAr.trim() || form.noteEn.trim()
      ? { ar: form.noteAr.trim(), en: form.noteEn.trim() || form.noteAr.trim() }
      : undefined;
    actions.updateAttendance(record.id, {
      status: form.status,
      checkIn,
      checkOut,
      workHours: calculateWorkHours(checkIn, checkOut),
      note,
    });
    toast(t('attendance.saved'), employeeName);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t('attendance.editTitle')}
      description={employeeName}
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" form="attendance-form">
            {t('common.saveChanges')}
          </Button>
        </>
      }
    >
      <form id="attendance-form" onSubmit={submit} className="space-y-4">
        <Field label={t('attendance.status')} htmlFor="att-status">
          <Select
            id="att-status"
            value={form.status}
            onChange={(event) => {
              const status = event.target.value as AttendanceStatus;
              setForm((current) => ({
                ...current,
                status,
                ...(statusRequiresTime(status)
                  ? {}
                  : { checkIn: '', checkOut: '' }),
              }));
              setError(null);
            }}
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {t(`status.${status}`)}
              </option>
            ))}
          </Select>
        </Field>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={t('attendance.checkIn')} htmlFor="att-in">
            <Input
              id="att-in"
              type="time"
              value={form.checkIn}
              disabled={!statusRequiresTime(form.status)}
              onChange={(event) => {
                setForm((current) => ({ ...current, checkIn: event.target.value }));
                setError(null);
              }}
              dir="ltr"
            />
          </Field>
          <Field label={t('attendance.checkOut')} htmlFor="att-out">
            <Input
              id="att-out"
              type="time"
              value={form.checkOut}
              disabled={!statusRequiresTime(form.status)}
              onChange={(event) => {
                setForm((current) => ({ ...current, checkOut: event.target.value }));
                setError(null);
              }}
              dir="ltr"
            />
          </Field>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-brand-100 bg-brand-50/60 px-3 py-2.5">
          <span className="inline-flex items-center gap-1.5 text-xs text-brand-900/70">
            <Clock3 className="size-3.5" aria-hidden="true" />
            {t('attendance.calculatedHours')}
          </span>
          <span className="text-sm font-bold tabular-nums text-brand-800">{hours(calculatedHours)}</span>
        </div>

        {error ? (
          <p className="flex items-start gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            {error}
          </p>
        ) : null}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label={`${t('common.notes')} (${t('common.arabic')})`} htmlFor="att-note-ar" hint={t('common.optional')}>
            <Textarea
              id="att-note-ar"
              value={form.noteAr}
              onChange={(event) => setForm((current) => ({ ...current, noteAr: event.target.value }))}
              rows={2}
              placeholder={t('attendance.notePlaceholder')}
            />
          </Field>
          <Field label={`${t('common.notes')} (${t('common.english')})`} htmlFor="att-note-en" hint={t('common.optional')}>
            <Textarea
              id="att-note-en"
              value={form.noteEn}
              onChange={(event) => setForm((current) => ({ ...current, noteEn: event.target.value }))}
              rows={2}
              dir="ltr"
              className="text-start"
              placeholder={t('attendance.notePlaceholder')}
            />
          </Field>
        </div>
      </form>
    </Modal>
  );
}

import type { AttendanceStatus } from '@/types';

export function minutesFromTime(value: string | null): number | null {
  if (!value) return null;
  const [hours, minutes] = value.split(':').map(Number);
  if (hours == null || minutes == null || Number.isNaN(hours) || Number.isNaN(minutes)) {
    return null;
  }
  return hours * 60 + minutes;
}

export function calculateWorkHours(checkIn: string | null, checkOut: string | null): number {
  const start = minutesFromTime(checkIn);
  const end = minutesFromTime(checkOut);
  if (start == null || end == null || end <= start) return 0;
  return Math.round(((end - start) / 60) * 100) / 100;
}

export function isValidTimeRange(checkIn: string | null, checkOut: string | null): boolean {
  if (!checkIn && !checkOut) return true;
  if (!checkIn || !checkOut) return false;
  const start = minutesFromTime(checkIn);
  const end = minutesFromTime(checkOut);
  return start != null && end != null && end > start;
}

export function statusRequiresTime(status: AttendanceStatus): boolean {
  return status === 'present' || status === 'late' || status === 'remote';
}

export function attendanceRate(records: Array<{ status: AttendanceStatus }>): number {
  if (records.length === 0) return 0;
  const attended = records.filter(
    (record) => record.status !== 'absent' && record.status !== 'leave',
  ).length;
  return (attended / records.length) * 100;
}

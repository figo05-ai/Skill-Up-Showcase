import type { AttendanceRecord, AttendanceStatus, DemoState } from '@/types';
import { attendanceRate } from '@/utils/attendance';

export interface AttendanceDaySummary {
  counts: Record<AttendanceStatus, number>;
  total: number;
  rate: number;
  averageHours: number;
  timedRecords: AttendanceRecord[];
}

export function computeAttendanceDay(
  state: DemoState,
  date: string,
  scope: string,
): AttendanceDaySummary {
  const ids = new Set(
    state.employees
      .filter((employee) => scope === 'all' || employee.organizationId === scope)
      .map((employee) => employee.id),
  );
  const records = state.attendance.filter(
    (record) => record.date === date && ids.has(record.employeeId),
  );
  const counts: Record<AttendanceStatus, number> = {
    present: 0,
    late: 0,
    absent: 0,
    remote: 0,
    leave: 0,
  };
  records.forEach((record) => {
    counts[record.status] += 1;
  });
  const timedRecords = records.filter((record) => record.workHours > 0);
  return {
    counts,
    total: records.length,
    rate: attendanceRate(records),
    averageHours:
      timedRecords.length === 0
        ? 0
        : Math.round(
            (timedRecords.reduce((sum, record) => sum + record.workHours, 0) / timedRecords.length) * 100,
          ) / 100,
    timedRecords,
  };
}

export function previousWorkdayRates(
  state: DemoState,
  dates: string[],
  scope: string,
): Array<{ date: string; rate: number; total: number }> {
  return dates.map((date) => {
    const summary = computeAttendanceDay(state, date, scope);
    return { date, rate: summary.rate, total: summary.total };
  });
}

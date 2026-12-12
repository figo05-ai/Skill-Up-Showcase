import { describe, expect, it } from 'vitest';
import {
  attendanceRate,
  calculateWorkHours,
  isValidTimeRange,
  minutesFromTime,
  statusRequiresTime,
} from '@/utils/attendance';
import { formatHours } from '@/utils/format';
import { DEMO_TODAY, previousWorkingDays } from '@/utils/date';
import { createSeedState } from '@/data/seed';
import { computeAttendanceDay } from '@/features/attendance/attendanceMetrics';

describe('attendance calculations', () => {
  it('calculates working hours from check-in and check-out', () => {
    expect(calculateWorkHours('09:00', '17:30')).toBe(8.5);
    expect(calculateWorkHours('08:15', '16:00')).toBe(7.75);
    expect(calculateWorkHours(null, '16:00')).toBe(0);
    expect(calculateWorkHours('17:00', '09:00')).toBe(0);
  });

  it('formats decimal hours without losing minutes', () => {
    expect(formatHours(8.5)).toBe('8:30');
    expect(formatHours(7.75)).toBe('7:45');
    expect(formatHours(0)).toBe('0:00');
    expect(formatHours(7.999)).toBe('8:00');
  });

  it('rejects impossible or incomplete time windows', () => {
    expect(isValidTimeRange('09:00', '17:00')).toBe(true);
    expect(isValidTimeRange('17:00', '09:00')).toBe(false);
    expect(isValidTimeRange('09:00', null)).toBe(false);
    expect(minutesFromTime('09:30')).toBe(570);
  });

  it('understands which statuses require a time window', () => {
    expect(statusRequiresTime('present')).toBe(true);
    expect(statusRequiresTime('remote')).toBe(true);
    expect(statusRequiresTime('late')).toBe(true);
    expect(statusRequiresTime('leave')).toBe(false);
    expect(statusRequiresTime('absent')).toBe(false);
  });

  it('computes an attendance rate that excludes absences and leave', () => {
    expect(
      attendanceRate([
        { status: 'present' },
        { status: 'late' },
        { status: 'remote' },
        { status: 'absent' },
        { status: 'leave' },
      ]),
    ).toBe(60);
    expect(attendanceRate([])).toBe(0);
  });

  it('summarises a complete scoped working day', () => {
    const state = createSeedState();
    const summary = computeAttendanceDay(state, DEMO_TODAY, 'all');
    expect(summary.total).toBeGreaterThan(0);
    expect(
      summary.counts.present +
        summary.counts.late +
        summary.counts.remote +
        summary.counts.absent +
        summary.counts.leave,
    ).toBe(summary.total);
    expect(summary.rate).toBeGreaterThan(0);
    expect(summary.rate).toBeLessThanOrEqual(100);
    expect(summary.averageHours).toBeGreaterThan(0);
  });

  it('filters attendance by organization scope', () => {
    const state = createSeedState();
    const orgId = state.organizations[0]!.id;
    const summary = computeAttendanceDay(state, DEMO_TODAY, orgId);
    const scopedEmployeeIds = new Set(
      state.employees.filter((employee) => employee.organizationId === orgId).map((employee) => employee.id),
    );
    const expected = state.attendance.filter(
      (record) => record.date === DEMO_TODAY && scopedEmployeeIds.has(record.employeeId),
    ).length;
    expect(summary.total).toBe(expected);
    expect(expected).toBeGreaterThan(0);
  });

  it('provides one bucket for each previous working day', () => {
    const state = createSeedState();
    const days = previousWorkingDays(DEMO_TODAY, 14);
    expect(days).toHaveLength(14);
    expect(days.at(-1)).toBe(DEMO_TODAY);
    const summary = computeAttendanceDay(state, days[0]!, 'all');
    expect(summary.total).toBeGreaterThan(0);
  });
});

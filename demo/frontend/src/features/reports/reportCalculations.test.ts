import { describe, expect, it } from 'vitest';
import { createSeedState } from '@/data/seed';
import { addDays, DEMO_TODAY } from '@/utils/date';
import { computeReports, daysOverdue } from './reportCalculations';

describe('report calculations', () => {
  const state = createSeedState();
  const from = addDays(DEMO_TODAY, -29);
  const data = computeReports(state, from, DEMO_TODAY, 'all');

  it('aggregates attendance totals consistently', () => {
    const sum =
      data.attendance.statusCounts.present +
      data.attendance.statusCounts.late +
      data.attendance.statusCounts.remote +
      data.attendance.statusCounts.leave +
      data.attendance.statusCounts.absent;
    expect(sum).toBe(data.attendance.records.length);
    expect(data.attendance.rate).toBeGreaterThan(0);
    expect(data.attendance.rate).toBeLessThanOrEqual(100);
    expect(data.attendance.daily.length).toBeGreaterThan(10);
    expect(data.attendance.averageHours).toBeGreaterThan(0);
  });

  it('keeps daily chart points in chronological order', () => {
    const dates = data.attendance.daily.map((row) => row.date);
    expect([...dates].sort()).toEqual(dates);
  });

  it('filters every record to the selected date range', () => {
    expect(data.attendance.records.every((record) => record.date >= from && record.date <= DEMO_TODAY)).toBe(true);
  });

  it('sorts employee performance by composite score', () => {
    for (let index = 1; index < data.performance.length; index += 1) {
      expect(data.performance[index - 1]!.score).toBeGreaterThanOrEqual(data.performance[index]!.score);
    }
    data.performance.forEach((row) => {
      expect(row.attendance).toBeGreaterThanOrEqual(0);
      expect(row.score).toBeGreaterThanOrEqual(0);
      expect(row.tasksDone).toBeLessThanOrEqual(row.tasksAssigned);
    });
  });

  it('produces internally consistent task counts', () => {
    const statusSum =
      data.tasks.statusCounts.todo +
      data.tasks.statusCounts.in_progress +
      data.tasks.statusCounts.review +
      data.tasks.statusCounts.done;
    const prioritySum =
      data.tasks.priorityCounts.low +
      data.tasks.priorityCounts.medium +
      data.tasks.priorityCounts.high +
      data.tasks.priorityCounts.urgent;
    expect(statusSum).toBe(data.tasks.tasks.length);
    expect(prioritySum).toBe(data.tasks.tasks.length);
    expect(data.tasks.completed).toBe(data.tasks.statusCounts.done);
  });

  it('scopes reports by organization', () => {
    const orgId = state.organizations[0]!.id;
    const scoped = computeReports(state, from, DEMO_TODAY, orgId);
    const scopedIds = new Set(
      state.employees.filter((employee) => employee.organizationId === orgId).map((employee) => employee.id),
    );
    expect(scoped.attendance.records.every((record) => scopedIds.has(record.employeeId))).toBe(true);
    expect(scoped.performance.every((row) => row.employee.organizationId === orgId)).toBe(true);
    expect(scoped.tasks.tasks.every((task) => task.organizationId === orgId)).toBe(true);
  });

  it('handles a reversed range safely when called directly', () => {
    const result = computeReports(state, DEMO_TODAY, addDays(DEMO_TODAY, -5), 'all');
    expect(result.attendance.records).toHaveLength(0);
    expect(result.attendance.daily).toHaveLength(0);
    expect(result.tasks.tasks).toHaveLength(0);
  });

  it('computes overdue days from the fixed snapshot date', () => {
    expect(daysOverdue(addDays(DEMO_TODAY, -3))).toBe(3);
    expect(daysOverdue(DEMO_TODAY)).toBe(1);
  });
});

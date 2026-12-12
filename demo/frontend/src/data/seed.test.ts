import { describe, expect, it } from 'vitest';
import { createSeedState } from '@/data/seed';
import { DEMO_TODAY, isWeekend } from '@/utils/date';

describe('deterministic demo seed', () => {
  const state = createSeedState();

  it('creates the required synthetic dataset', () => {
    expect(state.organizations).toHaveLength(2);
    expect(state.employees).toHaveLength(40);
    expect(state.clients).toHaveLength(8);
    expect(state.jobTitles).toHaveLength(10);
    expect(state.tasks).toHaveLength(48);
    expect(state.attendance.length).toBeGreaterThan(2000);
    expect(state.certificates.length).toBeGreaterThan(0);
  });

  it('uses unique identifiers for every entity', () => {
    const ids = [
      ...state.organizations.map((item) => item.id),
      ...state.employees.map((item) => item.id),
      ...state.clients.map((item) => item.id),
      ...state.jobTitles.map((item) => item.id),
      ...state.tasks.map((item) => item.id),
      ...state.attendance.map((item) => item.id),
    ];
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('keeps every relationship valid', () => {
    const employeeIds = new Set(state.employees.map((employee) => employee.id));
    const orgIds = new Set(state.organizations.map((org) => org.id));
    const jobIds = new Set(state.jobTitles.map((job) => job.id));
    const clientById = new Map(state.clients.map((client) => [client.id, client]));

    state.employees.forEach((employee) => {
      expect(orgIds.has(employee.organizationId)).toBe(true);
      expect(jobIds.has(employee.jobTitleId)).toBe(true);
      expect(employee.nationalId).toMatch(/^\d{10}$/);
    });

    state.attendance.forEach((record) => {
      expect(employeeIds.has(record.employeeId)).toBe(true);
      expect(record.date <= DEMO_TODAY).toBe(true);
      expect(isWeekend(record.date)).toBe(false);
      expect(record.workHours).toBeGreaterThanOrEqual(0);
    });

    state.tasks.forEach((task) => {
      expect(employeeIds.has(task.assignedTo)).toBe(true);
      expect(orgIds.has(task.organizationId)).toBe(true);
      if (task.clientId) {
        expect(clientById.get(task.clientId)?.organizationId).toBe(task.organizationId);
      }
      expect(task.progress).toBeGreaterThanOrEqual(0);
      expect(task.progress).toBeLessThanOrEqual(100);
    });
  });

  it('does not create attendance for inactive employees', () => {
    const inactive = new Set(
      state.employees.filter((employee) => employee.status === 'inactive').map((employee) => employee.id),
    );
    expect(state.attendance.some((record) => inactive.has(record.employeeId))).toBe(false);
  });

  it('is deterministic across runs', () => {
    const second = createSeedState();
    expect(JSON.stringify(second)).toBe(JSON.stringify(state));
  });

  it('ships an Arabic-first default experience', () => {
    expect(state.preferences.language).toBe('ar');
    expect(state.preferences.role).toBe('admin');
    expect(state.preferences.activeOrganizationId).toBe('all');
  });
});

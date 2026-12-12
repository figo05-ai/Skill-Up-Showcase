import { describe, expect, it } from 'vitest';
import { createSeedState } from '@/data/seed';
import {
  filterEmployees,
  monthTenure,
  paginate,
  type EmployeeFilterOptions,
} from './employeeFilters';
import { DEMO_TODAY } from '@/utils/date';

const baseOptions: EmployeeFilterOptions = {
  search: '',
  department: 'all',
  status: 'all',
  organizationId: 'all',
  sort: 'name',
  language: 'en',
};

describe('employee directory filters', () => {
  const state = createSeedState();

  it('filters by search, status, department and organization', () => {
    const active = filterEmployees(state.employees, { ...baseOptions, status: 'active' });
    expect(active.length).toBeGreaterThan(0);
    expect(active.every((employee) => employee.status === 'active')).toBe(true);

    const department = state.employees[0]!.department.en;
    const byDepartment = filterEmployees(state.employees, { ...baseOptions, department });
    expect(byDepartment.length).toBeGreaterThan(0);
    expect(byDepartment.every((employee) => employee.department.en === department)).toBe(true);

    const byOrg = filterEmployees(state.employees, {
      ...baseOptions,
      organizationId: state.organizations[1]!.id,
    });
    expect(byOrg.every((employee) => employee.organizationId === state.organizations[1]!.id)).toBe(true);
  });

  it('matches Arabic text despite common orthographic variations', () => {
    const result = filterEmployees(state.employees, { ...baseOptions, search: 'نوره' });
    expect(result.some((employee) => employee.name.en === 'Noura Al-Shammari')).toBe(true);
  });

  it('matches employee codes and emails', () => {
    const target = state.employees[3]!;
    expect(filterEmployees(state.employees, { ...baseOptions, search: target.employeeCode })).toHaveLength(1);
    expect(filterEmployees(state.employees, { ...baseOptions, search: target.email })).toHaveLength(1);
  });

  it('sorts by attendance and joining date', () => {
    const sorted = filterEmployees(state.employees, { ...baseOptions, sort: 'attendance' });
    for (let index = 1; index < sorted.length; index += 1) {
      expect(sorted[index - 1]!.attendancePercentage).toBeGreaterThanOrEqual(
        sorted[index]!.attendancePercentage,
      );
    }
    const joined = filterEmployees(state.employees, { ...baseOptions, sort: 'joining' });
    for (let index = 1; index < joined.length; index += 1) {
      expect(joined[index - 1]!.joiningDate >= joined[index]!.joiningDate).toBe(true);
    }
  });

  it('paginates without duplicates or gaps', () => {
    const first = paginate(state.employees, 1, 8);
    const second = paginate(state.employees, 2, 8);
    expect(first).toHaveLength(8);
    expect(second).toHaveLength(8);
    expect(first[0]!.id).not.toBe(second[0]!.id);
    expect(new Set([...first, ...second].map((employee) => employee.id)).size).toBe(16);
  });

  it('calculates tenure in complete months', () => {
    expect(monthTenure('2026-01-10', DEMO_TODAY)).toBe(11);
    expect(monthTenure('2025-12-10', DEMO_TODAY)).toBe(12);
    expect(monthTenure(DEMO_TODAY, DEMO_TODAY)).toBe(0);
  });
});

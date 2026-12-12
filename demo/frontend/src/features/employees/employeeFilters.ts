import type { Employee, EmployeeStatus, Language } from '@/types';

export type EmployeeSort = 'name' | 'joining' | 'attendance' | 'department';

export interface EmployeeFilterOptions {
  search: string;
  department: string;
  status: EmployeeStatus | 'all';
  organizationId: string;
  sort: EmployeeSort;
  language: Language;
}

function normalize(value: string): string {
  return value
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim();
}

export function filterEmployees(employees: Employee[], options: EmployeeFilterOptions): Employee[] {
  const query = normalize(options.search);
  const filtered = employees.filter((employee) => {
    if (options.organizationId !== 'all' && employee.organizationId !== options.organizationId) {
      return false;
    }
    if (options.department !== 'all' && employee.department.en !== options.department) return false;
    if (options.status !== 'all' && employee.status !== options.status) return false;
    if (!query) return true;
    const haystack = normalize(
      [
        employee.name.ar,
        employee.name.en,
        employee.email,
        employee.employeeCode,
        employee.nationalId,
        employee.phone,
        employee.department.ar,
        employee.department.en,
      ].join(' '),
    );
    return haystack.includes(query);
  });

  return filtered.sort((a, b) => {
    switch (options.sort) {
      case 'joining':
        return b.joiningDate.localeCompare(a.joiningDate);
      case 'attendance':
        return b.attendancePercentage - a.attendancePercentage;
      case 'department':
        return a.department[options.language].localeCompare(b.department[options.language], options.language);
      default:
        return a.name[options.language].localeCompare(b.name[options.language], options.language);
    }
  });
}

export function paginate<T>(items: T[], page: number, pageSize: number): T[] {
  const start = (page - 1) * pageSize;
  return items.slice(start, start + pageSize);
}

export function monthTenure(joiningDate: string, referenceDate: string): number {
  const joined = new Date(`${joiningDate}T12:00:00`);
  const reference = new Date(`${referenceDate}T12:00:00`);
  return Math.max(
    0,
    (reference.getFullYear() - joined.getFullYear()) * 12 +
      (reference.getMonth() - joined.getMonth()),
  );
}

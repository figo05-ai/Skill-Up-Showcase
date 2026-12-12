import type { DemoState, LocalizedText, Organization, TaskStatus } from '@/types';
import { attendanceRate } from '@/utils/attendance';
import { DEMO_TODAY, previousWorkingDays } from '@/utils/date';

export interface TrendPoint {
  date: string;
  rate: number;
  attended: number;
  total: number;
}

export interface OrgSummary {
  organization: Organization;
  employees: number;
  activeClients: number;
  attendanceRate: number;
  openTasks: number;
}

export interface DepartmentSummary {
  key: string;
  name: LocalizedText;
  count: number;
}

export interface DashboardMetrics {
  employees: DemoState['employees'];
  activeEmployees: number;
  remoteEmployees: number;
  todayRecords: DemoState['attendance'];
  todayAttended: number;
  todayLate: number;
  todayAbsent: number;
  todayRemote: number;
  todayLeave: number;
  todayRate: number;
  yesterdayRate: number;
  attendanceDelta: number;
  tasks: DemoState['tasks'];
  taskCounts: Record<TaskStatus, number>;
  completionRate: number;
  openTasks: number;
  overdueTasks: number;
  clients: DemoState['clients'];
  activeClients: number;
  trend: TrendPoint[];
  departments: DepartmentSummary[];
  orgSummaries: OrgSummary[];
  activities: DemoState['activities'];
}

export function computeDashboard(state: DemoState, scope: string): DashboardMetrics {
  const employees = state.employees.filter(
    (employee) => scope === 'all' || employee.organizationId === scope,
  );
  const employeeIds = new Set(employees.map((employee) => employee.id));
  const scopedAttendance = state.attendance.filter((record) => employeeIds.has(record.employeeId));
  const todayRecords = scopedAttendance.filter((record) => record.date === DEMO_TODAY);
  const tasks = state.tasks.filter((task) => scope === 'all' || task.organizationId === scope);
  const clients = state.clients.filter((client) => scope === 'all' || client.organizationId === scope);

  const taskCounts: Record<TaskStatus, number> = {
    todo: 0,
    in_progress: 0,
    review: 0,
    done: 0,
  };
  for (const task of tasks) taskCounts[task.status] += 1;

  const trendDays = previousWorkingDays(DEMO_TODAY, 14);
  const trend = trendDays.map((date) => {
    const records = scopedAttendance.filter((record) => record.date === date);
    return {
      date,
      rate: attendanceRate(records),
      attended: records.filter(
        (record) => record.status === 'present' || record.status === 'late' || record.status === 'remote',
      ).length,
      total: records.length,
    };
  });

  const previousDay = previousWorkingDays(DEMO_TODAY, 2)[0] ?? DEMO_TODAY;
  const yesterdayRate = attendanceRate(scopedAttendance.filter((record) => record.date === previousDay));
  const todayRate = attendanceRate(todayRecords);

  const departmentMap = new Map<string, DepartmentSummary>();
  for (const employee of employees) {
    const existing = departmentMap.get(employee.department.en);
    if (existing) existing.count += 1;
    else {
      departmentMap.set(employee.department.en, {
        key: employee.department.en,
        name: employee.department,
        count: 1,
      });
    }
  }

  const orgSummaries = state.organizations.map((organization) => {
    const orgEmployees = state.employees.filter(
      (employee) => employee.organizationId === organization.id,
    );
    const orgEmployeeIds = new Set(orgEmployees.map((employee) => employee.id));
    const orgToday = state.attendance.filter(
      (record) => record.date === DEMO_TODAY && orgEmployeeIds.has(record.employeeId),
    );
    return {
      organization,
      employees: orgEmployees.length,
      activeClients: state.clients.filter(
        (client) => client.organizationId === organization.id && client.status === 'active',
      ).length,
      attendanceRate: attendanceRate(orgToday),
      openTasks: state.tasks.filter(
        (task) => task.organizationId === organization.id && task.status !== 'done',
      ).length,
    };
  });

  return {
    employees,
    activeEmployees: employees.filter((employee) => employee.status === 'active').length,
    remoteEmployees: employees.filter((employee) => employee.status === 'remote').length,
    todayRecords,
    todayAttended: todayRecords.filter(
      (record) => record.status === 'present' || record.status === 'late' || record.status === 'remote',
    ).length,
    todayLate: todayRecords.filter((record) => record.status === 'late').length,
    todayAbsent: todayRecords.filter((record) => record.status === 'absent').length,
    todayRemote: todayRecords.filter((record) => record.status === 'remote').length,
    todayLeave: todayRecords.filter((record) => record.status === 'leave').length,
    todayRate,
    yesterdayRate,
    attendanceDelta: Math.round((todayRate - yesterdayRate) * 10) / 10,
    tasks,
    taskCounts,
    completionRate: tasks.length === 0 ? 0 : Math.round((taskCounts.done / tasks.length) * 100),
    openTasks: tasks.filter((task) => task.status !== 'done').length,
    overdueTasks: tasks.filter((task) => task.status !== 'done' && task.dueDate < DEMO_TODAY).length,
    clients,
    activeClients: clients.filter((client) => client.status === 'active').length,
    trend,
    departments: [...departmentMap.values()].sort((a, b) => b.count - a.count),
    orgSummaries,
    activities: state.activities
      .filter((activity) => scope === 'all' || activity.organizationId === scope)
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 6),
  };
}

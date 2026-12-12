import type {
  AttendanceRecord,
  AttendanceStatus,
  DemoState,
  Employee,
  LocalizedText,
  Task,
  TaskPriority,
  TaskStatus,
} from '@/types';
import { attendanceRate } from '@/utils/attendance';
import { DEMO_TODAY } from '@/utils/date';

export interface DailyAttendanceRow {
  date: string;
  total: number;
  present: number;
  late: number;
  absent: number;
  remote: number;
  leave: number;
  rate: number;
}

export interface DepartmentReportRow {
  key: string;
  name: LocalizedText;
  employees: number;
  rate: number;
  averageHours: number;
  late: number;
}

export interface AttendanceReport {
  records: AttendanceRecord[];
  workdays: number;
  rate: number;
  averageHours: number;
  late: number;
  absences: number;
  remote: number;
  present: number;
  leave: number;
  statusCounts: Record<AttendanceStatus, number>;
  daily: DailyAttendanceRow[];
  departments: DepartmentReportRow[];
}

export interface PerformanceReportRow {
  employee: Employee;
  attendance: number;
  tasksAssigned: number;
  tasksDone: number;
  completion: number;
  score: number;
  overdue: number;
}

export interface TaskReport {
  tasks: Task[];
  statusCounts: Record<TaskStatus, number>;
  priorityCounts: Record<TaskPriority, number>;
  completed: number;
  overdue: Task[];
}

export interface ReportsData {
  attendance: AttendanceReport;
  performance: PerformanceReportRow[];
  tasks: TaskReport;
}

function inRange(date: string, from: string, to: string): boolean {
  return date >= from && date <= to;
}

export function computeReports(
  state: DemoState,
  from: string,
  to: string,
  scope: string,
): ReportsData {
  const employees = state.employees.filter(
    (employee) => scope === 'all' || employee.organizationId === scope,
  );
  const employeeMap = new Map(employees.map((employee) => [employee.id, employee]));
  const records = state.attendance.filter(
    (record) => employeeMap.has(record.employeeId) && inRange(record.date, from, to),
  );
  const dates = [...new Set(records.map((record) => record.date))].sort();

  const statusCounts: Record<AttendanceStatus, number> = {
    present: 0,
    late: 0,
    absent: 0,
    remote: 0,
    leave: 0,
  };
  records.forEach((record) => {
    statusCounts[record.status] += 1;
  });

  const timed = records.filter((record) => record.workHours > 0);
  const daily = dates.map((dateValue) => {
    const dayRecords = records.filter((record) => record.date === dateValue);
    const counts: Record<AttendanceStatus, number> = {
      present: 0,
      late: 0,
      absent: 0,
      remote: 0,
      leave: 0,
    };
    dayRecords.forEach((record) => {
      counts[record.status] += 1;
    });
    return {
      date: dateValue,
      total: dayRecords.length,
      present: counts.present,
      late: counts.late,
      absent: counts.absent,
      remote: counts.remote,
      leave: counts.leave,
      rate: attendanceRate(dayRecords),
    };
  });

  const departmentMap = new Map<string, { name: LocalizedText; records: AttendanceRecord[]; employeeIds: Set<string> }>();
  for (const record of records) {
    const employee = employeeMap.get(record.employeeId);
    if (!employee) continue;
    const key = employee.department.en;
    const current = departmentMap.get(key);
    if (current) {
      current.records.push(record);
      current.employeeIds.add(employee.id);
    } else {
      departmentMap.set(key, {
        name: employee.department,
        records: [record],
        employeeIds: new Set([employee.id]),
      });
    }
  }

  const departments: DepartmentReportRow[] = [...departmentMap.entries()]
    .map(([key, value]) => {
      const timedRecords = value.records.filter((record) => record.workHours > 0);
      return {
        key,
        name: value.name,
        employees: value.employeeIds.size,
        rate: attendanceRate(value.records),
        averageHours:
          timedRecords.length === 0
            ? 0
            : Math.round(
                (timedRecords.reduce((sum, record) => sum + record.workHours, 0) /
                  timedRecords.length) *
                  100,
              ) / 100,
        late: value.records.filter((record) => record.status === 'late').length,
      };
    })
    .sort((a, b) => b.rate - a.rate);

  const attendance: AttendanceReport = {
    records,
    workdays: dates.length,
    rate: attendanceRate(records),
    averageHours:
      timed.length === 0
        ? 0
        : Math.round((timed.reduce((sum, record) => sum + record.workHours, 0) / timed.length) * 100) / 100,
    late: statusCounts.late,
    absences: statusCounts.absent,
    remote: statusCounts.remote,
    present: statusCounts.present,
    leave: statusCounts.leave,
    statusCounts,
    daily,
    departments,
  };

  const tasksInRange = state.tasks.filter(
    (task) =>
      (scope === 'all' || task.organizationId === scope) && inRange(task.dueDate, from, to),
  );

  const performance: PerformanceReportRow[] = employees
    .map((employee) => {
      const employeeRecords = records.filter((record) => record.employeeId === employee.id);
      const employeeTasks = tasksInRange.filter((task) => task.assignedTo === employee.id);
      const tasksDone = employeeTasks.filter((task) => task.status === 'done').length;
      const completion = employeeTasks.length === 0 ? 0 : (tasksDone / employeeTasks.length) * 100;
      const attendanceValue = attendanceRate(employeeRecords);
      const score =
        employeeTasks.length === 0
          ? attendanceValue
          : attendanceValue * 0.6 + completion * 0.4;
      return {
        employee,
        attendance: attendanceValue,
        tasksAssigned: employeeTasks.length,
        tasksDone,
        completion,
        score,
        overdue: employeeTasks.filter((task) => task.status !== 'done' && task.dueDate < DEMO_TODAY).length,
      };
    })
    .filter((row) => row.tasksAssigned > 0 || row.attendance > 0)
    .sort((a, b) => b.score - a.score);

  const taskStatusCounts: Record<TaskStatus, number> = {
    todo: 0,
    in_progress: 0,
    review: 0,
    done: 0,
  };
  const priorityCounts: Record<TaskPriority, number> = {
    low: 0,
    medium: 0,
    high: 0,
    urgent: 0,
  };
  tasksInRange.forEach((task) => {
    taskStatusCounts[task.status] += 1;
    priorityCounts[task.priority] += 1;
  });

  return {
    attendance,
    performance,
    tasks: {
      tasks: tasksInRange,
      statusCounts: taskStatusCounts,
      priorityCounts,
      completed: taskStatusCounts.done,
      overdue: tasksInRange.filter((task) => task.status !== 'done' && task.dueDate < DEMO_TODAY),
    },
  };
}

export function daysOverdue(dueDate: string): number {
  return Math.max(
    1,
    Math.round(
      (new Date(`${DEMO_TODAY}T12:00:00`).getTime() -
        new Date(`${dueDate}T12:00:00`).getTime()) /
        86_400_000,
    ),
  );
}

import type {
  AttendanceRecord,
  CertificateLog,
  Client,
  ClientDraft,
  DemoPreferences,
  DemoState,
  Employee,
  EmployeeDraft,
  JobTitle,
  JobTitleDraft,
  Organization,
  OrganizationDraft,
  Task,
  TaskDraft,
} from '@/types';
import { createSeedState } from '@/data/seed';
import { createId } from '@/utils/random';

export interface DemoActions {
  updatePreferences: (patch: Partial<DemoPreferences>) => void;
  addEmployee: (draft: EmployeeDraft) => void;
  updateEmployee: (id: string, draft: EmployeeDraft) => void;
  updateAttendance: (id: string, patch: Partial<AttendanceRecord>) => void;
  addTask: (draft: TaskDraft) => void;
  updateTask: (id: string, patch: Partial<Task>) => void;
  addClient: (draft: ClientDraft) => void;
  updateClient: (id: string, draft: ClientDraft) => void;
  addJobTitle: (draft: JobTitleDraft) => void;
  updateJobTitle: (id: string, draft: JobTitleDraft) => void;
  addOrganization: (draft: OrganizationDraft) => void;
  updateOrganization: (id: string, draft: OrganizationDraft) => void;
  addCertificateLog: (log: CertificateLog) => void;
  resetDemo: () => void;
}

const demoAdministrator = { ar: 'مدير العرض', en: 'Demo administrator' };

function nextNumericCode(items: Array<{ employeeCode?: string; code?: string }>, prefix: string): string {
  const max = items.reduce((current, item) => {
    const raw = item.employeeCode ?? item.code ?? '';
    const numeric = Number(raw.replace(/\D/g, '')) || 1000;
    return Math.max(current, numeric);
  }, 1000);
  return `${prefix}-${max + 1}`;
}

export function createDemoActions(
  setState: (updater: (state: DemoState) => DemoState) => void,
): DemoActions {
  const addActivity = (
    state: DemoState,
    activity: DemoState['activities'][number],
  ): DemoState => ({
    ...state,
    activities: [activity, ...state.activities].slice(0, 24),
  });

  const activityBase = () => ({ id: createId('act'), date: new Date().toISOString() });

  return {
    updatePreferences(patch) {
      setState((state) => ({
        ...state,
        preferences: { ...state.preferences, ...patch },
      }));
    },

    addEmployee(draft) {
      setState((state) => {
        const employee: Employee = {
          ...draft,
          id: createId('emp'),
          employeeCode: draft.employeeCode || nextNumericCode(state.employees, 'EMP'),
        };
        return addActivity(
          { ...state, employees: [employee, ...state.employees] },
          {
            ...activityBase(),
            type: 'employee',
            title: { ar: 'موظف جديد', en: 'Employee added' },
            detail: employee.name,
            actor: state.organizations.find((org) => org.id === employee.organizationId)?.managerName ?? demoAdministrator,
            organizationId: employee.organizationId,
          },
        );
      });
    },

    updateEmployee(id, draft) {
      setState((state) => {
        const previous = state.employees.find((employee) => employee.id === id);
        if (!previous) return state;
        const updated: Employee = {
          ...previous,
          ...draft,
          id,
          employeeCode: previous.employeeCode,
        };
        return addActivity(
          {
            ...state,
            employees: state.employees.map((employee) => (employee.id === id ? updated : employee)),
          },
          {
            ...activityBase(),
            type: 'employee',
            title: { ar: 'تحديث بيانات موظف', en: 'Employee updated' },
            detail: updated.name,
            actor: demoAdministrator,
            organizationId: updated.organizationId,
          },
        );
      });
    },

    updateAttendance(id, patch) {
      setState((state) => {
        const record = state.attendance.find((item) => item.id === id);
        if (!record) return state;
        const employee = state.employees.find((item) => item.id === record.employeeId);
        const updated = { ...record, ...patch };
        return addActivity(
          {
            ...state,
            attendance: state.attendance.map((item) => (item.id === id ? updated : item)),
          },
          {
            ...activityBase(),
            type: 'attendance',
            title: { ar: 'تحديث حضور', en: 'Attendance updated' },
            detail: {
              ar: `تم تحديث سجل ${employee?.name.ar ?? ''} بتاريخ ${updated.date}`,
              en: `Record updated for ${employee?.name.en ?? ''} on ${updated.date}`,
            },
            actor: demoAdministrator,
            organizationId: employee?.organizationId ?? state.organizations[0]!.id,
          },
        );
      });
    },

    addTask(draft) {
      setState((state) => {
        const task: Task = {
          ...draft,
          id: createId('task'),
          code: nextNumericCode(state.tasks, 'TSK'),
          createdAt: new Date().toISOString(),
          createdBy: demoAdministrator,
        };
        return addActivity(
          { ...state, tasks: [task, ...state.tasks] },
          {
            ...activityBase(),
            type: 'task',
            title: { ar: 'مهمة جديدة', en: 'Task created' },
            detail: task.title,
            actor: task.createdBy,
            organizationId: task.organizationId,
          },
        );
      });
    },

    updateTask(id, patch) {
      setState((state) => {
        const previous = state.tasks.find((task) => task.id === id);
        if (!previous) return state;
        const updated = { ...previous, ...patch };
        const moved = patch.status && patch.status !== previous.status;
        return addActivity(
          {
            ...state,
            tasks: state.tasks.map((task) => (task.id === id ? updated : task)),
          },
          {
            ...activityBase(),
            type: 'task',
            title: moved
              ? { ar: 'نقل مهمة', en: 'Task moved' }
              : { ar: 'تحديث مهمة', en: 'Task updated' },
            detail: updated.title,
            actor: demoAdministrator,
            organizationId: updated.organizationId,
          },
        );
      });
    },

    addClient(draft) {
      setState((state) => {
        const client: Client = { ...draft, id: createId('client') };
        return addActivity(
          { ...state, clients: [client, ...state.clients] },
          {
            ...activityBase(),
            type: 'client',
            title: { ar: 'عميل جديد', en: 'Client added' },
            detail: client.name,
            actor: demoAdministrator,
            organizationId: client.organizationId,
          },
        );
      });
    },

    updateClient(id, draft) {
      setState((state) => {
        const current = state.clients.find((client) => client.id === id);
        if (!current) return state;
        const updated: Client = { ...current, ...draft, id };
        return addActivity(
          {
            ...state,
            clients: state.clients.map((client) => (client.id === id ? updated : client)),
          },
          {
            ...activityBase(),
            type: 'client',
            title: { ar: 'تحديث عميل', en: 'Client updated' },
            detail: updated.name,
            actor: demoAdministrator,
            organizationId: updated.organizationId,
          },
        );
      });
    },

    addJobTitle(draft) {
      setState((state) => {
        const title: JobTitle = { ...draft, id: createId('jt') };
        return { ...state, jobTitles: [title, ...state.jobTitles] };
      });
    },

    updateJobTitle(id, draft) {
      setState((state) => ({
        ...state,
        jobTitles: state.jobTitles.map((title) =>
          title.id === id ? { ...title, ...draft, id } : title,
        ),
      }));
    },

    addOrganization(draft) {
      setState((state) => {
        const org: Organization = { ...draft, id: createId('org') };
        return { ...state, organizations: [...state.organizations, org] };
      });
    },

    updateOrganization(id, draft) {
      setState((state) => ({
        ...state,
        organizations: state.organizations.map((org) =>
          org.id === id ? { ...org, ...draft, id } : org,
        ),
      }));
    },

    addCertificateLog(log) {
      setState((state) => {
        const selected = state.employees.filter((employee) => log.employeeIds.includes(employee.id));
        const detail = {
          ar: `شهادات لعدد ${selected.length} موظفين — ${selected
            .slice(0, 2)
            .map((employee) => employee.name.ar)
            .join('، ')}`,
          en: `Certificates for ${selected.length} employees — ${selected
            .slice(0, 2)
            .map((employee) => employee.name.en)
            .join(', ')}`,
        };
        return addActivity(
          { ...state, certificates: [log, ...state.certificates].slice(0, 20) },
          {
            ...activityBase(),
            type: 'certificate',
            title: { ar: 'توليد شهادات', en: 'Certificates generated' },
            detail,
            actor: log.issuedBy,
            organizationId: log.organizationId,
          },
        );
      });
    },

    resetDemo() {
      setState(() => createSeedState());
    },
  };
}

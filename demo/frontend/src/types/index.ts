export type Language = 'ar' | 'en';
export type Direction = 'rtl' | 'ltr';
export type DemoRole = 'admin' | 'viewer';
export type OrganizationScope = 'all' | string;

export interface LocalizedText {
  ar: string;
  en: string;
}

export type OrganizationStatus = 'active' | 'inactive';
export type EmployeeStatus = 'active' | 'remote' | 'on_leave' | 'inactive';
export type EmployeeLevel = 'junior' | 'mid' | 'senior' | 'lead';
export type AttendanceStatus = 'present' | 'late' | 'absent' | 'remote' | 'leave';
export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type ClientStatus = 'active' | 'inactive';

export interface Organization {
  id: string;
  name: LocalizedText;
  legalName: LocalizedText;
  shortName: string;
  industry: LocalizedText;
  city: LocalizedText;
  address: LocalizedText;
  email: string;
  phone: string;
  crNumber: string;
  laborOfficeId: string;
  managerName: LocalizedText;
  foundedAt: string;
  status: OrganizationStatus;
  accent: 'emerald' | 'amber';
}

export interface JobTitle {
  id: string;
  title: LocalizedText;
  department: LocalizedText;
  level: EmployeeLevel;
  defaultDuties: LocalizedText[];
}

export interface Employee {
  id: string;
  employeeCode: string;
  name: LocalizedText;
  email: string;
  phone: string;
  nationalId: string;
  organizationId: string;
  jobTitleId: string;
  department: LocalizedText;
  joiningDate: string;
  status: EmployeeStatus;
  attendancePercentage: number;
  monthlyWorkHours: number;
  contractType: 'full_time' | 'part_time' | 'contract';
  managerName: LocalizedText | null;
  avatarTone: AvatarTone;
}

export type AvatarTone =
  | 'emerald'
  | 'teal'
  | 'blue'
  | 'indigo'
  | 'violet'
  | 'amber'
  | 'rose'
  | 'slate';

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: string;
  status: AttendanceStatus;
  checkIn: string | null;
  checkOut: string | null;
  workHours: number;
  note?: LocalizedText;
}

export interface Task {
  id: string;
  code: string;
  title: LocalizedText;
  description: LocalizedText;
  organizationId: string;
  assignedTo: string;
  clientId: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  progress: number;
  dueDate: string;
  createdAt: string;
  createdBy: LocalizedText;
}

export interface Client {
  id: string;
  name: LocalizedText;
  organizationId: string;
  industry: LocalizedText;
  city: LocalizedText;
  address: LocalizedText;
  contactName: LocalizedText;
  email: string;
  phone: string;
  crNumber: string;
  laborOfficeId: string;
  workforceSize: number;
  status: ClientStatus;
  joinedAt: string;
  accent: AvatarTone;
}

export type ActivityType =
  | 'employee'
  | 'attendance'
  | 'task'
  | 'client'
  | 'certificate'
  | 'settings';

export interface ActivityEvent {
  id: string;
  type: ActivityType;
  title: LocalizedText;
  detail: LocalizedText;
  actor: LocalizedText;
  date: string;
  organizationId: string;
}

export interface CertificateLog {
  id: string;
  employeeIds: string[];
  template: CertificateTemplate;
  kind: CertificateKind;
  issuedAt: string;
  issuedBy: LocalizedText;
  organizationId: string;
}

export type CertificateTemplate = 'classic' | 'modern' | 'minimal';
export type CertificateKind = 'appreciation' | 'training' | 'employee_month';

export interface DemoPreferences {
  language: Language;
  role: DemoRole;
  activeOrganizationId: OrganizationScope;
  showDemoBanner: boolean;
  reduceMotion: boolean;
}

export interface DemoState {
  version: number;
  seededAt: string;
  organizations: Organization[];
  jobTitles: JobTitle[];
  employees: Employee[];
  attendance: AttendanceRecord[];
  tasks: Task[];
  clients: Client[];
  activities: ActivityEvent[];
  certificates: CertificateLog[];
  preferences: DemoPreferences;
}

export type EmployeeDraft = Omit<Employee, 'id' | 'employeeCode'> & {
  employeeCode?: string;
};
export type ClientDraft = Omit<Client, 'id'>;
export type TaskDraft = Omit<Task, 'id' | 'code' | 'createdAt' | 'createdBy'>;
export type OrganizationDraft = Omit<Organization, 'id'>;
export type JobTitleDraft = Omit<JobTitle, 'id'>;

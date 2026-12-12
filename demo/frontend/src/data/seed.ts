import type {
  ActivityEvent,
  AttendanceRecord,
  AttendanceStatus,
  CertificateLog,
  Client,
  DemoState,
  Employee,
  EmployeeStatus,
  JobTitle,
  LocalizedText,
  Organization,
  Task,
  TaskPriority,
  TaskStatus,
} from '@/types';
import {
  addDays,
  DEMO_TODAY,
  localized,
  toIsoDate,
  toDate,
  workingDaysBetween,
} from '@/utils/date';
import { createRandom, randomInt } from '@/utils/random';
import { calculateWorkHours } from '@/utils/attendance';

export const STORAGE_KEY = 'skillup.showcase.demo.v1';
const SEED = 20261210;

const organizations: Organization[] = [
  {
    id: 'org-nawa',
    name: {
      ar: 'شركة الابتكار الرقمي المحدودة',
      en: 'Digital Innovation Co.',
    },
    legalName: {
      ar: 'شركة الابتكار الرقمي المحدودة',
      en: 'Digital Innovation Co. Ltd.',
    },
    shortName: 'DIC',
    industry: { ar: 'التقنية والحلول الرقمية', en: 'Technology & digital solutions' },
    city: { ar: 'الرياض', en: 'Riyadh' },
    address: {
      ar: 'طريق الملك فهد، حي العليا، الرياض',
      en: 'King Fahd Road, Al Olaya, Riyadh',
    },
    email: 'hello@digital-innovation.example',
    phone: '+966 11 420 8830',
    crNumber: '1010892341',
    laborOfficeId: 'LO-7823412',
    managerName: { ar: 'محمود كمال', en: 'Mahmoud Kamal' },
    foundedAt: '2017-04-10',
    status: 'active',
    accent: 'emerald',
  },
  {
    id: 'org-ofoq',
    name: {
      ar: 'مجموعة الأفق للاستشارات وحلول الأعمال',
      en: 'Horizon Consulting Group',
    },
    legalName: {
      ar: 'مجموعة الأفق للاستشارات وحلول الأعمال',
      en: 'Horizon Consulting Group Ltd.',
    },
    shortName: 'HCG',
    industry: { ar: 'الاستشارات وخدمات الأعمال', en: 'Consulting & business services' },
    city: { ar: 'جدة', en: 'Jeddah' },
    address: {
      ar: 'شارع التحلية، حي الروضة، جدة',
      en: 'Tahlia Street, Al Rawdah, Jeddah',
    },
    email: 'contact@horizon-consulting.example',
    phone: '+966 12 610 4472',
    crNumber: '4030765123',
    laborOfficeId: 'LO-4419823',
    managerName: { ar: 'سارة الشمري', en: 'Sara Al-Shammari' },
    foundedAt: '2014-09-01',
    status: 'active',
    accent: 'amber',
  },
];

interface JobTitleSeed extends JobTitle {
  seedEmployees?: number;
}

const jobTitles: JobTitleSeed[] = [
  {
    id: 'jt-hr',
    title: { ar: 'أخصائي موارد بشرية', en: 'HR Specialist' },
    department: { ar: 'الموارد البشرية', en: 'Human Resources' },
    level: 'mid',
    defaultDuties: [
      { ar: 'مراجعة سجلات الموظفين وتحديثها شهريًا', en: 'Review and update employee records monthly' },
      { ar: 'متابعة إجراءات التوظيف والتهيئة', en: 'Coordinate recruitment and onboarding steps' },
      { ar: 'إعداد ملخصات الحضور للرواتب', en: 'Prepare attendance summaries for payroll' },
    ],
  },
  {
    id: 'jt-eng',
    title: { ar: 'مهندس برمجيات', en: 'Software Engineer' },
    department: { ar: 'الهندسة والتقنية', en: 'Engineering & Technology' },
    level: 'senior',
    defaultDuties: [
      { ar: 'تطوير وصيانة واجهات المنصة', en: 'Build and maintain platform interfaces' },
      { ar: 'مراجعة الكود ومعالجة الملاحظات التقنية', en: 'Review code and resolve technical findings' },
    ],
  },
  {
    id: 'jt-acc',
    title: { ar: 'محاسب أول', en: 'Senior Accountant' },
    department: { ar: 'المالية', en: 'Finance' },
    level: 'senior',
    defaultDuties: [
      { ar: 'إعداد القيود الشهرية ومراجعة الحسابات', en: 'Prepare monthly entries and reconcile accounts' },
      { ar: 'التحقق من مسير الرواتب قبل الاعتماد', en: 'Validate payroll registers before approval' },
    ],
  },
  {
    id: 'jt-sales',
    title: { ar: 'تنفيذي مبيعات', en: 'Sales Executive' },
    department: { ar: 'المبيعات', en: 'Sales' },
    level: 'mid',
    defaultDuties: [
      { ar: 'متابعة الفرص التجارية الجديدة', en: 'Track new commercial opportunities' },
      { ar: 'تحديث تقارير خط المبيعات أسبوعيًا', en: 'Update pipeline reports weekly' },
    ],
  },
  {
    id: 'jt-pm',
    title: { ar: 'مدير مشاريع', en: 'Project Manager' },
    department: { ar: 'إدارة المشاريع', en: 'Project Management' },
    level: 'lead',
    defaultDuties: [
      { ar: 'إدارة خطة التسليم ومتابعة المخاطر', en: 'Own the delivery plan and track risks' },
      { ar: 'تنسيق اجتماعات العملاء الدورية', en: 'Coordinate recurring client meetings' },
      { ar: 'مراجعة مهام الفريق وتحديث الحالة', en: 'Review team tasks and update status' },
    ],
  },
  {
    id: 'jt-ops',
    title: { ar: 'منسق عمليات', en: 'Operations Coordinator' },
    department: { ar: 'العمليات', en: 'Operations' },
    level: 'junior',
    defaultDuties: [
      { ar: 'تنسيق الجداول التشغيلية الأسبوعية', en: 'Coordinate weekly operational schedules' },
      { ar: 'متابعة متطلبات المواقع والزيارات', en: 'Follow up on site requirements and visits' },
    ],
  },
  {
    id: 'jt-cs',
    title: { ar: 'مسؤول نجاح العملاء', en: 'Client Success Officer' },
    department: { ar: 'نجاح العملاء', en: 'Client Success' },
    level: 'mid',
    defaultDuties: [
      { ar: 'مراجعة صحة حسابات العملاء شهريًا', en: 'Review client account health monthly' },
      { ar: 'إعداد تقارير الخدمة وتوثيق الملاحظات', en: 'Prepare service reports and log feedback' },
    ],
  },
  {
    id: 'jt-data',
    title: { ar: 'محلل بيانات', en: 'Data Analyst' },
    department: { ar: 'البيانات والتحليلات', en: 'Data & Analytics' },
    level: 'mid',
    defaultDuties: [
      { ar: 'بناء تقارير القوى العاملة الشهرية', en: 'Build monthly workforce reports' },
      { ar: 'مراجعة جودة بيانات الحضور', en: 'Audit attendance data quality' },
    ],
  },
  {
    id: 'jt-rec',
    title: { ar: 'أخصائي توظيف', en: 'Recruitment Specialist' },
    department: { ar: 'الموارد البشرية', en: 'Human Resources' },
    level: 'mid',
    defaultDuties: [
      { ar: 'إدارة مسار المرشحين والمقابلات', en: 'Manage candidate pipelines and interviews' },
      { ar: 'تحديث مكتبة الأوصاف الوظيفية', en: 'Maintain the job description library' },
    ],
  },
  {
    id: 'jt-pay',
    title: { ar: 'مسؤول رواتب', en: 'Payroll Officer' },
    department: { ar: 'المالية', en: 'Finance' },
    level: 'junior',
    defaultDuties: [
      { ar: 'التحقق من مدخلات الرواتب والمستحقات', en: 'Validate payroll inputs and entitlements' },
      { ar: 'أرشفة مستندات الرواتب الشهرية', en: 'Archive monthly payroll documents' },
    ],
  },
];

const namePairs: Array<[string, string]> = [
  ['Ahmed Al-Harbi', 'أحمد الحربي'],
  ['Sarah Al-Qahtani', 'سارة القحطاني'],
  ['Omar Al-Otaibi', 'عمر العتيبي'],
  ['Noura Al-Shammari', 'نورة الشمري'],
  ['Khalid Al-Dosari', 'خالد الدوسري'],
  ['Layan Al-Ghamdi', 'ليان الغامدي'],
  ['Mohammed Al-Zahrani', 'محمد الزهراني'],
  ['Reem Al-Mutairi', 'ريم المطيري'],
  ['Abdullah Al-Subaie', 'عبدالله السبيعي'],
  ['Jawaher Al-Asiri', 'جواهر العسيري'],
  ['Fahad Al-Balawi', 'فهد البلوي'],
  ['Mona Al-Ansari', 'منى الأنصاري'],
  ['Yousef Al-Shehri', 'يوسف الشهري'],
  ['Haya Al-Ajlan', 'هيلة العجلان'],
  ['Sultan Al-Rashidi', 'سلطان الرشيدي'],
  ['Dana Al-Khalidi', 'دانة الخالدي'],
  ['Turki Al-Saleh', 'تركي الصالح'],
  ['Amal Al-Naimi', 'أمل النعيمي'],
  ['Majed Al-Juhani', 'ماجد الجهني'],
  ['Shahd Al-Sahli', 'شهد السهلي'],
  ['Badr Al-Harbi', 'بدر الحربي'],
  ['Raghad Al-Qahtani', 'رغد القحطاني'],
  ['Saad Al-Otaibi', 'سعد العتيبي'],
  ['Jumana Al-Shammari', 'جمانة الشمري'],
  ['Nawaf Al-Dosari', 'نواف الدوسري'],
  ['Abeer Al-Ghamdi', 'عبير الغامدي'],
  ['Rashid Al-Zahrani', 'راشد الزهراني'],
  ['Lama Al-Mutairi', 'لمى المطيري'],
  ['Faisal Al-Subaie', 'فيصل السبيعي'],
  ['Arwa Al-Asiri', 'أروى العسيري'],
  ['Ziyad Al-Balawi', 'زياد البلوي'],
  ['Tahani Al-Ansari', 'تهاني الأنصاري'],
  ['Adel Al-Shehri', 'عادل الشهري'],
  ['Maha Al-Ajlan', 'مها العجلان'],
  ['Waleed Al-Rashidi', 'وليد الرشيدي'],
  ['Salma Al-Khalidi', 'سلمى الخالدي'],
  ['Hassan Al-Saleh', 'حسان الصالح'],
  ['Wafa Al-Naimi', 'وفاء النعيمي'],
  ['Iyad Al-Juhani', 'إياد الجهني'],
  ['Bushra Al-Sahli', 'بشرى السهلي'],
];

const avatarTones = ['emerald', 'teal', 'blue', 'indigo', 'violet', 'amber', 'rose', 'slate'] as const;
const statusOverrides: Record<number, EmployeeStatus> = {
  4: 'remote',
  9: 'remote',
  14: 'remote',
  19: 'remote',
  24: 'remote',
  29: 'remote',
  34: 'remote',
  39: 'remote',
  7: 'on_leave',
  18: 'on_leave',
  31: 'on_leave',
  17: 'inactive',
  38: 'inactive',
};

function slugEmail(name: string, orgId: string): string {
  const [first = '', ...rest] = name.toLowerCase().split(' ');
  const last = rest.join('').replaceAll('-', '');
  return `${first}.${last}@${orgId === 'org-nawa' ? 'nawa' : 'ofoq'}.example`;
}

function buildEmployees(): Employee[] {
  return namePairs.map(([english, arabic], index) => {
    const organization = organizations[index < 22 ? 0 : 1]!;
    const job = jobTitles[index % jobTitles.length]!;
    const attendancePercentage = [100, 90, 95, 85, 80, 100, 75, 90][index % 8]!;
    const joining = new Date(toDate('2022-02-15'));
    joining.setDate(joining.getDate() + index * 38);
    return {
      id: `emp-${String(index + 1).padStart(3, '0')}`,
      employeeCode: `EMP-${1001 + index}`,
      name: { ar: arabic, en: english },
      email: slugEmail(english, organization.id),
      phone: `+9665${String(30_000_000 + index * 123_457).slice(-8)}`,
      nationalId: `10987${String(65_432 + index).padStart(5, '0')}`,
      organizationId: organization.id,
      jobTitleId: job.id,
      department: job.department,
      joiningDate: toIsoDate(joining),
      status: statusOverrides[index] ?? 'active',
      attendancePercentage,
      monthlyWorkHours: Math.round((176 * attendancePercentage) / 100),
      contractType: index % 13 === 0 ? 'contract' : index % 17 === 0 ? 'part_time' : 'full_time',
      managerName: organization.managerName,
      avatarTone: avatarTones[index % avatarTones.length]!,
    };
  });
}

const clients: Client[] = [
  {
    id: 'client-safa',
    name: { ar: 'صفا للتجزئة', en: 'Safa Retail Group' },
    organizationId: 'org-nawa',
    industry: { ar: 'التجزئة والاستهلاك', en: 'Retail & consumer' },
    city: { ar: 'الرياض', en: 'Riyadh' },
    address: { ar: 'حي الياسمين، الرياض', en: 'Al Yasmin, Riyadh' },
    contactName: { ar: 'نورة الحربي', en: 'Noura Al-Harbi' },
    email: 'noura@safa-retail.example',
    phone: '+966 11 884 2210',
    crNumber: '1010456789',
    laborOfficeId: 'LO-5520148',
    workforceSize: 24,
    status: 'active',
    joinedAt: '2024-02-18',
    accent: 'emerald',
  },
  {
    id: 'client-najd',
    name: { ar: 'نجد للخدمات اللوجستية', en: 'Najd Logistics' },
    organizationId: 'org-ofoq',
    industry: { ar: 'اللوجستيات والنقل', en: 'Logistics & transport' },
    city: { ar: 'جدة', en: 'Jeddah' },
    address: { ar: 'المنطقة الصناعية، جدة', en: 'Industrial City, Jeddah' },
    contactName: { ar: 'ماجد العتيبي', en: 'Majed Al-Otaibi' },
    email: 'majed@najd-logistics.example',
    phone: '+966 12 745 9031',
    crNumber: '4030198765',
    laborOfficeId: 'LO-4410657',
    workforceSize: 36,
    status: 'active',
    joinedAt: '2023-08-06',
    accent: 'blue',
  },
  {
    id: 'client-blue',
    name: { ar: 'الميناء الأزرق للأغذية', en: 'Blue Harbor Foods' },
    organizationId: 'org-ofoq',
    industry: { ar: 'الأغذية والمشروبات', en: 'Food & beverage' },
    city: { ar: 'الدمام', en: 'Dammam' },
    address: { ar: 'حي الفيصلية، الدمام', en: 'Al Faisaliyah, Dammam' },
    contactName: { ar: 'ريم الدوسري', en: 'Reem Al-Dosari' },
    email: 'reem@blueharbor.example',
    phone: '+966 13 902 4468',
    crNumber: '2050119842',
    laborOfficeId: 'LO-6631280',
    workforceSize: 18,
    status: 'active',
    joinedAt: '2025-01-12',
    accent: 'teal',
  },
  {
    id: 'client-qimam',
    name: { ar: 'قمم للرعاية الصحية', en: 'Qimam Health' },
    organizationId: 'org-nawa',
    industry: { ar: 'الرعاية الصحية', en: 'Healthcare' },
    city: { ar: 'الرياض', en: 'Riyadh' },
    address: { ar: 'حي الصحافة، الرياض', en: 'Al Sahafah, Riyadh' },
    contactName: { ar: 'عبدالله الشمري', en: 'Abdullah Al-Shammari' },
    email: 'abdullah@qimam-health.example',
    phone: '+966 11 291 7754',
    crNumber: '1010773312',
    laborOfficeId: 'LO-7829910',
    workforceSize: 42,
    status: 'active',
    joinedAt: '2022-11-20',
    accent: 'violet',
  },
  {
    id: 'client-rowad',
    name: { ar: 'رواد التعليم', en: 'Rowad Education' },
    organizationId: 'org-ofoq',
    industry: { ar: 'التعليم والتدريب', en: 'Education & training' },
    city: { ar: 'جدة', en: 'Jeddah' },
    address: { ar: 'حي الحمراء، جدة', en: 'Al Hamra, Jeddah' },
    contactName: { ar: 'هيلة الغامدي', en: 'Haya Al-Ghamdi' },
    email: 'haya@rowad-education.example',
    phone: '+966 12 338 6205',
    crNumber: '4030882145',
    laborOfficeId: 'LO-4417783',
    workforceSize: 27,
    status: 'active',
    joinedAt: '2024-09-03',
    accent: 'amber',
  },
  {
    id: 'client-osool',
    name: { ar: 'أصول العقارية', en: 'Osool Real Estate' },
    organizationId: 'org-nawa',
    industry: { ar: 'العقارات والتطوير', en: 'Real estate & development' },
    city: { ar: 'الرياض', en: 'Riyadh' },
    address: { ar: 'حي الملقا، الرياض', en: 'Al Malqa, Riyadh' },
    contactName: { ar: 'سلطان القحطاني', en: 'Sultan Al-Qahtani' },
    email: 'sultan@osool.example',
    phone: '+966 11 672 1189',
    crNumber: '1010665233',
    laborOfficeId: 'LO-7824560',
    workforceSize: 15,
    status: 'inactive',
    joinedAt: '2023-03-27',
    accent: 'slate',
  },
  {
    id: 'client-awtad',
    name: { ar: 'أعمدة الصناعية', en: 'Awtad Industrial' },
    organizationId: 'org-ofoq',
    industry: { ar: 'التصنيع الصناعي', en: 'Industrial manufacturing' },
    city: { ar: 'الدمام', en: 'Dammam' },
    address: { ar: 'المدينة الصناعية الثانية، الدمام', en: 'Second Industrial City, Dammam' },
    contactName: { ar: 'فهد البلوي', en: 'Fahad Al-Balawi' },
    email: 'fahad@awtad-industrial.example',
    phone: '+966 13 481 3067',
    crNumber: '2050338791',
    laborOfficeId: 'LO-6635541',
    workforceSize: 31,
    status: 'active',
    joinedAt: '2024-06-15',
    accent: 'rose',
  },
  {
    id: 'client-misk',
    name: { ar: 'مسك للاستوديو الإبداعي', en: 'Misk Creative Studio' },
    organizationId: 'org-nawa',
    industry: { ar: 'الإعلام والتسويق', en: 'Media & marketing' },
    city: { ar: 'الرياض', en: 'Riyadh' },
    address: { ar: 'حي حطين، الرياض', en: 'Hittin, Riyadh' },
    contactName: { ar: 'جمانة الأنصاري', en: 'Jumana Al-Ansari' },
    email: 'jumana@misk-studio.example',
    phone: '+966 11 554 8821',
    crNumber: '1010993418',
    laborOfficeId: 'LO-7826632',
    workforceSize: 12,
    status: 'active',
    joinedAt: '2025-04-22',
    accent: 'indigo',
  },
];

interface TaskTemplate {
  title: LocalizedText;
  description: LocalizedText;
}

const taskTemplates: TaskTemplate[] = [
  {
    title: { ar: 'تسوية الحضور الشهرية', en: 'Monthly attendance reconciliation' },
    description: {
      ar: 'مراجعة سجلات الحضور لشهر ديسمبر ومطابقة الاستثناءات قبل إغلاق كشف الرواتب.',
      en: 'Review December attendance records and resolve exceptions before payroll close.',
    },
  },
  {
    title: { ar: 'قائمة تهيئة عميل جديد', en: 'New client onboarding checklist' },
    description: {
      ar: 'استكمال بيانات العقد والاتصال وتجهيز ملف التهيئة التشغيلي للعميل الجديد.',
      en: 'Complete contract and contact details, then prepare the operational onboarding file.',
    },
  },
  {
    title: { ar: 'التحقق من مدخلات الرواتب', en: 'Payroll input validation' },
    description: {
      ar: 'تدقيق البدلات والاستقطاعات ومطابقة صافي المستحقات مع كشف الحضور المعتمد.',
      en: 'Audit allowances and deductions, then reconcile net pay against approved attendance.',
    },
  },
  {
    title: { ar: 'مراجعة مسار التوظيف للربع الرابع', en: 'Q4 recruitment pipeline review' },
    description: {
      ar: 'تحديث حالة المرشحين للوظائف المفتوحة وتحديد المقابلات المطلوبة هذا الأسبوع.',
      en: 'Update candidate stages for open roles and schedule this week’s interviews.',
    },
  },
  {
    title: { ar: 'استبيان تفاعل الموظفين', en: 'Employee engagement survey' },
    description: {
      ar: 'إطلاق الاستبيان الداخلي وتحليل النتائج الأولية لمشاركتها مع قادة الأقسام.',
      en: 'Launch the internal survey and analyse preliminary results for department leads.',
    },
  },
  {
    title: { ar: 'مراجعة صحة خدمة العميل', en: 'Client service health review' },
    description: {
      ar: 'مراجعة مؤشرات الخدمة وتوثيق الملاحظات المفتوحة وخطة المعالجة.',
      en: 'Review service indicators, open feedback and the remediation plan.',
    },
  },
  {
    title: { ar: 'إعداد تقرير القوى العاملة الشهري', en: 'Prepare monthly workforce report' },
    description: {
      ar: 'تجميع بيانات الحضور والمهام والأداء في تقرير تنفيذي مختصر للإدارة.',
      en: 'Compile attendance, task and performance data into a concise executive report.',
    },
  },
  {
    title: { ar: 'تحديث مكتبة الأوصاف الوظيفية', en: 'Update job description library' },
    description: {
      ar: 'مراجعة الأوصاف الوظيفية للأدوار الجديدة وتوحيد صياغة المهام القياسية.',
      en: 'Review job descriptions for new roles and standardise duty templates.',
    },
  },
  {
    title: { ar: 'تدقيق مستندات الالتزام', en: 'Compliance document audit' },
    description: {
      ar: 'التحقق من صلاحية السجلات التجارية ومستندات التأمين لملفات العملاء النشطين.',
      en: 'Check commercial registrations and insurance documents for active client files.',
    },
  },
  {
    title: { ar: 'أتمتة سلسلة رسائل التهيئة', en: 'Automate onboarding email sequence' },
    description: {
      ar: 'صياغة رسائل الترحيب والخطوات الأولى وربطها بجدول التهيئة التجريبي.',
      en: 'Draft welcome messages and week-one steps, linked to the demo onboarding schedule.',
    },
  },
  {
    title: { ar: 'تحليل ملاحظات العملاء', en: 'Customer feedback analysis' },
    description: {
      ar: 'تصنيف ملاحظات الربع الحالي واستخراج أهم ثلاثة محاور لتحسين الخدمة.',
      en: 'Categorise this quarter’s feedback and identify the top three service improvements.',
    },
  },
  {
    title: { ar: 'تنظيف جودة بيانات الموظفين', en: 'Employee data quality cleanup' },
    description: {
      ar: 'مراجعة الحقول المفقودة وتوحيد تنسيق أرقام الهواتف والمسميات الوظيفية.',
      en: 'Review missing fields and standardise phone numbers and job title formatting.',
    },
  },
  {
    title: { ar: 'تخطيط تقويم التدريب', en: 'Training calendar planning' },
    description: {
      ar: 'تحديد البرامج التدريبية للربع القادم وتنسيق مواعيد الجلسات مع الأقسام.',
      en: 'Select next quarter’s training programmes and coordinate session dates with teams.',
    },
  },
  {
    title: { ar: 'تقرير زيارة ميدانية', en: 'Client site visit report' },
    description: {
      ar: 'توثيق نتائج الزيارة الميدانية والملاحظات التشغيلية والإجراءات المتفق عليها.',
      en: 'Document the site visit outcomes, operational notes and agreed follow-up actions.',
    },
  },
  {
    title: { ar: 'اعتماد الجداول الزمنية', en: 'Timesheet approval review' },
    description: {
      ar: 'مراجعة الجداول المعلقة واعتماد الساعات الفعلية قبل موعد الإغلاق الشهري.',
      en: 'Review pending timesheets and approve actual hours before the monthly cut-off.',
    },
  },
  {
    title: { ar: 'معايرة الأداء الربع سنوية', en: 'Quarterly performance calibration' },
    description: {
      ar: 'مقارنة تقييمات الأقسام وتوحيد معايير الأداء قبل جلسات المراجعة.',
      en: 'Compare department ratings and align performance criteria before review sessions.',
    },
  },
];

const priorities: TaskPriority[] = ['low', 'medium', 'high', 'urgent'];
const taskStatuses: TaskStatus[] = ['todo', 'in_progress', 'review', 'done'];

function buildTasks(employees: Employee[], random: () => number): Task[] {
  return Array.from({ length: 48 }, (_, index) => {
    const employee = employees[(index * 3 + 1) % employees.length]!;
    const template = taskTemplates[index % taskTemplates.length]!;
    const status = taskStatuses[index % 4]!;
    const priority = priorities[(index * 7) % priorities.length]!;
    const candidates = clients.filter(
      (client) => client.organizationId === employee.organizationId,
    );
    const client = index % 3 === 0 ? candidates[index % candidates.length] : null;
    let dueDate = addDays(DEMO_TODAY, randomInt(random, 2, 24));
    if (status === 'done') dueDate = addDays(DEMO_TODAY, -randomInt(random, 1, 18));
    if (status === 'todo' && index % 5 === 0) dueDate = addDays(DEMO_TODAY, -randomInt(random, 2, 9));
    if (status === 'in_progress' && index % 4 === 0) {
      dueDate = addDays(DEMO_TODAY, -randomInt(random, 1, 5));
    }
    const progress =
      status === 'done' ? 100 : status === 'review' ? 80 + randomInt(random, 0, 15) : status === 'in_progress' ? 30 + randomInt(random, 0, 40) : randomInt(random, 0, 15);
    return {
      id: `task-${String(index + 1).padStart(3, '0')}`,
      code: `TSK-${1001 + index}`,
      title: template.title,
      description: template.description,
      organizationId: employee.organizationId,
      assignedTo: employee.id,
      clientId: client?.id ?? null,
      status,
      priority,
      progress,
      dueDate,
      createdAt: addDays(dueDate, -randomInt(random, 4, 22)),
      createdBy: organizations.find((org) => org.id === employee.organizationId)!.managerName,
    };
  });
}

function statusForEmployee(
  employee: Employee,
  random: () => number,
  dayIndex: number,
): AttendanceStatus {
  if (employee.status === 'inactive') return 'absent';
  if (employee.status === 'on_leave' && (dayIndex + Number(employee.id.slice(-1))) % 3 === 0) {
    return 'leave';
  }
  const value = random();
  if (employee.status === 'remote') return value < 0.68 ? 'remote' : value < 0.9 ? 'present' : 'late';
  if (value < 0.035) return 'absent';
  if (value < 0.06) return 'leave';
  if (value < 0.16) return 'late';
  if (value < 0.24) return 'remote';
  return 'present';
}

function timeFromMinutes(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

function buildAttendance(employees: Employee[], random: () => number): AttendanceRecord[] {
  const days = workingDaysBetween('2026-09-01', DEMO_TODAY);
  const records: AttendanceRecord[] = [];
  for (const [dayIndex, day] of days.entries()) {
    for (const employee of employees) {
      if (employee.status === 'inactive') continue;
      const status = statusForEmployee(employee, random, dayIndex);
      let checkIn: string | null = null;
      let checkOut: string | null = null;
      let note: LocalizedText | undefined;
      if (status !== 'absent' && status !== 'leave') {
        const earliest = status === 'remote' ? 9 * 60 : 8 * 60 + 45;
        const latest = status === 'late' ? 9 * 60 + 48 : status === 'remote' ? 9 * 60 + 22 : 9 * 60 + 8;
        const start = randomInt(random, earliest, latest);
        const targetMinutes = Math.round(480 * (employee.attendancePercentage / 100));
        const duration = targetMinutes + randomInt(random, -8, 18);
        const end = start + Math.max(duration, 300);
        checkIn = timeFromMinutes(start);
        checkOut = timeFromMinutes(end);
        if (status === 'remote') {
          note = { ar: 'عمل عن بُعد', en: 'Remote work day' };
        } else if (status === 'late') {
          note = { ar: 'تأخر عن موعد الحضور', en: 'Arrived after the expected start' };
        }
      } else if (status === 'leave') {
        note = { ar: 'إجازة سنوية معتمدة', en: 'Approved annual leave' };
      }
      const workHours = calculateWorkHours(checkIn, checkOut);
      records.push({
        id: `att-${employee.id}-${day}`,
        employeeId: employee.id,
        date: day,
        status,
        checkIn,
        checkOut,
        workHours,
        ...(note ? { note } : {}),
      });
    }
  }
  return records.sort((a, b) => (a.date === b.date ? a.employeeId.localeCompare(b.employeeId) : b.date.localeCompare(a.date)));
}

function buildActivities(employees: Employee[], tasks: Task[], clients: Client[]): ActivityEvent[] {
  const byName = (id: string) =>
    employees.find((employee) => employee.id === id)?.name ?? { ar: 'موظف', en: 'Employee' };
  const actor = organizations[0]!.managerName;
  const actor2 = organizations[1]!.managerName;
  return [
    {
      id: 'act-001',
      type: 'task',
      title: { ar: 'إكمال مهمة', en: 'Task completed' },
      detail: { ar: tasks[15]!.title.ar, en: tasks[15]!.title.en },
      actor,
      date: '2026-12-10T08:42:00.000Z',
      organizationId: tasks[15]!.organizationId,
    },
    {
      id: 'act-002',
      type: 'attendance',
      title: { ar: 'تحديث سجل حضور', en: 'Attendance record updated' },
      detail: {
        ar: `تمت مراجعة سجل ${byName(employees[2]!.id).ar}`,
        en: `Record reviewed for ${byName(employees[2]!.id).en}`,
      },
      actor,
      date: '2026-12-10T08:15:00.000Z',
      organizationId: employees[2]!.organizationId,
    },
    {
      id: 'act-003',
      type: 'task',
      title: { ar: 'نقل مهمة إلى المراجعة', en: 'Task moved to review' },
      detail: { ar: tasks[6]!.title.ar, en: tasks[6]!.title.en },
      actor: actor2,
      date: '2026-12-09T14:35:00.000Z',
      organizationId: tasks[6]!.organizationId,
    },
    {
      id: 'act-004',
      type: 'employee',
      title: { ar: 'موظف جديد', en: 'Employee added' },
      detail: { ar: employees[29]!.name.ar, en: employees[29]!.name.en },
      actor: actor2,
      date: '2026-12-09T11:05:00.000Z',
      organizationId: employees[29]!.organizationId,
    },
    {
      id: 'act-005',
      type: 'client',
      title: { ar: 'تحديث عميل', en: 'Client updated' },
      detail: { ar: clients[7]!.name.ar, en: clients[7]!.name.en },
      actor,
      date: '2026-12-08T15:20:00.000Z',
      organizationId: clients[7]!.organizationId,
    },
    {
      id: 'act-006',
      type: 'attendance',
      title: { ar: 'اعتماد حضور', en: 'Attendance approved' },
      detail: {
        ar: `تم اعتماد ساعات ${byName(employees[12]!.id).ar}`,
        en: `Hours approved for ${byName(employees[12]!.id).en}`,
      },
      actor,
      date: '2026-12-08T09:10:00.000Z',
      organizationId: employees[12]!.organizationId,
    },
    {
      id: 'act-007',
      type: 'task',
      title: { ar: 'مهمة جديدة', en: 'Task created' },
      detail: { ar: tasks[24]!.title.ar, en: tasks[24]!.title.en },
      actor: actor2,
      date: '2026-12-07T13:40:00.000Z',
      organizationId: tasks[24]!.organizationId,
    },
    {
      id: 'act-008',
      type: 'certificate',
      title: { ar: 'توليد شهادات', en: 'Certificates generated' },
      detail: {
        ar: 'شهادات تقدير لثلاثة موظفين',
        en: 'Appreciation certificates for three employees',
      },
      actor,
      date: '2026-12-07T10:30:00.000Z',
      organizationId: 'org-nawa',
    },
  ];
}

const certificates: CertificateLog[] = [
  {
    id: 'cert-log-001',
    employeeIds: ['emp-001', 'emp-004', 'emp-012'],
    template: 'classic',
    kind: 'appreciation',
    issuedAt: '2026-12-07T10:30:00.000Z',
    issuedBy: organizations[0]!.managerName,
    organizationId: 'org-nawa',
  },
];

export function createSeedState(): DemoState {
  const random = createRandom(SEED);
  const employees = buildEmployees();
  const tasks = buildTasks(employees, random);
  const attendance = buildAttendance(employees, random);
  const activities = buildActivities(employees, tasks, clients);

  return {
    version: 1,
    seededAt: DEMO_TODAY,
    organizations: structuredClone(organizations),
    jobTitles: jobTitles.map((job) => ({
      id: job.id,
      title: job.title,
      department: job.department,
      level: job.level,
      defaultDuties: job.defaultDuties,
    })),
    employees,
    attendance,
    tasks,
    clients: structuredClone(clients),
    activities,
    certificates,
    preferences: {
      language: 'ar',
      role: 'admin',
      activeOrganizationId: 'all',
      showDemoBanner: true,
      reduceMotion: false,
    },
  };
}

export function organizationName(state: DemoState, id: string): string {
  const organization = state.organizations.find((org) => org.id === id);
  return organization ? localized(organization.name, 'en') : id;
}

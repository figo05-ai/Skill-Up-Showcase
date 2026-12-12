import type {
  CertificateKind,
  CertificateTemplate,
  Employee,
  Language,
  Organization,
} from '@/types';
import type { TranslationKey } from '@/i18n/translations';
import { localized } from '@/utils/date';

type Translate = (key: TranslationKey, vars?: Record<string, string | number>) => string;

export interface CertificateContent {
  employeeName: string;
  organizationName: string;
  managerName: string;
  title: string;
  presentedTo: string;
  body: string;
  issueDateLabel: string;
  issuedOn: string;
  signatureLabel: string;
  certificateNumber: string;
  watermark: string;
}

export function buildCertificateContent({
  employee,
  organization,
  kind,
  issueDate,
  language,
  t,
}: {
  employee: Employee;
  organization: Organization;
  kind: CertificateKind;
  issueDate: string;
  language: Language;
  t: Translate;
}): CertificateContent {
  const employeeName = localized(employee.name, language);
  const organizationName = localized(organization.name, language);
  const body = t(`certificates.body.${kind}`, {
    name: employeeName,
    org: organizationName,
  });
  const date = new Intl.DateTimeFormat(language === 'ar' ? 'ar-EG' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    calendar: 'gregory',
    numberingSystem: 'latn',
  }).format(new Date(`${issueDate}T12:00:00`));
  return {
    employeeName,
    organizationName,
    managerName: localized(organization.managerName, language),
    title: t(`certificates.kind.${kind}`),
    presentedTo: t('certificates.presentedTo'),
    body,
    issueDateLabel: t('certificates.issueDateLabel'),
    issuedOn: date,
    signatureLabel: t('certificates.signature'),
    certificateNumber: t('certificates.number'),
    watermark: t('certificates.demoWatermark'),
  };
}

export function certificateSerial(employeeId: string, issueDate: string, index: number): string {
  return `SU-${issueDate.replaceAll('-', '')}-${employeeId.replace(/\D/g, '').slice(-3).padStart(3, '0')}${String(
    index + 1,
  ).padStart(2, '0')}`;
}

export const certificateTemplates: CertificateTemplate[] = ['classic', 'modern', 'minimal'];
export const certificateKinds: CertificateKind[] = [
  'appreciation',
  'training',
  'employee_month',
];

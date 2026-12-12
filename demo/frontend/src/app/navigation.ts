import type { LucideIcon } from 'lucide-react';
import {
  Award,
  BriefcaseBusiness,
  Building2,
  CalendarClock,
  ChartNoAxesCombined,
  Handshake,
  LayoutDashboard,
  ListChecks,
  Settings,
  Users,
} from 'lucide-react';
import type { TranslationKey } from '@/i18n/translations';

export interface NavItem {
  to: string;
  labelKey: TranslationKey;
  icon: LucideIcon;
}

export interface NavSection {
  labelKey: TranslationKey;
  items: NavItem[];
}

export const navSections: NavSection[] = [
  {
    labelKey: 'nav.overview',
    items: [{ to: '/', labelKey: 'nav.dashboard', icon: LayoutDashboard }],
  },
  {
    labelKey: 'nav.hr',
    items: [
      { to: '/employees', labelKey: 'nav.employees', icon: Users },
      { to: '/organizations', labelKey: 'nav.organizations', icon: Building2 },
      { to: '/job-titles', labelKey: 'nav.jobTitles', icon: BriefcaseBusiness },
    ],
  },
  {
    labelKey: 'nav.operations',
    items: [
      { to: '/attendance', labelKey: 'nav.attendance', icon: CalendarClock },
      { to: '/tasks', labelKey: 'nav.tasks', icon: ListChecks },
      { to: '/clients', labelKey: 'nav.clients', icon: Handshake },
    ],
  },
  {
    labelKey: 'nav.insights',
    items: [
      { to: '/reports', labelKey: 'nav.reports', icon: ChartNoAxesCombined },
      { to: '/certificates', labelKey: 'nav.certificates', icon: Award },
    ],
  },
  {
    labelKey: 'nav.system',
    items: [{ to: '/settings', labelKey: 'nav.settings', icon: Settings }],
  },
];

export const navItems = navSections.flatMap((section) => section.items);

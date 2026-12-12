import { lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { NotFoundPage } from '@/pages/NotFoundPage';

const DashboardPage = lazy(() => import('@/pages/DashboardPage'));
const EmployeesPage = lazy(() => import('@/pages/EmployeesPage'));
const OrganizationsPage = lazy(() => import('@/pages/OrganizationsPage'));
const JobTitlesPage = lazy(() => import('@/pages/JobTitlesPage'));
const AttendancePage = lazy(() => import('@/pages/AttendancePage'));
const TasksPage = lazy(() => import('@/pages/TasksPage'));
const ClientsPage = lazy(() => import('@/pages/ClientsPage'));
const ReportsPage = lazy(() => import('@/pages/ReportsPage'));
const CertificatesPage = lazy(() => import('@/pages/CertificatesPage'));
const SettingsPage = lazy(() => import('@/pages/SettingsPage'));

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<DashboardPage />} />
          <Route path="employees" element={<EmployeesPage />} />
          <Route path="organizations" element={<OrganizationsPage />} />
          <Route path="job-titles" element={<JobTitlesPage />} />
          <Route path="attendance" element={<AttendancePage />} />
          <Route path="tasks" element={<TasksPage />} />
          <Route path="clients" element={<ClientsPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="certificates" element={<CertificatesPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '@/app/App';
import { DemoProvider } from '@/contexts/DemoContext';
import { ToastProvider } from '@/contexts/ToastContext';
import { createSeedState, STORAGE_KEY } from '@/data/seed';
import type { DemoRole } from '@/types';

function renderEmployees(role: DemoRole, language: 'ar' | 'en' = 'en') {
  const state = createSeedState();
  state.preferences.role = role;
  state.preferences.language = language;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  window.history.pushState({}, '', '/employees');
  return render(
    <DemoProvider>
      <ToastProvider>
        <App />
      </ToastProvider>
    </DemoProvider>,
  );
}

describe('employee directory interface', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('renders the English interface and filters employees by search', async () => {
    const user = userEvent.setup();
    renderEmployees('viewer');

    expect(await screen.findByRole('heading', { name: 'Employees', level: 1 })).toBeTruthy();
    expect(screen.getByText(/read-only experience/i)).toBeTruthy();

    const search = screen.getByPlaceholderText('Search by name, email or employee ID...');
    await user.type(search, 'Noura');

    await waitFor(() => {
      expect(screen.queryByText('Ahmed Al-Harbi')).toBeNull();
      expect(screen.getByText('Noura Al-Shammari')).toBeTruthy();
    });
  });

  it('switches the interface to Arabic and RTL', async () => {
    const user = userEvent.setup();
    renderEmployees('viewer');

    await screen.findByRole('heading', { name: 'Employees', level: 1 });
    await user.click(screen.getByRole('button', { name: /Switch language/i }));

    expect(await screen.findByRole('heading', { name: 'إدارة الموظفين', level: 1 })).toBeTruthy();
    expect(document.documentElement.dir).toBe('rtl');
    expect(document.documentElement.lang).toBe('ar');
  });

  it('hides record creation from a viewer but exposes it to an admin', async () => {
    const first = renderEmployees('viewer');
    await screen.findByRole('heading', { name: 'Employees', level: 1 });
    expect(screen.queryByRole('button', { name: 'Add employee' })).toBeNull();
    first.unmount();
    window.localStorage.clear();

    renderEmployees('admin');
    await screen.findByRole('heading', { name: 'Employees', level: 1 });
    expect(screen.getByRole('button', { name: 'Add employee' })).toBeTruthy();
  });
});

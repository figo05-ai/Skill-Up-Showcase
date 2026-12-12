import { useDemo } from '@/contexts/DemoContext';

export function useAdminMode(): boolean {
  const { state } = useDemo();
  return state.preferences.role === 'admin';
}

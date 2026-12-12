import { useDemo } from '@/contexts/DemoContext';

export function useWorkspace() {
  const { state, actions } = useDemo();
  const scope = state.preferences.activeOrganizationId;
  const organizations = state.organizations;
  const scopedOrganization =
    scope === 'all' ? null : (organizations.find((org) => org.id === scope) ?? null);

  return {
    scope,
    organizations,
    scopedOrganization,
    setScope: (organizationId: string) =>
      actions.updatePreferences({ activeOrganizationId: organizationId }),
  };
}

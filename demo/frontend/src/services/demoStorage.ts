import type { DemoState } from '@/types';
import { createSeedState, STORAGE_KEY } from '@/data/seed';

function hasShape(value: unknown): value is DemoState {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<DemoState>;
  return (
    typeof candidate.version === 'number' &&
    Array.isArray(candidate.organizations) &&
    candidate.organizations.length > 0 &&
    Array.isArray(candidate.jobTitles) &&
    Array.isArray(candidate.employees) &&
    Array.isArray(candidate.attendance) &&
    Array.isArray(candidate.tasks) &&
    Array.isArray(candidate.clients) &&
    Array.isArray(candidate.certificates) &&
    typeof candidate.preferences === 'object'
  );
}

export function loadDemoState(): DemoState {
  if (typeof window === 'undefined') return createSeedState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedState();
    const parsed: unknown = JSON.parse(raw);
    if (!hasShape(parsed)) return createSeedState();
    if (parsed.version !== 1) return createSeedState();
    const seed = createSeedState();
    return {
      ...seed,
      ...parsed,
      activities: Array.isArray(parsed.activities) ? parsed.activities : seed.activities,
      preferences: { ...seed.preferences, ...parsed.preferences },
    };
  } catch {
    return createSeedState();
  }
}

export function saveDemoState(state: DemoState): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearDemoStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage can be unavailable in private browsing contexts; the in-memory demo still works.
  }
}

export function storageSize(state: DemoState): number {
  try {
    return new Blob([JSON.stringify(state)]).size;
  } catch {
    return 0;
  }
}

export { STORAGE_KEY };

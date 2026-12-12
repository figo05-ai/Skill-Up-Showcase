import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { DemoState } from '@/types';
import { createDemoActions, type DemoActions } from './demoActions';
import { clearDemoStorage, loadDemoState, saveDemoState } from '@/services/demoStorage';

interface DemoContextValue {
  state: DemoState;
  actions: DemoActions;
}

const DemoContext = createContext<DemoContextValue | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(loadDemoState);
  const actions = useMemo(() => createDemoActions(setState), []);

  useEffect(() => {
    const timeout = window.setTimeout(() => saveDemoState(state), 180);
    return () => window.clearTimeout(timeout);
  }, [state]);

  useEffect(() => {
    const { language, reduceMotion } = state.preferences;
    const root = document.documentElement;
    root.lang = language;
    root.dir = language === 'ar' ? 'rtl' : 'ltr';
    root.classList.toggle('reduce-motion', reduceMotion);
    document.title =
      language === 'ar'
        ? 'Skill-Up Showcase | منصة إدارة الموارد البشرية'
        : 'Skill-Up Showcase | Workforce Management Demo';
  }, [state.preferences]);

  const resetWithStorage = useCallback(() => {
    clearDemoStorage();
    actions.resetDemo();
  }, [actions]);

  const value = useMemo<DemoContextValue>(
    () => ({
      state,
      actions: { ...actions, resetDemo: resetWithStorage },
    }),
    [state, actions, resetWithStorage],
  );

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo(): DemoContextValue {
  const value = useContext(DemoContext);
  if (!value) throw new Error('useDemo must be used inside DemoProvider');
  return value;
}

import type { TaskStatus } from '@/types';

/**
 * Keeps task progress coherent when a card moves through the Kanban workflow.
 * Manual progress is preserved within a stage but constrained to that stage's range.
 */
export function progressForTransition(current: number, status: TaskStatus): number {
  switch (status) {
    case 'done':
      return 100;
    case 'review':
      return Math.min(Math.max(current, 80), 95);
    case 'in_progress':
      return Math.min(Math.max(current, 30), 75);
    default:
      return Math.min(Math.max(current, 0), 15);
  }
}

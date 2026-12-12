import type { Language, LocalizedText } from '@/types';

/** Stable snapshot date for all deterministic demonstration records. */
export const DEMO_TODAY = '2026-12-10';
export const DEMO_SNAPSHOT_LABEL = '2026-12-10';

export function toDate(value: string): Date {
  return new Date(`${value}T12:00:00`);
}

export function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDays(value: string, amount: number): string {
  const date = toDate(value);
  date.setDate(date.getDate() + amount);
  return toIsoDate(date);
}

/** Friday and Saturday are the regional weekend in this demonstration. */
export function isWeekend(value: string): boolean {
  const day = toDate(value).getDay();
  return day === 5 || day === 6;
}

export function workingDaysBetween(from: string, to: string): string[] {
  const days: string[] = [];
  let cursor = from;
  while (cursor <= to) {
    if (!isWeekend(cursor)) days.push(cursor);
    cursor = addDays(cursor, 1);
  }
  return days;
}

export function previousWorkingDays(end: string, count: number): string[] {
  const days: string[] = [];
  let cursor = end;
  while (days.length < count) {
    if (!isWeekend(cursor)) days.push(cursor);
    cursor = addDays(cursor, -1);
  }
  return days.reverse();
}

export function daysBetween(from: string, to: string): number {
  return Math.max(
    0,
    Math.round((toDate(to).getTime() - toDate(from).getTime()) / 86_400_000) + 1,
  );
}

export function localized(value: LocalizedText | null | undefined, language: Language): string {
  if (!value) return '';
  return value[language];
}

export function nowIso(): string {
  return new Date().toISOString();
}

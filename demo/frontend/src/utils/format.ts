import type { Language } from '@/types';
import { toDate } from './date';

const localeFor = (language: Language) => (language === 'ar' ? 'ar-EG' : 'en-GB');

export function formatDate(value: string, language: Language, withYear = true): string {
  const date = toDate(value);
  return new Intl.DateTimeFormat(localeFor(language), {
    day: 'numeric',
    month: 'short',
    ...(withYear ? { year: 'numeric' as const } : {}),
    calendar: 'gregory',
    numberingSystem: 'latn',
  }).format(date);
}

export function formatDateLong(value: string, language: Language): string {
  return new Intl.DateTimeFormat(localeFor(language), {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    calendar: 'gregory',
    numberingSystem: 'latn',
  }).format(toDate(value));
}

export function formatShortDate(value: string, language: Language): string {
  return new Intl.DateTimeFormat(localeFor(language), {
    day: '2-digit',
    month: '2-digit',
    calendar: 'gregory',
    numberingSystem: 'latn',
  }).format(toDate(value));
}

export function formatTime(value: string | null, language: Language): string {
  if (!value) return '—';
  const [hours, minutes] = value.split(':').map(Number);
  const date = new Date(2026, 0, 1, hours ?? 0, minutes ?? 0);
  return new Intl.DateTimeFormat(localeFor(language), {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    numberingSystem: 'latn',
  }).format(date);
}

export function formatNumber(value: number, language: Language): string {
  return new Intl.NumberFormat(language === 'ar' ? 'ar-EG' : 'en-GB', {
    maximumFractionDigits: 0,
    numberingSystem: 'latn',
  }).format(value);
}

export function formatDecimal(value: number, language: Language, digits = 1): string {
  return new Intl.NumberFormat(language === 'ar' ? 'ar-EG' : 'en-GB', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
    numberingSystem: 'latn',
  }).format(value);
}

export function formatPercent(value: number, language: Language, digits = 0): string {
  return `${formatDecimal(value, language, digits)}%`;
}

export function formatHours(value: number): string {
  const totalMinutes = Math.round(value * 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}:${String(minutes).padStart(2, '0')}`;
}

export function formatDateTime(value: string, language: Language): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(localeFor(language), {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    numberingSystem: 'latn',
  }).format(date);
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('');
}

export function relativeDay(value: string, language: Language, reference: string): string {
  const diff = Math.round(
    (toDate(reference).getTime() - toDate(value).getTime()) / 86_400_000,
  );
  if (diff === 0) return language === 'ar' ? 'اليوم' : 'Today';
  if (diff === 1) return language === 'ar' ? 'أمس' : 'Yesterday';
  if (diff > 1 && diff < 7) {
    return language === 'ar' ? `قبل ${diff} أيام` : `${diff} days ago`;
  }
  return formatDate(value, language);
}

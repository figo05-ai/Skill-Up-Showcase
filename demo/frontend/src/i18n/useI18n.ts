import { useCallback, useMemo } from 'react';
import { useDemo } from '@/contexts/DemoContext';
import type { TranslationKey } from './translations';
import { ar, en } from './translations';
import { localized } from '@/utils/date';
import {
  formatDate,
  formatDateLong,
  formatDateTime,
  formatDecimal,
  formatHours,
  formatNumber,
  formatPercent,
  formatTime,
} from '@/utils/format';
import type { LocalizedText } from '@/types';

type Vars = Record<string, string | number>;

export function useI18n() {
  const { state } = useDemo();
  const language = state.preferences.language;
  const dir = language === 'ar' ? ('rtl' as const) : ('ltr' as const);

  const t = useCallback(
    (key: TranslationKey, vars?: Vars): string => {
      const dictionary = language === 'ar' ? ar : en;
      let result: string = dictionary[key] ?? key;
      if (vars) {
        for (const [name, value] of Object.entries(vars)) {
          result = result.replaceAll(`{${name}}`, String(value));
        }
      }
      return result;
    },
    [language],
  );

  const tx = useCallback(
    (value: LocalizedText | null | undefined): string => localized(value, language),
    [language],
  );

  return useMemo(
    () => ({
      language,
      dir,
      isRtl: dir === 'rtl',
      t,
      tx,
      date: (value: string, withYear = true) => formatDate(value, language, withYear),
      dateLong: (value: string) => formatDateLong(value, language),
      dateTime: (value: string) => formatDateTime(value, language),
      time: (value: string | null) => formatTime(value, language),
      number: (value: number) => formatNumber(value, language),
      decimal: (value: number, digits = 1) => formatDecimal(value, language, digits),
      percent: (value: number, digits = 0) => formatPercent(value, language, digits),
      hours: formatHours,
    }),
    [language, dir, t, tx],
  );
}

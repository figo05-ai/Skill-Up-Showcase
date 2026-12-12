import { describe, expect, it } from 'vitest';
import { buildCsv, slugifyFile } from './csv';

describe('CSV export utilities', () => {
  it('builds a header row and data rows', () => {
    const csv = buildCsv(
      ['Employee', 'Attendance'],
      [
        ['Noura Al-Shammari', 97.5],
        ['Ahmed Al-Harbi', 92],
      ],
    );
    expect(csv.split('\r\n')).toEqual([
      'Employee,Attendance',
      'Noura Al-Shammari,97.5',
      'Ahmed Al-Harbi,92',
    ]);
  });

  it('escapes commas, quotes and new lines safely', () => {
    const csv = buildCsv(['Name', 'Note'], [['Synthetic, Tester', 'Said "hello"\nnext line']]);
    expect(csv).toContain('"Synthetic, Tester"');
    expect(csv).toContain('"Said ""hello""\nnext line"');
  });

  it('keeps Arabic values intact for a browser-side download', () => {
    const csv = buildCsv(['الاسم', 'القسم'], [['نورة الشمري', 'الموارد البشرية']]);
    expect(csv).toContain('نورة الشمري');
    expect(csv).toContain('الموارد البشرية');
  });

  it('creates safe filenames without losing Arabic labels', () => {
    expect(slugifyFile('Skill-Up DEMO / 2026')).toBe('skill-up-demo-2026');
    expect(slugifyFile('شهادة تجريبية 2026')).toBe('شهادة-تجريبية-2026');
  });
});

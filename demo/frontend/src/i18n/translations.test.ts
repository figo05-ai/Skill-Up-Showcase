import { describe, expect, it } from 'vitest';
import { ar, en } from './translations';

describe('translation catalogue', () => {
  it('defines the same keys in Arabic and English', () => {
    const arKeys = Object.keys(ar).sort();
    const enKeys = Object.keys(en).sort();
    expect(enKeys).toEqual(arKeys);
  });

  it('does not contain empty interface strings', () => {
    Object.entries(ar).forEach(([key, value]) => {
      expect(value.trim().length, `Arabic value for ${key}`).toBeGreaterThan(0);
    });
    Object.entries(en).forEach(([key, value]) => {
      expect(value.trim().length, `English value for ${key}`).toBeGreaterThan(0);
    });
  });

  it('exposes complete navigation and demo-boundary copy', () => {
    expect(ar['nav.dashboard']).toBe('لوحة التحكم');
    expect(en['nav.dashboard']).toBe('Dashboard');
    expect(ar['demoBanner.body']).toContain('localStorage');
    expect(en['demoBanner.body']).toContain('no server');
    expect(ar['role.bannerBody']).toContain('لا يمثل');
  });
});

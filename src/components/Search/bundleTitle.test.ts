import { formatBundleTitle, hasBundleTitle } from './bundleTitle';

describe('bundleTitle', () => {
  describe('formatBundleTitle', () => {
    it('should strip square brackets', () => {
      expect(formatBundleTitle('[RHEL]')).toBe('RHEL');
    });

    it('should strip every bracket occurrence', () => {
      expect(formatBundleTitle('[Red Hat] [Insights]')).toBe('Red Hat Insights');
    });

    it('should leave titles without brackets untouched', () => {
      expect(formatBundleTitle('OpenShift')).toBe('OpenShift');
    });
  });

  describe('hasBundleTitle', () => {
    it('should be true for non-blank titles', () => {
      expect(hasBundleTitle('RHEL')).toBe(true);
    });

    it('should be false for empty or whitespace-only titles', () => {
      expect(hasBundleTitle('')).toBe(false);
      expect(hasBundleTitle('  \n ')).toBe(false);
    });
  });
});

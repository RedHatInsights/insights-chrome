/**
 * Search index bundle titles are wrapped in square brackets (e.g. `[RHEL]`).
 * Shared by the rendered result title and the analytics link text so the two cannot drift apart.
 */
export const formatBundleTitle = (bundleTitle: string): string => bundleTitle.replace(/(\[|\])/gm, '');

export const hasBundleTitle = (bundleTitle: string): boolean => bundleTitle.replace(/\s/g, '').length > 0;

import { readFileSync, realpathSync, statSync } from 'node:fs';
import { isAbsolute } from 'node:path';

const channels = ['stable', 'preview'] as const;
const roles = ['candidate', 'rollback'] as const;
type Channel = (typeof channels)[number];
type Role = (typeof roles)[number];
export type Asset = { path: string; sha256: string };
type Journey = { start: string; linkName: string; destination: string; destinationHeading: string; asset: Asset };
export type VulnerabilityJourney = Journey & { destinationQuery: Record<string, string>; detailText: string };
type Remotes = {
  rbac: { groupPath: string; asset: Asset };
  notifications: { start: string; preferencesPath: string; preferencesHeading: string; asset: Asset; preferencesAsset: Asset };
  vulnerability: VulnerabilityJourney;
  v7BuiltRemote: Journey & { builtWithRouter: string; buildRef: string };
};
type Host = { baseURL: string; image: string; routerVersion: string; approvalRef: string; asset: Asset; storageState: Record<Channel, string> };
export type Pairing = Remotes & Omit<Host, 'storageState'> & { role: Role; channel: Channel; storageState: string };
export type Run = Omit<Pairing, 'baseURL' | 'storageState'>;

const isRecord = (x: unknown): x is Record<string, unknown> => Boolean(x && typeof x === 'object' && !Array.isArray(x));
const sha256 = /^[a-f0-9]{64}$/;
const hasLabel = (x: unknown): x is string => typeof x === 'string' && x.trim().length > 0;
const isPath = (x: unknown): x is string =>
  typeof x === 'string' && /^\/(?!\/)[^?#\s\\]*$/.test(x) && new URL(x, 'https://console.stage.redhat.com').pathname === x;
export const normalizePathname = (pathname: string) => pathname.replace(/\/$/, '');
// Match the normalization used by Playwright's exact text locator.
const normalizeLocatorText = (text: string) =>
  text
    .replace(/[\u200b\u00ad]/g, '')
    .trim()
    .replace(/\s+/g, ' ');
const isAsset = (x: unknown): x is Asset => isRecord(x) && isPath(x.path) && x.path !== '/' && typeof x.sha256 === 'string' && sha256.test(x.sha256);
const isJourney = (x: Record<string, unknown>): x is Journey & Record<string, unknown> =>
  isRecord(x) &&
  isPath(x.start) &&
  isPath(x.destination) &&
  x.start !== x.destination &&
  hasLabel(x.linkName) &&
  hasLabel(x.destinationHeading) &&
  isAsset(x.asset);

function isStageOrigin(x: unknown): x is string {
  if (!hasLabel(x)) return false;
  try {
    const url = new URL(x);
    return (
      url.protocol === 'https:' &&
      /\.stage\.(redhat|openshift)\.com$/.test(url.hostname) &&
      !url.username &&
      !url.password &&
      url.pathname === '/' &&
      !url.search &&
      !url.hash &&
      (x === url.origin || x === `${url.origin}/`)
    );
  } catch {
    return false;
  }
}

function stateFile(value: unknown, role: Role, channel: Channel) {
  const label = `${role}/${channel}`;
  if (!hasLabel(value) || !isAbsolute(value)) throw new Error(`${label}: supply an absolute storage-state file for an already authenticated stage persona.`);
  try {
    const file = realpathSync(value);
    const stat = statSync(file);
    if (stat.isFile() && (stat.mode & 0o077) === 0) return file;
  } catch {
    // Intentionally omit the path, which can include a persona's identity.
  }
  throw new Error(`${label}: storage state must exist and be private (chmod 600).`);
}

function readHost(value: unknown, role: Role): Host {
  const major = role === 'candidate' ? 7 : 6;
  if (
    !isRecord(value) ||
    !isStageOrigin(value.baseURL) ||
    typeof value.image !== 'string' ||
    !/^[^@\s]+@sha256:[a-f0-9]{64}$/.test(value.image) ||
    typeof value.routerVersion !== 'string' ||
    !new RegExp(`^${major}\\.\\d+\\.\\d+$`).test(value.routerVersion) ||
    !hasLabel(value.approvalRef) ||
    !isAsset(value.asset) ||
    !isRecord(value.storageState)
  ) {
    throw new Error(
      `${role}: supply an approved HTTPS stage origin, immutable image digest, exact router v${major} version, approval reference and Chrome asset.`
    );
  }
  const stable = stateFile(value.storageState.stable, role, 'stable');
  const preview = stateFile(value.storageState.preview, role, 'preview');
  if (stable === preview) throw new Error(`${role}: provide separate stable and preview authenticated states.`);
  return {
    baseURL: new URL(value.baseURL).origin,
    image: value.image,
    routerVersion: value.routerVersion,
    approvalRef: value.approvalRef,
    asset: value.asset,
    storageState: { stable, preview },
  };
}

function readRemotes(value: unknown, channel: Channel): Remotes {
  if (!isRecord(value)) throw new Error(`${channel}: provide the four frozen remote journeys.`);
  const { rbac, notifications, vulnerability, v7BuiltRemote } = value;
  if (!isRecord(rbac) || !isPath(rbac.groupPath) || !/^\/iam\/user-access\/groups\/detail\/[^/]+$/.test(rbac.groupPath) || !isAsset(rbac.asset)) {
    throw new Error(`${channel}: supply a seeded RBAC V1 group and exact RBAC entry.`);
  }
  if (
    !isRecord(notifications) ||
    !isPath(notifications.start) ||
    !isPath(notifications.preferencesPath) ||
    !hasLabel(notifications.preferencesHeading) ||
    !isAsset(notifications.asset)
  ) {
    throw new Error(`${channel}: supply the Notifications start, preferences target and exact entry.`);
  }
  if (!isAsset(notifications.preferencesAsset)) throw new Error(`${channel}: supply a valid User Preferences entry.`);
  if (normalizePathname(notifications.start) === normalizePathname(notifications.preferencesPath)) {
    throw new Error(`${channel}: Notifications start must differ from its preferences target.`);
  }
  if (
    !isRecord(vulnerability) ||
    !isJourney(vulnerability) ||
    vulnerability.start !== '/insights/vulnerability/cves' ||
    !/^CVE-\d{4}-\d{4,}$/.test(vulnerability.linkName) ||
    vulnerability.destination !== `${vulnerability.start}/${vulnerability.linkName}` ||
    !hasLabel(vulnerability.detailText) ||
    !isRecord(vulnerability.destinationQuery) ||
    Object.keys(vulnerability.destinationQuery).length === 0 ||
    !Object.entries(vulnerability.destinationQuery).every(([key, val]) => hasLabel(key) && typeof val === 'string')
  ) {
    throw new Error(`${channel}: supply a seeded canonical CVE journey with expected detail query and body text, plus its exact entry.`);
  }
  const detailText = normalizeLocatorText(vulnerability.detailText);
  if (!detailText || detailText === normalizeLocatorText(vulnerability.destinationHeading)) {
    throw new Error(`${channel}: Vulnerability detail text must be non-empty and distinct from its heading.`);
  }
  if (
    !isRecord(v7BuiltRemote) ||
    !isJourney(v7BuiltRemote) ||
    typeof v7BuiltRemote.builtWithRouter !== 'string' ||
    !/^7\.\d+\.\d+$/.test(v7BuiltRemote.builtWithRouter) ||
    !hasLabel(v7BuiltRemote.buildRef)
  ) {
    throw new Error(`${channel}: supply a verified deployed v7-built remote with its build reference, router version and exact entry.`);
  }
  const assets = [rbac.asset, notifications.asset, notifications.preferencesAsset, vulnerability.asset, v7BuiltRemote.asset];
  if (new Set(assets.map(({ path }) => path)).size !== assets.length) throw new Error(`${channel}: require distinct remote entry paths.`);
  return { rbac, notifications, vulnerability, v7BuiltRemote } as Remotes;
}

export function loadRolloutMatrix(file: string | undefined): Pairing[] {
  if (!file) throw new Error('Set CHROME_ROUTER_ROLLOUT_MATRIX to the operator-approved stage matrix. No fixture or default stage URL is accepted.');
  let input: unknown;
  try {
    input = JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    throw new Error('CHROME_ROUTER_ROLLOUT_MATRIX must be a readable JSON file.');
  }
  if (!isRecord(input) || !isRecord(input.hosts) || !isRecord(input.remotes))
    throw new Error('Provide hosts.candidate, hosts.rollback, remotes.stable, and remotes.preview.');
  const { hosts, remotes } = input;
  const candidate = readHost(hosts.candidate, 'candidate');
  const rollback = readHost(hosts.rollback, 'rollback');
  if (
    candidate.baseURL === rollback.baseURL ||
    candidate.image.split('@').at(-1) === rollback.image.split('@').at(-1) ||
    candidate.asset.sha256 === rollback.asset.sha256
  ) {
    throw new Error('Require distinct stage origins, image digests, and Chrome bootstrap bytes for candidate and rollback.');
  }
  const shared = { stable: readRemotes(remotes.stable, 'stable'), preview: readRemotes(remotes.preview, 'preview') };
  for (const channel of channels) {
    const { path } = shared[channel].notifications.preferencesAsset;
    if (path === candidate.asset.path || path === rollback.asset.path) {
      throw new Error(`${channel}: User Preferences entry must not reuse a Chrome bootstrap path.`);
    }
  }
  return roles.flatMap((role) => {
    const host = role === 'candidate' ? candidate : rollback;
    return channels.map((channel) => ({ ...shared[channel], ...host, role, channel, storageState: host.storageState[channel] }));
  });
}

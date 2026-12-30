import assert from 'node:assert/strict';
import { chmodSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test, type TestContext } from 'node:test';
import { loadRolloutMatrix } from './matrix.ts';

function setup(t: TestContext) {
  const tmp = mkdtempSync(join(tmpdir(), 'router-rollout-matrix-'));
  t.after(() => rmSync(tmp, { recursive: true, force: true }));
  const write = (name: string, value: unknown) => {
    const path = join(tmp, name);
    writeFileSync(path, JSON.stringify(value), { mode: 0o600 });
    return path;
  };
  const asset = (name: string, hex = 'a') => ({ path: `/apps/${name}/entry.js`, sha256: hex.repeat(64) });
  const cve = 'CVE-2099-0001';
  const start = '/insights/vulnerability/cves';
  const remotes = {
    rbac: { groupPath: '/iam/user-access/groups/detail/fixture', asset: asset('rbac') },
    notifications: {
      start: '/',
      preferencesPath: '/user-preferences/notifications',
      preferencesHeading: 'Preferences',
      asset: asset('notifications'),
      preferencesAsset: asset('user-preferences'),
    },
    vulnerability: {
      start,
      linkName: cve,
      destination: `${start}/${cve}`,
      destinationHeading: cve,
      detailText: 'Fixture detail',
      destinationQuery: { ignore_default_params: 'true' },
      asset: asset('vulnerability'),
    },
    v7BuiltRemote: {
      start: '/fixture/app',
      linkName: 'Continue',
      destination: '/fixture/app/details',
      destinationHeading: 'Details',
      builtWithRouter: '7.18.7',
      buildRef: 'fixture only',
      asset: asset('fixture'),
    },
  };
  const host = (role: string, major: number, hex: string) => ({
    baseURL: `https://${role}.stage.redhat.com`,
    image: `example.invalid/${role}@sha256:${hex.repeat(64)}`,
    routerVersion: `${major}.0.0`,
    approvalRef: 'fixture only',
    asset: asset('chrome', hex),
    storageState: { stable: write(`${role}-stable.json`, {}), preview: write(`${role}-preview.json`, {}) },
  });
  const value = {
    hosts: { candidate: host('candidate', 7, 'c'), rollback: host('rollback', 6, 'b') },
    remotes: { stable: remotes, preview: structuredClone(remotes) },
  };
  return { value, load: () => loadRolloutMatrix(write('matrix.json', value)) };
}

test('requires input and produces exactly four pairings with identical remote assets for each mode', (t) => {
  assert.throws(() => loadRolloutMatrix(undefined), /operator-approved stage matrix/);
  const runs = setup(t).load();
  assert.deepEqual(
    runs.map(({ role, channel }) => `${role}-${channel}`),
    ['candidate-stable', 'candidate-preview', 'rollback-stable', 'rollback-preview']
  );
  assert.deepEqual(runs[0].vulnerability.asset, runs[2].vulnerability.asset);
  assert.deepEqual(runs[1].v7BuiltRemote.asset, runs[3].v7BuiltRemote.asset);
  assert.deepEqual(runs[0].notifications.preferencesAsset, runs[2].notifications.preferencesAsset);
  assert.deepEqual(runs[1].notifications.preferencesAsset, runs[3].notifications.preferencesAsset);
});

test('does not accept production, loopback, or a reused host or artifact', (t) => {
  const { value, load } = setup(t);
  const { candidate, rollback } = value.hosts;
  const expected = candidate.baseURL;
  for (const url of ['https://console.redhat.com', 'http://127.0.0.1:4781', 'https://console.stage.redhat.com.fake.test']) {
    candidate.baseURL = url;
    assert.throws(load, /approved HTTPS stage origin/);
  }
  candidate.baseURL = rollback.baseURL;
  assert.throws(load, /distinct stage origins/);
  candidate.baseURL = expected;
  candidate.image = candidate.image.split('@')[0] + '@' + rollback.image.split('@')[1];
  assert.throws(load, /distinct stage origins/);
});

test('requires distinct private stage personas and expected detail query', (t) => {
  const { value, load } = setup(t);
  const state = value.hosts.candidate.storageState;
  const preview = state.preview;
  chmodSync(preview, 0o644);
  assert.throws(load, /must exist and be private/);
  chmodSync(preview, 0o600);
  state.preview = state.stable;
  assert.throws(load, /separate stable and preview/);
  state.preview = preview;
  Reflect.deleteProperty(value.remotes.preview.vulnerability, 'destinationQuery');
  assert.throws(load, /seeded canonical CVE journey/);
});

test('requires a distinct Notifications start and destination even with a trailing slash', (t) => {
  const { value, load } = setup(t);
  const notifications = value.remotes.stable.notifications;
  const destination = notifications.preferencesPath;

  for (const suffix of ['', '/']) {
    notifications.start = destination + suffix;
    assert.throws(load, /Notifications start must differ from its preferences target/);
  }

  notifications.start = '/';
  notifications.preferencesPath = destination + '/';
  assert.equal(load().length, 4);
});

test('requires its own valid User Preferences asset in both modes', (t) => {
  const { value, load } = setup(t);
  const notifications = value.remotes.preview.notifications;
  const approvedAsset = notifications.preferencesAsset;

  Reflect.deleteProperty(notifications, 'preferencesAsset');
  assert.throws(load, /preview: supply a valid User Preferences entry/);
  notifications.preferencesAsset = { ...approvedAsset, sha256: 'not-a-digest' };
  assert.throws(load, /preview: supply a valid User Preferences entry/);
  notifications.preferencesAsset = { ...approvedAsset, path: notifications.asset.path };
  assert.throws(load, /preview: require distinct remote entry paths/);
  notifications.preferencesAsset = { ...approvedAsset, path: value.hosts.rollback.asset.path };
  assert.throws(load, /preview: User Preferences entry must not reuse a Chrome bootstrap path/);
  notifications.preferencesAsset = approvedAsset;
  assert.equal(load().length, 4);
});

test('requires Vulnerability detail text that cannot match the heading', (t) => {
  const { value, load } = setup(t);
  const vulnerability = value.remotes.preview.vulnerability;
  vulnerability.destinationHeading = 'CVE details';

  for (const text of ['CVE details', ' CVE  details\n', 'CVE\u200b details', '\u200b']) {
    vulnerability.detailText = text;
    assert.throws(load, /Vulnerability detail text must be non-empty and distinct from its heading/);
  }

  vulnerability.detailText = 'Systems affected by this CVE';
  assert.equal(load().length, 4);
});

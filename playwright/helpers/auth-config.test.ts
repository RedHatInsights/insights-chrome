import { existsSync } from 'node:fs';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { AUTH_STORAGE_STATE_PATH, clearAuthStorageState, getStorageState, requireE2ECredentials } from './auth-config';

describe('Playwright authentication config', () => {
  it('requires both credentials before global setup can use the shared auth state', () => {
    expect(() => requireE2ECredentials({})).toThrow('E2E_USER and E2E_PASSWORD');
    expect(() => requireE2ECredentials({ E2E_USER: 'test-user' })).toThrow('E2E_PASSWORD');
    expect(() => requireE2ECredentials({ E2E_PASSWORD: 'test-password' })).toThrow('E2E_USER');
  });

  it('returns credentials when both are present', () => {
    expect(requireE2ECredentials({ E2E_USER: 'test-user', E2E_PASSWORD: 'test-password' })).toEqual({
      user: 'test-user',
      password: 'test-password',
    });
  });

  it('uses empty storage state only when shared auth setup is explicitly skipped', () => {
    expect(getStorageState(true)).toEqual({ cookies: [], origins: [] });
    expect(getStorageState()).toBe(AUTH_STORAGE_STATE_PATH);
  });

  it('clears an old auth state idempotently', async () => {
    const directory = await mkdtemp(join(tmpdir(), 'chrome-auth-state-'));
    const path = join(directory, 'user.json');

    try {
      await writeFile(path, 'stale state');
      await clearAuthStorageState(path);
      await clearAuthStorageState(path);

      expect(existsSync(path)).toBe(false);
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });
});

import { rm } from 'node:fs/promises';

export const AUTH_STORAGE_STATE_PATH = 'playwright/.auth/user.json';

export async function clearAuthStorageState(path = AUTH_STORAGE_STATE_PATH): Promise<void> {
  await rm(path, { force: true });
}

export function getStorageState(skipAuthSetup?: boolean) {
  return skipAuthSetup ? { cookies: [], origins: [] } : AUTH_STORAGE_STATE_PATH;
}

export function requireE2ECredentials(env: NodeJS.ProcessEnv): { user: string; password: string } {
  const user = env.E2E_USER;
  const password = env.E2E_PASSWORD;

  if (!user || !password) {
    const missing = [!user && 'E2E_USER', !password && 'E2E_PASSWORD'].filter(Boolean).join(' and ');
    throw new Error(`Playwright authentication requires ${missing} to be set in the process environment`);
  }

  return { user, password };
}

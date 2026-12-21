import { defineConfig, devices } from '@playwright/test';
import { loadRolloutMatrix } from './router-rollout/matrix';

const pairings = loadRolloutMatrix(process.env.CHROME_ROUTER_ROLLOUT_MATRIX);

export default defineConfig({
  testDir: './router-rollout',
  testMatch: '**/*.spec.ts',
  maxFailures: 0,
  retries: 0,
  workers: 1,
  timeout: 90_000,
  reporter: 'list',
  use: { locale: 'en-US', serviceWorkers: 'block', ignoreHTTPSErrors: false, trace: 'off', screenshot: 'off', video: 'off' },
  projects: pairings.map(({ role, channel, baseURL, storageState, ...metadata }) => ({
    name: `${role}-${channel}`,
    // Authentication state is local browser input, never release-report metadata.
    metadata: { ...metadata, role, channel },
    use: { ...devices['Desktop Chrome'], baseURL, storageState },
  })),
});

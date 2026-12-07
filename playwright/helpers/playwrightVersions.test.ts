import { readFileSync } from 'fs';
import { resolve } from 'path';

describe('Playwright browser image alignment', () => {
  const root = process.cwd();
  const lock = JSON.parse(readFileSync(resolve(root, 'package-lock.json'), 'utf8')) as {
    packages: Record<string, { version?: string }>;
  };
  const version = lock.packages['node_modules/@playwright/test'].version;

  it('uses the same version for all Playwright packages in the lockfile', () => {
    expect(version).toBeDefined();
    const packages = Object.entries(lock.packages).filter(([path]) => /node_modules\/(?:@playwright\/test|playwright|playwright-core)$/.test(path));
    expect(packages.length).toBeGreaterThanOrEqual(3);
    packages.forEach(([, pkg]) => expect(pkg.version).toBe(version));
  });

  it.each(['.tekton/insights-chrome-pull-request.yaml', '.tekton/platform-infra-tests-pipeline.yaml', '.tekton/run-tests-task.yml'])(
    'matches the pinned browser image in %s',
    (file) => {
      const contents = readFileSync(resolve(root, file), 'utf8');
      expect(contents).toContain(`mcr.microsoft.com/playwright:v${version}-noble@sha256:`);
    }
  );
});

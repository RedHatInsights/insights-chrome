import { execFile } from 'node:child_process';
import { resolve } from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);

it('registers one wrapped router before no-fallback and fallback consumers initialize', async () => {
  const script = resolve(__dirname, '../../testdata/router-federation/verify.ts');
  await run(process.execPath, ['--experimental-strip-types', script], { timeout: 25_000 });
}, 30_000);

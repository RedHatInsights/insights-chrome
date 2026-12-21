import { transformFileSync } from '@swc/core';
import { execFile } from 'node:child_process';
import { resolve } from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);

it('registers one wrapped router before no-fallback and fallback consumers initialize', async () => {
  const root = resolve(__dirname, '../..');
  const script = resolve(root, 'testdata/router-federation/verify.ts');
  // The minimum supported Node version cannot execute TypeScript directly.
  const { code } = transformFileSync(script, {
    swcrc: false,
    configFile: false,
    jsc: { parser: { syntax: 'typescript' }, target: 'es2022' },
    module: { type: 'commonjs' },
  });
  await run(process.execPath, ['--input-type=commonjs', '-e', code], { cwd: root, timeout: 25_000 });
}, 30_000);

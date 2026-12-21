import { execFileSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import webpack, { type Configuration } from 'webpack';

const root = fileURLToPath(new URL('../..', import.meta.url));
const fixture = resolve(root, 'testdata/router-federation');
const { ModuleFederationPlugin } = webpack.container;

async function verifyFederation() {
  const output = await mkdtemp(join(tmpdir(), 'chrome-router-federation-'));
  const base = (name: string): Configuration => ({
    context: root,
    mode: 'development',
    devtool: false,
    target: 'node',
    output: { path: join(output, name), uniqueName: name, publicPath: '', library: { type: 'commonjs2' } },
    resolve: { extensions: ['.tsx', '.ts', '.js'] },
    module: {
      rules: [
        {
          test: /\.tsx?$/,
          exclude: /node_modules/,
          loader: 'swc-loader',
          options: { jsc: { parser: { syntax: 'typescript', tsx: true }, transform: { react: { runtime: 'automatic' } } } },
        },
      ],
    },
  });
  const remote = (name: string, requiredVersion: string, fallback = false, strictVersion = false): Configuration => ({
    ...base(name),
    entry: {},
    plugins: [
      new ModuleFederationPlugin({
        name,
        filename: 'remote.cjs',
        library: { type: 'commonjs2' },
        exposes: { './widget': join(fixture, 'remote.ts') },
        shared: {
          'react-router-dom': {
            singleton: true,
            strictVersion,
            requiredVersion,
            import: fallback ? 'react-router-dom-v7' : false,
            ...(fallback ? { version: '7.18.7' } : {}),
          },
        },
      }),
    ],
  });

  const compiler = webpack([
    {
      ...base('host'),
      entry: join(fixture, 'host.ts'),
      plugins: [new ModuleFederationPlugin({ name: 'host', shared: { 'react-router-dom': { singleton: true } } })],
    },
    remote('earlyFallback', '^7', true),
    remote('legacy', '^6'),
    remote('nativeBuild', '^7'),
    remote('strict', '^7', false, true),
  ]);
  try {
    await new Promise<void>((done, fail) => {
      compiler.run((error, stats) => {
        if (error || !stats || stats.hasErrors()) {
          fail(error ?? new Error(stats?.toString({ all: false, errors: true })));
        } else {
          done();
        }
      });
    });
    // Execute the actual generated runtimes outside Jest's module registry.
    execFileSync(
      process.execPath,
      [
        '-e',
        `
      const assert = require('node:assert/strict');
      (async () => {
        const out = ${JSON.stringify(output)};
        const host = await require(out + '/host/main.js').loadHost();
        const scope = await host.prepareHost();
        const load = async (name) => {
          const remote = require(out + '/' + name + '/remote.cjs');
          await remote.init(scope);
          return (await remote.get('./widget'))().default;
        };
        const warnings = [];
        console.warn = (warning) => warnings.push(warning);
        const early = await load('earlyFallback');
        const legacy = await load('legacy');
        const v7 = await load('nativeBuild');
        assert.equal(early.routeContext, host.raw.UNSAFE_RouteContext);
        assert.equal(legacy.routeContext, early.routeContext);
        assert.equal(v7.routeContext, early.routeContext);
        assert.notEqual(early.Link, host.raw.Link);
        assert.equal(legacy.Link, early.Link);
        assert.equal(v7.Link, early.Link);
        assert.notEqual(early.useNavigate, host.raw.useNavigate);
        assert.ok(warnings.some(w => w.includes('Unsatisfied version 6.30.6')));
        await assert.rejects(load('strict'), /Unsatisfied version 6.30.6/);
      })().catch(error => { console.error(error); process.exitCode = 1; });
    `,
      ],
      { stdio: 'pipe' }
    );
  } finally {
    await new Promise<void>((done) => compiler.close(() => done()));
    await rm(output, { recursive: true, force: true });
  }
}

verifyFederation().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});

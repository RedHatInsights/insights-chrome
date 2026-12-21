# Testing Guidelines

## Coverage Requirements

- **Minimum: 60%** code coverage (enforced by Codecov)
- Acceptable range: 60-80%
- Threshold: 1% delta allowed per PR
- Coverage combines Jest + Cypress results

## Test Frameworks

| Framework  | Purpose                                                | Location                             | File Pattern              |
| ---------- | ------------------------------------------------------ | ------------------------------------ | ------------------------- |
| Jest + SWC | Unit tests                                             | Next to source files                 | `*.test.ts`, `*.test.tsx` |
| Cypress    | Component + E2E tests                                  | `cypress/component/`, `cypress/e2e/` | `*.cy.tsx`, `*.cy.ts`     |
| Playwright | E2E release gate tests                                 | `playwright/e2e/`                    | `*.spec.ts`               |
| Playwright | Browser integration tests with controlled dependencies | `playwright/integration/`            | `*.spec.ts`               |

## Jest Unit Tests

### Configuration

- Config: `jest.config.js`
- Transform: `@swc/jest` (not ts-jest)
- Environment: custom jsdom (`config/jest-environment-jsdom.js`)
- Setup: `config/setupTests.js`
- Module name mapping handles `@redhat-cloud-services/*`, CSS modules, and asset files

### Running Tests

```bash
npm test                    # All unit tests
npm run test:update         # Update snapshots
npm run ci:unit-tests       # CI mode with coverage
```

### Known Pitfalls

**Jest OOM:** Jest can run out of memory on this repo. Use `--maxWorkers=1` when running locally if OOM occurs:

```bash
node --max-old-space-size=4096 ./node_modules/.bin/jest --maxWorkers=1
```

**jsdom URL changes:** Since jsdom 26+, `window.location` is non-configurable. Use the custom `jsdomReconfigure()` global instead:

```typescript
// WRONG — will throw
Object.defineProperty(window, 'location', { value: { href: '...' } });

// RIGHT — use custom environment helper
jsdomReconfigure({ url: 'https://console.redhat.com/insights' });
```

**Module Federation globals:** Tests that touch federated modules must mock webpack globals in setup:

```typescript
global.__webpack_share_scopes__ = { default: {} };
global.__webpack_init_sharing__ = jest.fn();
```

### Test Location

Place test files **next to the source file** they test:

```
src/components/Navigation/
  Navigation.tsx
  Navigation.test.tsx      # ← Unit test here
  index.ts
```

### Mocking Patterns

**Chrome Auth Context:**

```typescript
jest.mock('../auth/ChromeAuthContext', () => ({
  __esModule: true,
  default: { Consumer: jest.fn(), Provider: jest.fn() },
}));
```

**Jotai Atoms:** Use `Provider` from `jotai` with initial values:

```typescript
import { Provider } from 'jotai';
import { useHydrateAtoms } from 'jotai/utils';

const HydrateAtoms = ({ initialValues, children }) => {
  useHydrateAtoms(initialValues);
  return children;
};
```

**Fetch/API calls:** Use `jest.spyOn(window, 'fetch')` or `jest-mock-axios` (available in `src/__mocks__/axios.js`).

**React Router:** Wrap components with `MemoryRouter` for route testing.

**react-intl:** Mocked globally in `src/__mocks__/react-intl.js` — `FormattedMessage` returns `defaultMessage`, `useIntl().formatMessage` returns the message string.

**Provider composition:** No centralized test wrapper exists. Compose providers manually per test:

```typescript
render(
  <JotaiProvider>
    <MemoryRouter>
      <ChromeAuthContext.Provider value={mockAuth}>
        <MyComponent />
      </ChromeAuthContext.Provider>
    </MemoryRouter>
  </JotaiProvider>
);
```

### Type Requirements in Test Fixtures

When using `Navigation` type from `src/@types/types.d.ts`, always include `sortedLinks: string[]` — it is required and omitting it causes TS2741 build errors in CI.

### Snapshot Testing

- Snapshots are used for component rendering verification
- Update with `npm run test:update`
- Review snapshot changes carefully — they can mask regressions

## Cypress Component Tests

### Location and Structure

```
cypress/component/
  MyComponent.cy.tsx
```

### Running

```bash
npm run test:ct                    # Headless
npm run cypress                    # Interactive
npm run ci:cypress-component-tests # CI mode
```

### Patterns

- Uses webpack dev server for component rendering
- Mount components with required providers (Jotai, Router, Intl)
- Use `cy.mount()` for component rendering
- Prefer `data-testid` attributes for selectors
- Visual regression: `cy.matchImageSnapshot()` with 3% failure threshold
- Memory optimization: `numTestsKeptInMemory: 50` in config to prevent OOM
- Auth testing: wrap with `AuthContext.Provider` mock, use `cy.spy()` for verification

## Playwright E2E Tests

### Configuration

- Config: `playwright.config.ts`
- Base URL: `https://stage.foo.redhat.com:1337`
- Retries: 2 on CI, 0 locally
- Workers: 1 on CI (avoids flakiness)

### Running

```bash
npm run playwright              # All E2E tests
npm run playwright:headed       # With visible browser
npm run playwright:ui           # Interactive UI mode
npm run playwright:debug        # Debug mode
npm run playwright:report       # View HTML report
```

### Requirements

E2E tests need:

- Running dev server (`npm run dev`)
- Stage test account credentials via `E2E_USER` and `E2E_PASSWORD` env vars
- Account creation: [Ethel](https://account-manager-stage.app.eng.rdu2.redhat.com/#create)

### Best Practices for Playwright/Cypress Tests

**Use symbolic timeout constants** instead of magic numbers for CI stability:

```typescript
// ❌ BAD - Hard-coded timeout values
await expect(page.getByRole('button')).toBeVisible({ timeout: 5000 });
await element.click({ timeout: 10000 });

// ✅ GOOD - Named constants with comments explaining why
const BUTTON_VISIBILITY_TIMEOUT = 5000; // CI can be slow to render PatternFly buttons
const BUTTON_CLICK_TIMEOUT = 10000; // Extra time for slow CI environments

await expect(page.getByRole('button')).toBeVisible({ timeout: BUTTON_VISIBILITY_TIMEOUT });
await element.click({ timeout: BUTTON_CLICK_TIMEOUT });
```

**Why:** CI environments (especially Konflux/Tekton) can be significantly slower than local development. Named constants make it easy to:

- Understand why a timeout exists
- Adjust timeouts globally when CI performance changes
- Distinguish between different types of waits

**Avoid race conditions** in element checks:

```typescript
// ❌ BAD - Race condition between check and click
const isVisible = await button.isVisible();
if (isVisible) {
  await button.click(); // Element might detach between check and click
}

// ✅ GOOD - Atomic operations
if ((await button.count()) > 0) {
  await button.waitFor({ state: 'visible' });
  await button.click();
}
```

**Examples from the codebase:**

- `playwright/e2e/release-gate/landing-page.spec.ts` - `TOOLTIP_TIMEOUT`
- `playwright/e2e/release-gate/favorite-services.spec.ts` - `SERVICES_LOAD_TIMEOUT`, `BUTTON_STABILITY_TIMEOUT`, `BUTTON_CLICK_TIMEOUT`

## Pre-PR Verification

Always run the full verification before submitting:

```bash
npm run verify    # Runs: lint + build + test
```

This catches TypeScript errors, lint violations, and test failures that CI would reject.

## React Router release qualification

### Reviewer playbook: local checks

Use each repo's pinned Node/npm versions and a clean lockfile install. Record the checked-out commits (and local changes if uncommitted), commands, and results. These checks need no tenant credentials:

| Checkout              | Command                                                                                                                                                                                            | What a pass establishes                                                                                                                                                                                                                                                                                                                     |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `frontend-components` | `npm run test:router-compat`                                                                                                                                                                       | Selected components and ChromeProvider plus the **entire utilities Jest project** on React Router v6 and v7. Check both `utils` entries in the log. Includes Vulnerability → Inventory helper paths (stable and preview), TestWrapper route parameters, and TableView query changes/Back. This is the same command as the CI unit-test job. |
| `insights-chrome`     | `npm test -- --runInBand --runTestsByPath src/bootstrap.test.tsx src/chrome/router-share-provider.test.ts src/chrome/router-compatibility.test.tsx src/components/GlobalFilter/filterApi.test.tsx` | Production startup ordering and failure UI, real Webpack share negotiation, and source-derived RBAC, Notifications and Learning Resources routes. Run `npm run verify` for the full local check.                                                                                                                                            |
| `insights-rbac-ui`    | `STORYBOOK_DISABLE_TELEMETRY=1 npm run test:storybook -- src/user-journeys/production-v1/ProductionV1Groups.stories.tsx -t 'Add members$'`                                                         | Browser journey from Groups to Members and the Add member workflow, using the story's mock data only. It does not exercise the Chrome host.                                                                                                                                                                                                 |
| `vulnerability-ui`    | `npm run test:jest -- --runInBand --coverage=false --runTestsByPath src/Helpers/VulnerabilityHelper.test.js src/Components/SmartComponents/CVEDetailsPage/CveDetailsPage.test.js`                  | CVE link/detail regression tests on the app's existing test data. They are not a federated browser run.                                                                                                                                                                                                                                     |

To test the local FEC packages rather than the app's published ones, build FEC with `npm run build`, then pack `frontend-components`, `frontend-components-utilities`, and `frontend-components-translations` from `dist/@redhat-cloud-services/` into an empty directory. Use `npm pack --pack-destination <dir> <path-to-built-package>` for each. In a **disposable** app checkout, run the app's baseline after `npm ci`, then `npm install --no-save <absolute paths to the three tarballs>` and rerun the same check. Record the tarball SHA-256s and `npm ls @redhat-cloud-services/frontend-components @redhat-cloud-services/frontend-components-utilities @scalprum/react-core react-router-dom`. Verify the installed packages are the local builds: their version strings can still match a published release. Do not force peer resolution or disable the npm release-age policy. If installation is blocked, report it and keep the baseline and candidate results separate.

### Reviewer playbook: locally served or approved stage journeys

For an app under local Chrome, use its FEC dev proxy in a disposable checkout and point its supported `localChrome` config at the local Chrome `dist` build. Use the proxy's printed URL and confirm the browser is loading the local Chrome and the intended remote (Network panel). If the proxy or app requires SSO/backends, use an authorized test tenant and test account, not production or a personal tenant. Use the same seeded records in stable and preview modes. Confirm the mode from the Chrome Preview toggle or `window.insights.chrome.isBeta()`; do not infer it from the pathname. Use a test account already set to the desired mode. Do not save any changes. The RBAC Storybook command above may submit against its **mock** backend; never do that in the live journey below.

| Journey                    | What to check                                                                                                                                                                                                                                                                                                                                                                                  |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Vulnerability**          | Open the CVE list (`/insights/vulnerability/cves` in both modes on stage), pick a seeded CVE, and click its ID. The URL and detail heading must identify that CVE; Back must restore the list. If the Immutable Devices tab is enabled, use a seeded affected device and check that its Inventory destination has the system ID and `appName=vulnerabilities`. Do not remediate or edit a CVE. |
| **RBAC V1**                | Deep-link to a seeded group's Roles tab. Click Members: expect the sibling `/members` URL and the Members table, not `/roles/members`. Back must restore the Roles URL/table. Separately return to Members, open Add member, and cancel. Expect the dialog closed and the Members URL/table still present.                                                                                     |
| **Chrome / Notifications** | From a known starting route in the selected channel, open an empty Notifications drawer without navigating away. Follow its preferences link; compare the destination URL and heading with the baseline. Don't clear another user's notifications to set up this test.                                                                                                                         |

For manual same-document checks, set `document.__routerReviewMarker = true` in DevTools before clicking an in-app link. After the click and after Back, check it still returns `true`. A full navigation can reach the right URL but lose this marker and reset Chrome state. Do not set it again between assertions.

### Exact-artifact Playwright gate

For a v6 stage rehearsal build, use `CHROME_ROUTER_REHEARSAL=splat npm run build` or `CHROME_ROUTER_REHEARSAL=transition npm run build`. The controls are mutually exclusive and ignored outside recognized stage environments. An unset variable keeps both flags off; retain that image as the rehearsal baseline.

The separate `playwright/router-rollout.config.ts` suite requires an authenticated, authorized English stage persona with an editable seeded RBAC v1 group containing a member and role, a seeded CVE, and an empty Notifications drawer. Choose a separate deployed **v7-built** app with an in-app link and distinct destination heading unless a verified remote build already qualifies for that role. A v6-declared Vulnerability entry is not proof of a v7-built pairing merely because it renders. The tests do not submit mutations. Use the same approved test data, scopes and frozen remote files across host pairings.

Prepare one operator-approved JSON matrix. `hosts.candidate` is the actual v7 stage deployment and `hosts.rollback` is the security-approved v6 rollback deployment. Use distinct, trusted HTTPS stage origins so the test never switches a shared deployment. `remotes.stable` and `remotes.preview` are reused unchanged between the two hosts. Neither the Chrome image approval nor its deployed digest can be inferred from browser bytes: obtain both from the release operator and record the approval or deployment reference. The config rejects a missing matrix, a non-stage origin, a repeated host or digest, and a missing or non-private authentication file before launching a browser.

| JSON location        | Required fields                                                                                                                                                                                                                                                                                                                                                |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Each `hosts` entry   | `baseURL` (stage origin), `image` (full `name@sha256:<64 lowercase hex>`), `routerVersion` (exact v7 candidate or v6 rollback version), `approvalRef` (operator record), `asset`, and `storageState: { "stable": "<absolute path>", "preview": "<absolute path>" }`.                                                                                           |
| Each `remotes` entry | The four keys `rbac`, `notifications`, `vulnerability`, and `v7BuiltRemote`. Each journey has its own `asset`. Paths are canonical; preview is **not** a URL prefix.                                                                                                                                                                                           |
| `rbac`               | `groupPath` (e.g. `/iam/user-access/groups/detail/<seeded-id>`), `asset`.                                                                                                                                                                                                                                                                                      |
| `notifications`      | `start`, `preferencesPath`, `preferencesHeading` (exact English heading), `asset`.                                                                                                                                                                                                                                                                             |
| `vulnerability`      | `start` (`/insights/vulnerability/cves`), `linkName` (seeded CVE ID), `destination` (canonical detail pathname), `destinationHeading` (exact English heading), `destinationQuery` (non-empty string map from the verified baseline, e.g. `{ "ignore_default_params": "true" }`), `detailText` (distinct visible seeded detail text, not the heading), `asset`. |
| `v7BuiltRemote`      | `start`, `linkName`, `destination`, `destinationHeading`, `builtWithRouter` (exact v7 version from the remote’s build), `buildRef` (provenance reference), `asset`.                                                                                                                                                                                            |
| Every `asset`        | `{ "path": "<same-origin JS pathname>", "sha256": "<64 lowercase hex characters>" }`. Pin the actual Chrome bootstrap and each remote entry from independent operator/build evidence, not solely from the browser session being tested.                                                                                                                        |

Use approved authenticated storage states for personas already set to stable or preview (`chmod 600`); one per mode for each stage origin. Store them outside Git. Do not borrow production credentials or generate the states by toggling a live user's preference. The test checks the unmodified personalization GET and active Chrome mode, rejects preview-setting writes, uses normal TLS validation, and does not include login automation, browser traces, video, or screenshots.

```bash
CHROME_ROUTER_ROLLOUT_MATRIX=/absolute/path/to/approved-stage-matrix.json \
  npx playwright test --config playwright/router-rollout.config.ts
```

A complete run has **four projects with four passing tests each**: `candidate-stable`, `candidate-preview`, `rollback-stable`, and `rollback-preview`. Do not use filters or substitute `--list` for a run. It checks exact Chrome and remote script bytes, app content, and same-document navigation. For Vulnerability it checks the seeded detail body and expected query on both the clicked detail and a fresh document opened at that detail, and exact list URL restoration on Back. Save results locally beside the operator-attested image digests and remote build/manifest/chunk evidence; hashes of selected browser scripts are not image attestations or a complete chunk inventory.

This is the **fresh-document browser gate**, not authorization to deploy. Separately verify restricted deployments if applicable, RBAC V2 and IAM handoff, scoped and nested widgets, public history, fleet dispositions, and a warm and already-open tab fetching late chunks during real rollback. Confirm asset retention, an approved cohort, and an operator-owned rollback window and stop conditions. A missing deployment, incomplete browser matrix, or unverified rollback is a no-go for promotion.

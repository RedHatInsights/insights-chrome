# Contributing to Insights Chrome

Chrome is the shared shell for the Hybrid Cloud Console. Changes can affect many
applications, so keep changes focused and test the affected flows. For technical
and architecture guidance, see [AGENTS.md](AGENTS.md) and the linked domain guides.

## Set up locally

Use the Node version in [.nvmrc](.nvmrc) (for example, `nvm use`) and the npm
version required by [package.json](package.json), then install dependencies:

```sh
npm install
npm run dev
```

Open https://stage.foo.redhat.com:1337. The stage proxy requires Red Hat VPN
access and a stage account. See [local development](README.md#running-chrome-locally)
for account and browser certificate setup, troubleshooting, and
[running local applications alongside Chrome](README.md#running-chrome-with-other-applications-locally).
Do not commit credentials or local certificates.

The `build-tools` submodule is needed for container build tooling. If needed,
initialize it with `git submodule update --init build-tools`. The repository-wide
Prettier check may also inspect files in an initialized submodule.

## Branches and commits

Start a descriptive branch from an up-to-date `master`; use your fork if you do
not have push access. Keep the change scoped and write concise, descriptive
commit messages, for example `docs: explain local setup`. Reference the Jira
issue where applicable. Before submitting, inspect your diff and remove unrelated
changes or generated files.

## Verify your changes

Choose tests appropriate to the affected code and cover regressions, including
failure cases. The [testing guidelines](docs/testing-guidelines.md) describe
fixtures, mocks, coverage and browser-test patterns. Common commands:

```sh
npm test -- --maxWorkers=1   # Jest unit tests
npm run test:ct              # Cypress component tests
npm run lint                 # ESLint and Prettier checks
npm run build                # Production build, including TypeScript checking
npm run verify               # lint, CRD validation, build and unit tests
```

For Playwright, start the dev server first and provide stage test account
credentials in `E2E_USER` and `E2E_PASSWORD`, then run
`npm run playwright -- --workers=1`. Browser tests require a browser installation
and access to stage; see [Playwright configuration](playwright.config.ts) and
[README E2E setup](README.md#running-the-build). Never put credentials in a PR.
For visible changes, check the affected UI and capture before/after screenshots.
If a check cannot run, record the command, error and remaining verification in the PR.

## Open and review a pull request

Open a PR against `master` and complete the
[pull request template](.github/pull_request_template.md): explain what and why,
link the affected UI or reproduction steps where relevant, include screenshots
for visual changes, disclose AI assistance, and report tests and limitations.
For a ticketed PR, put exactly one Jira key in the title and the full URL for
that issue in the body. For a PR without a ticket, use a descriptive title and
add a standalone `No Jira ticket: <reason>` line in the body.

Request review from the maintainers, monitor CI and review feedback, and respond
to comments with fixes or explanations. Re-run relevant checks after changes.
Flag API or Module Federation compatibility impacts and document migrations for
breaking changes; reviewers must be able to assess effects on consuming apps.

/* eslint-disable @typescript-eslint/no-require-imports */
const { defineConfig } = require('eslint/config');

const typescriptEslint = require('@typescript-eslint/eslint-plugin');
const typescriptParser = require('@typescript-eslint/parser');
const globals = require('globals');
const i18next = require('eslint-plugin-i18next');
const fecPlugin = require('@redhat-cloud-services/eslint-config-redhat-cloud-services');

// Create a patched version of browser globals (from Red Hat config)
const patchedBrowserGlobals = { ...globals.browser };
delete patchedBrowserGlobals['AudioWorkletGlobalScope '];
patchedBrowserGlobals['AudioWorkletGlobalScope'] = 'readonly';

module.exports = defineConfig(
  fecPlugin,
  // Global settings for the project
  {
    name: 'insights-chrome/global',
    languageOptions: {
      globals: {
        insights: 'writable',
      },
    },
    rules: {
      'sort-imports': [
        'error',
        {
          ignoreDeclarationSort: true,
        },
      ],
    },
  },

  // TypeScript-specific configuration
  {
    name: 'insights-chrome/typescript',
    files: ['**/*.ts', '**/*.tsx', '**/*.js'],
    languageOptions: {
      parser: typescriptParser,
    },
    plugins: {
      '@typescript-eslint': typescriptEslint,
    },
    rules: {
      ...typescriptEslint.configs.recommended.rules,
      'react/react-in-jsx-scope': 'off',
      'react/jsx-uses-react': 'off',
      'react/prop-types': 'off',
      '@typescript-eslint/no-unused-vars': ['error', { ignoreRestSiblings: true, args: 'after-used', caughtErrors: 'none' }],
      '@typescript-eslint/no-explicit-any': 'warn',
      'no-restricted-imports': [
        'error',
        {
          // restrict importing auth packages methods directly
          // Use of the ChromeAuthContext must be enforced
          paths: [
            {
              name: 'react-oidc-context',
              message: 'Do not import react-oidc-context directly. Use the ChromeAuthContext instead!',
            },
            {
              name: 'oidc-client-ts',
              message: 'Do not import oidc-client-ts directly. Use the ChromeAuthContext instead!',
            },
          ],
          patterns: [
            {
              group: ['**/cognito/*'],
              message: 'Do not import cognito auth methods directly. Use the ChromeAuthContext instead!',
            },
            {
              group: ['**/OIDCConnector/utils'],
              message: 'Do not OIDC auth utils directly. Use the ChromeAuthContext instead!',
            },
          ],
        },
      ],
    },
  },

  // Cypress-specific configuration
  {
    name: 'insights-chrome/cypress',
    files: ['cypress/**/*.ts', 'cypress/**/*.tsx', 'cypress/**/*.js'],
    languageOptions: {
      parser: typescriptParser,
      globals: {
        cy: 'readonly',
      },
    },
    plugins: {
      '@typescript-eslint': typescriptEslint,
    },
    rules: {
      ...typescriptEslint.configs.recommended.rules,
      '@typescript-eslint/triple-slash-reference': 'off',
      'react/prop-types': 'off',
      '@typescript-eslint/no-unused-vars': ['error', { ignoreRestSiblings: true, args: 'after-used', caughtErrors: 'none' }],
      '@typescript-eslint/no-explicit-any': 'off',
      'no-restricted-imports': 'off',
      // Note: no-magic-numbers rule is not enabled to avoid false positives on viewport sizes, test data, etc.
      // Convention: Use named constants for timeouts in E2E tests for CI environment compatibility
      // Example: const BUTTON_CLICK_TIMEOUT = 5000; await button.click({ timeout: BUTTON_CLICK_TIMEOUT });
    },
  },

  // Playwright-specific configuration
  {
    name: 'insights-chrome/playwright',
    files: ['playwright/**/*.ts', 'playwright/**/*.tsx', 'playwright/**/*.js'],
    languageOptions: {
      parser: typescriptParser,
      globals: {
        ...globals.node,
      },
    },
    plugins: {
      '@typescript-eslint': typescriptEslint,
    },
    rules: {
      ...typescriptEslint.configs.recommended.rules,
      'react/prop-types': 'off',
      '@typescript-eslint/no-unused-vars': ['error', { ignoreRestSiblings: true, args: 'after-used', caughtErrors: 'none' }],
      '@typescript-eslint/no-explicit-any': 'off',
      'no-restricted-imports': 'off',
      // Note: no-magic-numbers rule is not enabled to avoid false positives on viewport sizes, test data, etc.
      // Convention: Use named constants for timeouts in E2E tests for CI environment compatibility
      // Example: const TOOLTIP_TIMEOUT = 10000; await expect(tooltip).toBeVisible({ timeout: TOOLTIP_TIMEOUT });
    },
  },

  // i18n instrumentation (RHCLOUD-52219): flags user-facing literal strings so
  // they land in src/locales/Messages.ts (defineMessages) before translation.
  // mode 'jsx-only' = JSX text children + JSX attributes (title=, aria-label=,
  // placeholder=, ...). Non-user-facing attributes are excluded below.
  // Strings built in plain JS logic are not covered by this rule.
  {
    name: 'insights-chrome/i18n',
    files: ['src/**/*.ts', 'src/**/*.tsx'],
    // The Debugger modal is an internal tool, enabled from the browser console.
    ignores: ['**/*.test.*', '**/*.stories.*', 'src/**/__mocks__/**', 'src/components/Debugger/**'],
    // Type information lets the rule skip values whose type is a string-literal
    // union (variant="primary", gap={{ default: 'gapXs' }}, ...).
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: __dirname,
        // Preserve the untyped parser's React import handling when enabling type information.
        jsxPragma: 'React',
      },
    },
    plugins: {
      i18next,
    },
    rules: {
      'i18next/no-literal-string': [
        'error',
        {
          mode: 'jsx-only',
          // Replaces the plugin defaults, so the base list is repeated here.
          'jsx-attributes': {
            include: [],
            exclude: [
              // plugin defaults
              'className',
              'styleName',
              'style',
              'type',
              'key',
              'id',
              'width',
              'height',
              // event handlers: strings in callbacks are JS logic, not JSX text
              'on[A-Z].*',
              // structural / non-user-facing attributes
              'name',
              'href',
              'to',
              'path',
              'target',
              'rel',
              'variant',
              'component',
              'form',
              'fieldId',
              'ouiaId',
              'data-.*',
              'testId',
              'headingLevel',
              'size',
              'direction',
              'position',
              'align',
              'icon',
              'iconPosition',
              'color',
              'slot',
              'trigger',
              'flipBehavior',
              'widget-type',
              'buttonId',
              'itemId',
              'widgetId',
              // federated module and app references
              'appId',
              'scope',
              'module',
              // product name, not translated
              'serviceName',
              // BCP-47 locale tags, not user-facing text
              'locale',
              'defaultLocale',
              // ID references and enum-valued attributes
              'aria-describedby',
              'aria-labelledby',
              'aria-controls',
              'aria-live',
              'aria',
              'titleIconVariant',
              'iconVariant',
            ],
          },
          // Replaces the plugin default ('[A-Z_-]+'), which is repeated here.
          'object-properties': {
            include: [],
            exclude: ['[A-Z_-]+', 'id', 'widget-type', 'rel', 'value', 'scopeClass', '.*AriaLabelledby'],
          },
        },
      ],
    },
  },

  // OIDCConnector-specific configuration
  {
    name: 'insights-chrome/oidc-connector',
    files: ['src/auth/OIDCConnector/**/*.ts', 'src/auth/OIDCConnector/**/*.tsx', 'src/auth/OIDCConnector/**/*.js'],
    rules: {
      'no-restricted-imports': 'off',
      '@typescript-eslint/no-explicit-any': 'warn',
    },
  }
);

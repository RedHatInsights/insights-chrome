# Chrome authentication

Chrome wraps its authentication connector in [`ChromeAuthContext`](../src/auth/ChromeAuthContext.ts). Chrome code outside `src/auth/OIDCConnector/` uses that context instead of importing `oidc-client-ts` or `react-oidc-context` directly; consuming applications use `useChrome().auth`. See the [security guidelines](security-guidelines.md) for the import restrictions and token-handling rules.

## OIDC login and renewal

The current connector uses `oidc-client-ts` and `react-oidc-context` with Red Hat SSO/Keycloak. [`OIDCProvider`](../src/auth/OIDCConnector/OIDCProvider.tsx) loads the environment's SSO and federated-module configuration before mounting the provider. It configures authorization-code flow, automatic silent renewal and an OIDC user store in browser localStorage. Treat that storage as sensitive; do not log or copy tokens.

[`OIDCSecured`](../src/auth/OIDCConnector/OIDCSecured.tsx) initializes module configuration and redirects unauthenticated users to SSO with the initial module's scopes. The [login helper](../src/auth/OIDCConnector/utils.ts) combines standard and requested scopes, removes duplicates and strips reserved OIDC parameters from the return URL. After the callback, Chrome removes the response fragment. While authentication or user initialization is pending, Chrome shows a placeholder.

On an authenticated user or renewed token, Chrome initializes request authentication, fetches entitlements and maps the OIDC profile into a `ChromeUser`. Silent-renew errors trigger login; other auth errors first attempt silent recovery, then redirect to login if it fails. Renewal stops offline and restarts online; returning online or making a tab visible with an expired token triggers login. Login/logout events can be broadcast to other tabs. Logout clears permission and relevant entitlement caches; the fallback entitlement cache is cleared when its feature is enabled.

## Entitlements

[`fetchEntitlements`](../src/auth/fetchEntitlements.ts) requests `/api/entitlements/v1/services` for users with an org ID. The resulting map is attached to `ChromeUser.entitlements`, with `is_entitled` and `is_trial` per service. No org ID yields an empty map.

The `platform.chrome.entitlements-fallback` bootstrap flag selects the availability policy:

- **Off:** the legacy request uses its HTTP cache, has a 10-second timeout and returns an empty map on failure.
- **On:** a network-first request has a 5-second bound and retries a 5xx once within that bound. Valid last-known-good responses can be stored per org for 24 hours in the Chrome config cache. On network, timeout or 5xx failure it can use that cache; otherwise it can reuse the same principal's in-memory map or minimum viable defaults. A 401/403 never replays either cache or the previous map. Cached `internal` entitlement is recalculated from the current user. Degraded state is reported and later successful authentication can refresh the map.

The cache is best effort, not an authorization source. When entitlement fallback is enabled, Chrome aborts obsolete entitlement requests. With fallback disabled, an in-flight legacy request is not aborted; Chrome discards its result when it settles. In-memory fallback is scoped to the principal. See [entitlement constants](../src/auth/entitlementsConstants.ts), [minimum defaults](../src/auth/getMinimumViableEntitlements.ts), and [cache implementation](../src/utils/cacheFetch.ts) for details.

## Permissions and visibility

`chrome.getUserPermissions(app?, bypassCache?)` fetches RBAC principal access, optionally scoped to an application. [`fetchPermissions`](../src/auth/fetchPermissions.ts) pages results and keeps per-app request/cache state. Missing or invalid org IDs, suppressed RBAC V1 requests, and errors return an empty array; an empty array therefore does not distinguish no grants from a failed lookup. Transient failures are cached for 30 seconds, with lazy retry; bypass requests skip completed caches. A same-identity renewal clears failure cooldowns, while identity changes and logout reset the cache. Workspace and inventory feature flags can suppress V1 calls.

Navigation uses [visibility functions](../src/utils/VisibilitySingleton.ts) with the current user, entitlements, permissions and flags. `isOrgAdmin()` reads `identity.user.is_org_admin` from the OIDC profile mapped into `ChromeUser`; missing state is false. `isEntitled(app)` checks that app's entitlement, while `hasPermissions` requires every requested permission and `loosePermissions` requires any. Permission matching supports wildcards; see [wildcard permissions](wildcard-permissions.md) and [navigation configuration](navigation.md). Visibility controls presentation, not backend authorization. Services must enforce access independently; see the [authorization guidelines](security-guidelines.md#authorization-rbac).

## Consuming applications

```typescript
import useChrome from '@redhat-cloud-services/frontend-components/useChrome';

function MyComponent() {
  const chrome = useChrome();

  const checkAccess = async () => {
    const user = await chrome.auth.getUser();
    const permissions = await chrome.getUserPermissions('inventory');
    // Use identity, entitlements and permissions to tailor the UI.
    return { user, permissions };
  };

  // Call checkAccess from an effect or event handler as appropriate.
  return null;
}
```

`auth.getUser()`, `auth.getToken()` and `auth.getRefreshToken()` return promises. Get tokens when needed rather than retaining or logging them. The API also exposes `login`, `logout`, `reAuthWithScopes`, `doOffline`, `getOfflineToken`, and token/refresh-token values; see [`create-chrome.ts`](../src/chrome/create-chrome.ts) for the actual public surface. Internal context methods such as `forceRefresh` and `logoutAllTabs` are not the same as the public `auth` API. See the [Chrome API reference](api.md) for other application APIs.

# HCC Chrome frontend dependency map

`insights-chrome` provides the console shell: the masthead, navigation, authentication integration, and the host for tenant modules. Chrome Service is a separate application. Chrome reads generated configuration and user preferences from it; moving configuration to another publisher does not remove the need to persist user preferences.

## How the pieces connect

```text
Build:       Chrome source + locked dependencies + shared builder → Konflux → release image
Publication: Frontend manifest + image → Frontend Operator → assets and generated configuration
Runtime:     Browser → shell HTML, JS and CSS → SSO config and module registry → OIDC session
             Authenticated shell → user state and visibility checks → navigation → tenant module
```

The arrows identify dependencies, not a particular environment's network routes. Build and publication are separate from serving: a failed build can block a new release without affecting the version a customer is already using.

## Runtime contracts

Chrome owns the browser-side behavior in this table. Providers own their service or data; tenant teams own their modules and APIs. A recovery check should verify what a customer can **do**, not just that a request returned HTTP 200.

| Dependency | Impact and fallback | Recovery check and evidence |
| --- | --- | --- |
| **Static assets — asset delivery provider** | The browser needs a compatible entry point, scripts, styles and module manifests. A previously loaded page can keep working with files that a new browser still needs to download. | Open a deep link in a fresh browser and verify the masthead, navigation and selected module. Check that a missing manifest is not returned as HTML. See the [frontend manifest](../frontend.yml). |
| **SSO config and module registry — config producer and Chrome Service** | SSO configuration has environment defaults. The registry can use an alternate live source or a valid cached snapshot. A first-time visitor has no previous browser snapshot. | Verify a new session gets usable live config; independently verify a returning session switches from cached to live data. See the [loaders](../src/utils/common.ts) and [cache scenarios](../playwright/integration/cache-fallback.spec.ts). |
| **OIDC — identity provider** | Starting or renewing an authenticated session requires the identity provider. Cached SSO configuration is not a substitute for sign-in. | Verify both a new sign-in and renewal of an existing session. See the [auth connector](../src/auth/OIDCConnector/OIDCProvider.tsx). |
| **Navigation, search and service tiles — config producer** | These reads are independent: a working masthead does not guarantee working navigation or search. Persistent fallback for selected post-authentication reads depends on the runtime cache flag. | Check [navigation](../src/utils/fetchNavigationFiles.ts), [search](../src/state/atoms/localSearchAtom.ts) and [tiles](../src/state/atoms/visibleBundlesAtom.ts) separately against the [cache policy](config-cache.md). |
| **Personalization — Chrome Service** | On an ordinary preference-read failure, Chrome can render with defaults without overwriting the saved preference. A gateway denial is not an optional preference failure. | Reload after service recovery and verify the correct user's preferences return. See [session initialization](../src/hooks/useSessionConfig.ts) and its [tests](../src/hooks/useSessionConfig.test.tsx). |
| **Entitlements, permissions and flags — entitlement, authorization and feature-flag providers** | A visible route is not proof of permission. The entitlements rollout selects between legacy handling and a bounded lookup with scoped fallbacks. Permission and flag failures can reduce the set of visible items. | Check that authorized items return for the current identity and that a user/org change does not carry over the previous identity's data. See the [entitlements contract](config-cache.md#entitlements-last-known-good) and [navigation policies](navigation.md). |
| **Tenant module and APIs — tenant team** | A remote module can show a route-level loading or error component while the surrounding shell is usable. Shell recovery does not establish tenant recovery. | Visit another route, then complete the affected tenant's agreed journey. See the [route boundary](../src/components/ChromeRoute/ChromeRoute.tsx). |

## Build, publication and recovery contracts

| Dependency | Impact and fallback | Recovery check and evidence |
| --- | --- | --- |
| **Source, npm packages, builder and registry — Chrome maintainers and build service** | An unavailable input can prevent a rebuild. A previously released image is an alternative only if it has been retained and can be pulled. | Trace the source revision through the [locked dependencies](../package-lock.json), [shared builder](../.gitmodules) and [Konflux pipeline](../.tekton/insights-chrome-push.yaml) to the released image digest. |
| **Deployment and asset publication — release and Frontend Operator teams** | Changing a deployment ref does not by itself prove that the matching assets have been published. A stale entry point can reference chunks from a different release. | Verify the intended [`Frontend` resource](../frontend.yml) is reconciled, then read back the corresponding entry point, manifest and chunks through the delivery path. |
| **Generated config — publisher and Chrome consumers** | Config changes independently of the Chrome image. A browser cache can help a returning user but cannot repair a failed publication. | Verify a config-only change reaches consumers without rebuilding Chrome. After a restore, read back and validate the expected generation; do not infer its contents from the existence of a manifest. |
| **Rollback — Chrome release owner with publication and delivery teams** | Rolling back an image does not necessarily restore overwritten config or asset bytes. | Identify a known-good image and compatible asset/config generation. Validate the restored shell in a fresh browser and repeat the tenant journey separately. |

## Handoffs for the readiness review

Use these contracts to request evidence from the team delivering each change. Source links describe intended behavior; they are not results from a deployment or a recovery exercise.

- **Asset delivery (RHCLOUD-44962):** demonstrate reads on a CDN cache miss, including the entry point, chunks, manifests and config. Record how routing rollback was validated. An empty browser cache and an empty edge cache are different test conditions.
- **Config publication (RHCLOUD-44965):** supply schemas and versioning rules, a config-only refresh, consumer readback and restoration of a compatible generation after a failed publication.
- **Runtime and personalization (RHCLOUD-44963 / RHCLOUD-44964):** verify the authenticated masthead and navigation during optional-service failures and after recovery. Check that federated consumers get the right user's state and that real access denials remain denials.

Record environment-specific ownership, deployment results and final acceptance in the operational tracking issues (RHCLOUD-51859 / RHCLOUD-51861), rather than treating this map as a recovery-time guarantee.

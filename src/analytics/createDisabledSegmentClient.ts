import { type Analytics, type AnalyticsBrowser, Context, NullAnalytics } from '@segment/analytics-next';

// NullAnalytics has no destinations or persistence. Adapt it to the Chrome API's
// browser client shape without exposing Segment's pre-initialization buffer.
export function createDisabledSegmentClient(): AnalyticsBrowser {
  const instance = new NullAnalytics();
  const ctx = Context.system();
  const loaded = Promise.resolve<[Analytics, Context]>([instance, ctx]);
  // The public surface is checked below; the nominal class type also has private buffer fields.
  const self = (): AnalyticsBrowser => client as Pick<AnalyticsBrowser, keyof AnalyticsBrowser> as AnalyticsBrowser;
  const skipIntegration = async () => instance;
  const skipPlugin = async () => Context.system();
  const client = {
    instance,
    ctx,
    VERSION: instance.VERSION as AnalyticsBrowser['VERSION'],
    then: loaded.then.bind(loaded),
    catch: loaded.catch.bind(loaded),
    finally: loaded.finally.bind(loaded),
    load: self,
    track: instance.track.bind(instance),
    identify: instance.identify.bind(instance),
    page: instance.page.bind(instance),
    screen: instance.screen.bind(instance),
    alias: instance.alias.bind(instance),
    // NullAnalytics.group() returns a group synchronously; browser clients wrap both overloads.
    group: (async (...args: Parameters<AnalyticsBrowser['group']>) => instance.group(...args)) as AnalyticsBrowser['group'],
    user: async () => instance.user(),
    setAnonymousId: async (id) => instance.setAnonymousId(id),
    reset: async () => instance.reset(),
    ready: instance.ready.bind(instance),
    pageView: instance.pageview.bind(instance),
    debug: self,
    on: self,
    off: self,
    once: self,
    trackClick: skipIntegration,
    trackLink: skipIntegration,
    trackSubmit: skipIntegration,
    addSourceMiddleware: skipIntegration,
    addDestinationMiddleware: skipIntegration,
    register: skipPlugin,
    deregister: skipPlugin,
  } satisfies Pick<AnalyticsBrowser, keyof AnalyticsBrowser>;

  return self();
}

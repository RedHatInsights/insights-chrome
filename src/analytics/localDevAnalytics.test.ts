import { shouldBlockLocalDevAnalytics } from './localDevAnalytics';

describe('shouldBlockLocalDevAnalytics', () => {
  afterEach(() => {
    localStorage.removeItem('chrome:analytics:local-dev');
    jsdomReset();
  });

  it.each(['stage.foo.redhat.com', 'prod.foo.redhat.com'])('blocks analytics on %s unless explicitly opted in', (hostname) => {
    jsdomReconfigure({ url: `https://${hostname}:1337` });
    expect(shouldBlockLocalDevAnalytics()).toBe(true);

    localStorage.setItem('chrome:analytics:local-dev', 'false');
    expect(shouldBlockLocalDevAnalytics()).toBe(true);

    localStorage.setItem('chrome:analytics:local-dev', 'true');
    expect(shouldBlockLocalDevAnalytics()).toBe(false);
  });

  it.each(['console.redhat.com', 'console.stage.redhat.com', 'stage.foo.redhat.com.evil.com', 'stagefoo.redhat.com'])(
    'does not block analytics on %s',
    (hostname) => {
      jsdomReconfigure({ url: `https://${hostname}` });
      expect(shouldBlockLocalDevAnalytics()).toBe(false);
    }
  );
});

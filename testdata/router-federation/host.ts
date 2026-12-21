// The async chunk boundary lets Webpack initialize sharing before the host consumes it.
export const loadHost = () => import('./host-runtime');

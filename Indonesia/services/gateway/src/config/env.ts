/**
 * Runtime configuration for the Hono gateway.
 *
 * Every value is optional so the gateway can boot with safe local defaults.
 */
export type GatewayEnv = {
  /** Absolute base URL of the private Rust auth service. */
  AUTH_SERVICE_URL?: string;
  /** Single browser origin allowed to call the API with credentials. */
  WEB_ORIGIN?: string;
  /** Maximum auth attempts allowed per IP inside one window. */
  RATE_LIMIT_MAX?: string;
  /** Length of the rate limit window in milliseconds. */
  RATE_LIMIT_WINDOW_MS?: string;
};

/** Fallback upstream used when `AUTH_SERVICE_URL` is not provided. */
export const DEFAULT_AUTH_SERVICE_URL = 'http://127.0.0.1:8081';

/** Fallback browser origin used during local development. */
export const DEFAULT_WEB_ORIGIN = 'http://localhost:3000';

/** Default number of auth attempts allowed per window. */
export const DEFAULT_RATE_LIMIT_MAX = 10;

/** Default rate limit window length in milliseconds. */
export const DEFAULT_RATE_LIMIT_WINDOW_MS = 60_000;

/** Maximum accepted auth request body size in bytes. */
export const MAX_AUTH_BODY_BYTES = 16 * 1024;

/** Timeout applied to every upstream auth request, in milliseconds. */
export const UPSTREAM_TIMEOUT_MS = 5_000;

/** Auth routes the gateway is allowed to forward upstream. */
export const ALLOWED_AUTH_PATHS = new Set([
  '/auth/signup',
  '/auth/login',
  '/auth/me',
  '/auth/logout',
]);

/** Auth routes that must be rate limited per client IP. */
export const RATE_LIMITED_PATHS = new Set(['/auth/signup', '/auth/login']);

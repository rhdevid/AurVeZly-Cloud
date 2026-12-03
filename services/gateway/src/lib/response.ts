/**
 * Shared response helpers so every error leaves the gateway in one shape.
 */

/** HTTP statuses the gateway itself can produce. */
export type GatewayErrorStatus = 400 | 403 | 404 | 429 | 502;

/**
 * Builds a JSON error response with caching disabled.
 *
 * @param message Safe, non-sensitive message shown to the client.
 * @param status HTTP status code to return.
 */
export function jsonError(message: string, status: GatewayErrorStatus): Response {
  return Response.json(
    { error: message },
    { status, headers: { 'Cache-Control': 'no-store' } },
  );
}

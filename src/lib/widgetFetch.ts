/** An error whose message is our own copy, safe to show to visitors. */
export class WidgetError extends Error {}

/**
 * The response's JSON object, or null when the body is empty, not JSON, or
 * not an object. Crawlers that obey robots.txt (Disallow: /api/) and proxies
 * can produce such bodies, with any status. An aborted read still throws.
 */
export async function readWidgetJson<T extends object>(response: Response): Promise<T | null> {
  try {
    const body: unknown = await response.json();
    return body && typeof body === "object" && !Array.isArray(body) ? (body as T) : null;
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") throw e;
    return null;
  }
}

/** Our own message, or the fallback for anything the browser worded (network, parser). */
export function widgetErrorMessage(e: unknown, fallback: string): string {
  return e instanceof WidgetError ? e.message : fallback;
}

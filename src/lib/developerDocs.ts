import { legacyHostRedirectUrl, shouldRedirectLegacyHost } from "./siteConfig";

type AssetFetcher = { fetch(request: Request): Promise<Response> };

/**
 * The developer docs are static files, which Cloudflare serves before the
 * Worker (and its middleware) runs, so old hostnames used to serve a copy.
 * wrangler.jsonc `run_worker_first` sends /developers pages here instead.
 *
 * Returns a 301 on old hostnames, the file otherwise, or null to let the app
 * answer (other paths and methods, and missing pages, which get its 404).
 */
export async function developerDocsResponse(
  request: Request,
  assets: AssetFetcher,
): Promise<Response | null> {
  if (request.method !== "GET" && request.method !== "HEAD") return null;
  const url = new URL(request.url);
  if (url.pathname !== "/developers" && !url.pathname.startsWith("/developers/")) return null;

  if (shouldRedirectLegacyHost(url.hostname, request.method, url.pathname)) {
    return new Response(null, {
      status: 301,
      headers: { Location: legacyHostRedirectUrl(url).toString() },
    });
  }

  const asset = await assets.fetch(request);
  return asset.status === 404 ? null : asset;
}

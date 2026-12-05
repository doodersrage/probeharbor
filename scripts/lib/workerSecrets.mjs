/**
 * How secrets:push calls wrangler (scripts/push-worker-secrets.mjs).
 *
 * Wrangler reads its Cloudflare credentials from .env unless told otherwise,
 * and falls back to whatever account `wrangler login` signed in. .env is
 * local-only now (issue #18), so the push passes its own env file with
 * --env-file and requires CLOUDFLARE_API_TOKEN in it: the secrets can only
 * go to the account that file names.
 */

/** Arguments for `pnpm exec wrangler secret bulk`, as an array (no shell). */
export function wranglerSecretBulkArgs(jsonPath, envPath) {
  return ["exec", "wrangler", "secret", "bulk", jsonPath, "--env-file", envPath];
}

/** Why the env file can't drive wrangler, or null when it can. */
export function wranglerCredentialProblem(parsedEnv) {
  return parsedEnv.CLOUDFLARE_API_TOKEN?.trim()
    ? null
    : "it has no CLOUDFLARE_API_TOKEN, so wrangler would use whichever Cloudflare account is logged in";
}

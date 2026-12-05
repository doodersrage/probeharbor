import { describe, expect, it } from "vitest";
import {
  wranglerCredentialProblem,
  wranglerSecretBulkArgs,
} from "../../scripts/lib/workerSecrets.mjs";

describe("secrets:push wrangler call", () => {
  it("passes the script's own env file to wrangler, as separate arguments", () => {
    expect(wranglerSecretBulkArgs("/repo/.wrangler-secrets.json", "/repo/.env.production")).toEqual(
      [
        "exec",
        "wrangler",
        "secret",
        "bulk",
        "/repo/.wrangler-secrets.json",
        "--env-file",
        "/repo/.env.production",
      ],
    );
    // A path with spaces stays one argument (no shell).
    expect(wranglerSecretBulkArgs("a.json", "/my dir/.env.production").at(-1)).toBe(
      "/my dir/.env.production",
    );
  });

  it("requires CLOUDFLARE_API_TOKEN in that file", () => {
    expect(wranglerCredentialProblem({ CLOUDFLARE_API_TOKEN: "t" })).toBeNull();
    for (const env of [{}, { CLOUDFLARE_API_TOKEN: "" }, { CLOUDFLARE_API_TOKEN: "   " }]) {
      expect(wranglerCredentialProblem(env)).toMatch(/no CLOUDFLARE_API_TOKEN/);
    }
  });
});

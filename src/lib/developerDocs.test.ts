import { describe, expect, it, vi } from "vitest";
import { developerDocsResponse } from "./developerDocs";

function assetsReturning(status = 200) {
  return { fetch: vi.fn(async () => new Response(status === 200 ? "docs" : null, { status })) };
}

describe("developerDocsResponse", () => {
  it.each(["thermaltrace.dev", "www.thermaltrace.dev", "www.probeharbor.dev"])(
    "301s docs on %s to the same clean URL",
    async (host) => {
      const assets = assetsReturning();
      for (const path of ["/developers", "/developers/", "/developers/api/?a=1"]) {
        for (const method of ["GET", "HEAD"]) {
          const res = await developerDocsResponse(
            new Request(`https://${host}${path}`, { method }),
            assets,
          );
          expect(res?.status).toBe(301);
          expect(res?.headers.get("Location")).toBe(`https://probeharbor.dev${path}`);
        }
      }
      expect(assets.fetch).not.toHaveBeenCalled();
    },
  );

  it("serves the file unchanged on the main domain", async () => {
    const assets = assetsReturning();
    const request = new Request("https://probeharbor.dev/developers/");
    const res = await developerDocsResponse(request, assets);
    expect(res?.status).toBe(200);
    expect(await res?.text()).toBe("docs");
    expect(assets.fetch).toHaveBeenCalledWith(request);
  });

  it("passes the asset server's own redirects through", async () => {
    const res = await developerDocsResponse(
      new Request("https://probeharbor.dev/developers"),
      assetsReturning(307),
    );
    expect(res?.status).toBe(307);
  });

  it("leaves missing pages to the app's 404", async () => {
    const request = new Request("https://probeharbor.dev/developers/nope");
    expect(await developerDocsResponse(request, assetsReturning(404))).toBeNull();
  });

  it("ignores other paths and methods", async () => {
    const assets = assetsReturning();
    for (const request of [
      new Request("https://thermaltrace.dev/developersx"),
      new Request("https://thermaltrace.dev/api/ingest/key", { method: "POST" }),
      new Request("https://thermaltrace.dev/developers/", { method: "POST" }),
    ]) {
      expect(await developerDocsResponse(request, assets)).toBeNull();
    }
    expect(assets.fetch).not.toHaveBeenCalled();
  });
});

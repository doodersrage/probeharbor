import { afterEach, describe, expect, it } from "vitest";
import {
  DEFAULT_SITE_URL,
  legacyHostRedirectUrl,
  resolveConfiguredSiteUrl,
  resolvePageUrl,
  trailingSlashRedirectPath,
} from "./siteConfig";

type EnvRecord = Record<string, string | undefined>;

const env = import.meta.env as unknown as EnvRecord;
const savedEnv: EnvRecord = {};

afterEach(() => {
  for (const key of Object.keys(savedEnv)) {
    const original = savedEnv[key];
    if (original === undefined) {
      delete env[key];
    } else {
      env[key] = original;
    }
    delete savedEnv[key];
  }
});

// import.meta.env is a Proxy that stringifies assigned values, so setting a
// key to `undefined` directly would store the literal string "undefined" —
// deleting the key is the only way to make it read back as undefined.
function stubEnv(key: string, value: string | undefined) {
  if (!(key in savedEnv)) savedEnv[key] = env[key];
  if (value === undefined) {
    delete env[key];
  } else {
    env[key] = value;
  }
}

describe("resolveConfiguredSiteUrl", () => {
  it("prefers an explicit siteUrl argument, stripping trailing slashes", () => {
    expect(resolveConfiguredSiteUrl("https://example.com///")).toBe("https://example.com");
  });

  it("accepts a URL object for the explicit siteUrl argument", () => {
    expect(resolveConfiguredSiteUrl(new URL("https://example.com/foo"))).toBe(
      "https://example.com/foo",
    );
  });

  it("falls back to an explicit env argument (SITE_URL over ORIGIN)", () => {
    const result = resolveConfiguredSiteUrl(null, {
      SITE_URL: "https://env-site.example/",
      ORIGIN: "https://env-origin.example/",
    });

    expect(result).toBe("https://env-site.example");
  });

  it("falls back to ORIGIN when SITE_URL is blank in the explicit env argument", () => {
    const result = resolveConfiguredSiteUrl(null, {
      SITE_URL: "  ",
      ORIGIN: "https://env-origin.example/",
    });

    expect(result).toBe("https://env-origin.example");
  });

  it("falls back to import.meta.env when no siteUrl or env argument is given", () => {
    stubEnv("SITE_URL", "https://global-site.example/");

    expect(resolveConfiguredSiteUrl()).toBe("https://global-site.example");
  });

  it("falls back to the default site url when nothing else is configured", () => {
    stubEnv("SITE_URL", undefined);
    stubEnv("ORIGIN", undefined);

    expect(resolveConfiguredSiteUrl()).toBe(DEFAULT_SITE_URL);
  });
});

describe("resolvePageUrl", () => {
  it("joins the site url with a path that already starts with a slash", () => {
    expect(resolvePageUrl("https://example.com", "/dashboard")).toBe(
      "https://example.com/dashboard",
    );
  });

  it("adds a leading slash to a path that's missing one", () => {
    expect(resolvePageUrl("https://example.com", "dashboard")).toBe(
      "https://example.com/dashboard",
    );
  });
});

describe("shouldRedirectLegacyHost", () => {
  it("redirects page loads on legacy hosts", async () => {
    const { shouldRedirectLegacyHost } = await import("./siteConfig");
    expect(shouldRedirectLegacyHost("thermaltrace.dev", "GET")).toBe(true);
    expect(shouldRedirectLegacyHost("thermaltrace.dev", "head")).toBe(true);
  });

  it("serves POSTs in place so webhooks and sensor ingest keep working", async () => {
    const { shouldRedirectLegacyHost } = await import("./siteConfig");
    expect(shouldRedirectLegacyHost("thermaltrace.dev", "POST")).toBe(false);
  });

  it("redirects the pre-rename thermaltrace.dev domain", async () => {
    const { shouldRedirectLegacyHost } = await import("./siteConfig");
    expect(shouldRedirectLegacyHost("thermaltrace.dev", "GET", "/pricing")).toBe(true);
    expect(shouldRedirectLegacyHost("www.thermaltrace.dev", "GET")).toBe(true);
  });

  it("serves API GETs in place so clients keep their Authorization header", async () => {
    const { shouldRedirectLegacyHost } = await import("./siteConfig");
    expect(shouldRedirectLegacyHost("thermaltrace.dev", "GET", "/api/v1/metrics")).toBe(false);
  });

  it("no longer treats the retired robmcd.name hosts as legacy hosts", async () => {
    const { shouldRedirectLegacyHost } = await import("./siteConfig");
    expect(shouldRedirectLegacyHost("garage-temp.robmcd.name", "GET")).toBe(false);
    expect(shouldRedirectLegacyHost("thermaltrace.robmcd.name", "GET")).toBe(false);
  });

  it("never redirects the canonical host", async () => {
    const { shouldRedirectLegacyHost } = await import("./siteConfig");
    expect(shouldRedirectLegacyHost("probeharbor.dev", "GET")).toBe(false);
  });
});

describe("legacyHostRedirectUrl", () => {
  it("flags public pages in the fragment and keeps the query as it was", () => {
    const dest = legacyHostRedirectUrl(new URL("http://thermaltrace.dev/about?q=probe&page=2"));
    expect(dest.toString()).toBe(
      "https://probeharbor.dev/about?q=probe&page=2#ph_from=thermaltrace",
    );
    expect(dest.searchParams.has("ph_from")).toBe(false);
  });

  it.each([
    "/signin",
    "/dashboard",
    "/dashboard/history?from=2026-01-01&to=2026-01-31",
    "/dashboard/alerts?tab=settings",
    "/about/probe-demo?preset=coldSnap",
    "/es/about/probe-demo",
    "/pt-br/about/probe-demo/",
    "/developers/api/",
  ])("sets no fragment on %s, so the visitor's own one survives", (path) => {
    expect(legacyHostRedirectUrl(new URL(`https://thermaltrace.dev${path}`)).toString()).toBe(
      `https://probeharbor.dev${path}`,
    );
  });

  it("flags the bare root of www.thermaltrace.dev", () => {
    expect(legacyHostRedirectUrl(new URL("https://www.thermaltrace.dev/")).toString()).toBe(
      "https://probeharbor.dev/#ph_from=thermaltrace",
    );
  });

  it("leaves file downloads and www.probeharbor.dev unflagged", () => {
    expect(
      legacyHostRedirectUrl(
        new URL("https://thermaltrace.dev/esphome/thermaltrace.yaml"),
      ).toString(),
    ).toBe("https://probeharbor.dev/esphome/thermaltrace.yaml");
    expect(legacyHostRedirectUrl(new URL("https://www.probeharbor.dev/pricing")).toString()).toBe(
      "https://probeharbor.dev/pricing",
    );
  });
});

describe("trailingSlashRedirectPath", () => {
  it("strips trailing slashes from page requests", () => {
    expect(trailingSlashRedirectPath("/pricing/", "GET")).toBe("/pricing");
    expect(trailingSlashRedirectPath("/compare/govee//", "HEAD")).toBe("/compare/govee");
    expect(trailingSlashRedirectPath("//", "GET")).toBe("/");
  });

  it("leaves the home page, slashless paths, API routes, and writes alone", () => {
    expect(trailingSlashRedirectPath("/", "GET")).toBeNull();
    expect(trailingSlashRedirectPath("/pricing", "GET")).toBeNull();
    expect(trailingSlashRedirectPath("/api/ingest/key/", "GET")).toBeNull();
    expect(trailingSlashRedirectPath("/contact/", "POST")).toBeNull();
  });
});

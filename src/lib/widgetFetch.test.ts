import { describe, expect, it } from "vitest";
import { readWidgetJson, WidgetError, widgetErrorMessage } from "./widgetFetch";

describe("readWidgetJson", () => {
  it("returns a JSON object", async () => {
    expect(await readWidgetJson(new Response('{"groups":[]}'))).toEqual({ groups: [] });
  });

  it.each(["", "<html>Bad gateway</html>", '{"groups":', "null", "[]", "3"])(
    "returns null for an unusable body: %j",
    async (body) => {
      expect(await readWidgetJson(new Response(body))).toBeNull();
    },
  );

  it("rethrows an aborted read", async () => {
    const aborted = {
      json: () => Promise.reject(new DOMException("Aborted", "AbortError")),
    } as unknown as Response;
    await expect(readWidgetJson(aborted)).rejects.toThrow("Aborted");
  });
});

describe("widgetErrorMessage", () => {
  it("shows our own copy", () => {
    expect(widgetErrorMessage(new WidgetError("Too many requests"), "Unable to load")).toBe(
      "Too many requests",
    );
  });

  it.each([new SyntaxError("Unexpected end of JSON input"), new TypeError("Failed to fetch"), "x"])(
    "hides browser errors: %s",
    (error) => {
      expect(widgetErrorMessage(error, "Unable to load")).toBe("Unable to load");
    },
  );
});

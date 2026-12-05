import { describe, expect, it } from "vitest";
import { devGuardCalls, devGuardProblems } from "../../../scripts/lib/devGuardBuild.mjs";

/** What the production build emits today (dist/server/chunks/client_*.mjs). */
const BUILT = `function checkDevDbTarget(target, read, isDev) {
  if (!isDev || !target) return target;
}
async function currentDbTarget() {
\treturn checkDevDbTarget(resolveDbTarget(getRuntimeEnv, await hyperdriveBinding()), getRuntimeEnv, false);
}`;

describe("devGuardCalls", () => {
  it("finds the call, skips the definition and reads the last top-level argument", () => {
    expect(devGuardCalls(BUILT)).toEqual([{ index: expect.any(Number), lastArg: "false" }]);
    expect(devGuardCalls("x(checkDevDbTarget(a, f(b, c), true))")[0]?.lastArg).toBe("true");
  });
});

describe("devGuardProblems", () => {
  it("passes a build where every call gets false", () => {
    expect(devGuardProblems([{ path: "client.mjs", source: BUILT }])).toEqual([]);
  });

  it("fails when a build would still run the guard", () => {
    for (const arg of ["true", "import.meta.env.DEV === true", "!0", "isDev"]) {
      const source = BUILT.replace("getRuntimeEnv, false)", `getRuntimeEnv, ${arg})`);
      expect(devGuardProblems([{ path: "client.mjs", source }])).toEqual([
        `client.mjs: checkDevDbTarget(…, ${arg}) — a build must pass false`,
      ]);
    }
  });

  it("fails instead of passing vacuously when the guard is missing or never called", () => {
    expect(devGuardProblems([{ path: "a.mjs", source: "const x = 1;" }])).toEqual([
      "checkDevDbTarget is not in the bundle (renamed? update this check)",
    ]);
    expect(
      devGuardProblems([
        { path: "a.mjs", source: "function checkDevDbTarget(t, r, d) { return t; }" },
      ]),
    ).toEqual(["checkDevDbTarget is defined but never called in the bundle"]);
  });
});

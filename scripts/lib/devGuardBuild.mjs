/**
 * Built-output check for the local-development database guard (issue #18).
 *
 * src/lib/db/client.ts calls checkDevDbTarget(target, read,
 * import.meta.env.DEV === true). Vite replaces import.meta.env.DEV at build
 * time, so in a production build (what `wrangler deploy` ships and what
 * `astro preview` runs) the call's last argument must be the literal `false`.
 * This finds every call in the bundle and reports any that isn't.
 */

/** Calls to checkDevDbTarget in `source` (not its definition), with their last argument. */
export function devGuardCalls(source) {
  const calls = [];
  const re = /checkDevDbTarget\(/g;
  for (let m = re.exec(source); m; m = re.exec(source)) {
    if (/function\s+$/.test(source.slice(Math.max(0, m.index - 12), m.index))) continue;
    let depth = 1;
    let i = re.lastIndex;
    for (; i < source.length && depth > 0; i += 1) {
      if (source[i] === "(") depth += 1;
      else if (source[i] === ")") depth -= 1;
    }
    const args = source.slice(re.lastIndex, i - 1);
    // Last top-level argument.
    let level = 0;
    let start = 0;
    for (let j = 0; j < args.length; j += 1) {
      const ch = args[j];
      if (ch === "(" || ch === "[" || ch === "{") level += 1;
      else if (ch === ")" || ch === "]" || ch === "}") level -= 1;
      else if (ch === "," && level === 0) start = j + 1;
    }
    calls.push({ index: m.index, lastArg: args.slice(start).trim() });
  }
  return calls;
}

/**
 * Problems for one bundle: the guard must be present (so the check can't
 * pass on an empty match) and every call must pass `false`.
 */
export function devGuardProblems(files) {
  const problems = [];
  let defined = false;
  let calls = 0;
  for (const { path, source } of files) {
    if (/function\s+checkDevDbTarget\(/.test(source)) defined = true;
    for (const call of devGuardCalls(source)) {
      calls += 1;
      if (call.lastArg !== "false") {
        problems.push(`${path}: checkDevDbTarget(…, ${call.lastArg}) — a build must pass false`);
      }
    }
  }
  if (!defined) problems.push("checkDevDbTarget is not in the bundle (renamed? update this check)");
  if (defined && calls === 0)
    problems.push("checkDevDbTarget is defined but never called in the bundle");
  return problems;
}

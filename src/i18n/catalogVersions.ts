/** Key under which the i18n Worker sends its fingerprints. Not a valid namespace. */
export const VERSIONS_KEY = "$versions";

type Tables = Record<string, unknown>;

/**
 * Keep only the namespaces whose translations are the ones this build was made
 * with. The two Workers deploy separately, and translations merge into English
 * by position, so tables from another version can put text in the wrong place
 * (issue #15). A dropped namespace shows English.
 *
 * Tables without fingerprints come from an i18n Worker older than this check;
 * they are used as they are, as before.
 */
export function matchingTables(
  received: Tables,
  expected: Readonly<Record<string, string>>,
): { tables: Tables; mismatched: string[] } {
  const { [VERSIONS_KEY]: versions, ...tables } = received;
  if (!versions || typeof versions !== "object") return { tables, mismatched: [] };
  const theirs = versions as Record<string, string>;
  const mismatched = Object.keys(tables).filter((ns) => theirs[ns] !== expected[ns]);
  for (const ns of mismatched) delete tables[ns];
  return { tables, mismatched };
}

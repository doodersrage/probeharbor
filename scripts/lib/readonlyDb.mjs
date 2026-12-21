/** The read-only production login for scripts that only read (issue #21). */
export const READONLY_ENV = "PROD_READONLY_DATABASE_URL";

/** Shown when it's missing. The scripts never fall back to the owner login. */
export const READONLY_MISSING = `${READONLY_ENV} is not set in .env.production. Create the read-only login once with: pnpm db:readonly:setup (docs/guide/deploy.md, "Read-only login"). This script does not use the owner login instead.`;

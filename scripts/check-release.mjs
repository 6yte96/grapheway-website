/**
 * Build-time npm check. release.json is the version source; npm is a
 * consistency check, never a dependency.
 *
 *   match        -> pass
 *   disagreement -> warn (exit 1 only when STRICT_RELEASE=1)
 *   unreachable  -> warn and continue
 *
 * STRICT_RELEASE=1 is for the post-release verification job, not for the
 * preview build.
 */
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const release = JSON.parse(
  await readFile(path.join(root, "src", "data", "release.json"), "utf8"),
);

const strict = process.env.STRICT_RELEASE === "1";

async function npmVersion() {
  const response = await fetch("https://registry.npmjs.org/grapheway/latest", {
    headers: { accept: "application/json" },
    signal: AbortSignal.timeout(5_000),
  });
  if (!response.ok) throw new Error(`registry responded ${response.status}`);
  const pkg = await response.json();
  if (typeof pkg?.version !== "string" || !pkg.version) {
    throw new Error("registry response has no version");
  }
  return pkg.version;
}

let npm;
try {
  npm = await npmVersion();
} catch (error) {
  console.warn(`release check: npm unreachable (${error.message}); continuing with ${release.version}`);
  process.exit(0);
}

if (npm === release.version) {
  console.log(`release check: npm matches release.json (${release.version})`);
  process.exit(0);
}

const direction = npm.localeCompare(release.version, undefined, { numeric: true }) > 0
  ? "npm is newer"
  : "release.json is newer";
const message = `release check: ${direction} (npm ${npm}, release.json ${release.version})`;

if (strict) {
  console.error(`${message}; STRICT_RELEASE=1 fails this build`);
  process.exit(1);
}

console.warn(`${message}; warning only (set STRICT_RELEASE=1 to fail)`);

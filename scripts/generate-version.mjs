/**
 * Generate the version surfaces from src/data/release.json.
 *
 * src/data/release.json is the single version source for the site. It is
 * written by the release-sync dispatch (or the manual fallback), never by a
 * parent package.json read and never by fetching npm.
 *
 * Outputs:
 *   public/version.json      current release, npm, changelog, website links
 *   public/.well-known/agent version field
 *   public/agents.json       version field
 *
 * scripts/check-release.mjs runs separately as a build-time npm check.
 */
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const releasePath = path.join(root, "src", "data", "release.json");

const release = JSON.parse(await readFile(releasePath, "utf8"));

for (const field of ["name", "version", "tag", "date", "status"]) {
  if (typeof release[field] !== "string" || !release[field]) {
    throw new Error(`release.json: missing or empty "${field}"`);
  }
}

const versionData = {
  name: release.name,
  version: release.version,
  tag: release.tag,
  date: release.date,
  npm: release.npm,
  release: release.release,
  changelog: release.changelog,
  status: release.status,
};

await writeFile(
  path.join(root, "public", "version.json"),
  `${JSON.stringify(versionData, null, 2)}\n`,
);

async function stampVersion(relativePath) {
  const file = path.join(root, relativePath);
  const data = JSON.parse(await readFile(file, "utf8"));
  data.version = release.version;
  await writeFile(file, `${JSON.stringify(data, null, 2)}\n`);
}

await stampVersion("public/.well-known/agent");
await stampVersion("public/agents.json");

console.log(`version: ${release.tag} from src/data/release.json`);

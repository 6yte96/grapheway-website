/**
 * Vercel serves an extensionless static file as application/octet-stream, and
 * custom Content-Type headers do not override that. The deployment rewrite maps
 * /.well-known/agent to /.well-known/agent.json, so remove the extensionless
 * copy from the Vercel export. Local and non-Vercel exports keep both files.
 */
import { rm } from "node:fs/promises";
import { join } from "node:path";

if (process.env.VERCEL) {
  await rm(join(process.cwd(), "out", ".well-known", "agent"), {
    force: true,
  });
  console.log("export: removed extensionless agent for the Vercel rewrite");
}

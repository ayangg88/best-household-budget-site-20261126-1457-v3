// AssignEveryDollar v3 — entry entrypoint (Node 22, standard library only).
// Copies the static site (app/) and its screenshots into the output
// directory, then writes dossier.json for the make.fun judge.
import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || "/output";

mkdirSync(out, { recursive: true });

const appSrc = join(here, "app");
const shotsSrc = join(here, "screenshots");

if (!existsSync(appSrc)) throw new Error("app/ directory is missing next to main.ts");
cpSync(appSrc, join(out, "app"), { recursive: true });
if (existsSync(shotsSrc)) cpSync(shotsSrc, join(out, "screenshots"), { recursive: true });

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});

writeFileSync(join(out, "dossier.json"), dossier);
const shots = existsSync(shotsSrc) ? readdirSync(shotsSrc).length : 0;
console.log(`AssignEveryDollar: wrote dossier.json (${dossier.length} bytes) with ${shots} screenshots to ${out}`);

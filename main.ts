// DealSleuth — a Black Friday deal finder, handed in for
// black-friday-deal-finder-01 (Node 22, standard library only).
//
// The site is plain static files in app/ (index.html, style.css, and ES
// modules; the deals live in app/data.js, checked by hand). Nothing the
// site runs, styles or shows loads over the network, and each deal links
// out to its store. This program copies app/ and screenshots/ from beside
// this file into the output directory and writes dossier.json there with
// the vendored make.fun library — the summary the judge reads.
//
// vendor/makefun-frontend.ts is the kit's copy, unchanged: the scorer
// rebuilds the dossier with its own copy and compares the two byte for
// byte, so do not edit it.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
cpSync(join(here, "app"), join(out, "app"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), {
    recursive: true,
  });
}

// The scorer's own caps (see the kit's RULES.txt): refuse an entry the
// scorer would refuse — more than 4 screenshots or one over 256 KiB,
// more than 993 files and directories in app/, or 16 MiB of app files.
writeFileSync(
  join(out, "dossier.json"),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

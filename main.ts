// Entry point for our household budget site (make.fun bounty "Make the best
// household budget site"). The site itself is the plain static files in app/
// (opened at app/index.html, ES modules and CSS, no build step, nothing loaded
// over the network), built around the Carter family's 2026 budget. screenshots/
// holds 3-4 PNGs of the site running (first by name is the cover, one is a
// 390 x 844 phone view). This script hands the entry in: it copies app/ and
// screenshots/ next to this file into the output directory and writes
// dossier.json there with the vendored make.fun library — the summary the judge
// reads (screenshots, first-load files and bytes, source). Do not edit
// vendor/makefun-frontend.ts: the scorer requires dossier.json to be byte for
// byte what its own copy writes.
//
// Run locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// The repository root (this file's directory) and the output directory.
const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Copy a directory tree, creating the destination first.
function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyTree(join(repoRoot, 'app'), join(outputDir, 'app'));
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  copyTree(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'));
}

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the
// bytes; the others refuse an entry the scorer would refuse (more than 4
// screenshots or one over 256 KiB; more than 993 files and directories in app/
// or 16 MiB of app files).
const dossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

writeFileSync(
  join(outputDir, 'dossier.json'),
  buildDossier(outputDir, dossierCaps),
);

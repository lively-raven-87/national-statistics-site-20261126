// Arunika Stats — hand-in program (Node 22, standard library only).
//
// Puts the static site (app/) and its screenshots (screenshots/) from this
// repository into the output directory, then writes dossier.json with the
// vendored make.fun library (vendor/makefun-frontend.ts, unchanged).
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   MAKEFUN_OUTPUT_DIR=/tmp/out-stats node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

function copyTree(src, dst) {
  mkdirSync(dst, { recursive: true });
  cpSync(src, dst, { recursive: true });
}

function handIn() {
  var root = fileURLToPath(new URL(".", import.meta.url));
  var out = process.env.MAKEFUN_OUTPUT_DIR || "/output";

  // Clear only the output directory's contents, never the directory
  // itself: the grader mounts /output owned by another user, so removing
  // it fails (EPERM) even though writing inside it is allowed.
  mkdirSync(out, { recursive: true });
  for (const name of readdirSync(out)) {
    rmSync(join(out, name), { recursive: true, force: true });
  }

  copyTree(join(root, "app"), join(out, "app"));
  if (existsSync(join(root, "screenshots"))) {
    copyTree(join(root, "screenshots"), join(out, "screenshots"));
  }

  // Gate caps for this competition: text 160 KiB, at most 4 screenshots of
  // at most 256 KiB each, app/ at most 993 entries / 16 MiB.
  var dossier = buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  });
  var target = join(out, "dossier.json");
  writeFileSync(target, dossier);
  console.log("wrote " + target + " (" + dossier.length + " bytes)");
}

handIn();

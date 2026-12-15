// The Twin Tea House — hand-in entry point.
//
// Copies game/ and screenshots/ (found beside this file, wherever the
// program is launched from) into MAKEFUN_OUTPUT_DIR (default /output)
// and writes dossier.json there via the vendored make.fun library.
// Works from any working directory: every path is resolved relative to
// this file's own location, never the caller's cwd.
//
//   MAKEFUN_OUTPUT_DIR=/output node main.ts

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(here, 'game'), join(outputDir, 'game'), { recursive: true });
cpSync(join(here, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);

const bytes = typeof dossier === 'string'
  ? Buffer.byteLength(dossier, 'utf8')
  : dossier.byteLength;
console.log(`dossier.json written to ${join(outputDir, 'dossier.json')} (${bytes} bytes)`);

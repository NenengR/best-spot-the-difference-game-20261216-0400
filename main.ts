// The Twin Carriage, entry program (Node 22, standard library only).
//
// The playable game is the static site in game/: plain HTML, CSS and ES
// modules that a desktop browser runs offline, with no library and no
// network request. This program hands the entry in: it copies game/ and
// screenshots/ from beside this file into the output directory (/output in
// the grader, or MAKEFUN_OUTPUT_DIR locally) and writes dossier.json there
// with the vendored make.fun library, the summary the judge reads.
//
// Local check, from any working directory:
//   mkdir -p /tmp/out && MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
// Preview the game itself with: node serve.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps mirror the scorer gate: at most 4 screenshots of 256 KiB, at most 993
// entries and 48 MiB under game/, game paths at most 1000 bytes. Only
// text_max_bytes shapes the dossier bytes; the rest refuse an entry the
// scorer would refuse, here where the refusal can still be read and fixed.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('dossier.json written to ' + join(out, 'dossier.json'));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('main.ts: no dossier.json written: ' + err.message);
  console.error('Check the gate caps: 3 to 4 screenshots, each at most 256 KiB, ' +
    'game/index.html at most 1 MiB, and every reference a local file under game/.');
  process.exitCode = 1;
}

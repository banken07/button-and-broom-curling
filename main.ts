// main.ts — hands Button & Broom in: copies game/ and screenshots/ from this
// repository to the output directory and writes dossier.json there with the
// kit library's buildDossier, under the scorer's caps. In the grader the
// output is /output; outside it, MAKEFUN_OUTPUT_DIR stands in for /output.
// The repository root comes from import.meta.url, never the working directory,
// and nothing is written back into the repository.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: text_max_bytes shapes the dossier bytes; the screenshot
// caps refuse an entry whose renders are too many or too heavy.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

if (!existsSync(join(here, 'game', 'index.html'))) {
  throw new Error('main.ts: game/index.html is missing from this repository');
}
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}
const dossier = buildDossier(out, caps);
writeFileSync(join(out, 'dossier.json'), dossier);
console.log('Button & Broom handed in: game/, screenshots/ and dossier.json (' +
  dossier.length + ' bytes) written to ' + out);

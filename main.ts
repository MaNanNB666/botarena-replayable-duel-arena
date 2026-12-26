// Entry program (Node 22, standard library only): copies game/ and screenshots/
// from beside this file to /output and writes /output/dossier.json with the
// vendored make.fun library (vendor/makefun-game.ts, copied from the kit unchanged).
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play locally: node serve.ts   then open http://localhost:8080
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
} else if (existsSync(join(here, 'screenshots.b64.json'))) {
  const shots = JSON.parse(readFileSync(join(here, 'screenshots.b64.json'), 'utf8'));
  for (const [name, b64] of Object.entries(shots)) {
    writeFileSync(join(out, 'screenshots', name), Buffer.from(b64, 'base64'));
  }
}
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
console.log('wrote game/, screenshots/ and dossier.json to ' + out);

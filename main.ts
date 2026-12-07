// main.ts — Tansy and the Moonpetal Remedy (Node 22, standard library only).
// This program hands the game in: it copies game/ and screenshots/ from
// beside this file into the output directory and writes dossier.json there
// with buildDossier from the kit's vendored library.
//   MAKEFUN_OUTPUT_DIR=out node main.ts
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { lstatSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this bounty (from the kit's gate.json): only
// text_max_bytes shapes the dossier bytes; the rest refuse an entry the
// scorer would refuse anyway (more than 4 screenshots or one over 256 KiB;
// more than 993 files in game/ or 48 MiB of game files in all; a path
// under game/ longer than 1000 bytes).
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntry(): void {
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  }
}

function listRefusals(dir: string): string[] {
  // Same checks buildDossier makes, listed in full, so a refusal prints
  // every problem at once instead of failing on the first one.
  const found: string[] = [];
  const gameDir = join(dir, 'game');
  const shotDir = join(dir, 'screenshots');
  const countFiles = (d: string): number => {
    let n = 0;
    for (const e of readdirSync(d, { withFileTypes: true })) {
      if (e.isDirectory()) n += countFiles(join(d, e.name));
      else n += 1;
    }
    return n;
  };
  const sumBytes = (d: string): number => {
    let n = 0;
    for (const e of readdirSync(d, { withFileTypes: true })) {
      if (e.isDirectory()) n += sumBytes(join(d, e.name));
      else n += lstatSync(join(d, e.name)).size;
    }
    return n;
  };
  try {
    if (!lstatSync(gameDir).isDirectory()) found.push('dossier: game/ is missing or not a directory');
  } catch {
    found.push('dossier: game/ is missing or not a directory');
  }
  try {
    const files = countFiles(gameDir);
    if (files > CAPS.game_max_files) found.push(`dossier: game/ has ${files} files, cap ${CAPS.game_max_files}`);
    const bytes = sumBytes(gameDir);
    if (bytes > CAPS.game_max_bytes) found.push(`dossier: game/ is ${bytes} bytes, cap ${CAPS.game_max_bytes}`);
  } catch {
    // buildDossier below reports the read failure itself.
  }
  try {
    const shots = readdirSync(shotDir).filter((f) => !f.startsWith('.'));
    if (shots.length > CAPS.screenshots.max) found.push(`dossier: ${shots.length} screenshots, cap ${CAPS.screenshots.max}`);
    for (const f of shots) {
      const sz = lstatSync(join(shotDir, f)).size;
      if (sz > CAPS.screenshots.max_bytes) found.push(`dossier: screenshot ${f} is ${sz} bytes, cap ${CAPS.screenshots.max_bytes}`);
    }
  } catch {
    found.push('dossier: screenshots/ cannot be read');
  }
  return found;
}

copyEntry();
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, CAPS));
  // Summary line for the build log (not part of the dossier).
  const dossier = JSON.parse(readFileSync(join(out, 'dossier.json'), 'utf8'));
  const textBytes = Buffer.byteLength(dossier.text ?? '', 'utf8');
  console.log(`dossier ok: text ${textBytes} bytes (cap ${CAPS.text_max_bytes}), ${dossier.images?.length ?? 0} screenshots`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  const extra = listRefusals(out);
  console.error(`dossier refused: ${err.message}`);
  for (const line of extra) console.error(line);
  process.exitCode = 1;
}

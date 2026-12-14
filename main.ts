// Titik masuk penyerahan MANCING SUBUH DI KALI KAMPUNG untuk make.fun.
//
// Tugas berkas ini sempit saja: menyalin folder game/ dan screenshots/ dari
// repo ini ke folder keluaran, lalu menulis dossier.json yang merangkum
// sumber permainan beserta gambar-gambarnya. Di mesin penilai folder
// keluaran itu /output; saat dicoba lokal, MAKEFUN_OUTPUT_DIR menunjuk
// folder penggantinya supaya tidak perlu menulis ke akar sistem.

import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const akarRepo = dirname(fileURLToPath(import.meta.url));
const folderKeluar = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Batas-batas dari aturan bounty: teks dossier paling banyak 160 KiB,
// paling banyak 4 screenshot masing-masing 256 KiB, dan pohon game/
// dibatasi jumlah berkas serta total ukurannya.
const batasDossier = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

mkdirSync(folderKeluar, { recursive: true });

for (const namaFolder of ['game', 'screenshots']) {
  cpSync(join(akarRepo, namaFolder), join(folderKeluar, namaFolder), {
    recursive: true,
  });
}

const dossier = buildDossier(akarRepo, batasDossier);
writeFileSync(join(folderKeluar, 'dossier.json'), dossier);

console.log(
  `Mancing Subuh siap diserahkan: dossier.json ${dossier.byteLength} byte ` +
    `di ${folderKeluar} (game/ + screenshots/ ikut tersalin).`,
);

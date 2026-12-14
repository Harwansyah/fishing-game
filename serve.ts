// Server statis kecil untuk mencoba game/ di browser lokal:
//   node serve.ts   lalu buka http://localhost:8080
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const akarGame = join(dirname(fileURLToPath(import.meta.url)), 'game');
const jenis: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
};

createServer(async (req, res) => {
  const jalur = normalize(new URL(req.url ?? '/', 'http://localhost').pathname)
    .replace(/^(\.\.[/\\])+/, '')
    .replace(/^\//, '') || 'index.html';
  try {
    const isi = await readFile(join(akarGame, jalur));
    res.writeHead(200, { 'content-type': jenis[extname(jalur)] ?? 'application/octet-stream' });
    res.end(isi);
  } catch {
    res.writeHead(404).end('tidak ditemukan');
  }
}).listen(8080, () => console.log('Mancing Subuh di http://localhost:8080'));

// Menggambar MANCING SUBUH DI KALI KAMPUNG ke canvas 1280x720.
// Adegan kiri (kali, dermaga, pemancing), panel kanan (catatan & warung).
import {
  PANEL_X, PERMUKAAN, UJUNG_JORAN, UPGRADE, KESULITAN,
  formatRupiah, formatKg, formatJam, nilaiKeranjang, nilaiHari,
  zonaDariX, NAMA_ZONA, bidikX, posisiIkan,
} from './logic.js';

const FONT = '"Segoe UI", system-ui, sans-serif';

// Kotak tombol yang juga dipakai main.js untuk klik mouse.
export const TOMBOL = {
  jual: { x: PANEL_X + 18, y: 456, w: 304, h: 42 },
  umpan: { x: PANEL_X + 18, y: 522, w: 96, h: 84 },
  senar: { x: PANEL_X + 122, y: 522, w: 96, h: 84 },
  joran: { x: PANEL_X + 226, y: 522, w: 96, h: 84 },
  santai: { x: 150, y: 470, w: 190, h: 74 },
  normal: { x: 375, y: 470, w: 190, h: 74 },
  serius: { x: 600, y: 470, w: 190, h: 74 },
};

export function tombolDi(x, y) {
  for (const [nama, r] of Object.entries(TOMBOL)) {
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return nama;
  }
  return null;
}

function kotak(ctx, x, y, w, h, r, isi) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = isi;
  ctx.fill();
}

function teks(ctx, s, x, y, ukuran, warna, rata = 'left', tebal = true) {
  ctx.font = (tebal ? '700 ' : '400 ') + ukuran + 'px ' + FONT;
  ctx.fillStyle = warna;
  ctx.textAlign = rata;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function campur(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return 'rgb(' + pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',') + ')';
}

function gambarLangit(ctx, state) {
  const maju = 1 - Math.max(0, state.sisaDetik) / state.detikHari; // 0 subuh -> 1 pagi
  const g = ctx.createLinearGradient(0, 0, 0, PERMUKAAN + 40);
  g.addColorStop(0, campur('#2b3a67', '#7ec8e3', maju));
  g.addColorStop(0.55, campur('#b8576b', '#bfe3ee', maju));
  g.addColorStop(1, campur('#f6a65b', '#fdf3d8', maju));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL_X, PERMUKAAN + 6);

  // matahari naik
  const sx = 640 + maju * 180;
  const sy = 292 - maju * 185;
  const halo = ctx.createRadialGradient(sx, sy, 8, sx, sy, 130);
  halo.addColorStop(0, 'rgba(255,214,120,0.85)');
  halo.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sx - 140, sy - 140, 280, 280);
  ctx.beginPath(); ctx.arc(sx, sy, 34, 0, Math.PI * 2);
  ctx.fillStyle = '#ffd97a'; ctx.fill();

  // gunung + bukit jauh
  ctx.fillStyle = campur('#4a4468', '#7ba7a0', maju);
  ctx.beginPath();
  ctx.moveTo(0, PERMUKAAN); ctx.lineTo(210, 168); ctx.lineTo(390, PERMUKAAN);
  ctx.lineTo(560, 196); ctx.lineTo(760, PERMUKAAN); ctx.lineTo(940, 222); ctx.lineTo(940, PERMUKAAN);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = campur('#33513f', '#4d7c59', maju);
  ctx.beginPath();
  ctx.moveTo(0, PERMUKAAN);
  for (let x = 0; x <= PANEL_X; x += 47) ctx.lineTo(x, PERMUKAAN - 26 - 18 * Math.abs(Math.sin(x * 0.011 + 2)));
  ctx.lineTo(PANEL_X, PERMUKAAN); ctx.closePath(); ctx.fill();

  // pohon kelapa + semak tepi seberang
  for (const px of [470, 700, 865]) gambarKelapa(ctx, px, PERMUKAAN - 18, 0.8 + (px % 3) * 0.12, maju);
  // burung pagi
  ctx.strokeStyle = 'rgba(40,40,60,0.75)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 5; i++) {
    const bx = ((state.waktu * (14 + i * 3) + i * 210) % 1050) - 60;
    const by = 74 + i * 26 + Math.sin(state.waktu * 2 + i) * 5;
    const kepak = Math.sin(state.waktu * 9 + i * 2) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 11, by + kepak); ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 11, by + kepak);
    ctx.stroke();
  }
}

function gambarKelapa(ctx, x, y, skala, maju) {
  ctx.strokeStyle = campur('#2e4634', '#3d6b4a', maju);
  ctx.lineWidth = 7 * skala;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 14 * skala, y - 62 * skala, x + 34 * skala, y - 104 * skala);
  ctx.stroke();
  ctx.lineWidth = 4 * skala;
  for (let i = 0; i < 6; i++) {
    const a = -0.25 - i * 0.5;
    ctx.beginPath();
    ctx.moveTo(x + 34 * skala, y - 104 * skala);
    ctx.quadraticCurveTo(
      x + (34 + Math.cos(a) * 44) * skala, y + (-104 + Math.sin(a) * 30 - 14) * skala,
      x + (34 + Math.cos(a) * 66) * skala, y + (-104 + Math.sin(a) * 44 + 16) * skala);
    ctx.stroke();
  }
}

function gambarAir(ctx, state) {
  const maju = 1 - Math.max(0, state.sisaDetik) / state.detikHari;
  const g = ctx.createLinearGradient(0, PERMUKAAN, 0, 720);
  g.addColorStop(0, campur('#e08a5a', '#8fd0dd', maju));
  g.addColorStop(0.18, campur('#7a6a8a', '#3e8ea6', maju));
  g.addColorStop(1, campur('#243447', '#14506b', maju));
  ctx.fillStyle = g;
  ctx.fillRect(0, PERMUKAAN, PANEL_X, 720 - PERMUKAAN);

  // kilau matahari di air
  ctx.fillStyle = 'rgba(255,205,110,0.24)';
  for (let i = 0; i < 26; i++) {
    const y = PERMUKAAN + 10 + i * 15;
    const lebar = 18 + i * 4.5 + Math.sin(state.waktu * 2.4 + i * 1.7) * 13;
    const cx = 655 + maju * 170 + Math.sin(i * 2.3) * 22;
    ctx.fillRect(cx - lebar / 2, y, lebar, 3.2);
  }
  // riak arus
  ctx.strokeStyle = 'rgba(255,255,255,0.20)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 22; i++) {
    const y = PERMUKAAN + 22 + (i * 53) % 380;
    const x = ((i * 173 + state.waktu * (10 + (i % 4) * 5)) % 980) - 20;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 22, y - 4, x + 46, y);
    ctx.stroke();
  }
  // bayangan ikan berenang
  for (let i = 0; i < 7; i++) {
    const arah = i % 2 ? 1 : -1;
    const x = 430 + ((state.waktu * (16 + i * 4) * arah + i * 260) % 560 + 560) % 560;
    const y = PERMUKAAN + 66 + (i * 47) % 300;
    gambarIkan(ctx, x, y, 26 + (i % 3) * 9, 'rgba(16,42,56,0.4)', 'rgba(16,42,56,0.25)', arah, Math.sin(state.waktu * 6 + i) * 0.16);
  }
  // daun teratai + bunga
  for (const [x, y, r] of [[520, 640, 34], [585, 668, 26], [845, 612, 30], [420, 560, 22]]) {
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.36, 0, 0.35, Math.PI * 2 - 0.35);
    ctx.lineTo(x, y); ctx.closePath();
    ctx.fillStyle = '#2f7d4f'; ctx.fill();
    ctx.beginPath(); ctx.arc(x + r * 0.3, y - 7, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#f2a7c3'; ctx.fill();
  }
  // ilalang tepi kanan
  ctx.strokeStyle = '#2c5f43';
  ctx.lineWidth = 4;
  for (let i = 0; i < 12; i++) {
    const x = 888 + i * 5;
    ctx.beginPath();
    ctx.moveTo(x, 720);
    ctx.quadraticCurveTo(x - 8 + Math.sin(state.waktu * 1.6 + i) * 5, 600, x - 16 + Math.sin(state.waktu * 1.6 + i) * 9, 512 - (i % 4) * 22);
    ctx.stroke();
  }
}

export function gambarIkan(ctx, x, y, panjang, warna, warna2, arah = -1, miring = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(miring);
  ctx.scale(arah, 1);
  const p = panjang;
  // ekor
  ctx.beginPath();
  ctx.moveTo(p * 0.38, 0);
  ctx.lineTo(p * 0.62, -p * 0.3);
  ctx.quadraticCurveTo(p * 0.52, 0, p * 0.62, p * 0.3);
  ctx.closePath();
  ctx.fillStyle = warna2; ctx.fill();
  // badan
  ctx.beginPath();
  ctx.moveTo(-p * 0.55, 0);
  ctx.quadraticCurveTo(-p * 0.2, -p * 0.34, p * 0.28, -p * 0.2);
  ctx.quadraticCurveTo(p * 0.5, 0, p * 0.28, p * 0.2);
  ctx.quadraticCurveTo(-p * 0.2, p * 0.34, -p * 0.55, 0);
  ctx.closePath();
  ctx.fillStyle = warna; ctx.fill();
  // sirip + garis
  ctx.beginPath();
  ctx.moveTo(-p * 0.05, -p * 0.24);
  ctx.quadraticCurveTo(p * 0.12, -p * 0.46, p * 0.26, -p * 0.2);
  ctx.closePath();
  ctx.fillStyle = warna2; ctx.fill();
  ctx.strokeStyle = warna2;
  ctx.lineWidth = Math.max(2, p * 0.05);
  for (const gx of [-0.28, -0.08, 0.12]) {
    ctx.beginPath();
    ctx.moveTo(p * gx, -p * 0.22);
    ctx.quadraticCurveTo(p * (gx + 0.07), 0, p * gx, p * 0.22);
    ctx.stroke();
  }
  // mata + mulut (di ujung kiri: mulut yang kena kail)
  ctx.beginPath(); ctx.arc(-p * 0.4, -p * 0.07, Math.max(2.4, p * 0.055), 0, Math.PI * 2);
  ctx.fillStyle = '#14202a'; ctx.fill();
  ctx.beginPath(); ctx.arc(-p * 0.53, p * 0.03, Math.max(2.6, p * 0.06), 0, Math.PI * 2);
  ctx.fillStyle = '#8c3b2e'; ctx.fill();
  ctx.restore();
}

function gambarDermagaDanPemancing(ctx, state) {
  // tebing kiri + warung kecil
  ctx.fillStyle = '#3d6b4a';
  ctx.beginPath();
  ctx.moveTo(0, 720); ctx.lineTo(0, 300); ctx.quadraticCurveTo(120, 282, 205, 330);
  ctx.lineTo(238, 720); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2f573c';
  ctx.beginPath();
  ctx.moveTo(0, 720); ctx.lineTo(0, 420); ctx.quadraticCurveTo(110, 400, 205, 470);
  ctx.lineTo(238, 720); ctx.closePath(); ctx.fill();
  // warung Bu Sari
  kotak(ctx, 18, 196, 128, 84, 4, '#8a5a33');
  ctx.beginPath();
  ctx.moveTo(8, 200); ctx.lineTo(82, 158); ctx.lineTo(156, 200); ctx.closePath();
  ctx.fillStyle = '#b5452f'; ctx.fill();
  kotak(ctx, 30, 224, 104, 34, 3, '#f7e8c3');
  teks(ctx, 'WARUNG', 82, 237, 17, '#7a3b1e', 'center');
  teks(ctx, 'BU SARI', 82, 252, 13, '#7a3b1e', 'center');
  kotak(ctx, 44, 262, 20, 18, 2, '#5b3a20');
  kotak(ctx, 100, 262, 20, 18, 2, '#5b3a20');

  // dermaga kayu
  ctx.fillStyle = '#7c5230';
  ctx.fillRect(120, 356, 250, 14);
  ctx.fillStyle = '#96683e';
  for (let i = 0; i < 7; i++) ctx.fillRect(124 + i * 36, 356, 30, 14);
  ctx.fillStyle = '#5b3a20';
  ctx.fillRect(150, 370, 13, 96);
  ctx.fillRect(330, 370, 13, 116);
  // ember + keranjang ikan di dermaga
  kotak(ctx, 138, 322, 40, 34, 4, '#c75146');
  ctx.fillStyle = '#e8eef4';
  ctx.fillRect(138, 322, 40, 7);
  gambarIkan(ctx, 158, 320, 34, '#5b7f95', '#d9a05b', 1, -0.5);

  // pemancing Bimo duduk: sarung, kaus, topi caping
  const bx = 238, by = 356;
  const tarik = state.fase === 'narik' ? state.tegangan / 100 : 0;
  ctx.strokeStyle = '#7a4a2b';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(bx - 6, by - 6); ctx.lineTo(bx + 42, by - 4); ctx.lineTo(bx + 52, by + 26); ctx.stroke(); // kaki
  kotak(ctx, bx - 30, by - 44, 52, 42, 12, '#31577d'); // sarung
  ctx.strokeStyle = '#e8eef4'; ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(bx - 28, by - 34 + i * 12); ctx.lineTo(bx + 20, by - 34 + i * 12); ctx.stroke(); }
  kotak(ctx, bx - 26, by - 96, 46, 58, 14, '#d94f30'); // kaus
  ctx.beginPath(); ctx.arc(bx - 2, by - 112, 19, 0, Math.PI * 2);
  ctx.fillStyle = '#c98a5a'; ctx.fill(); // kepala
  ctx.beginPath(); ctx.ellipse(bx - 2, by - 126, 34, 9, -0.08, 0, Math.PI * 2);
  ctx.fillStyle = '#e3c878'; ctx.fill(); // caping
  ctx.beginPath(); ctx.ellipse(bx - 2, by - 132, 17, 10, 0, Math.PI, Math.PI * 2);
  ctx.fillStyle = '#cfa64e'; ctx.fill();
  // lengan ke pangkal joran
  ctx.strokeStyle = '#c98a5a'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(bx + 12, by - 82); ctx.lineTo(bx + 44, by - 58); ctx.stroke();
  // joran melengkung sesuai tegangan
  const pangkal = { x: bx + 40, y: by - 56 };
  const ujung = { x: UJUNG_JORAN.x + tarik * 10, y: UJUNG_JORAN.y + tarik * 42 };
  ctx.strokeStyle = '#4a2f1a'; ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(pangkal.x - 26, pangkal.y + 18);
  ctx.quadraticCurveTo((pangkal.x + ujung.x) / 2 + 12, (pangkal.y + ujung.y) / 2 - 26 + tarik * 30, ujung.x, ujung.y);
  ctx.stroke();
  ctx.beginPath(); ctx.arc(pangkal.x + 8, pangkal.y + 8, 10, 0, Math.PI * 2);
  ctx.fillStyle = '#222'; ctx.fill();
  ctx.beginPath(); ctx.arc(pangkal.x + 8, pangkal.y + 8, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#f2c14e'; ctx.fill();
  return ujung;
}

function gambarSenarDanIkan(ctx, state, ujung) {
  ctx.lineCap = 'round';
  if (state.fase === 'ngecas' || state.fase === 'siap') {
    const bx = bidikX(state);
    // lingkaran bidik + label zona
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([7, 7]);
    ctx.beginPath(); ctx.ellipse(bx, PERMUKAAN + 16, 44, 13, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    kotak(ctx, bx - 74, PERMUKAAN - 52, 148, 30, 15, 'rgba(10,34,48,0.72)');
    teks(ctx, NAMA_ZONA[zonaDariX(bx)], bx, PERMUKAAN - 36, 16, '#ffe9a8', 'center');
    // senar kendur ke dekat dermaga
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(ujung.x, ujung.y);
    ctx.quadraticCurveTo(ujung.x + 46, ujung.y + 66, 352, PERMUKAAN + 4);
    ctx.stroke();
    gambarPelampung(ctx, 352, PERMUKAAN + 4, state);
  }

  if (state.fase === 'terbang' && state.lemparan) {
    const l = state.lemparan;
    const t = Math.min(1, l.t);
    const x = l.dariX + (l.keX - l.dariX) * t;
    const y = l.dariY + (l.keY - l.dariY) * t - Math.sin(t * Math.PI) * 150;
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(ujung.x, ujung.y);
    ctx.quadraticCurveTo((ujung.x + x) / 2, Math.min(ujung.y, y) - 30, x, y); ctx.stroke();
    gambarPelampung(ctx, x, y, state);
  }

  if ((state.fase === 'nunggu' || state.fase === 'gigit') && state.pelampung) {
    const dip = state.fase === 'gigit' ? 13 + Math.sin(state.waktu * 26) * 4 : Math.sin(state.waktu * 2.6) * 3;
    const px = state.pelampung.x;
    const py = state.pelampung.y + dip;
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(ujung.x, ujung.y);
    ctx.quadraticCurveTo((ujung.x + px) / 2, Math.min(ujung.y, py) + 34, px, py - 12); ctx.stroke();
    // riak
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    for (let i = 0; i < 3; i++) {
      const r = 16 + ((state.waktu * 26 + i * 15) % 44);
      ctx.beginPath(); ctx.ellipse(px, PERMUKAAN + 14, r, r * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
    }
    gambarPelampung(ctx, px, py, state);
    if (state.fase === 'gigit') {
      kotak(ctx, px - 92, py - 104, 184, 44, 12, '#d94f30');
      teks(ctx, 'DIMAKAN! SENTAK!', px, py - 81, 21, '#ffffff', 'center');
      teks(ctx, '!', px + 26, py - 38, 40, '#ffd23e', 'center');
    }
  }

  if ((state.fase === 'narik' || state.fase === 'dapat') && state.ikan) {
    const pos = posisiIkan(state);
    const ikan = state.ikan;
    const panjang = ikan.jenis.sampah ? 52 : 62 + ikan.kg * 30;
    // percikan air
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI;
      const r = 24 + ((state.waktu * 90 + i * 23) % 46);
      ctx.beginPath();
      ctx.arc(pos.x + Math.cos(a) * r * 0.9, PERMUKAAN + 12 - Math.sin(a) * r * 0.55, 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(pos.x, PERMUKAAN + 14, 58, 15, 0, 0, Math.PI * 2); ctx.stroke();
    // ikan di ujung senar, mulut menghadap pemancing (kiri)
    const miring = Math.sin(state.waktu * 7) * 0.22 - 0.12;
    if (ikan.jenis.sampah) gambarSandal(ctx, pos.x, pos.y, miring);
    else gambarIkan(ctx, pos.x, pos.y, panjang, ikan.jenis.warna, ikan.jenis.warna2, 1, miring);
    // senar tegang lurus ke mulut ikan
    ctx.strokeStyle = state.tegangan > 82 ? '#ff5a3c' : 'rgba(255,255,255,0.95)';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(ujung.x, ujung.y);
    ctx.lineTo(pos.x - panjang * 0.55, pos.y); ctx.stroke();
    // label ikan
    const label = ikan.jenis.nama + (ikan.jenis.sampah ? '' : ' ' + formatKg(ikan.kg));
    kotak(ctx, pos.x - 96, pos.y - 92, 192, 36, 18, 'rgba(10,34,48,0.78)');
    teks(ctx, label, pos.x, pos.y - 73, 18, '#ffe9a8', 'center');
  }
}

function gambarPelampung(ctx, x, y, state) {
  ctx.beginPath(); ctx.arc(x, y, 10, Math.PI, Math.PI * 2);
  ctx.fillStyle = '#e23b2e'; ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI);
  ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.strokeStyle = '#333'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y - 10); ctx.lineTo(x, y - 24); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y - 27, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = '#ffd23e'; ctx.fill();
}

function gambarSandal(ctx, x, y, miring) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(miring);
  ctx.beginPath(); ctx.ellipse(0, 0, 34, 13, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#3a7ca5'; ctx.fill();
  ctx.strokeStyle = '#f2f2f2'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(6, -11); ctx.moveTo(-24, 0); ctx.lineTo(6, 11); ctx.stroke();
  ctx.restore();
}

function bilah(ctx, x, y, w, h, isi, warnaIsi, warnaLatar = 'rgba(8,30,42,0.65)') {
  kotak(ctx, x, y, w, h, h / 2, warnaLatar);
  if (isi > 0) kotak(ctx, x + 2, y + 2, Math.max(h - 4, (w - 4) * Math.min(1, isi)), h - 4, (h - 4) / 2, warnaIsi);
}

function gambarHud(ctx, state) {
  kotak(ctx, 16, 14, 560, 58, 14, 'rgba(8,30,42,0.72)');
  teks(ctx, '🕔 ' + formatJam(state), 34, 36, 27, '#ffffff');
  const sisa = Math.max(0, Math.ceil(state.sisaDetik));
  teks(ctx, 'sisa ' + Math.floor(sisa / 60) + ':' + String(sisa % 60).padStart(2, '0'), 196, 36, 19, '#bfe3ee');
  bilah(ctx, 34, 56, 330, 10, state.sisaDetik / state.detikHari, '#f2c14e');
  teks(ctx, 'TARGET ' + formatRupiah(state.target), 560, 36, 20, '#ffe9a8', 'right');
  bilah(ctx, 392, 56, 168, 10, nilaiHari(state) / state.target, '#57c785');

  if (state.fase === 'ngecas' || state.fase === 'siap') {
    kotak(ctx, 250, 636, 440, 56, 14, 'rgba(8,30,42,0.72)');
    teks(ctx, 'TENAGA LEMPAR', 268, 654, 15, '#bfe3ee');
    const warna = state.tenaga < 45 ? '#57c785' : state.tenaga < 78 ? '#f2c14e' : '#ff7a45';
    bilah(ctx, 268, 672, 404, 13, state.tenaga / 100, warna);
    teks(ctx, state.fase === 'ngecas' ? 'LEPAS untuk melempar!' : 'Tahan SPASI / klik untuk mengecas', 470, 620, 19, '#ffffff', 'center');
  }
  if (state.fase === 'narik') {
    kotak(ctx, 250, 618, 440, 76, 14, 'rgba(8,30,42,0.78)');
    teks(ctx, 'IKAN MENDEKAT', 268, 636, 15, '#bfe3ee');
    bilah(ctx, 268, 650, 404, 12, state.progres / 100, '#57c785');
    teks(ctx, 'TEGANGAN SENAR', 268, 670, 15, state.tegangan > 82 ? '#ff8a70' : '#bfe3ee');
    bilah(ctx, 268, 684, 404, 12, state.tegangan / 100, state.tegangan > 82 ? '#ff5a3c' : '#f2c14e');
  }
  if (state.pesanSisa > 0 && state.pesan && state.fase !== 'judul' && state.fase !== 'selesai') {
    ctx.font = '700 21px ' + FONT;
    const w = Math.min(880, ctx.measureText(state.pesan).width + 44);
    kotak(ctx, (PANEL_X - w) / 2, 86, w, 42, 21, 'rgba(8,30,42,0.8)');
    teks(ctx, state.pesan, PANEL_X / 2, 108, 21, '#ffffff', 'center');
  }
}

function gambarPanel(ctx, state) {
  ctx.fillStyle = '#0d2b3a';
  ctx.fillRect(PANEL_X, 0, 1280 - PANEL_X, 720);
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(PANEL_X, 0, 4, 720);
  const px = PANEL_X + 18;
  teks(ctx, '📒 CATATAN & WARUNG', px, 34, 23, '#ffe9a8');
  teks(ctx, 'TANGKAPAN HARI INI', px, 72, 15, '#8fc3d4');
  teks(ctx, state.tangkapan + ' ekor', px, 104, 40, '#ffffff');
  teks(ctx, formatKg(state.totalKg) + ' total', px + 170, 108, 19, '#bfe3ee');
  teks(ctx, 'Di keranjang: ' + state.keranjang.length + ' ekor (' + formatRupiah(nilaiKeranjang(state)) + ')', px, 140, 18, '#ffffff');
  teks(ctx, 'Sudah terjual: ' + formatRupiah(state.hasilJual), px, 166, 18, '#bfe3ee');
  kotak(ctx, px, 186, 304, 52, 12, '#123c4f');
  teks(ctx, 'NILAI HARI INI', px + 14, 202, 14, '#8fc3d4');
  teks(ctx, formatRupiah(nilaiHari(state)), px + 14, 226, 27, '#57c785');
  teks(ctx, '/ ' + formatRupiah(state.target), px + 290, 226, 17, '#8fc3d4', 'right');
  teks(ctx, 'Uang di kantong: ' + formatRupiah(state.uang), px, 260, 18, '#ffe9a8');

  teks(ctx, 'Catatan tangkapan & penjualan:', px, 292, 15, '#8fc3d4');
  kotak(ctx, px, 306, 304, 140, 10, '#0a2230');
  const baris = state.catatan.slice(-7);
  if (baris.length === 0) teks(ctx, '(belum ada — ayo lempar joran!)', px + 12, 330, 15, '#6f97a8', 'left', false);
  baris.forEach((b, i) => {
    ctx.font = '400 14.5px ' + FONT;
    let s = b;
    while (ctx.measureText(s).width > 282 && s.length > 4) s = s.slice(0, -2);
    teks(ctx, '• ' + s, px + 10, 328 + i * 19, 14.5, '#dceef5', 'left', false);
  });

  // tombol jual
  const rj = TOMBOL.jual;
  const bisaJual = state.keranjang.length > 0;
  kotak(ctx, rj.x, rj.y, rj.w, rj.h, 12, bisaJual ? '#2e9e5b' : '#274b5c');
  teks(ctx, '💰 JUAL SEMUA KE WARUNG (B)', rj.x + rj.w / 2, rj.y + 23, 18, bisaJual ? '#ffffff' : '#7fa5b5', 'center');

  teks(ctx, 'Belanja perlengkapan (klik / 1·2·3):', px, 511, 14, '#8fc3d4');
  ['umpan', 'senar', 'joran'].forEach((kunci, i) => {
    const r = TOMBOL[kunci];
    const def = UPGRADE[kunci];
    const lvl = state.level[kunci];
    const penuh = lvl >= 3;
    const mampu = !penuh && state.uang >= def.biaya[lvl];
    kotak(ctx, r.x, r.y, r.w, r.h, 12, mampu ? '#17506b' : '#12303f');
    ctx.strokeStyle = mampu ? '#f2c14e' : '#274b5c';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 12); ctx.stroke();
    teks(ctx, def.ikon, r.x + r.w / 2, r.y + 22, 24, '#ffffff', 'center');
    teks(ctx, def.nama.split(' ')[0], r.x + r.w / 2, r.y + 44, 15, '#ffffff', 'center');
    teks(ctx, def.nama.split(' ').slice(1).join(' '), r.x + r.w / 2, r.y + 60, 13, '#bfe3ee', 'center');
    teks(ctx, penuh ? 'MAKS' : formatRupiah(def.biaya[lvl]), r.x + r.w / 2, r.y + 76, 13, mampu ? '#ffe9a8' : '#7fa5b5', 'center');
    for (let p = 0; p < 3; p++) {
      ctx.beginPath(); ctx.arc(r.x + 30 + p * 18, r.y + 10, 5, 0, Math.PI * 2);
      ctx.fillStyle = p < lvl ? '#f2c14e' : '#274b5c'; ctx.fill();
    }
    teks(ctx, String(i + 1), r.x + 12, r.y + 12, 13, '#8fc3d4');
  });
  teks(ctx, 'P jeda · M suara · R hari baru', px + 152, 632, 14, '#6f97a8', 'center', false);
  teks(ctx, 'Makin jauh lemparan, makin', px + 152, 664, 14.5, '#8fc3d4', 'center', false);
  teks(ctx, 'besar & mahal ikannya!', px + 152, 684, 14.5, '#8fc3d4', 'center', false);
}

function gambarJudul(ctx, state) {
  ctx.fillStyle = 'rgba(8,26,40,0.45)';
  ctx.fillRect(0, 0, PANEL_X, 720);
  kotak(ctx, 90, 92, 760, 330, 24, 'rgba(8,34,50,0.88)');
  teks(ctx, '🎣 MANCING SUBUH', 470, 158, 62, '#ffd97a', 'center');
  teks(ctx, 'DI KALI KAMPUNG', 470, 216, 40, '#ffffff', 'center');
  teks(ctx, 'Bimo mancing dari dermaga sebelum matahari tinggi.', 470, 266, 20, '#dceef5', 'center', false);
  teks(ctx, 'Lempar sejauh mungkin, sentak saat pelampung tenggelam,', 470, 294, 20, '#dceef5', 'center', false);
  teks(ctx, 'gulung tanpa memutus senar, lalu jual ke Warung Bu Sari!', 470, 322, 20, '#dceef5', 'center', false);
  teks(ctx, 'Tahan SPASI/klik = cas lemparan · lepas = lempar · tahan = gulung', 470, 360, 17, '#ffe9a8', 'center');
  teks(ctx, 'Panah ◀ ▶ / mouse = geser bidik · B = jual · 1·2·3 = belanja', 470, 386, 17, '#bfe3ee', 'center');
  ['santai', 'normal', 'serius'].forEach((k) => {
    const r = TOMBOL[k];
    const cfg = KESULITAN[k];
    const dipilih = state.kesulitan === k;
    kotak(ctx, r.x, r.y, r.w, r.h, 16, dipilih ? '#d94f30' : 'rgba(8,34,50,0.9)');
    ctx.strokeStyle = dipilih ? '#ffd97a' : '#3e8ea6';
    ctx.lineWidth = dipilih ? 3.5 : 2;
    ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 16); ctx.stroke();
    teks(ctx, cfg.nama, r.x + r.w / 2, r.y + 24, 25, '#ffffff', 'center');
    teks(ctx, 'Target ' + formatRupiah(cfg.target), r.x + r.w / 2, r.y + 52, 16, '#ffe9a8', 'center');
  });
  teks(ctx, 'Klik tingkat kesulitan atau tekan 1·2·3 lalu ENTER', 470, 580, 18, '#ffffff', 'center');
  if (state.rekor > 0) teks(ctx, 'Rekor nilai hari terbaik: ' + formatRupiah(state.rekor), 470, 612, 17, '#ffd97a', 'center');
}

function gambarSelesai(ctx, state) {
  ctx.fillStyle = 'rgba(8,26,40,0.55)';
  ctx.fillRect(0, 0, PANEL_X, 720);
  kotak(ctx, 120, 96, 700, 500, 24, 'rgba(8,34,50,0.92)');
  teks(ctx, state.menang ? '🏆 TARGET TERCAPAI!' : '🌅 HARI SELESAI', 470, 156, 44, state.menang ? '#ffd97a' : '#ffffff', 'center');
  for (let i = 0; i < 3; i++) {
    teks(ctx, '★', 410 + i * 60, 214, 52, i < state.bintang ? '#ffd23e' : '#33566b', 'center');
  }
  const nilai = nilaiHari(state);
  const baris = [
    ['Tangkapan', state.tangkapan + ' ekor (' + formatKg(state.totalKg) + ')'],
    ['Hasil penjualan warung', formatRupiah(state.hasilJual)],
    ['Masih di keranjang', formatRupiah(nilaiKeranjang(state))],
    ['NILAI HARI INI', formatRupiah(nilai)],
    ['Target', formatRupiah(state.target)],
  ];
  baris.forEach(([k, v], i) => {
    const y = 272 + i * 44;
    teks(ctx, k, 210, y, 21, '#bfe3ee', 'left', i !== 3);
    teks(ctx, v, 730, y, 23, i === 3 ? '#57c785' : '#ffffff', 'right');
  });
  if (state.rekorBaru) teks(ctx, '🎉 REKOR HARI TERBAIK BARU!', 470, 502, 22, '#ffd97a', 'center');
  else if (state.rekor > 0) teks(ctx, 'Rekor terbaik: ' + formatRupiah(state.rekor), 470, 502, 18, '#bfe3ee', 'center');
  kotak(ctx, 320, 528, 300, 48, 24, '#d94f30');
  teks(ctx, 'ENTER — mancing lagi', 470, 553, 20, '#ffffff', 'center');
}

export function gambar(ctx, state) {
  ctx.clearRect(0, 0, 1280, 720);
  gambarLangit(ctx, state);
  gambarAir(ctx, state);
  const ujung = gambarDermagaDanPemancing(ctx, state);
  gambarSenarDanIkan(ctx, state, ujung);
  gambarPanel(ctx, state);
  if (state.fase === 'judul') gambarJudul(ctx, state);
  else if (state.fase === 'selesai') gambarSelesai(ctx, state);
  else gambarHud(ctx, state);
  if (state.fase === 'jeda') {
    ctx.fillStyle = 'rgba(8,26,40,0.55)';
    ctx.fillRect(0, 0, PANEL_X, 720);
    teks(ctx, '⏸ JEDA', 470, 330, 54, '#ffffff', 'center');
    teks(ctx, 'Tekan P untuk lanjut mancing', 470, 386, 21, '#dceef5', 'center');
  }
}

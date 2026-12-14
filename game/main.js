// Penghubung layar, keyboard, dan mouse untuk MANCING SUBUH DI KALI KAMPUNG.
import {
  buatPermainan, mulaiHari, mulaiCas, lepasLempar, sentak, aturGulung,
  jualSemua, beliUpgrade, jeda, langkah,
} from './logic.js';
import { gambar, tombolDi } from './render.js';
import { bunyikan, alihSuara } from './sound.js';
import { adeganShot } from './shots.js';

const kanvas = document.getElementById('kali');
const ctx = kanvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const KUNCI_REKOR = 'mancing-subuh-rekor';
let rekor = 0;
try { rekor = Number(localStorage.getItem(KUNCI_REKOR)) || 0; } catch { rekor = 0; }

let state = shot
  ? adeganShot(shot)
  : buatPermainan({ kesulitan: 'normal', seed: (Date.now() % 2147483647) || 7, rekor });

let tombolTahan = false; // spasi / mouse sedang ditahan

function simpanRekor() {
  if (state.rekor > rekor) {
    rekor = state.rekor;
    try { localStorage.setItem(KUNCI_REKOR, String(rekor)); } catch { /* abaikan */ }
  }
}

function tekanAksi() {
  if (state.fase === 'judul' || state.fase === 'selesai') return;
  if (state.fase === 'siap') mulaiCas(state);
  else if (state.fase === 'gigit') { sentak(state); aturGulung(state, true); }
  else if (state.fase === 'narik') aturGulung(state, true);
}

function lepasAksi() {
  if (state.fase === 'ngecas') lepasLempar(state);
  aturGulung(state, false);
}

function posisiMouse(e) {
  const r = kanvas.getBoundingClientRect();
  return {
    x: (e.clientX - r.left) * (kanvas.width / r.width),
    y: (e.clientY - r.top) * (kanvas.height / r.height),
  };
}

kanvas.addEventListener('mousemove', (e) => {
  const { x } = posisiMouse(e);
  if (x < 940) state.geserBidik = Math.max(-50, Math.min(50, (x - 640) / 6));
});

kanvas.addEventListener('mousedown', (e) => {
  if (shot) return;
  const { x, y } = posisiMouse(e);
  const tombol = tombolDi(x, y);
  if (state.fase === 'judul' && ['santai', 'normal', 'serius'].includes(tombol)) {
    state.kesulitan = tombol;
    mulaiHari(state);
    return;
  }
  if (state.fase === 'selesai') { mulaiHari(state); return; }
  if (tombol === 'jual') { jualSemua(state); return; }
  if (['umpan', 'senar', 'joran'].includes(tombol)) { beliUpgrade(state, tombol); return; }
  tombolTahan = true;
  tekanAksi();
});

window.addEventListener('mouseup', () => {
  if (!tombolTahan) return;
  tombolTahan = false;
  lepasAksi();
});

const UPGRADE_TOMBOL = { Digit1: 'umpan', Digit2: 'senar', Digit3: 'joran' };
const KESULITAN_TOMBOL = { Digit1: 'santai', Digit2: 'normal', Digit3: 'serius' };

window.addEventListener('keydown', (e) => {
  if (shot) return;
  if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  if (e.code === 'Space') { tombolTahan = true; tekanAksi(); return; }
  if (e.code === 'Enter') {
    if (state.fase === 'judul' || state.fase === 'selesai') mulaiHari(state);
    return;
  }
  if (state.fase === 'judul' && KESULITAN_TOMBOL[e.code]) {
    state.kesulitan = KESULITAN_TOMBOL[e.code];
    return;
  }
  if (UPGRADE_TOMBOL[e.code] && state.fase !== 'judul') { beliUpgrade(state, UPGRADE_TOMBOL[e.code]); return; }
  switch (e.code) {
    case 'ArrowLeft': case 'KeyA':
      state.geserBidik = Math.max(-50, state.geserBidik - 14); break;
    case 'ArrowRight': case 'KeyD':
      state.geserBidik = Math.min(50, state.geserBidik + 14); break;
    case 'KeyB': jualSemua(state); break;
    case 'KeyP': jeda(state); break;
    case 'KeyM': {
      const aktif = alihSuara();
      state.pesan = aktif ? 'Suara dinyalakan.' : 'Suara dimatikan.';
      state.pesanSisa = 1.6;
      break;
    }
    case 'KeyR':
      if (state.fase !== 'judul') mulaiHari(state);
      break;
    default: break;
  }
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'Space' && tombolTahan) {
    tombolTahan = false;
    lepasAksi();
  }
});

let terakhir = performance.now();
function bingkai(sekarang) {
  const dt = Math.min(0.05, (sekarang - terakhir) / 1000);
  terakhir = sekarang;
  if (!shot) langkah(state, dt);
  else state.waktu += dt * 0.35; // adegan shot tetap hidup pelan
  while (state.kejadian.length) bunyikan(state.kejadian.shift());
  if (state.fase === 'selesai') simpanRekor();
  gambar(ctx, state);
  requestAnimationFrame(bingkai);
}
requestAnimationFrame(bingkai);

// Bunyi MANCING SUBUH: semua disintesis WebAudio, tanpa berkas suara.
let ctx = null;
let bisu = false;

export function suaraAktif() {
  return !bisu;
}

export function alihSuara() {
  bisu = !bisu;
  return !bisu;
}

function pastikanCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function nada(freq, durasi, jenis = 'sine', volume = 0.16, geserKe = null, tunda = 0) {
  const ac = pastikanCtx();
  if (!ac || bisu) return;
  const t0 = ac.currentTime + tunda;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = jenis;
  osc.frequency.setValueAtTime(freq, t0);
  if (geserKe) osc.frequency.exponentialRampToValueAtTime(Math.max(30, geserKe), t0 + durasi);
  gain.gain.setValueAtTime(volume, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + durasi);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + durasi + 0.02);
}

function desis(durasi, volume = 0.12, tunda = 0, saring = 1200) {
  const ac = pastikanCtx();
  if (!ac || bisu) return;
  const t0 = ac.currentTime + tunda;
  const n = Math.floor(ac.sampleRate * durasi);
  const buf = ac.createBuffer(1, n, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = saring;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(volume, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + durasi);
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start(t0);
}

export function bunyikan(nama) {
  if (bisu) return;
  switch (nama) {
    case 'mulai': nada(523, 0.14, 'triangle'); nada(784, 0.2, 'triangle', 0.16, null, 0.12); break;
    case 'lempar': desis(0.32, 0.1, 0, 2400); nada(900, 0.3, 'sine', 0.05, 420); break;
    case 'cebur': desis(0.28, 0.16, 0, 900); nada(320, 0.22, 'sine', 0.12, 130); break;
    case 'gigit': nada(1180, 0.1, 'square', 0.08); nada(1180, 0.12, 'square', 0.08, null, 0.14); break;
    case 'sentak': desis(0.16, 0.14, 0, 3000); nada(660, 0.14, 'triangle', 0.14, 990); break;
    case 'gulung': nada(1900, 0.035, 'square', 0.035); break;
    case 'dapat':
      [659, 784, 988, 1319].forEach((f, i) => nada(f, 0.18, 'triangle', 0.15, null, i * 0.1));
      desis(0.35, 0.08, 0, 1100);
      break;
    case 'sampah': nada(392, 0.2, 'triangle', 0.13, 262); break;
    case 'putus': nada(1500, 0.16, 'sawtooth', 0.1, 180); desis(0.2, 0.1, 0.02, 1600); break;
    case 'lepas': nada(587, 0.18, 'sine', 0.12, 349); break;
    case 'jual': nada(1568, 0.12, 'square', 0.07); nada(2093, 0.22, 'square', 0.07, null, 0.1); break;
    case 'beli': nada(880, 0.12, 'triangle', 0.14); nada(1175, 0.18, 'triangle', 0.14, null, 0.1); break;
    case 'gagal': nada(220, 0.2, 'square', 0.08, 185); break;
    case 'menang':
      [523, 659, 784, 1047, 784, 1047].forEach((f, i) => nada(f, 0.24, 'triangle', 0.16, null, i * 0.14));
      break;
    case 'tamat': nada(440, 0.3, 'triangle', 0.13); nada(349, 0.42, 'triangle', 0.13, null, 0.26); break;
    default: break;
  }
}

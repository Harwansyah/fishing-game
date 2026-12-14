// MANCING SUBUH DI KALI KAMPUNG — mesin permainan murni (tanpa DOM).
// Semua aturan hidup di sini: lemparan, gigitan, tarik-ulur senar, keranjang,
// warung (jual + upgrade), target harian, dan jam hari yang berjalan.

export const LEBAR = 1280;
export const TINGGI = 720;
export const PANEL_X = 940; // panel catatan & warung mulai di sini
export const PERMUKAAN = 312; // garis air
export const UJUNG_JORAN = { x: 292, y: 228 };

export const KESULITAN = {
  santai: { nama: 'Santai', detikHari: 210, target: 100000, jendelaSentak: 1.5, lawan: 0.8 },
  normal: { nama: 'Normal', detikHari: 180, target: 150000, jendelaSentak: 1.15, lawan: 1.0 },
  serius: { nama: 'Serius', detikHari: 150, target: 220000, jendelaSentak: 0.85, lawan: 1.22 },
};

// harga per kg dalam rupiah; bobot = peluang per zona (dekat/tengah/jauh)
export const JENIS_IKAN = [
  { id: 'mujair', nama: 'Ikan Mujair', harga: 28000, minKg: 0.2, maxKg: 0.7, lawan: 0.65, warna: '#7d8c5c', warna2: '#c9d18b', bobot: [34, 22, 8] },
  { id: 'lele', nama: 'Ikan Lele', harga: 26000, minKg: 0.3, maxKg: 1.1, lawan: 0.85, warna: '#4a4e57', warna2: '#9aa3ad', bobot: [28, 20, 10] },
  { id: 'nila', nama: 'Ikan Nila', harga: 34000, minKg: 0.3, maxKg: 1.0, lawan: 0.8, warna: '#5b7f95', warna2: '#d9a05b', bobot: [20, 30, 18] },
  { id: 'gabus', nama: 'Ikan Gabus', harga: 55000, minKg: 0.5, maxKg: 1.8, lawan: 1.15, warna: '#3f5a3a', warna2: '#b7c49a', bobot: [6, 18, 20] },
  { id: 'patin', nama: 'Ikan Patin', harga: 42000, minKg: 0.8, maxKg: 3.2, lawan: 1.05, warna: '#8fa3b8', warna2: '#e8eef4', bobot: [2, 8, 24] },
  { id: 'mas', nama: 'Ikan Mas', harga: 65000, minKg: 0.6, maxKg: 2.4, lawan: 1.0, warna: '#d98a2b', warna2: '#ffd97a', bobot: [3, 7, 14] },
  { id: 'koi', nama: 'Koi Emas Langka', harga: 180000, minKg: 0.5, maxKg: 1.5, lawan: 1.35, warna: '#e8e3d5', warna2: '#d94f30', bobot: [0, 1, 4] },
  { id: 'sandal', nama: 'Sandal Jepit', harga: 0, minKg: 0.1, maxKg: 0.1, lawan: 0.25, warna: '#3a7ca5', warna2: '#f2f2f2', bobot: [7, 4, 2], sampah: true },
];

export const UPGRADE = {
  umpan: { nama: 'Umpan Racikan', ikon: '🪱', biaya: [15000, 25000, 40000], ket: 'Gigitan lebih cepat, ikan langka lebih sering' },
  senar: { nama: 'Senar Kuat', ikon: '🧵', biaya: [20000, 35000, 55000], ket: 'Tegangan senar naik lebih pelan' },
  joran: { nama: 'Joran Panjang', ikon: '🎣', biaya: [25000, 45000, 70000], ket: 'Gulung lebih cepat, lempar lebih jauh' },
};

export function rngDariSeed(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function formatRupiah(n) {
  const bulat = Math.round(n);
  return 'Rp' + bulat.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function formatKg(kg) {
  return kg.toFixed(1).replace('.', ',') + ' kg';
}

// Jam hari: mulai 05.00, berakhir 09.00 mengikuti sisa waktu.
export function formatJam(state) {
  const total = state.detikHari;
  const lewat = total > 0 ? 1 - Math.max(0, state.sisaDetik) / total : 1;
  const menit = 5 * 60 + lewat * 4 * 60;
  const j = Math.floor(menit / 60);
  const m = Math.floor(menit % 60);
  return String(j).padStart(2, '0') + '.' + String(m).padStart(2, '0');
}

export function zonaDariX(x) {
  if (x < 560) return 0;
  if (x < 750) return 1;
  return 2;
}
export const NAMA_ZONA = ['Tepi dangkal', 'Tengah kali', 'Lubuk dalam'];

export function buatPermainan(pilihan = {}) {
  const tingkat = KESULITAN[pilihan.kesulitan] ? pilihan.kesulitan : 'normal';
  const cfg = KESULITAN[tingkat];
  return {
    fase: 'judul', // judul | siap | ngecas | terbang | nunggu | gigit | narik | dapat | jeda | selesai
    faseSebelumJeda: null,
    kesulitan: tingkat,
    cfg,
    rng: pilihan.rng || rngDariSeed(pilihan.seed ?? 20261214),
    waktu: 0,
    detikHari: cfg.detikHari,
    sisaDetik: cfg.detikHari,
    target: cfg.target,
    tenaga: 0,
    tenagaArah: 1,
    geserBidik: 0, // -50..50 dari mouse/panah
    pelampung: null, // {x, y}
    lemparan: null, // {dariX,dariY,keX,keY,t,durasi}
    tunggu: 0,
    jendela: 0,
    ikan: null, // {jenis, kg, nilai, faseLawan}
    progres: 0, // 0..100 ikan mendekat
    tegangan: 0, // 0..100
    tahanGulung: false,
    senarPanas: 0, // berapa lama tegangan mentok
    keranjang: [], // {nama, kg, nilai, warna}
    catatan: [], // string log warung
    tangkapan: 0,
    totalKg: 0,
    uang: 20000,
    hasilJual: 0,
    level: { umpan: 0, senar: 0, joran: 0 },
    pesan: '',
    pesanSisa: 0,
    kejadian: [], // nama bunyi untuk main.js
    menang: false,
    bintang: 0,
    rekor: pilihan.rekor || 0,
    rekorBaru: false,
  };
}

export function nilaiKeranjang(state) {
  return state.keranjang.reduce((a, b) => a + b.nilai, 0);
}

// "Nilai hari ini": yang sudah terjual + yang masih di keranjang.
export function nilaiHari(state) {
  return state.hasilJual + nilaiKeranjang(state);
}

function kabari(state, teks, detik = 2.6) {
  state.pesan = teks;
  state.pesanSisa = detik;
}

function catat(state, teks) {
  state.catatan.push(teks);
  if (state.catatan.length > 14) state.catatan.shift();
}

export function mulaiHari(state) {
  const segar = buatPermainan({ kesulitan: state.kesulitan, rng: state.rng, rekor: state.rekor });
  Object.assign(state, segar);
  state.fase = 'siap';
  kabari(state, 'Subuh di kali kampung. Target hari ini ' + formatRupiah(state.target) + '!', 3.4);
  catat(state, '05.00 — mulai mancing, modal ' + formatRupiah(state.uang));
  state.kejadian.push('mulai');
  return state;
}

export function bidikX(state) {
  // Titik bidik pratinjau mengikuti tenaga cas saat ini.
  return 360 + (state.tenaga / 100) * (520 + state.level.joran * 25) + state.geserBidik;
}

export function mulaiCas(state) {
  if (state.fase !== 'siap') return false;
  state.fase = 'ngecas';
  state.tenaga = 0;
  state.tenagaArah = 1;
  return true;
}

export function lepasLempar(state) {
  if (state.fase !== 'ngecas') return false;
  const keX = Math.max(345, Math.min(918, bidikX(state)));
  state.lemparan = {
    dariX: UJUNG_JORAN.x, dariY: UJUNG_JORAN.y,
    keX, keY: PERMUKAAN + 6 + state.rng() * 26,
    t: 0, durasi: 0.55 + state.tenaga / 220,
  };
  state.fase = 'terbang';
  state.kejadian.push('lempar');
  return true;
}

export function pilihIkan(state, zona) {
  const umpan = state.level.umpan;
  const bobot = JENIS_IKAN.map((j) => {
    let b = j.bobot[zona];
    if (j.id === 'koi' || j.id === 'mas') b *= 1 + umpan * 0.9;
    if (j.sampah) b *= Math.max(0.25, 1 - umpan * 0.3);
    return b;
  });
  const total = bobot.reduce((a, b) => a + b, 0);
  let r = state.rng() * total;
  let jenis = JENIS_IKAN[0];
  for (let i = 0; i < JENIS_IKAN.length; i++) {
    r -= bobot[i];
    if (r <= 0) { jenis = JENIS_IKAN[i]; break; }
  }
  const kg = jenis.minKg + state.rng() * (jenis.maxKg - jenis.minKg);
  const nilai = jenis.sampah ? 0 : Math.max(1000, Math.round((kg * jenis.harga) / 500) * 500);
  return { jenis, kg: Math.round(kg * 10) / 10, nilai, faseLawan: state.rng() * Math.PI * 2 };
}

function pasangGigitan(state) {
  const zona = zonaDariX(state.pelampung.x);
  state.ikan = pilihIkan(state, zona);
  const dasar = 2.2 + state.rng() * 4.5;
  state.tunggu = Math.max(0.9, dasar - state.level.umpan * 0.55 - zona * 0.3);
}

export function sentak(state) {
  if (state.fase !== 'gigit') return false;
  state.fase = 'narik';
  state.progres = 16;
  state.tegangan = 34;
  state.senarPanas = 0;
  state.tahanGulung = false;
  state.kejadian.push('sentak');
  kabari(state, 'Kena! Tahan untuk menggulung, lepas saat senar tegang!', 2.2);
  return true;
}

export function aturGulung(state, tahan) {
  state.tahanGulung = !!tahan;
}

function ikanLolos(state, sebab) {
  state.ikan = null;
  state.pelampung = null;
  state.fase = 'siap';
  state.tahanGulung = false;
  kabari(state, sebab, 2.8);
  catat(state, formatJam(state) + ' — ' + sebab);
}

function ikanDapat(state) {
  const ikan = state.ikan;
  state.keranjang.push({ nama: ikan.jenis.nama, kg: ikan.kg, nilai: ikan.nilai, warna: ikan.jenis.warna, warna2: ikan.jenis.warna2 });
  state.tangkapan += 1;
  state.totalKg = Math.round((state.totalKg + ikan.kg) * 10) / 10;
  state.fase = 'dapat';
  state.tunggu = 2.4;
  state.tahanGulung = false;
  state.kejadian.push(ikan.jenis.sampah ? 'sampah' : 'dapat');
  kabari(state, ikan.jenis.sampah
    ? 'Yah, dapat ' + ikan.jenis.nama + '. Buang saja…'
    : 'Dapat ' + ikan.jenis.nama + ' ' + formatKg(ikan.kg) + ' — ' + formatRupiah(ikan.nilai) + '!', 3);
  catat(state, formatJam(state) + ' — ' + ikan.jenis.nama + ' ' + formatKg(ikan.kg) + ' (' + formatRupiah(ikan.nilai) + ')');
  cekTarget(state);
}

function cekTarget(state) {
  if (state.fase !== 'selesai' && nilaiHari(state) >= state.target) {
    selesaiHari(state, true);
  }
}

export function jualSemua(state) {
  if (state.fase === 'judul' || state.fase === 'selesai' || state.fase === 'jeda') return false;
  if (state.keranjang.length === 0) {
    kabari(state, 'Keranjang kosong — mancing dulu!', 2);
    return false;
  }
  const n = state.keranjang.length;
  const jumlah = nilaiKeranjang(state);
  state.keranjang = [];
  state.uang += jumlah;
  state.hasilJual += jumlah;
  state.kejadian.push('jual');
  kabari(state, 'Warung Bu Sari membeli ' + n + ' ekor: +' + formatRupiah(jumlah), 3);
  catat(state, formatJam(state) + ' — JUAL ' + n + ' ekor +' + formatRupiah(jumlah));
  cekTarget(state);
  return true;
}

export function beliUpgrade(state, kunci) {
  const def = UPGRADE[kunci];
  if (!def) return false;
  if (state.fase !== 'siap' && state.fase !== 'dapat') {
    kabari(state, 'Belanja di warung hanya saat tidak sedang menarik ikan.', 2.2);
    return false;
  }
  const lvl = state.level[kunci];
  if (lvl >= 3) {
    kabari(state, def.nama + ' sudah tingkat tertinggi.', 2);
    return false;
  }
  const biaya = def.biaya[lvl];
  if (state.uang < biaya) {
    kabari(state, 'Uang kurang: ' + def.nama + ' ' + formatRupiah(biaya) + ' — jual ikan dulu (B).', 2.6);
    state.kejadian.push('gagal');
    return false;
  }
  state.uang -= biaya;
  state.level[kunci] = lvl + 1;
  state.kejadian.push('beli');
  kabari(state, def.nama + ' tingkat ' + (lvl + 1) + ' terpasang!', 2.6);
  catat(state, formatJam(state) + ' — beli ' + def.nama + ' ' + (lvl + 1) + ' (-' + formatRupiah(biaya) + ')');
  return true;
}

export function selesaiHari(state, targetTercapai) {
  state.fase = 'selesai';
  state.tahanGulung = false;
  const nilai = nilaiHari(state);
  state.menang = targetTercapai || nilai >= state.target;
  const rasio = nilai / state.target;
  state.bintang = rasio >= 1.35 ? 3 : rasio >= 1 ? 2 : rasio >= 0.6 ? 1 : 0;
  if (nilai > state.rekor) {
    state.rekor = nilai;
    state.rekorBaru = true;
  }
  state.kejadian.push(state.menang ? 'menang' : 'tamat');
  catat(state, 'Hari selesai — nilai ' + formatRupiah(nilai) + ' dari target ' + formatRupiah(state.target));
}

export function jeda(state) {
  if (state.fase === 'jeda') {
    state.fase = state.faseSebelumJeda || 'siap';
    state.faseSebelumJeda = null;
    return true;
  }
  if (state.fase === 'judul' || state.fase === 'selesai') return false;
  state.faseSebelumJeda = state.fase;
  state.fase = 'jeda';
  state.tahanGulung = false;
  return true;
}

// Posisi ikan saat ditarik: dari pelampung menuju dermaga mengikuti progres.
export function posisiIkan(state) {
  if (!state.pelampung) return null;
  const t = Math.max(0, Math.min(1, state.progres / 100));
  const x = state.pelampung.x + (330 - state.pelampung.x) * t;
  const lompat = Math.abs(Math.sin(state.waktu * 5.2)) * 15 * (state.fase === 'narik' ? 1 : 0.35);
  const y = PERMUKAAN + 10 - lompat + Math.sin(state.waktu * 9) * 3;
  return { x, y };
}

export function langkah(state, dt) {
  if (dt <= 0 || state.fase === 'jeda') return state;
  state.waktu += dt;
  if (state.pesanSisa > 0) state.pesanSisa -= dt;

  const bermain = ['siap', 'ngecas', 'terbang', 'nunggu', 'gigit', 'narik', 'dapat'].includes(state.fase);
  if (bermain) {
    state.sisaDetik -= dt;
    if (state.sisaDetik <= 0) {
      state.sisaDetik = 0;
      selesaiHari(state, false);
      return state;
    }
  }

  switch (state.fase) {
    case 'ngecas': {
      state.tenaga += state.tenagaArah * dt * 95;
      if (state.tenaga >= 100) { state.tenaga = 100; state.tenagaArah = -1; }
      if (state.tenaga <= 0) { state.tenaga = 0; state.tenagaArah = 1; }
      break;
    }
    case 'terbang': {
      const l = state.lemparan;
      l.t += dt / l.durasi;
      if (l.t >= 1) {
        state.pelampung = { x: l.keX, y: l.keY };
        state.lemparan = null;
        state.fase = 'nunggu';
        state.kejadian.push('cebur');
        kabari(state, 'Pelampung di ' + NAMA_ZONA[zonaDariX(l.keX)].toLowerCase() + '… tunggu gigitan.', 2.2);
        pasangGigitan(state);
      }
      break;
    }
    case 'nunggu': {
      state.tunggu -= dt;
      if (state.tunggu <= 0) {
        state.fase = 'gigit';
        state.jendela = state.cfg.jendelaSentak;
        state.kejadian.push('gigit');
        kabari(state, 'DIMAKAN! Sentak sekarang — SPASI / klik!', state.cfg.jendelaSentak + 0.4);
      }
      break;
    }
    case 'gigit': {
      state.jendela -= dt;
      if (state.jendela <= 0) {
        state.kejadian.push('lepas');
        ikanLolos(state, 'Terlambat menyentak — ikan kabur.');
      }
      break;
    }
    case 'narik': {
      const ikan = state.ikan;
      const lawan = ikan.jenis.lawan * state.cfg.lawan;
      const tarikan = 0.72 + 0.5 * Math.max(0, Math.sin(state.waktu * 2.3 + ikan.faseLawan));
      if (state.tahanGulung) {
        state.progres += Math.max(2.2, 10.5 + state.level.joran * 2.4 - lawan * 3.4) * dt;
        state.tegangan += (15 * lawan * tarikan - state.level.senar * 2.6) * dt;
        if (Math.floor(state.waktu * 7) !== Math.floor((state.waktu - dt) * 7)) state.kejadian.push('gulung');
      } else {
        state.tegangan -= 30 * dt;
        state.progres -= (1.6 + lawan * 1.5) * dt;
      }
      state.tegangan = Math.max(0, Math.min(100, state.tegangan));
      if (state.tegangan >= 99.5) {
        state.senarPanas += dt;
        if (state.senarPanas > 0.45) {
          state.kejadian.push('putus');
          ikanLolos(state, 'Senar PUTUS! Ikan ' + ikan.jenis.nama + ' lepas…');
          break;
        }
      } else {
        state.senarPanas = Math.max(0, state.senarPanas - dt * 2);
      }
      if (state.progres >= 100) {
        state.progres = 100;
        ikanDapat(state);
      } else if (state.progres <= 0) {
        state.kejadian.push('lepas');
        ikanLolos(state, 'Ikan berhasil kabur ke lubuk.');
      }
      break;
    }
    case 'dapat': {
      state.tunggu -= dt;
      if (state.tunggu <= 0 && state.fase === 'dapat') {
        state.ikan = null;
        state.pelampung = null;
        state.fase = 'siap';
        state.tenaga = 0;
      }
      break;
    }
    default:
      break;
  }
  return state;
}

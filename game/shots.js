// Adegan deterministik ?shot=start|play|end untuk screenshot asli permainan.
import { buatPermainan, mulaiHari, PERMUKAAN } from './logic.js';

function isiCatatanContoh(state) {
  state.catatan = [
    '05.00 — mulai mancing, modal Rp20.000',
    '05.24 — Ikan Nila 0,8 kg (Rp27.000)',
    '05.41 — Ikan Lele 0,9 kg (Rp23.500)',
    '06.02 — JUAL 2 ekor +Rp50.500',
    '06.15 — beli Umpan 1 (-Rp15.000)',
    '06.38 — Ikan Gabus 1,4 kg (Rp77.000)',
    '07.05 — Ikan Mujair 0,6 kg (Rp17.000)',
  ];
}

export function adeganShot(nama) {
  const state = buatPermainan({ kesulitan: 'normal', seed: 20261214, rekor: 168000 });
  state.waktu = 42;

  if (nama === 'start') {
    state.fase = 'judul';
    return state;
  }

  mulaiHari(state);
  isiCatatanContoh(state);
  state.tangkapan = 7;
  state.totalKg = 6.4;
  state.hasilJual = 50500;
  state.uang = 55500;
  state.level.umpan = 1;
  state.level.senar = 1;
  state.keranjang = [
    { nama: 'Ikan Gabus', kg: 1.4, nilai: 77000, warna: '#3f5a3a', warna2: '#b7c49a' },
    { nama: 'Ikan Mujair', kg: 0.6, nilai: 17000, warna: '#7d8c5c', warna2: '#c9d18b' },
  ];

  if (nama === 'play') {
    // Sedang menarik Ikan Mas besar: air, senar, ikan di ujung senar,
    // hitungan tangkapan, serta catatan & warung semua tampil sekaligus.
    state.sisaDetik = 74;
    state.fase = 'narik';
    state.pelampung = { x: 782, y: PERMUKAAN + 14 };
    state.ikan = {
      jenis: { id: 'mas', nama: 'Ikan Mas', harga: 65000, lawan: 1.0, warna: '#d98a2b', warna2: '#ffd97a' },
      kg: 1.8, nilai: 117000, faseLawan: 1.2,
    };
    state.progres = 58;
    state.tegangan = 57;
    state.tahanGulung = true;
    state.pesan = 'Ikan Mas melawan! Lepas sebentar kalau senar terlalu tegang…';
    state.pesanSisa = 9;
    return state;
  }

  if (nama === 'end') {
    state.sisaDetik = 0;
    state.fase = 'selesai';
    state.menang = true;
    state.bintang = 3;
    state.rekorBaru = true;
    state.rekor = 244500;
    state.tangkapan = 9;
    state.totalKg = 8.6;
    state.hasilJual = 50500;
    state.keranjang = [
      { nama: 'Ikan Gabus', kg: 1.4, nilai: 77000, warna: '#3f5a3a', warna2: '#b7c49a' },
      { nama: 'Ikan Mas', kg: 1.8, nilai: 117000, warna: '#d98a2b', warna2: '#ffd97a' },
    ];
    state.catatan.push('Hari selesai — nilai Rp244.500 dari target Rp150.000');
    return state;
  }

  return state;
}

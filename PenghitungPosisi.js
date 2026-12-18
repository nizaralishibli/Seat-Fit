'use strict';

const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;

const bulatkan = (x, n = 1) => Math.round(x * 10 ** n) / 10 ** n;
const jepit = (x, min, maks) => Math.min(maks, Math.max(min, x));

/**
 * Hukum cosinus untuk segitiga dengan sisi a, b dan sisi di depan sudut c.
 *   c^2 = a^2 + b^2 - 2ab cos(sudut)
 * Mengembalikan jarak c bila sudut diketahui.
 */
function jarakDariSudut(a, b, sudutDeg) {
  return Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(sudutDeg * RAD));
}

/** Kebalikannya: sudut (derajat) bila ketiga sisi diketahui. */
function sudutDariJarak(a, b, c) {
  const cos = jepit((a * a + b * b - c * c) / (2 * a * b), -1, 1);
  return Math.acos(cos) * DEG;
}

/**
 * Sudut pinggul = sudut antara batang tubuh dan paha.
 * Batang tubuh miring ke belakang sebesar `recline` dari garis tegak.
 * Paha naik `elevasi` derajat dari garis datar, dihitung dari segitiga
 * pinggul-lutut-pergelangan kaki dan selisih tinggi pinggul ke pedal.
 */
function sudutPinggul(paha, betis, jarakPedal, tinggiPedal, recline) {
  const d = Math.max(jarakPedal, tinggiPedal, 1e-6);
  const beta = Math.acos(jepit((paha * paha + d * d - betis * betis) / (2 * paha * d), -1, 1)) * DEG;
  const alfa = Math.asin(jepit(tinggiPedal / d, -1, 1)) * DEG;
  const elevasiPaha = beta - alfa;
  return 90 + recline - elevasiPaha;
}

function statusSudut(nilai, [min, maks]) {
  if (nilai < min) return 'TERLALU_MENEKUK';
  if (nilai > maks) return 'TERLALU_LURUS';
  return 'IDEAL';
}

/** Skor 0-100: 100 bila di dalam rentang, turun 4 poin per derajat penyimpangan. */
function skorSudut(nilai, [min, maks]) {
  const selisih = nilai < min ? min - nilai : nilai > maks ? nilai - maks : 0;
  return Math.max(0, 100 - 4 * selisih);
}

/**
 * Inti algoritma matematis SeatFit (CPMK-1).
 * Menghitung setelan ideal dan mengevaluasi setelan aktual pengemudi.
 */
class PenghitungPosisi {
  /**
   * @param {import('./Tubuh').Tubuh} tubuh
   * @param {import('./Kendaraan').Kendaraan} kendaraan
   */
  constructor(tubuh, kendaraan) {
    this.tubuh = tubuh;
    this.kendaraan = kendaraan;
  }

  /** Setelan ideal: sudut lutut dan siku diambil di tengah rentang nyaman. */
  hitungIdeal() {
    const { batas } = this.kendaraan;
    const { paha, betis, lenganAtas, lenganBawah } = this.tubuh;

    const lututIdeal = (batas.lutut[0] + batas.lutut[1]) / 2;
    const sikuIdeal = (batas.siku[0] + batas.siku[1]) / 2;
    const reclineIdeal = (batas.recline[0] + batas.recline[1]) / 2;

    const jarakPedal = jarakDariSudut(paha, betis, lututIdeal);
    const jarakSetir = jarakDariSudut(lenganAtas, lenganBawah, sikuIdeal);
    const pinggulIdeal = sudutPinggul(paha, betis, jarakPedal, this.kendaraan.tinggiPedal, reclineIdeal);

    return {
      jarakPedal: bulatkan(jarakPedal),
      jarakSetir: bulatkan(jarakSetir),
      recline: reclineIdeal,
      sudut: {
        lutut: bulatkan(lututIdeal),
        siku: bulatkan(sikuIdeal),
        pinggul: bulatkan(pinggulIdeal),
      },
    };
  }

  /**
   * Evaluasi setelan aktual.
   * @param {object} aktual
   * @param {number} aktual.jarakPedal  pinggul ke pedal (cm)
   * @param {number} aktual.jarakSetir  bahu ke setir (cm)
   * @param {number} aktual.recline     kemiringan sandaran dari tegak (derajat)
   */
  evaluasi({ jarakPedal, jarakSetir, recline }) {
    const { batas, tinggiPedal, tinggiKabin } = this.kendaraan;
    const { paha, betis, lenganAtas, lenganBawah, tinggiDuduk } = this.tubuh;
    const ideal = this.hitungIdeal();

    const peringatan = [];
    if (jarakPedal > paha + betis) {
      peringatan.push('Jarak jok ke pedal melebihi panjang tungkai: kaki tidak sampai ke pedal.');
    }
    if (jarakSetir > lenganAtas + lenganBawah) {
      peringatan.push('Jarak bahu ke setir melebihi panjang lengan: tangan tidak sampai ke setir.');
    }

    const lutut = sudutDariJarak(paha, betis, jarakPedal);
    const siku = sudutDariJarak(lenganAtas, lenganBawah, jarakSetir);
    const pinggul = sudutPinggul(paha, betis, jarakPedal, tinggiPedal, recline);

    const sudut = {
      lutut: { nilai: bulatkan(lutut), rentang: batas.lutut, status: statusSudut(lutut, batas.lutut) },
      siku: { nilai: bulatkan(siku), rentang: batas.siku, status: statusSudut(siku, batas.siku) },
      pinggul: { nilai: bulatkan(pinggul), rentang: batas.pinggul, status: statusSudut(pinggul, batas.pinggul) },
    };

    const selisihPedal = bulatkan(jarakPedal - ideal.jarakPedal);
    const selisihSetir = bulatkan(jarakSetir - ideal.jarakSetir);

    const ruangKepala = bulatkan(tinggiKabin - tinggiDuduk);
    const ruangKepalaCukup = ruangKepala >= 5;
    if (!ruangKepalaCukup) {
      peringatan.push(`Ruang kepala hanya ${ruangKepala} cm (minimal 5 cm).`);
    }

    const skor = bulatkan(
      (skorSudut(lutut, batas.lutut) + skorSudut(siku, batas.siku) + skorSudut(pinggul, batas.pinggul)) / 3
    );

    return {
      kendaraan: this.kendaraan.ringkasan(),
      ideal,
      aktual: { jarakPedal, jarakSetir, recline },
      sudut,
      selisih: { pedal: selisihPedal, setir: selisihSetir },
      ruangKepala: { nilai: ruangKepala, cukup: ruangKepalaCukup },
      skor,
      kategori: PenghitungPosisi.kategori(skor),
      saran: this.susunSaran({ sudut, selisihPedal, selisihSetir, recline, batas }),
      peringatan,
    };
  }

  /**
   * Koordinat 2D (cm, tampak samping) titik-titik tubuh untuk animasi siluet.
   * Titik pinggul = (0,0), sumbu x ke depan, sumbu y ke atas.
   */
  hitungPose({ jarakPedal, jarakSetir, recline }) {
    const { tinggiPedal: h, tinggiKabin } = this.kendaraan;
    const { paha: T, betis: S, lenganAtas: U, lenganBawah: F, tinggiDuduk } = this.tubuh;

    // Jarak dijepit agar segitiga tetap valid saat input ekstrem.
    const d = jepit(jarakPedal, Math.max(Math.abs(T - S), h) + 0.01, T + S - 0.01);
    const beta = Math.acos(jepit((T * T + d * d - S * S) / (2 * T * d), -1, 1));
    const alfa = Math.asin(jepit(h / d, -1, 1));
    const elevasi = beta - alfa;
    const lutut = { x: T * Math.cos(elevasi), y: T * Math.sin(elevasi) };
    const pergelangan = { x: Math.sqrt(Math.max(d * d - h * h, 0)), y: -h };

    const r = recline * RAD;
    const panjangBadan = 0.6 * tinggiDuduk;
    const bahu = { x: -panjangBadan * Math.sin(r), y: panjangBadan * Math.cos(r) };
    const jariKepala = 0.1 * tinggiDuduk;
    const kepala = {
      x: bahu.x - (0.1 * tinggiDuduk + jariKepala) * Math.sin(r),
      y: bahu.y + (0.1 * tinggiDuduk + jariKepala) * Math.cos(r),
      r: jariKepala,
    };

    const s = jepit(jarakSetir, Math.abs(U - F) + 0.01, U + F - 0.01);
    const gamma = -12 * RAD; // setir sedikit lebih rendah dari bahu
    const delta = Math.acos(jepit((U * U + s * s - F * F) / (2 * U * s), -1, 1));
    const setir = { x: bahu.x + s * Math.cos(gamma), y: bahu.y + s * Math.sin(gamma) };
    const siku = {
      x: bahu.x + U * Math.cos(gamma - delta),
      y: bahu.y + U * Math.sin(gamma - delta),
    };

    return {
      titik: { pinggul: { x: 0, y: 0 }, bahu, kepala, lutut, pergelangan, siku, setir },
      atap: tinggiKabin,
      lantai: -h - 6,
      recline,
    };
  }

  susunSaran({ sudut, selisihPedal, selisihSetir, recline, batas }) {
    const saran = [];
    const abs = Math.abs;

    if (sudut.lutut.status !== 'IDEAL') {
      const arah = selisihPedal > 0 ? 'majukan' : 'mundurkan';
      saran.push(`${arah[0].toUpperCase() + arah.slice(1)} jok sekitar ${abs(selisihPedal)} cm agar sudut lutut masuk rentang ${batas.lutut[0]}-${batas.lutut[1]}°.`);
    }
    if (sudut.siku.status !== 'IDEAL') {
      const arah = selisihSetir > 0 ? 'dekatkan setir atau tegakkan sandaran' : 'jauhkan setir atau rebahkan sandaran';
      saran.push(`Jarak bahu ke setir berselisih ${abs(selisihSetir)} cm dari ideal: ${arah} agar sudut siku masuk rentang ${batas.siku[0]}-${batas.siku[1]}°.`);
    }
    if (sudut.pinggul.status !== 'IDEAL') {
      const arah = sudut.pinggul.status === 'TERLALU_MENEKUK' ? 'rebahkan sandaran sedikit' : 'tegakkan sandaran sedikit';
      saran.push(`Sudut pinggul ${sudut.pinggul.nilai}° di luar rentang ${batas.pinggul[0]}-${batas.pinggul[1]}°: ${arah} (sekarang ${recline}° dari tegak).`);
    }
    if (saran.length === 0) {
      saran.push('Semua sudut sendi sudah berada di rentang nyaman. Pertahankan setelan ini.');
    } else if (selisihPedal * selisihSetir < 0) {
      saran.push('Arah koreksi jok dan setir berlawanan, jadi atur setir teleskopik atau sandaran, bukan hanya jok.');
    }
    return saran;
  }

  static kategori(skor) {
    if (skor >= 90) return 'Sangat sesuai';
    if (skor >= 70) return 'Cukup sesuai';
    if (skor >= 50) return 'Perlu penyesuaian';
    return 'Tidak sesuai';
  }
}

module.exports = { PenghitungPosisi, jarakDariSudut, sudutDariJarak, sudutPinggul, statusSudut, skorSudut };

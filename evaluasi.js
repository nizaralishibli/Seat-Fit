'use strict';

const { Tubuh } = require('../classes/Tubuh');
const { buatKendaraan } = require('../classes/Kendaraan');
const { PenghitungPosisi } = require('../classes/PenghitungPosisi');

/**
 * Menggabungkan data pengemudi + setelan aktual menjadi hasil evaluasi dan pose siluet.
 * Dipakai oleh route simpan hasil, halaman hasil, dan endpoint animasi /api/pose.
 */
function evaluasiLengkap(pengemudi, { jenisKendaraan, jarakPedal, jarakSetir, recline }) {
  const tubuh = new Tubuh(pengemudi);
  const kendaraan = buatKendaraan(jenisKendaraan);
  const penghitung = new PenghitungPosisi(tubuh, kendaraan);
  const aktual = { jarakPedal, jarakSetir, recline };
  return {
    hasil: penghitung.evaluasi(aktual),
    pose: penghitung.hitungPose(aktual),
  };
}

module.exports = { evaluasiLengkap };

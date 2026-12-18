'use strict';

/**
 * Model segmen tubuh pengemudi.
 * Panjang tungkai (pinggul-pergelangan kaki, lurus) dan panjang lengan
 * (bahu-pergelangan tangan, lurus) dibagi menjadi dua segmen memakai
 * proporsi tetap (asumsi model, dijelaskan di laporan).
 */
const PROPORSI = {
  paha: 0.52,
  betis: 0.48,
  lenganAtas: 0.55,
  lenganBawah: 0.45,
};

class Tubuh {
  /**
   * @param {object} data
   * @param {number} data.panjangTungkai  cm
   * @param {number} data.panjangLengan   cm
   * @param {number} data.tinggiDuduk     cm (jok sampai puncak kepala)
   */
  constructor({ panjangTungkai, panjangLengan, tinggiDuduk }) {
    this.panjangTungkai = Number(panjangTungkai);
    this.panjangLengan = Number(panjangLengan);
    this.tinggiDuduk = Number(tinggiDuduk);
  }

  get paha() {
    return this.panjangTungkai * PROPORSI.paha;
  }

  get betis() {
    return this.panjangTungkai * PROPORSI.betis;
  }

  get lenganAtas() {
    return this.panjangLengan * PROPORSI.lenganAtas;
  }

  get lenganBawah() {
    return this.panjangLengan * PROPORSI.lenganBawah;
  }
}

module.exports = { Tubuh, PROPORSI };

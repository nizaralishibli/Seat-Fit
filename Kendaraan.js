'use strict';

/**
 * Kelas induk kendaraan.
 * Setiap jenis kendaraan punya geometri kabin dan batas sudut nyaman yang berbeda.
 * Properti `batas` dan `jenis` di-override oleh kelas turunan (polymorphism).
 */
class Kendaraan {
  /**
   * @param {object} opsi
   * @param {number} opsi.tinggiPedal  jarak vertikal titik pinggul ke pedal (cm)
   * @param {number} opsi.tinggiKabin  jarak vertikal jok ke atap kabin (cm)
   */
  constructor({ tinggiPedal, tinggiKabin }) {
    this.tinggiPedal = tinggiPedal;
    this.tinggiKabin = tinggiKabin;
  }

  get jenis() {
    return 'Kendaraan';
  }

  /** Rentang sudut nyaman [min, maks] dalam derajat. */
  get batas() {
    return {
      lutut: [120, 135],
      siku: [100, 120],
      pinggul: [100, 120],
      recline: [20, 25],
    };
  }

  /** Ringkasan geometri untuk ditampilkan di halaman hasil. */
  ringkasan() {
    return {
      jenis: this.jenis,
      tinggiPedal: this.tinggiPedal,
      tinggiKabin: this.tinggiKabin,
      batas: this.batas,
    };
  }
}

/** Mobil penumpang: setir miring, posisi duduk rendah dan agak rebah. */
class Mobil extends Kendaraan {
  constructor() {
    super({ tinggiPedal: 25, tinggiKabin: 100 });
  }

  get jenis() {
    return 'Mobil';
  }
}

/** Truk: duduk lebih tinggi, setir lebih tegak sehingga siku lebih menekuk. */
class Truk extends Kendaraan {
  constructor() {
    super({ tinggiPedal: 35, tinggiKabin: 120 });
  }

  get jenis() {
    return 'Truk';
  }

  get batas() {
    return {
      lutut: [115, 135],
      siku: [95, 115],
      pinggul: [100, 125],
      recline: [15, 20],
    };
  }
}

/** Bus: setir hampir datar dan posisi duduk paling tegak. */
class Bus extends Kendaraan {
  constructor() {
    super({ tinggiPedal: 40, tinggiKabin: 125 });
  }

  get jenis() {
    return 'Bus';
  }

  get batas() {
    return {
      lutut: [110, 130],
      siku: [90, 110],
      pinggul: [100, 125],
      recline: [10, 15],
    };
  }
}

const DAFTAR_JENIS = ['Mobil', 'Truk', 'Bus'];

/** Pabrik sederhana: nama jenis -> objek kendaraan. */
function buatKendaraan(jenis) {
  switch (jenis) {
    case 'Mobil':
      return new Mobil();
    case 'Truk':
      return new Truk();
    case 'Bus':
      return new Bus();
    default:
      throw new Error(`Jenis kendaraan tidak dikenal: ${jenis}`);
  }
}

module.exports = { Kendaraan, Mobil, Truk, Bus, buatKendaraan, DAFTAR_JENIS };

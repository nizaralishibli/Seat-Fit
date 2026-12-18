'use strict';

const fs = require('fs/promises');
const path = require('path');

const FOLDER = path.join(__dirname, '..', '..', 'exports');

/** Menulis hasil pengukuran ke file JSON di folder exports/ (proses async #2). */
async function eksporHasil(pengukuran, pengemudi) {
  await fs.mkdir(FOLDER, { recursive: true });
  const nama = `hasil-${pengukuran.id}.json`;
  const lokasi = path.join(FOLDER, nama);
  const isi = {
    pengemudi: pengemudi.nama,
    jenisKendaraan: pengukuran.jenisKendaraan,
    dibuat: pengukuran.createdAt,
    skor: pengukuran.skor,
    kategori: pengukuran.kategori,
    hasil: pengukuran.hasil,
    penjelasan: pengukuran.penjelasan,
  };
  await fs.writeFile(lokasi, JSON.stringify(isi, null, 2), 'utf8');
  return lokasi;
}

module.exports = { eksporHasil };

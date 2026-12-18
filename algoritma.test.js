'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { Tubuh } = require('../src/classes/Tubuh');
const { Kendaraan, Mobil, Truk, Bus, buatKendaraan } = require('../src/classes/Kendaraan');
const {
  PenghitungPosisi,
  jarakDariSudut,
  sudutDariJarak,
  statusSudut,
  skorSudut,
} = require('../src/classes/PenghitungPosisi');
const { penjelasanCadangan } = require('../src/services/penjelasAI');

const tubuhContoh = () => new Tubuh({ panjangTungkai: 90, panjangLengan: 60, tinggiDuduk: 90 });
const dekat = (a, b, eps = 0.15) => assert.ok(Math.abs(a - b) <= eps, `${a} tidak dekat ${b}`);

test('hukum cosinus: sudut 90 derajat memberi sisi miring Pythagoras', () => {
  dekat(jarakDariSudut(3, 4, 90), 5, 1e-9);
});

test('jarakDariSudut dan sudutDariJarak saling berkebalikan', () => {
  const d = jarakDariSudut(46.8, 43.2, 130);
  dekat(sudutDariJarak(46.8, 43.2, d), 130, 1e-9);
});

test('sudutDariJarak tidak menghasilkan NaN saat jarak melebihi panjang segmen', () => {
  assert.equal(sudutDariJarak(40, 40, 200), 180);
});

test('status dan skor sudut', () => {
  assert.equal(statusSudut(110, [100, 120]), 'IDEAL');
  assert.equal(statusSudut(95, [100, 120]), 'TERLALU_MENEKUK');
  assert.equal(statusSudut(130, [100, 120]), 'TERLALU_LURUS');
  assert.equal(skorSudut(110, [100, 120]), 100);
  assert.equal(skorSudut(95, [100, 120]), 80);
  assert.equal(skorSudut(0, [100, 120]), 0);
});

test('polymorphism: tiap kendaraan punya jenis dan batas sudut sendiri', () => {
  const daftar = [new Mobil(), new Truk(), new Bus()];
  assert.deepEqual(daftar.map((k) => k.jenis), ['Mobil', 'Truk', 'Bus']);
  assert.ok(daftar.every((k) => k instanceof Kendaraan));
  assert.notDeepEqual(new Mobil().batas.siku, new Bus().batas.siku);
  assert.throws(() => buatKendaraan('Kapal'));
});

test('setelan ideal menghasilkan sudut tepat di tengah rentang nyaman', () => {
  const hitung = new PenghitungPosisi(tubuhContoh(), new Mobil());
  const ideal = hitung.hitungIdeal();
  assert.equal(ideal.sudut.lutut, 127.5);
  assert.equal(ideal.sudut.siku, 110);
  // Nilai hitung tangan: paha 46.8, betis 43.2, lutut 127.5 deg -> sekitar 80.7 cm.
  dekat(ideal.jarakPedal, 80.7, 0.3);
  dekat(ideal.jarakSetir, 49.3, 0.3);
});

test('mengevaluasi setelan ideal memberi skor 100 dan semua sendi IDEAL', () => {
  const hitung = new PenghitungPosisi(tubuhContoh(), new Mobil());
  const ideal = hitung.hitungIdeal();
  const hasil = hitung.evaluasi({ jarakPedal: ideal.jarakPedal, jarakSetir: ideal.jarakSetir, recline: ideal.recline });
  assert.equal(hasil.skor, 100);
  assert.equal(hasil.kategori, 'Sangat sesuai');
  for (const k of ['lutut', 'siku', 'pinggul']) assert.equal(hasil.sudut[k].status, 'IDEAL', k);
  assert.ok(Math.abs(hasil.selisih.pedal) < 0.2);
  assert.ok(Math.abs(hasil.selisih.setir) < 0.2);
});

test('jok terlalu jauh: lutut terlalu lurus dan saran memajukan jok', () => {
  const hitung = new PenghitungPosisi(tubuhContoh(), new Mobil());
  const ideal = hitung.hitungIdeal();
  const hasil = hitung.evaluasi({ jarakPedal: 88, jarakSetir: ideal.jarakSetir, recline: 22.5 });
  assert.equal(hasil.sudut.lutut.status, 'TERLALU_LURUS');
  assert.ok(hasil.selisih.pedal > 0);
  assert.ok(hasil.saran.some((s) => /Majukan jok/.test(s)));
  assert.ok(hasil.skor < 100);
});

test('jok terlalu dekat: lutut terlalu menekuk dan saran memundurkan jok', () => {
  const hitung = new PenghitungPosisi(tubuhContoh(), new Mobil());
  const ideal = hitung.hitungIdeal();
  const hasil = hitung.evaluasi({ jarakPedal: 66, jarakSetir: ideal.jarakSetir, recline: 22.5 });
  assert.equal(hasil.sudut.lutut.status, 'TERLALU_MENEKUK');
  assert.ok(hasil.saran.some((s) => /Mundurkan jok/.test(s)));
});

test('peringatan muncul bila kaki atau tangan tidak sampai dan ruang kepala kurang', () => {
  const tinggi = new Tubuh({ panjangTungkai: 90, panjangLengan: 60, tinggiDuduk: 98 });
  const hitung = new PenghitungPosisi(tinggi, new Mobil());
  const hasil = hitung.evaluasi({ jarakPedal: 95, jarakSetir: 70, recline: 20 });
  assert.equal(hasil.ruangKepala.cukup, false);
  assert.ok(hasil.peringatan.length >= 3);
});

test('hitungPose: panjang segmen konsisten dengan panjang tubuh', () => {
  const tubuh = tubuhContoh();
  const hitung = new PenghitungPosisi(tubuh, new Mobil());
  const pose = hitung.hitungPose({ jarakPedal: 80, jarakSetir: 48, recline: 22 });
  const jarak = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const t = pose.titik;
  dekat(jarak(t.pinggul, t.lutut), tubuh.paha, 0.01);
  dekat(jarak(t.lutut, t.pergelangan), tubuh.betis, 0.01);
  dekat(jarak(t.bahu, t.siku), tubuh.lenganAtas, 0.01);
  dekat(jarak(t.siku, t.setir), tubuh.lenganBawah, 0.01);
  dekat(jarak(t.pinggul, t.pergelangan), 80, 0.01);
});

test('hitungPose tetap valid pada input ekstrem (tanpa NaN)', () => {
  const hitung = new PenghitungPosisi(tubuhContoh(), new Truk());
  for (const aktual of [
    { jarakPedal: 30, jarakSetir: 20, recline: 0 },
    { jarakPedal: 130, jarakSetir: 90, recline: 45 },
  ]) {
    const { titik } = hitung.hitungPose(aktual);
    for (const p of Object.values(titik)) {
      assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y));
    }
  }
});

test('penjelasan cadangan menyebut sendi yang perlu disesuaikan', () => {
  const hitung = new PenghitungPosisi(tubuhContoh(), new Mobil());
  const hasil = hitung.evaluasi({ jarakPedal: 88, jarakSetir: 49, recline: 22 });
  const teks = penjelasanCadangan({ nama: 'Budi' }, hasil);
  assert.match(teks, /Budi/);
  assert.match(teks, /lutut/);
});

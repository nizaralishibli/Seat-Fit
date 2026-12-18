/*
 * Halaman "Ukur setelan": setiap slider digeser, setelan dikirim ke /api/pose,
 * lalu siluet dianimasikan ke pose baru dan panel hasil diperbarui.
 */
(function () {
  'use strict';

  var form = document.getElementById('formUkur');
  var pengemudiId = form.dataset.pengemudi;
  var siluet = new Siluet(document.getElementById('siluet'));
  var terakhir = null;
  var timer = null;
  var pertama = true;
  var NAMA = { lutut: 'Lutut', siku: 'Siku', pinggul: 'Pinggul' };
  var STATUS = { IDEAL: 'Ideal', TERLALU_MENEKUK: 'Terlalu menekuk', TERLALU_LURUS: 'Terlalu lurus' };

  function ambilNilai() {
    return {
      pengemudiId: pengemudiId,
      jenisKendaraan: form.jenisKendaraan.value,
      jarakPedal: form.jarakPedal.value,
      jarakSetir: form.jarakSetir.value,
      recline: form.recline.value,
    };
  }

  function isiList(id, daftar) {
    var ul = document.getElementById(id);
    ul.textContent = '';
    daftar.forEach(function (teks) {
      var li = document.createElement('li');
      li.textContent = teks;
      ul.appendChild(li);
    });
  }

  function tampilkan(data) {
    var h = data.hasil;
    siluet.tampilkan(data.pose, h.sudut, { dariAwal: pertama });
    pertama = false;

    document.getElementById('skor').textContent = h.skor;
    document.getElementById('kategori').textContent = h.kategori;

    var tbody = document.getElementById('tabelSudut');
    tbody.textContent = '';
    ['lutut', 'siku', 'pinggul'].forEach(function (k) {
      var s = h.sudut[k];
      var tr = document.createElement('tr');
      [NAMA[k], s.nilai + '\u00B0', s.rentang[0] + '-' + s.rentang[1] + '\u00B0', STATUS[s.status]].forEach(function (teks) {
        var td = document.createElement('td');
        td.textContent = teks;
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });

    isiList('saran', h.saran);
    isiList('peringatan', h.peringatan);
  }

  async function perbarui() {
    try {
      var res = await fetch('/api/pose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ambilNilai()),
      });
      var data = await res.json();
      if (!res.ok) {
        isiList('peringatan', data.galat || ['Terjadi kesalahan.']);
        return;
      }
      terakhir = data;
      tampilkan(data);
    } catch (err) {
      isiList('peringatan', ['Tidak bisa menghubungi server.']);
    }
  }

  function perbaruiLabel() {
    ['jarakPedal', 'jarakSetir', 'recline'].forEach(function (nama) {
      var span = form.querySelector('[data-nilai="' + nama + '"]');
      if (span) span.textContent = form[nama].value;
    });
  }

  function jadwalkan() {
    perbaruiLabel();
    clearTimeout(timer);
    timer = setTimeout(perbarui, 60);
  }

  form.addEventListener('input', jadwalkan);

  document.getElementById('tombolIdeal').addEventListener('click', function () {
    if (!terakhir) return;
    var ideal = terakhir.hasil.ideal;
    form.jarakPedal.value = ideal.jarakPedal;
    form.jarakSetir.value = ideal.jarakSetir;
    form.recline.value = ideal.recline;
    jadwalkan();
  });

  perbaruiLabel();
  perbarui();
})();

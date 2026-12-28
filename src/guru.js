import { api } from './api.js';
import { muatTurunResit } from './resit.js';
import { $, KUMPULAN, STATUS, h, kerja, mesej, muatTurun, rm, sediaFail, tarikh, urlFail } from './util.js';

let info, kad, idHantar, permintaan = 0;

async function mula() {
  $('#pilih').hidden = !!localStorage.getItem('guru'); // papar tajuk segera, senarai menyusul
  $('#cuba').hidden = true;
  mesej($('#status'), 'Memuatkan senarai nama…');
  try {
    info = await api('mula');
  } catch (e) {
    mesej($('#status'), e.message, true);
    $('#cuba').hidden = false;
    return;
  }
  $('#kelab').textContent = info.kelab;
  document.title = `Kad yuran ${info.kelab}`;
  const tahun = Math.max(info.tahun, info.tahun_mula);
  for (let t = info.tahun_mula; t <= info.tahun + 1; t++) $('#tahun').append(h('option', { value: t, selected: t === tahun }, String(t)));
  paparAkaun();
  const ingat = info.guru.find(g => g.id === localStorage.getItem('guru'));
  if (ingat) bukaKad(ingat.id); else paparPilih();
}

function paparPilih() {
  $('#kad').hidden = $('#tukar').hidden = true;
  $('#pilih').hidden = false;
  $('#cari').value = '';
  $('#cari').disabled = false;
  mesej($('#status'), '');
  tapisNama();
}

function tapisNama() {
  const cari = $('#cari').value.trim().toLowerCase();
  const sepadan = info.guru.filter(g => g.nama.toLowerCase().includes(cari));
  $('#nama').replaceChildren(...(sepadan.length
    ? sepadan.map(g => h('li', {}, h('button', { type: 'button', onclick: () => bukaKad(g.id) }, g.nama)))
    : [h('li', { class: 'kosong' }, info.guru.length ? 'Tiada nama yang sepadan. Semak ejaan atau hubungi admin.' : 'Admin belum memasukkan senarai nama.')]));
}

async function bukaKad(guru) {
  const ini = ++permintaan;
  $('#pilih').hidden = true;
  mesej($('#status'), 'Memuatkan kad yuran…');
  mesej($('#mesej-hantar'), '');
  try {
    const k = await api('kad', { guru, tahun: Number($('#tahun').value) });
    if (ini !== permintaan) return; // tahun atau nama sudah ditukar semasa menunggu
    localStorage.setItem('guru', guru);
    paparKad(guru, k);
    mesej($('#status'), '');
  } catch (e) {
    if (ini !== permintaan) return;
    if (kad?.guru === guru) $('#tahun').value = kad.tahun; else paparPilih();
    mesej($('#status'), e.message, true);
  }
}

function paparKad(guru, k) {
  kad = { ...k, guru };
  idHantar = crypto.randomUUID();
  $('#kad').hidden = $('#tukar').hidden = false;
  $('#nama-guru').textContent = k.nama;
  $('#kumpulan').textContent = KUMPULAN[k.kumpulan];
  $('#yuran').textContent = rm(k.yuran);
  $('#baki').textContent = rm(k.yuran - k.disahkan);
  $('#kemajuan').max = k.yuran;
  $('#kemajuan').value = k.disahkan;
  $('#nota-kemajuan').textContent = `${rm(k.disahkan)} sudah disahkan${k.menunggu ? `, ${rm(k.menunggu)} menunggu pengesahan` : ''}.`;
  $('#lunas').hidden = k.disahkan < k.yuran;
  $('#rekod').replaceChildren(k.bayaran.length
    ? h('ul', { class: 'rekod' }, k.bayaran.map(b => h('li', {},
      h('div', {},
        h('strong', {}, rm(b.dibayar)),
        h('p', { class: 'nota' }, tarikh(b.masa)),
        b.sebab && h('p', { class: 'ralat' }, `Sebab: ${b.sebab}`)),
      h('span', { class: b.status === 'disahkan' ? 'cop' : `tanda ${b.status}` }, STATUS[b.status]),
      b.status === 'disahkan' && h('button', { type: 'button', class: 'kedua', onclick: () => muatTurunResit(b, k.nama, info.kelab) }, 'Muat turun resit'))))
    : h('p', { class: 'kosong' }, `Belum ada bayaran bagi ${k.tahun}.`));
  $('#medan-bayar').hidden = !k.baki;
  $('#tiada-baki').hidden = !!k.baki;
  $('#tiada-baki').textContent = k.menunggu ? `Bayaran ${rm(k.menunggu)} sedang menunggu pengesahan admin. Tiada baki lain bagi ${k.tahun}.` : `Yuran ${k.tahun} sudah lunas. Terima kasih.`;
  $('#nota-jumlah').textContent = `Boleh bayar sedikit demi sedikit. Had sekarang ${rm(k.baki)}${k.menunggu ? `, kerana ${rm(k.menunggu)} sedang menunggu pengesahan` : ''}.`;
  $('#dibayar').max = k.baki;
  $('#pilihan').replaceChildren(...[...[20, 50, 100].filter(n => n < k.baki).map(n => [n, `RM${n}`]), [k.baki, `Semua baki ${rm(k.baki)}`]]
    .map(([n, teks]) => h('button', { type: 'button', class: 'kedua', value: n, onclick: () => { $('#dibayar').value = n.toFixed(2); tandaPilihan(); } }, teks)));
  $('#fail').value = $('#dibayar').value = '';
  tandaPilihan();
}

function tandaPilihan() {
  const n = Number($('#dibayar').value);
  document.querySelectorAll('#pilihan button').forEach(b => b.setAttribute('aria-pressed', Number(b.value) === n));
}

function paparAkaun() {
  const salin = h('button', { type: 'button', class: 'kedua', onclick: async () => {
    try {
      await navigator.clipboard.writeText(info.akaun.replace(/[\s-]/g, ''));
      salin.textContent = 'Sudah disalin';
    } catch {
      getSelection().selectAllChildren($('#no-akaun'));
      salin.textContent = 'Tekan lama untuk salin';
    }
    setTimeout(() => { salin.textContent = 'Salin nombor'; }, 2500);
  } }, 'Salin nombor');
  $('#akaun-bank').replaceChildren(info.akaun
    ? h('div', { class: 'akaun' }, h('div', {}, h('strong', { id: 'no-akaun' }, info.akaun), h('p', { class: 'nota' }, [info.bank, info.pemilik].filter(Boolean).join(', '))), salin)
    : h('p', { class: 'kosong' }, 'Admin belum memasukkan nombor akaun.'));
  if (!info.ada_qr) return;
  const nota = h('p', { class: 'mesej', role: 'status' });
  const butang = h('button', { type: 'button', class: 'kedua', onclick: () => kerja(butang, 'Memuatkan QR…', nota, async () => {
    const { qr } = await api('qr');
    const url = urlFail(qr);
    const turun = h('button', { type: 'button', class: 'kedua', onclick: () => muatTurun(url, `QR yuran.${qr.jenis === 'image/png' ? 'png' : 'jpg'}`) }, 'Muat turun QR');
    $('#qr').replaceChildren(h('img', { src: url, alt: `Kod QR bayaran ${info.kelab}`, width: 240, height: 240 }), turun);
    turun.focus();
  }) }, 'Papar kod QR');
  $('#qr').replaceChildren(butang, nota);
}

$('#cuba').onclick = mula;
$('#cari').oninput = tapisNama;
$('#tukar').onclick = () => { permintaan++; localStorage.removeItem('guru'); paparPilih(); $('#cari').focus(); };
$('#tahun').onchange = () => kad && bukaKad(kad.guru);
$('#dibayar').oninput = tandaPilihan;
$('#borang').onsubmit = e => {
  e.preventDefault();
  const m = $('#mesej-hantar');
  const dibayar = Number($('#dibayar').value);
  const fail = $('#fail').files[0];
  const kurang = !(dibayar > 0) ? ['Pilih atau isi jumlah bayaran.', $('#dibayar')]
    : dibayar > kad.baki ? [`Jumlah melebihi had ${rm(kad.baki)}.`, $('#dibayar')]
      : !fail ? ['Pilih gambar atau PDF resit bank.', $('#fail')] : null;
  if (kurang) { mesej(m, kurang[0], true); kurang[1].focus(); return; }
  const { guru, tahun } = kad;
  const kunci = [$('#tukar'), $('#tahun')];
  kunci.forEach(x => { x.disabled = true; });
  kerja($('#hantar'), 'Menghantar resit…', m, async () => {
    const k = await api('bayar', { id: idHantar, guru, tahun, dibayar, fail: await sediaFail(fail) });
    paparKad(guru, k);
    mesej(m, 'Resit sudah dihantar. Cop Disahkan akan muncul pada kad selepas admin menyemaknya.');
  }).finally(() => kunci.forEach(x => { x.disabled = false; }));
};
mula();

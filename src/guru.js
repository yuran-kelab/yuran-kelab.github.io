import { api } from './api.js?v=6';
import { muatTurunResit } from './resit.js?v=6';
import { $, KUMPULAN, STATUS, giliran, h, kerja, mesej, muatTurun, ringkasMula, rm, sediaFail, tarikh, urlFail } from './util.js?v=6';

const ambilGiliran = giliran();
let info, kad, idHantar;

async function mula() {
  $('#cuba').hidden = true;
  const simpanan = !info && bacaSimpanan();
  if (simpanan) mulaPapar(simpanan); // kad diminta serentak dengan senarai terkini
  else if (info) paparAkaun();
  else {
    $('#pilih').hidden = !!localStorage.getItem('guru'); // papar tajuk segera, senarai menyusul
    mesej($('#status'), 'Memuatkan senarai nama…');
  }
  let baharu;
  try {
    baharu = await api('mula');
  } catch (e) {
    if (info) return $('#akaun-bank').replaceChildren(h('p', { class: 'mesej ralat', role: 'alert' }, e.message), h('button', { type: 'button', class: 'kedua', onclick: mula }, 'Cuba lagi'));
    mesej($('#status'), e.message, true);
    $('#cuba').hidden = false;
    return;
  }
  localStorage.setItem('mula', JSON.stringify(ringkasMula(baharu)));
  const lama = info;
  if (lama?.tahun !== baharu.tahun || lama.tahun_mula !== baharu.tahun_mula) return mulaPapar(baharu);
  info = baharu;
  paparKelab();
  paparAkaun();
  if (!$('#pilih').hidden && JSON.stringify(lama.guru) !== JSON.stringify(baharu.guru)) tapisNama();
}

function bacaSimpanan() {
  try { return JSON.parse(localStorage.getItem('mula')); } catch { return null; }
}

function mulaPapar(data) {
  info = data;
  paparKelab();
  const tahun = Math.max(info.tahun, info.tahun_mula);
  $('#tahun').replaceChildren();
  for (let t = info.tahun_mula; t <= info.tahun + 1; t++) $('#tahun').append(h('option', { value: t, selected: t === tahun }, String(t)));
  paparAkaun();
  const ingat = info.guru.find(g => g.id === localStorage.getItem('guru'));
  if (ingat) bukaKad(ingat.id); else paparPilih();
}

function paparKelab() {
  $('#kelab').textContent = info.kelab;
  document.title = `Kad Yuran ${info.kelab}`;
}

function paparPilih() {
  $('#kad').hidden = $('#tukar').hidden = true;
  $('#pilih').hidden = false;
  $('#cari').value = '';
  $('#cari').disabled = false;
  tapisNama();
}

function tapisNama() {
  const cari = $('#cari').value.trim().toLowerCase();
  const sepadan = info.guru.filter(g => g.nama.toLowerCase().includes(cari));
  $('#nama').replaceChildren(...sepadan.map(g => h('li', {}, h('button', { type: 'button', onclick: () => bukaKad(g.id, true) }, g.nama))));
  mesej($('#status'), sepadan.length ? '' : info.guru.length ? 'Tiada nama yang sepadan. Semak ejaan atau hubungi admin.' : 'Admin belum memasukkan senarai nama.');
}

async function bukaKad(guru, dariSenarai) {
  const masih = ambilGiliran();
  $('#pilih').hidden = true;
  mesej($('#status'), 'Memuatkan kad yuran…');
  mesej($('#mesej-hantar'), '');
  // Kad lama masih kelihatan semasa menunggu, jadi bayaran dikunci supaya tidak masuk ke tahun yang salah
  sibuk(true);
  try {
    const k = await api('kad', { guru, tahun: Number($('#tahun').value) });
    if (!masih()) return;
    localStorage.setItem('guru', guru);
    paparKad(guru, k);
    mesej($('#status'), '');
    if (dariSenarai) {
      history.pushState({ guru }, ''); // butang Back kembali ke senarai nama
      $('#tajuk-kad').focus();
    }
  } catch (e) {
    if (!masih()) return;
    if (kad?.guru === guru) $('#tahun').value = kad.tahun; else paparPilih();
    mesej($('#status'), e.message, true);
  }
  sibuk(false);
}

function sibuk(ya) {
  $('#medan-bayar').disabled = ya;
  $('#kad').setAttribute('aria-busy', ya);
}

function paparKad(guru, k) {
  kad = { ...k, guru };
  idHantar = crypto.randomUUID();
  $('#kad').hidden = $('#tukar').hidden = false;
  $('#nama-guru').textContent = k.nama;
  $('#kumpulan').textContent = KUMPULAN[k.kumpulan];
  $('#yuran').textContent = rm(k.yuran);
  $('#baki').textContent = rm(k.belum);
  $('#kemajuan').max = k.yuran;
  $('#kemajuan').value = k.disahkan;
  $('#nota-kemajuan').textContent = `${rm(k.disahkan)} sudah disahkan${k.menunggu ? `, ${rm(k.menunggu)} menunggu pengesahan` : ''}.${k.lebihan ? ` Bayaran lebih ${rm(k.lebihan)}, sila hubungi admin.` : ''}`;
  $('#lunas').hidden = !k.lunas;
  $('#rekod').replaceChildren(k.bayaran.length
    ? h('ul', { class: 'rekod' }, k.bayaran.map(b => h('li', {},
      h('div', {},
        h('strong', {}, rm(b.dibayar)),
        h('p', { class: 'nota' }, tarikh(b.masa)),
        b.sebab && h('p', { class: 'ralat' }, `Sebab: ${b.sebab}`)),
      h('span', { class: b.status === 'disahkan' ? 'cop' : `tanda ${b.status}` }, STATUS[b.status]),
      b.status === 'disahkan' && h('button', { type: 'button', class: 'kedua', onclick: e => kerja(e.currentTarget, 'Menyediakan resit…', $('#mesej-rekod'), () => muatTurunResit(b, k.nama, info.kelab)) }, 'Muat turun resit'))))
    : h('p', { class: 'kosong' }, `Belum ada bayaran bagi ${k.tahun}.`));
  $('#medan-bayar').hidden = !k.baki;
  $('#tiada-baki').hidden = !!k.baki;
  $('#tiada-baki').textContent = k.menunggu ? `Bayaran ${rm(k.menunggu)} sedang menunggu pengesahan admin. Tiada baki lain bagi ${k.tahun}.` : `Yuran ${k.tahun} sudah lunas. Terima kasih.`;
  $('#nota-jumlah').textContent = `Boleh bayar sedikit demi sedikit. Had sekarang ${rm(k.baki)}${k.menunggu ? `, kerana ${rm(k.menunggu)} sedang menunggu pengesahan` : ''}.`;
  $('#dibayar').max = k.baki;
  $('#pilihan').replaceChildren(...[...[20, 50, 100].filter(n => n < k.baki).map(n => [n, `RM${n}`]), [k.baki, `Semua baki ${rm(k.baki)}`]]
    .map(([n, teks]) => h('button', { type: 'button', class: 'kedua', value: n, onclick: () => { $('#dibayar').value = n.toFixed(2); tandaPilihan(); } }, teks)));
  $('#fail').value = $('#dibayar').value = '';
  mesej($('#mesej-rekod'), '');
  ralatMedan('fail', '');
  tandaPilihan();
}

function ralatMedan(id, teks) {
  const medan = $('#' + id);
  $('#ralat-' + id).textContent = teks;
  medan.setAttribute('aria-invalid', !!teks);
  if (!teks) return;
  medan.focus({ preventScroll: true });
  medan.scrollIntoView({ block: 'center' });
}

function tandaPilihan() {
  ralatMedan('dibayar', '');
  const n = Number($('#dibayar').value);
  document.querySelectorAll('#pilihan button').forEach(b => b.setAttribute('aria-pressed', Number(b.value) === n));
}

function paparAkaun() {
  if (!('akaun' in info)) return $('#akaun-bank').replaceChildren(h('p', { class: 'nota' }, 'Memuatkan akaun bank…'));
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
    ? h('div', { class: 'akaun' }, /aeon/i.test(info.bank) && h('img', { src: 'assets/aeon.png', alt: '', width: 48, height: 48 }), h('div', {}, h('strong', { id: 'no-akaun' }, info.akaun), h('p', { class: 'nota' }, [info.bank, info.pemilik].filter(Boolean).join(', '))), salin)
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
function kembali() {
  ambilGiliran();
  paparPilih();
  $('#cari').focus();
}
$('#tukar').onclick = () => {
  localStorage.removeItem('guru');
  if (history.state?.guru) history.back(); else kembali();
};
addEventListener('popstate', e => {
  if (!info) return;
  // Resit sedang dihantar: kekal pada kad sehingga hasilnya dipaparkan
  if ($('#tukar').disabled) return history.pushState({ guru: kad.guru }, '');
  if (e.state?.guru) bukaKad(e.state.guru); else kembali();
});
$('#tahun').onchange = () => kad && bukaKad(kad.guru);
$('#dibayar').oninput = tandaPilihan;
$('#fail').onchange = () => ralatMedan('fail', '');
$('#borang').onsubmit = e => {
  e.preventDefault();
  const m = $('#mesej-hantar');
  const dibayar = Number($('#dibayar').value);
  const fail = $('#fail').files[0];
  const kurang = !(dibayar > 0) ? ['dibayar', 'Pilih atau isi jumlah bayaran.']
    : dibayar > kad.baki ? ['dibayar', `Jumlah melebihi had ${rm(kad.baki)}.`]
      : !fail ? ['fail', 'Pilih gambar atau PDF resit bank.'] : null;
  mesej(m, '');
  if (kurang) return ralatMedan(...kurang);
  const { guru, tahun } = kad;
  const kunci = [$('#tukar'), $('#tahun')];
  kunci.forEach(x => { x.disabled = true; });
  kerja($('#hantar'), 'Menghantar resit…', m, async () => {
    const k = await api('bayar', { id: idHantar, guru, tahun, dibayar, fail: await sediaFail(fail) });
    paparKad(guru, k);
    mesej(m, 'Resit sudah dihantar. Cop Disahkan akan muncul pada kad selepas admin menyemaknya.');
  }).finally(() => {
    kunci.forEach(x => { x.disabled = false; });
    // Kad yang dilukis semula boleh menolak mesej ke luar skrin, lalu guru menghantar resit dua kali
    m.focus({ preventScroll: true });
    m.scrollIntoView({ block: 'center' });
  });
};
mula();

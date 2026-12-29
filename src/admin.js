import { api } from './api.js?v=7';
import { $, KUMPULAN, STATUS, giliran, h, kerja, mesej, rm, sediaFail, tarikh, urlFail } from './util.js?v=7';

const MEDAN = ['kelab', 'yuran_guru', 'yuran_akp', 'mula', 'bank', 'akaun', 'pemilik', 'emel'];
let d, langkah = 'masuk', urlResit;
const ambilGiliran = giliran();
const token = () => sessionStorage.getItem('token');
const admin = (action, data) => api(action, { ...data, token: token() });

// ---------- Log masuk ----------

function setLangkah(l) {
  langkah = l;
  const kod = l === 'kod';
  $('#masuk h1').textContent = l === 'masuk' ? 'Log masuk admin' : 'Tetapkan kata laluan';
  $('#medan-kod').hidden = !kod;
  $('#medan-kata').hidden = l === 'minta';
  $('#label-kata').textContent = kod ? 'Kata laluan baharu (sekurang-kurangnya 10 aksara)' : 'Kata laluan';
  $('#kata').autocomplete = kod ? 'new-password' : 'current-password';
  $('#kata').value = $('#kod').value = '';
  $('#hantar-masuk').textContent = { masuk: 'Log masuk', minta: 'Hantar kod ke emel', kod: 'Simpan kata laluan' }[l];
  $('#lupa').textContent = l === 'masuk' ? 'Kali pertama atau lupa kata laluan' : 'Kembali ke log masuk';
}

function keluar(teks = '') {
  sessionStorage.removeItem('token');
  ambilGiliran();
  d = null;
  if ($('#dialog').open) $('#dialog').close();
  $('#panel').hidden = $('#nav').hidden = $('#keluar').hidden = true;
  $('#masuk').hidden = false;
  setLangkah('masuk');
  mesej($('#mesej-masuk'), teks, !!teks);
}

$('#lupa').onclick = () => { mesej($('#mesej-masuk'), ''); setLangkah(langkah === 'masuk' ? 'minta' : 'masuk'); };
$('#borang-masuk').onsubmit = e => {
  e.preventDefault();
  const emel = $('#emel').value, kata = $('#kata').value, m = $('#mesej-masuk');
  let selepas;
  kerja($('#hantar-masuk'), 'Sebentar…', m, async () => {
    if (langkah === 'minta') {
      await api('mintaKod', { emel });
      selepas = () => { setLangkah('kod'); mesej(m, 'Jika emel itu milik admin, kod sudah dihantar. Kod sah selama 15 minit.'); $('#kod').focus(); };
      return;
    }
    const r = await api(langkah === 'kod' ? 'setKata' : 'login', { emel, kata, kod: $('#kod').value });
    sessionStorage.setItem('token', r.token);
    selepas = async () => { $('#kata').value = ''; await muat(); $('#panel > section:not([hidden]) h1').focus(); };
  }).then(() => selepas?.());
};
$('#keluar').onclick = () => { admin('keluar').catch(() => {}); keluar(); };
addEventListener('sesi-tamat', () => token() && keluar('Sesi tamat. Sila log masuk semula.'));

// ---------- Data ----------

async function muat(tahun) {
  $('#masuk').hidden = true;
  $('#panel').hidden = $('#nav').hidden = $('#keluar').hidden = false;
  mesej($('#mesej'), 'Memuatkan data…');
  const masih = ambilGiliran();
  try {
    const data = await admin('data', { tahun });
    if (!masih()) return;
    papar(data);
  } catch (e) {
    if (!masih()) return;
    if (d) $('#tahun').value = d.tahun;
    $('#mesej').replaceChildren(e.message + ' ', h('button', { type: 'button', class: 'kedua', onclick: () => muat(tahun) }, 'Cuba lagi'));
    $('#mesej').classList.add('ralat');
  }
}

// Simpan perubahan. Tahun dikunci supaya muatan lain tidak membaca data sebelum perubahan ini siap
async function ubah(action, data) {
  $('#tahun').disabled = true;
  try {
    const baharu = await admin(action, { tahun: d.tahun, ...data });
    ambilGiliran();
    if (token()) papar(baharu);
    return baharu;
  } finally {
    $('#tahun').disabled = false;
  }
}

function papar(data) {
  if (!d) isiTetapan(data);
  d = data;
  $('#kelab').textContent = d.tetapan.kelab;
  document.title = `Admin ${d.tetapan.kelab}`;
  $('#bil').textContent = d.menunggu.length ? `(${d.menunggu.length})` : '';
  $('#senarai-menunggu').replaceChildren(d.menunggu.length
    ? h('ul', { class: 'rekod' }, d.menunggu.map(b => barisBayaran(b, true)))
    : h('p', { class: 'kosong' }, d.guru.length
      ? 'Semua resit sudah disemak. Resit baharu akan muncul di sini dan dimaklumkan melalui emel.'
      : ['Belum ada guru dalam sistem. ', h('a', { href: '#tetapan' }, 'Tambah nama di Tetapan'), '.']));
  const akhir = d.tahun_kini + 1;
  $('#tahun').replaceChildren(...Array.from({ length: akhir - d.tahun_mula + 1 }, (_, i) => d.tahun_mula + i)
    .map(t => h('option', { value: t, selected: t === d.tahun }, String(t))));
  $('#kutipan').replaceChildren(
    h('p', {}, h('strong', {}, rm(d.terkutip)), ` disahkan bagi ${d.tahun}. ${rm(d.belum)} belum dikutip.`),
    h('progress', { max: d.terkutip + d.belum || 1, value: d.terkutip, 'aria-label': `Kutipan ${d.tahun}` }));
  paparJadual();
  mesej($('#mesej'), '');
}

// Berasingan daripada papar supaya input yang belum disimpan tidak ditimpa
function isiTetapan(d) {
  for (const k of MEDAN) $(`#s-${k}`).value = d.tetapan[k];
  $('#s-qr').value = '';
  $('#nota-yuran').textContent = `Perubahan yuran berkuat kuasa mulai ${Math.max(d.tahun_kini, d.tahun_mula)}. Tahun sebelumnya tidak berubah.`;
  $('#nota-qr').textContent = d.tetapan.ada_qr ? 'QR sudah ada. Pilih gambar baharu untuk menggantikannya.' : 'Belum ada QR. JPG atau PNG.';
}

function barisBayaran(b, denganNama) {
  return h('li', {},
    h('div', {},
      h('strong', {}, denganNama ? b.nama : rm(b.dibayar)),
      h('p', { class: 'nota' }, `${denganNama ? `${rm(b.dibayar)}, yuran ${b.tahun}, ` : ''}dihantar ${tarikh(b.masa)}${b.no_resit ? ', resit ' + b.no_resit : ''}`),
      b.sebab && h('p', { class: 'nota' }, `Sebab: ${b.sebab}`)),
    h('div', { class: 'hujung' },
      !denganNama && h('span', { class: `tanda ${b.status}` }, STATUS[b.status]),
      h('button', { type: 'button', class: denganNama ? '' : 'kedua', 'data-id': b.id, onclick: () => bukaResit(b) }, b.status === 'menunggu' ? 'Semak resit' : 'Lihat resit')));
}

function paparJadual() {
  const cari = $('#cari').value.trim().toLowerCase();
  const belum = $('#belum').checked;
  const g = d.guru.filter(x => x.nama.toLowerCase().includes(cari) && (!belum || (x.aktif && !x.lunas)));
  $('#jadual').hidden = !g.length;
  mesej($('#tiada'), g.length ? '' : d.guru.length ? 'Tiada nama yang sepadan dengan carian ini.' : 'Belum ada nama. Tambah guru dan AKP di Tetapan.');
  $('#jadual').replaceChildren(...g.map(x => h('li', {},
    h('button', { type: 'button', class: 'baris-guru', 'data-id': x.id, onclick: () => bukaGuru(x) },
      h('span', { class: 'nama' }, x.nama, h('small', {}, KUMPULAN[x.kumpulan] + (x.aktif ? '' : ', tidak aktif'))),
      h('span', { class: 'bayaran' }, h('span', {}, `${rm(x.disahkan)} daripada ${rm(x.yuran)}`), h('progress', { max: x.yuran, value: x.disahkan, 'aria-hidden': 'true' }), x.menunggu ? h('small', {}, `${rm(x.menunggu)} menunggu`) : null, x.lebihan ? h('small', {}, `Lebih ${rm(x.lebihan)}`) : null),
      h('span', { class: 'keadaan' }, x.lunas ? h('span', { class: 'cop' }, 'Lunas') : `Baki ${rm(x.belum)}`)))));
}

// ---------- Dialog ----------

function buka(tajuk, ...isi) {
  $('#d-tajuk').textContent = tajuk;
  $('#d-isi').replaceChildren(...isi.filter(Boolean));
  if (!$('#dialog').open) $('#dialog').showModal();
}

// Tutup dialog, sahkan hasilnya dan kembalikan fokus kepada baris yang sudah dilukis semula
function siap(teks, ...id) {
  $('#dialog').close();
  mesej($('#mesej'), teks);
  const s = $('#panel > section:not([hidden])');
  (id.map(i => s.querySelector(`[data-id="${i}"]`)).find(Boolean) || s.querySelector('button') || s.querySelector('h1')).focus();
}

function bukaGuru(g) {
  const bayaran = d.bayaran.filter(b => b.guru === g.id);
  const nama = h('input', { id: 'u-nama', value: g.nama, maxlength: 100, required: true });
  const aktif = h('input', { type: 'checkbox', checked: g.aktif });
  const kumpulan = h('select', { id: 'u-kumpulan' }, Object.entries(KUMPULAN).map(([k, v]) => h('option', { value: k, selected: k === g.kumpulan }, v)));
  const m = h('p', { class: 'mesej', role: 'status' });
  const simpan = h('button', { type: 'submit', class: 'kedua' }, 'Simpan perubahan');
  buka(g.nama,
    bayaran.length ? h('ul', { class: 'rekod' }, bayaran.map(b => barisBayaran(b, false))) : h('p', { class: 'kosong' }, `Belum ada bayaran bagi ${d.tahun}.`),
    h('form', { onsubmit: e => {
      e.preventDefault();
      kerja(simpan, 'Menyimpan…', m, async () => {
        await ubah('ubahGuru', { guru: g.id, nama: nama.value, aktif: aktif.checked, kumpulan: kumpulan.value });
        siap(`Perubahan bagi ${nama.value} sudah disimpan.`, g.id);
      });
    } },
    h('label', { for: 'u-nama' }, 'Nama'), nama,
    h('label', { for: 'u-kumpulan' }, 'Kumpulan'), kumpulan,
    h('label', { class: 'semak' }, aktif, ' Aktif (nama dipaparkan kepada guru)'), simpan, m));
}

async function bukaResit(b) {
  const gambar = h('div', { class: 'resit' }, h('p', { class: 'nota' }, 'Memuatkan resit…'));
  const m = h('p', { class: 'mesej', role: 'status' });
  const hantar = (butang, teks, hasil, action, data) => kerja(butang, teks, m, async () => {
    await ubah(action, { id: b.id, ...data });
    siap(`Bayaran ${rm(b.dibayar)} daripada ${b.nama} sudah ${hasil}.`, b.id, b.guru);
  });
  // Dikunci sehingga resit dimuatkan supaya bayaran tidak disahkan tanpa dilihat
  const sah = h('button', { type: 'button', disabled: true, onclick: () => hantar(sah, 'Mengesahkan…', 'disahkan', 'sahkan') }, `Sahkan ${rm(b.dibayar)}`);
  const sebab = h('input', { id: 'sebab', maxlength: 200, required: true });
  const tolak = h('button', { type: 'submit', class: 'bahaya' }, b.status === 'disahkan' ? 'Batalkan pengesahan' : 'Tolak bayaran');
  buka(b.nama,
    h('p', {}, `Yuran ${b.tahun}, `, h('strong', {}, rm(b.dibayar)), '. Pastikan jumlah pada resit sama.'),
    gambar,
    b.status === 'menunggu' && sah,
    b.status !== 'ditolak' && h('form', { class: 'tolak', onsubmit: e => { e.preventDefault(); hantar(tolak, 'Menolak…', 'ditolak', 'tolak', { sebab: sebab.value }); } },
      h('label', { for: 'sebab' }, 'Sebab jika ditolak (guru akan melihatnya)'), sebab, tolak),
    m);
  try {
    const { resit } = await admin('resit', { id: b.id });
    if (!gambar.isConnected) return;
    urlResit = urlFail(resit);
    const pautan = h('a', { href: urlResit, target: '_blank', rel: 'noopener' }, 'Buka resit dalam tab baharu');
    const pdf = resit.jenis === 'application/pdf';
    gambar.replaceChildren(...(pdf ? [] : [h('img', { src: urlResit, alt: `Resit bank ${b.nama}`, onload: () => { sah.disabled = false; } })]), pautan);
    if (pdf) sah.disabled = false;
  } catch (e) {
    gambar.replaceChildren(h('p', { class: 'ralat' }, e.message), h('button', { type: 'button', class: 'kedua', onclick: () => bukaResit(b) }, 'Muat semula resit'));
  }
}

$('#d-tutup').onclick = () => $('#dialog').close();
$('#dialog').onclose = () => {
  if ($('#dialog').open) return; // sudah dibuka semula sebelum peristiwa ini tiba
  if (urlResit) URL.revokeObjectURL(urlResit);
  urlResit = null;
  $('#d-isi').replaceChildren();
};

// ---------- Tetapan dan navigasi ----------

$('#borang-tetapan').onsubmit = e => {
  e.preventDefault();
  const f = e.target, m = f.querySelector('.mesej');
  kerja(f.querySelector('button'), 'Menyimpan…', m, async () => {
    const tetapan = Object.fromEntries(MEDAN.map(k => [k, $(`#s-${k}`).value]));
    const gambar = $('#s-qr').files[0];
    const qr = gambar && await sediaFail(gambar, { sisi: 1000, had: 1 });
    isiTetapan(await ubah('simpanTetapan', { tetapan, qr }));
    mesej(m, 'Tetapan sudah disimpan.');
  });
};
$('#borang-guru').onsubmit = e => {
  e.preventDefault();
  const f = e.target, m = f.querySelector('.mesej'), asal = d.guru.length;
  kerja(f.querySelector('button'), 'Menambah…', m, async () => {
    const { guru } = await ubah('tambahGuru', { nama: $('#g-nama').value, kumpulan: $('#g-kumpulan').value });
    $('#g-nama').value = '';
    mesej(m, `${guru.length - asal} nama ditambah.`);
  });
};
$('#cari').oninput = $('#belum').onchange = paparJadual;
$('#tahun').onchange = () => muat(Number($('#tahun').value));

function tukarBahagian() {
  const kini = ['#senarai', '#tetapan'].includes(location.hash) ? location.hash : '#menunggu';
  for (const a of document.querySelectorAll('#nav a')) {
    const ini = a.getAttribute('href') === kini;
    $(a.getAttribute('href')).hidden = !ini;
    if (ini) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  }
  document.querySelectorAll('#panel .mesej:not(.ralat)').forEach(m => mesej(m, ''));
  scrollTo(0, 0);
}
addEventListener('hashchange', tukarBahagian);
tukarBahagian();
if (token()) muat();

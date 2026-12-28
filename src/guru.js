import { api } from './api.js';
import { muatTurunResit } from './resit.js';
import { $, BULAN, STATUS, h, kerja, mesej, muatTurun, rm, sediaFail, senaraiBulan, tarikh, urlFail } from './util.js';

let info, kad, permintaan = 0;

async function mula() {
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
  $('#kadar').textContent = info.kadar > 0 ? `${rm(info.kadar)} sebulan` : 'Belum ditetapkan oleh admin';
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
  $('#kad').hidden = $('#tukar').hidden = false;
  $('#nama-guru').textContent = k.nama;
  $('#bulan').replaceChildren(...k.bulan.map((b, i) => {
    const boleh = b.status === '' || b.status === 'ditolak';
    return h('label', { class: `bulan ${b.status}` },
      h('input', { type: 'checkbox', value: i + 1, disabled: !boleh }),
      h('span', { class: 'bulan-nama' }, BULAN[i]),
      h('span', { class: b.status === 'disahkan' ? 'cop' : 'keadaan' }, STATUS[b.status]));
  }));
  $('#setahun').hidden = !k.bulan.some(b => b.status === '' || b.status === 'ditolak');
  $('#fail').value = '';
  kira();
  $('#sejarah').replaceChildren(k.sejarah.length
    ? h('ul', { class: 'rekod' }, k.sejarah.map(b => h('li', {},
      h('div', {},
        h('strong', {}, `${senaraiBulan(b.bulan)} ${b.tahun}`),
        h('p', { class: 'nota' }, `${rm(b.dibayar)}, dihantar ${tarikh(b.masa)}`),
        b.sebab && h('p', { class: 'ralat' }, `Sebab: ${b.sebab}`)),
      b.status === 'disahkan'
        ? h('button', { type: 'button', class: 'kedua', onclick: () => muatTurunResit(b, kad.nama, info.kelab) }, 'Muat turun resit')
        : h('span', { class: `tanda ${b.status}` }, STATUS[b.status]))))
    : h('p', { class: 'kosong' }, 'Belum ada bayaran. Tanda bulan pada kad untuk membuat bayaran pertama.'));
}

const ditanda = () => [...document.querySelectorAll('#bulan input:checked')].map(i => Number(i.value));

function kira() {
  const b = ditanda();
  const jumlah = b.length * info.kadar;
  $('#ringkasan').textContent = b.length ? `${b.length} bulan × ${rm(info.kadar)}` : 'Belum ada bulan ditanda';
  $('#jumlah').textContent = rm(jumlah);
  $('#dibayar').value = b.length ? jumlah.toFixed(2) : '';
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
$('#bulan').onchange = kira;
$('#setahun').onclick = () => {
  document.querySelectorAll('#bulan input:enabled').forEach(i => { i.checked = true; });
  kira();
};
$('#borang').onsubmit = e => {
  e.preventDefault();
  const m = $('#mesej-hantar');
  const bulan = ditanda();
  const dibayar = Number($('#dibayar').value);
  const fail = $('#fail').files[0];
  const kurang = !bulan.length ? ['Tanda sekurang-kurangnya satu bulan pada kad.', $('#bulan input:enabled')]
    : !(dibayar > 0) ? ['Isi jumlah yang telah dibayar.', $('#dibayar')]
      : !fail ? ['Pilih gambar atau PDF resit bank.', $('#fail')] : null;
  if (kurang) { mesej(m, kurang[0], true); kurang[1]?.focus(); return; }
  const { guru, tahun } = kad;
  const kunci = [$('#tukar'), $('#tahun')];
  kunci.forEach(x => { x.disabled = true; });
  kerja($('#hantar'), 'Menghantar resit…', m, async () => {
    const k = await api('bayar', { guru, tahun, bulan, dibayar, fail: await sediaFail(fail) });
    paparKad(guru, k);
    mesej(m, 'Resit sudah dihantar. Admin akan menyemaknya, dan cop Disahkan akan muncul pada kad.');
  }).finally(() => kunci.forEach(x => { x.disabled = false; }));
};
mula();

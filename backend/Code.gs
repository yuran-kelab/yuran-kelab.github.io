// Pelayan Yuran Kelab. Tampal dalam Extensions > Apps Script pada Google Sheet admin. Lihat README.md.

const LAMAN = 'https://yuran-kelab.github.io/';
const ZON = 'Asia/Kuala_Lumpur';
const LAJUR = {
  Guru: ['id', 'nama', 'aktif', 'kumpulan'],
  // Lajur baharu ditambah di hujung sahaja supaya data lama kekal betul
  Bayaran: ['id', 'masa', 'guru', 'tahun', 'dibayar', 'status', 'fail', 'sebab', 'disemak', 'no_resit'],
  Tetapan: ['kunci', 'nilai'],
};
const KUNCI_TETAPAN = ['kelab', 'bank', 'akaun', 'pemilik', 'emel'];
const YURAN_ASAL = { guru: 200, akp: 180 }; // RM setahun bagi setiap kumpulan
const HAD_FAIL = 5 * 1024 * 1024;
const HAD_GURU = 10; // hantaran seorang guru sehari
const HAD_SEMUA = 80; // hantaran semua guru sehari; akaun Gmail biasa boleh hantar 100 emel sehari
const HAD_CUBAAN = 5;
const SESI = 21600; // 6 jam, had maksimum CacheService

// ---------- Pemasangan ----------

// Jalankan sekali dari editor. Selamat dijalankan semula.
function setup() {
  const ss = SpreadsheetApp.getActive();
  Object.keys(LAJUR).forEach(nama => {
    const sh = ss.getSheetByName(nama) || ss.insertSheet(nama);
    // Teks, supaya Sheet tidak menukar tarikh atau membuang sifar di depan nombor akaun
    sh.getRange(1, 1, sh.getMaxRows(), LAJUR[nama].length).setNumberFormat('@');
    sh.getRange(1, 1, 1, LAJUR[nama].length).setValues([LAJUR[nama]]);
  });
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('ADMIN_EMEL')) props.setProperty('ADMIN_EMEL', Session.getEffectiveUser().getEmail().toLowerCase());
  if (!props.getProperty('FOLDER')) props.setProperty('FOLDER', DriveApp.createFolder('Yuran Kelab - Resit').getId());
  const t = tetapan_();
  const asal = { kelab: 'Kelab Guru dan Staf', emel: props.getProperty('ADMIN_EMEL'), mula: kini_('yyyy') };
  Object.keys(YURAN_ASAL).forEach(k => { asal['yuran_' + k + '_' + mulaTahun_(t.mula ? t : asal)] = YURAN_ASAL[k]; });
  Object.keys(asal).forEach(k => { if (!(k in t)) setTetapan_(k, asal[k]); });
}

// ---------- Sheet ----------

function helai_(nama) {
  const sh = SpreadsheetApp.getActive().getSheetByName(nama);
  if (!sh) throw new Error('Jalankan setup() dahulu');
  return sh;
}

function baca_(nama) {
  return helai_(nama).getDataRange().getValues().slice(1)
    .map((r, i) => LAJUR[nama].reduce((o, k, j) => { o[k] = String(r[j]); return o; }, { baris: i + 2 }))
    .filter(o => o[LAJUR[nama][0]] !== '');
}

function tulis_(nama, obj) {
  const sh = helai_(nama);
  const baris = obj.baris || sh.getLastRow() + 1;
  if (baris > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 200);
  sh.getRange(baris, 1, 1, LAJUR[nama].length).setNumberFormat('@')
    .setValues([LAJUR[nama].map(k => (obj[k] == null ? '' : String(obj[k])))]);
}

function tetapan_() {
  return baca_('Tetapan').reduce((o, r) => { o[r.kunci] = r.nilai; return o; }, {});
}

function setTetapan_(kunci, nilai) {
  const ada = baca_('Tetapan').find(r => r.kunci === kunci);
  tulis_('Tetapan', { baris: ada && ada.baris, kunci: kunci, nilai: nilai });
}

// ---------- Semakan input ----------

function kini_(format) {
  return Utilities.formatDate(new Date(), ZON, format || 'yyyy-MM-dd HH:mm');
}

function tolak_(mesej, kod) {
  const e = new Error(mesej);
  e.pengguna = true;
  e.kod = kod;
  return e;
}

// Buang aksara permulaan yang dibaca oleh Sheet sebagai formula
function teks_(v, had) {
  return String(v == null ? '' : v).replace(/\s+/g, ' ').replace(/^[\s=+\-@]+/, '').trim().slice(0, had || 120);
}

function bulat_(n) {
  return Math.round(n * 100) / 100;
}

function mulaTahun_(t) {
  return Number(t.mula.slice(0, 4));
}

function kumpulan_(v) {
  if (!Object.prototype.hasOwnProperty.call(YURAN_ASAL, v)) throw tolak_('Kumpulan tidak sah');
  return v;
}

function wang_(v) {
  const n = bulat_(Number(v));
  if (!isFinite(n) || n < 0 || n > 100000) throw tolak_('Jumlah tidak sah');
  return n;
}

function tahun_(v, t) {
  const n = Number(v);
  if (!Number.isInteger(n) || n < mulaTahun_(t) || n > Number(kini_('yyyy')) + 1) throw tolak_('Tahun tidak sah');
  return n;
}

function fail_(f, jenisSah, had) {
  if (!f || typeof f.data !== 'string' || !f.data) throw tolak_('Sila pilih fail');
  if (f.data.length > had * 1.4) throw tolak_('Fail terlalu besar. Had ialah ' + Math.floor(had / 1048576) + ' MB');
  let bait;
  try { bait = Utilities.base64Decode(f.data); } catch (e) { throw tolak_('Fail tidak sah'); }
  if (bait.length > had) throw tolak_('Fail terlalu besar. Had ialah ' + Math.floor(had / 1048576) + ' MB');
  // Jenis ditentukan daripada isi fail, bukan nama atau dakwaan pelayar
  const kepala = [0, 1, 2, 3].map(i => ('0' + (bait[i] & 255).toString(16)).slice(-2)).join('');
  const jenis = kepala.indexOf('ffd8ff') === 0 ? 'image/jpeg' : kepala === '89504e47' ? 'image/png' : kepala === '25504446' ? 'application/pdf' : '';
  if (jenisSah.indexOf(jenis) < 0) throw tolak_('Jenis fail tidak diterima');
  return { bait: bait, jenis: jenis };
}

function simpanFail_(f, nama) {
  const ext = { 'image/jpeg': '.jpg', 'image/png': '.png', 'application/pdf': '.pdf' }[f.jenis];
  const folder = DriveApp.getFolderById(PropertiesService.getScriptProperties().getProperty('FOLDER'));
  return folder.createFile(Utilities.newBlob(f.bait, f.jenis, nama + ext)).getId();
}

function bacaFail_(id) {
  const blob = DriveApp.getFileById(id).getBlob();
  return { jenis: blob.getContentType(), data: Utilities.base64Encode(blob.getBytes()) };
}

// ---------- Peraturan yuran ----------

// Yuran disimpan ikut tahun ia mula berkuat kuasa supaya perubahan tidak menjejaskan tahun lepas
function yuran_(t, kumpulan, tahun) {
  for (let y = tahun; y >= 2000; y--) {
    const v = t['yuran_' + kumpulan + '_' + y];
    if (v) return Number(v);
  }
  return 0;
}

function kira_(bayaran, g, tahun, t) {
  const jumlah = status => bulat_(bayaran.filter(b => b.guru === g.id && b.tahun === String(tahun) && b.status === status).reduce((j, b) => j + Number(b.dibayar), 0));
  const o = { yuran: yuran_(t, g.kumpulan || 'guru', tahun), disahkan: jumlah('disahkan'), menunggu: jumlah('menunggu') };
  o.baki = Math.max(0, bulat_(o.yuran - o.disahkan - o.menunggu)); // had bayaran baharu
  o.belum = Math.max(0, bulat_(o.yuran - o.disahkan)); // belum disahkan admin
  o.lebihan = Math.max(0, bulat_(o.disahkan - o.yuran)); // yuran diturunkan atau kumpulan ditukar selepas bayar
  o.lunas = !o.belum;
  return o;
}

function untukGuru_(b) {
  return {
    id: b.id, masa: b.masa, tahun: Number(b.tahun), dibayar: Number(b.dibayar), status: b.status,
    sebab: b.status === 'ditolak' ? b.sebab : '', disemak: b.disemak, no_resit: b.status === 'disahkan' ? b.no_resit : '',
  };
}

function guruAktif_(id) {
  const g = baca_('Guru').find(r => r.id === id && r.aktif === 'ya');
  if (!g) throw tolak_('Nama tidak ditemui');
  return g;
}

function had_(kunci, had, saat, mesej) {
  const cache = CacheService.getScriptCache();
  const n = Number(cache.get(kunci) || 0);
  if (n >= had) throw tolak_(mesej);
  cache.put(kunci, String(n + 1), saat);
}

// ---------- Tindakan awam ----------

function mula_() {
  const t = tetapan_();
  return {
    kelab: t.kelab, bank: t.bank || '', akaun: t.akaun || '', pemilik: t.pemilik || '', ada_qr: !!t.qr,
    tahun: Number(kini_('yyyy')), tahun_mula: mulaTahun_(t),
    guru: baca_('Guru').filter(g => g.aktif === 'ya').map(g => ({ id: g.id, nama: g.nama })).sort((a, b) => a.nama.localeCompare(b.nama)),
  };
}

function qr_() {
  const id = tetapan_().qr;
  if (!id) throw tolak_('Admin belum memuat naik QR');
  return { qr: bacaFail_(id) };
}

function kad_(b) {
  const t = tetapan_();
  const g = guruAktif_(b.guru);
  const tahun = tahun_(b.tahun, t);
  const semua = baca_('Bayaran').filter(r => r.guru === g.id && r.tahun === String(tahun));
  return Object.assign({ nama: g.nama, kumpulan: g.kumpulan || 'guru', tahun: tahun, bayaran: semua.map(untukGuru_) }, kira_(semua, g, tahun, t));
}

function bayar_(b) {
  const t = tetapan_();
  const g = guruAktif_(b.guru);
  const tahun = tahun_(b.tahun, t);
  if (!/^[0-9a-f-]{36}$/.test(b.id)) throw tolak_('Permintaan tidak sah');
  const semua = baca_('Bayaran');
  const ada = semua.find(x => x.id === b.id);
  // Telefon menghantar semula ID sama jika jawapan pertama hilang; jangan rekod dua kali
  if (ada && ada.guru === g.id) return kad_({ guru: g.id, tahun: Number(ada.tahun) });
  if (ada) throw tolak_('Permintaan tidak sah');
  const dibayar = wang_(b.dibayar);
  if (dibayar <= 0) throw tolak_('Sila isi jumlah yang dibayar');
  const kira = kira_(semua, g, tahun, t);
  if (dibayar > kira.baki) throw tolak_(kira.baki ? 'Jumlah melebihi baki yuran RM' + kira.baki.toFixed(2) : 'Tiada baki yuran bagi ' + tahun, 'lebih');
  const f = fail_(b.fail, ['image/jpeg', 'image/png', 'application/pdf'], HAD_FAIL);
  const hari = kini_('yyyy-MM-dd');
  had_('h:' + hari + ':' + g.id, HAD_GURU, SESI, 'Terlalu banyak hantaran hari ini. Hubungi admin');
  had_('h:' + hari, HAD_SEMUA, SESI, 'Sistem menerima terlalu banyak hantaran hari ini. Cuba lagi esok');
  const r = { id: b.id, masa: kini_(), guru: g.id, tahun: tahun, dibayar: dibayar, status: 'menunggu' };
  r.fail = simpanFail_(f, tahun + ' ' + g.nama + ' ' + r.id.slice(0, 8));
  tulis_('Bayaran', r);
  try {
    MailApp.sendEmail({
      to: t.emel, subject: 'Resit yuran baharu: ' + g.nama, name: t.kelab,
      body: g.nama + ' telah memuat naik resit yuran ' + tahun + '.\n\nJumlah dibayar: RM' + dibayar.toFixed(2) +
        '\nBaki selepas bayaran ini: RM' + bulat_(kira.baki - dibayar).toFixed(2) + ' daripada RM' + kira.yuran.toFixed(2) +
        '\n\nSemak dan sahkan: ' + LAMAN + 'admin.html',
    });
  } catch (e) {
    console.error('Emel gagal: ' + e); // rekod sudah selamat dan muncul dalam senarai menunggu
  }
  return kad_({ guru: g.id, tahun: tahun });
}

// ---------- Log masuk admin ----------

// shortcut: satu pusingan HMAC kerana Apps Script tiada bcrypt; hash berada dalam Script Properties sahaja, tukar jika hash pernah disimpan di tempat lain
function hash_(kata, garam) {
  return Utilities.base64Encode(Utilities.computeHmacSha256Signature(String(kata), garam));
}

function sesiBaharu_() {
  const token = Utilities.getUuid() + Utilities.getUuid();
  const v = PropertiesService.getScriptProperties().getProperty('ADMIN_HASH');
  CacheService.getScriptCache().put('sesi:' + token, v, SESI);
  return { token: token };
}

function semakAdmin_(token) {
  const v = typeof token === 'string' && token.length > 60 && CacheService.getScriptCache().get('sesi:' + token);
  // Sesi terikat pada hash: tukar kata laluan membatalkan semua sesi lama
  if (!v || v !== PropertiesService.getScriptProperties().getProperty('ADMIN_HASH')) throw tolak_('Sesi tamat. Sila log masuk semula', 'sesi');
}

function login_(b) {
  const p = PropertiesService.getScriptProperties();
  had_('login', HAD_CUBAAN, 900, 'Terlalu banyak cubaan. Cuba lagi selepas 15 minit');
  const hash = p.getProperty('ADMIN_HASH');
  if (!hash || String(b.emel).trim().toLowerCase() !== p.getProperty('ADMIN_EMEL') || hash_(b.kata, p.getProperty('ADMIN_GARAM')) !== hash) {
    throw tolak_('Emel atau kata laluan salah');
  }
  CacheService.getScriptCache().remove('login');
  return sesiBaharu_();
}

function mintaKod_(b) {
  const emel = PropertiesService.getScriptProperties().getProperty('ADMIN_EMEL');
  if (String(b.emel).trim().toLowerCase() === emel) {
    had_('kod:minta', 5, 3600, 'Terlalu banyak permintaan kod. Cuba lagi selepas sejam');
    const garam = Utilities.getUuid() + Utilities.getUuid();
    const kod = String(parseInt(garam.replace(/-/g, '').slice(0, 12), 16) % 1000000).padStart(6, '0');
    const cache = CacheService.getScriptCache();
    cache.put('kod', kod, 900);
    cache.remove('kod:cuba');
    MailApp.sendEmail({
      to: emel, subject: 'Kod kata laluan admin Yuran Kelab',
      body: 'Kod anda: ' + kod + '\n\nKod ini sah selama 15 minit. Abaikan emel ini jika anda tidak memintanya.',
    });
  }
  return {}; // jawapan sama supaya emel admin tidak boleh diteka
}

function setKata_(b) {
  const cache = CacheService.getScriptCache();
  if (String(b.kata || '').length < 10) throw tolak_('Kata laluan mesti sekurang-kurangnya 10 aksara');
  had_('kod:cuba', HAD_CUBAAN, 900, 'Terlalu banyak cubaan. Minta kod baharu');
  const kod = cache.get('kod');
  const p = PropertiesService.getScriptProperties();
  if (!kod || String(b.kod).trim() !== kod || String(b.emel).trim().toLowerCase() !== p.getProperty('ADMIN_EMEL')) throw tolak_('Kod salah atau sudah tamat');
  cache.remove('kod');
  cache.remove('login');
  const garam = Utilities.getUuid() + Utilities.getUuid();
  p.setProperty('ADMIN_GARAM', garam);
  p.setProperty('ADMIN_HASH', hash_(b.kata, garam));
  return sesiBaharu_();
}

// ---------- Tindakan admin ----------

function data_(b) {
  const t = tetapan_();
  const tahun = tahun_(b.tahun || Math.max(Number(kini_('yyyy')), mulaTahun_(t)), t);
  const guru = baca_('Guru');
  const semua = baca_('Bayaran');
  const nama = guru.reduce((o, g) => { o[g.id] = g.nama; return o; }, {});
  const papar = r => Object.assign(untukGuru_(r), { guru: r.guru, nama: nama[r.guru] || '(tiada dalam senarai)' });
  const senarai = guru.map(g => Object.assign({ id: g.id, nama: g.nama, aktif: g.aktif === 'ya', kumpulan: g.kumpulan || 'guru' }, kira_(semua, g, tahun, t)))
    .sort((a, c) => a.nama.localeCompare(c.nama));
  return {
    tahun: tahun, tahun_kini: Number(kini_('yyyy')), tahun_mula: mulaTahun_(t), guru: senarai,
    menunggu: semua.filter(r => r.status === 'menunggu').map(papar),
    bayaran: semua.filter(r => r.tahun === String(tahun)).map(papar).reverse(),
    terkutip: bulat_(semua.filter(r => r.status === 'disahkan' && r.tahun === String(tahun)).reduce((j, r) => j + Number(r.dibayar), 0)),
    belum: bulat_(senarai.filter(g => g.aktif).reduce((j, g) => j + g.belum, 0)),
    tetapan: Object.assign(KUNCI_TETAPAN.reduce((o, k) => { o[k] = t[k] || ''; return o; }, {}), {
      ada_qr: !!t.qr, mula: mulaTahun_(t),
      yuran_guru: yuran_(t, 'guru', tahunYuran_(mulaTahun_(t))), yuran_akp: yuran_(t, 'akp', tahunYuran_(mulaTahun_(t))),
    }),
  };
}

// Tahun yang terkesan apabila admin mengubah yuran
function tahunYuran_(mula) {
  return Math.max(Number(kini_('yyyy')), mula);
}

function cariBayaran_(id) {
  const r = baca_('Bayaran').find(x => x.id === id);
  if (!r) throw tolak_('Bayaran tidak ditemui');
  return r;
}

function resit_(b) {
  return { resit: bacaFail_(cariBayaran_(b.id).fail) };
}

function sahkan_(b) {
  const r = cariBayaran_(b.id);
  if (r.status !== 'menunggu') throw tolak_('Bayaran ini sudah disemak');
  const awal = 'Y' + kini_('yyyy') + '-';
  const akhir = baca_('Bayaran').reduce((n, x) => (x.no_resit.indexOf(awal) === 0 ? Math.max(n, Number(x.no_resit.slice(awal.length))) : n), 0);
  r.no_resit = awal + String(akhir + 1).padStart(4, '0');
  r.status = 'disahkan';
  r.disemak = kini_();
  tulis_('Bayaran', r);
  return data_(b);
}

function tolakBayaran_(b) {
  const r = cariBayaran_(b.id);
  if (r.status === 'ditolak') throw tolak_('Bayaran ini sudah ditolak');
  r.sebab = teks_(b.sebab, 200);
  if (!r.sebab) throw tolak_('Sila isi sebab');
  r.status = 'ditolak';
  r.disemak = kini_();
  tulis_('Bayaran', r); // no_resit dikekalkan supaya nombor itu tidak digunakan semula
  return data_(b);
}

function tambahGuru_(b) {
  const kumpulan = kumpulan_(b.kumpulan);
  const ada = baca_('Guru').map(g => g.nama.toLowerCase());
  const baharu = String(b.nama || '').split('\n').map(n => teks_(n, 100)).filter(n => {
    const k = n.toLowerCase();
    return n && ada.indexOf(k) < 0 && ada.push(k);
  });
  if (!baharu.length) throw tolak_('Tiada nama baharu untuk ditambah');
  if (baharu.length > 300) throw tolak_('Had ialah 300 nama sekali tambah');
  const sh = helai_('Guru');
  const baris = sh.getLastRow() + 1;
  if (baris + baharu.length > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), baharu.length);
  sh.getRange(baris, 1, baharu.length, 4).setNumberFormat('@').setValues(baharu.map(n => [Utilities.getUuid().slice(0, 8), n, 'ya', kumpulan]));
  return data_(b);
}

function ubahGuru_(b) {
  const semua = baca_('Guru');
  const g = semua.find(r => r.id === b.guru);
  const nama = teks_(b.nama, 100);
  if (!g || !nama) throw tolak_('Nama tidak sah');
  if (semua.some(r => r.id !== g.id && r.nama.toLowerCase() === nama.toLowerCase())) throw tolak_('Nama itu sudah ada');
  g.nama = nama;
  g.aktif = b.aktif ? 'ya' : 'tidak';
  g.kumpulan = kumpulan_(b.kumpulan);
  tulis_('Guru', g);
  return data_(b);
}

function simpanTetapan_(b) {
  const v = b.tetapan || {};
  const baharu = {
    kelab: teks_(v.kelab), bank: teks_(v.bank), akaun: teks_(v.akaun, 40), pemilik: teks_(v.pemilik),
    emel: String(v.emel || '').trim(), mula: String(v.mula || ''),
  };
  const yuran = { guru: wang_(v.yuran_guru), akp: wang_(v.yuran_akp) };
  if (!yuran.guru || !yuran.akp) throw tolak_('Sila isi yuran setahun');
  if (!baharu.kelab) throw tolak_('Sila isi nama kelab');
  if (!/^[^\s@,;=+][^\s@,;]*@[^\s@,;]+\.[^\s@,;]+$/.test(baharu.emel)) throw tolak_('Emel tidak sah');
  if (!/^20\d{2}$/.test(baharu.mula) || Number(baharu.mula) > Number(kini_('yyyy')) + 1) throw tolak_('Tahun mula tidak sah');
  const f = b.qr ? fail_(b.qr, ['image/jpeg', 'image/png'], 1024 * 1024) : null;
  Object.keys(baharu).forEach(k => setTetapan_(k, baharu[k]));
  Object.keys(yuran).forEach(k => setTetapan_('yuran_' + k + '_' + tahunYuran_(Number(baharu.mula)), yuran[k]));
  if (f) setTetapan_('qr', simpanFail_(f, 'QR ' + kini_('yyyy-MM-dd HHmm')));
  return data_({ tahun: tahunYuran_(Number(baharu.mula)) });
}

function keluar_(b) {
  CacheService.getScriptCache().remove('sesi:' + b.token);
  return {};
}

// ---------- Web app ----------

const BACA = { mula: mula_, qr: qr_, kad: kad_ };
const TULIS = { bayar: bayar_, login: login_, mintaKod: mintaKod_, setKata: setKata_ };
const ADMIN_BACA = { data: data_, resit: resit_, keluar: keluar_ };
const ADMIN_TULIS = { sahkan: sahkan_, tolak: tolakBayaran_, tambahGuru: tambahGuru_, ubahGuru: ubahGuru_, simpanTetapan: simpanTetapan_ };

function doGet() {
  return jawab_({ ok: true });
}

function doPost(e) {
  let kunci;
  try {
    const b = JSON.parse(e.postData.contents);
    const punya = o => Object.prototype.hasOwnProperty.call(o, b.action) && o[b.action];
    const admin = punya(ADMIN_BACA) || punya(ADMIN_TULIS);
    const fn = admin || punya(BACA) || punya(TULIS);
    if (!fn) throw tolak_('Tindakan tidak dikenali');
    if (admin) semakAdmin_(b.token);
    if (punya(TULIS) || punya(ADMIN_TULIS)) {
      const l = LockService.getScriptLock();
      if (!l.tryLock(30000)) throw tolak_('Sistem sibuk. Cuba lagi');
      kunci = l;
    }
    return jawab_(Object.assign({ ok: true }, fn(b)));
  } catch (err) {
    if (!err.pengguna) console.error(err.stack || err);
    return jawab_({ ok: false, ralat: err.pengguna ? err.message : 'Ralat pelayan. Cuba lagi', kod: err.kod });
  } finally {
    if (kunci) {
      SpreadsheetApp.flush();
      kunci.releaseLock();
    }
  }
}

function jawab_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

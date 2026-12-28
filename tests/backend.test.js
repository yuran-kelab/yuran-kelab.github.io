import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { muatBackend, logMasukAdmin, PNG } from './mockGas.js';

const fail = { data: PNG };
function sedia() {
  const jam = { kini: '2027-03-15T04:00:00Z' };
  const be = muatBackend(() => new Date(jam.kini));
  const token = logMasukAdmin(be);
  const tetapan = { kelab: 'Kelab Ujian', yuran_guru: 200, yuran_akp: 180, bank: 'Bank Ujian', akaun: '00123', pemilik: 'Kelab', emel: 'a@b.test', mula: '2027' };
  assert.equal(be.post({ action: 'simpanTetapan', token, tetapan }).ok, true);
  be.post({ action: 'tambahGuru', token, kumpulan: 'guru', nama: 'Guru A\nguru a\n' });
  const d = be.post({ action: 'tambahGuru', token, kumpulan: 'akp', nama: 'Staf B\nGuru A' });
  assert.equal(d.guru.length, 2);
  const [a, b] = d.guru;
  return { be, token, a, b, tetapan, jam, bayar: x => be.post({ action: 'bayar', id: randomUUID(), guru: a.id, tahun: 2027, dibayar: 50, fail, ...x }) };
}

test('F-01 AC-1/AC-2: yuran ikut kumpulan dan bayaran ansuran mengurangkan baki', () => {
  const { bayar, b } = sedia();
  assert.deepEqual((({ yuran, menunggu, disahkan, baki }) => ({ yuran, menunggu, disahkan, baki }))(bayar()), { yuran: 200, menunggu: 50, disahkan: 0, baki: 150 });
  assert.equal(bayar({ dibayar: 33.35 }).baki, 116.65);
  assert.equal(bayar({ guru: b.id, dibayar: 180 }).baki, 0);
});

test('F-01 AC-3: jumlah tidak boleh melebihi baki, termasuk bayaran yang menunggu', () => {
  const { be, bayar, b } = sedia();
  assert.equal(bayar({ guru: b.id, dibayar: 180.01 }).kod, 'lebih');
  assert.equal(bayar({ dibayar: 150 }).ok, true);
  assert.equal(bayar({ dibayar: 50.01 }).kod, 'lebih');
  assert.equal(bayar({ dibayar: 50 }).baki, 0);
  assert.equal(bayar({ dibayar: 1 }).kod, 'lebih');
  assert.equal(be.helaian.Bayaran.d.length, 3);
});

test('F-01 AC-9: hantaran semula dengan ID sama tidak direkod dua kali', () => {
  const { be, bayar, b } = sedia();
  const id = randomUUID();
  bayar({ id });
  assert.equal(bayar({ id }).menunggu, 50);
  assert.equal(bayar({ id, guru: b.id }).ok, false);
  assert.equal(be.helaian.Bayaran.d.length, 2);
});

test('F-01 AC-5: input dan fail tidak sah ditolak tanpa meninggalkan rekod', () => {
  const { be, bayar } = sedia();
  const html = Buffer.from('<html>').toString('base64');
  for (const x of [{ fail: { data: html } }, { fail: null }, { fail: { data: 'A'.repeat(8e6) } }, { id: 'x' }, { id: undefined },
    { dibayar: 0 }, { dibayar: 'x' }, { dibayar: -5 }, { dibayar: 0.001 }, { tahun: 2030 }, { tahun: 2026 }, { guru: 'tiada' }]) {
    assert.equal(bayar(x).ok, false, JSON.stringify(x)?.slice(0, 60));
  }
  assert.equal(be.helaian.Bayaran.d.length, 1);
  assert.equal(Object.keys(be.fail).length, 0);
});

test('F-01 AC-6: emel dihantar, dan kegagalan emel tidak membatalkan rekod', () => {
  const { be, bayar } = sedia();
  bayar();
  assert.match(be.emel.at(-1).body, /RM50\.00\nBaki selepas bayaran ini: RM150\.00 daripada RM200\.00/);
  be.keadaan.emelRosak = true;
  assert.equal(bayar().ok, true);
});

test('F-01 D-3: had hantaran sehari bagi seorang guru', () => {
  const { bayar } = sedia();
  for (let i = 0; i < 10; i++) assert.equal(bayar({ dibayar: 1 }).ok, true);
  assert.match(bayar({ dibayar: 1 }).ralat, /Terlalu banyak/);
});

test('F-02 AC-1: semua tindakan admin ditolak tanpa sesi sah', () => {
  const { be, token } = sedia();
  for (const action of ['data', 'resit', 'keluar', 'sahkan', 'tolak', 'tambahGuru', 'ubahGuru', 'simpanTetapan']) {
    for (const t of [undefined, '', 'x'.repeat(72), { a: 1 }]) assert.equal(be.post({ action, token: t }).kod, 'sesi', action);
  }
  assert.equal(be.post({ action: 'constructor' }).ok, false);
  be.post({ action: 'keluar', token });
  assert.equal(be.post({ action: 'data', token }).kod, 'sesi');
});

test('F-02 AC-1: guru tidak menerima ID fail resit atau data admin', () => {
  const { be, bayar } = sedia();
  const s = JSON.stringify([bayar(), be.post({ action: 'mula' })]);
  assert.equal(s.includes(Object.keys(be.fail)[0]), false);
  assert.equal(s.includes('a@b.test'), false);
});

test('F-02 AC-2: lima cubaan salah mengunci log masuk', () => {
  const { be } = sedia();
  const login = kata => be.post({ action: 'login', emel: 'admin@contoh.test', kata });
  assert.equal(login('kata-ujian-123').ok, true);
  for (let i = 0; i < 5; i++) assert.equal(login('salah').ok, false);
  assert.match(login('kata-ujian-123').ralat, /15 minit/);
});

test('F-02 AC-3: kod sekali guna, dan tukar kata laluan membatalkan sesi lama', () => {
  const { be, token } = sedia();
  const n = be.emel.length;
  be.post({ action: 'mintaKod', emel: 'lain@contoh.test' });
  assert.equal(be.emel.length, n);
  be.post({ action: 'mintaKod', emel: 'admin@contoh.test' });
  const kod = be.emel.at(-1).body.match(/\d{6}/)[0];
  const set = k => be.post({ action: 'setKata', emel: 'admin@contoh.test', kod: k, kata: 'kata-baharu-456' });
  assert.equal(set(kod === '000000' ? '111111' : '000000').ok, false);
  assert.equal(set(kod).ok, true);
  assert.equal(set(kod).ok, false);
  assert.equal(be.post({ action: 'data', token }).kod, 'sesi');
});

test('F-02 AC-4/AC-6/AC-7: sahkan, tolak dan nombor resit unik', () => {
  const { be, token, bayar } = sedia();
  bayar({ dibayar: 150 });
  bayar({ dibayar: 50 });
  const [x, y] = be.post({ action: 'data', token }).menunggu;
  assert.equal(be.post({ action: 'resit', token, id: x.id }).resit.data, PNG);
  be.post({ action: 'sahkan', token, id: x.id });
  assert.equal(be.post({ action: 'sahkan', token, id: x.id }).ok, false);
  assert.equal(be.post({ action: 'tolak', token, id: x.id, sebab: ' ' }).ok, false);
  be.post({ action: 'tolak', token, id: x.id, sebab: '=Salah akaun' });
  const d = be.post({ action: 'sahkan', token, id: y.id });
  assert.equal(d.bayaran.find(b => b.id === y.id).no_resit, 'Y2027-0002');
  assert.equal(d.bayaran.find(b => b.id === x.id).sebab, 'Salah akaun');
  assert.equal(bayar({ dibayar: 150 }).baki, 0); // penolakan mengembalikan baki
});

test('F-03 AC-1: terkutip dan belum dikutip', () => {
  const { be, token, bayar, b } = sedia();
  bayar();
  const id = be.post({ action: 'data', token }).menunggu[0].id;
  let d = be.post({ action: 'data', token });
  assert.deepEqual([d.terkutip, d.belum], [0, 380]);
  d = be.post({ action: 'sahkan', token, id });
  assert.deepEqual([d.terkutip, d.belum], [50, 330]);
  assert.equal(d.tetapan.akaun, '00123');
  d = be.post({ action: 'ubahGuru', token, guru: b.id, nama: 'Staf B', aktif: false, kumpulan: 'akp' });
  assert.equal(d.belum, 150);
  assert.equal(be.post({ action: 'mula' }).guru.length, 1);
});

test('F-03 AC-4: yuran baharu tidak mengubah tahun lepas', () => {
  const { be, token, tetapan, a, jam } = sedia();
  jam.kini = '2028-02-01T04:00:00Z';
  be.post({ action: 'simpanTetapan', token, tetapan: { ...tetapan, yuran_guru: 250 } });
  const yuran = tahun => be.post({ action: 'kad', guru: a.id, tahun }).yuran;
  assert.deepEqual([yuran(2027), yuran(2028), yuran(2029)], [200, 250, 250]);
});

test('F-03 AC-2: tukar kumpulan menukar yuran, kumpulan palsu ditolak', () => {
  const { be, token, a } = sedia();
  const ubah = kumpulan => be.post({ action: 'ubahGuru', token, guru: a.id, nama: 'Guru A', aktif: true, kumpulan });
  assert.equal(ubah('akp').guru[0].yuran, 180);
  assert.equal(ubah('constructor').ok, false);
});

test('setup selamat dijalankan semula', () => {
  const { be } = sedia();
  be.setup();
  assert.equal(be.post({ action: 'mula' }).kelab, 'Kelab Ujian');
  const baharu = muatBackend(() => new Date('2026-12-29T04:00:00Z'));
  assert.deepEqual(baharu.helaian.Tetapan.d.filter(x => x[0].startsWith('yuran')), [['yuran_guru_2026', '200'], ['yuran_akp_2026', '180']]);
});

test('F-01: baki tidak negatif apabila yuran berkurang selepas bayaran disahkan', () => {
  const { be, token, a, bayar } = sedia();
  bayar({ dibayar: 200 });
  be.post({ action: 'sahkan', token, id: be.post({ action: 'data', token }).menunggu[0].id });
  const d = be.post({ action: 'ubahGuru', token, guru: a.id, nama: a.nama, aktif: true, kumpulan: 'akp', tahun: 2027 });
  for (const k of [be.post({ action: 'kad', guru: a.id, tahun: 2027 }), d.guru.find(g => g.id === a.id)]) {
    assert.deepEqual([k.belum, k.baki, k.lebihan, k.lunas], [0, 0, 20, true]);
  }
});

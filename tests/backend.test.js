import { test } from 'node:test';
import assert from 'node:assert/strict';
import { muatBackend, logMasukAdmin, PNG } from './mockGas.js';

const fail = { data: PNG };
function sedia() {
  const be = muatBackend(() => new Date('2027-03-15T04:00:00Z'));
  const token = logMasukAdmin(be);
  const tetapan = { kelab: 'Kelab Ujian', kadar: 10, bank: 'Bank Ujian', akaun: '00123', pemilik: 'Kelab', emel: 'a@b.test', mula: '2027-01' };
  assert.equal(be.post({ action: 'simpanTetapan', token, tetapan }).ok, true);
  const d = be.post({ action: 'tambahGuru', token, nama: 'Guru A\nGuru B\nguru a\n' });
  assert.equal(d.guru.length, 2);
  const [a, b] = d.guru;
  return { be, token, a, b, tetapan, bayar: x => be.post({ action: 'bayar', guru: a.id, tahun: 2027, bulan: [1, 2], dibayar: 20, fail, ...x }) };
}

test('F-01 AC-1/AC-2: pelayan mengira jumlah dan bulan jadi menunggu', () => {
  const { be, bayar } = sedia();
  const r = bayar({ sepatutnya: 1 });
  assert.deepEqual(r.bulan.slice(0, 3).map(b => b.status), ['menunggu', 'menunggu', '']);
  assert.equal(be.helaian.Bayaran.d[1][6], '20');
});

test('F-01 AC-3: bulan yang sudah dihantar atau disahkan ditolak', () => {
  const { be, token, bayar } = sedia();
  bayar();
  assert.equal(bayar({ bulan: [2, 3] }).kod, 'berganda');
  const id = be.post({ action: 'data', token }).menunggu[0].id;
  be.post({ action: 'sahkan', token, id });
  assert.equal(bayar({ bulan: [1] }).ok, false);
  assert.equal(be.helaian.Bayaran.d.length, 2);
});

test('F-01 AC-5: input dan fail tidak sah ditolak tanpa meninggalkan rekod', () => {
  const { be, bayar } = sedia();
  const html = Buffer.from('<html>').toString('base64');
  for (const x of [{ fail: { data: html } }, { fail: null }, { fail: { data: 'A'.repeat(8e6) } }, { bulan: [] }, { bulan: [13] }, { bulan: [1.5] },
    { bulan: '1' }, { dibayar: 0 }, { dibayar: 'x' }, { dibayar: -5 }, { tahun: 2030 }, { tahun: 2026 }, { guru: 'tiada' }]) {
    assert.equal(bayar(x).ok, false, JSON.stringify(x).slice(0, 60));
  }
  assert.equal(be.helaian.Bayaran.d.length, 1);
  assert.equal(Object.keys(be.fail).length, 0);
});

test('F-01 AC-6: emel dihantar, dan kegagalan emel tidak membatalkan rekod', () => {
  const { be, bayar } = sedia();
  bayar({ bulan: [1], dibayar: 5 });
  assert.match(be.emel.at(-1).body, /RM5\.00 \(sepatutnya RM10\.00\)/);
  be.keadaan.emelRosak = true;
  assert.equal(bayar({ bulan: [2] }).ok, true);
});

test('F-01 D-3: had hantaran sehari bagi seorang guru', () => {
  const { be, token, bayar } = sedia();
  for (let i = 0; i < 10; i++) {
    assert.equal(bayar({ bulan: [1] }).ok, true);
    const id = be.post({ action: 'data', token }).menunggu[0].id;
    be.post({ action: 'tolak', token, id, sebab: 'ujian' });
  }
  assert.equal(bayar({ bulan: [1] }).ok, false);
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
  bayar({ bulan: [1] });
  bayar({ bulan: [2] });
  const [x, y] = be.post({ action: 'data', token }).menunggu;
  assert.equal(be.post({ action: 'resit', token, id: x.id }).resit.data, PNG);
  be.post({ action: 'sahkan', token, id: x.id });
  assert.equal(be.post({ action: 'sahkan', token, id: x.id }).ok, false);
  assert.equal(be.post({ action: 'tolak', token, id: x.id, sebab: ' ' }).ok, false);
  be.post({ action: 'tolak', token, id: x.id, sebab: '=Salah akaun' });
  const d = be.post({ action: 'sahkan', token, id: y.id });
  assert.equal(d.bayaran.find(b => b.id === y.id).no_resit, 'Y2027-0002');
  assert.equal(d.bayaran.find(b => b.id === x.id).sebab, 'Salah akaun');
  assert.equal(bayar({ bulan: [1] }).bulan[0].status, 'menunggu');
});

test('F-03 AC-1/AC-4: terkutip, tertunggak dan kadar lama', () => {
  const { be, token, bayar, tetapan, b } = sedia();
  bayar();
  const id = be.post({ action: 'data', token }).menunggu[0].id;
  let d = be.post({ action: 'sahkan', token, id });
  assert.equal(d.terkutip, 20);
  assert.equal(d.tertunggak, 40); // Guru A: Mac. Guru B: Januari hingga Mac
  d = be.post({ action: 'simpanTetapan', token, tetapan: { ...tetapan, kadar: 15 } });
  assert.equal(d.terkutip, 20);
  assert.equal(d.bayaran[0].sepatutnya, 20);
  assert.equal(d.tetapan.akaun, '00123');
  d = be.post({ action: 'ubahGuru', token, guru: b.id, nama: 'Guru B', aktif: false });
  assert.equal(d.tertunggak, 15);
  assert.equal(be.post({ action: 'mula' }).guru.length, 1);
});

test('F-03 D-1: bulan sebelum kutipan bermula tidak dikenakan', () => {
  const { be, token, bayar, tetapan } = sedia();
  be.post({ action: 'simpanTetapan', token, tetapan: { ...tetapan, mula: '2027-03' } });
  assert.equal(bayar({ bulan: [2] }).ok, false);
  assert.equal(bayar({ bulan: [3], dibayar: 10 }).bulan[0].status, 'tiada');
});

test('setup selamat dijalankan semula', () => {
  const { be } = sedia();
  be.setup();
  assert.equal(be.post({ action: 'mula' }).kelab, 'Kelab Ujian');
});

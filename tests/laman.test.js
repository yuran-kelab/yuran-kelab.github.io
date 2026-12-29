import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { giliran, ringkasMula } from '../src/util.js';

test('giliran: hanya permintaan terakhir masih sah', () => {
  const ambil = giliran();
  const lama = ambil();
  const baharu = ambil();
  assert.deepEqual([lama(), baharu()], [false, true]);
});

test('F-01: akaun bank dan QR tidak disimpan pada telefon', () => {
  const info = { ok: true, kelab: 'K', bank: 'B', akaun: '1', pemilik: 'P', ada_qr: true, tahun: 2026, tahun_mula: 2027, guru: [{ id: 'a', nama: 'A' }] };
  assert.deepEqual(ringkasMula(info), { kelab: 'K', tahun: 2026, tahun_mula: 2027, guru: info.guru });
});

// Versi berbeza membuat pelayar mencampurkan fail lama dan baharu daripada cache
test('semua fail laman memakai versi ?v= yang sama', () => {
  const versi = ['index.html', 'admin.html', 'src/guru.js', 'src/admin.js', 'src/resit.js'].flatMap(f => {
    const rujukan = [...readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').matchAll(/(?:assets\/style\.css|\.js)(\?v=\d+)?["']/g)];
    assert.ok(rujukan.length, f);
    return rujukan.map(m => m[1]);
  });
  assert.equal(new Set(versi).size, 1);
  assert.ok(versi[0]);
});

test('manifest PWA: dibenarkan oleh CSP, laman mula dan ikon wujud pada saiz sebenar', () => {
  const baca = f => readFileSync(new URL(`../${f}`, import.meta.url));
  for (const [html, mula] of [['index.html', './'], ['admin.html', 'admin.html']]) {
    const isi = baca(html).toString();
    assert.match(isi, /manifest-src 'self'/);
    const m = JSON.parse(baca(isi.match(/rel="manifest" href="([^"]+)"/)[1]));
    assert.equal(m.start_url, mula);
    assert.equal(m.display, 'standalone');
    for (const i of m.icons) {
      const png = baca(i.src);
      assert.equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, i.sizes);
    }
  }
});

test('F-01 AC-10: preview pautan guna alamat penuh dan gambar bawah 300 KB', () => {
  const isi = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const og = k => isi.match(new RegExp(`property="og:${k}" content="([^"]+)"`))?.[1];
  assert.ok(og('title') && og('description'));
  assert.ok(og('image').startsWith(og('url')));
  const gambar = readFileSync(new URL(`../${og('image').slice(og('url').length)}`, import.meta.url));
  assert.ok(gambar.length < 300 * 1024); // gambar besar tidak dipaparkan oleh WhatsApp
});

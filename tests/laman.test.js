import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { giliran } from '../src/util.js';

test('giliran: hanya permintaan terakhir masih sah', () => {
  const ambil = giliran();
  const lama = ambil();
  const baharu = ambil();
  assert.deepEqual([lama(), baharu()], [false, true]);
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

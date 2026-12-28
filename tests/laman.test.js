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

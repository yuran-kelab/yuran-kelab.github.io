// Laman tempatan dengan data contoh dalam memori: npm run dev
// Admin contoh: admin@contoh.test, kata laluan: kata-ujian-123
import { randomUUID } from 'node:crypto';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { muatBackend, logMasukAdmin, PNG } from './mockGas.js';

const akar = normalize(fileURLToPath(new URL('..', import.meta.url)));
const PORT = Number(process.env.PORT) || 8766;
const JENIS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };

const be = muatBackend();
const token = logMasukAdmin(be);
if (!process.env.KOSONG) {
  const tahun = new Date().getFullYear();
  be.post({ action: 'simpanTetapan', token, qr: { data: PNG }, tetapan: {
    kelab: 'Kelab Contoh', yuran_guru: 200, yuran_akp: 180, bank: 'Bank Contoh', akaun: '0012 3456 7890', pemilik: 'Bendahari Contoh', emel: 'admin@contoh.test', mula: String(tahun),
  } });
  be.post({ action: 'tambahGuru', token, kumpulan: 'guru', nama: 'Guru Contoh Satu\nGuru Contoh Dua\nGuru Contoh Tiga bin Nama Yang Sangat Panjang Untuk Ujian' });
  const { guru } = be.post({ action: 'tambahGuru', token, kumpulan: 'akp', nama: 'Staf Contoh Empat' });
  const bayar = (nama, dibayar) => be.post({ action: 'bayar', id: randomUUID(), guru: guru.find(g => g.nama === nama).id, tahun, dibayar, fail: { data: PNG } });
  const semak = (action, sebab) => be.post({ action, token, sebab, id: be.post({ action: 'data', token }).menunggu.at(-1).id });
  bayar('Guru Contoh Satu', 50); semak('sahkan');
  bayar('Guru Contoh Satu', 30); semak('tolak', 'Resit tidak jelas');
  bayar('Guru Contoh Satu', 20);
  bayar('Staf Contoh Empat', 180); semak('sahkan');
  bayar('Guru Contoh Dua', 100);
}

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/api') {
    const bahagian = [];
    for await (const c of req) bahagian.push(c);
    const n = be.emel.length;
    const jawab = be.post(JSON.parse(Buffer.concat(bahagian).toString()));
    be.emel.slice(n).forEach(m => console.log(`[emel] ${m.subject}\n${m.body}\n`));
    return res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(jawab));
  }
  const laluan = normalize(join(akar, url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname)));
  const jenis = JENIS[extname(laluan)];
  if (!laluan.startsWith(akar.endsWith(sep) ? akar : akar + sep) || !jenis) return res.writeHead(404).end();
  try {
    const isi = await readFile(laluan);
    res.writeHead(200, { 'content-type': jenis, 'cache-control': 'no-store' }).end(isi);
  } catch {
    res.writeHead(404).end();
  }
}).listen(PORT, '127.0.0.1', () => console.log(`http://localhost:${PORT}/`));

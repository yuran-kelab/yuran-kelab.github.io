// Tiruan ringkas Apps Script supaya backend/Code.gs boleh diuji tanpa Google.
import { createHmac, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

function helai() {
  const d = [];
  const julat = (r, c, nr = 1, nc = 1) => ({
    getValues: () => Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => d[r - 1 + i]?.[c - 1 + j] ?? '')),
    setValues(v) {
      v.forEach((baris, i) => {
        while (d.length < r + i) d.push([]);
        baris.forEach((x, j) => { d[r - 1 + i][c - 1 + j] = x; });
      });
      return this;
    },
    setNumberFormat() { return this; },
  });
  return {
    d,
    getRange: julat,
    getDataRange: () => julat(1, 1, Math.max(1, d.length), Math.max(1, ...d.map(b => b.length))),
    getLastRow: () => d.length,
    getMaxRows: () => 1000,
    insertRowsAfter() {},
  };
}

export function muatBackend(kini = () => new Date()) {
  const helaian = {}, prop = {}, cache = {}, fail = {}, emel = [];
  const keadaan = { emelRosak: false };
  const folder = {
    getId: () => 'folder',
    createFile(blob) {
      const id = randomUUID();
      fail[id] = blob;
      return { getId: () => id };
    },
  };
  class Tarikh extends Date {
    constructor(...a) { super(...(a.length ? a : [kini()])); }
  }
  const konteks = vm.createContext({
    Date: Tarikh,
    console: { error() {} },
    SpreadsheetApp: {
      flush() {},
      getActive: () => ({ getSheetByName: n => helaian[n] || null, insertSheet: n => (helaian[n] = helai()) }),
    },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => prop[k] ?? null, setProperty: (k, v) => { prop[k] = v; } }) },
    CacheService: { getScriptCache: () => ({
      get: k => cache[k] ?? null, put: (k, v) => { cache[k] = v; }, remove: k => { delete cache[k]; },
    }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    ContentService: { MimeType: {}, createTextOutput: t => ({ teks: t, setMimeType() { return this; } }) },
    DriveApp: { createFolder: () => folder, getFolderById: () => folder, getFileById: id => ({ getBlob: () => fail[id] }) },
    Session: { getEffectiveUser: () => ({ getEmail: () => 'Admin@Contoh.test' }) },
    MailApp: { sendEmail(m) { if (keadaan.emelRosak) throw new Error('kuota'); emel.push(m); } },
    Utilities: {
      getUuid: randomUUID,
      computeHmacSha256Signature: (v, k) => createHmac('sha256', k).update(v).digest(),
      base64Encode: b => Buffer.from(b).toString('base64'),
      base64Decode: s => [...new Int8Array(Buffer.from(s, 'base64'))], // bait bertanda seperti Apps Script
      newBlob: (b, jenis, nama) => ({ nama, getContentType: () => jenis, getBytes: () => b }),
      formatDate: (t, zon, f) => {
        const s = t.toLocaleString('sv', { timeZone: zon });
        return { yyyy: s.slice(0, 4), 'yyyy-MM': s.slice(0, 7), 'yyyy-MM-dd': s.slice(0, 10), 'yyyy-MM-dd HH:mm': s.slice(0, 16), 'yyyy-MM-dd HHmm': s.slice(0, 16).replace(':', '') }[f];
      },
    },
  });
  vm.runInContext(readFileSync(new URL('../backend/Code.gs', import.meta.url), 'utf8'), konteks);
  konteks.setup();
  const post = badan => JSON.parse(konteks.doPost({ postData: { contents: JSON.stringify(badan) } }).teks);
  return { helaian, prop, cache, fail, emel, keadaan, post, setup: () => konteks.setup() };
}

// Sediakan admin melalui aliran kod sebenar
export function logMasukAdmin(be, kata = 'kata-ujian-123') {
  be.post({ action: 'mintaKod', emel: 'admin@contoh.test' });
  const kod = be.emel.at(-1).body.match(/\d{6}/)[0];
  return be.post({ action: 'setKata', emel: 'admin@contoh.test', kod, kata }).token;
}

export const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

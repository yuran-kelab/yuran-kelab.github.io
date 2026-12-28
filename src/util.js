export const BULAN = ['Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun', 'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'];
export const STATUS = { '': 'Belum bayar', menunggu: 'Menunggu', disahkan: 'Disahkan', ditolak: 'Ditolak', tiada: 'Tidak dikenakan' };

export const $ = s => document.querySelector(s);
export const rm = n => 'RM' + Number(n).toLocaleString('ms-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const senaraiBulan = b => {
  if (b.length === 12) return 'Setahun penuh';
  if (b.length > 2 && b.at(-1) - b[0] === b.length - 1) return `${BULAN[b[0] - 1]} hingga ${BULAN[b.at(-1) - 1]}`;
  return b.map(m => BULAN[m - 1]).join(', ');
};
export const tarikh = s => {
  const [t, b, h] = s.slice(0, 10).split('-').map(Number);
  return `${h} ${BULAN[b - 1]} ${t}`;
};

// Bina elemen. Teks sentiasa dimasukkan sebagai teks, bukan HTML.
export function h(tag, sifat = {}, ...anak) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(sifat)) {
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v === true) e.setAttribute(k, '');
    else if (v !== false && v != null) e.setAttribute(k, v);
  }
  e.append(...anak.flat().filter(x => x != null && x !== false));
  return e;
}

export function mesej(el, teks, ralat = false) {
  el.textContent = teks;
  el.classList.toggle('ralat', ralat);
}

// Kunci butang semasa kerja berjalan dan papar ralat di tempat yang diberi
export async function kerja(butang, teks, tempat, fn) {
  const asal = butang.textContent;
  butang.disabled = true;
  butang.textContent = teks;
  mesej(tempat, '');
  try {
    return await fn();
  } catch (e) {
    mesej(tempat, e.message, true);
    if (e.kod === 'sesi') dispatchEvent(new Event('sesi-tamat'));
  } finally {
    butang.disabled = false;
    butang.textContent = asal;
  }
}

const bacaBase64 = blob => new Promise((ok, gagal) => {
  const r = new FileReader();
  r.onload = () => ok(r.result.split(',')[1]);
  r.onerror = () => gagal(new Error('Fail tidak dapat dibaca'));
  r.readAsDataURL(blob);
});

// Gambar telefon dikecilkan supaya muat naik cepat; PDF dan gambar yang gagal dibuka dihantar seperti asal
export async function sediaFail(fail, { sisi = 1600, jenis = 'image/jpeg', had = 5 } = {}) {
  let blob = fail;
  if (fail.type.startsWith('image/')) {
    try {
      const g = await createImageBitmap(fail);
      const s = Math.min(1, sisi / Math.max(g.width, g.height));
      const c = h('canvas', { width: Math.round(g.width * s), height: Math.round(g.height * s) });
      const x = c.getContext('2d');
      x.fillStyle = '#fff';
      x.fillRect(0, 0, c.width, c.height);
      x.drawImage(g, 0, 0, c.width, c.height);
      blob = (await new Promise(ok => c.toBlob(ok, jenis, 0.85))) || fail;
    } catch { /* guna fail asal */ }
  }
  if (blob.size > had * 1048576) throw new Error(`Fail terlalu besar. Had ialah ${had} MB`);
  return { data: await bacaBase64(blob) };
}

export function muatTurun(url, nama) {
  const a = h('a', { href: url, download: nama });
  document.body.append(a);
  a.click();
  a.remove();
}

export const urlFail = f => {
  const bait = Uint8Array.from(atob(f.data), c => c.charCodeAt(0));
  return URL.createObjectURL(new Blob([bait], { type: f.jenis }));
};

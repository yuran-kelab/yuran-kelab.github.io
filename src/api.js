// Alamat web app Apps Script. Ganti selepas deploy (README, bahagian Pasang).
const PELAYAN = 'https://script.google.com/macros/s/AKfycbyZ7ufpsmahEKWPcuVGqJ10NEchaSYBOGn9Qney4FRTyGibFt2-PJPxi8L2sM_ghRgC/exec';
const API = ['localhost', '127.0.0.1'].includes(location.hostname) ? '/api' : PELAYAN;

export async function api(action, data = {}) {
  let r;
  try {
    if (!API) throw new Error();
    // Tanpa header content-type JSON supaya pelayar tidak menghantar preflight yang tidak disokong Apps Script
    r = await (await fetch(API, { method: 'POST', body: JSON.stringify({ ...data, action }) })).json();
  } catch {
    throw new Error(!API ? 'Sistem belum disambungkan ke pelayan.' : navigator.onLine ? 'Pelayan tidak dapat dihubungi. Cuba lagi.' : 'Tiada sambungan internet. Cuba lagi.');
  }
  if (r.kod === 'sesi') dispatchEvent(new Event('sesi-tamat'));
  if (!r.ok) throw Object.assign(new Error(r.ralat), { kod: r.kod });
  return r;
}

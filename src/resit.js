import { muatTurun, rm, tarikh } from './util.js?v=5';

function balut(x, teks, lebar) {
  const baris = [];
  let kini = '';
  for (const kata of teks.split(' ')) {
    const cuba = kini ? kini + ' ' + kata : kata;
    if (kini && x.measureText(cuba).width > lebar) { baris.push(kini); kini = kata; } else kini = cuba;
  }
  return [...baris, kini];
}

// Resit ringkas sebagai PNG supaya mudah disimpan dan dikongsi dari telefon
export async function muatTurunResit(b, nama, kelab) {
  const lencana = new Image(150, 150);
  lencana.src = 'assets/lencana.png';
  const adaLencana = await lencana.decode().then(() => true, () => false);
  await document.fonts.ready;
  const gaya = getComputedStyle(document.documentElement);
  const warna = nama => gaya.getPropertyValue('--color-' + nama).trim();
  const c = document.createElement('canvas');
  c.width = 1000;
  const x = c.getContext('2d');
  const badan = '30px "Public Sans", sans-serif';
  x.font = badan;
  const isi = [
    ['Nama', nama], ['Bayaran', `Yuran kelab ${b.tahun}`], ['Jumlah', rm(b.dibayar)],
    ['Dihantar', tarikh(b.masa)], ['Disahkan', tarikh(b.disemak)],
  ].map(([l, v]) => [l, balut(x, v, 600)]);
  const tajuk = (x.font = '48px "Anton", sans-serif', balut(x, kelab, 660));
  const atas = 130 + tajuk.length * 60;
  c.height = atas + 230 + isi.reduce((n, [, v]) => n + v.length * 42 + 34, 0);
  x.fillStyle = warna('surface');
  x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = warna('accent');
  x.fillRect(0, 0, c.width, atas);
  [warna('gold'), warna('surface'), warna('blue')].forEach((w, i) => { x.fillStyle = w; x.fillRect(0, atas + i * 6, c.width, 6); });
  if (adaLencana) x.drawImage(lencana, 70, (atas - 150) / 2, 150, 150);
  x.fillStyle = warna('surface');
  x.font = '48px "Anton", sans-serif';
  let y = 90;
  for (const t of tajuk) { x.fillText(t, 250, y); y += 60; }
  x.font = badan;
  x.fillStyle = warna('gold');
  x.fillText(`Resit yuran ${b.no_resit}`, 250, y - 4);
  y = atas + 40;
  x.strokeStyle = warna('border');
  x.lineWidth = 1;
  for (const [label, nilai] of isi) {
    y += 44;
    x.fillStyle = warna('text-soft');
    x.fillText(label, 70, y);
    x.fillStyle = warna('text');
    for (const t of nilai) { x.fillText(t, 290, y); y += 42; }
    x.beginPath(); x.moveTo(70, y - 18); x.lineTo(930, y - 18); x.stroke();
    y -= 8;
  }
  x.save();
  x.translate(780, c.height - 105);
  x.rotate(-0.08);
  x.strokeStyle = x.fillStyle = warna('stamp');
  x.lineWidth = 5;
  x.strokeRect(-135, -38, 270, 76);
  x.font = '42px "Anton", sans-serif';
  x.textAlign = 'center';
  x.fillText('DISAHKAN', 0, 16);
  x.restore();
  const blob = await new Promise(ok => c.toBlob(ok));
  if (!blob) throw new Error('Resit tidak dapat disediakan. Cuba lagi.');
  const url = URL.createObjectURL(blob);
  muatTurun(url, `Resit ${b.no_resit}.png`);
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

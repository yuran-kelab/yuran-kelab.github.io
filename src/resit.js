import { muatTurun, rm, senaraiBulan, tarikh } from './util.js';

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
  await document.fonts.ready;
  const c = document.createElement('canvas');
  c.width = 1000;
  const x = c.getContext('2d');
  const badan = '30px "Public Sans", sans-serif';
  x.font = badan;
  const isi = [
    ['Nama', nama], ['Bulan', `${senaraiBulan(b.bulan)} ${b.tahun}`], ['Jumlah', rm(b.dibayar)],
    ['Dihantar', tarikh(b.masa)], ['Disahkan', tarikh(b.disemak)],
  ].map(([l, v]) => [l, balut(x, v, 600)]);
  const tajuk = (x.font = '700 48px "Archivo Narrow", sans-serif', balut(x, kelab, 860));
  c.height = 330 + tajuk.length * 56 + isi.reduce((n, [, v]) => n + v.length * 42 + 34, 0);
  x.fillStyle = '#DDE8D5';
  x.fillRect(0, 0, c.width, c.height);
  x.strokeStyle = x.fillStyle = '#1F4D3A';
  x.lineWidth = 3;
  x.strokeRect(30, 30, c.width - 60, c.height - 60);
  x.font = '700 48px "Archivo Narrow", sans-serif';
  let y = 110;
  for (const t of tajuk) { x.fillText(t, 70, y); y += 56; }
  x.font = badan;
  x.fillText(`Resit yuran ${b.no_resit}`, 70, y);
  y += 40;
  x.lineWidth = 1;
  for (const [label, nilai] of isi) {
    x.beginPath(); x.moveTo(70, y); x.lineTo(930, y); x.stroke();
    y += 44;
    x.fillStyle = '#43594C';
    x.fillText(label, 70, y);
    x.fillStyle = '#17261E';
    for (const t of nilai) { x.fillText(t, 290, y); y += 42; }
    y -= 10;
  }
  x.save();
  x.translate(780, c.height - 105);
  x.rotate(-0.08);
  x.strokeStyle = x.fillStyle = '#B3261E';
  x.lineWidth = 5;
  x.strokeRect(-135, -38, 270, 76);
  x.font = '700 44px "Archivo Narrow", sans-serif';
  x.textAlign = 'center';
  x.fillText('DISAHKAN', 0, 16);
  x.restore();
  const blob = await new Promise(ok => c.toBlob(ok));
  const url = URL.createObjectURL(blob);
  muatTurun(url, `Resit ${b.no_resit}.png`);
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

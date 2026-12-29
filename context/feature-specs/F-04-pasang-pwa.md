# F-04 · Pasang sebagai aplikasi (PWA)

Status: Built
Depth: Ikut projek, GA (tiada perubahan pada wang atau pelayan)

## What & Why

Guru dan admin boleh memasang laman pada telefon atau komputer dan membukanya dari ikon, tanpa bar alamat pelayar.

## Acceptance Criteria

- **AC-1**: `index.html` boleh dipasang dari Chrome atau Edge (Android dan komputer) dan dibuka dalam tetingkap sendiri pada halaman guru
- **AC-2**: `admin.html` boleh dipasang berasingan dan dibuka pada halaman admin
- **AC-3**: Di iPhone, Share > Add to Home Screen memberi nama dan ikon yang betul serta membuka laman tanpa bar alamat
- **AC-4**: Ikon lencana jelas dan tidak terpotong, termasuk dalam bentuk bulat Android
- **AC-5**: Dalam aplikasi yang dipasang, muat naik resit, salin nombor akaun dan muat turun resit masih berfungsi
- **AC-6**: Selepas laman diterbitkan semula, aplikasi memakai versi baharu tanpa dipasang semula

## Where Each Value Comes From

| Shown / computed | Source |
| --- | --- |
| Nama aplikasi guru | Tetap dalam manifest: "Yuran Kelab" |
| Nama aplikasi admin | Tetap dalam manifest: "Admin Yuran" |
| Ikon | `assets/lencana.png` di atas latar pepejal, 180, 192 dan 512 px |
| Warna | `#4F0E14`, sama seperti `theme-color` sedia ada |

## Decisions

- **D-1** ✅ Accepted (2026-12-29): Tiada service worker dan tiada mod luar talian. Chrome dan iPhone tidak memerlukannya untuk pemasangan, baki dan bayaran tetap perlukan pelayan, dan cache tambahan boleh memaparkan kod lama
- **D-2** ✅ Accepted (2026-12-29): Dua aplikasi berasingan, guru dan admin, setiap satu dengan manifest sendiri
- **D-3** ✅ Accepted (2026-12-29): Pemasangan melalui menu pelayar. Tiada butang "Pasang" dalam laman

## Perubahan fail

- Baharu: `guru.webmanifest`, `admin.webmanifest`, ikon dalam `assets/`
- `index.html` dan `admin.html`: pautan manifest, `apple-touch-icon`, dan `manifest-src 'self'` dalam CSP
- `tests/devServer.js`: jenis fail `.webmanifest`
- `tests/laman.test.js`: semak manifest sah, ikon wujud dan CSP membenarkannya
- `README.md`: cara pasang pada Android, iPhone dan komputer

## Out of Scope

- Notifikasi push
- Penggunaan luar talian
- Penerbitan di Play Store atau App Store

## Verification

- AC-1, AC-2 (kelayakan pemasangan) ✅ 2026-12-29: tempatan, Chrome sebenar melaporkan tiada halangan pemasangan bagi kedua-dua laman, dan `tests/laman.test.js`
- AC-4 ✅ 2026-12-29: lencana berada dalam zon selamat 80%, disemak pada gambar ikon
- AC-1 (pasang dan buka) dan AC-5 ✅ 2026-12-29: pemilik memasang pada telefon dan melaporkan semua berfungsi; jenis telefon tidak dicatat
- AC-2 (pasang dan buka admin), AC-3 dan AC-6 ⬜ belum disahkan secara khusus

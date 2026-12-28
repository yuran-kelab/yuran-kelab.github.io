# F-02 · Log masuk dan pengesahan bayaran

Status: Built
Depth: Ikut projek, GA (wang, resit bank)

## What & Why

Admin menyemak resit dan menentukan bayaran yang diterima.

## Acceptance Criteria

- **AC-1**: Semua tindakan admin ditolak tanpa sesi yang sah
- **AC-2**: Lima kata laluan salah mengunci log masuk selama 15 minit
- **AC-3**: Kata laluan ditetapkan melalui kod sekali guna yang dihantar ke emel admin
- **AC-4**: Admin boleh membuka resit, mengesahkan, atau menolak dengan sebab
- **AC-5**: Jumlah yang diisi guru dipaparkan bersama resit untuk dibandingkan
- **AC-6**: Bayaran yang ditolak dikembalikan kepada baki guru
- **AC-7**: Pengesahan menghasilkan nombor resit unik

## Where Each Value Comes From

| Shown / computed | Source |
| --- | --- |
| Senarai menunggu | Tab `Bayaran`, status `menunggu` |
| Gambar resit | Folder Drive peribadi, melalui pelayan |
| Emel dan hash admin | Script Properties |

## Decisions

- **D-1** ✅ Accepted: Seorang admin
- **D-2** ⚠️ Assumed (2026-12-28, awaiting approval): Bayaran yang sudah disahkan masih boleh ditolak dengan sebab, untuk membetulkan kesilapan

## Out of Scope

- Pemulangan wang

## Verification

- AC-1 hingga AC-3 ✅ 2026-12-28: `tests/backend.test.js`
- AC-4 hingga AC-6 ✅ 2026-12-28: tempatan, browser dan `tests/backend.test.js`
- AC-7 ✅ 2026-12-28: `tests/backend.test.js`
- AC-3 hingga AC-7 ✅ 2026-12-29: laman sebenar, satu bayaran ujian RM1 disahkan kemudian dibatalkan
- AC-1 dan AC-2 ⬜ had cubaan belum disemak pada pelayan sebenar

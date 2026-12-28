# F-01 · Kad yuran dan hantar bayaran

Status: Built
Depth: Ikut projek, GA (wang, resit bank)

## What & Why

Guru melihat yurannya, membayar melalui bank dan menghantar bukti tanpa menghubungi admin.

## Acceptance Criteria

- **AC-1**: Guru memilih nama dan nampak 12 bulan dengan status Belum bayar, Menunggu, Disahkan atau Ditolak
- **AC-2**: Jumlah ialah bilangan bulan × kadar, dan pelayan mengiranya sendiri
- **AC-3**: Bulan yang menunggu atau disahkan tidak boleh dihantar lagi
- **AC-4**: QR boleh dimuat turun dan nombor akaun boleh disalin
- **AC-5**: Hanya JPG, PNG atau PDF sehingga 5 MB diterima
- **AC-6**: Admin menerima emel selepas hantaran. Kegagalan emel tidak membatalkan rekod
- **AC-7**: Resit ringkas hanya boleh dimuat turun selepas disahkan
- **AC-8**: Tiada skrol mendatar pada lebar 375px

## Where Each Value Comes From

| Shown / computed | Source |
| --- | --- |
| Nama guru | Tab `Guru` |
| Kadar, bank, QR, nama kelab | Tab `Tetapan` |
| Status bulan | Dikira daripada tab `Bayaran` |
| Jumlah sepatutnya | Pelayan: bilangan bulan × kadar semasa |
| Jumlah dibayar | Diisi oleh guru |
| Nombor resit | Pelayan, semasa admin mengesahkan |

## Decisions

- **D-1** ✅ Accepted: Log masuk dengan nama sahaja, pilihan pemilik walaupun orang lain boleh melihat status bayaran
- **D-2** ✅ Accepted: Bayar satu bulan, beberapa bulan atau setahun penuh
- **D-3** ⚠️ Assumed (2026-12-28, awaiting approval): Had 10 hantaran seorang guru dan 80 hantaran keseluruhan sehari, untuk menghalang spam

## Out of Scope

- Pembayaran dalam sistem

## Verification

- AC-1 ✅ 2026-12-28: tempatan, browser dan `tests/backend.test.js`
- AC-2 ✅ 2026-12-28: `tests/backend.test.js`
- AC-3 ✅ 2026-12-28: `tests/backend.test.js`
- AC-4 ⬜ QR dipaparkan secara tempatan; muat turun dan salin belum disemak pada telefon
- AC-5 ✅ 2026-12-28: `tests/backend.test.js`
- AC-6 ✅ 2026-12-28: `tests/backend.test.js` dengan tiruan emel; emel sebenar belum disemak
- AC-7 ✅ 2026-12-28: tempatan, browser
- AC-8 ✅ 2026-12-28: tempatan, browser pada 375px

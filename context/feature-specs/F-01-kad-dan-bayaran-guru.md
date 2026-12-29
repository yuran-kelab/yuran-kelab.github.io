# F-01 · Kad yuran dan hantar bayaran

Status: Built
Depth: Ikut projek, GA (wang, resit bank)

## What & Why

Guru melihat yurannya, membayar melalui bank dan menghantar bukti tanpa menghubungi admin.

## Acceptance Criteria

- **AC-1**: Guru memilih nama dan nampak yuran setahun, baki dan rekod setiap bayaran dengan status Menunggu, Disahkan atau Ditolak
- **AC-2**: Yuran ikut kumpulan (Guru RM200, AKP RM180 setahun), dan guru memilih sendiri jumlah setiap bayaran
- **AC-3**: Pelayan menolak jumlah yang melebihi baki, termasuk bayaran yang masih menunggu
- **AC-4**: QR boleh dimuat turun dan nombor akaun boleh disalin
- **AC-5**: Hanya JPG, PNG atau PDF sehingga 5 MB diterima
- **AC-6**: Admin menerima emel selepas hantaran. Kegagalan emel tidak membatalkan rekod
- **AC-7**: Resit ringkas hanya boleh dimuat turun selepas disahkan
- **AC-8**: Tiada skrol mendatar pada lebar 375px
- **AC-9**: Hantaran semula permintaan yang sama tidak direkod dua kali
- **AC-10**: Pautan laman guru yang dikongsi di WhatsApp memaparkan gambar, tajuk dan keterangan (permintaan pemilik, 2026-12-29)

## Where Each Value Comes From

| Shown / computed | Source |
| --- | --- |
| Nama guru | Tab `Guru` |
| Yuran, bank, QR, nama kelab | Tab `Tetapan` |
| Baki | Dikira daripada tab `Bayaran` |
| Kumpulan | Tab `Guru`, lajur `kumpulan` |
| Jumlah dibayar | Diisi oleh guru |
| Nombor resit | Pelayan, semasa admin mengesahkan |

## Decisions

- **D-1** ✅ Accepted: Log masuk dengan nama sahaja, pilihan pemilik walaupun orang lain boleh melihat status bayaran
- **D-2** ✅ Accepted: Yuran tahunan dibayar ansuran tanpa bulan, menggantikan yuran bulanan (pemilik, 2026-12-28)
- **D-3** ⚠️ Assumed (2026-12-28, awaiting approval): Had 10 hantaran seorang guru dan 80 hantaran keseluruhan sehari, untuk menghalang spam

## Out of Scope

- Pembayaran dalam sistem

## Verification

- AC-1 ✅ 2026-12-28: tempatan, browser dan `tests/backend.test.js`
- AC-2 ✅ 2026-12-28: `tests/backend.test.js`
- AC-3 ✅ 2026-12-28: `tests/backend.test.js`
- AC-4 ⬜ QR dipaparkan pada laman sebenar; muat turun dan salin belum disemak pada telefon
- AC-5 ✅ 2026-12-28: `tests/backend.test.js`
- AC-6 ✅ 2026-12-28: `tests/backend.test.js` dengan tiruan emel; emel sebenar diterima 2026-12-29
- AC-7 ✅ 2026-12-29: laman sebenar
- AC-8 ✅ 2026-12-28: tempatan, browser pada 375px
- AC-9 ✅ 2026-12-28: `tests/backend.test.js`
- AC-10 ⬜ tag dan gambar diuji dalam `tests/laman.test.js`; WhatsApp sebenar belum disemak

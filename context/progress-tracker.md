# Progress Tracker

## Current Phase

- Dilancarkan

## Current Goal

- Uji salin nombor akaun, imbas QR dan pemasangan aplikasi (F-04) dari telefon sebenar

## Features

| Spec | Status | Depth |
| --- | --- | --- |
| F-01 · Kad yuran dan hantar bayaran | Built | GA |
| F-02 · Log masuk dan pengesahan bayaran | Built | GA |
| F-03 · Senarai guru dan tetapan | Built | GA |
| F-04 · Pasang sebagai aplikasi (PWA) | Built | GA |

## Open Questions

- Nama penuh kelab: admin isi di Tetapan

## Open Assumptions

- F-01 D-3: had hantaran harian
- F-02 D-2: bayaran disahkan boleh ditolak semula
- F-03 D-1: tahun sebelum kutipan bermula tidak dikenakan yuran

## Architecture Decisions

- Baki, lebihan dan lunas dikira di pelayan sahaja (`kira_`). Laman hanya memaparkan
- Nombor `?v=` dalam HTML dan import `src/` dinaikkan bersama setiap kali laman diterbitkan
- GitHub Pages dan Apps Script dipilih kerana sama seperti eTuntutan dan memenuhi keperluan Google Sheet
- Supabase ditolak kerana pemilik mahu Google Sheet
- Laman terus dalam Apps Script ditolak kerana kurang sesuai dengan aliran GitHub

## Session Notes

- 2026-12-29: Pemilik meluluskan F-04. PWA dibina tanpa service worker dan diterbitkan (1.3.0).
- 2026-12-29: Rupa ditukar kepada identiti sekolah (maroon dan kuning). Pelayan tidak berubah.
- 2026-12-28: Pemilik menukar yuran bulanan kepada yuran tahunan ansuran, Guru RM200 dan AKP RM180.
- 2026-12-28: Pemilik meluluskan reka bentuk penuh dalam satu mesej dan membenarkan pembinaan terus.
- 2026-12-28: Pelayan dipasang dalam akaun DELIMa admin. Akaun ini diurus oleh KPM, jadi rancang pemindahan jika pemilik bertukar.

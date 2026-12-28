# F-03 · Senarai guru dan tetapan

Status: Built
Depth: Ikut projek, GA (wang)

## What & Why

Admin melihat status semua guru dan mengurus sistem tanpa membuka Sheet.

## Acceptance Criteria

- **AC-1**: Semua guru dan AKP dipaparkan dengan jumlah dibayar, baki, jumlah terkutip dan jumlah belum dikutip
- **AC-2**: Admin boleh menambah banyak nama sekali gus, menukar nama, menukar kumpulan dan menyahaktifkan guru
- **AC-3**: Admin boleh mengubah yuran setiap kumpulan, akaun bank, QR, tahun mula dan emel notifikasi
- **AC-4**: Perubahan yuran tidak mengubah tahun sebelumnya

## Where Each Value Comes From

| Shown / computed | Source |
| --- | --- |
| Terkutip | Jumlah dibayar bagi bayaran disahkan pada tahun itu |
| Belum dikutip | Yuran tolak bayaran disahkan, guru aktif sahaja |

## Decisions

- **D-1** ⚠️ Assumed (2026-12-28, awaiting approval): Tahun sebelum "Tahun kutipan bermula" tidak dikenakan yuran

## Out of Scope

- Yuran khas untuk individu

## Verification

- AC-1 hingga AC-3 ✅ 2026-12-28: tempatan, browser dan `tests/backend.test.js`
- AC-4 ✅ 2026-12-28: `tests/backend.test.js`
- Semua AC ⬜ belum disemak pada pelayan Google sebenar

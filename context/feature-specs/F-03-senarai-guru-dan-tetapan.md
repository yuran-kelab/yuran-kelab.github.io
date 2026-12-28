# F-03 · Senarai guru dan tetapan

Status: Built
Depth: Ikut projek, GA (wang)

## What & Why

Admin melihat status semua guru dan mengurus sistem tanpa membuka Sheet.

## Acceptance Criteria

- **AC-1**: Semua guru dipaparkan dengan 12 bulan, jumlah terkutip dan jumlah tertunggak
- **AC-2**: Admin boleh menambah banyak nama sekali gus, menukar nama dan menyahaktifkan guru
- **AC-3**: Admin boleh mengubah kadar, akaun bank, QR, bulan mula dan emel notifikasi
- **AC-4**: Perubahan kadar tidak mengubah bayaran lama

## Where Each Value Comes From

| Shown / computed | Source |
| --- | --- |
| Terkutip | Jumlah dibayar bagi bayaran disahkan pada tahun itu |
| Tertunggak | Bulan belum bayar hingga bulan semasa × kadar semasa, guru aktif sahaja |

## Decisions

- **D-1** ⚠️ Assumed (2026-12-28, awaiting approval): Bulan sebelum "Kutipan bermula" tidak dikenakan yuran

## Out of Scope

- Kadar berbeza bagi setiap kumpulan

## Verification

- AC-1 hingga AC-3 ✅ 2026-12-28: tempatan, browser dan `tests/backend.test.js`
- AC-4 ✅ 2026-12-28: `tests/backend.test.js`
- Semua AC ⬜ belum disemak pada pelayan Google sebenar

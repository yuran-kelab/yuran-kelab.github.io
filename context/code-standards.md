# Code Standards

## General

- Nama fungsi dan mesej dalam Bahasa Melayu
- Tiada dependency luar

## JavaScript

- ES modules tanpa langkah binaan
- Teks dari pelayan dimasukkan sebagai teks melalui `h()`, bukan `innerHTML`

## Google Apps Script

- Fungsi dalaman berakhir dengan `_` supaya tidak boleh dipanggil dari luar
- Setiap tindakan menulis berjalan di bawah LockService

## Styling

- Warna hanya melalui CSS variable dalam `assets/style.css`

## API Routes

- Semua permintaan ialah POST JSON dengan `action`
- Jawapan ialah `{ ok: true, … }` atau `{ ok: false, ralat }`
- Tindakan admin menyemak token sebelum apa-apa kerja

## Data and Storage

- Lajur Sheet disimpan sebagai teks, dan lajur baharu ditambah di hujung
- Teks bebas dibuang aksara permulaan formula sebelum disimpan

## Testing

**Tools**: `node:test` dengan tiruan Apps Script.

**Commands**:

- `npm test`: ujian logik pelayan
- `npm run dev`: laman tempatan dengan data contoh dalam memori

**What gets tested** (by the project's Workflow Depth in
`project-overview.md`; each level adds to the one above):

| Level             | Tests                                          |
| ----------------- | ---------------------------------------------- |
| Prototype         | None                                           |
| Alpha             | No test files — ACs checked by hand where it runs |
| Beta              | Automated smoke test per critical AC (it starts, sign-in works, create → edit → delete), run after every deploy |
| GA, money         | + unit tests on the money logic (prices, totals, shipping, discounts — server side) + a forged-notification test (a fake "paid" must be rejected) + a sandbox payment run end to end + one real payment before launch |
| GA, personal data | + an access test for every role (a user cannot read or change another user's records; signed-out requests are refused) + a delete-on-request test + one restore from backup before launch |

A GA project runs the GA row for each GA risk it has
(`project-overview.md` → Workflow Depth).

Rules:

1. **Every test names its AC** —
   `test('AC-2: sold-out size cannot be added')` — so a
   failure says which promise broke
2. **Every bug fix starts with a regression test** that
   fails before the fix and passes after
3. **Production stays clean** — tests that write
   data run on staging. On live: read-only checks, or
   self-cleaning flows with throwaway accounts the
   script creates and deletes. No real passwords, no
   fake data left behind

## File Organization

- `src/`: JavaScript laman
- `assets/`: CSS
- `backend/`: Apps Script
- `tests/`: ujian, tiruan dan pelayan tempatan

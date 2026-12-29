# Architecture Context

## Stack

| Layer | Technology | Used for |
| --- | --- | --- |
| Laman | HTML, CSS, JavaScript (ES modules), GitHub Pages | Dashboard guru dan admin, tanpa langkah binaan. Boleh dipasang (manifest, tiada service worker) |
| Pelayan | Google Apps Script (web app) | Semua peraturan, pengiraan dan kawalan akses |
| Database | Google Sheet | Guru, bayaran dan tetapan |
| Fail | Folder Google Drive peribadi | Resit bank dan gambar QR |
| Notifikasi | MailApp | Emel bayaran baharu dan kod kata laluan |

## System Boundaries

- `src/` dan `assets/`: paparan sahaja, tiada rahsia atau peraturan wang
- `backend/`: kod Apps Script, satu-satunya yang menyentuh Sheet dan Drive
- `tests/`: ujian dan tiruan Apps Script untuk komputer tempatan

## Storage Model

- **Google Sheet**: tab `Guru`, `Bayaran` dan `Tetapan`
- **Google Drive**: folder `Yuran Kelab - Resit`, tidak dikongsi
- **Telefon guru (localStorage)**: ID guru yang dipilih, dan salinan nama kelab, tahun serta senarai nama. Akaun bank, QR dan baki tidak disimpan
- **Script Properties**: emel admin, hash kata laluan dan garamnya, ID folder
- **Script Cache**: sesi admin (6 jam), had cubaan dan kod reset

## Auth and Access Model

- Guru memilih nama tanpa kata laluan. Pelayan hanya memulangkan kumpulan, yuran, jumlah, tarikh, status dan sebab penolakan.
- Admin log masuk dengan emel dan kata laluan. Kata laluan ditetapkan melalui kod yang dihantar ke emel admin.
- Hanya sesi admin boleh membuka resit bank, mengesahkan, menolak dan mengubah tetapan.

## Skills

Semakan skill belum dijalankan. Alat yang akan disemak: Google Apps Script, GitHub Pages.

| Skill | Source repo | Commit SHA | Runs code? | Reviewed |
| --- | --- | --- | --- | --- |
| Not run yet | | | | |

Global skills used here (not committed): context-kit, antislop, antislop-ui

## Invariants

1. Yuran dan baki dikira oleh pelayan mengikut kumpulan dan tahun, bukan diterima dari pelayar
2. Bayaran baharu tidak boleh melebihi yuran tolak bayaran yang menunggu dan disahkan
3. Bayaran hanya menjadi Disahkan melalui sesi admin
4. Pautan atau ID fail resit tidak pernah dihantar kepada guru
5. Repo tidak mengandungi nama guru, resit, nombor akaun atau kata laluan

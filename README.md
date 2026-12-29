# Yuran Kelab

Sistem catatan kutipan yuran kelab guru dan staf. Guru membayar melalui QR atau pindahan bank dan memuat naik resit. Admin menyemak resit dan mengesahkannya.

**Laman:** https://yuran-kelab.github.io/ (guru) dan https://yuran-kelab.github.io/admin.html (admin)

| Bahagian | Tempat |
| --- | --- |
| Dashboard guru | `index.html` (GitHub Pages) |
| Dashboard admin | `admin.html` (GitHub Pages) |
| Pelayan | `backend/Code.gs` (Google Apps Script) |
| Database | Google Sheet: tab `Guru`, `Bayaran`, `Tetapan` |
| Resit dan QR | Folder Google Drive `Yuran Kelab - Resit`, peribadi |

## Pasang sebagai aplikasi

Buka laman guru atau admin, kemudian:

- **Android (Chrome):** menu tiga titik > **Add to Home screen** > **Install**
- **iPhone (Safari):** **Share** > **Add to Home Screen**
- **Komputer (Chrome atau Edge):** ikon pasang di bar alamat

Aplikasi memerlukan internet. Guru dan admin ialah dua aplikasi berasingan.

## Cuba di komputer

Perlu Node.js 20 atau lebih baharu. Tiada `npm install`.

```powershell
npm run dev
```

Buka http://localhost:8766. Data contoh disimpan dalam memori sahaja. Log masuk admin contoh ada di bahagian atas `tests/devServer.js`.

```powershell
npm test
```

## Pasang

Guna akaun Google admin, kerana Sheet, resit dan emel dimiliki oleh akaun itu.

1. Cipta Google Sheet baharu, kemudian buka **Extensions > Apps Script**.
2. Tampal `backend/Code.gs`. Di **Project Settings**, hidupkan paparan `appsscript.json` dan tampal `backend/appsscript.json`.
3. Jalankan fungsi `setup` sekali dan benarkan akses.
4. **Deploy > New deployment > Web app**. Execute as: **Me**. Who has access: **Anyone**.
5. Salin URL yang berakhir dengan `/exec` ke `PELAYAN` dalam `src/api.js`.
6. Pastikan `LAMAN` dalam `Code.gs` ialah alamat GitHub Pages anda.
7. Buka `admin.html`, tekan **Kali pertama atau lupa kata laluan**, dan tetapkan kata laluan dengan kod yang dihantar ke emel admin.
8. Di **Tetapan**, isi nama kelab, yuran setahun, tahun mula, akaun bank dan QR, kemudian tambah nama mengikut kumpulan Guru atau AKP.

Selepas mengubah `Code.gs`: **Deploy > Manage deployments > Edit > New version**. URL kekal sama.

## Tukar ke akaun Google lain

1. Dalam Sheet lama, pilih **File > Make a copy** semasa log masuk sebagai akaun baharu (kongsi Sheet dahulu). Apps Script disalin sekali.
2. Jalankan `setup` dan deploy dari salinan itu, kemudian tukar `PELAYAN`.
3. Pindahkan pemilikan folder resit, atau kongsi folder itu dengan akaun baharu, supaya resit dan QR lama masih boleh dibuka.
4. Tukar emel notifikasi di Tetapan.

## Keselamatan dan had

- Guru hanya memilih nama. Sesiapa yang ada link boleh melihat status bayaran orang lain dan menghantar resit atas nama mereka. Resit bank hanya boleh dibuka oleh admin.
- Lima kata laluan salah mengunci log masuk admin selama 15 minit. Sesi tamat selepas 6 jam.
- Had hantaran sehari: 10 bagi seorang guru, 80 bagi semua. Akaun Gmail biasa boleh menghantar kira-kira 100 emel sehari.
- Repo ini awam. Jangan masukkan nama guru, resit, nombor akaun atau kata laluan.

## Dokumen

- [CHANGELOG.md](CHANGELOG.md): sejarah perubahan
- [PROGRESS.md](PROGRESS.md): status dan kerja seterusnya
- [context/](context/): spesifikasi, seni bina dan reka bentuk

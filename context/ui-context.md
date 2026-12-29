# UI Context

## Theme

Cerah sahaja. Warna diambil daripada lencana dan laman rasmi SMK Raja Permaisuri Bainun.

## Colors

| Role | CSS Variable | Value |
| --- | --- | --- |
| Background | `--color-bg` | `#F3F1F1` |
| Cards and panels | `--color-surface` | `#FFFFFF` |
| Text | `--color-text` | `#241416` |
| Secondary text | `--color-text-soft` | `#5F5052` |
| Maroon (butang, pautan, kad) | `--color-accent` | `#721820` |
| Maroon gelap (kepala halaman) | `--color-accent-dark` | `#4F0E14` |
| Kuning (pilihan aktif, nombor akaun, tajuk) | `--color-gold` | `#FCD116` |
| Biru jalur lencana | `--color-blue` | `#1C8BCB` |
| Kuning lembut (hover, menunggu) | `--color-gold-soft` | `#FFF3BF` |
| Borders | `--color-border` | `#D3C8C9` |
| Sempadan medan | `--color-field` | `#857477` |
| Cop, fokus | `--color-stamp` | `#14639A` |
| Ralat, tolak | `--color-error` | `#B8141F` |

## Typography

| Role | Font | Variable |
| --- | --- | --- |
| Body | Public Sans | `--font-body` |
| Headings | Anton | `--font-heading` |

### Type Scale

| Style | Font | Size / Line height | Weight | Use |
| --- | --- | --- | --- | --- |
| Heading 1 | Anton | 32 / 37 (tajuk utama 40 hingga 64) | 400 | Tajuk halaman |
| Heading 2 | Anton | 24 / 29 | 400 | Tajuk bahagian |
| Body | Public Sans | 16 / 24 | 400 | Teks |
| Small | Public Sans | 14 / 20 | 400 | Keterangan |

## Spacing

Base unit: 4px. Scale: 4 · 8 · 12 · 16 · 24 · 32 · 48.

## Border Radius

| Used on | Value |
| --- | --- |
| Cop | 4px |
| Butang, input | 6px |
| Panel dan dialog | 10px |
| Kad yuran, jumlah kutipan | 12px |

## Shadows

Kad yuran sahaja, kerana kad ialah tumpuan halaman guru.

## Component States

| Component | Default | Hover | Focus | Disabled | Error |
| --- | --- | --- | --- | --- | --- |
| Butang utama | Latar accent, teks putih | Lebih gelap | Garis 3px | Kelabu, `not-allowed` | Mesej di bawah borang |
| Pilihan jumlah | Garis maroon, dipilih: latar kuning | Kuning lembut | Garis fokus 3px | Tidak dipaparkan jika tiada baki | Mesej di bawah borang |

## Component Library

Tiada. Elemen HTML biasa.

## Layout Patterns

- Satu lajur di telefon, dua lajur mulai 860px
- Label borang di atas medan
- Resit dibuka dalam `<dialog>`

## Icons

Tiada ikon. Butang menggunakan teks. Pengecualian: ikon AEON Bank di sebelah nombor akaun, dipaparkan jika nama bank mengandungi "AEON" (permintaan pemilik, 2026-12-29).

## Motion

CSS sahaja, dalam satu blok di hujung `assets/style.css`. Hanya `transform` dan `opacity` digerakkan, setiap satu sekali apabila dipaparkan. Semuanya dimatikan oleh `prefers-reduced-motion`.

- Tajuk utama, senarai nama, kad, borang, bahagian admin, dialog dan mesej hantaran naik 14px dalam 0.25 hingga 0.4 saat
- Bar kemajuan pada kad dan kutipan mengisi dari kiri
- Cop dihentak selepas kad muncul
- Butang mengecil sedikit semasa ditekan, dan warnanya berubah semasa hover

## Design System Page

Tidak dibuat: laman hanya dua halaman, jadi rupa disemak terus pada laman sebenar melalui `npm run dev`.

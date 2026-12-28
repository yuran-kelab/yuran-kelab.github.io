# UI Context

## Theme

Cerah sahaja, kerana identitinya ialah kad kertas dan dakwat cop.

## Colors

| Role | CSS Variable | Value |
| --- | --- | --- |
| Background | `--color-bg` | `#F4F6F1` |
| Cards and panels | `--color-surface` | `#DDE8D5` |
| Text | `--color-text` | `#17261E` |
| Secondary text | `--color-text-soft` | `#43594C` |
| Accent (buttons, links) | `--color-accent` | `#1F4D3A` |
| Borders | `--color-border` | `#7F9A88` |
| Cop dan ralat | `--color-stamp` | `#B3261E` |

## Typography

| Role | Font | Variable |
| --- | --- | --- |
| Body | Public Sans | `--font-body` |
| Headings | Archivo Narrow | `--font-heading` |

### Type Scale

| Style | Font | Size / Line height | Weight | Use |
| --- | --- | --- | --- | --- |
| Heading 1 | Archivo Narrow | 30 / 34 | 700 | Tajuk halaman |
| Heading 2 | Archivo Narrow | 22 / 26 | 700 | Tajuk bahagian |
| Body | Public Sans | 16 / 24 | 400 | Teks |
| Small | Public Sans | 14 / 20 | 400 | Keterangan |

## Spacing

Base unit: 4px. Scale: 4 · 8 · 12 · 16 · 24 · 32 · 48.

## Border Radius

| Used on | Value |
| --- | --- |
| Butang, input, cop | 3px |
| Kad dan dialog | 6px |

## Shadows

Tiada. Dialog dipisahkan oleh latar yang digelapkan.

## Component States

| Component | Default | Hover | Focus | Disabled | Error |
| --- | --- | --- | --- | --- | --- |
| Butang utama | Latar accent, teks putih | Lebih gelap | Garis 3px | Kelabu, `not-allowed` | Mesej di bawah borang |
| Pilihan jumlah | Garis sempadan | Latar hijau muda | Garis fokus 3px | Tidak dipaparkan jika tiada baki | Mesej di bawah borang |

## Component Library

Tiada. Elemen HTML biasa.

## Layout Patterns

- Satu lajur di telefon, dua lajur mulai 860px
- Label borang di atas medan
- Resit dibuka dalam `<dialog>`

## Icons

Tiada ikon. Butang menggunakan teks.

## Motion

Hanya perubahan warna semasa hover.

## Design System Page

Tidak dibuat: laman hanya dua halaman, jadi rupa disemak terus pada laman sebenar melalui `npm run dev`.

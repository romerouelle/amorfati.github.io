# AMORFATI Design System — Master Poster Specification

Dokumen ini menetapkan aturan desain resmi seluruh website AMORFATI mengacu langsung pada **Master Reference Poster** (`CHRONICLES // 13 — SERVER UPDATE`) dan emblem tiga cincin emas asli AMORFATI.

## 1. Aset Asli & Font
- **Emblem Logo Resmi**: `assets/img/amorfati-logo.png` — diekstrak langsung dari template emblem 3 cincin emas 3D (`1636×2048` master), tanpa menggambar ulang dengan ikon vektor generik.
- **Backdrop Utama**: `assets/img/backdrop-harbor.jpg` — potongan lanskap teluk senja/malam bersiluet kastel dan lentera amber dari aset poster asli.
- **Medali Poster**: `assets/img/medals/medal-{vip,gacha,world,shield}.jpg` (ekstrak langsung dari poster referensi) + `12` medali RPG berbingkai emas konsisten.
- **Typography**:
  - **Display / Headings**: `'Cinzel', Georgia, serif` (Weight `600`, `700`, `800`, uppercase/small-caps letter-spacing `0.06em`–`0.26em`).
  - **Body / UI Copy**: `'Plus Jakarta Sans', system-ui, sans-serif` (Size dasar `16px`, `line-height: 1.65`).
  - **Technical / IP / Command**: `'JetBrains Mono', ui-monospace, monospace`.

## 2. Color Tokens (`assets/css/design-system.css`)
| Token | Nilai Hex / RGBA | Penggunaan |
|---|---|---|
| `--bg-void` | `#070d17` | Latar kanvas terdalam & header/vignette |
| `--bg-ocean` | `#102a43` | Lapisan atmosfer samudra |
| `--bg-card` | `rgba(15, 29, 46, 0.90)` | Permukaan kartu frosted navy poster |
| `--gold-light` | `#fff3c2` | Sorotan atas gradien huruf & tombol primer |
| `--gold-primary` | `#e6c067` | Garis tepi medali, sub-judul emas, CTA |
| `--gold-mid` | `#c8a054` | Bingkai ganda luar & garis pembatas poster |
| `--gold-deep` | `#8e6420` | Bayangan bawah gradien logam emas |
| `--cyan-accent` | `#5ec3dc` | Subjudul sekunder (`A Song of Tide & Amber`), ikon link, kode |
| `--pearl-text` | `#eae6df` | Teks baca utama (kontras > 12:1) |
| `--mist-text` | `#adc0d4` | Label navigasi & catatan pelengkap (kontras > 6:1) |

## 3. Komponen Inti & Layout
- **`.poster-shell`**: Bingkai ganda garis emas tipis berjarak `7px` di sekeliling konten utama setiap halaman.
- **`.am-card`**: Panel frosted biru dongker gelap ber-border ganda emas + lengkungan sudut halus, dilengkapi `.am-medal` (medali bundar emas `72×72px` desktop / `58×58px` mobile).
- **`.gold-title` & `.cyan-sub`**: Huruf `Cinzel` ber-gradasi vertikal emas metalik + subjudul biru cyan sejajar referensi poster.
- **Breakpoints**: Desktop `> 1020px`, Tablet `721–1020px`, Mobile `<= 720px` (minimal target sentuh `44×44px`, nol horizontal overflow).

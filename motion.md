# AMORFATI — Motion Design System (`motion.md`)

> **Status:** Active (v1.0)
> **Motion Reference:** https://vt.tiktok.com/ZSGquBvu7/ (`@nafisszzz` — `https://www.tiktok.com/@nafisszzz/video/7271951671914138885`, `960×720`, `30fps`, `22.97s`, `689 frame`)
> **Visual Identity Reference:** `design.md` (Deep Midnight Navy `#070D19`, Amber Gold `#D8B05B` / `#F7E3A1`, Tide Cyan `#4CC9F0`, Display `Cinzel`, Body `Inter` / Sans-Serif bersih, Mono `IBM Plex Mono`)

Dokumen ini membedakan secara jujur antara **Observasi Langsung dari Video**, **Estimasi Kurva/Timing**, dan **Penyesuaian untuk Web & AMORFATI**.

---

## 1. Hasil Analisis Video Referensi (Urutan Kemunculan)

Analisis dilakukan secara frame-by-frame menggunakan contact sheet `2fps` (`0.0s–22.9s`) dan strip detail `4–6fps` pada 3 transisi utama (`dive_detail`, `carousel_detail`, `deep_detail`).

| Waktu | Adegan / Momen | Perilaku Animasi yang Teramati Langsung |
|---|---|---|
| `0.00s – 0.90s` | **Opening Hero (`ORIGIN`)** | Sticky translucent top navbar tetap diam di atas. Scroll mulai memicu **parallax dive**: latar langit/judul/subjudul/CTA bergeser naik dan memudar (`opacity: 1 → 0` sekitar `0.55s–0.70s`), sementara garis permukaan laut + kapal di foreground melaju naik lebih cepat. |
| `0.90s – 1.75s` | **Transisi Permukaan → Bawah Laut** | Garis air melewati viewport ke atas, membuka kanvas biru laut gelap. Blok narasi tengah (`Our Origin _`, teks pernyataan besar dengan sorotan warna aksen inline, dan tautan `MORE »`) muncul dari bawah dengan pergeseran lembut dan sorotan cahaya diagonal di latar belakang. |
| `1.75s – 3.00s` | **Masuk ke 3-Card Focus Showcase** | Tiga kartu vertikal (`01`, `02`, `03`) masuk beriringan di atas latar bawah laut. Kartu tengah (`02 Exploration`) tampil **lebih tinggi/aktif** dan memperlihatkan paragraf deskripsi penuh, sementara kartu kiri/kanan lebih ringkas. |
| `3.00s – 4.20s` | **Transisi Carousel (`Next`)** | Klik `Next` menggeser track secara horizontal (`~0.68s–0.83s` ease-out halus). Kartu `02` memendek/meredup, kartu `03` (`Organisms`) bergeser ke tengah lalu **mengembang ke bawah** menampilkan deskripsinya, diikuti indikator segmen progress di antara tombol `Previous` dan `Next`. |
| `4.80s – 6.40s` | **Deep Scene (`Oceanic Pharmacy`)** | Deretan kartu naik keluar viewport (`4.8s–5.4s`). Judul utama, paragraf, dan pasangan tombol (`Primary solid` + `Secondary outline`) turun/settle ke tengah layar (`~0.75s–0.85s`) sementara latar bawah laut/horizon muncul dari bawah dengan berkas cahaya diagonal. |
| `7.50s – 22.97s` | **Reverse Scroll & Return** | Scroll balik memutar seluruh kedalaman parallax dengan mulus ke atas melalui `Oceanic Pharmacy → Carousel → Narrative → Waterline → ORIGIN` tanpa lompatan layout. |

### Bagian yang Tidak Dapat Diamati Secara Langsung (Catatan Akurasi)
Karena video merupakan rekaman prototipe Figma desktop (`#figmadesign #parallax`):
- **State hover kursor presisi** dan micro-interaction tombol tidak terekam terpisah.
- **Perilaku breakpoint mobile** tidak ditampilkan dalam video.
- **Transisi multi-halaman (seperti sidebar Wiki/Docs)** tidak ditampilkan dalam video.
- **Koordinat exact bezier** diestimasi dari kecepatan deselerasi visual (`0.68s` & `0.78s` ease-out).

Oleh karena itu, implementasi tidak diklaim identik 100% secara matematis dengan file Figma sumber; seluruh kurva di bawah adalah kalibrasi terdekat yang mengutamakan kenyamanan baca dan performa web 60 FPS.

---

## 2. Motion Design Tokens

Didefinisikan pada `assets/css/motion.css`:

| Token | Nilai | Fungsi |
|---|---|---|
| `--motion-instant` | `120ms` | Press feedback (`scale(0.97–0.98)`) |
| `--motion-fast` | `180ms` | Hover border/link, arrow shift, copy confirmation ring |
| `--motion-base` | `320ms` | Drawer mobile, navbar depth state, filter patch notes |
| `--motion-slow` | `540ms` | Scroll-triggered dive reveal (`translate3d` + `opacity`) |
| `--motion-carousel` | `680ms` | Geser track + ekspansi tinggi deskripsi kartu aktif |
| `--motion-dive` | `780ms` | Hero arrival choreography & parallax settle |
| `--ease-tide` | `cubic-bezier(0.22, 1, 0.36, 1)` | Transisi UI & hover elegan tanpa bounce |
| `--ease-dive` | `cubic-bezier(0.16, 1, 0.3, 1)` | Deselerasi panjang untuk hero dive & carousel |
| `--stagger-step` | `75ms` | Jeda bertahap antar elemen (`data-reveal-stagger`) |

---

## 3. Komponen Reusable (`assets/css/motion.css` + `assets/js/motion.js`)

1. **Opening Hero Arrival** (`.hero-arrive-1` s.d. `.hero-arrive-5`): urutan masuk `emblem → AMORFATI → tagline → tombol aksi → strip dual IP` dengan delay `60ms → 420ms` (hanya `transform` & `opacity`, 0 layout shift).
2. **Ocean-Dive Parallax** (`[data-parallax-bg]`, `[data-parallax-hero]`): dijalankan lewat `requestAnimationFrame` + `{ passive: true }` scroll listener; latar bergerak lebih lambat, hero fade/naik halus, dan pada desktop `pointer: fine` emblem memiliki micro-parallax halus (`±5px`).
3. **Waterline Seam** (`.waterline-seam`): siluet gelombang tipis yang menyatukan fotografi masthead (`bg-masthead.jpg`) ke kanvas laut malam `#070D19`.
4. **Ambient Diagonal Rays & Motes** (`.ocean-rays`, `.ocean-motes`): berkas cahaya miring bawah laut CSS-only ultra ringan (dimatikan pada reduced motion & disederhanakan pada mobile).
5. **Interactive 3-Card Focus Carousel** (`[data-dive-carousel]`):
   - Replikasi langsung interaksi kartu `01 → 02 → 03`.
   - Kartu aktif membesar halus (`scale(1.035) translateY(-10px)`), border emas/cyan menyala, dan deskripsi mengembang dengan `grid-template-rows: 0fr → 1fr`.
   - Kontrol: tombol `Sebelumnya` / `Berikutnya`, segmen progress bar klik-able, klik kartu samping, tombol keyboard `←`/`→`, serta **touch swipe** di mobile.
6. **Reading Progress Rail** (`#am-progress`): garis `2px` gradasi Tide Cyan → Amber Gold di tepi bawah sticky navbar pada halaman baca (`Wiki`, `Guide`, `Features`, `Community`, `Updates`, `About`).
7. **Micro-Interactions**: kilau halus pada hover `.btn-primary`, flash cincin cyan `.is-copied` pada tombol salin IP/command, pergeseran panah `.link-arrow`, dan highlight sejenak `.heading-flash` saat melompat lewat TOC Wiki.

---

## 4. Pemetaan Intensitas per Halaman

| Halaman | Intensitas | Animasi Utama |
|---|---|---|
| **Home (`/`)** | Penuh (Signature) | Hero opening + parallax dive + waterline seam + narrative band + 5-pilar Focus Carousel + ocean rays + staggered Wiki directory |
| **Features (`/features/`)** | Sedang–Tinggi | Ocean rays band + **Focus Carousel 3 cabang RPG** (Combat/Crafting/Gathering) + staggered 6 pilar |
| **Wiki (`/wiki/`)** | Terkendali (Fokus Baca) | Reading progress rail + drawer slide mobile + article reveal `260ms` + search modal pop `200ms` + TOC heading flash |
| **Guide (`/guide/`)** | Sedang | Reading progress rail + alternating Gold/Cyan steps reveal + staggered platform cards & Guidebook grid |
| **Updates (`/updates/`)** | Sedang | Reading progress rail + smooth filter transition (`.patch-animate-in`) + staggered patch timeline |
| **Community (`/community/`)** | Ringan | Reading progress rail + ocean rays header + staggered link/QR cards |
| **About (`/about/`)** | Sedang | Deep horizon parallax lore band (`bg-masthead.jpg`) + ocean rays + staggered 4 alam server |

---

## 5. Responsive Motion & Aksesibilitas

- **Tablet (`≤ 960px`)**: Carousel menampilkan `2` kartu terlihat dengan swipe & tombol nav.
- **Mobile (`≤ 720px`)**: Carousel menjadi `1` kartu fokus penuh (deskripsi selalu terbaca tanpa perlu hover), amplitudo parallax diredam `45%`, partikel `.ocean-motes` disembunyikan, dan animasi hover lift dinonaktifkan agar scrolling touchscreen tetap ringan.
- **`prefers-reduced-motion: reduce`**: seluruh keyframe, scroll parallax, stagger, dan transisi panjang dinonaktifkan secara otomatis; seluruh konten langsung tampil pada `opacity: 1` dan `transform: none`.
- **Progressive Enhancement**: kelas `.am-motion-ready` hanya ditambahkan oleh JavaScript jika `prefers-reduced-motion` tidak aktif, sehingga pengunjung tanpa JS tetap melihat seluruh konten.

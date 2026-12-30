# AMORFATI Dual Resource Pack — Lite & Full (v4.5.3)

Server AMORFATI tidak lagi memaksa download Resource Pack saat join!
Mode default adalah **No Pack (Vanilla)** tanpa kotak putih tofu `[]`. Baik pemain Java maupun Bedrock cukup mengetik **`/pack`** atau **`/packs`** setelah selesai **`/login` AuthMe** untuk memilih **No Pack**, **Lite**, atau **Full**.

Unduhan manual di bawah tersinkronisasi 1:1 dengan folder Google Drive resmi:
- Java Folder: https://drive.google.com/drive/folders/1Dk0WFB412Mwc1MXvVIBpB3TZnLdok2bG?usp=drive_link
- Bedrock Folder: https://drive.google.com/drive/folders/18M5Q-DfAq7lLI1Q1uqlZuH9pp9rDpn91?usp=drive_link

## Perbandingan Paket v4.5.3 (Bedrock v4.5.2)

| File | Platform | Ukuran | Isi Utama | SHA-1 |
| --- | --- | --- | --- | --- |
| AMORFATI-Java-Lite.zip | Java 1.21.11 – 26.4 | 6.36 MB (6665991 B) | Ringan: seluruh aset inti, perbaikan font atlas `<= 256 px` bebas `[ ]`, 4 perbaikan Incendium/`.png.mcmeta` (`46` file), GUI Suite, Tool Trims & Custom Armor ringan. | `172b6dc8ff542dce1859abbd76745dde48d1f6ae` |
| AMORFATI-Java-Full.zip | Java 1.21.11 – 26.4 | 13.60 MB (14260523 B) | Lengkap: seluruh isi Lite + armor 3D penuh, 6 jubah berpivot bahu dengan fisika interpolasi `ItemDisplay`, 19 Model & Animasi Boss 3D FMM, `48` fix `.png.mcmeta`, audio & efek penuh. | `d7dd7b4a90d4c3afe08702e23342e9b1b4390a34` |
| AMORFATI-Bedrock-Lite.mcpack / .zip | Bedrock latest | 0.25 MB (265013 B) | Zero-Collision Core v4.5.2 (UUID terpisah dipertahankan): 38 attachable armor 3D, 6 jubah 3-segmen Molang, 54/54 ikon & aset visual `256×256` terverifikasi. | `e7998fe9ae9efb6cdeeb8ac463f0a26cf4cac62b` |
| AMORFATI-Bedrock-Full.mcpack / .zip | Bedrock latest | 2.15 MB (2255505 B) | Zero-Collision Core v4.5.2 (UUID asli dipertahankan): seluruh isi Lite + 19 Model & Animasi Boss 3D tanpa bentrok Geyser base. | `fe644440526c5467b58f310be62c4c6dd7a1db3d` |

## Pembaruan Utama v4.5.3

- **Penyempurnaan HUD & Font Atlas (Java Lite & Full):** Elemen antarmuka baru dikemas sebagai 1 glyph utuh di bawah batas `256×256` `FontTexture` Minecraft / ImmediatelyFast agar tampil tajam dan bebas kotak putih `[ ]`.
- **Stabilitas Cross-Play & Pengiriman `/packs`:** Sinkron dengan upgrade Geyser `2.13.0-b1359`, ViaVersion/ViaBackwards `5.13.3-SNAPSHOT`, ResourcePackManager `2.5.0`, serta pengiriman otomatis pasca-`/login` AuthMe (memperbaiki tombol *Yes/Accept* di Java & auto-delivery Bedrock).
- **Bedrock Tetap Stabil di v4.5.2:** Kedua `.mcpack` Bedrock tetap di `v4.5.2` dengan UUID asli (tanpa perubahan aset HUD khusus Java).

## Pembaruan Sebelumnya v4.5.2

- **Pembaruan Aset Visual Lintas Platform (Java & Bedrock):** Pembaruan tekstur visual `256×256` dengan orientasi UV terverifikasi untuk Java Vanilla/EMF dan Bedrock, serta pembersihan file `.mcmeta` yang tidak valid.
- **UUID Bedrock Tetap:** Kedua `.mcpack` Bedrock mempertahankan UUID asli agar upgrade bersih tanpa bentrok cache.

## Pembaruan Sebelumnya v4.5.1

- **Fix Kotak Putih `[ ]` Font Atlas (Java Lite & Full):** Menyesuaikan dimensi seluruh glyph antarmuka agar berada `<= 256 px` sehingga aman dari batas `FontTexture` Minecraft / ImmediatelyFast.
- **Bedrock Tetap Stabil:** Paket Bedrock `Lite` & `Full` mempertahankan UUID asli tanpa perubahan.

## Pembaruan Sebelumnya v4.5.0

- **Penyempurnaan Sinkronisasi Visual HUD:** Pembaruan sistem tampilan HUD lintas sesi dengan sinkronisasi halus setiap 2 tick.
- **4 Perbaikan Incendium & `.png.mcmeta` (Java Lite & Full):**
  - Sanitasi `frametime` desimal menjadi integer (46 file di Lite, 48 file di Full) serta penghapusan indeks frame di luar batas (`trinket_necklace_furyforged.png.mcmeta`).
  - Pemulihan Incendium Voltaic (`1450006`) & guard (`1450007`) di `overlay_assets_26_1/assets/minecraft/items/trident.json`.
  - Penambahan upper guard yang hilang pada 9 item `range_dispatch` Incendium (termasuk gap `1450002` di `netherite_sword.json`).
  - Guard `1450000` pada `bow.json` & `crossbow.json` agar item Incendium bertimpa trim tidak kembali ke model vanilla saat ditarik.
- **Sinkronisasi 3 Arah:** Web Wiki, Google Drive resmi, dan `/packs` in-game.

## Cara Pemasangan Manual (Opsional)

### Java Edition
1. Unduh **AMORFATI-Java-Lite.zip** atau **AMORFATI-Java-Full.zip**.
2. Buka **Options → Resource Packs → Open Pack Folder**.
3. Pindahkan file ZIP ke folder `resourcepacks` (**jangan diekstrak**).
4. Geser ke **Selected** paling atas lalu klik **Done**.

### Bedrock Edition
1. Unduh **AMORFATI-Bedrock-Lite.mcpack** atau **AMORFATI-Bedrock-Full.mcpack**.
2. Ketuk file `.mcpack` untuk impor otomatis ke Minecraft.
3. Aktifkan di **Settings → Global Resources → My Packs**.
4. Jika tekstur lama masih menempel, bersihkan cache pack lama di **Settings → Storage → Cached Data** lalu aktifkan ulang v4.5.2.

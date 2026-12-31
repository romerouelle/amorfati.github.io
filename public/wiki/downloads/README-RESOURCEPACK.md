# AMORFATI Dual Resource Pack — Lite & Full (v4.5.4)

Server AMORFATI tidak lagi memaksa download Resource Pack saat join!
Mode default adalah **No Pack (Vanilla)** tanpa kotak putih tofu `[]`. Baik pemain Java maupun Bedrock cukup mengetik **`/pack`** atau **`/packs`** setelah selesai **`/login` AuthMe** untuk memilih **No Pack**, **Lite**, atau **Full**.

Unduhan manual di bawah tersinkronisasi 1:1 dengan folder Google Drive resmi:
- Java Folder: https://drive.google.com/drive/folders/1Dk0WFB412Mwc1MXvVIBpB3TZnLdok2bG?usp=drive_link
- Bedrock Folder: https://drive.google.com/drive/folders/18M5Q-DfAq7lLI1Q1uqlZuH9pp9rDpn91?usp=drive_link

## Perbandingan Paket v4.5.4 (Java & Bedrock)

| File | Platform | Ukuran | Isi Utama | SHA-1 |
| --- | --- | --- | --- | --- |
| AMORFATI-Java-Lite.zip | Java 1.21.11 – 26.4 | 6.30 MB (6605515 B) | Ringan: seluruh aset inti + tongkat/wand sihir FMM (`80` file), **19 item Deadly Deadly Dungeon** (Fiery Axe, 14 kunci, 4 poison), font atlas `<= 256 px` bebas `[ ]`, 4 perbaikan Incendium/`.png.mcmeta`, GUI Suite, Tool Trims & Custom Armor ringan. | `98598ac8579f1e5e8a842eb18d3a5a729c89b8f2` |
| AMORFATI-Java-Full.zip | Java 1.21.11 – 26.4 | 18.61 MB (19513860 B) | Lengkap: seluruh isi Lite + **musik boss True Ending** (`dragon.ogg`, `free_the_end.ogg`), armor 3D penuh, 6 jubah berpivot bahu, 19 Model & Animasi Boss 3D FMM, audio & efek penuh. | `a2ffedb85ad90c3873f89f696954c5a5c7091a10` |
| AMORFATI-Bedrock-Lite.mcpack / .zip | Bedrock latest | 0.22 MB (234590 B) | Zero-Collision Core v4.5.4 (UUID terpisah dipertahankan): **134/134 ikon lengkap** (termasuk **Sword of Abyssal 2D + 3D attachable**), bebas 124 file bentrok FMM/RSPM, 38 attachable armor 3D, 6 jubah Molang. | `0f3571282577b2f49c37ace8aa7820dccfb0f3c8` |
| AMORFATI-Bedrock-Full.mcpack / .zip | Bedrock latest | 0.24 MB (246654 B) | Zero-Collision Core v4.5.4 (UUID asli dipertahankan): seluruh isi Lite + **Magex Ender Dragon**; 33 entitas boss 3D disajikan bersih oleh `ResourcePackManager_Bedrock.zip` v2.5.0 tanpa bentrok entity/material. | `e772f48bdfcca204f2840ce6657d7df381ce7f50` |

## Pembaruan Utama v4.5.4

- **Fix Sword of Abyssal Invisible di Bedrock:** Mendaftarkan kunci ikon `amorfati_sword_of_abyssal` (`134/134` ikon custom mapping valid) + menambahkan model 3D `models/entity/amorfati_sword_of_abyssal.geo.json` (11 kubus) dan `attachables/amorfati_sword_of_abyssal.attachable.json` di Base, Lite, dan Full.
- **Fix Custom Boss Invisible di Bedrock (Pack Zero-Collision):** Menghapus **124 file bentrok lama v4.2.0** (`entity/`, `materials/entity.material`, `models/entity/freeminecraftmodels/`, `wormhole_marker`, `equipment/elitemobs`) dari ketiga paket Bedrock agar tidak menimpa 33 entitas live FMM / 163 properti di `ResourcePackManager_Bedrock.zip` v2.5.0.
- **Fix Java Lite FMM Staves & Wands:** Menyalin `80` aset `fmm_default_arcane_staff` / `fmm_default_arcane_wand` dari Java Full ke Java Lite agar tongkat & wand sihir EliteMobs tampil di semua profil.
- **Audit Lengkap Datapack — Deadly Deadly Dungeon & True Ending:** Mengintegrasikan 19 model/tekstur & item definition `ddd-v.1.0.6` (Fiery Axe merged ke `diamond_axe.json`, 7 Normal Keys, 7 Ominous Keys, 4 Poisons) ke Java Full, Java Lite, dan `AMORFATI_Java263_MasterFix_Overlay.zip`, serta musik boss `true_ending` ke Java Full.

## Pembaruan Sebelumnya v4.5.3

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
4. Jika tekstur lama masih menempel, bersihkan cache pack lama di **Settings → Storage → Cached Data** lalu aktifkan ulang v4.5.4.

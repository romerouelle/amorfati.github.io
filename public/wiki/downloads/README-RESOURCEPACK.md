# AMORFATI Dual Resource Pack — Lite & Full (v4.5.0)

Server AMORFATI tidak lagi memaksa download Resource Pack saat join!
Mode default adalah **No Pack (Vanilla)** tanpa kotak putih tofu `[]`. Baik pemain Java maupun Bedrock cukup mengetik **`/pack`** atau **`/packs`** di dalam game untuk memilih **No Pack**, **Lite**, atau **Full**.

Unduhan manual di bawah tersinkronisasi 1:1 dengan folder Google Drive resmi:
- Java Folder: https://drive.google.com/drive/folders/1Dk0WFB412Mwc1MXvVIBpB3TZnLdok2bG?usp=drive_link
- Bedrock Folder: https://drive.google.com/drive/folders/18M5Q-DfAq7lLI1Q1uqlZuH9pp9rDpn91?usp=drive_link

## Perbandingan Paket v4.5.0

| File | Platform | Ukuran | Isi Utama | SHA-1 |
| --- | --- | --- | --- | --- |
| AMORFATI-Java-Lite.zip | Java 1.21.11 – 26.4 | 6.32 MB (6631257 B) | Ringan: seluruh isi v4.4.0 + Ender Dragon 5-Stage Boss Bar (cerah → gelap) + 4 perbaikan Incendium & `.png.mcmeta`, 11 helm kubus 64×32 ringan. | `99e37846104f113ce7454159717c002555f14fdb` |
| AMORFATI-Java-Full.zip | Java 1.21.11 – 26.4 | 13.57 MB (14225790 B) | Lengkap: seluruh isi Lite + armor 3D penuh, 6 jubah berpivot bahu dengan fisika interpolasi `ItemDisplay`, 19 Model & Animasi Boss 3D FMM, audio & efek penuh. | `26c9148e46ab25adf4c5d8521768f4b73285243e` |
| AMORFATI-Bedrock-Lite.mcpack / .zip | Bedrock latest | 0.24 MB (252320 B) | Zero-Collision Core (byte-identical v4.4.0, UUID terpisah): 38 attachable armor 3D, 6 jubah 3-segmen animasi Molang, 54/54 ikon item kustom. | `e5f3f55f1844af3703cba3abb5dd8f9abdc06a18` |
| AMORFATI-Bedrock-Full.mcpack / .zip | Bedrock latest | 2.14 MB (2242812 B) | Zero-Collision Core (byte-identical v4.4.0, UUID asli dipertahankan): seluruh isi Lite + 19 Model & Animasi Boss 3D tanpa bentrok Geyser base. | `b018adff912b74f80203357570f80bdfd83ed713` |

## Pembaruan Utama v4.5.0

- **Ender Dragon 5-Stage Layered Boss Bar (Cerah → Gelap):** 5 tahap warna bergradasi `#76FBFF → #1EC8EA → #187FD1 → #4B2EAD → #59125A → Empty Void`, dengan layer stage berikutnya terlihat halus di bawah bar aktif dan tepi depan putih `#E8FCFF`.
- **4 Perbaikan Incendium & `.png.mcmeta` (Java Lite & Full):**
  - Sanitasi `frametime` desimal menjadi integer (46 file di Lite, 48 file di Full) serta penghapusan indeks frame di luar batas (`trinket_necklace_furyforged.png.mcmeta`).
  - Pemulihan Incendium Voltaic (`1450006`) & guard (`1450007`) di `overlay_assets_26_1/assets/minecraft/items/trident.json`.
  - Penambahan upper guard yang hilang pada 9 item `range_dispatch` Incendium (termasuk gap `1450002` di `netherite_sword.json`).
  - Guard `1450000` pada `bow.json` & `crossbow.json` agar item Incendium bertimpa trim tidak kembali ke model vanilla saat ditarik.
- **Bedrock Tetap Stabil:** Paket Bedrock `Lite` & `Full` byte-identical dengan `v4.4.0` tanpa perubahan UUID.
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
4. Jika tekstur lama masih menempel, bersihkan cache pack lama di **Settings → Storage → Cached Data** lalu aktifkan ulang v4.5.0.

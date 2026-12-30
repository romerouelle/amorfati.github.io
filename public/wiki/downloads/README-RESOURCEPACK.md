# AMORFATI Dual Resource Pack — Lite & Full (v4.4.0)

Server AMORFATI tidak lagi memaksa download Resource Pack saat join!
Mode default adalah **No Pack (Vanilla)** tanpa kotak putih tofu `[]`. Baik pemain Java maupun Bedrock cukup mengetik **`/pack`** atau **`/packs`** di dalam game untuk memilih **No Pack**, **Lite**, atau **Full**.

Unduhan manual di bawah tersinkronisasi 1:1 dengan folder Google Drive resmi:
- Java Folder: https://drive.google.com/drive/folders/1Dk0WFB412Mwc1MXvVIBpB3TZnLdok2bG?usp=drive_link
- Bedrock Folder: https://drive.google.com/drive/folders/18M5Q-DfAq7lLI1Q1uqlZuH9pp9rDpn91?usp=drive_link

## Perbandingan Paket v4.4.0

| File | Platform | Ukuran | Isi Utama | SHA-1 |
| --- | --- | --- | --- | --- |
| AMORFATI-Java-Lite.zip | Java 1.21.11 – 26.4 | 6.31 MB (6618116 B) | Ringan: seluruh isi v4.3.4 + AmorfatiArmor (9 set + 2 relic + 16 material/crystal/shard), 11 helm kubus 64×32 ringan di kepala (ikon 2D di GUI), tanpa model torso/cape 3D berat. | `cd388d9d1f43023d9a25769799cef835a8989264` |
| AMORFATI-Java-Full.zip | Java 1.21.11 – 26.4 | 13.55 MB (14212653 B) | Lengkap: seluruh isi Lite + armor 3D penuh, 6 jubah berpivot bahu dengan fisika interpolasi `ItemDisplay`, 19 Model & Animasi Boss 3D FMM, audio & efek penuh. | `7ed48467bd32adb0fa08236ec36e721fae2d34a5` |
| AMORFATI-Bedrock-Lite.mcpack / .zip | Bedrock latest | 0.24 MB (252320 B) | Zero-Collision Core (UUID terpisah): seluruh isi v4.3.4 + 38 attachable armor 3D (rotasi 1.12.0 akurat), 6 jubah 3-segmen animasi Molang, 54/54 ikon item kustom. | `e5f3f55f1844af3703cba3abb5dd8f9abdc06a18` |
| AMORFATI-Bedrock-Full.mcpack / .zip | Bedrock latest | 2.14 MB (2242812 B) | Zero-Collision Core (UUID asli dipertahankan): seluruh isi Lite + 19 Model & Animasi Boss 3D tanpa bentrok Geyser base. | `b018adff912b74f80203357570f80bdfd83ed713` |

## Pembaruan Utama v4.4.0

- **AmorfatiArmor (9 Set + 2 Standalone Relics):** Metal, Berserk, Guardian, Divine, Skeleton, Wither Skeleton (GPL-3.0 Immersive Armors composites), Ignis/Void/Frost Dragon (MIT Ice and Fire: Spellbooks composites), plus Abyss Lantern Goggles & Zephyr Strider Greaves (original AMORFATI).
- **Jubah Realistis 3-Segmen:** Animasi Molang (`cape_upper` → `cape_mid` → `cape_lower`) di Bedrock untuk 6 set berjubah + model jubah berpivot bahu dengan fisika gerak ter-interpolasi di Java Full.
- **Fix Rotasi Bedrock 1.12.0:** Duri Guardian dan tanduk Skeleton mekar keluar, sayap Zephyr menghadap belakang-atas, visor Goggles miring akurat.
- **Fix Helm Java Lite:** 11 helm kubus ringan `64×32` agar helm tetap tampil di kepala pemain Java Lite.
- **Geyser v2 54/54 Mapping:** Seluruh 38 armor + 4 material + 3 upgrade crystal + 9 advancement shard terpetakan penuh.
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
4. Jika tekstur lama masih menempel, bersihkan cache pack lama di **Settings → Storage → Cached Data** lalu aktifkan ulang v4.4.0.

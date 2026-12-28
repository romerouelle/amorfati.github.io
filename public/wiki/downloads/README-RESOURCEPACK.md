# AMORFATI Dual Resource Pack — Lite (v4.1.0) & Full (Java v4.1.1 / Bedrock v4.1.0)
**AMORFATI — A Song of Tide and Amber**  
Diperbarui: `2026-12-28` (`Chronicles // 35 Restoration`)

Alamat Server Resmi:
- **Java Edition:** `amorfati.raznar.net` (Versi: `1.21.11 – 26.4`)
- **Bedrock Edition:** `amorfati.raznar.net` | Port: `19132` (Versi: `latest`)

---

## Self-Select di Dalam Game (`/pack` atau `/packs`)
Server **tidak lagi memaksa** download Resource Pack saat join:
- **Default = No Pack (Vanilla):** GUI teks vanilla bersih tanpa kotak putih tofu `[]`.
- Ketik **`/pack`** atau **`/packs`** kapan saja di game untuk memilih **No Pack**, **Lite Pack**, atau **Full Experience Pack**.
- Pilihan tersimpan permanen di server; untuk **Bedrock**, `/packs` menampilkan form download langsung `.mcpack`.

---

## Perbandingan Paket v4.1.0

| Paket | Platform | Ukuran | Isi Utama | SHA-1 |
|---|---|---|---|---|
| `AMORFATI-Java-Lite.zip` | Java `1.21.11 – 26.4` | `6.58 MB` | Ringan (52.6% lebih kecil): 100% Armor, Senjata, Trinkets, GUI v4.1 (27 skin), 49 ikon rank/class/race, Tool Trims v3.0.8 ([JoeFly](https://modrinth.com/datapack/tool-trims)). Tanpa audio besar & 3D Boss FreeMinecraftModels. | `c9ee5f7156c339978f9c75c6a5c917b7ef6f6005` |
| `AMORFATI-Java-Full.zip` | Java `1.21.11 – 26.4` | `13.91 MB` | Lengkap (`v4.1.1`): seluruh isi Lite + 19 Model & Animasi Boss 3D termasuk *Colossal Skeletal Void Horror Ender Dragon v3* (`24` tulang, `512×512`, ekor cambuk 6 segmen), audio & efek visual penuh. | `0a4eebc26d2d8d2eb42774f205e0186237d28a26` |
| `AMORFATI-Bedrock-Lite.mcpack` / `.zip` | Bedrock `latest` | `7.43 MB` | Ringan (UUID terpisah): 49 ikon `glyph_E8.png`, 3D Armor/Wings, Trinkets, Kunci & Senjata. Tanpa animasi/geometri boss 3D berat (hemat memori HP). | `ed52991411837f4d298d2fb690189b9a89a0721d` |
| `AMORFATI-Bedrock-Full.mcpack` / `.zip` | Bedrock `latest` | `8.38 MB` | Lengkap (UUID asli dipertahankan): seluruh isi Lite + 18 Model & Animasi Boss 3D (JSON terminifikasi, 100% bebas error komentar). | `48a65650e257f20197ef117ea03e1ad7539ab2ff` |

### Pembaruan Java Full v4.1.1
- Mengganti model `amorfati_ender_dragon` dengan **Colossal Skeletal Void Horror Ender Dragon v3** (`~23.75×6.94×24.50` blok, `207` cube, `24` tulang teranimasi, atlas `512×512` obsidian/tulang/membran darah gelap + mata/jantung emissive, pose terbang natural & ekor cambuk S-wave `6` segmen `±14°..±38°`).

### Perbaikan Teknis v4.1.0 (`FAILED_RELOAD` Fix)
- Menghapus 4 path aset ilegal (`LICENSE.txt`, 2 file `" - Copy"`, dan huruf besar `T_revenants_gravecleaver.png`).
- Menghapus shader inti bermasalah (`stellarity/shaders/**` & `overlay_assets_*/assets/minecraft/shaders/**`).
- Deduplikasi `atlases/gui.json` & `atlases/items.json`, serta migrasi referensi `minecraft:trim_base` / `minecraft:trim/*` ke `minecraft:trims/color_palettes/*`.
- Menambahkan skin GUI ke-27 **`resource_packs` (`U+E645`)** serta penyelarasan 1:1 seluruh 22 menu DeluxeMenus.
- Minifikasi 100% JSON Java & Bedrock (menghapus komentar JSON pada Bedrock).

---

## A. Cara Pasang Manual — Minecraft Java Edition (`1.21.11 – 26.4`)
1. Unduh **`AMORFATI-Java-Lite.zip`** atau **`AMORFATI-Java-Full.zip`**.
2. Buka **Options -> Resource Packs -> Open Pack Folder**.
3. Pindahkan file `.zip` ke folder `resourcepacks` (**jangan diekstrak**).
4. Geser ke sisi **Selected** (paling atas), klik **Done**, atau tekan `F3 + T` jika tekstur belum termuat.

## B. Cara Pasang Manual — Minecraft Bedrock Edition (`latest`)
1. Unduh **`.mcpack`** (`Lite` atau `Full`) lalu buka dengan **Minecraft** untuk impor otomatis.
2. Atau unduh **`.zip`** lalu ekstrak ke folder `resource_packs/AMORFATI_v4_1/`.
3. Aktifkan di **Settings -> Global Resources -> My Packs**.
4. Jika tekstur lama menempel, hapus cache pack lama di **Settings -> Storage -> Cached Data** lalu aktifkan ulang v4.1.0.

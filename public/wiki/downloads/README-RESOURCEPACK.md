# AMORFATI Dual Resource Pack — Lite & Full (v4.3.1)
**AMORFATI — A Song of Tide and Amber**  
Diperbarui: `2026-12-29` (`Chronicles // 36 Boss Exclusives & PvP Overhaul`)

Alamat Server Resmi:
- **Java Edition:** `amorfati.raznar.net` (Versi: `1.21.11 – 26.4`)
- **Bedrock Edition:** `amorfati.raznar.net` | Port: `19132` (Versi: `latest`)

---

## Self-Select di Dalam Game (`/pack` atau `/packs`)
Server **tidak lagi memaksa** download Resource Pack saat join (pengingat otomatis setiap `30 menit` in-game):
- **Default = No Pack (Vanilla):** GUI teks vanilla bersih tanpa kotak putih tofu `[]`.
- Ketik **`/pack`** atau **`/packs`** kapan saja di game untuk memilih **No Pack**, **Lite Pack**, atau **Full Experience Pack**.
- Pilihan tersimpan permanen di server; link manual di Web Wiki, Google Drive resmi (`JAWA` / `BUGROCK`), dan `/packs manual` tersinkronisasi 1:1.

---

## Perbandingan Paket v4.3.1

| Paket | Platform | Ukuran | Isi Utama | SHA-1 |
|---|---|---|---|---|
| `AMORFATI-Java-Lite.zip` | Java `1.21.11 – 26.4` | `6.69 MB` (`7,013,640 B`) | Ringan: ikon **hati merah pixel-art** First-Join Achievement Toast (`apple` CMD `7789001`), Fix Incendium (`56` threshold), atlas 26.3 Armor Trims bersih, ToolTrims terurut, `192` PNG RGBA, `16` Boss Exclusive unik, GUI v4.1. | `005c6043812a0f4e73cc96db4cbdbfbe7eec514a` |
| `AMORFATI-Java-Full.zip` | Java `1.21.11 – 26.4` | `14.01 MB` (`14,689,578 B`) | Lengkap: seluruh isi Lite + `19` Model & Animasi Boss 3D termasuk *Colossal Skeletal Void Horror Ender Dragon v3.1* (`24` tulang, `512×512`), audio & efek visual penuh. | `f6eb3cda3fa361019d8cedfe217566568784a5d4` |
| `AMORFATI-Bedrock-Lite.mcpack` / `.zip` | Bedrock `latest` | `0.15 MB` (`152,775 B`) | Zero-Collision Core (UUID terpisah): bebas `7.169` file hash usang RSPM, `16` ikon Boss Exclusive unik, `49` ikon `glyph_E8.png`, 3D Armor/Wings, Trinkets, Kunci & Senjata. | `feb08a9e9580513a1be34db17fd6223863623197` |
| `AMORFATI-Bedrock-Full.mcpack` / `.zip` | Bedrock `latest` | `2.05 MB` (`2,153,150 B`) | Zero-Collision Core (UUID asli dipertahankan): seluruh isi Lite + `19` Model & Animasi Boss 3D bersih tanpa bentrok Geyser base. | `e494e05ec3631c782607d27e2e0e9be6806d2be8` |

### Pembaruan Utama v4.3.1
- **Ikon First-Join Achievement Toast (`amorfati:achievement_heart`):** Tekstur pixel-art hati merah `16×16` simetris (`colorType=6` RGBA) pada `minecraft:apple` CMD `7789001` — pemain No Pack tetap melihat apel vanilla bersih (0 risiko checkerboard).
- **Sinkronisasi 3 Arah:** GitHub Pages (`version.json` & `server-data*.json`), Google Drive resmi (`JAWA` & `BUGROCK`), dan `/pack` di server (`packs sync`) identik byte-per-byte.
- **Semua perbaikan v4.3.0:** Pemulihan `56` threshold Incendium, atlas 26.3 Armor Trims bersih, pengurutan ToolTrims, konversi `192` PNG indexed ke 32-bit RGBA, serta pembersihan hash usang RSPM pada Bedrock.

---

## A. Cara Pasang Manual — Minecraft Java Edition (`1.21.11 – 26.4`)
1. Unduh **`AMORFATI-Java-Lite.zip`** atau **`AMORFATI-Java-Full.zip`**.
2. Buka **Options -> Resource Packs -> Open Pack Folder**.
3. Pindahkan file `.zip` ke folder `resourcepacks` (**jangan diekstrak**).
4. Geser ke sisi **Selected** (paling atas), klik **Done**, atau tekan `F3 + T` jika tekstur belum termuat.

## B. Cara Pasang Manual — Minecraft Bedrock Edition (`latest`)
1. Unduh **`.mcpack`** (`Lite` atau `Full`) lalu buka dengan **Minecraft** untuk impor otomatis.
2. Atau unduh **`.zip`** lalu ekstrak ke folder `resource_packs/AMORFATI_v4_3/`.
3. Aktifkan di **Settings -> Global Resources -> My Packs**.
4. Jika tekstur lama menempel, hapus cache pack lama di **Settings -> Storage -> Cached Data** lalu aktifkan ulang v4.3.1.

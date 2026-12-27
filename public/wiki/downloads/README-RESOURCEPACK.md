# AMORFATI Resource Pack — Panduan Pemasangan Manual (v4.0.0)
**AMORFATI — A Song of Tide and Amber**  
Diperbarui: `2026-12-28` (`Chronicles // 33 Live`)

Alamat Server Resmi:
- **Java Edition:** `amorfati.raznar.net` (Versi: `1.21.11 – 26.4`)
- **Bedrock Edition:** `amorfati.raznar.net` | Port: `19132` (Versi: `latest`)

Paket ini berisi Resource Pack resmi AMORFATI **v4.0.0** yang menggabungkan:
- **49 ikon Classic Pixel Square** (31 Rank AlonsoLeagues, 3 Race, 10 Class, VIP, OWNER, ADMIN, DEV, HELPER) + font PUA `\uE800 – \uE844`
- **Custom GUI Suite v4.0.0 (`176×224` native pixel-art, Java):** 26 skin DeluxeMenus & AmorfatiCore bergaya midnight navy & double filigree emas antik, 32 ikon GUI (termasuk 5 model kunci crate berbeda: Wave, Amber, Echo, Lumina, Destiny) — 100% bebas kotak tofu `[]`
- **Tool Trims v3.0.8 (Java, kredit [JoeFly](https://modrinth.com/datapack/tool-trims)):** overlay visual 4 motif trim (`Linear`, `Tracks`, `Charge`, `Frost`) untuk 46 senjata/tool vanilla dengan 11 warna material tanpa menimpa senjata kustom AMORFATI
- **5 set Armor Full 3D BBModel** (`Tidewatcher`, `Ambercrest`, `Abyssal`, `Lumina`, `Destiny Helm`) + **Sword of Abyssal** + **18 Model 3D Boss**
- **52 ikon Trinkets** (`16` AMORFATI + `36` ValhallaTrinkets, `96` pemetaan `enchanted_book.json`) & **77 model/tekstur senjata ValhallaMMO**
- **26 tekstur kunci pixel-art 16×16** (**21 Dungeon Key DnT** + **5 AMORFATI Crate Key**: Wave, Amber, Echo, Lumina, Destiny)
- Bundel aset server (`Stellarity`, `MoreSwords`, `ValhallaMMO`, `Fantasy Weapons`, `EliteMobs`, `FreeMinecraftModels`)

---

## Kebijakan Update Manual ZIP
- Server menyediakan auto-resourcepack (`ResourcePackManager` + Geyser) bagi pemain yang mengizinkan download otomatis saat bergabung.
- Untuk pemasangan manual dari ZIP/`.mcpack` ini, pembaruan versi mendatang **harus diunduh ulang dan dipasang secara manual** melalui halaman Download resmi di **AMORFATI Wiki** atau Google Drive resmi.

---

## A. Cara Pasang — Minecraft Java Edition (`1.21.11 – 26.4`)
1. Unduh file **`AMORFATI-Java-ResourcePack.zip`**.
2. Jalankan Minecraft Java Edition, masuk ke menu **Options -> Resource Packs -> Open Pack Folder**.
3. Pindahkan file **`AMORFATI-Java-ResourcePack.zip`** ke dalam folder `resourcepacks` (**JANGAN diekstrak**).
4. Kembali ke game, klik ikon panah pada **AMORFATI** untuk memindahkannya ke daftar **Selected** di bagian paling atas, lalu klik **Done**.
5. **Jika ikon atau GUI belum berubah**: Pastikan `pack.mcmeta` terdeteksi di daftar pack, lalu tekan `F3 + T` di dalam game untuk memuat ulang tekstur.

---

## B. Cara Pasang — Minecraft Bedrock Edition (`latest` · `Android / iOS / Windows`)
1. **Opsi Termudah (`.mcpack`)**: Unduh **`AMORFATI-Bedrock-ResourcePack.mcpack`** lalu ketuk/klik dua kali file tersebut dan pilih **Buka dengan Minecraft** untuk impor otomatis (UUID dipertahankan sehingga otomatis menimpa versi lama).
2. **Opsi Manual (`.zip`)**:
   - **Android**: Unduh **`AMORFATI-Bedrock-ResourcePack.zip`**, ekstrak isi foldernya menggunakan ZArchiver/Files ke folder:
     `Android/data/com.mojang.minecraftpe/files/games/com.mojang/resource_packs/AMORFATI_v4/`
     *(Pastikan `manifest.json`, `font/`, `textures/`, dan `attachables/` berada langsung di dalam folder tersebut, bukan di dalam folder ganda).*
   - **Windows 10/11**: Ekstrak isi ZIP ke:
     `%LocalAppData%\Packages\Microsoft.MinecraftUWP_8wekyb3d8bbwe\LocalState\games\com.mojang\resource_packs\AMORFATI_v4\`
3. Buka Minecraft -> **Settings -> Global Resources -> My Packs** -> aktifkan **AMORFATI Unified Resource Pack (Bedrock) v4.0.0**.
4. **Tips Troubleshooting**: Jika ikon atau armor lama masih menempel, buka **Settings -> Storage -> Cached Data**, hapus cache Resource Pack AMORFATI versi lama, lalu aktifkan kembali v4.0.0.

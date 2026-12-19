# AMORFATI Website — Project Structure

Website dibangun sebagai arsitektur statis Multi-Page terintegrasi pada **GitHub Pages** (`https://romerouelle.github.io/amorfati.github.io/`) dengan satu sumber desain (`assets/css/design-system.css` + `assets/js/site-shell.js`) dan satu sumber data server (`wiki/data/server-data.json`).

```text
amorfati.github.io/
├── .nojekyll
├── DESIGN_SYSTEM.md
├── PROJECT_STRUCTURE.md
├── index.html                  # Home — Landing Page (Hero Poster, IP Java/Bedrock, Highlight Grid, Wiki Preview)
├── guide/index.html            # Guide / Player Handbook (Java, Bedrock Android/PC, Voice Chat, 18-Hal Book, FAQ)
├── features/index.html         # Features (6 Pilar RPG, Races, Classes, Party, Status Fitur Live/Disabled)
├── community/index.html        # Community (Linktree, QR Code, Instagram @amorfati_mc, Vote, Rules)
├── updates/index.html          # Updates & Patch Notes (Filterable Chronicles // 11 – 15)
├── about/index.html            # About (Filosofi Amor Fati, Konsep Tide & Amber, 4 World, Visi)
├── assets/
│   ├── favicon.ico
│   ├── css/
│   │   └── design-system.css   # Master poster tokens, frame, cards, medals, navbar, footer
│   ├── js/
│   │   └── site-shell.js       # Shared navigation, mobile drawer, copy IP, toast & poster footer
│   └── img/
│       ├── amorfati-logo.png   # Emblem asli 3 cincin emas AMORFATI
│       ├── backdrop-harbor.jpg # Lanskap teluk malam sinematik poster
│       ├── qr-linktree.svg     # QR resmi Linktree
│       └── medals/             # 16 medali bundar RPG konsisten dengan poster
└── wiki/                       # AMORFATI Wiki — The Complete Adventurer's Encyclopedia (12 Kategori)
    ├── index.html
    ├── version.json
    ├── assets/
    │   ├── wiki.css
    │   ├── wiki-bundle.js      # Bundel data offline-compatible (auto-generated)
    │   └── app.js
    ├── data/
    │   ├── server-data.json    # Single source of truth data server (C15)
    │   └── guidebook-pages.json
    ├── downloads/
    │   ├── AMORFATI-Java-ResourcePack.zip
    │   ├── AMORFATI-Bedrock-ResourcePack.zip
    │   ├── AMORFATI-Bedrock-ResourcePack.mcpack
    │   └── README-RESOURCEPACK.md
    └── scripts/
        └── sync-docs.mjs
```

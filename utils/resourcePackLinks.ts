/**
 * ============================================================================
 * LINK DOWNLOAD RESMI AMORFATI RESOURCE PACK — LOCKED / JANGAN DIUBAH!
 * ============================================================================
 * Semua update rilis (Lite/Full, Java/Bedrock) selalu diunggah ke DUA folder
 * Google Drive tetap ini. Saat menaikkan versi (mis. V4.2.2 -> V4.2.3), cukup
 * perbarui nomor versi, changelog, ukuran file, dan SHA-256 — JANGAN mengubah
 * URL di bawah ini. Perubahan pada file ini akan menggagalkan build otomatis
 * lewat `scripts/verify-download-links.mjs`.
 * ============================================================================
 */
export const RESOURCE_PACK_DRIVE_LINKS = Object.freeze({
  java: 'https://drive.google.com/drive/folders/1Dk0WFB412Mwc1MXvVIBpB3TZnLdok2bG?usp=drive_link',
  bedrock: 'https://drive.google.com/drive/folders/18M5Q-DfAq7lLI1Q1uqlZuH9pp9rDpn91?usp=drive_link'
} as const)

export type ResourcePackPlatformKey = keyof typeof RESOURCE_PACK_DRIVE_LINKS

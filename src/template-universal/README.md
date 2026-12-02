# Template Website Portofolio & Kreator Universal (`src/template-universal/`)

Folder ini siap dikloning langsung untuk setiap pesanan klien, lengkap dengan efek visual interaktif (partikel terhubung, custom cursor, 3D card tilt, spotlight, & scroll reveal) serta ikon SVG vektor custom.

## Link Demo Langsung per Kategori
- **Portofolio Video Editor:** `/demo?niche=editor`
- **Desainer & Ilustrator:** `/demo?niche=illustrator`
- **Profil Kreator & VTuber:** `/demo?niche=creator` *(atau `?niche=vtuber` — khusus pusat profil, jadwal live/konten, & komunitas tanpa menu jualan jasa)*
- **Portofolio Fotografer:** `/demo?niche=photographer`

## Parameter Tingkatan Paket (`?pkg=`)
- **`?pkg=dasar` (`Rp100.000`):** Profil & Status + Galeri Karya (Filter Kategori + Google Sheets) + Kontak & Sosmed.
- **`?pkg=menengah` (`Rp175.000`):** Paket Dasar + Kalkulator Estimasi Order WA *(khusus Jasa)* ATAU Profil Detail/Lore & Jadwal Mingguan *(khusus Kreator & VTuber)* + Testimoni/Komunitas + FAQ.
- **`?pkg=lengkap` (`Rp250.000`):** Paket Menengah + Mode 2 Bahasa (`ID / EN`) + Dual Theme (`Dark / Light`) + Ketentuan Kerja Sama (ToS) / Statistik Media Kit.

## Cara Kloning untuk Klien (1–2 Menit)
1. Salin `src/template-universal/` dan jadikan `src/pages/demo.astro` sebagai `src/pages/index.astro` di proyek klien.
2. Buka `src/template-universal/config/site.config.ts`:
   - Ubah `isDemoMode: false` (panel simulasi paket otomatis hilang).
   - Atur `defaultNiche` (`'editor' | 'illustrator' | 'creator' | 'photographer'`).
   - Sesuaikan `modules` mengikuti `PACKAGE_TIER_PRESETS` paket yang dibayar klien.
   - Isi `googleSheets.sheetId` dengan ID Google Sheets klien (akses Share = **Viewer**).

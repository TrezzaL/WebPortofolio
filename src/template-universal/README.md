# Template Portofolio Kreatif Universal (`src/template-universal/`)

Folder ini terisolasi penuh dari komponen portofolio pribadi (`/`), sehingga siap langsung disalin ke proyek baru saat ada klien yang order.

## Link Demo Cepat (Mode Jualan)
- **Video Editor (default):** `/demo?niche=editor`
- **Ilustrator / Desainer:** `/demo?niche=illustrator`
- **VTuber Lite:** `/demo?niche=vtuber`
- **Fotografer:** `/demo?niche=photographer`
- **Simulasi Paket Tertentu:** tambahkan `&pkg=mini` (`Rp75rb`), `&pkg=basic` (`Rp100rb`), `&pkg=vtuber` (`Rp150rb`), atau `&pkg=pro` (`Rp225–300rb`).
- **Tes Live Google Sheets:** tambahkan `&sheet=ID_GOOGLE_SHEETS` pada URL demo.

## Cara Kloning untuk Klien Baru (1–2 Menit)
1. Buat proyek Astro + Tailwind baru (atau duplikat repo ini), lalu salin folder `src/template-universal/`, `public/demo-assets/` (opsional), dan jadikan `src/pages/demo.astro` sebagai `src/pages/index.astro`.
2. Buka `src/template-universal/config/site.config.ts`:
   - Ubah `isDemoMode: false` *(otomatis menyembunyikan bar demo di atas)*.
   - Pilih `defaultNiche` (`'editor' | 'illustrator' | 'vtuber' | 'photographer'`).
   - Sesuaikan `modules` (nyalakan/matikan fitur sesuai paket yang dibayar klien).
   - Tempel ID spreadsheet klien di `googleSheets.sheetId` (pastikan akses Share Google Sheets = **Anyone with the link → Viewer**).
   - Isi `clientOverride` untuk data cadangan awal agar tampilan langsung muncul instan sebelum data Sheets selesai dimuat.

## Struktur Tab Google Sheets yang Didukung
1. **Tab `Pengaturan`** *(Kolom `Kunci` | `Isi`)*:
   `status` (`OPEN`/`CLOSE`), `nama`, `tagline`, `bio`, `avatar_url`, `lokasi`, `whatsapp`, `discord`, `ig`, `youtube`, `tiktok`, `x`, `saweria`, `trakteer`.
2. **Tab `Karya` atau `Portofolio`**:
   - Format simpel (`panduan-update-konten.pdf`): `Judul` | `Kategori` | `Link Video` | `Tampilkan` (`YA`/`TIDAK`).
   - Format universal lengkap: `judul` | `kategori` | `tipe_media` (`youtube`/`gdrive`/`image`/`link`) | `rasio` (`16:9`/`9:16`/`1:1`/`4:5`) | `media_url` | `thumbnail_url` | `deskripsi_singkat` | `tools` | `tampilkan`.
3. **Tab `RateCard`** *(opsional)*: `nama_paket` | `kategori` | `harga_mulai` | `estimasi_pengerjaan` | `detail_fitur` | `satuan`.
4. **Tab `Testimoni`** *(opsional)*: `nama_klien` | `peran_atau_channel` | `isi_ulasan` | `rating`.
5. **Tab `Jadwal`** *(VTuber Lite opsional)*: `hari` | `jam` | `acara` | `platform`.

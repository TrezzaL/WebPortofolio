import type { PackageTierKey, ModuleToggles, SiteConfig } from '../types';

/**
 * KONFIGURASI UTAMA TEMPLATE PORTOFOLIO UNIVERSAL
 * ----------------------------------------------
 * Cara ubah dari Web Demo -> Web Klien:
 * 1. Ubah `isDemoMode` menjadi `false`.
 * 2. Pilih `defaultNiche` ('editor' | 'illustrator' | 'vtuber' | 'photographer').
 * 3. Sesuaikan `modules` (atau ikuti preset paket) sesuai paket yang dibeli klien.
 * 4. Isi `googleSheets.sheetId` dengan ID Google Sheets klien (pastikan akses Viewer).
 * 5. Opsional: Isi `clientOverride` sebagai data cadangan awal sebelum Sheets dimuat.
 */
export const siteConfig: SiteConfig = {
  isDemoMode: true,
  defaultNiche: 'editor',
  defaultPackageTier: 'pro',
  defaultTheme: 'dark',
  defaultLang: 'id',

  googleSheets: {
    // Contoh: dari URL https://docs.google.com/spreadsheets/d/1AbC.../edit -> isi '1AbC...'
    sheetId: '',
    tabs: {
      settings: 'Pengaturan',
      works: 'Karya',
      worksFallback: 'Portofolio', // Kompatibel dengan panduan-update-konten.pdf sebelumnya
      rateCard: 'RateCard',
      testimonials: 'Testimoni',
      schedule: 'Jadwal',
    },
    cacheTtlMs: 60_000,
  },

  modules: {
    showcase: true,
    sheetsSync: true,
    vtuberSchedule: true,
    donationLinks: true,
    rateCardStatic: true,
    rateCardInteractive: true,
    tosFaq: true,
    testimonials: true,
    bilingual: true,
    dualTheme: true,
  },

  // Khusus mode demo untuk tombol "Order Web Seperti Ini"
  sellerInfo: {
    brandName: 'Choirul Rizal Web Studio',
    whatsappNumber: '6282115377730',
    portfolioUrl: '/',
  },
};

/**
 * Preset toggle fitur per paket jualan (dipakai di Demo Switcher & referensi cloning klien)
 */
export const PACKAGE_TIER_PRESETS: Record<
  PackageTierKey,
  {
    label: string;
    priceLabel: string;
    summaryId: string;
    summaryEn: string;
    modules: ModuleToggles;
  }
> = {
  mini: {
    label: 'Paket Mini',
    priceLabel: 'Rp75rb',
    summaryId: 'Link-in-bio custom: profil, status Open/Close, sosmed & donasi.',
    summaryEn: 'Custom link-in-bio: profile, Open/Close status, socials & donations.',
    modules: {
      showcase: false,
      sheetsSync: false,
      vtuberSchedule: false,
      donationLinks: true,
      rateCardStatic: false,
      rateCardInteractive: false,
      tosFaq: false,
      testimonials: false,
      bilingual: false,
      dualTheme: false,
    },
  },
  basic: {
    label: 'Paket Dasar',
    priceLabel: 'Rp100rb',
    summaryId: 'Profil + Galeri karya filter kategori + update mandiri Google Sheets.',
    summaryEn: 'Profile + Filtered gallery + self-update via Google Sheets.',
    modules: {
      showcase: true,
      sheetsSync: true,
      vtuberSchedule: false,
      donationLinks: false,
      rateCardStatic: false,
      rateCardInteractive: false,
      tosFaq: false,
      testimonials: false,
      bilingual: false,
      dualTheme: false,
    },
  },
  vtuber: {
    label: 'VTuber Lite',
    priceLabel: 'Rp150rb',
    summaryId: 'Tema karakter & lore + jadwal live mingguan + klip & donasi Saweria.',
    summaryEn: 'Character lore + weekly live schedule + clips & donation links.',
    modules: {
      showcase: true,
      sheetsSync: true,
      vtuberSchedule: true,
      donationLinks: true,
      rateCardStatic: true,
      rateCardInteractive: false,
      tosFaq: false,
      testimonials: false,
      bilingual: false,
      dualTheme: true,
    },
  },
  pro: {
    label: 'Paket Pro',
    priceLabel: 'Rp225–300rb',
    summaryId: 'Semua fitur + Rate Card Interaktif WA + Testimoni + ToS/FAQ + ID/EN.',
    summaryEn: 'Full suite + Interactive Rate Card WA + Reviews + ToS/FAQ + ID/EN.',
    modules: {
      showcase: true,
      sheetsSync: true,
      vtuberSchedule: true,
      donationLinks: true,
      rateCardStatic: true,
      rateCardInteractive: true,
      tosFaq: true,
      testimonials: true,
      bilingual: true,
      dualTheme: true,
    },
  },
};

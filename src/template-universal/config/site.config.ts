import type { IconName } from '../utils/icons';
import type { ModuleToggles, PackageTierKey, SiteConfig } from '../types';

export const siteConfig: SiteConfig = {
  isDemoMode: true,
  defaultNiche: 'editor',
  defaultPackageTier: 'menengah',
  defaultTheme: 'dark',
  defaultLang: 'id',

  googleSheets: {
    sheetId: '',
    tabs: {
      settings: 'Pengaturan',
      works: 'Karya',
      worksFallback: 'Portofolio',
      rateCard: 'RateCard',
      testimonials: 'Testimoni',
      schedule: 'Jadwal',
    },
    cacheTtlMs: 60_000,
  },

  modules: {
    showcase: true,
    sheetsSync: true,
    creatorHubInfo: true,
    rateEstimator: true,
    testimonials: true,
    faq: true,
    proExtras: false,
    bilingual: false,
    dualTheme: false,
  },

  sellerInfo: {
    brandName: 'Choirul Rizal',
    whatsappNumber: '6282115377730',
    portfolioUrl: '/',
  },
};

export const PACKAGE_TIER_PRESETS: Record<
  PackageTierKey,
  {
    labelId: string;
    labelEn: string;
    priceLabel: string;
    iconName: IconName;
    summaryServiceId: string;
    summaryCreatorId: string;
    highlightsId: string[];
    modules: ModuleToggles;
  }
> = {
  dasar: {
    labelId: 'Paket Dasar',
    labelEn: 'Basic Tier',
    priceLabel: 'Rp100.000',
    iconName: 'layersBasic',
    summaryServiceId: 'Fokus esensial: Profil, Status Komisi, Galeri Karya + Filter Kategori, Update Mandiri Google Sheets, & Kontak Langsung.',
    summaryCreatorId: 'Fokus esensial: Identitas Kreator/VTuber, Status Aktif, Video/Klip Unggulan, Tautan Sosmed & Dukungan Saweria/Trakteer.',
    highlightsId: ['Profil & Status', 'Galeri Karya + Filter', 'Update Google Sheets', 'Kontak & Sosmed'],
    modules: {
      showcase: true,
      sheetsSync: true,
      creatorHubInfo: false,
      rateEstimator: false,
      testimonials: false,
      faq: false,
      proExtras: false,
      bilingual: false,
      dualTheme: false,
    },
  },
  menengah: {
    labelId: 'Paket Menengah',
    labelEn: 'Standard Tier',
    priceLabel: 'Rp175.000',
    iconName: 'layersPlus',
    summaryServiceId: 'Semua fitur Paket Dasar + Kalkulator Estimasi Harga (Auto-Order WA), Section Testimoni Klien, & Tanya Jawab (FAQ).',
    summaryCreatorId: 'Semua fitur Paket Dasar + Biodata/Lore Karakter, Jadwal Live/Konten Mingguan, Sorotan Komunitas, & FAQ Penggemar.',
    highlightsId: ['Semua Paket Dasar', 'Kalkulator Harga / Jadwal Live', 'Testimoni / Komunitas', 'FAQ Interaktif'],
    modules: {
      showcase: true,
      sheetsSync: true,
      creatorHubInfo: true,
      rateEstimator: true,
      testimonials: true,
      faq: true,
      proExtras: false,
      bilingual: false,
      dualTheme: false,
    },
  },
  lengkap: {
    labelId: 'Paket Lengkap',
    labelEn: 'Pro Tier',
    priceLabel: 'Rp250.000',
    iconName: 'crownPro',
    summaryServiceId: 'Semua fitur Paket Menengah + Mode 2 Bahasa (ID/EN), Dual Theme (Dark/Light), & Kartu Ketentuan Kerja Sama (ToS).',
    summaryCreatorId: 'Semua fitur Paket Menengah + Mode 2 Bahasa (ID/EN), Dual Theme (Dark/Light), & Ringkasan Media Kit Kolaborasi Brand.',
    highlightsId: ['Semua Paket Menengah', '2 Bahasa (ID / EN)', 'Dual Theme (Dark / Light)', 'ToS / Media Kit'],
    modules: {
      showcase: true,
      sheetsSync: true,
      creatorHubInfo: true,
      rateEstimator: true,
      testimonials: true,
      faq: true,
      proExtras: true,
      bilingual: true,
      dualTheme: true,
    },
  },
};

export function resolvePackageTier(raw?: string | null): PackageTierKey {
  if (!raw) return siteConfig.defaultPackageTier;
  const v = raw.trim().toLowerCase();
  if (v === 'dasar' || v === 'basic' || v === 'mini') return 'dasar';
  if (v === 'menengah' || v === 'standard' || v === 'vtuber') return 'menengah';
  if (v === 'lengkap' || v === 'pro' || v === 'full') return 'lengkap';
  return siteConfig.defaultPackageTier;
}

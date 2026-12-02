import type { IconName } from './utils/icons';

export type NicheKey = 'editor' | 'illustrator' | 'creator' | 'photographer';

export type NicheArchetype = 'service' | 'creator_hub';

export type PackageTierKey = 'dasar' | 'menengah' | 'lengkap';

export type MediaType = 'youtube' | 'gdrive' | 'image' | 'link' | 'demo-reel';

export type AspectRatio = '16:9' | '9:16' | '1:1' | '4:5';

export interface LocalizedText {
  id: string;
  en: string;
}

export interface ModuleToggles {
  showcase: boolean;
  sheetsSync: boolean;
  creatorHubInfo: boolean; // Paket Menengah+ (khusus Kreator & VTuber: Profil/Lore + Jadwal Mingguan)
  rateEstimator: boolean;  // Paket Menengah+ (khusus Jasa: Daftar Paket + Kalkulator Estimasi WA)
  testimonials: boolean;   // Paket Menengah+ (Ulasan Klien / Sorotan Komunitas)
  faq: boolean;            // Paket Menengah+ (Tanya Jawab)
  proExtras: boolean;      // Paket Lengkap (Ketentuan ToS Jasa / Statistik Media Kit Kreator)
  bilingual: boolean;      // Paket Lengkap (ID / EN)
  dualTheme: boolean;      // Paket Lengkap (Dark / Light)
}

export interface SocialLink {
  label: string;
  handle: string;
  url: string;
  kind: 'whatsapp' | 'discord' | 'instagram' | 'youtube' | 'tiktok' | 'x' | 'saweria' | 'trakteer' | 'sociabuzz' | 'email' | 'link';
}

export interface WorkItem {
  id: string;
  title: string;
  titleEn?: string;
  category: string;
  mediaType: MediaType;
  ratio: AspectRatio;
  mediaUrl: string;
  thumbnailUrl: string;
  description: string;
  descriptionEn?: string;
  tools?: string[];
  visible?: boolean;
}

export interface RateServiceItem {
  id: string;
  name: LocalizedText;
  category: LocalizedText;
  basePrice: number;
  unit: LocalizedText;
  eta: LocalizedText;
  features: { id: string[]; en: string[] };
  popular?: boolean;
}

export interface RateAddonItem {
  id: string;
  name: LocalizedText;
  price: number;
  isMultiplier?: boolean;
}

export interface TestimonialItem {
  id: string;
  clientName: string;
  roleOrChannel: string;
  quote: LocalizedText;
  rating: number;
}

export interface FaqItem {
  question: LocalizedText;
  answer: LocalizedText;
}

export interface ScheduleItem {
  day: LocalizedText;
  time: string;
  title: LocalizedText;
  platform: string;
  isHighlight?: boolean;
}

export interface CreatorHubProfile {
  personaFacts: { label: LocalizedText; value: string }[];
  communityTags: string[];
  schedule: ScheduleItem[];
  mediaKitStats: { metric: string; label: LocalizedText; detail: LocalizedText }[];
}

export interface NicheProfileData {
  niche: NicheKey;
  archetype: NicheArchetype;
  nicheLabel: LocalizedText;
  iconName: IconName;
  accentPreset: NicheKey;
  brandName: string;
  handle: string;
  roleTitle: LocalizedText;
  headlineTop: LocalizedText;
  headlineHighlight: LocalizedText;
  bio: LocalizedText;
  avatarUrl: string;
  status: 'OPEN' | 'CLOSE';
  statusNote: LocalizedText;
  location: string;
  tools: string[];
  stats: { value: string; label: LocalizedText }[];
  socials: SocialLink[];
  donations: SocialLink[];
  whatsappNumber: string;
  primaryCtaLabel: LocalizedText;
  secondaryCtaLabel: LocalizedText;
  worksBadge: LocalizedText;
  worksTitle: LocalizedText;
  worksSubtitle: LocalizedText;
  works: WorkItem[];
  rateServices: RateServiceItem[];
  rateAddons: RateAddonItem[];
  testimonialsTitle: LocalizedText;
  testimonialsBadge: LocalizedText;
  testimonials: TestimonialItem[];
  tosTitle: LocalizedText;
  tosPoints: LocalizedText[];
  faqs: FaqItem[];
  creatorHub?: CreatorHubProfile;
}

export interface SiteConfig {
  isDemoMode: boolean;
  defaultNiche: NicheKey;
  defaultPackageTier: PackageTierKey;
  defaultTheme: 'dark' | 'light';
  defaultLang: 'id' | 'en';
  googleSheets: {
    sheetId: string;
    tabs: {
      settings: string;
      works: string;
      worksFallback: string;
      rateCard: string;
      testimonials: string;
      schedule: string;
    };
    cacheTtlMs: number;
  };
  modules: ModuleToggles;
  sellerInfo: {
    brandName: string;
    whatsappNumber: string;
    portfolioUrl: string;
  };
  clientOverride?: Partial<NicheProfileData>;
}

export type NicheKey = 'editor' | 'illustrator' | 'vtuber' | 'photographer';

export type PackageTierKey = 'mini' | 'basic' | 'vtuber' | 'pro';

export type MediaType = 'youtube' | 'gdrive' | 'image' | 'link' | 'demo-reel';

export type AspectRatio = '16:9' | '9:16' | '1:1' | '4:5';

export interface LocalizedText {
  id: string;
  en: string;
}

export interface ModuleToggles {
  showcase: boolean;
  sheetsSync: boolean;
  vtuberSchedule: boolean;
  donationLinks: boolean;
  rateCardStatic: boolean;
  rateCardInteractive: boolean;
  tosFaq: boolean;
  testimonials: boolean;
  bilingual: boolean;
  dualTheme: boolean;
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
  isMultiplier?: boolean; // true = +percentage (e.g. 50 for +50%)
  hint?: LocalizedText;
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

export interface VtuberScheduleItem {
  day: LocalizedText;
  time: string;
  title: LocalizedText;
  platform: string;
  status?: 'live' | 'upcoming' | 'off';
}

export interface VtuberLore {
  oshiMark: string;
  fanName: string;
  hashtags: string[];
  height: string;
  debutDate: string;
  credits: string;
  schedule: VtuberScheduleItem[];
}

export interface NicheProfileData {
  niche: NicheKey;
  nicheLabel: LocalizedText;
  badgeEmoji: string;
  accentPreset: NicheKey;
  brandName: string;
  handle: string;
  roleTitle: LocalizedText;
  tagline: LocalizedText;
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
  worksTitle: LocalizedText;
  worksSubtitle: LocalizedText;
  works: WorkItem[];
  rateServices: RateServiceItem[];
  rateAddons: RateAddonItem[];
  testimonials: TestimonialItem[];
  tosPoints: LocalizedText[];
  faqs: FaqItem[];
  vtuberLore?: VtuberLore;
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

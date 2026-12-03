export type BirthdayThemeKey = 'warm-vintage' | 'soft-coquette' | 'dreamy-cream';

export type BirthdayPackageKey = 'sweet' | 'complete' | 'custom';

export interface BirthdayPackageMeta {
  key: BirthdayPackageKey;
  name: string;
  shortLabel: string;
  priceLabel: string;
  badge?: string;
  tagline: string;
  photoQuota: string;
  chapterSummary: string;
  turnaround: string;
  included: string[];
  excluded?: string[];
  whatsappOrderText: string;
}

export interface BirthdayThemeMeta {
  key: BirthdayThemeKey;
  label: string;
  swatch: string;
  accent: string;
  tagline: string;
}

export interface PolaroidMemory {
  id: string;
  image: string;
  caption: string;
  date: string;
  location: string;
  tiltDeg?: number;
  objectPosition?: string;
}

export interface PhotoboothFrame {
  image: string;
  caption: string;
  objectPosition?: string;
}

export interface FlipNote {
  frontLabel: string;
  frontHint: string;
  backText: string;
  tint: 'cream' | 'blush' | 'sage';
}

export interface MusicConfig {
  src: string;
  title: string;
  artist: string;
  note: string;
  startAtSeconds?: number;
  defaultVolume?: number;
}

export interface EnvelopeConfig {
  eyebrow: string;
  toLabel: string;
  recipientLine: string;
  subline: string;
  ctaHint: string;
  waxInitials: string;
}

export interface CoverConfig {
  stampTop: string;
  stampDate: string;
  badgeText: string;
  headline: string;
  subheadline: string;
  heroPhoto: string;
  heroPhotoPosition?: string;
  heroCaption: string;
  heroDate: string;
  tinyNote: string;
  nextButtonLabel: string;
}

export interface MomentsConfig {
  sectionEyebrow: string;
  sectionTitle: string;
  sectionSubtitle: string;
  anniversaryDate: string; // YYYY-MM-DD for live day counter
  counterPrefix: string;
  counterSuffix: string;
  counterSubnote: string;
  polaroids: PolaroidMemory[];
  photoboothTitle: string;
  photoboothDateStamp: string;
  photoboothFrames: PhotoboothFrame[];
  flipNotesTitle: string;
  flipNotes: FlipNote[];
  nextButtonLabel: string;
}

export interface LetterConfig {
  sectionEyebrow: string;
  foldedTitle: string;
  foldedHint: string;
  dateLine: string;
  salutation: string;
  paragraphs: string[];
  clippedPhoto?: MiniPhotoItem;
  closing: string;
  signature: string;
  postscript?: string;
  nextButtonLabel: string;
}

export interface MiniPhotoItem {
  image: string;
  caption: string;
  objectPosition?: string;
}

export interface SongStoryConfig {
  sectionEyebrow: string;
  sectionTitle: string;
  cassetteSideLabel: string;
  cassetteHandwrittenLabel: string;
  highlightedQuote: string;
  quoteAttribution: string;
  snapshots?: MiniPhotoItem[];
  storyParagraphs: string[];
  tinyFootnote: string;
  restartButtonLabel: string;
  nextButtonLabel: string;
}

export interface WishRitualConfig {
  sectionEyebrow: string;
  sectionTitle: string;
  sectionSubtitle: string;
  candlePrompt: string;
  blowAllButtonLabel: string;
  allBlownHeadline: string;
  allBlownSubtext: string;
  wishPhoto?: MiniPhotoItem;
  wishInputLabel: string;
  wishPlaceholder: string;
  saveWishButtonLabel: string;
  savedWishMessage: string;
  nextButtonLabel: string;
}

export interface PetalGameConfig {
  sectionEyebrow: string;
  title: string;
  subtitle: string;
  targetCount: number;
  startHint: string;
  completedMessage: string;
  petalWhispers: string[];
}

export interface SurpriseConfig {
  sectionEyebrow: string;
  petalGame: PetalGameConfig;
  revealedEyebrow: string;
  revealedHeadline: string;
  revealedMessage: string;
  closingPhoto?: MiniPhotoItem;
  revealedFootnote: string;
  whatsappNumber?: string; // e.g. '6281234567890'
  whatsappPrefill?: string;
  whatsappButtonLabel?: string;
}

export interface QrDefaultsConfig {
  cardSubtitle: string;
  cardFooter: string;
  defaultStyle: 'warm-vintage' | 'soft-coquette' | 'minimal-ivory';
  /** PIN rahasia seller untuk membuka mode generator QR tanpa watermark */
  adminPin?: string;
}

export interface BirthdaySiteConfig {
  meta: {
    pageTitle: string;
    pageDescription: string;
    defaultTheme: BirthdayThemeKey;
    defaultPackage: BirthdayPackageKey;
    isDemoMode: boolean;
    sellerWhatsappNumber?: string;
    sellerInstagram?: string;
  };
  couple: {
    recipientName: string;
    senderName: string;
    birthdayDateLabel: string;
    turningAge?: number;
  };
  music: MusicConfig;
  envelope: EnvelopeConfig;
  cover: CoverConfig;
  moments: MomentsConfig;
  songStory: SongStoryConfig;
  wishRitual: WishRitualConfig;
  letter: LetterConfig;
  surprise: SurpriseConfig;
  qrDefaults: QrDefaultsConfig;
}
